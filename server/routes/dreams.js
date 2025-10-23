// routes/dreams.js

const express = require('express');
const router = express.Router();
const createGigaChatClient = require('./GigaChat');
const optionalAuth = require('./optionalAuth'); // ← новый middleware

const askGigaChat = createGigaChatClient();

// УБРАЛИ authenticateToken!
router.post('/submit', optionalAuth, async (req, res) => {
    const { dream, user: clientUser } = req.body;

    // 🔹 Валидация сна
    if (!dream || typeof dream !== 'string' || dream.trim().length === 0) {
        return res.status(400).json({ error: 'Сон не указан или некорректен' });
    }
    if (dream.length > 500) {
        return res.status(400).json({ error: 'Сон слишком длинный (макс. 500 символов)' });
    }

    // 🔹 Определяем данные пользователя: сначала из токена (если есть), потом из тела запроса
    let name, age, gender;

    if (req.user) {
        // Авторизованный — берём из токена
        name = req.user.name || 'Дорогой пользователь';
        age = req.user.age || null;
        gender = req.user.gender || 'не указан';
    } else {
        // Гость — берём из тела запроса (как раньше)
        name = typeof clientUser?.name === 'string' && clientUser.name.trim() !== ''
            ? clientUser.name.trim()
            : 'Дорогой пользователь';
        age = clientUser?.age ? Number(clientUser.age) : null;
        gender = ['мужской', 'женский'].includes(clientUser?.gender)
            ? clientUser.gender
            : 'не указан';
    }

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