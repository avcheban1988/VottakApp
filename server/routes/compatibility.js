const express = require('express');
const router = express.Router();
const { executeQuery } = require('../db');
const jwt = require('jsonwebtoken');
const createGigaChatClient = require('./GigaChat');

const askGigaChat = createGigaChatClient();

// Мидлвар для обязательной аутентификации
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Необходима авторизация' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Невалидный токен' });
    }
};

// Анализ совместимости
router.post('/compatibility', authenticateToken, async (req, res) => {
    try {
        const { userBirthTime, partnerName, partnerBirthDate, partnerBirthTime, partnerZodiacSign } = req.body;
        const userId = req.user.id;

        // Проверяем наличие обязательных данных
        if (!partnerBirthDate) {
            return res.status(400).json({ error: 'Дата рождения партнера обязательна' });
        }

        // Получаем данные пользователя
        const userResult = await executeQuery(
            'SELECT username, birthdate, premium FROM users WHERE user_id = ?',
            [userId]
        );

        if (userResult.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        const user = userResult[0];

        // Проверяем баланс звезд
        if (!user.premium || user.premium < 1) {
            return res.status(422).json({ error: 'Недостаточно звезд для анализа совместимости' });
        }

        // Списываем 1 звезду
        await executeQuery(
            'UPDATE users SET premium = premium - 1 WHERE user_id = ?',
            [userId]
        );

        // Форматируем данные для анализа
        const userBirthDate = new Date(user.birthdate).toLocaleDateString('ru-RU');
        const partnerBirthDateFormatted = new Date(partnerBirthDate).toLocaleDateString('ru-RU');

        // Определяем знак зодиака пользователя
        const getUserZodiacSign = (birthDate) => {
            const date = new Date(birthDate);
            const month = date.getMonth() + 1;
            const day = date.getDate();
            
            if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Овен';
            if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Телец';
            if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Близнецы';
            if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Рак';
            if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Лев';
            if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Дева';
            if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Весы';
            if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Скорпион';
            if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Стрелец';
            if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Козерог';
            if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Водолей';
            if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Рыбы';
            return 'Неизвестно';
        };

        const userZodiacSign = getUserZodiacSign(user.birthdate);
        const partnerZodiacSignRu = partnerZodiacSign ? 
            zodiacSignsMap[partnerZodiacSign] || getUserZodiacSign(partnerBirthDate) :
            getUserZodiacSign(partnerBirthDate);

        // Создаем промпт для GigaChat
        const prompt = `На основе астрологических данных проанализируй совместимость двух людей:

${user.username} (первый человек):
- Дата рождения: ${userBirthDate}
- Знак зодиака: ${userZodiacSign}
${userBirthTime ? `- Время рождения: ${userBirthTime}` : ''}

${partnerName || 'Партнер'} (второй человек):
- Дата рождения: ${partnerBirthDateFormatted}
- Знак зодиака: ${partnerZodiacSignRu}
${partnerBirthTime ? `- Время рождения: ${partnerBirthTime}` : ''}

Описание должно включать:
- Краткий портрет каждого (сильные и слабые черты)
- Уровень совместимости (эмоциональный, интеллектуальный, духовный)
- Рекомендации по улучшению отношений

Обращайся к ${user.username} и ${partnerName || 'партнеру'} по именам в ответе. Ответ должен быть структурированным, позитивным и практичным. Объем: 300-500 слов.`;

        // Отправляем запрос к GigaChat
        const analysis = await askGigaChat(prompt);

        console.log(`=== АНАЛИЗ СОВМЕСТИМОСТИ ===`);
        console.log(`Пользователь: ${user.username} (ID: ${userId})`);
        console.log(`Партнер: ${partnerBirthDateFormatted}`);
        console.log(`Звезд было: ${user.premium}, стало: ${user.premium - 1}`);
        console.log(`=============================`);

        res.json({ analysis });

    } catch (error) {
        console.error('Ошибка анализа совместимости:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Маппинг знаков зодиака
const zodiacSignsMap = {
    'aries': 'Овен',
    'taurus': 'Телец',
    'gemini': 'Близнецы',
    'cancer': 'Рак',
    'leo': 'Лев',
    'virgo': 'Дева',
    'libra': 'Весы',
    'scorpio': 'Скорпион',
    'sagittarius': 'Стрелец',
    'capricorn': 'Козерог',
    'aquarius': 'Водолей',
    'pisces': 'Рыбы'
};

module.exports = router;