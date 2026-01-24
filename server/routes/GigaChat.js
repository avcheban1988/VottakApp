// routes/GigaChat.js

const axios = require('axios');
const https = require('https');
require('dotenv').config();

// 🟡 Кэш для access_token
let tokenCache = null;
let tokenExpiry = null; // будем считать, что токен живёт 25 минут (30 - запас)


// Добавьте проверку в начале getAccessToken()
console.log('GIGACHAT_AUTH_KEY:', process.env.GIGACHAT_AUTH_KEY ? 'установлен' : 'отсутствует');
console.log('GIGACHAT_SCOPE:', process.env.GIGACHAT_SCOPE || 'не указан');

async function getAccessToken() {
    // ✅ Проверяем, есть ли валидный токен в кэше

    // Для B2B используем Authorization key напрямую, для PERS - Client ID:Secret
    const useAuthKey = process.env.GIGACHAT_AUTH_KEY && process.env.GIGACHAT_SCOPE === 'GIGACHAT_API_B2B';
    
    if (useAuthKey) {
        if (!process.env.GIGACHAT_AUTH_KEY || !process.env.GIGACHAT_SCOPE) {
            console.error("❌ Отсутствуют GIGACHAT_AUTH_KEY или GIGACHAT_SCOPE для B2B!");
            throw new Error('Неполные учетные данные GigaChat B2B');
        }
    } else {
        if (!process.env.GIGACHAT_CLIENT_ID || !process.env.GIGACHAT_CLIENT_SECRET || !process.env.GIGACHAT_SCOPE) {
            console.error("❌ Отсутствуют GIGACHAT_CLIENT_ID, GIGACHAT_CLIENT_SECRET или GIGACHAT_SCOPE!");
            throw new Error('Неполные учетные данные GigaChat');
        }
    }

    if (tokenCache && tokenExpiry > Date.now()) {
        return tokenCache;
    }

    const url = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
    
    // Для B2B используем Authorization key напрямую, для PERS формируем из Client ID:Secret
    const authHeader = useAuthKey 
        ? `Basic ${process.env.GIGACHAT_AUTH_KEY}`
        : `Basic ${Buffer.from(`${process.env.GIGACHAT_CLIENT_ID}:${process.env.GIGACHAT_CLIENT_SECRET}`).toString('base64')}`;

    try {
        const response = await axios.post(
            url,
            'scope=' + encodeURIComponent(process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS'),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json',
                    'Authorization': authHeader,
                    'RqUID': generateRqUID(),
                },
                httpsAgent: new https.Agent({ rejectUnauthorized: false }),
                timeout: 10000,
            }
        );

        const token = response.data.access_token;
        tokenCache = token;
        tokenExpiry = Date.now() + 25 * 60 * 1000; // 25 минут

        console.log('✅ Новый access_token получен и закэширован');
        return token;
    } catch (error) {
        console.error('❌ Ошибка получения токена:', {
            status: error.response?.status,
            data: error.response?.data,
            headers: error.response?.headers,
            code: error.code,
            message: error.message,
        });
        throw new Error('Не удалось получить токен от GigaChat');
    }
}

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
            console.error('❌ Ошибка при запросе к GigaChat:', {
                status: error.response?.status,
                data: error.response?.data,
                headers: error.response?.headers,
                code: error.code,
                message: error.message,
            });
            throw new Error(`GigaChat API error: ${error.message}`);
        }
    };
}

// Генерация UUID v4 без зависимостей (совместимо со старыми Node/Passenger)
function generateRqUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

module.exports = createGigaChatClient;