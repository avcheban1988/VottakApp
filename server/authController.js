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

const generatePromoCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

const REFERRAL_BONUS = 5;

class AuthController {
    constructor() {
        this.registration = this.registration.bind(this);
        this.login = this.login.bind(this);
        this.getUser = this.getUser.bind(this);
        this.sendEmail = this.sendEmail.bind(this);
        this.resetPassword = this.resetPassword.bind(this);
        this.getUserByToken = this.getUserByToken.bind(this);
        this.updateUserStars = this.updateUserStars.bind(this);
        this.saveResult = this.saveResult.bind(this);
        this.getSharedResult = this.getSharedResult.bind(this);
    }

    async registration(req, res) {
        try {
            const { username, password, email, birthdate, premium, gender, promoCode } = req.body;

            if (!username || !password || !email || !birthdate || !gender) {
                return res.status(400).json({ message: "Неверные данные для регистрации" });
            }

            await checkConnection();
            const checkQuery = 'SELECT * FROM users WHERE email = ?';
            const normalizedPromoCode = promoCode ? promoCode.trim().toUpperCase() : null;
            const baseStars = Number(premium) || 0;

            pool.query(checkQuery, [email], (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({ message: "Ошибка базы данных" });
                }

                if (results.length > 0) {
                    return res.status(400).json({ message: "Пользователь с таким email уже зарегистрирован" });
                }

                const hashPassword = bcrypt.hashSync(password, 3);
                const newPromoCode = generatePromoCode();
                const insertQuery = 'INSERT INTO users SET ?';

                const handleUserCreation = (starsValue) => (error, results) => {
                    if (error) {
                        console.error(error);
                        return res.status(500).json({ message: "Ошибка создания пользователя" });
                    }

                    res.status(201).json({
                        message: "Пользователь успешно зарегистрирован",
                        user: {
                            id: results.insertId,
                            email,
                            premium: Boolean(starsValue),
                            stars: starsValue,
                            name: username,
                            gender,
                            birthdate,
                            promoCode: newPromoCode,
                            usedPromoCode: normalizedPromoCode
                        }
                    });
                };

                if (normalizedPromoCode) {
                    const referralQuery = 'SELECT user_id FROM users WHERE promo_code = ?';
                    pool.query(referralQuery, [normalizedPromoCode], (refError, refResults) => {
                        let bonusStars = 0;
                        if (!refError && refResults.length > 0) {
                            bonusStars = REFERRAL_BONUS;
                            const referrerId = refResults[0].user_id;
                            
                            // Даем бонус рефереру
                            const updateReferrerQuery = 'UPDATE users SET premium = premium + ? WHERE user_id = ?';
                            pool.query(updateReferrerQuery, [REFERRAL_BONUS, referrerId]);
                        }
                        
                        const finalStars = baseStars + bonusStars;
                        
                        pool.query(insertQuery, {
                            username,
                            password_hash: hashPassword,
                            email,
                            birthdate,
                            premium: finalStars,
                            gender,
                            promo_code: newPromoCode,
                            used_promo_code: normalizedPromoCode
                        }, handleUserCreation(finalStars));
                    });
                } else {
                    const finalStars = baseStars;
                    
                    pool.query(insertQuery, {
                        username,
                        password_hash: hashPassword,
                        email,
                        birthdate,
                        premium: finalStars,
                        gender,
                        promo_code: newPromoCode,
                        used_promo_code: null
                    }, handleUserCreation(finalStars));
                }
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
                        id: user.user_id,
                        email: user.email,
                        premium: Boolean(user.premium),
                        stars: user.premium,
                        name: user.username,
                        gender: user.gender,
                        birthdate: user.birthdate,
                        promoCode: user.promo_code,
                        usedPromoCode: user.used_promo_code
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
            const baseUrl = process.env.CLIENT_URL.replace('http://', 'https://');
            const resetLink = `${baseUrl}/reset-password?token=${token}`;

            const mailOptions = {
                from: `"ВотТак - Восстановление пароля" <${process.env.EMAIL_FROM}>`,
                to: toEmail,
                subject: 'ВотТак - Восстановление пароля',
                html: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
                            .header { background: linear-gradient(135deg, #03174C, #1f265e); color: white; padding: 30px; text-align: center; }
                            .content { padding: 30px; }
                            .button { display: inline-block; background: linear-gradient(135deg, #4A90E2, #357ABD); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
                            .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>ВотТак</h1>
                                <p>Восстановление пароля</p>
                            </div>
                            <div class="content">
                                <h2>Здравствуйте!</h2>
                                <p>Вы запросили восстановление пароля для вашего аккаунта в приложении <strong>ВотТак</strong>.</p>
                                <p>Нажмите на кнопку ниже, чтобы создать новый пароль:</p>
                                <div style="text-align: center;">
                                    <a href="${resetLink}" class="button">Восстановить пароль</a>
                                </div>
                                <p><strong>Важно:</strong> Ссылка действительна только 15 минут.</p>
                                <p>Если вы не запрашивали восстановление пароля, просто проигнорируйте это письмо.</p>
                            </div>
                            <div class="footer">
                                <p>Это письмо отправлено автоматически из приложения ВотТак</p>
                                <p>Анализ снов • Гороскоп • Карты Таро</p>
                            </div>
                        </div>
                    </body>
                    </html>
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
            const query = 'SELECT user_id as id, username as name, email, premium, premium as stars, gender, birthdate, promo_code as promoCode, used_promo_code as usedPromoCode FROM users WHERE user_id = ?';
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
                user.premium = Boolean(user.premium);
                user.stars = Number(user.stars) || 0;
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

    async updateUserStars(req, res) {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({ message: "Токен не предоставлен" });
            }

            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_KEY);
            } catch (err) {
                return res.status(401).json({ message: "Недействительный токен" });
            }

            const { starsChange } = req.body;
            if (typeof starsChange !== 'number') {
                return res.status(400).json({ message: "Некорректное количество звезд" });
            }

            await checkConnection();
            const updateQuery = 'UPDATE users SET premium = GREATEST(0, premium + ?) WHERE user_id = ?';
            pool.query(updateQuery, [starsChange, decoded.id], (error, results) => {
                if (error) {
                    console.error('DB Error:', error);
                    return res.status(500).json({ message: "Ошибка обновления звезд" });
                }

                if (results.affectedRows === 0) {
                    return res.status(404).json({ message: "Пользователь не найден" });
                }

                // Получаем обновленное количество звезд
                const selectQuery = 'SELECT premium as stars FROM users WHERE user_id = ?';
                pool.query(selectQuery, [decoded.id], (error, results) => {
                    if (error) {
                        console.error('DB Error:', error);
                        return res.status(500).json({ message: "Ошибка получения звезд" });
                    }

                    res.status(200).json({ 
                        message: "Звезды обновлены",
                        stars: results[0].stars
                    });
                });
            });
        } catch (e) {
            console.error('Server Error:', e);
            res.status(500).json({ message: 'Ошибка обновления звезд' });
        }
    }

    async saveResult(req, res) {
        try {
            const { type, content, userId } = req.body;
            const shareId = Math.random().toString(36).substring(2, 15);
            
            const shareData = {
                id: shareId,
                type: type,
                content: content,
                created_at: new Date().toISOString()
            };
            
            await checkConnection();
            
            if (userId) {
                // Сохраняем результат к пользователю
                const updateQuery = 'UPDATE users SET result = ? WHERE user_id = ?';
                pool.query(updateQuery, [JSON.stringify(shareData), userId], (error) => {
                    if (error) {
                        console.error('DB Error updating user result:', error);
                    }
                });
            }
            
            // Создаем запись для поделиться
            const insertQuery = 'INSERT INTO users (username, email, password_hash, birthdate, result, gender, premium) VALUES (?, ?, ?, ?, ?, ?, ?)';
            pool.query(insertQuery, [
                `share_${shareId}`,
                `${shareId}@share.local`,
                'shared_result',
                '2000-01-01',
                JSON.stringify(shareData),
                'other',
                0
            ], (error, results) => {
                if (error) {
                    console.error('DB Error in saveResult:', error);
                    return res.status(500).json({ message: 'Ошибка сохранения результата' });
                }
                
                res.status(200).json({ 
                    shareId,
                    shareUrl: `${process.env.CLIENT_URL}/share/${shareId}`
                });
            });
        } catch (e) {
            console.error('Server Error in saveResult:', e);
            res.status(500).json({ message: 'Ошибка сохранения результата' });
        }
    }



    async getSharedResult(req, res) {
        try {
            const { shareId } = req.params;
            
            await checkConnection();
            const query = 'SELECT result FROM users WHERE username = ?';
            
            pool.query(query, [`share_${shareId}`], (error, results) => {
                if (error) {
                    console.error('DB Error:', error);
                    return res.status(500).json({ message: 'Ошибка базы данных' });
                }
                
                if (results.length === 0 || !results[0].result) {
                    return res.status(404).json({ message: 'Результат не найден' });
                }
                
                const shareData = JSON.parse(results[0].result);
                res.status(200).json({
                    type: shareData.type,
                    content: shareData.content
                });
            });
        } catch (e) {
            console.error('Server Error:', e);
            res.status(500).json({ message: 'Ошибка получения результата' });
        }
    }
}

module.exports = new AuthController();