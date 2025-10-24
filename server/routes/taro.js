// routes/taro.js

const express = require('express');
const createGigaChatClient = require('./GigaChat');
const optionalAuth = require('./optionalAuth'); // ← новый middleware

const router = express.Router();
const askGigaChat = createGigaChatClient();

// Полный набор карт (оставляем как есть)
const TAROT_CARDS = [
  {
    id: 0,
    name: 'Дурак',
    meaning: 'Новое начало, спонтанность, вера, невинность, путешествие',
  },
  {
    id: 1,
    name: 'Маг',
    meaning: 'Воля, талант, ресурсы, проявление, мастерство',
  },
  {
    id: 2,
    name: 'Верховная Жрица',
    meaning: 'Интуиция, тайны, подсознание, внутренний голос, мудрость',
  },
  {
    id: 3,
    name: 'Императрица',
    meaning: 'Плодородие, изобилие, забота, творчество, природа',
  },
  {
    id: 4,
    name: 'Император',
    meaning: 'Власть, структура, контроль, отцовство, порядок',
  },
  {
    id: 5,
    name: 'Иерофант',
    meaning: 'Традиции, духовность, наставничество, учения, ритуалы',
  },
  {
    id: 6,
    name: 'Влюблённые',
    meaning: 'Выбор, отношения, гармония, ценности, любовь',
  },
  {
    id: 7,
    name: 'Колесница',
    meaning: 'Победа, воля, движение, самоконтроль, решимость',
  },
  {
    id: 8,
    name: 'Сила',
    meaning: 'Мужество, терпение, внутренняя сила, сострадание, влияние',
  },
  {
    id: 9,
    name: 'Отшельник',
    meaning: 'Поиск истины, уединение, мудрость, самоанализ, свет в темноте',
  },
  {
    id: 10,
    name: 'Колесо Фортуны',
    meaning: 'Судьба, перемены, циклы, удача, неизбежность',
  },
  {
    id: 11,
    name: 'Справедливость',
    meaning: 'Баланс, честность, ответственность, правда, карма',
  },
  {
    id: 12,
    name: 'Повешенный',
    meaning: 'Жертва, новая перспектива, ожидание, сдача, пересмотр',
  },
  {
    id: 13,
    name: 'Смерть',
    meaning: 'Трансформация, конец этапа, обновление, перемены, освобождение',
  },
  {
    id: 14,
    name: 'Умеренность',
    meaning: 'Баланс, гармония, терпение, умеренность, исцеление',
  },
  {
    id: 15,
    name: 'Дьявол',
    meaning: 'Привязанности, искушение, иллюзии, зависимость, материализм',
  },
  {
    id: 16,
    name: 'Башня',
    meaning: 'Кризис, разрушение, прозрение, освобождение, правда',
  },
  {
    id: 17,
    name: 'Звезда',
    meaning: 'Надежда, вдохновение, вера, исцеление, свет в конце тоннеля',
  },
  {
    id: 18,
    name: 'Луна',
    meaning: 'Иллюзии, страхи, бессознательное, интуиция, тайны',
  },
  {
    id: 19,
    name: 'Солнце',
    meaning: 'Радость, успех, ясность, жизненная сила, победа',
  },
  {
    id: 20,
    name: 'Суд',
    meaning: 'Пробуждение, возрождение, призыв, искупление, новое начало',
  },
  {
    id: 21,
    name: 'Мир',
    meaning: 'Завершение, гармония, достижение, целостность, путешествие завершено',
  }
];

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