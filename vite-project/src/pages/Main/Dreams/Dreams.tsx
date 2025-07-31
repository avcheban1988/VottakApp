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

const Dreams = () => {
    const { showNotification } = useNotification();
    const { userData, isLoading: userLoading } = useUser();

    const [dreamsDescription, setDreamsDescription] = useState('');
    const [err, setErr] = useState(false);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalText, setModalText] = useState('');
    const [isPremiumModal, setIsPremiumModal] = useState(false);

    // Флаг, чтобы модалка показалась только один раз при попытке ввода
    const premiumModalShown = useRef(false);

    if (userLoading) {
        return <Loader />;
    }

    const isPremium = !!userData?.premium;
    const isGuest = !userData;

    // Обработчик ввода текста
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setDreamsDescription(value);

        // Если пользователь не премиум и ещё не показывали модалку — покажем
        if (!isPremium && !premiumModalShown.current) {
            setIsPremiumModal(true);
            premiumModalShown.current = true; // Чтобы не показывать каждый раз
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

        try {
            const response = await fetch('http://localhost:7003/dreams/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ dream: dreamsDescription }),
            });

            if (!response.ok) {
                throw new Error('Не удалось обработать сон');
            }

            const data = await response.json();
            setModalText(data.result);
            setModalOpen(true);
            setDreamsDescription('');
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Не удалось отправить сон');
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setModalOpen(false);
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
                                onChange={handleTextChange} // Теперь вызывает проверку
                                placeholder="Мне приснилось..."
                                error={err}
                                helperText={err ? 'Расскажи, что тебе приснилось' : undefined}
                                // 🔓 Убрали disabled — теперь можно печатать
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

                    {/* ✅ Модалка: результат сна */}
                    <Modal
                        text={modalText}
                        isOpen={modalOpen}
                        onClose={handleCloseModal}
                    />

                    {/* ✅ Модалка: предложение стать премиум */}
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