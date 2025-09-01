const mysql = require('mysql');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || '',
  connectTimeout: 10000,
  acquireTimeout: 10000,
};


const pool = mysql.createPool(dbConfig);

// Функция для проверки соединения
async function checkConnection() {
  try {
    const connection = await new Promise((resolve, reject) => {
      pool.getConnection((err, conn) => {
        if (err) reject(err);
        else resolve(conn);
      });
    });

    console.log('Подключение к базе данных успешно установлено.');
    connection.release();
  } catch (error) {
    console.error('Не удалось подключиться к базе данных:', error);
  }
}

// Новая функция для закрытия всех соединений в пуле
function closeConnection() {
  return new Promise((resolve, reject) => {
    pool.end((err) => {
      if (err) {
        console.error('Ошибка при закрытии соединений:', err);
        reject(err);
      } else {
        console.log('Все соединения с базой данных закрыты');
        resolve();
      }
    });
  });
}

module.exports = {
  checkConnection,
  pool,
  closeConnection // Экспортируем новую функцию
};
