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

    // Проверяем баланс звёзд для авторизованных пользователей
    if (req.user) {
        try {
            const { checkConnection, pool } = require('../db.js');
            await checkConnection();
            const userBalance = await new Promise((resolve, reject) => {
                pool.query('SELECT premium FROM users WHERE user_id = ?', [req.user.id], (error, results) => {
                    if (error) reject(error);
                    else resolve(results);
                });
            });
            
            if (userBalance.length > 0 && userBalance[0].premium < 1) {
                return res.status(402).json({ error: 'Недостаточно звёзд для запроса' });
            }
        } catch (error) {
            console.error('Ошибка проверки баланса:', error);
            return res.status(500).json({ error: 'Ошибка проверки баланса' });
        }
    }

    // 🔹 Определяем данные пользователя: сначала из токена (если есть), потом из тела запроса
    let name, age, gender, userHistory = [];

    if (req.user) {
        // Загружаем данные пользователя из БД
        try {
            const { checkConnection, pool } = require('../db.js');
            await checkConnection();
            
            // Получаем данные пользователя из БД
            const userResult = await new Promise((resolve, reject) => {
                pool.query('SELECT username, birthdate, gender, result FROM users WHERE user_id = ?', [req.user.id], (error, results) => {
                    if (error) reject(error);
                    else resolve(results);
                });
            });
            
            if (userResult.length > 0) {
                const user = userResult[0];
                name = user.username || 'Дорогой пользователь';
                
                // Вычисляем возраст из birthdate
                if (user.birthdate) {
                    const birthDate = new Date(user.birthdate);
                    const today = new Date();
                    age = today.getFullYear() - birthDate.getFullYear();
                    const monthDiff = today.getMonth() - birthDate.getMonth();
                    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                        age--;
                    }
                } else {
                    age = null;
                }
                
                // Преобразуем пол из БД (male/female) в русский
                if (user.gender === 'male') {
                    gender = 'мужской';
                } else if (user.gender === 'female') {
                    gender = 'женский';
                } else {
                    gender = 'не указан';
                }
                
                // Получаем историю из result
                if (user.result) {
                    try {
                        const lastResult = JSON.parse(user.result);
                        if (lastResult && lastResult.type && lastResult.input) {
                            userHistory = [lastResult];
                        }
                    } catch (e) {
                        console.log('Ошибка парсинга result:', e);
                    }
                }
            } else {
                name = 'Дорогой пользователь';
                age = null;
                gender = 'не указан';
            }
        } catch (error) {
            console.log('Ошибка загрузки данных пользователя:', error);
            name = 'Дорогой пользователь';
            age = null;
            gender = 'не указан';
        }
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

        const analysis = await askGigaChat(`
            Ты — опытный толкователь снов, работающий с людьми уже 10 лет. Твоя задача — дать мудрое и деликатное толкование сна.

            🔹 Пользователь:
            - Имя: ${name}
            - Возраст: ${age || 'не указан'} (${ageGroup})
            - Пол: ${gender}${historyContext}

            🔹 Сон:
            "${dream}"

            🔹 Как отвечать:
            1. Начни с тёплого обращения по имени
            2. Если есть история обращений — мягко упомяни связь с предыдущими снами/вопросами, если она есть
            3. Если сон содержит интимные или деликатные темы — говори об этом тактично, как психолог: "Такие сны часто отражают потребность в близости и принятии"
            4. Если тема неподходящая — мягко переведи на символический уровень: "Этот образ в снах обычно говорит о..."
            5. Учитывай возраст: детям — проще, взрослым — глубже
            6. Объясни символику в 2-3 предложениях, дай практический совет
            7. Говори как живой человек, избегай штампов про "подсознание" и "символы"
            8. Если не можешь толковать — скажи: "Этот сон слишком личный, лучше обратиться к специалисту"
            9. Отвечай обычным текстом, без HTML тегов. Структурируй ответ абзацами.

            Ответ:
        `);

        console.log('Ответ от GigaChat:', analysis);
        
        // Списываем звёзды и сохраняем результат (только после успешного ответа)
        let newStarsBalance = null;
        if (req.user) {
            try {
                const { checkConnection, pool } = require('../db.js');
                await checkConnection();
                
                // Списываем 1 звезду
                await new Promise((resolve, reject) => {
                    pool.query('UPDATE users SET premium = premium - 1 WHERE user_id = ? AND premium >= 1', [req.user.id], (error, results) => {
                        if (error) reject(error);
                        else resolve(results);
                    });
                });
                
                // Получаем новый баланс
                const balanceResult = await new Promise((resolve, reject) => {
                    pool.query('SELECT premium FROM users WHERE user_id = ?', [req.user.id], (error, results) => {
                        if (error) reject(error);
                        else resolve(results);
                    });
                });
                
                if (balanceResult.length > 0) {
                    newStarsBalance = balanceResult[0].premium;
                }
                
                // Сохраняем результат
                const resultData = {
                    type: 'dream',
                    input: dream,
                    content: analysis
                };
                
                await new Promise((resolve, reject) => {
                    pool.query('UPDATE users SET result = ? WHERE user_id = ?', [JSON.stringify(resultData), req.user.id], (error) => {
                        if (error) reject(error);
                        else resolve();
                    });
                });
                
                console.log('Результат анализа сна сохранен, звёзды списаны');
            } catch (error) {
                console.log('Ошибка сохранения результата или списания звёзд:', error);
            }
        }
        
        res.json({ 
            result: analysis,
            stars: newStarsBalance // Возвращаем новый баланс звёзд
        });
    } catch (error) {
        console.error('Ошибка при анализе сна:', error.message);
        res.status(500).json({ error: 'Не удалось проанализировать сон' });
    }
});

module.exports = router;