# ВотТак - Backend Server

## 🚀 Запуск

### Локальная разработка
```bash
npm run dev
# или
npm run start:dev
```

### Продакшн (хостинг)
```bash
npm run prod
# или
npm run start:prod
```

## ⚙️ Конфигурация

### Локальная разработка (.env)
```env
NODE_ENV=development
PORT=7003
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=66407253798
DB_NAME=VotTak
CLIENT_URL=http://localhost:5173
```

### Хостинг (.env.production)
```env
NODE_ENV=production
PORT=7003
DB_HOST=localhost
DB_USER=a1162533_vottak
DB_PASSWORD=66407253798
DB_NAME=a1162533_vottak
CLIENT_URL=https://твой-домен.com
```

## 📁 Файлы для загрузки на хостинг

1. **server.js** - основной файл сервера
2. **package.json** - зависимости
3. **.env.production** - настройки для хостинга
4. **routes/** - папка с роутами
5. **authController.js** - контроллер аутентификации
6. **db.js** - настройки базы данных
7. **GetHoroscope.js** - скрипт для гороскопа
8. **horoscopes.json** - данные гороскопа

## 🔧 Установка на хостинге

1. Загрузи все файлы на хостинг
2. Установи зависимости: `npm install`
3. Обнови `.env.production` с твоим доменом
4. Запусти: `npm run prod`

## 🌐 CORS

- **Локально**: Разрешены только localhost:5173, localhost:4173, localhost:3000
- **На хостинге**: Разрешены все origins для удобства

## 🔄 Автообновление гороскопа

### Что работает:
- ✅ **При запуске сервера** - гороскоп обновляется автоматически
- ✅ **Каждые 24 часа** - автоматическое обновление в фоне

### Как это реализовано:
```javascript
// Обновление при запуске
downloadAndConvert().catch((err) =>
    console.error('Ошибка при обновлении гороскопа при запуске:', err)
);

// Обновление каждые 24 часа
setInterval(() => {
    downloadAndConvert()
        .then(() => console.log('Ежедневное обновление прошло успешно'))
        .catch((err) => console.error('Ошибка ежедневного обновления:', err));
}, 24 * 60 * 60 * 1000); // 24 часа в миллисекундах
```

## ✅ Совместимость

- **Node.js 14+**: Полностью совместим
- **Node.js 16+**: Можно использовать cron (более точное время)
- **MySQL**: 5.7+
- **Express**: 4.x

## 🔧 Переменные окружения

### Обязательные:
- `NODE_ENV` - среда (development/production)
- `PORT` - порт сервера
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - настройки БД
- `CLIENT_URL` - URL фронтенда
- `JWT_KEY` - ключ для JWT токенов

### Дополнительные:
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE` - настройки почты
- `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` - учетные данные почты
- `GIGACHAT_CLIENT_ID`, `GIGACHAT_CLIENT_SECRET`, `GIGACHAT_AUTH_KEY` - GigaChat API

## 🚨 Устранение неполадок

### Ошибка "Cannot find module 'node:crypto'"
- **Причина**: Node.js версии ниже 14
- **Решение**: Обнови Node.js до версии 14+ или используй текущую версию (совместима)

### Ошибка подключения к БД
- **Проверь**: настройки в `.env` файле
- **Убедись**: что MySQL сервер запущен

### Ошибка CORS
- **Проверь**: `CLIENT_URL` в `.env`
- **Убедись**: что фронтенд доступен по указанному URL
