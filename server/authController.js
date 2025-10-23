const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('Проверка почтовых переменных:', {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS ? '***' : 'не указан',
    host: process.env.EMAIL_HOST
});

// Дополнительный лог для Passenger: отладим все почтовые переменные
console.log('EMAIL debug:', {
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS_SET: Boolean(process.env.EMAIL_PASS),
    EMAIL_HOST: process.env.EMAIL_HOST,
    EMAIL_PORT: process.env.EMAIL_PORT,
    EMAIL_FROM: process.env.EMAIL_FROM
});

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Почтовые учетные данные не указаны в .env');
}

const { checkConnection, pool } = require("./db.js");

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

const generateToken = (id, premium) => {
    const payload = { id, premium };
    return jwt.sign(payload, process.env.JWT_KEY, { expiresIn: '14d' });
}

class AuthController {
    constructor() {
        this.registration = this.registration.bind(this);
        this.login = this.login.bind(this);
        this.getUser = this.getUser.bind(this);
        this.sendEmail = this.sendEmail.bind(this);
        this.resetPassword = this.resetPassword.bind(this);
        this.getUserByToken = this.getUserByToken.bind(this);
    }

    async registration(req, res) {
        try {
            const { username, password, email, birthdate, premium, gender } = req.body;

            if (!username || !password || !email || !birthdate || !gender) {
                return res.status(400).json({ message: "Неверные данные для регистрации" });
            }

            await checkConnection();
            const checkQuery = 'SELECT * FROM users WHERE email = ?';

            pool.query(checkQuery, [email], (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({ message: "Ошибка базы данных" });
                }

                if (results.length > 0) {
                    return res.status(400).json({ message: "Пользователь с таким email уже зарегистрирован" });
                }

                const hashPassword = bcrypt.hashSync(password, 3);
                const insertQuery = 'INSERT INTO users SET ?';

                pool.query(insertQuery, {
                    username,
                    password_hash: hashPassword,
                    email,
                    birthdate,
                    premium: premium || false,
                    gender
                }, (error, results) => {
                    if (error) {
                        console.error(error);
                        return res.status(500).json({ message: "Ошибка создания пользователя" });
                    }

                    const user = {
                        id: results.insertId,
                        email,
                        username,
                        premium: premium || false
                    };

                    res.status(201).json({
                        message: "Пользователь успешно зарегистрирован",
                        user: {
                            id: user.id,
                            email: user.email,
                            premium: user.premium,
                            name: user.username,
                            gender: gender,
                            birthdate: birthdate
                        }
                    });
                });
            });
        } catch (e) {
            console.error(e);
            res.status(500).json({ message: 'Ошибка регистрации' });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            await checkConnection();
            const query = 'SELECT * FROM users WHERE email = ?';

            pool.query(query, [email], (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({ message: "Ошибка базы данных", error: error.message });
                }

                if (results.length === 0) {
                    return res.status(400).json({ message: "Пользователь с email не найден" });
                }

                const user = results[0];

                const isPasswordValid = bcrypt.compareSync(password, user.password_hash);

                if (!isPasswordValid) {
                    return res.status(400).json({ message: "Неверный пароль" });
                }
                console.log(user)
                const token = generateToken(user.user_id, user.premium);

                res.status(200).json({
                    message: "Авторизация успешна",
                    token,
                    user: {
                        id: user.id,
                        email: user.email,
                        premium: user.premium,
                        name: user.username,
                        gender: user.gender,
                        birthdate: user.birthdate
                    }
                });
            });
        } catch (e) {
            console.error(e);
            res.status(500).json({ message: 'Ошибка авторизации' });
        }
    }

    async getUser(req, res) {
        try {
            console.log('Получен запрос getUser:', req.body);
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({ message: "Email не указан" });
            }

            await checkConnection();
            const query = 'SELECT * FROM users WHERE email = ?';

            pool.query(query, [email], async (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({ message: "Ошибка базы данных" });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Пользователь с таким email не найден",
                        found: false
                    });
                }

                const user = results[0];

                try {
                    await this.sendEmail(user.email, user.user_id);
                    return res.status(200).json({
                        message: "Пользователь найден. Письмо отправлено.",
                        found: true,
                        user: {
                            id: user.id,
                            email: user.email,
                            username: user.username
                        }
                    });
                } catch (emailError) {
                    console.error("Ошибка отправки письма:", emailError);
                    return res.status(500).json({
                        message: "Пользователь найден, но не удалось отправить письмо",
                        found: true,
                        user: {
                            id: user.id,
                            email: user.email,
                            username: user.username
                        },
                        error: emailError.message
                    });
                }
            });
        } catch (e) {
            console.error(e);
            res.status(500).json({ message: 'Ошибка поиска пользователя' });
        }
    }

    async sendEmail(toEmail, userId) {
        try {
            console.log(`Попытка отправки письма на ${toEmail}`);
            console.log('📧 sendEmail вызван для:', { toEmail, userId, type: typeof userId });
            if (!userId) {
                throw new Error('userId не передан в sendEmail');
            }
            await transporter.verify();

            const token = jwt.sign({ id: userId }, process.env.JWT_KEY, { expiresIn: '15m' });
            const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;

            const mailOptions = {
                from: `"Password Recovery" <${process.env.EMAIL_FROM}>`,
                to: toEmail,
                subject: 'Восстановление пароля',
                html: `
                    <p>Вы запросили восстановление пароля.</p>
                    <p>Нажмите на ссылку ниже, чтобы создать новый пароль:</p>
                    <a href="${resetLink}">${resetLink}</a>
                    <p>Ссылка будет действовать 15 минут.</p>
                `
            };

            const info = await transporter.sendMail(mailOptions);
            console.log('Письмо успешно отправлено:', info.messageId);
            return info;
        } catch (error) {
            console.error('Ошибка отправки письма:', error.message);
            throw error;
        }
    }

    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;

            if (!token || !newPassword) {
                return res.status(400).json({ message: "Токен или пароль не указан" });
            }

            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_KEY);
            } catch (err) {
                return res.status(401).json({ message: "Недействительный или просроченный токен" });
            }
            console.log('Декодированный токен:', decoded);
            console.log('Ищем user_id =', decoded.id);
            // В токене лежит `id`, но в БД колонка называется `user_id`
            // Мы предполагаем, что decoded.id === значение user_id в БД
            const userIdFromToken = Number(decoded.id);
            if (isNaN(userIdFromToken)) {
                return res.status(400).json({ message: "Некорректный ID в токене" });
            }

            const hashPassword = bcrypt.hashSync(newPassword, 3);
            const updateQuery = 'UPDATE users SET password_hash = ? WHERE user_id = ?';

            await checkConnection();
            pool.query(updateQuery, [hashPassword, userIdFromToken], (err, result) => {
                if (err) {
                    console.error('Ошибка SQL при сбросе пароля:', err);
                    return res.status(500).json({ message: "Ошибка при обновлении пароля" });
                }

                // 🔍 КРИТИЧЕСКАЯ ПРОВЕРКА: сколько строк обновлено?
                if (result.affectedRows === 0) {
                    console.warn(`⚠️ Не найден пользователь с user_id = ${userIdFromToken}`);
                    return res.status(404).json({ message: "Пользователь не найден. Возможно, токен устарел." });
                }

                console.log(`✅ Пароль успешно обновлён для user_id = ${userIdFromToken}`);
                res.status(200).json({ message: "Пароль успешно обновлен" });
            });
        } catch (err) {
            console.error('Критическая ошибка в resetPassword:', err);
            res.status(500).json({ message: "Внутренняя ошибка сервера" });
        }
    }

    async getUserByToken(req, res) {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({ message: "Токен не предоставлен" });
            }

            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_KEY);
            } catch (err) {
                return res.status(401).json({
                    message: "Недействительный или просроченный токен",
                    error: err.message
                });
            }

            // Проверяем, что в токене действительно есть id
            if (!decoded.id) {
                console.error("ID отсутствует в токене:", decoded);
                return res.status(401).json({ message: "Некорректный токен: отсутствует ID" });
            }

            await checkConnection();
            const query = 'SELECT user_id as id, username as name, email, premium, gender, birthdate FROM users WHERE user_id = ?';
            pool.query(query, [decoded.id], (error, results) => {
                if (error) {
                    console.error('DB Error:', error);
                    return res.status(500).json({
                        message: "Ошибка базы данных",
                        error: error.message
                    });
                }

                if (results.length === 0) {
                    console.log('Пользователь не найден для ID:', decoded.id);
                    return res.status(404).json({
                        message: "Пользователь не найден",
                        userId: decoded.id
                    });
                }

                const user = results[0];
                res.status(200).json(user);
            });
        } catch (e) {
            console.error('Server Error:', e);
            res.status(500).json({
                message: 'Ошибка получения данных пользователя',
                error: e.message
            });
        }
    }
}

module.exports = new AuthController();