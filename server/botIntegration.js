const VotTakBot = require('./telegramBot');

let botInstance = null;

// Инициализация бота
function initializeBot() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const nodeEnv = process.env.NODE_ENV;
    
    console.log('🔍 Проверка настроек бота:', {
        hasToken: !!token,
        tokenLength: token ? token.length : 0,
        nodeEnv: nodeEnv,
        botEnabled: process.env.BOT_ENABLED
    });
    
    if (!token) {
        console.log('⚠️  TELEGRAM_BOT_TOKEN не найден в .env файле. Бот не будет запущен.');
        return null;
    }

    // Запускаем бота только в продакшн среде
    if (nodeEnv !== 'production') {
        console.log(`⚠️  Telegram бот отключен в ${nodeEnv} режиме (нужен production)`);
        return null;
    }

    try {
        console.log('🚀 Инициализация Telegram бота...');
        botInstance = new VotTakBot(token);
        botInstance.start();
        console.log('✅ Telegram бот успешно запущен!');
        return botInstance;
    } catch (error) {
        console.error('❌ Ошибка инициализации Telegram бота:', error);
        console.error('Stack:', error.stack);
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