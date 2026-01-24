// src/pages/Main/Taro/Taro.tsx

import { useState, useRef } from 'react';
import styles from './Taro.module.css';
import CommonText from '../../../components/CommonText/CommonText';
import Button from '../../../components/Button/Button';
import TextArea from '../../../components/TextArea/TextArea';
import { useUser } from '../../../components/Context/APIContext/UserContext';
import { useNotification } from '../../../components/Notification/NotificationContext';
import Loader from '../../Loader/Loader';
import Modal from '../../ModalWindow/Modal';
import { API_CONFIG } from '../../../config/api';
import { useStars } from '../../../components/Context/StarsContext/StarsContext.tsx';
import { useNavigate } from 'react-router-dom';
import MarkdownContent from '../../../components/MarkdownRenderer/MarkdownContent';

const getCardImage = (cardName: string): string => {
    const imageMap: { [key: string]: string } = {
        'Дурак': '/taro/cards/fool.jpg',
        'Маг': '/taro/cards/Magician.jpg',
        'Верховная Жрица': '/taro/cards/High Priestess.jpg',
        'Императрица': '/taro/cards/Empress.jpg',
        'Император': '/taro/cards/Emperor.jpg',
        'Иерофант': '/taro/cards/Hierophant.jpg',
        'Влюблённые': '/taro/cards/Lovers.jpg',
        'Колесница': '/taro/cards/Chariot.jpg',
        'Сила': '/taro/cards/Strength.jpg',
        'Отшельник': '/taro/cards/Hermit.jpg',
        'Колесо Фортуны': '/taro/cards/Wheel of Fortune.jpg',
        'Справедливость': '/taro/cards/Justice.jpg',
        'Повешенный': '/taro/cards/Hanged Man.jpg',
        'Смерть': '/taro/cards/Death.jpg',
        'Умеренность': '/taro/cards/Temperance.jpg',
        'Дьявол': '/taro/cards/Devil.jpg',
        'Башня': '/taro/cards/Tower.jpg',
        'Звезда': '/taro/cards/Star.jpg',
        'Луна': '/taro/cards/Moon.jpg',
        'Солнце': '/taro/cards/Sun.jpg',
        'Суд': '/taro/cards/Judgement.jpg',
        'Мир': '/taro/cards/World.jpg'
    };
    return imageMap[cardName] || '/taro/cards/fool.jpg';
};

interface TarotCard {
    id: number;
    name: string;
    meaning: string;
    advice: string;
}

const Taro = () => {
    const { userData, isLoading: userLoading } = useUser();
    const { showNotification } = useNotification();

    const { stars, updateStars, useStars: spendStars } = useStars();
    const navigate = useNavigate();

    const [question, setQuestion] = useState('');
    const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
    const [interpretation, setInterpretation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const [isFormFadingOut, setIsFormFadingOut] = useState(false);
    const [isResultFadingOut, setIsResultFadingOut] = useState(false);
    const [isPremiumModal, setIsPremiumModal] = useState(false);
    const [isStarsModal, setIsStarsModal] = useState(false);
    const [shareModal, setShareModal] = useState({ isOpen: false, url: '' });
    const [err, setErr] = useState(false);
    const formRef = useRef<HTMLDivElement | null>(null);

    const premiumModalShown = useRef(false);

    if (userLoading) {
        return <Loader />;
    }

    const isPremium = !!userData?.premium;
    const currentUserAuthenticated = !!userData;

    const handleQuestionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setQuestion(value);

        if (!isPremium && currentUserAuthenticated && !premiumModalShown.current) {
            setIsPremiumModal(true);
            premiumModalShown.current = true;
        }

        if (err) setErr(false);
    };

    const drawCard = async () => {
        if (!question.trim()) {
            setErr(true);
            showNotification('Опиши свою ситуацию или задай вопрос');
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

        setIsLoading(true);
        setInterpretation('');

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/taro/draw`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    question: question,
                    user: {
                        name: userData?.name || 'Пользователь',
                        gender: userData?.gender,
                        age: userData?.age,
                    },
                }),
            });

            if (!response.ok) {
                console.error('❌ Ошибка при запросе карты:', {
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
                
                throw new Error(errorData.error || 'Не удалось получить толкование карты');
            }

            const data = await response.json();
            setSelectedCard(data.card);
            setInterpretation(data.interpretation);
            setQuestion(''); // Очищаем текст после успешного запроса
            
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
                setShowResult(true);
                setIsFormFadingOut(false);
            }, 300);
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Не удалось получить толкование карты');
            setInterpretation('К сожалению, не удалось получить толкование карты. Попробуйте позже.');
        } finally {
            setIsLoading(false);
        }
    };

    const resetReading = () => {
        setIsResultFadingOut(true);
        setTimeout(() => {
            setQuestion('');
            setSelectedCard(null);
            setInterpretation('');
            setShowResult(false);
            setIsResultFadingOut(false);
            requestAnimationFrame(() => {
                formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }, 300);
    };

    const handleClosePremiumModal = () => {
        setIsPremiumModal(false);
    };

    const handleCloseStarsModal = () => {
        setIsStarsModal(false);
    };

    return (
        <div className={styles.Taro}>
            <div className={'container' + styles.taroContainer}>
                <div className={styles.taroContent}>
                    <CommonText>
                        {userData?.name || 'Гость'}, расскажи мне о своей ситуации или задай вопрос
                    </CommonText>

                    {!showResult && (
                        <div ref={formRef} className={`${styles.formWrapper} ${isFormFadingOut ? styles.fadeOut : ''}`}>
                            <TextArea
                                value={question}
                                onChange={handleQuestionChange}
                                placeholder="Опиши свою ситуацию или задай вопрос картам..."
                                className={styles.questionTextarea}
                                error={err}
                                helperText={err ? 'Опиши свою ситуацию или задай вопрос' : undefined}
                            />
                            
                            {isLoading ? (
                                <Loader />
                            ) : (
                                <Button 
                                    onClick={drawCard}
                                    disabled={isLoading || question.trim() === ''}
                                >
                                    ВЫТАЩИТЬ КАРТУ ⭐
                                </Button>
                            )}
                        </div>
                    )}

                    {showResult && selectedCard && (
                        <div className={`${styles.resultWrapper} ${isResultFadingOut ? styles.fadeOut : ''}`}>
                            <div className={styles.cardDisplay}>
                                <div className={styles.card}>
                                    <div className={styles.cardName}>{selectedCard.name}</div>
                                    <div className={styles.cardImage}>
                                        <img 
                                            src={getCardImage(selectedCard.name)} 
                                            alt={selectedCard.name}
                                            className={styles.cardImg}
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div className={styles.interpretation}>
                                <MarkdownContent>
                                    {interpretation}
                                </MarkdownContent>
                            </div>
                            
                            <div className={styles.actionsRow}>
                                <Button onClick={resetReading}>
                                    ЗАДАТЬ НОВЫЙ ВОПРОС
                                </Button>
                                
                                <Button className={styles.copyButton} onClick={async () => {
                                    try {
                                        const fullResult = `Карта: ${selectedCard?.name}\n\n${interpretation}`;
                                        if (navigator.clipboard) {
                                            await navigator.clipboard.writeText(fullResult);
                                        } else {
                                            // Fallback для старых браузеров
                                            const textArea = document.createElement('textarea');
                                            textArea.value = fullResult;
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
                                        const response = await fetch(`${API_CONFIG.baseURL}/auth/saveResult`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                type: 'tarot',
                                                content: {
                                                    card: selectedCard?.name,
                                                    interpretation: interpretation
                                                }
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
                                У вас недостаточно звезд для гадания на картах.<br />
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
                                Ссылка на ваш анализ!<br /><br />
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

export default Taro;