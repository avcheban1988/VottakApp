const TelegramBot = require('node-telegram-bot-api');

class VotTakBot {
    constructor(token) {
        this.bot = new TelegramBot(token, { 
            polling: {
                interval: 1000,
                autoStart: true,
                params: {
                    timeout: 10
                }
            }
        });
        
        // Обработка ошибок polling
        this.bot.on('polling_error', (error) => {
            console.error('❌ Ошибка polling Telegram бота:', error.message);
            // Не прерываем работу, просто логируем
        });
        
        this.setupHandlers();
        
        // Варианты ответов для навигации к кнопке "Старт"
        this.responses = [
            "🔮 Привет! Я помогу тебе узнать тайны снов, карт Таро и гороскопа! Нажми кнопку ниже, чтобы начать 👇",
            "✨ Добро пожаловать в мир мистики! Готов узнать, что говорят звезды? Жми «Открыть приложение» 🌟",
            "🌙 Хочешь разгадать свои сны или погадать на картах? Все это ждет тебя в приложении! Нажми кнопку ниже 👇",
            "🎴 Карты Таро, анализ снов и персональный гороскоп - все в одном месте! Открывай приложение и погружайся в мистику ✨",
            "🔥 Готов к магическому путешествию? Сонник, Таро, гороскоп и многое другое ждет тебя! Жми «Открыть» 👇"
        ];
    }

    setupHandlers() {
        // Команда /start
        this.bot.onText(/\/start/, async (msg) => {
            const chatId = msg.chat.id;
            await this.sendWelcomeMessage(chatId);
        });

        // Обработка любых текстовых сообщений
        this.bot.on('message', async (msg) => {
            if (msg.text && !msg.text.startsWith('/')) {
                const chatId = msg.chat.id;
                await this.sendRandomResponse(chatId);
            }
        });
    }

    async sendWelcomeMessage(chatId) {
        const keyboard = {
            inline_keyboard: [
                [
                    {
                        text: '🔮 Открыть ВотТак',
                        web_app: { url: process.env.CLIENT_URL || 'https://vottakapp.ru' }
                    }
                ]
            ]
        };

        const welcomeText = `🌟 Добро пожаловать в ВотТак! 🌟

🔮 Здесь ты найдешь:
• Анализ снов с ИИ
• Гадание на картах Таро
• Персональный гороскоп
• Медитации и дыхательные практики

Нажми кнопку ниже, чтобы открыть приложение 👇`;

        await this.bot.sendMessage(chatId, welcomeText, { reply_markup: keyboard });
    }

    async sendRandomResponse(chatId) {
        const randomResponse = this.responses[Math.floor(Math.random() * this.responses.length)];
        
        const keyboard = {
            inline_keyboard: [
                [
                    {
                        text: '🔮 Открыть ВотТак',
                        web_app: { url: process.env.CLIENT_URL || 'https://vottakapp.ru' }
                    }
                ]
            ]
        };

        await this.bot.sendMessage(chatId, randomResponse, { reply_markup: keyboard });
    }

    start() {
        console.log('🤖 Telegram бот ВотТак запущен!');
        console.log('📡 Polling активен, бот готов принимать сообщения');
    }
}

module.exports = VotTakBot;