// routes/dreams.js

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
require('dotenv').config();
const createGigaChatClient = require('./GigaChat'); // ✅ импорт

// 🔥 Проверка:
console.log('createGigaChatClient — тип:', typeof createGigaChatClient);

// Создаём клиент
const askGigaChat = createGigaChatClient(); // ✅ вызываем функцию

// Middleware для проверки аутентификации
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Токен доступа не предоставлен' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        console.error('Ошибка проверки токена:', error.message);
        return res.status(403).json({ error: 'Недействительный токен' });
    }
};

router.post('/submit', authenticateToken, async (req, res) => {
    const { dream, user } = req.body;

    // 🔹 Валидация сна
    if (!dream || typeof dream !== 'string' || dream.trim().length === 0) {
        return res.status(400).json({ error: 'Сон не указан или некорректен' });
    }

    if (dream.length > 500) {
        return res.status(400).json({ error: 'Сон слишком длинный (макс. 500 символов)' });
    }

    // 🔹 Безопасное извлечение данных пользователя
    const name = typeof user?.name === 'string' && user.name.trim() !== ''
        ? user.name.trim()
        : 'Дорогой пользователь';

    const age = user?.age ? Number(user.age) : null;
    const gender = ['мужской', 'женский'].includes(user?.gender)
        ? user.gender
        : 'не указан';

    // 🔹 Формируем возрастную категорию
    let ageGroup = 'взрослый';
    if (age && age < 18) ageGroup = 'подросток/ребёнок';
    if (age && age > 60) ageGroup = 'пожилой';

    console.log(`Получен сон от ${name} (${age || 'не указан'} лет, пол: ${gender}):`, dream);

    try {
        const analysis = await askGigaChat(`
            Ты — толкователь снов с 10-летним опытом. Проанализируй сон, учитывая личность человека.

            🔹 Пользователь:
            - Имя: ${name}
            - Возраст: ${age || 'не указан'} (${ageGroup})
            - Пол: ${gender}

            🔹 Сон:
            "${dream}"

            🔹 Инструкции:
            1. Начни с тёплого обращения по имени.
            2. Учти возраст и пол: например, полёт у ребёнка — свобода, у взрослого — карьерный рост.
            3. Объясни символику кратко, в одном абзаце (не более 5 предложений).
            4. Говори на русском, в поддерживающем, спокойном тоне.
            5. Не используй шаблонные фразы вроде "символизирует подсознательное желание".
            6. Не упоминай, что ты ИИ.

            Ответ:
        `);

        console.log('Ответ от GigaChat:', analysis);
        res.json({ result: analysis });
    } catch (error) {
        console.error('Ошибка при анализе сна:', error.message);
        res.status(500).json({ error: 'Не удалось проанализировать сон' });
    }
});

module.exports = router;