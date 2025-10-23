// src/pages/Main/Dreams/Dreams.tsx

import { useState, useRef, useMemo } from 'react';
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
import { useRequestContext } from '../../../components/RequestContext/RequestContext.tsx';

const Dreams = () => {
    const { showNotification } = useNotification();
    const { userData, isLoading: userLoading } = useUser();
    const { handleRequest, requestCount, setIsModalOpen } = useRequestContext();
    const [dreamsDescription, setDreamsDescription] = useState('');
    const [err, setErr] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resultText, setResultText] = useState('');
    const [showForm, setShowForm] = useState(true);
    const [isFormFadingOut, setIsFormFadingOut] = useState(false);
    const [isResultFadingOut, setIsResultFadingOut] = useState(false);
    const [isPremiumModal, setIsPremiumModal] = useState(false);
    const formRef = useRef<HTMLDivElement | null>(null);

    const premiumModalShown = useRef(false);

    if (userLoading) {
        return <Loader />;
    }

    const isPremium = !!userData?.premium;
    const isGuest = !userData;
    const currentUserAuthenticated = !!userData;

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setDreamsDescription(value);

        if (!isPremium && currentUserAuthenticated && !premiumModalShown.current) {
            setIsPremiumModal(true);
            premiumModalShown.current = true;
        }

        if (err) setErr(false);
    };

    const analyzeDream = async () => {
        if (dreamsDescription.trim() === '') {
            setErr(true);
            showNotification('Опиши свой сон');
            return;
        }

        // Авторизованный без премиума → премиум-модалка
        if (!isPremium && currentUserAuthenticated) {
            setIsPremiumModal(true);
            return;
        }

        // Гость: проверяем лимит ДО отправки
        if (isGuest) {
            if (requestCount >= 1) {
                setIsModalOpen(true);
                return;
            }
            handleRequest(); // увеличиваем счётчик
        }

        // Формируем заголовки БЕЗ Authorization для гостей
        const token = localStorage.getItem('token');
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        setLoading(true);
        setResultText('');

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/dreams/submit`, {
                method: 'POST',
                headers,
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
                console.error('❌ Ошибка при отправке сна:', {
                    status: response.status,
                    statusText: response.statusText,
                });
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Не удалось обработать сон');
            }

            const data = await response.json();
            setResultText(data.result);

            setIsFormFadingOut(true);
            setTimeout(() => {
                setShowForm(false);
                setIsFormFadingOut(false);
            }, 300);
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Не удалось отправить сон');
            setResultText('К сожалению, не удалось проанализировать сон. Попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        analyzeDream();
    };

    const formattedResult = useMemo(() => {
        if (!resultText) return null;
        const chunks = resultText
            .split(/\n\n+/)
            .flatMap(part => part.split(/\n+/))
            .map(s => s.trim())
            .filter(Boolean);
        return chunks.map((para, idx) => (
            <p key={idx} className={styles.paragraph}>{para}</p>
        ));
    }, [resultText]);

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

                    {showForm && (
                        <div ref={formRef} className={`${styles.formWrapper} ${isFormFadingOut ? styles.fadeOut : ''}`}>
                            <Form onSubmit={handleSubmit}>
                                <div className={styles.textareaGroup}>
                                    <TextArea
                                        value={dreamsDescription}
                                        onChange={handleTextChange}
                                        placeholder="Мне приснилось..."
                                        error={err}
                                        helperText={err ? 'Расскажи, что тебе приснилось' : undefined}
                                        className={styles.dreamsTextArea}
                                    />

                                    <Button
                                        type="button"
                                        className={styles.clearButton}
                                        onClick={() => {
                                            setDreamsDescription('');
                                            setErr(false);
                                        }}
                                    >
                                        очистить
                                    </Button>
                                </div>

                                {loading ? (
                                    <Loader />
                                ) : (
                                    <Button
                                        type="submit"
                                        disabled={loading || dreamsDescription.trim() === ''}
                                    >
                                        ОТПРАВИТЬ
                                    </Button>
                                )}
                            </Form>
                        </div>
                    )}

                    {resultText && (
                        <div className={`${styles.answer} ${isResultFadingOut ? styles.fadeOut : ''}`}>
                            <div className={styles.prediction}>
                                <CommonText className={styles.noUpperCase}>{formattedResult}</CommonText>
                            </div>
                            <div className={styles.actionsRow}>
                                <Button className={styles.againButton} onClick={() => {
                                    setIsResultFadingOut(true);
                                    setTimeout(() => {
                                        setShowForm(true);
                                        setResultText('');
                                        setIsResultFadingOut(false);
                                        requestAnimationFrame(() => {
                                            formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        });
                                    }, 300);
                                }}>
                                    попробовать еще раз
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Модалка: премиум */}
                    <Modal
                        text={
                            <>
                                Эта функция доступна только <br />
                                <strong>с подпиской</strong>.<br />
                                Но её легко
                                <a
                                    href="#subscribe"
                                    className={styles.fakeLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        showNotification('Скоро будет доступна подписка!');
                                        setIsPremiumModal(false);
                                    }}
                                >
                                    подключить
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