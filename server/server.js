require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRouter = require('./authRouter'); // Проверьте экспорт в этом файле
const horoscopeService = require('./GetHoroscope');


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





app.get('/api/horoscope', (req, res) => {
    const data = horoscopeService.getHoroscopeData();
    if (!data) {
        return res.status(503).json({ error: 'Horoscope data not loaded yet' });
    }
    res.json(data);
});

app.get('/api/horoscope/:sign', (req, res) => {
    const signData = horoscopeService.getSignData(req.params.sign);
    if (!signData) {
        return res.status(404).json({ error: 'Sign not found' });
    }
    res.json(signData);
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


