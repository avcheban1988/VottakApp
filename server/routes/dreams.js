// routes/dreams.js

const express = require('express');
const router = express.Router();
require('dotenv').config();
const createGigaChatClient = require('./GigaChat'); // ✅ импорт

// 🔥 Проверка:
console.log('createGigaChatClient — тип:', typeof createGigaChatClient);

// Создаём клиент
const askGigaChat = createGigaChatClient(); // ✅ вызываем функцию

router.post('/submit', async (req, res) => {
    const { dream } = req.body;
    console.log('Получен сон от пользователя:', dream);

    try {
        const analysis = await askGigaChat(`
            Проанализируй этот сон и объясни его символику:
            "${dream}"
            Ответь на русском языке, в одном абзаце.
        `);

        console.log('Ответ от GigaChat:', analysis);
        res.json({ result: analysis });
    } catch (error) {
        console.error('Ошибка при анализе сна:', error.message);
        res.status(500).json({ error: 'Не удалось проанализировать сон' });
    }
});

module.exports = router;