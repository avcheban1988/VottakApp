const express = require('express');
const router = express.Router();
require('dotenv').config();





router.post('/submit', (req, res) => {
    const { dream } = req.body;

    console.log('Получен сон от пользователя:', dream);

    // Обработка: оборачиваем в скобки
    const processedDream = `(${dream})`;

    // Эмулируем задержку (будто ИИ анализирует сон 😄)
    setTimeout(() => {
        res.json({ result: processedDream });
    }, 1500); // имитация задержки 1.5 сек
});

module.exports = router;