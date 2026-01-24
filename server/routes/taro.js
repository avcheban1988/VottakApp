// routes/taro.js

const express = require('express');
const createGigaChatClient = require('./GigaChat');
const optionalAuth = require('./optionalAuth');

const router = express.Router();
const askGigaChat = createGigaChatClient();

const TAROT_CARDS = [
  { id: 0, name: 'Дурак', meaning: 'Новое начало, спонтанность, вера, невинность, путешествие' },
  { id: 1, name: 'Маг', meaning: 'Воля, талант, ресурсы, проявление, мастерство' },
  { id: 2, name: 'Верховная Жрица', meaning: 'Интуиция, тайны, подсознание, внутренний голос, мудрость' },
  { id: 3, name: 'Императрица', meaning: 'Плодородие, изобилие, забота, творчество, природа' },
  { id: 4, name: 'Император', meaning: 'Власть, структура, контроль, отцовство, порядок' },
  { id: 5, name: 'Иерофант', meaning: 'Традиции, духовность, наставничество, учения, ритуалы' },
  { id: 6, name: 'Влюблённые', meaning: 'Выбор, отношения, гармония, ценности, любовь' },
  { id: 7, name: 'Колесница', meaning: 'Победа, воля, движение, самоконтроль, решимость' },
  { id: 8, name: 'Сила', meaning: 'Мужество, терпение, внутренняя сила, сострадание, влияние' },
  { id: 9, name: 'Отшельник', meaning: 'Поиск истины, уединение, мудрость, самоанализ, свет в темноте' },
  { id: 10, name: 'Колесо Фортуны', meaning: 'Судьба, перемены, циклы, удача, неизбежность' },
  { id: 11, name: 'Справедливость', meaning: 'Баланс, честность, ответственность, правда, карма' },
  { id: 12, name: 'Повешенный', meaning: 'Жертва, новая перспектива, ожидание, сдача, пересмотр' },
  { id: 13, name: 'Смерть', meaning: 'Трансформация, конец этапа, обновление, перемены, освобождение' },
  { id: 14, name: 'Умеренность', meaning: 'Баланс, гармония, терпение, умеренность, исцеление' },
  { id: 15, name: 'Дьявол', meaning: 'Привязанности, искушение, иллюзии, зависимость, материализм' },
  { id: 16, name: 'Башня', meaning: 'Кризис, разрушение, прозрение, освобождение, правда' },
  { id: 17, name: 'Звезда', meaning: 'Надежда, вдохновение, вера, исцеление, свет в конце тоннеля' },
  { id: 18, name: 'Луна', meaning: 'Иллюзии, страхи, бессознательное, интуиция, тайны' },
  { id: 19, name: 'Солнце', meaning: 'Радость, успех, ясность, жизненная сила, победа' },
  { id: 20, name: 'Суд', meaning: 'Пробуждение, возрождение, призыв, искупление, новое начало' },
  { id: 21, name: 'Мир', meaning: 'Завершение, гармония, достижение, целостность, путешествие завершено' }
];

router.post('/draw', optionalAuth, async (req, res) => {
  const { question, user: clientUser } = req.body;

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({ error: 'Вопрос не указан или некорректен' });
  }
  if (question.length > 500) {
    return res.status(400).json({ error: 'Вопрос слишком длинный (макс. 500 символов)' });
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
            if (lastResult && lastResult.type === 'tarot') {
              userHistory = [lastResult];
            }
          } catch (e) {
            console.log('Ошибка парсинга истории:', e);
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
    let historyContext = '';
    if (userHistory.length > 0) {
      const last = userHistory[0];
      if (last.type === 'tarot') {
        historyContext = `\n\nРанее ты спрашивал(а): "${last.input.substring(0, 80)}..."`;
      }
    }

    const interpretation = await askGigaChat(`
Ты — таролог с многолетним опытом, но главное — ты говоришь как живой человек: мягко, тепло, без жаргона и штампов. Не используй слова вроде «энергия», «вибрации», «карма» или «вселенная». Не пиши списки, маркеры, подзаголовки, нумерацию. Не задавай вопросов в конце. Не объясняй, что такое карта — просто толкуй.

Говори так, будто сидишь напротив за чашкой чая и хочешь помочь. Используй метафоры, образы, тёплые сравнения. Если вопрос о боли — будь бережным. Если о любви — деликатным. Если о выборе — честным, но не пугающим.

Контекст:
— Имя: ${name}
— Возраст: ${age || 'не указан'}
— Пол: ${gender}${historyContext}

Вопрос: "${question}"
Выпала карта: ${selectedCard.name}
Её значение: ${selectedCard.meaning}

Напиши цельный, связный текст — как настоящее толкование. Объём: 1200–2200 символов. Пиши от сердца, а не по шаблону.
`);

    // Очистка от возможных артефактов (например, "Ответ:" в начале)
    let cleanInterpretation = interpretation.trim();
    if (cleanInterpretation.toLowerCase().startsWith('ответ:')) {
      cleanInterpretation = cleanInterpretation.substring(6).trim();
    }

    console.log('Ответ от GigaChat для Таро:', cleanInterpretation);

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
          type: 'tarot',
          input: question,
          content: {
            card: selectedCard.name,
            interpretation: cleanInterpretation
          }
        };
        await new Promise((resolve, reject) => {
          pool.query('UPDATE users SET result = ? WHERE user_id = ?', [JSON.stringify(resultData), req.user.id], (error) => {
            if (error) reject(error);
            else resolve();
          });
        });
        console.log('Результат таро сохранён, звёзды списаны');
      } catch (error) {
        console.log('Ошибка сохранения результата или списания звёзд:', error);
      }
    }

    res.json({
      card: selectedCard,
      interpretation: cleanInterpretation,
      stars: newStarsBalance // Возвращаем новый баланс звёзд
    });
  } catch (error) {
    console.error('Ошибка при толковании карты:', error.message);
    res.status(500).json({ error: 'Не удалось получить толкование карты' });
  }
});

module.exports = router;