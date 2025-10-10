const axios = require('axios');
require('dotenv').config();

async function testDreamAnalysis() {
    try {
        console.log('🔍 Тестируем анализ снов...');
        
        // Сначала получим токен (авторизуемся)
        const loginResponse = await axios.post('http://localhost:7003/auth/login', {
            email: 'webneo@list.ru',
            password: '123456'  // Попробуем стандартный пароль
        });
        
        const token = loginResponse.data.token;
        console.log('✅ Токен получен:', token ? 'да' : 'нет');
        
        // Теперь протестируем анализ сна
        const dreamResponse = await axios.post('http://localhost:7003/dreams/submit', {
            dream: 'Мне приснилось, что я летаю над городом',
            user: {
                name: 'Тестовый пользователь',
                gender: 'мужской',
                age: 25
            }
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('✅ Анализ сна успешен:', dreamResponse.data.result);
        
    } catch (error) {
        console.error('❌ Ошибка:', error.response?.data || error.message);
        console.error('Статус:', error.response?.status);
    }
}

testDreamAnalysis();
