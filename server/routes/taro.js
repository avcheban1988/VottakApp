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
    let name, age, gender, userHistory = [];

    if (req.user) {
        name = req.user.name || 'Дорогой пользователь';
        age = req.user.age || null;
        gender = req.user.gender || 'не указан';
        
        // Получаем последний результат
        try {
            const { checkConnection, pool } = require('../db.js');
            await checkConnection();
            const historyResult = await new Promise((resolve, reject) => {
                pool.query('SELECT result FROM users WHERE user_id = ?', [req.user.id], (error, results) => {
                    if (error) reject(error);
                    else resolve(results);
                });
            });
            
            if (historyResult.length > 0 && historyResult[0].result) {
                try {
                    const lastResult = JSON.parse(historyResult[0].result);
                    if (lastResult && lastResult.type && lastResult.input) {
                        userHistory = [lastResult];
                    }
                } catch (e) {
                    console.log('Ошибка парсинга result:', e);
                }
            }
        } catch (error) {
            console.log('Ошибка получения последнего результата:', error);
        }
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
    console.log('История пользователя:', userHistory.length, 'записей');

    try {
        // Формируем контекст последнего результата
        let historyContext = '';
        if (userHistory.length > 0) {
            const lastResult = userHistory[0];
            if (lastResult.type === 'dream') {
                historyContext = `\n\n🔹 Последний анализ: Сон - "${lastResult.input.substring(0, 50)}..."\n(Учитывай связь с предыдущим сном, если она есть)`;
            } else if (lastResult.type === 'tarot') {
                historyContext = `\n\n🔹 Последний анализ: Таро - "${lastResult.input.substring(0, 50)}..."\n(Учитывай связь с предыдущим вопросом, если она есть)`;
            }
        }

        const interpretation = await askGigaChat(`
            Ты — опытный таролог-консультант с 15-летним опытом. Ты умеешь деликатно работать с любыми вопросами и давать мудрые советы.

            🔹 Пользователь:
            - Имя: ${name}
            - Возраст: ${age || 'не указан'}
            - Пол: ${gender}${historyContext}

            🔹 Вопрос/ситуация:
            "${question}"

            🔹 Выпавшая карта: ${selectedCard.name}
            🔹 Основное значение: ${selectedCard.meaning}

            🔹 Как отвечать:
            1. Начни с тёплого обращения по имени
            2. Если есть история обращений — мягко упомяни связь с предыдущими снами/вопросами, если она есть
            3. Если вопрос о личных отношениях или интимности — говори тактично: "Карты говорят о вашей потребности в глубокой эмоциональной связи"
            4. Если вопрос неподходящий — мягко перенаправь: "Карты показывают вашу внутреннюю силу и мудрость"
            5. Объясни, почему выпала именно эта карта
            6. Дай развёрнутое толкование (2-3 абзаца)
            7. Дай практические советы на ближайшее время
            8. Говори как живой человек, избегай штампов про "энергии" и "вселенную"
            9. Если не можешь ответить на вопрос — скажи: "Этот вопрос слишком личный для карт, лучше обратиться к специалисту"
            10. Отвечай обычным текстом, без HTML тегов. Структурируй ответ абзацами.

            Ответ:
        `);

        console.log('Ответ от GigaChat для Таро:', interpretation);

        // Сохраняем текущий результат
        if (req.user) {
            try {
                const { checkConnection, pool } = require('../db.js');
                await checkConnection();
                
                const resultData = {
                    type: 'tarot',
                    input: question,
                    content: {
                        card: selectedCard.name,
                        interpretation: interpretation
                    }
                };
                
                await new Promise((resolve, reject) => {
                    pool.query('UPDATE users SET result = ? WHERE user_id = ?', [JSON.stringify(resultData), req.user.id], (error) => {
                        if (error) reject(error);
                        else resolve();
                    });
                });
                
                console.log('Результат таро сохранен');
            } catch (error) {
                console.log('Ошибка сохранения результата:', error);
            }
        }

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