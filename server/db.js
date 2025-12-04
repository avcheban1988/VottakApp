const mysql = require('mysql');
const path = require('path');
const dotenv = require('dotenv');

// 🔐 Загрузка .env.production при NODE_ENV=production
const envPath = path.resolve(__dirname, '.env.production');
dotenv.config({ path: envPath });


console.log("РАБОЧЕЕ ОКРУЖЕНИЕ:", process.env.NODE_ENV);
console.log("ПАРАМЕТРЫ БД:", {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME
});

console.log("ПУТЬ К .ENV.PRODUCTION:", envPath);
console.log("ЗАГРУЖЕННЫЕ ПЕРЕМЕННЫЕ:", {
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD ? '***' : 'не указан',
  DB_HOST: process.env.DB_HOST
});

console.log("ЛОГИ ОКРУЖЕНИЯ:", {
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD ? '***' : 'не указан',
  DB_HOST: process.env.DB_HOST,
  NODE_ENV: process.env.NODE_ENV
});

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: 3306,
  user: process.env.DB_USER, // ❌ Удалено дефолтное значение 'root'
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 10000,
  acquireTimeout: 10000,
};

console.log("ЛОГИ ПОДКЛЮЧЕНИЯ:", dbConfig); // ← Проверка параметров
console.log("ИСПОЛЬЗУЕМЫЙ .ENV:", process.env.NODE_ENV);
console.log("ПАРАМЕТРЫ БД:", {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME
});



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

// Функция для выполнения запросов
function executeQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    pool.query(query, params, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  });
}

module.exports = {
  checkConnection,
  pool,
  closeConnection,
  executeQuery
};
