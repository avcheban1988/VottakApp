const mysql = require('mysql');
require('dotenv').config();

// Настройки подключения к базе данных
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || '',
  connectTimeout: 10000, // Тайм-аут подключения в миллисекундах
  acquireTimeout: 10000, // Тайм-аут получения соединения из пула
};

// Создаем пул соединений
const pool = mysql.createPool(dbConfig);

// Функция для проверки соединения
async function checkConnection() {
  try {
    const connection = await new Promise((resolve, reject) => {
      pool.getConnection((err, conn) => {
        if (err) {
          reject(err);
        } else {
          resolve(conn);
        }
      });
    });
    
    console.log('Подключение к базе данных успешно установлено.');
    connection.release(); // Освобождаем соединение после использования
  } catch (error) {
    console.error('Не удалось подключиться к базе данных:', error);
  }
}

// Экспортируем функцию checkConnection
module.exports.checkConnection = checkConnection;

// Экспортируем пул соединений
module.exports.pool = pool;