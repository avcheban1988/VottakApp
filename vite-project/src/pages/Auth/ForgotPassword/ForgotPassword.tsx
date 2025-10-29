import {useState} from 'react';
import { Link } from 'react-router-dom';
import styles from './ForgotPassword.module.css';
import cloud from '../../../assets/img/ForgotPassword/bg.svg';
import Loader from '../../Loader/Loader.tsx';
import { API_CONFIG } from '../../../config/api';

const ForgotPassword = () => {
    const [showPasswordSection, setShowPasswordSection] = useState(false);
    const [showLoginSection, setShowLoginSection] = useState(false);
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const validateEmail = (email: string) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEmail(value);

        if (emailError) {
            setEmailError(validateEmail(value) ? '' : 'Введите корректный email');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateEmail(email)) {
            setEmailError('Введите корректный email');
            return;
        }

        setIsLoading(true);
        setEmailError('');

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/auth/getUser`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: email }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Ошибка при запросе к серверу');
            }

            // Успешный ответ
            setIsLoading(false);
            setIsSubmitted(true);
            setEmail('');
            console.log('Письмо отправлено!', data);
        } catch (error) {
            // 🔁 Останавливаем лоадер
            setIsLoading(false);

            // ✅ Проверяем тип ошибки
            if (error instanceof Error) {
                setEmailError(error.message);
            } else if (error && typeof error === 'object' && 'message' in error) {
                setEmailError((error as { message: string }).message);
            } else if (typeof error === 'string') {
                setEmailError(error);
            } else {
                setEmailError('Произошла ошибка при отправке запроса');
            }

            console.error('Ошибка:', error);
        }
    };

    return (
        <div className={styles.forgotPassword}>
            <div className='container'>
                <div className={styles.image}>
                    <img src={cloud} alt='cloud'/>
                </div>

                <div className={styles.contentWrapper}>
                    {/* Секция восстановления пароля */}
                    <div className={styles.section}>
                        <h2
                            className={styles.sectionTitle}
                            onClick={() => {
                                setShowPasswordSection(!showPasswordSection);
                                setShowLoginSection(false);
                                setIsSubmitted(false);
                            }}
                        >
                            ЗАБЫЛ ПАРОЛЬ?
                        </h2>

                        <div className={`${styles.sectionContent} ${showPasswordSection ? styles.show : ''}`}>
                            {isSubmitted ? (
                                <div className={styles.successMessage}>
                                    Инструкции по восстановлению пароля отправлены на ваш email
                                </div>
                            ) : (
                                <>
                                    <p className={styles.description}>Введите email, указанный при регистрации</p>
                                    <form onSubmit={handleSubmit}>
                                        <input
                                            type="email"
                                            placeholder="Ваш email"
                                            className={`${styles.input} ${emailError ? styles.inputError : ''}`}
                                            value={email}
                                            onChange={handleEmailChange}
                                            onBlur={() => {
                                                if (email && !validateEmail(email)) {
                                                    setEmailError('Введите корректный email');
                                                }
                                            }}
                                        />
                                        {emailError && <div className={styles.errorText}>{emailError}</div>}
                                        <button
                                            type="submit"
                                            className={styles.submitButton}
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <span className={styles.buttonLoader}></span>
                                                    Отправка...
                                                </>
                                            ) : 'Отправить'}
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>

                    <div className={styles.divider}></div>

                    {/* Секция восстановления логина */}
                    <div className={styles.section}>
                        <h2
                            className={styles.sectionTitle}
                            onClick={() => {
                                setShowLoginSection(!showLoginSection);
                                setShowPasswordSection(false);
                                setIsSubmitted(false);
                            }}
                        >
                            ЗАБЫЛ ЛОГИН?
                        </h2>

                        <div className={`${styles.sectionContent} ${showLoginSection ? styles.show : ''}`}>
                            <p className={styles.description}>
                                <a
                                    href="mailto:webneo@list.ru"
                                    className={styles.emailLink}
                                >
                                    Напишите нам
                                </a>
                                &nbsp;подробное письмо и мы быстенько во всем разберемся
                            </p>

                        </div>
                    </div>
                    
                    <Link to="/Auth" className={styles.backButton}>
                        ← Назад
                    </Link>
                </div>
            </div>
            {isLoading && <Loader/>}
        </div>
    )
}

export default ForgotPassword;