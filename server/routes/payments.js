const express = require('express');
const https = require('https');
const router = express.Router();
const { executeQuery } = require('../db');
const logger = require('../logger');

// ⚠️ ВНИМАНИЕ: Используются ТЕСТОВЫЕ ключи ЮKassa
// Shop ID: 1221706
// Secret Key: test_mhzFZVkC5Xn9s-6eYn1rWfhWmnbNgx4Qvvpe_lUPADI
// Для продакшна замените на боевые ключи в .env файлах

// Создание платежа
router.post('/create-payment', async (req, res) => {
    try {
        const { amount, description, userId, userEmail } = req.body;
        
        const auth = Buffer.from(`${process.env.YOOKASSA_SHOP_ID}:${process.env.YOOKASSA_SECRET_KEY}`).toString('base64');
        const idempotenceKey = require('crypto').randomUUID();
        
        const paymentData = {
            amount: {
                value: amount.toFixed(2),
                currency: 'RUB'
            },
            capture: true,
            confirmation: {
                type: 'redirect',
                return_url: `${process.env.CLIENT_URL}/buy-stars`
            },
            description: description || 'Покупка звезд',
            metadata: {
                userId: userId
            },
            receipt: {
                customer: {
                    email: userEmail || 'customer@example.com'
                },
                items: [{
                    description: description || 'Покупка звезд',
                    quantity: '1.00',
                    amount: {
                        value: amount.toFixed(2),
                        currency: 'RUB'
                    },
                    vat_code: 1
                }]
            }
        };
        
        const payment = await new Promise((resolve, reject) => {
            const postData = JSON.stringify(paymentData);
            
            const options = {
                hostname: 'api.yookassa.ru',
                port: 443,
                path: '/v3/payments',
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Idempotence-Key': idempotenceKey,
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                }
            };
            
            const req = https.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        if (res.statusCode >= 200 && res.statusCode < 300) {
                            resolve(result);
                        } else {
                            reject(new Error(result.description || 'Ошибка создания платежа'));
                        }
                    } catch (error) {
                        reject(error);
                    }
                });
            });
            
            req.on('error', (error) => {
                reject(error);
            });
            
            req.write(postData);
            req.end();
        });
        
        // Сохраняем платеж в БД
        await executeQuery(
            'INSERT INTO payments (payment_id, user_id, amount, status, description) VALUES (?, ?, ?, ?, ?)',
            [payment.id, userId, amount, 'pending', description]
        );
        
        logger.info('Платеж создан', {
            paymentId: payment.id,
            userId,
            amount,
            description
        });
        
        res.json(payment);
    } catch (error) {
        logger.error('Ошибка создания платежа', {
            userId: req.body.userId,
            amount: req.body.amount,
            error: error.message,
            stack: error.stack
        });
        res.status(500).json({ error: error.message });
    }
});

// Webhook для уведомлений от ЮKassa
router.post('/webhook', async (req, res) => {
    try {
        console.log('\n=== WEBHOOK ПОЛУЧЕН ===');
        console.log('Время:', new Date().toISOString());
        console.log('Данные:', JSON.stringify(req.body, null, 2));
        
        // В вебхуках ЮKassa поле называется `event`, а не `type`
        const { event, object } = req.body;
        console.log('Событие вебхука:', event, 'Статус платежа:', object?.status);
        console.log('========================');
        
        if (event === 'payment.succeeded') {
            const paymentId = object.id;
            const userId = object.metadata?.userId;
            const amount = parseFloat(object.amount.value);
            
            // Обновляем статус платежа
            await executeQuery(
                'UPDATE payments SET status = ? WHERE payment_id = ?',
                ['succeeded', paymentId]
            );
            
            // Начисляем звезды
            if (userId) {
                // Получаем текущее количество звезд
                const userBefore = await executeQuery(
                    'SELECT username, premium FROM users WHERE user_id = ?',
                    [userId]
                );
                
                const stars = calculateStars(amount);
                
                await executeQuery(
                    'UPDATE users SET premium = premium + ? WHERE user_id = ?',
                    [stars, userId]
                );
                
                const starsBefore = userBefore[0]?.premium || 0;
                const starsAfter = starsBefore + stars;
                const username = userBefore[0]?.username || `ID:${userId}`;
                
                console.log(`=== ОПЛАТА ОБРАБОТАНА (WEBHOOK) ===`);
                console.log(`Пользователь: ${username} (ID: ${userId})`);
                console.log(`Платеж: ${paymentId}`);
                console.log(`Сумма: ${amount} руб.`);
                console.log(`Звезд было: ${starsBefore}`);
                console.log(`Купил звезд: ${stars}`);
                console.log(`Звезд стало: ${starsAfter}`);
                console.log(`=======================================`);
                
                logger.success('Звезды начислены', {
                    paymentId,
                    userId,
                    username,
                    amount,
                    starsBefore,
                    starsAdded: stars,
                    starsAfter,
                    method: 'webhook'
                });
            }
        }
        
        res.status(200).send('OK');
    } catch (error) {
        logger.error('Ошибка обработки webhook', {
            error: error.message,
            stack: error.stack,
            body: req.body
        });
        res.status(500).json({ error: error.message });
    }
});

// Функция расчета звезд по сумме
function calculateStars(amount) {
    if (amount >= 1400) return 100;
    if (amount >= 800) return 50;
    if (amount >= 440) return 25;
    if (amount >= 100) return 5;
    return 0;
}

// Мануальная проверка статуса платежа
router.post('/check-payment', async (req, res) => {
    try {
        const { paymentId } = req.body;
        
        const auth = Buffer.from(`${process.env.YOOKASSA_SHOP_ID}:${process.env.YOOKASSA_SECRET_KEY}`).toString('base64');
        
        const payment = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'api.yookassa.ru',
                port: 443,
                path: `/v3/payments/${paymentId}`,
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/json'
                }
            };
            
            const req = https.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        resolve(result);
                    } catch (error) {
                        reject(error);
                    }
                });
            });
            
            req.on('error', (error) => {
                reject(error);
            });
            
            req.end();
        });
        
        if (payment.status === 'succeeded') {
            const userId = payment.metadata?.userId;
            const amount = parseFloat(payment.amount.value);
            
            // Обновляем статус платежа
            await executeQuery(
                'UPDATE payments SET status = ? WHERE payment_id = ?',
                ['succeeded', paymentId]
            );
            
            // Начисляем звезды
            if (userId) {
                // Получаем текущее количество звезд
                const userBefore = await executeQuery(
                    'SELECT username, premium FROM users WHERE user_id = ?',
                    [userId]
                );
                
                const stars = calculateStars(amount);
                
                await executeQuery(
                    'UPDATE users SET premium = premium + ? WHERE user_id = ?',
                    [stars, userId]
                );
                
                const starsBefore = userBefore[0]?.premium || 0;
                const starsAfter = starsBefore + stars;
                const username = userBefore[0]?.username || `ID:${userId}`;
                
                console.log(`=== ОПЛАТА ОБРАБОТАНА (MANUAL CHECK) ===`);
                console.log(`Пользователь: ${username} (ID: ${userId})`);
                console.log(`Платеж: ${paymentId}`);
                console.log(`Сумма: ${amount} руб.`);
                console.log(`Звезд было: ${starsBefore}`);
                console.log(`Купил звезд: ${stars}`);
                console.log(`Звезд стало: ${starsAfter}`);
                console.log(`=======================================`);
            }
        }
        
        res.json(payment);
    } catch (error) {
        logger.error('Ошибка проверки платежа', {
            paymentId: req.body.paymentId,
            error: error.message,
            stack: error.stack
        });
        res.status(500).json({ error: error.message });
    }
});

// Проверка статуса платежа для фронтенда
router.post('/check-payment-status', async (req, res) => {
    try {
        const { paymentId } = req.body;
        
        // Проверяем статус в нашей БД
        const payment = await executeQuery(
            'SELECT status FROM payments WHERE payment_id = ?',
            [paymentId]
        );
        
        if (payment.length > 0) {
            res.json({ status: payment[0].status });
        } else {
            res.json({ status: 'not_found' });
        }
    } catch (error) {
        console.error('Ошибка проверки статуса:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;