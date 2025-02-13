require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mysql = require('mysql');

const { checkConnection } = require('./db.js'); // Импорт функции checkConnection

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors());


const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

const start = async () => {
    try {
        await checkConnection(); // Ожидание завершения проверки соединения
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
    }
}

start();