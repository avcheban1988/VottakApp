// routes/GigaChat.js

const axios = require('axios');
const https = require('https');
require('dotenv').config();

async function getAccessToken() {
    const url = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
    const credentials = Buffer.from(
        `${process.env.GIGACHAT_CLIENT_ID}:${process.env.GIGACHAT_CLIENT_SECRET}`
    ).toString('base64');

    try {
        const response = await axios.post(
            url,
            'scope=GIGACHAT_API_PERS',
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json',
                    'Authorization': `Basic ${credentials}`,
                    'RqUID': require('uuid').v4(),
                },
                httpsAgent: new https.Agent({ rejectUnauthorized: false }),
                timeout: 10000,
            }
        );
        return response.data.access_token;
    } catch (error) {
        console.error('Ошибка получения токена:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });
        throw new Error('Не удалось получить токен от GigaChat');
    }
}

// Функция-фабрика — возвращает функцию для отправки запросов
function createGigaChatClient() {
    return async function (prompt) {
        try {
            const token = await getAccessToken();

            const response = await axios.post(
                'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
                {
                    model: 'GigaChat',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.7,
                    max_tokens: 1024,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
                }
            );

            return response.data.choices[0]?.message?.content?.trim() || 'Пустой ответ';
        } catch (error) {
            console.error('Ошибка при запросе к GigaChat:', error.message);
            throw new Error(`GigaChat API error: ${error.message}`);
        }
    };
}

// ✅ ЭКСПОРТИРУЕМ ФУНКЦИЮ
module.exports = createGigaChatClient;