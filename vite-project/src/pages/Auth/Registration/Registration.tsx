import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from '../../Loader/Loader.tsx';
import Button from '../../../components/Button/Button.tsx';
import Modal from '../../ModalWindow/Modal.tsx';
import styles from './Registration.module.css';
import { useNotification } from '../../../components/Notification/NotificationContext.tsx';
import { API_CONFIG } from '../../../config/api';

// Типы
type FormData = {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    birthdate: string;
    gender: string;
    agreed: boolean;
};

type FormErrors = { [K in keyof FormData]: string };
type Touched = { [K in keyof FormData]: boolean };

const RegistrationForm = () => {
    const [formData, setFormData] = useState<FormData>({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        birthdate: '',
        gender: '',
        agreed: false,
    });

    const [formErrors, setFormErrors] = useState<FormErrors>({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        birthdate: '',
        gender: '',
        agreed: '',
    });

    const [touched, setTouched] = useState<Touched>({
        username: false,
        email: false,
        password: false,
        confirmPassword: false,
        birthdate: false,
        gender: false,
        agreed: false,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');

    const { showNotification } = useNotification();
    const navigate = useNavigate();

    // Валидация email
    const validateEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    // Валидация даты рождения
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

    // Валидация одного поля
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
            case 'agreed':
                return value ? '' : 'Вы должны согласиться.';
            default:
                return '';
        }
    };

    // Обработчик изменения полей
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target;

        // Проверяем, что name — валидное поле
        if (!(target.name in formData)) return;

        // Определяем значение в зависимости от типа поля
        let val: string | boolean;
        if (target.type === 'checkbox') {
            // Только для input, а не select
            val = (target as HTMLInputElement).checked;
        } else {
            val = target.value;
        }

        setFormData((prev) => ({ ...prev, [target.name]: val }));

        // Если поле уже тронуто — сразу валидируем
        if (touched[target.name as keyof FormData]) {
            const error = validateField(target.name as keyof FormData, val);
            setFormErrors((prev) => ({ ...prev, [target.name]: error }));

            if (target.name === 'password' || target.name === 'confirmPassword') {
                const confirmPasswordError = validateField('confirmPassword', formData.confirmPassword);
                setFormErrors((prev) => ({ ...prev, confirmPassword: confirmPasswordError }));
            }
        }
    };

    // Обработчик потери фокуса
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

    // Проверка всей формы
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

    // Отправка формы
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid()) return;

        setIsLoading(true);
        try {
            const response = await fetch(`${API_CONFIG.baseURL}/auth/registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const text = await response.text();
                console.error("❌ Сервер вернул:", text);

                // Извлекаем только текст ошибки из JSON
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
            setIsModalOpen(true);
        } catch (error: unknown) {
            console.error('❌ Ошибка:', error);
            setModalText((error as Error).message);
            setIsModalOpen(true);
        } finally {
            setIsLoading(false);
        }
    };


    // Рендер ошибки
    const renderError = (field: keyof FormData) => (
        <div className={formErrors[field] && touched[field] ? styles.errorText : styles.hidden}>
            {formErrors[field]}
        </div>
    );

    // Закрытие модалки и переход
    const handleModalClose = () => {
        setIsModalOpen(false);
        navigate('/Auth/Authorization');
    };

    // Показ уведомления при загрузке
    useEffect(() => {
        showNotification('Заполни все поля — так мы сможем сделать результаты максимально точными');
    }, []);

    return (
        <div className={styles['registration-form']}>
            {isLoading && <Loader />}
            <form onSubmit={handleSubmit} noValidate className={styles['form-container']}>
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
                        Согласен с политикой конфиденциальности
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
            </form>

            <Modal
                isOpen={isModalOpen}
                text={modalText}
                onClose={handleModalClose}
            />
        </div>
    );
};

export default RegistrationForm;