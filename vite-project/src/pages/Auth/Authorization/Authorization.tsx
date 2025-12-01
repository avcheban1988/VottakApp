// src/pages/Auth/Authorization/Authorization.tsx

import styles from './Authorization.module.css';
import Loader from "../../Loader/Loader.tsx";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Modal from "../../ModalWindow/Modal.tsx";
import Button from "../../../components/Button/Button.tsx";
import openEyeIcon from '../../../assets/icons/open-eye-icon.png';
import closedEyeIcon from '../../../assets/icons/closed-eye-icon.png';
import classNames from 'classnames';
import { API_CONFIG } from '../../../config/api';
import { useUser } from '../../../components/Context/APIContext/UserContext';

const Authorization = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [formErrors, setFormErrors] = useState({
        email: '',
        password: '',
    });

    const [touched, setTouched] = useState({
        email: false,
        password: false,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();
    const { updateUserData } = useUser();

    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const validateField = (name: string, value: string) => {
        switch (name) {
            case 'email':
                if (!value) return 'Email обязателен.';
                if (!validateEmail(value)) return 'Некорректный email.';
                return '';
            case 'password':
                return value ? '' : 'Пароль обязателен.';
            default:
                return '';
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (touched[name as keyof typeof touched]) {
            const error = validateField(name, value);
            setFormErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));

        const error = validateField(name, formData[name as keyof typeof formData]);
        setFormErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setTouched({
            email: true,
            password: true,
        });

        const emailError = validateField('email', formData.email);
        const passwordError = validateField('password', formData.password);

        if (emailError || passwordError) {
            setFormErrors({ email: emailError, password: passwordError });
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok && data.message === "Авторизация успешна") {
                const token = data.token;
                if (token) {
                    localStorage.setItem('token', token);
                    await updateUserData();
                    navigate('/MainPage');
                } else {
                    setModalText('Ошибка: токен не получен');
                    setIsModalOpen(true);
                }
            } else {
                // Показываем общую ошибку (например, "Неверный email или пароль")
                setModalText(data.message || 'Ошибка при авторизации');
                setIsModalOpen(true);
            }
        } catch (error) {
            console.error('Ошибка при отправке запроса:', error);
            setModalText('Ошибка подключения к серверу');
            setIsModalOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleShowPassword = () => {
        setShowPassword(prev => !prev);
    };

    const renderError = (field: keyof typeof formErrors) => (
        <div className={formErrors[field] && touched[field] ? styles.errorText : styles.hidden}>
            {formErrors[field]}
        </div>
    );

    return (
        <div className={styles['authorization-form']}>
            {isLoading && <Loader />}
            <form onSubmit={handleSubmit} noValidate className={styles['form-container']}>
                <div className={styles["form-group"]}>
                    <label htmlFor="email" className={styles.label}>Email:</label>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={classNames(styles.input, {
                            [styles.inputInvalid]: formErrors.email && touched.email,
                        })}
                        required
                    />
                    {renderError('email')}
                </div>

                <div className={styles["form-group"]}>
                    <label htmlFor="password" className={styles.label}>Пароль:</label>
                    <div className={styles.passwordWrapper}>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            onBlur={handleBlur}
                            className={classNames(styles.input, {
                                [styles.inputInvalid]: formErrors.password && touched.password,
                            })}
                            required
                        />
                        <button
                            type="button"
                            onClick={toggleShowPassword}
                            className={styles.showPasswordButton}
                            aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                        >
                            <img
                                src={showPassword ? openEyeIcon : closedEyeIcon}
                                alt=""
                                className={styles.eyeIcon}
                            />
                        </button>
                    </div>
                    {renderError('password')}
                </div>

                <Button
                    type="submit"
                    disabled={isLoading}
                    className={classNames(styles.submitBtn, styles.submitBtnPrimary)}
                >
                    {isLoading ? 'Загрузка...' : 'Войти'}
                </Button>

                {/* ✅ ВСЕГДА видимая ссылка — без условия */}
                <div className={styles.loginError}>
                    <Link to="/ForgotPassword" className={styles.forgotPasswordLink}>
                        Не удается войти?
                    </Link>
                </div>
            </form>

            <Modal
                isOpen={isModalOpen}
                text={modalText}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
};

export default Authorization;