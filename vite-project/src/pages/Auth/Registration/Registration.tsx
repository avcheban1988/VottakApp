// src/pages/Auth/Registration/RegistrationForm.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from '../../Loader/Loader.tsx';
import Button from '../../../components/Button/Button.tsx';
import Modal from '../../ModalWindow/Modal.tsx';
import styles from './Registration.module.css';
import { useNotification } from '../../../components/Notification/NotificationContext.tsx';
import { API_CONFIG } from '../../../config/api';

// Типы данных формы
type FormData = {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    birthdate: string;
    gender: string;
    promoCode: string;
    agreed: boolean;
};

type FormErrors = { [K in keyof FormData]: string };
type Touched = { [K in keyof FormData]: boolean };

const RegistrationForm = () => {
    // Состояние формы
    const [formData, setFormData] = useState<FormData>({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        birthdate: '',
        gender: '',
        promoCode: '',
        agreed: false,
    });

    const [formErrors, setFormErrors] = useState<FormErrors>({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        birthdate: '',
        gender: '',
        promoCode: '',
        agreed: '',
    });

    const [touched, setTouched] = useState<Touched>({
        username: false,
        email: false,
        password: false,
        confirmPassword: false,
        birthdate: false,
        gender: false,
        promoCode: false,
        agreed: false,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');
    const [isRegistrationSuccess, setIsRegistrationSuccess] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    const [showPromoCode, setShowPromoCode] = useState(false);

    const { showNotification } = useNotification();
    const navigate = useNavigate();

    // 📱 КРИТИЧЕСКИ ВАЖНО: автоматическая прокрутка к полю при фокусе на мобильных
    useEffect(() => {
        const handleFocus = (e: FocusEvent) => {
            const target = e.target as HTMLElement;
            // Проверяем, что элемент — поле ввода
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
                // Небольшая задержка, чтобы клавиатура успела открыться
                setTimeout(() => {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center', // Центрируем поле на экране
                        inline: 'nearest',
                    });
                }, 300);
            }
        };

        // Добавляем глобальный слушатель фокуса
        document.addEventListener('focusin', handleFocus as EventListener);

        // Очистка при размонтировании
        return () => {
            document.removeEventListener('focusin', handleFocus as EventListener);
        };
    }, []);

    // 📱 ДОПОЛНИТЕЛЬНО: динамическая высота для корректного отображения при открытой клавиатуре
    useEffect(() => {
        const setVh = () => {
            // 100dvh — современная единица, но на случай старых браузеров используем JS
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        };

        setVh();
        window.addEventListener('resize', setVh);
        return () => window.removeEventListener('resize', setVh);
    }, []);

    // === Валидация ===

    const validateEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const validateBirthDate = (dateStr: string): string => {
        if (!dateStr) return 'Дата рождения обязательна.';
        const birthdate = new Date(dateStr);
        const today = new Date();
        const age = today.getFullYear() - birthdate.getFullYear();
        const m = today.getMonth() - birthdate.getMonth();
        const isBeforeBirthday = m < 0 || (m === 0 && today.getDate() < birthdate.getDate());
        const actualAge = isBeforeBirthday ? age - 1 : age;

        if (actualAge < 12) return 'Пользователям младше 12 лет регистрация недоступна.';
        if (actualAge > 95) return 'Указана некорректная дата рождения.';
        return '';
    };

    const validateField = (name: keyof FormData, value: any): string => {
        switch (name) {
            case 'username':
                return value.trim() === '' ? 'Имя обязательно.' : '';
            case 'email':
                return !validateEmail(value) ? 'Введите корректный email.' : '';
            case 'password':
                return value.length < 6 ? 'Минимум 6 символов.' : '';
            case 'confirmPassword':
                return value !== formData.password ? 'Пароли не совпадают.' : '';
            case 'birthdate':
                return validateBirthDate(value);
            case 'gender':
                return value === '' ? 'Укажите пол.' : '';
            case 'promoCode':
                return '';
            case 'agreed':
                return value ? '' : 'Вы должны согласиться.';
            default:
                return '';
        }
    };

    // === Обработчики ввода ===

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target;
        if (!(target.name in formData)) return;

        const val = target.type === 'checkbox'
            ? (target as HTMLInputElement).checked
            : target.name === 'promoCode'
                ? target.value.toUpperCase()
                : target.value;

        setFormData((prev) => ({ ...prev, [target.name]: val }));

        if (touched[target.name as keyof FormData]) {
            const error = validateField(target.name as keyof FormData, val);
            setFormErrors((prev) => ({ ...prev, [target.name]: error }));

            if (target.name === 'password' || target.name === 'confirmPassword') {
                const confirmPasswordError = validateField('confirmPassword', formData.confirmPassword);
                setFormErrors((prev) => ({ ...prev, confirmPassword: confirmPasswordError }));
            }
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name } = e.target;
        if (!(name in formData)) return;

        setTouched((prev) => ({ ...prev, [name]: true }));
        const error = validateField(name as keyof FormData, formData[name as keyof FormData]);
        setFormErrors((prev) => ({ ...prev, [name]: error }));

        if (name === 'password' || name === 'confirmPassword') {
            const confirmPasswordError = validateField('confirmPassword', formData.confirmPassword);
            setFormErrors((prev) => ({ ...prev, confirmPassword: confirmPasswordError }));
        }
    };

    const isFormValid = (): boolean => {
        const newErrors = {} as FormErrors;
        let valid = true;

        (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
            const error = validateField(key, formData[key]);
            newErrors[key] = error;
            if (error) valid = false;
        });

        setFormErrors(newErrors);
        setTouched(
            (Object.keys(formData) as Array<keyof FormData>).reduce((acc, key) => {
                acc[key] = true;
                return acc;
            }, {} as Touched)
        );
        return valid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid()) return;

        setIsLoading(true);
        try {
            const response = await fetch(`${API_CONFIG.baseURL}/auth/registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: formData.username.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    birthdate: formData.birthdate,
                    gender: formData.gender,
                    promoCode: formData.promoCode.trim() || undefined
                }),
            });

            if (!response.ok) {
                const text = await response.text();
                let errorMessage = 'Ошибка регистрации';
                try {
                    const errorData = JSON.parse(text);
                    errorMessage = errorData.message || errorMessage;
                } catch {
                    errorMessage = text;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            setModalText(data.message || 'Регистрация прошла успешно!');
            setIsRegistrationSuccess(true);
            setIsModalOpen(true);
        } catch (error: unknown) {
            console.error('❌ Ошибка:', error);
            setModalText((error as Error).message);
            setIsRegistrationSuccess(false);
            setIsModalOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    const renderError = (field: keyof FormData) => (
        <div className={formErrors[field] && touched[field] ? styles.errorText : styles.hidden}>
            {formErrors[field]}
        </div>
    );

    const handleModalClose = () => {
        setIsModalOpen(false);
        if (isRegistrationSuccess) {
            navigate('/Auth/Authorization');
        }
    };

    useEffect(() => {
        showNotification('Заполни все поля — так мы сможем сделать результаты максимально точными');
    }, []);

    return (
        <div className={styles['registration-form']}>
            {isLoading && <Loader />}

            {/* 📱 ВАЖНО: форма обернута в контейнер с возможностью скролла */}
            <form onSubmit={handleSubmit} noValidate className={styles['form-container']}>
                {/* Все поля формы */}
                <div className={styles['form-group']}>
                    <label htmlFor="username" className={styles.label}>Имя:</label>
                    <input
                        id="username"
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.username && touched.username ? styles.inputInvalid : ''}`}
                        required
                    />
                    {renderError('username')}
                </div>

                <div className={styles['form-group']}>
                    <label htmlFor="email" className={styles.label}>Email:</label>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.email && touched.email ? styles.inputInvalid : ''}`}
                        required
                    />
                    {renderError('email')}
                </div>



                <div className={styles['form-group']}>
                    <label htmlFor="password" className={styles.label}>Пароль:</label>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.password && touched.password ? styles.inputInvalid : ''}`}
                        required
                    />
                    {renderError('password')}
                </div>

                <div className={styles['form-group']}>
                    <label htmlFor="confirmPassword" className={styles.label}>Подтверждение пароля:</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.confirmPassword && touched.confirmPassword ? styles.inputInvalid : ''}`}
                        required
                    />
                    {renderError('confirmPassword')}
                </div>

                <div className={styles['form-group']}>
                    <label htmlFor="birthdate" className={styles.label}>Дата рождения:</label>
                    <input
                        id="birthdate"
                        type="date"
                        name="birthdate"
                        value={formData.birthdate}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.birthdate && touched.birthdate ? styles.inputInvalid : ''}`}
                        required
                    />
                    {renderError('birthdate')}
                </div>

                <div className={styles['form-group']}>
                    <label htmlFor="gender" className={styles.label}>Пол:</label>
                    <select
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`${styles.input} ${formErrors.gender && touched.gender ? styles.inputInvalid : ''}`}
                        required
                    >
                        <option value="">Выберите пол</option>
                        <option value="male">Мужской</option>
                        <option value="female">Женский</option>
                        <option value="other">Другой</option>
                    </select>
                    {renderError('gender')}
                </div>

                {/* Промокод - свернутый блок */}
                <div className={styles.promoCodeSection}>
                    {!showPromoCode ? (
                        <button 
                            type="button"
                            className={styles.promoCodeToggle}
                            onClick={() => setShowPromoCode(true)}
                        >
                            Есть промокод? 🎁
                        </button>
                    ) : (
                        <div className={styles['form-group']}>
                            <label htmlFor="promoCode" className={styles.promoCodeLabel}>Промокод друга:</label>
                            <input
                                id="promoCode"
                                type="text"
                                name="promoCode"
                                value={formData.promoCode}
                                onChange={handleInputChange}
                                onBlur={handleBlur}
                                className={styles.promoCodeInput}
                                placeholder="Например, ABCD1234"
                                maxLength={8}
                                autoComplete="off"
                            />
                            <div className={styles.promoCodeHelper}>
                                Введи код и получите +5 звезд оба
                            </div>
                            <button 
                                type="button"
                                className={styles.promoCodeHide}
                                onClick={() => {
                                    setShowPromoCode(false);
                                    setFormData(prev => ({ ...prev, promoCode: '' }));
                                }}
                            >
                                Скрыть
                            </button>
                        </div>
                    )}
                </div>

                <div className={styles['form-group_checkbox']}>
                    <label className={styles.policy}>
                        <input
                            className={styles.checkbox}
                            type="checkbox"
                            name="agreed"
                            checked={formData.agreed}
                            onChange={handleInputChange}
                            onBlur={handleBlur}
                        />
                        <div className={styles.policyLinks}>
                            Согласен с 
                            <button 
                                type="button"
                                className={styles.policyLink}
                                onClick={() => setShowOfferModal(true)}
                            >
                                договором оферты
                            </button>
                            {' и '}
                            <button 
                                type="button"
                                className={styles.policyLink}
                                onClick={() => setShowPrivacyModal(true)}
                            >
                                политикой конфиденциальности
                            </button>
                        </div>
                    </label>
                    {renderError('agreed')}
                </div>

                <Button
                    type="submit"
                    disabled={
                        Object.values(formErrors).some((err) => err) ||
                        !formData.agreed
                    }
                    className="submit-btn"
                >
                    Зарегистрироваться
                </Button>

                {/* 📱 "Воздушная подушка" — чтобы клавиатура не закрывала кнопку */}
                <div className={styles.keyboardSpacer} />
            </form>

            <Modal
                isOpen={isModalOpen}
                text={modalText}
                onClose={handleModalClose}
            />
            
            {/* Модалка договора оферты */}
            <Modal
                text={
                    <div className={styles.modalContent}>
                        <h3>ПУБЛИЧНАЯ ОФЕРТА НА ПРЕДОСТАВЛЕНИЕ ЦИФРОВЫХ УСЛУГ</h3>
                            <p><strong>1. ОБЩИЕ ПОЛОЖЕНИЯ</strong></p>
                            <p>1.1. Настоящая оферта является публичной и регулирует отношения между Чебан Александр Викторович (ИНН: 772158218541) и Пользователем в рамках предоставления цифровых услуг приложения "ВотТак".</p>
                            <p>1.2. Пользователь соглашается с условиями настоящей оферты в момент начала использования приложения или при покупке звезд.</p>
                            
                            <p><strong>2. УСЛУГИ</strong></p>
                            <p>2.1. Приложение "ВотТак" предоставляет Пользователю возможность:</p>
                            <p>• Анализа снов с помощью искусственного интеллекта</p>
                            <p>• Гадания на картах Таро</p>
                            <p>• Получения персонального гороскопа</p>
                            <p>• Использования медитаций и дыхательных практик</p>
                            <p>2.2. Для использования платных функций необходимо приобрести звезды. Информация о текущих тарифах публикуется в интерфейсе приложения.</p>
                            
                            <p><strong>3. ПОКУПКА ЗВЕЗД И ВОЗВРАТ СРЕДСТВ</strong></p>
                            <p>3.1. Покупка звезд осуществляется Пользователем добровольно и означает согласие с условиями настоящей оферты.</p>
                            <p>3.2. После покупки звезд возврат денежных средств не осуществляется, за исключением случаев технических сбоев.</p>
                            <p>3.3. В случае технического сбоя, повлекшего некорректное списание средств, Пользователь может обратиться в службу поддержки.</p>
                            
                            <p><strong>4. ОТВЕТСТВЕННОСТЬ СТОРОН</strong></p>
                            <p>4.1. Исполнитель не несет ответственности за субъективные ожидания Пользователя по качеству предоставляемых услуг.</p>
                            <p>4.2. Исполнитель не несет ответственности за сбои в работе сервиса, вызванные техническими неполадками третьих лиц.</p>
                            <p>4.3. Пользователь самостоятельно оценивает применимость полученной информации и несет полную ответственность за ее использование.</p>
                            
                            <p><strong>5. ЗАКЛЮЧИТЕЛЬНЫЕ ПОЛОЖЕНИЯ</strong></p>
                            <p>5.1. Исполнитель оставляет за собой право вносить изменения в настоящую оферту без предварительного уведомления.</p>
                            <p>5.2. Все споры подлежат урегулированию в соответствии с законодательством Российской Федерации.</p>
                            
                            <p><strong>6. КОНТАКТНАЯ ИНФОРМАЦИЯ</strong></p>
                            <p>Чебан Александр Викторович</p>
                            <p>ИНН: 772158218541</p>
                            <p>Email: webneo@list.ru</p>
                    </div>
                }
                isOpen={showOfferModal}
                onClose={() => setShowOfferModal(false)}
            />
            
            {/* Модалка политики конфиденциальности */}
            <Modal
                text={
                    <div className={styles.modalContent}>
                        <h3>ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ</h3>
                            <p><strong>Сервис ВотТак</strong></p>
                            <p>Дата последнего обновления: 1 декабря 2025 г.</p>
                            
                            <p><strong>1. ОБЩИЕ ПОЛОЖЕНИЯ</strong></p>
                            <p>1.1. Настоящая Политика конфиденциальности определяет порядок обработки персональных данных пользователей сервиса ВотТак.</p>
                            <p>1.2. Оператором персональных данных является Чебан Александр Викторович, ИНН: 772158218541, Email: webneo@list.ru</p>
                            <p>1.3. Использование Сервиса означает согласие пользователя с настоящей Политикой.</p>
                            
                            <p><strong>2. СОБИРАЕМЫЕ ПЕРСОНАЛЬНЫЕ ДАННЫЕ</strong></p>
                            <p>2.1. Данные регистрации: имя, email, пароль</p>
                            <p>2.2. Данные использования сервиса: запросы на анализ снов, вопросы к картам Таро</p>
                            <p>2.3. Финансовые данные: история покупок звезд, текущий баланс</p>
                            <p>2.4. Техническая информация: IP-адреса, данные об ошибках</p>
                            
                            <p><strong>3. ЦЕЛИ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                            <p>3.1. Предоставление услуг анализа снов и гадания на картах</p>
                            <p>3.2. Обработка платежей и ведение учета баланса</p>
                            <p>3.3. Улучшение качества сервиса</p>
                            <p>3.4. Исполнение правовых обязательств</p>
                            
                            <p><strong>4. СРОКИ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                            <p>4.1. Активные пользователи: данные обрабатываются в течение всего периода использования</p>
                            <p>4.2. Неактивные пользователи: данные удаляются через 3 года</p>
                            <p>4.3. Финансовые данные: хранятся 5 лет согласно налоговому законодательству</p>
                            
                            <p><strong>5. ОБЕСПЕЧЕНИЕ БЕЗОПАСНОСТИ</strong></p>
                            <p>5.1. Шифрование персональных данных при хранении и передаче</p>
                            <p>5.2. Контроль доступа к информационным системам</p>
                            <p>5.3. Регулярное обновление систем безопасности</p>
                            
                            <p><strong>6. ПРАВА СУБЪЕКТОВ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                            <p>6.1. Получать информацию о обработке персональных данных</p>
                            <p>6.2. Требовать уточнения, блокирования или уничтожения данных</p>
                            <p>6.3. Отзывать согласие на обработку персональных данных</p>
                            
                            <p><strong>7. КОНТАКТНАЯ ИНФОРМАЦИЯ</strong></p>
                            <p>Чебан Александр Викторович</p>
                            <p>ИНН: 772158218541</p>
                            <p>Email: webneo@list.ru</p>
                    </div>
                }
                isOpen={showPrivacyModal}
                onClose={() => setShowPrivacyModal(false)}
            />
        </div>
    );
};

export default RegistrationForm;