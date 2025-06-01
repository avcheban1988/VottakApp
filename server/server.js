require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');
const authRouter = require('./authRouter');
const { downloadAndConvert } = require('./GetHoroscope');


const {checkConnection, closeConnection} = require('./db');

const app = express();


app.use((req, res, next) => {
    console.log(`${req.method} ${req.path} from ${req.headers.origin}`);
    next();
});



// Порядок подключения middleware
const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [process.env.CLIENT_URL];
        // Разрешаем запросы с CLIENT_URL и с тех, где нет origin (например, curl, local)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('CORS not allowed'));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200,
};


app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_URL);  // Убедись, что это правильно
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});


app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRouter);





// Маршрут для выдачи JSON-файла
app.get('/api/horoscope', (req, res) => {
    const horoscopeFilePath = path.join(__dirname, 'horoscopes.json');

    fs.readFile(horoscopeFilePath, 'utf8', (err, data) => {
        if (err) {
            res.status(500).send('Ошибка чтения файла');
        } else {
            res.json(JSON.parse(data));
        }
    });
});

// Запланированное задание на обновление файла в 03:00 утра по Москве
cron.schedule('0 3 * * *', () => {
    downloadAndConvert()
        .then(() => console.log('Ежедневное обновление прошло успешно'))
        .catch((err) => console.error('Ошибка ежедневного обновления:', err));
});






const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await checkConnection();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        // Обработка завершения работы
        process.on('SIGINT', async () => {
            await closeConnection();
            process.exit();
        });

        // Дополнительный обработчик завершения работы
        process.on('exit', async () => {
            await closeConnection();
        });
        // await closeConnection();
    } catch (error) {
        console.error('Error starting server:', error);
        await closeConnection();
        process.exit(1);
    }
}

start();


