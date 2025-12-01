# Настройка Telegram бота для ВотТак

## 1. Создание бота

1. Найдите @BotFather в Telegram
2. Отправьте команду `/newbot`
3. Введите имя бота (например: "ВотТак")
4. Введите username бота (например: "VotTakBot")
5. Скопируйте токен бота

## 2. Настройка Web App

1. Отправьте @BotFather команду `/mybots`
2. Выберите вашего бота
3. Нажмите "Bot Settings" → "Menu Button"
4. Выберите "Configure menu button"
5. Введите текст кнопки: "🔮 Открыть ВотТак"
6. Введите URL вашего приложения: `https://vottakapp.ru`

## 3. Настройка платежей

1. Отправьте @BotFather команду `/mybots`
2. Выберите вашего бота
3. Нажмите "Bot Settings" → "Payments"
4. Выберите платежного провайдера (например, ЮKassa, Сбербанк)
5. Получите токен платежного провайдера

## 4. Переменные окружения

Добавьте в файл `.env`:

```env
# Telegram Bot
TELEGRAM_BOT_TOKEN=your_bot_token_here
PAYMENT_TOKEN=your_payment_provider_token_here
```

## 5. База данных

Выполните SQL скрипт `telegram_bot_setup.sql`:

```bash
mysql -u your_username -p your_database < telegram_bot_setup.sql
```

## 6. Установка зависимостей

```bash
npm install node-telegram-bot-api
```

## 7. Команды бота

- `/start` - Приветствие и регистрация пользователя
- Любое текстовое сообщение - Случайный ответ с призывом открыть приложение
- Кнопка "Купить звезды" - Показ пакетов звезд для покупки

## 8. Пакеты звезд

- 10 звезд - 99₽
- 25 звезд - 199₽  
- 50 звезд - 349₽
- 100 звезд - 599₽

## 9. Функции бота

- ✅ Регистрация новых пользователей
- ✅ Выдача 3 бесплатных звезд новым пользователям
- ✅ Продажа пакетов звезд
- ✅ Интеграция с основным приложением
- ✅ Случайные ответы для навигации к приложению
- ✅ Обработка платежей через Telegram Payments

## 10. API для интеграции

Бот предоставляет API для основного приложения:

```javascript
// Получить пользователя по Telegram ID
await botAPI.getUserByTelegramId(telegramId);

// Обновить звезды пользователя
await botAPI.updateUserStars(telegramId, newStarsAmount);

// Отправить уведомление
await botAPI.sendNotification(telegramId, message);

// Проверить активность бота
botAPI.isActive();
```