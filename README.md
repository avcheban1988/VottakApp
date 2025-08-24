# ВотТак - Полный проект

Веб-приложение для снов, гороскопа и таро с React фронтендом и Node.js бэкендом.

## 📁 Структура проекта

```
ВотТак/
├── vite-project/          # Frontend (React + TypeScript + Vite)
│   ├── src/              # Исходный код
│   ├── dist/             # Собранный фронтенд (для загрузки на хостинг)
│   ├── .env              # Локальные настройки
│   └── .env.production   # Настройки для хостинга
├── server/                # Backend (Node.js + Express)
│   ├── server.js         # Основной сервер
│   ├── .env              # Локальные настройки
│   ├── .env.production   # Настройки для хостинга
│   └── routes/           # API роуты
└── README.md             # Этот файл
```

## 🚀 Быстрый старт

### 1. Frontend
```bash
cd vite-project
npm install
npm run dev          # Локальная разработка
npm run build        # Сборка для продакшна
npx vite preview     # Предварительный просмотр
```

### 2. Backend
```bash
cd server
npm install
npm run dev          # Локальная разработка
npm run prod         # Продакшн
```

## 🌐 Переменные окружения

### Frontend (.env)
```env
VITE_API_URL=http://localhost:7003
```

### Backend (.env)
```env
NODE_ENV=development
PORT=7003
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=66407253798
DB_NAME=VotTak
CLIENT_URL=http://localhost:5173
```

## 🗄️ База данных

### Локально
- **Хост**: localhost
- **Пользователь**: root
- **База**: VotTak

### На хостинге
- **Хост**: localhost
- **Пользователь**: a1162533_vottak
- **База**: a1162533_vottak

## 📤 Деплой на хостинг

### Frontend
1. `npm run build`
2. Загрузи папку `dist/` на хостинг

### Backend
1. Загрузи все файлы из `server/` на хостинг
2. Обнови `.env.production` с твоим доменом
3. `npm install`
4. `npm run prod`

## 🔧 Настройка

Все настройки находятся в файлах `.env` и `.env.production`. Для переключения между средами:

- **Локально**: используй `.env`
- **На хостинге**: используй `.env.production`

## 📱 Функциональность

- ✅ Авторизация и регистрация
- ✅ Восстановление пароля
- ✅ Гороскоп
- ✅ Сонник с AI анализом
- ✅ Карты Таро
- ✅ Адаптивный дизайн
- ✅ Премиум функции
