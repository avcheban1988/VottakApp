// src/pages/Main/Dreams/Dreams.tsx

import { useState, useRef, useMemo } from 'react';
import CommonText from '../../../components/CommonText/CommonText';
import styles from './Dreams.module.css';
import { Form, useNavigate } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import { useNotification } from '../../../components/Notification/NotificationContext';
import { useUser } from '../../../components/Context/APIContext/UserContext';
import TextArea from '../../../components/TextArea/TextArea.tsx';
import Loader from '../../Loader/Loader.tsx';
import Modal from '../../ModalWindow/Modal.tsx';
import { API_CONFIG } from '../../../config/api';
import { useStars } from '../../../components/Context/StarsContext/StarsContext.tsx';
import MarkdownContent from '../../../components/MarkdownRenderer/MarkdownContent.tsx';

const Dreams = () => {
    const { showNotification } = useNotification();
    const { userData, isLoading: userLoading } = useUser();

    const { stars, updateStars, useStars: spendStars } = useStars();
    const navigate = useNavigate();
    const [dreamsDescription, setDreamsDescription] = useState('');
    const [err, setErr] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resultText, setResultText] = useState('');
    const [showForm, setShowForm] = useState(true);
    const [isFormFadingOut, setIsFormFadingOut] = useState(false);
    const [isResultFadingOut, setIsResultFadingOut] = useState(false);
    const [isPremiumModal, setIsPremiumModal] = useState(false);
    const [isStarsModal, setIsStarsModal] = useState(false);
    const [shareModal, setShareModal] = useState({ isOpen: false, url: '' });
    const formRef = useRef<HTMLDivElement | null>(null);

    const premiumModalShown = useRef(false);

    if (userLoading) {
        return <Loader />;
    }

    const isPremium = !!userData?.premium;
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

        // Проверяем количество звезд (только для проверки, списание будет на бэкенде)
        if (stars < 1) {
            setIsStarsModal(true);
            return;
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
                
                // Если недостаточно звёзд, обновляем баланс и показываем модалку
                if (response.status === 402) {
                    if (userData) {
                        await updateStars();
                    }
                    setIsStarsModal(true);
                    return;
                }
                
                throw new Error(errorData.error || 'Не удалось обработать сон');
            }

            const data = await response.json();
            setResultText(data.result);
            setDreamsDescription(''); // Очищаем текст после успешного анализа
            
            // Обновляем баланс звёзд после успешного списания
            if (userData) {
                // Для авторизованных - обновляем с сервера
                await updateStars();
            } else {
                // Для гостей - списываем из localStorage
                await spendStars(1);
            }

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
        return resultText;
    }, [resultText]);

    const handleClosePremiumModal = () => {
        setIsPremiumModal(false);
    };

    const handleCloseStarsModal = () => {
        setIsStarsModal(false);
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
                                <TextArea
                                    value={dreamsDescription}
                                    onChange={handleTextChange}
                                    placeholder="Мне приснилось..."
                                    error={err}
                                    helperText={err ? 'Расскажи, что тебе приснилось' : undefined}
                                    className={styles.dreamsTextArea}
                                />

                                {loading ? (
                                    <Loader />
                                ) : (
                                    <Button
                                        type="submit"
                                        disabled={loading || dreamsDescription.trim() === ''}
                                    >
                                        ОТПРАВИТЬ ⭐
                                    </Button>
                                )}
                            </Form>
                        </div>
                    )}

                    {resultText && (
                        <div className={`${styles.answer} ${isResultFadingOut ? styles.fadeOut : ''}`}>
                            <div className={styles.prediction}>
                                {formattedResult && (
                                    <MarkdownContent>
                                        {formattedResult}
                                    </MarkdownContent>
                                )}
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
                                
                                <Button className={styles.copyButton} onClick={async () => {
                                    try {
                                        if (navigator.clipboard) {
                                            await navigator.clipboard.writeText(resultText);
                                        } else {
                                            // Fallback для старых браузеров
                                            const textArea = document.createElement('textarea');
                                            textArea.value = resultText;
                                            document.body.appendChild(textArea);
                                            textArea.select();
                                            document.execCommand('copy');
                                            document.body.removeChild(textArea);
                                        }
                                        showNotification('Результат скопирован!');
                                    } catch (error) {
                                        console.error('Ошибка копирования:', error);
                                        showNotification('Ошибка копирования');
                                    }
                                }}>
                                    скопировать результат
                                </Button>
                                
                                <Button className={styles.shareButton} onClick={async () => {
                                    try {
                                        const token = localStorage.getItem('token');
                                        const headers: HeadersInit = { 'Content-Type': 'application/json' };
                                        if (token) {
                                            headers['Authorization'] = `Bearer ${token}`;
                                        }
                                        
                                        const response = await fetch(`${API_CONFIG.baseURL}/auth/saveResult`, {
                                            method: 'POST',
                                            headers,
                                            body: JSON.stringify({
                                                type: 'dream',
                                                content: { text: resultText }
                                            })
                                        });
                                        
                                        if (response.ok) {
                                            const data = await response.json();
                                            setShareModal({ isOpen: true, url: data.shareUrl });
                                        } else {
                                            showNotification('Ошибка создания ссылки');
                                        }
                                    } catch (error) {
                                        showNotification('Ошибка создания ссылки');
                                    }
                                }}>
                                    поделиться результатом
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

                    {/* Модалка: недостаточно звезд */}
                    <Modal
                        text={
                            <>
                                У вас недостаточно звезд для анализа сна.<br />
                                <strong>Зарегистрируйтесь и купите звезды</strong>, чтобы продолжить.<br /><br />
                                <a
                                    href="#register"
                                    className={styles.fakeLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setIsStarsModal(false);
                                        navigate('/Auth');
                                    }}
                                >
                                    Регистрация
                                </a>
                            </>
                        }
                        isOpen={isStarsModal}
                        onClose={handleCloseStarsModal}
                    />

                    {/* Модалка с ссылкой для поделиться */}
                    <Modal
                        text={
                            <>
                                Этой ссыкой можно поделиться!<br /><br />
                                <div className={styles.shareUrl}>
                                    {shareModal.url}
                                </div>
                                <br />
                                <button
                                    className={styles.copyUrlButton}
                                    onClick={async () => {
                                        try {
                                            if (navigator.clipboard) {
                                                await navigator.clipboard.writeText(shareModal.url);
                                            } else {
                                                const textArea = document.createElement('textarea');
                                                textArea.value = shareModal.url;
                                                document.body.appendChild(textArea);
                                                textArea.select();
                                                document.execCommand('copy');
                                                document.body.removeChild(textArea);
                                            }
                                            showNotification('Ссылка скопирована!');
                                        } catch (error) {
                                            showNotification('Ошибка копирования');
                                        }
                                    }}
                                >
                                    Скопировать ссылку
                                </button>
                            </>
                        }
                        isOpen={shareModal.isOpen}
                        onClose={() => setShareModal({ isOpen: false, url: '' })}
                    />
                </div>
            </div>
        </div>
    );
};

export default Dreams;