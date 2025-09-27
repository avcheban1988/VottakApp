const axios = require('axios');
const fs = require('fs');
const parser = require('xml2js');
const path = require('path');

// Конвертация XML в JSON
const convertXmlToJson = async (xml) => {
    return new Promise((resolve, reject) => {
        parser.parseString(xml, (err, result) => {
            if (err) {
                return reject(err);
            }
            resolve(result);
        });
    });
};

// Создание fallback данных гороскопа
const createFallbackHoroscope = () => {
    const signs = [
        'Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева',
        'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'
    ];
    
    const fallbackData = {
        horoscope: {
            date: new Date().toISOString().split('T')[0],
            signs: signs.map(sign => ({
                name: sign,
                text: `Сегодня для ${sign} день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`
            }))
        }
    };
    
    return fallbackData;
};

// Скачивание XML и создание JSON
const downloadAndConvert = async () => {
    const outputPath = path.join(__dirname, 'horoscopes.json');
    
    try {
        console.log('Попытка обновления гороскопа...');
        
        // Настройки для axios с таймаутом
        const axiosConfig = {
            timeout: 10000, // 10 секунд таймаут
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        };
        
        const response = await axios.get('https://ignio.com/r/export/utf/xml/daily/com.xml', axiosConfig);
        const jsonData = await convertXmlToJson(response.data);

        fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2));
        console.log('JSON файл успешно обновлён из внешнего источника!');
        return true;
        
    } catch (error) {
        console.error('Ошибка при обновлении гороскопа из внешнего источника:', error.message);
        
        // Проверяем, существует ли файл гороскопа
        if (fs.existsSync(outputPath)) {
            console.log('Используем существующий файл гороскопа...');
            return false;
        }
        
        // Создаем fallback данные
        console.log('Создаем fallback данные гороскопа...');
        const fallbackData = createFallbackHoroscope();
        fs.writeFileSync(outputPath, JSON.stringify(fallbackData, null, 2));
        console.log('Создан fallback файл гороскопа');
        return false;
    }
};

module.exports = {
    downloadAndConvert
};