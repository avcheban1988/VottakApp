const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const horoscopeFilePath = path.join(__dirname, '../horoscopes.json');

router.get('/api/horoscope', (req, res) => {
    fs.readFile(horoscopeFilePath, 'utf8', (err, data) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            return res.status(500).send('Ошибка чтения файла');
        }

        try {
            const jsonData = JSON.parse(data);
            res.json(jsonData);
        } catch (parseError) {
            console.error('Ошибка парсинга JSON:', parseError);
            res.status(500).send('Ошибка парсинга данных');
        }
    });
});

module.exports = router;