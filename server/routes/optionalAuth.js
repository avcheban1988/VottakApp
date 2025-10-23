// routes/optionalAuth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_KEY);
            req.user = decoded; // пользователь авторизован
        } catch (error) {
            console.warn('Невалидный токен, обрабатываем как гостя:', error.message);
            // Не возвращаем ошибку — просто не устанавливаем req.user
        }
    }
    // Если токена нет — req.user остаётся undefined → гость
    next();
};

module.exports = optionalAuth;