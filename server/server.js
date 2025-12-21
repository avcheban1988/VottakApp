const path = require('path');
// Загружаем .env.production если NODE_ENV=production, иначе .env
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
require('dotenv').config({ path: path.join(__dirname, envFile) });
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
// const cron = require('node-cron'); // Убрано для совместимости с Node.js 14
const fs = require('fs');

const { downloadAndConvert } = require('./GetHoroscope');
const horoscopeRouter = require('./routes/horoscopeRoute');
const authRouter = require('./authRouter');
const { checkConnection, closeConnection } = require('./db');

const app = express();
const dreamsRouter = require('./routes/dreams');
const taroRouter = require('./routes/taro');

// Middleware
app.use((req, res, next) => {
    if (req.path === '/api/webhook') {
        console.log(`\n🔔 WEBHOOK REQUEST: ${req.method} ${req.path}`);
        console.log(`📅 Time: ${new Date().toISOString()}`);
        console.log(`🌐 Origin: ${req.headers.origin || 'unknown'}`);
    }
    next();
});

const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [
            process.env.CLIENT_URL, // Основной URL из .env
            'http://localhost:4173', // vite preview
            'http://localhost:3000', // дополнительный порт если понадобится
            'https://vottakapp.ru', // продакшн домен
            'http://vottakapp.ru'    // продакшн домен без SSL
        ];
        
        // В продакшне разрешаем все origins для удобства
        if (process.env.NODE_ENV === 'production' || process.env.PORT) {
            callback(null, true);
            return;
        }
        
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('CORS not allowed'));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// Роуты
const paymentsRouter = require('./routes/payments');
const compatibilityRouter = require('./routes/compatibility');

app.use('/auth', authRouter);
app.use('/', horoscopeRouter);
app.use('/dreams', dreamsRouter);
app.use('/taro', taroRouter);
app.use('/api', paymentsRouter);
app.use('/api', compatibilityRouter);

// Определяем путь к статическим файлам с несколькими вариантами
// Приоритет: основной фронт лежит в public_html рядом с папкой server
const possiblePaths = [
    path.join(__dirname, '..'),                    // public_html (index.html, assets/)
    path.join(__dirname, '../dist'),               // dist на уровень выше
    path.join(__dirname, './dist'),                // dist внутри server (если понадобится)
    path.join(__dirname, '../vite-project/dist'),  // локальная сборка
    path.join(__dirname, '../../vite-project/dist'),
    path.join(__dirname, './public'),
    path.join(__dirname, '../public')
];

let staticPath = null;
let indexPath = null;

// Ищем существующую папку с файлами
for (const testPath of possiblePaths) {
    const testIndexPath = path.join(testPath, 'index.html');
    if (require('fs').existsSync(testIndexPath)) {
        staticPath = testPath;
        indexPath = testIndexPath;
        break;
    }
}



// Статические файлы
app.use('/audio', express.static(path.join(__dirname, 'public/audio')));
if (staticPath) {
    app.use(express.static(staticPath));
}

// Обработка SPA маршрутов
app.get('*', (req, res) => {
    if (indexPath && require('fs').existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send('<h1>Файл не найден</h1>');
    }
});


// Функция для вычисления времени до следующего обновления (в полночь по МСК)
const getTimeUntilMidnight = () => {
    const now = new Date();
    const moscowTime = new Date(now.getTime() + (3 * 60 * 60 * 1000));
    
    // Следующая полночь по МСК
    const nextMidnight = new Date(moscowTime);
    nextMidnight.setUTCHours(21, 0, 0, 0); // 00:00 МСК = 21:00 UTC
    
    // Если уже прошла полночь, берем следующий день
    if (nextMidnight <= now) {
        nextMidnight.setDate(nextMidnight.getDate() + 1);
    }
    
    return nextMidnight.getTime() - now.getTime();
};

// Обновление гороскопа каждые 24 часа в полночь по МСК
const scheduleHoroscopeUpdate = () => {
    const timeUntilMidnight = getTimeUntilMidnight();
    console.log(`Следующее обновление гороскопа через ${Math.round(timeUntilMidnight / 1000 / 60)} минут`);
    
    setTimeout(() => {
        console.log('Плановое обновление гороскопа в полночь по МСК...');
        downloadAndConvert()
            .then((success) => {
                if (success) {
                    console.log('Гороскоп обновлен успешно');
                } else {
                    console.log('Гороскоп обновлен с fallback данными');
                }
            })
            .catch((err) => console.error('Ошибка обновления гороскопа:', err));
        
        // Планируем следующее обновление
        scheduleHoroscopeUpdate();
    }, timeUntilMidnight);
};

const { cleanupOldShares, startCleanupScheduler } = require('./cleanup');
const { initializeBot, botAPI } = require('./botIntegration');

// Запускаем планировщик очистки
startCleanupScheduler();

// Инициализируем Telegram бота при включенной настройке
const botEnabled = String(process.env.BOT_ENABLED || '').toLowerCase() === 'true';
console.log('🤖 Настройки бота:', {
    BOT_ENABLED: process.env.BOT_ENABLED,
    botEnabled: botEnabled,
    NODE_ENV: process.env.NODE_ENV
});

if (botEnabled) {
    const bot = initializeBot();
    if (bot) {
        console.log('✅ Telegram бот успешно инициализирован');
        // Делаем botAPI доступным для других модулей
        app.locals.botAPI = botAPI;
    } else {
        console.log('⚠️ Telegram бот не инициализирован - проверь логи выше');
    }
} else {
    console.log('ℹ️ Telegram бот отключен (BOT_ENABLED != true)');
}

// Запускаем планировщик обновлений
scheduleHoroscopeUpdate();

// Сервер
const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await checkConnection();

        // Обновляем гороскоп при старте сервера
        console.log('Обновление гороскопа при запуске сервера...');
        downloadAndConvert()
            .then((success) => {
                if (success) {
                    console.log('Гороскоп успешно обновлён при запуске');
                } else {
                    console.log('Гороскоп обновлен с fallback данными при запуске');
                }
            })
            .catch((err) => {
                console.error('Ошибка при обновлении гороскопа при запуске:', err);
                console.log('Сервер продолжает работу с fallback данными');
            });

        // Очищаем старые ссылки при запуске
        cleanupOldShares();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        // Обработка завершения работы
        process.on('SIGINT', async () => {
            await closeConnection();
            process.exit();
        });

        process.on('exit', async () => {
            await closeConnection();
        });
    } catch (error) {
        console.error('Error starting server:', error);
        await closeConnection();
        process.exit(1);
    }
};

start();