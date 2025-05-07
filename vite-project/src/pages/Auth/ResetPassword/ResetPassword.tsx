import { useState } from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import styles from './ResetPassword.module.css';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!password) {
            setError("Введите новый пароль");
            return;
        }

        try {
            const response = await fetch('http://localhost:7003/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword: password })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message);
                setError('');
            } else {
                setError(data.message || 'Ошибка при сбросе пароля');
                setMessage('');
            }
        } catch (err) {
            setError('Ошибка соединения с сервером');
            setMessage('');
        }
    };

    return (
        <div className={styles.container}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <h1>Сброс пароля</h1>
                <p>Введите новый пароль</p>
                <input
                    type="password"
                    placeholder="Новый пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                />
                <button type="submit" className={styles.button}>Сбросить</button>
                {message && <p className={styles.success}>{message}</p>}
                {message && (
                    <p className={styles.link}>
                        <Link to="/Auth/Authorization">Вернуться к авторизации</Link>
                    </p>
                )}
                {error && <p className={styles.error}>{error}</p>}
            </form>
        </div>
    );
};

export default ResetPassword;
