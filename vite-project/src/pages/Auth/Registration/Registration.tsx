import {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from "../../Loader/Loader.tsx";
import Button from "../../../components/Button/Button.tsx";
import Modal from "../../ModalWindow/Modal.tsx";
import styles from './Registration.module.css';
import {useNotification} from "../../../components/Notification/NotificationContext.tsx";

const RegistrationForm = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        birthdate: '',
        gender: '',
        agreed: false,
    });

    const [formErrors, setFormErrors] = useState<any>({});
    const [touched, setTouched] = useState<any>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');


    const { showNotification } = useNotification();

    useEffect(() => {
        showNotification('Заполни все поля, это помогаем нам находить результаты именно под твои запросы');
    }, []);

    const navigate = useNavigate();

    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const validateBirthDate = (dateStr: string) => {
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

    const validateField = (name: string, value: any) => {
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

    const handleInputChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;

        setFormData(prev => ({ ...prev, [name]: val }));

        if (touched[name]) {
            const error = validateField(name, val);
            setFormErrors(prev => ({ ...prev, [name]: error }));

            if (name === 'password' || name === 'confirmPassword') {
                // При изменении пароля или подтверждения сразу валидируем совпадение
                const confirmPasswordError = validateField('confirmPassword',
                    name === 'confirmPassword' ? val : formData.confirmPassword
                );
                setFormErrors(prev => ({ ...prev, confirmPassword: confirmPasswordError }));
            }
        }
    };

    const handleBlur = (e: any) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));

        const error = validateField(name, formData[name]);
        setFormErrors(prev => ({ ...prev, [name]: error }));

        if (name === 'password' || name === 'confirmPassword') {
            const confirmPasswordError = validateField('confirmPassword', formData.confirmPassword);
            setFormErrors(prev => ({ ...prev, confirmPassword: confirmPasswordError }));
        }
    };

    const isFormValid = () => {
        const newErrors: any = {};
        let valid = true;

        for (const key in formData) {
            const error = validateField(key, formData[key]);
            newErrors[key] = error;
            if (error) valid = false;
        }

        setFormErrors(newErrors);
        setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
        return valid;
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (!isFormValid()) return;

        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:7003/auth/registrationServer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Ошибка при регистрации');
            }

            if (data.user) {
                setModalText(data.message || 'Регистрация прошла успешно!');
                setIsModalOpen(true);
            } else {
                throw new Error('Данные пользователя не получены');
            }
        } catch (error: any) {
            console.error('Ошибка:', error.message);
            setModalText(`Ошибка: ${error.message}`);
            setIsModalOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    const renderError = (field: string) => (
        <div className={formErrors[field] && touched[field] ? styles.errorText : styles.hidden}>
            {formErrors[field]}
        </div>
    );

    const handleModalClose = () => {
        setIsModalOpen(false);
        navigate('/Auth/Authorization');
    };

    return (
        <div className={styles['registration-form']}>
            {isLoading && <Loader />}
            <form onSubmit={handleSubmit} noValidate className={styles['form-container']}>
                <div className={styles["form-group"]}>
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

                <div className={styles["form-group"]}>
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

                <div className={styles["form-group"]}>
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

                <div className={styles["form-group"]}>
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

                <div className={styles["form-group"]}>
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

                <div className={styles["form-group"]}>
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

                <div className={styles["form-group_checkbox"]}>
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
                        Object.values(formErrors).some(err => err) ||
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
