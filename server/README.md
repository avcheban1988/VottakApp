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
