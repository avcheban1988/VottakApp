const axios = require('axios');
const { parseString } = require('xml2js');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

class HoroscopeService {
    constructor() {
        this.horoscopeData = null;
        this.dataFilePath = path.join(__dirname, 'horoscopeData.json');
        this.xmlUrl = 'https://ignio.com/r/export/utf/xml/daily/com.xml';

        this.init();
    }

    async init() {
        await this.loadData();
        this.scheduleDailyUpdate();
    }

    async loadData() {
        try {
            if (fs.existsSync(this.dataFilePath)) {
                const fileData = fs.readFileSync(this.dataFilePath, 'utf8');
                this.horoscopeData = JSON.parse(fileData);
                console.log('Horoscope data loaded from file');
            }
            await this.updateHoroscopeData();
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    async updateHoroscopeData() {
        try {
            console.log('Updating horoscope data...');
            const response = await axios.get(this.xmlUrl);
            const xmlData = response.data;

            parseString(xmlData, (err, result) => {
                if (err) {
                    throw err;
                }

                // Обрабатываем новую структуру XML
                if (result.horo && result.horo.$.date) {
                    this.horoscopeData = this.transformNewData(result);
                    this.saveDataToFile();
                    console.log('Horoscope data updated successfully');
                } else {
                    throw new Error('Invalid XML structure received');
                }
            });
        } catch (error) {
            console.error('Error updating horoscope data:', error.message);
        }
    }

    transformNewData(xmlData) {
        const date = xmlData.horo.$.date;
        const transformed = {
            date: date,
            signs: {}
        };

        // Обрабатываем все элементы в horo
        Object.keys(xmlData.horo).forEach(key => {
            // Ищем элементы знаков зодиака (обычно они называются aries, taurus и т.д.)
            if (key.length > 2 && !['$', 'date'].includes(key)) {
                const signName = key;
                const signData = xmlData.horo[key][0];

                transformed.signs[signName] = {
                    today: signData.today ? signData.today[0] : null,
                    tomorrow: signData.tomorrow ? signData.tomorrow[0] : null,
                    week: signData.week ? signData.week[0] : null,
                    month: signData.month ? signData.month[0] : null,
                    year: signData.year ? signData.year[0] : null
                };
            }
        });

        return transformed;
    }

    saveDataToFile() {
        try {
            fs.writeFileSync(this.dataFilePath, JSON.stringify(this.horoscopeData, null, 2));
            console.log('Horoscope data saved to file');
        } catch (error) {
            console.error('Error saving horoscope data:', error);
        }
    }

    scheduleDailyUpdate() {
        cron.schedule('0 3 * * *', () => {
            console.log('Running scheduled horoscope update...');
            this.updateHoroscopeData();
        }, {
            scheduled: true,
            timezone: "Europe/Moscow"
        });
        console.log('Scheduled daily update at 03:00 Moscow time');
    }

    getHoroscopeData() {
        return this.horoscopeData;
    }

    getSignData(signName) {
        if (!this.horoscopeData || !this.horoscopeData.signs || !this.horoscopeData.signs[signName]) {
            return null;
        }
        return {
            date: this.horoscopeData.date,
            ...this.horoscopeData.signs[signName]
        };
    }
}

const horoscopeService = new HoroscopeService();
module.exports = horoscopeService;