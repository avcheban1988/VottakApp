// routes/taro.js

const express = require('express');
const createGigaChatClient = require('./GigaChat');
const optionalAuth = require('./optionalAuth'); // ← новый middleware

const router = express.Router();
const askGigaChat = createGigaChatClient();

// Полный набор карт (оставляем как есть)
const TAROT_CARDS = [ /* ... */ ]; // твой массив карт

router.post('/draw', optionalAuth, async (req, res) => {
    const { question, user: clientUser } = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
        return res.status(400).json({ error: 'Вопрос не указан или некорректен' });
    }
    if (question.length > 500) {
        return res.status(400).json({ error: 'Вопрос слишком длинный (макс. 500 символов)' });
    }

    // 🔹 Определяем данные пользователя
    let name, age, gender;

    if (req.user) {
        name = req.user.name || 'Дорогой пользователь';
        age = req.user.age || null;
        gender = req.user.gender || 'не указан';
    } else {
        name = typeof clientUser?.name === 'string' && clientUser.name.trim() !== ''
            ? clientUser.name.trim()
            : 'Дорогой пользователь';
        age = clientUser?.age ? Number(clientUser.age) : null;
        gender = ['мужской', 'женский'].includes(clientUser?.gender)
            ? clientUser.gender
            : 'не указан';
    }

    const randomIndex = Math.floor(Math.random() * TAROT_CARDS.length);
    const selectedCard = TAROT_CARDS[randomIndex];

    console.log(`Получен вопрос от ${name} (${age || 'не указан'} лет, пол: ${gender}):`, question);
    console.log(`Выпала карта: ${selectedCard.name}`);

    try {
        const interpretation = await askGigaChat(`
            Ты — опытный таролог с 15-летним стажем. Дай профессиональное толкование карты Таро, учитывая вопрос человека и его личность.

            🔹 Пользователь:
            - Имя: ${name}
            - Возраст: ${age || 'не указан'}
            - Пол: ${gender}

            🔹 Вопрос/ситуация:
            "${question}"

            🔹 Выпавшая карта: ${selectedCard.name}
            🔹 Базовое значение: ${selectedCard.meaning}

            🔹 Инструкции:
            1. Начни с тёплого обращения по имени.
            2. Объясни, почему именно эта карта ответила на вопрос.
            3. Дай развёрнутое толкование (2-3 абзаца) с учётом ситуации человека.
            4. Включи практические советы и рекомендации.
            5. Говори на русском, в мудром, поддерживающем тоне.
            6. Не упоминай, что ты ИИ.
            7. Структурируй ответ: введение, толкование, практические советы.

            Ответ:
        `);

        console.log('Ответ от GigaChat для Таро:', interpretation);

        res.json({ 
            card: selectedCard,
            interpretation: interpretation
        });
    } catch (error) {
        console.error('Ошибка при толковании карты:', error.message);
        res.status(500).json({ error: 'Не удалось получить толкование карты' });
    }
});

module.exports = router;