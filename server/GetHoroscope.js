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

// Скачивание XML и создание JSON
const downloadAndConvert = async () => {
    try {
        const response = await axios.get('https://ignio.com/r/export/utf/xml/daily/com.xml');
        const jsonData = await convertXmlToJson(response.data);

        const outputPath = path.join(__dirname, 'horoscopes.json');
        fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2));
        console.log('JSON файл успешно обновлён!');
    } catch (error) {
        console.error('Ошибка при обновлении гороскопа:', error.message);
    }
};

module.exports = {
    downloadAndConvert
};