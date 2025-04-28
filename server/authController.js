const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const nodemailer = require('nodemailer');

const {checkConnection, pool} = require("./db.js");

const generateToken = (id, premium) => {
    const payload = {id, premium};
    return jwt.sign(payload, process.env.JWT_KEY, {expiresIn: '24h'});
}

class authController {
    async registration(req, res) {
        try {
            const {username, password, email, birthdate, premium, gender} = req.body;

            if (!username || !password || !email || !birthdate || !gender) {
                return res.status(400).json({message: "Неверные данные для регистрации"});
            }

            await checkConnection();
            const checkQuery = 'SELECT * FROM users WHERE email = ?';

            pool.query(checkQuery, [email], (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({message: "Ошибка базы данных"});
                }

                if (results.length > 0) {
                    return res.status(400).json({message: "Пользователь с таким email уже зарегистрирован"});
                }

                const hashPassword = bcrypt.hashSync(password, 3);
                const insertQuery = 'INSERT INTO users SET ?';

                pool.query(insertQuery, {
                    username, password_hash: hashPassword, email, birthdate, premium: premium || false, gender
                }, (error, results) => {
                    if (error) {
                        console.error(error);
                        return res.status(500).json({message: "Ошибка создания пользователя"});
                    }

                    // Теперь вызываем login сразу после успешной регистрации
                    const user = {
                        id: results.insertId, email, username, premium: premium || false
                    };
                    res.status(201).json({
                        message: "Пользователь успешно зарегистрирован", user: {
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
            res.status(500).json({message: 'Ошибка регистрации'});
        }
    }

    async login(req, res) {
        try {
            const {email, password} = req.body;

            await checkConnection();
            const query = 'SELECT * FROM users WHERE email = ?';

            pool.query(query, [email], (error, results) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({message: "Ошибка базы данных"});
                }

                if (results.length === 0) {
                    return res.status(400).json({message: `Пользователь с email не найден`});
                }

                const user = results[0];
                const isPasswordValid = bcrypt.compareSync(password, user.password_hash);

                if (!isPasswordValid) {
                    return res.status(400).json({message: "Неверный пароль"});
                }

                const token = generateToken(user.id, user.premium);

                res.status(200).json({
                    message: "Авторизация успешна", token, user: {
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
            res.status(500).json({message: 'Ошибка авторизации'});
        }
    }

    async getUser(req, res) {
        try {
            const { email } = req.body;

            // Проверяем, что email был предоставлен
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

                // Если пользователь не найден
                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Пользователь с таким email не найден",
                        found: false
                    });
                }

                // Если пользователь найден
                const user = results[0];

                try {
                    // Отправляем письмо
                    await this.sendEmail(user.email);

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

    // Метод для отправки письма
    async sendEmail(toEmail) {
        // Создаем транспорт для отправки писем
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: true, // true для 465 порта, false для других портов
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Текст письма
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: toEmail,
            subject: 'Ваш аккаунт найден',
            text: `Мы нашли ваш аккаунт в нашей системе. Вот ссылка для дальнейших действий: https://example.com/reset-password`,
            html: `<p>Мы нашли ваш аккаунт в нашей системе.</p>
                   <p>Вот <a href="https://example.com/reset-password">ссылка</a> для дальнейших действий.</p>`
        };

        // Отправляем письмо
        await transporter.sendMail(mailOptions);
    }
}

module.exports = new authController();
