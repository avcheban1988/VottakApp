import { useState } from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import styles from './ResetPassword.module.css';
import cloud from '../../../assets/img/ResetPassword/bg.svg';
import Button from "../../../components/Button/Button.tsx";
import { API_CONFIG } from '../../../config/api';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!password) {
            setError("Введите новый пароль");
            return;
        }

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/auth/reset-password`, {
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
        <div className={styles.ResetPassword}>
            <div className={styles.container}>
                <div className={styles.image}>
                    <img src={cloud} alt='cloud'/>
                </div>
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
                    <Button type="submit" className={styles.button}>Сбросить</Button>
                    {message && <p className={styles.success}>{message}</p>}
                    {message && (
                        <p className={styles.link}>
                            <Link to="/Auth/Authorization">Вернуться к авторизации</Link>
                        </p>
                    )}
                    {error && <p className={styles.error}>{error}</p>}
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
