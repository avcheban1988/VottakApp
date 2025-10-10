// Dreams.tsx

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
// navigation is not required; we reveal the form and scroll to it

const Dreams = () => {
    const { showNotification } = useNotification();
    const { userData, isLoading: userLoading } = useUser();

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

    const analyzeDream = async () => {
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
        setResultText('');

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
                console.error('❌ Полная информация об ошибке:', {
                    status: response.status,
                    statusText: response.statusText,
                    headers: Object.fromEntries(response.headers)
                });
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Не удалось обработать сон');
            }

            const data = await response.json();
            setResultText(data.result);
            // Плавно скрываем форму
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        analyzeDream();
    };

    // navigation is not used; keep user on the same page

    const formattedResult = useMemo(() => {
        if (!resultText) return null;
        // Разбиваем по двойным переносам или по одинарным, формируем абзацы
        const chunks = resultText
            .split(/\n\n+/)
            .flatMap(part => part.split(/\n+/))
            .map(s => s.trim())
            .filter(Boolean);
        return chunks.map((para, idx) => (
            <p key={idx} className={styles.paragraph}>{para}</p>
        ));
    }, [resultText]);

    // Модальное окно результата больше не используется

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
                                    disabled={!isPremium || loading || isGuest || dreamsDescription.trim() === ''}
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
                                    // Плавно скрываем результат
                                    setIsResultFadingOut(true);
                                    setTimeout(() => {
                                        setShowForm(true);
                                        setResultText('');
                                        setIsResultFadingOut(false);
                                        // плавно прокручиваем к форме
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