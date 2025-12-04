const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, 'payments.log');

function logPayment(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        level,
        message,
        ...data
    };
    
    const logLine = `[${timestamp}] ${level.toUpperCase()}: ${message} ${JSON.stringify(data)}\n`;
    
    // Логируем в консоль
    console.log(logLine.trim());
    
    // Логируем в файл
    fs.appendFileSync(logFile, logLine);
}

module.exports = {
    info: (message, data) => logPayment('info', message, data),
    error: (message, data) => logPayment('error', message, data),
    success: (message, data) => logPayment('success', message, data)
};