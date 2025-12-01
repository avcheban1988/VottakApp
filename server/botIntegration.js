const VotTakBot = require('./telegramBot');

let botInstance = null;

// Инициализация бота
function initializeBot() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!token) {
        console.log('⚠️  TELEGRAM_BOT_TOKEN не найден в .env файле. Бот не будет запущен.');
        return null;
    }

    try {
        botInstance = new VotTakBot(token);
        botInstance.start();
        return botInstance;
    } catch (error) {
        console.error('❌ Ошибка инициализации Telegram бота:', error);
        return null;
    }
}

// API методы для работы с ботом из основного приложения
const botAPI = {
    // Проверить, запущен ли бот
    isActive() {
        return botInstance !== null;
    }
};

module.exports = {
    initializeBot,
    botAPI
};