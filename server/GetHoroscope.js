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

// Получение московского времени
const getMoscowTime = () => {
    const now = new Date();
    // Московское время UTC+3
    const moscowTime = new Date(now.getTime() + (3 * 60 * 60 * 1000));
    return moscowTime;
};

// Получение правильного года (исправление для случаев, когда API возвращает неправильный год)
const getCurrentYear = () => {
    const now = new Date();
    return now.getFullYear();
};

// Форматирование даты в формате DD.MM.YYYY
const formatDate = (date) => {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}.${month}.${year}`;
};

// Создание fallback данных гороскопа
const createFallbackHoroscope = () => {
    const moscowTime = getMoscowTime();
    const yesterday = new Date(moscowTime.getTime() - (24 * 60 * 60 * 1000));
    const tomorrow = new Date(moscowTime.getTime() + (24 * 60 * 60 * 1000));
    const tomorrow02 = new Date(moscowTime.getTime() + (2 * 24 * 60 * 60 * 1000));
    
    const todayFormatted = formatDate(moscowTime);
    const yesterdayFormatted = formatDate(yesterday);
    const tomorrowFormatted = formatDate(tomorrow);
    const tomorrow02Formatted = formatDate(tomorrow02);
    
    console.log('Создаем fallback гороскоп на дату:', todayFormatted);
    
    const fallbackData = {
        horo: {
            date: [{
                $: {
                    yesterday: yesterdayFormatted,
                    today: todayFormatted,
                    tomorrow: tomorrowFormatted,
                    tomorrow02: tomorrow02Formatted
                }
            }],
            aries: [{ today: [`Сегодня для Овна день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            taurus: [{ today: [`Сегодня для Тельца день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            gemini: [{ today: [`Сегодня для Близнецов день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            cancer: [{ today: [`Сегодня для Рака день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            leo: [{ today: [`Сегодня для Льва день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            virgo: [{ today: [`Сегодня для Девы день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            libra: [{ today: [`Сегодня для Весов день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            scorpio: [{ today: [`Сегодня для Скорпиона день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            sagittarius: [{ today: [`Сегодня для Стрельца день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            capricorn: [{ today: [`Сегодня для Козерога день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            aquarius: [{ today: [`Сегодня для Водолея день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }],
            pisces: [{ today: [`Сегодня для Рыб день полон возможностей. Следуйте своей интуиции и не бойтесь принимать важные решения.`] }]
        }
    };
    
    return fallbackData;
};

// Проверка корректности дат в данных
const validateHoroscopeData = (data) => {
    try {
        if (!data.horo || !data.horo.date || !data.horo.date[0] || !data.horo.date[0].$) {
            return false;
        }
        
        const dateInfo = data.horo.date[0].$;
        const todayFromData = dateInfo.today;
        
        if (!todayFromData) {
            return false;
        }
        
        // Парсим дату из формата DD.MM.YYYY
        const [day, month, year] = todayFromData.split('.');
        const dataYear = parseInt(year);
        const currentYear = getCurrentYear();
        
        // Проверяем год - должен соответствовать текущему
        if (dataYear !== currentYear) {
            console.log(`Неправильный год в данных: ${dataYear}, ожидаем: ${currentYear}`);
            return false;
        }
        
        const dataDate = new Date(year, month - 1, day);
        
        // Получаем текущую московскую дату
        const moscowTime = getMoscowTime();
        const currentDate = new Date(moscowTime.getUTCFullYear(), moscowTime.getUTCMonth(), moscowTime.getUTCDate());
        
        // Проверяем, что дата из данных соответствует сегодняшней дате
        const timeDiff = Math.abs(dataDate.getTime() - currentDate.getTime());
        const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
        
        console.log('Проверка дат:', {
            dataDate: todayFromData,
            currentDate: formatDate(moscowTime),
            dataYear: dataYear,
            currentYear: currentYear,
            daysDiff: daysDiff
        });
        
        // Разрешаем разницу в 1 день (на случай разных часовых поясов)
        return daysDiff <= 1;
        
    } catch (error) {
        console.error('Ошибка валидации данных:', error);
        return false;
    }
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

        // Проверяем корректность полученных данных
        if (validateHoroscopeData(jsonData)) {
            fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2));
            console.log('JSON файл успешно обновлён из внешнего источника!');
            return true;
        } else {
            console.log('Данные из внешнего источника некорректны, используем fallback');
            throw new Error('Некорректные данные из внешнего источника');
        }
        
    } catch (error) {
        console.error('Ошибка при обновлении гороскопа из внешнего источника:', error.message);
        
        // Проверяем, существует ли файл гороскопа и актуален ли он
        if (fs.existsSync(outputPath)) {
            try {
                const existingData = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
                
                // Проверяем актуальность существующих данных
                if (validateHoroscopeData(existingData)) {
                    console.log('Используем существующий актуальный файл гороскопа...');
                    return false;
                } else {
                    console.log('Существующий файл устарел, создаем новые fallback данные...');
                }
            } catch (parseError) {
                console.log('Ошибка парсинга существующего файла, создаем новые fallback данные...');
            }
        }
        
        // Создаем fallback данные
        console.log('Создаем fallback данные гороскопа...');
        const fallbackData = createFallbackHoroscope();
        fs.writeFileSync(outputPath, JSON.stringify(fallbackData, null, 2));
        console.log('Создан fallback файл гороскопа с актуальной датой');
        return false;
    }
};

module.exports = {
    downloadAndConvert
};