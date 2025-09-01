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
            'http://localhost:3000'  // дополнительный порт если понадобится
        ];
        
        // В продакшне разрешаем все origins для удобства
        if (process.env.NODE_ENV === 'production') {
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


// Простая задача обновления каждые 24 часа (совместимо с Node.js 14)
setInterval(() => {
    downloadAndConvert()
        .then(() => console.log('Ежедневное обновление прошло успешно'))
        .catch((err) => console.error('Ошибка ежедневного обновления:', err));
}, 24 * 60 * 60 * 1000); // 24 часа в миллисекундах

// Сервер
const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await checkConnection();

        // Обновляем гороскоп при старте сервера (асинхронно, не блокируем старт)
        downloadAndConvert().catch((err) =>
            console.error('Ошибка при обновлении гороскопа при запуске:', err)
        );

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