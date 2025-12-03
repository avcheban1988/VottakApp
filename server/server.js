const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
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
    console.log(`${req.method} ${req.path} from ${req.headers.origin}`);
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
app.use('/auth', authRouter);
app.use('/', horoscopeRouter);
app.use('/dreams', dreamsRouter);
app.use('/taro', taroRouter);

// Определяем путь к статическим файлам с несколькими вариантами
const possiblePaths = [
    path.join(__dirname, '../vite-project/dist'),           // Локальная разработка
    path.join(__dirname, './dist'),                         // Если dist в папке server
    path.join(__dirname, '../dist'),                        // Если dist на уровень выше
    path.join(__dirname, '../../vite-project/dist'),       // Если server в подпапке
    path.join(__dirname, './public'),                       // Альтернативное имя папки
    path.join(__dirname, '../public')                       // Альтернативное имя папки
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

console.log('Проверяем возможные пути:');
possiblePaths.forEach((testPath, index) => {
    const exists = require('fs').existsSync(path.join(testPath, 'index.html'));
    console.log(`  ${index + 1}. ${testPath} - ${exists ? 'НАЙДЕН' : 'не найден'}`);
});

if (staticPath && indexPath) {
    console.log('✅ Используем путь:', staticPath);
    console.log('✅ Файл index.html:', indexPath);
} else {
    console.error('❌ Не удалось найти папку с файлами приложения');
    console.log('Текущая директория сервера:', __dirname);
    console.log('Содержимое текущей директории:', require('fs').readdirSync(__dirname));
}

// Статические аудиофайлы
app.use('/audio', express.static(path.join(__dirname, 'public/audio')));
console.log('✅ Аудиофайлы доступны по /audio');

// Статические файлы React приложения
if (staticPath) {
    app.use(express.static(staticPath));
    console.log('✅ Статические файлы настроены для:', staticPath);
} else {
    console.error('❌ Не удалось настроить статические файлы');
}

// Обработка SPA маршрутов - все остальные запросы направляем на index.html
app.get('*', (req, res) => {
    console.log('Запрос к SPA маршруту:', req.path);
    
    if (indexPath && require('fs').existsSync(indexPath)) {
        console.log('Отдаем index.html для маршрута:', req.path);
        res.sendFile(indexPath);
    } else {
        console.error('Файл index.html не найден');
        res.status(404).send(`
            <h1>Файл не найден</h1>
            <p>Путь к index.html: ${indexPath || 'не определен'}</p>
            <p>Текущая директория: ${__dirname}</p>
            <p>Запрошенный путь: ${req.path}</p>
            <p>Возможные пути:</p>
            <ul>
                ${possiblePaths.map(p => `<li>${p}</li>`).join('')}
            </ul>
        `);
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

// Инициализируем Telegram бота
const bot = initializeBot();
if (bot) {
    console.log('✅ Telegram бот успешно инициализирован');
    // Делаем botAPI доступным для других модулей
    app.locals.botAPI = botAPI;
} else {
    console.log('⚠️  Telegram бот не инициализирован');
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