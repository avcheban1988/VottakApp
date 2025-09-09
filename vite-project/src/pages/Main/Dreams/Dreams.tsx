// Dreams.tsx

import { useState, useRef } from 'react';
import CommonText from '../../../components/CommonText/CommonText';
import styles from './Dreams.module.css';
import { Form } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../components/Notification/NotificationContext';
import { useUser } from '../../../components/Context/APIContext/UserContext';
import TextArea from '../../../components/TextArea/TextArea.tsx';
import Loader from '../../Loader/Loader.tsx';
import Modal from '../../ModalWindow/Modal.tsx';
import { API_CONFIG } from '../../../config/api';

const Dreams = () => {
    const { showNotification } = useNotification();
    const { userData, isLoading: userLoading } = useUser();

    const [dreamsDescription, setDreamsDescription] = useState('');
    const [err, setErr] = useState(false);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');
    const [isPremiumModal, setIsPremiumModal] = useState(false);

    const premiumModalShown = useRef(false);

    if (userLoading) {
        return <Loader />;
    }

    const isPremium = !!userData?.premium;
    const isGuest = !userData;

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setDreamsDescription(value);

        // Показываем модалку о премиум, если не премиум и ещё не показывали
        if (!isPremium && !premiumModalShown.current) {
            setIsPremiumModal(true);
            premiumModalShown.current = true;
        }

        // Сбрасываем ошибку при вводе
        if (err) setErr(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (dreamsDescription.trim() === '') {
            setErr(true);
            showNotification('Опиши свой сон');
            return;
        }

        if (!isPremium) {
            setIsPremiumModal(true);
            return;
        }

        setLoading(true);
        setModalText(''); // сброс предыдущего ответа

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/dreams/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    dream: dreamsDescription,
                    user: {
                        name: userData?.name || 'Пользователь',
                        gender: userData?.gender,
                        age: userData?.age,
                    },
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Не удалось обработать сон');     

            }

            if (!response.ok) {
                  console.error('❌ Полная информация об ошибке:', {
                    status: response.status,
                    statusText: response.statusText,
                    headers: Object.fromEntries(response.headers)
                });
            }

            const data = await response.json();
            setModalText(data.result);
            setModalOpen(true);
            setDreamsDescription('');
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Не удалось отправить сон');
            setModalText('К сожалению, не удалось проанализировать сон. Попробуйте позже.');
            setModalOpen(true);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setModalText(''); // очищаем при закрытии (опционально)
    };

    const handleClosePremiumModal = () => {
        setIsPremiumModal(false);
    };

    return (
        <div className={styles.Dreams}>
            <div className="container">
                <div className={styles.dreamsContent}>
                    <CommonText>
                        {userData?.name || 'Гость'}, расскажи мне, что тебе приснилось
                    </CommonText>

                    <div className={styles.formWrapper}>
                        <Form onSubmit={handleSubmit}>
                            <TextArea
                                value={dreamsDescription}
                                onChange={handleTextChange}
                                placeholder="Мне приснилось..."
                                error={err}
                                helperText={err ? 'Расскажи, что тебе приснилось' : undefined}
                            />

                            {loading ? (
                                <Loader />
                            ) : (
                                <Button
                                    type="submit"
                                    disabled={!isPremium || loading || isGuest || dreamsDescription.trim() === ''}
                                >
                                    ОТПРАВИТЬ
                                </Button>
                            )}
                        </Form>
                    </div>

                    {/* Модалка: просто текст ответа */}
                    <Modal
                        text={modalText}
                        isOpen={modalOpen}
                        onClose={handleCloseModal}
                    />

                    {/* Модалка: премиум */}
                    <Modal
                        text={
                            <>
                                Эта функция доступна только <br />
                                <strong>премиум-пользователям</strong>.<br />
                                <a
                                    href="#subscribe"
                                    className={styles.fakeLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        showNotification('Скоро будет доступна подписка!');
                                        setIsPremiumModal(false);
                                    }}
                                >
                                    Оформить подписку
                                </a>
                            </>
                        }
                        isOpen={isPremiumModal}
                        onClose={handleClosePremiumModal}
                    />
                </div>
            </div>
        </div>
    );
};

export default Dreams;