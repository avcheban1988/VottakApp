// MainPageContent.tsx
import {useEffect, useState} from "react";
import styles from './MainPage.module.css';
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import compatibilityIcon from "../../assets/icons/MainPage/compatibility.svg";
// Используем пути из public папки
const musicIcon = '/icons/MainPage/music.png';
const breathIcon = '/icons/MainPage/breath.png';
import taroIcon from "../../assets/icons/MainPage/taro.png";
import image from "../../assets/img/MainPage/TopImage.svg";
import { Link, Outlet } from "react-router-dom";
import Modal from "../ModalWindow/Modal.tsx";
import { useRequestContext } from "../../components/RequestContext/RequestContext.tsx";
import { useUser } from '../../components/Context/APIContext/UserContext.tsx';
import { useNavigate } from 'react-router-dom';
import { useStars } from '../../components/Context/StarsContext/StarsContext.tsx';
import { useNotification } from '../../components/Notification/NotificationContext.tsx';

type ActiveButton = 'horoscope' | 'dreams' | 'taro' | 'compatibility' | 'audio' | 'breathing' | null;

const MainPageContent = () => {
    const { isModalOpen, setIsModalOpen } = useRequestContext();
    const { userData, updateUserData, isAuthenticated, isLoading } = useUser();
    const { stars } = useStars();
    const { showNotification } = useNotification();
    const [activeButton, setActiveButton] = useState<ActiveButton>(null);
    const [showStarsAnimation, setShowStarsAnimation] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [touchStart, setTouchStart] = useState(0);
    const navigate = useNavigate();

    const handleButtonClick = (buttonName: ActiveButton) => {
        setActiveButton(prev => prev === buttonName ? null : buttonName);
    };

    const handleSupportClick = () => {
        showNotification(
            <>
                По любым вопросам{' '}
                <a href="mailto:webneo@list.ru" target="_blank" rel="noopener noreferrer">
                    пишите
                </a>
            </>
        );
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.touches[0].clientX);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const touchEnd = e.changedTouches[0].clientX;
        const diff = touchStart - touchEnd;
        
        if (Math.abs(diff) > 80) { // Увеличиваем минимальное расстояние
            if (diff > 0) {
                // Свайп влево - к следующей странице
                setCurrentPage(1);
            } else {
                // Свайп вправо - к первой странице
                setCurrentPage(0);
            }
            setActiveButton(null); // Сбрасываем активную кнопку при смене страницы
        }
    };

    const getTimeBasedGreeting = (): string => {
        const hours = new Date().getHours();
        if (hours >= 5 && hours < 12) return 'Доброе утро';
        if (hours >= 12 && hours < 18) return 'Добрый день';
        if (hours >= 18 && hours < 23) return 'Добрый вечер';
        return 'Доброй ночи';
    };

    useEffect(() => {
        updateUserData();
    }, [updateUserData]);

    // Показываем уведомление о звездах для новых пользователей
    useEffect(() => {
        if (isAuthenticated && userData && !isLoading) {
            const hasSeenStarsNotification = localStorage.getItem('hasSeenStarsNotification');
            if (!hasSeenStarsNotification) {
                setTimeout(() => {
                    showNotification('Кликните на звезды в правом верхнем углу, чтобы купить еще!');
                    setShowStarsAnimation(true);
                    
                    // Останавливаем анимацию через 10 секунд
                    setTimeout(() => {
                        setShowStarsAnimation(false);
                    }, 10000);
                    
                    localStorage.setItem('hasSeenStarsNotification', 'true');
                }, 1000);
            }
        }
    }, [isAuthenticated, userData, isLoading, showNotification]);

    if (isLoading) {
        return <div className={styles.mainPage}>Загрузка...</div>;
    }

    return (
        <div className={styles.mainPage}>
            {/* Счетчик звезд */}
            <div className={styles.topRightIcons}>
                <Link to="/buy-stars" className={styles.starsCounterLink}>
                    <div className={`${styles.starsCounter} ${showStarsAnimation ? styles.starsAnimation : ''}`}>
                        <span className={styles.starIcon}>⭐</span>
                        <span className={styles.starsCount}>{stars}</span>
                    </div>
                </Link>

                <button
                    type="button"
                    className={styles.supportIcon}
                    onClick={handleSupportClick}
                    aria-label="Связаться с поддержкой"
                >
                    ✉️
                </button>
                
                {!isAuthenticated && (
                    <Link to="/Auth" className={styles.authIcon}>
                        <span className={styles.userIcon}>👤</span>
                    </Link>
                )}
            </div>
            
            <div className={styles.image}>
                <img src={image} alt='background' />
            </div>

            <div className={styles.topSection}>
                <h2 className={styles.greeting}>
                    {getTimeBasedGreeting()},{' '}
                    {isAuthenticated ? userData?.name : 'Гость'}!
                </h2>
                
                {!isAuthenticated && (
                    <div className={styles.authButtonContainer}>
                        <Link 
                            to="/Auth" 
                            className={styles.authButton}
                        >
                            Войти
                        </Link>
                    </div>
                )}

                <div 
                    className={styles.carouselContainer}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                >
                    <div className={styles.carousel} style={{ transform: `translateX(-${currentPage * 50}%)` }}>
                        {/* Страница 1: Мистика */}
                        <div className={styles.carouselPage}>
                            <div className={styles.choosing}>
                                <Link to='/MainPage/horoscope' className={styles.noUnderline}>
                                    <IconButton
                                        icon={horoscopeIcon}
                                        altText="Гороскоп"
                                        text="Гороскоп"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'horoscope'}
                                        isDimmed={activeButton !== null && activeButton !== 'horoscope'}
                                        onClick={() => handleButtonClick('horoscope')}
                                    />
                                </Link>
                                <Link to='/MainPage/Dreams' className={styles.noUnderline}>
                                    <IconButton
                                        icon={dreamsIcon}
                                        altText="Сонник"
                                        text="Сонник"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'dreams'}
                                        isDimmed={activeButton !== null && activeButton !== 'dreams'}
                                        onClick={() => handleButtonClick('dreams')}
                                    />
                                </Link>
                                <Link to='/MainPage/Compatibility' className={styles.noUnderline}>
                                    <IconButton
                                        icon={compatibilityIcon}
                                        altText="Я и ты"
                                        text="Я и ты"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'compatibility'}
                                        isDimmed={activeButton !== null && activeButton !== 'compatibility'}
                                        onClick={() => handleButtonClick('compatibility')}
                                    />
                                </Link>
                            </div>
                        </div>
                        
                        {/* Страница 2: Релакс */}
                        <div className={styles.carouselPage}>
                            <div className={styles.choosing}>
                                <Link to='/MainPage/Taro' className={styles.noUnderline}>
                                    <IconButton
                                        icon={taroIcon}
                                        altText="Таро"
                                        text="Карты Таро"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'taro'}
                                        isDimmed={activeButton !== null && activeButton !== 'taro'}
                                        onClick={() => handleButtonClick('taro')}
                                    />
                                </Link>
                                <Link to='/MainPage/audio' className={styles.noUnderline}>
                                    <IconButton
                                        icon={musicIcon}
                                        altText="Аудио"
                                        text="Аудио"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'audio'}
                                        isDimmed={activeButton !== null && activeButton !== 'audio'}
                                        onClick={() => handleButtonClick('audio')}
                                    />
                                </Link>
                                <Link to='/MainPage/breathing' className={styles.noUnderline}>
                                    <IconButton
                                        icon={breathIcon}
                                        altText="Дыхание"
                                        text="Дыхание"
                                        size={70}
                                        textSize={14}
                                        isActive={activeButton === 'breathing'}
                                        isDimmed={activeButton !== null && activeButton !== 'breathing'}
                                        onClick={() => handleButtonClick('breathing')}
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>
                    
                    {/* Индикаторы страниц */}
                    <div className={styles.pageIndicators}>
                        <div 
                            className={`${styles.indicator} ${currentPage === 0 ? styles.active : ''}`}
                            onClick={() => {
                                setCurrentPage(0);
                                setActiveButton(null);
                            }}
                        />
                        <div 
                            className={`${styles.indicator} ${currentPage === 1 ? styles.active : ''}`}
                            onClick={() => {
                                setCurrentPage(1);
                                setActiveButton(null);
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className={styles.bottomSection}>
                <Outlet />
            </div>

            {/* Модалка для ограничений */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                text={
                    <>
                        Беcплатно можно делать только 1 запрос в месяц.
                        <br /><br />
                        Чтобы получить больше запросов:
                        <br />
                        • Купите звезды
                        <br />
                        • Пригласите друга и получите по 5 звезд каждый!
                        <br /><br />
                        <span
                            style={{ color: '#4A90E2', cursor: 'pointer', textDecoration: 'underline' }}
                            onClick={() => {
                                setIsModalOpen(false);
                                navigate('/Auth/Registration');
                            }}
                        >
                        РЕГИСТРАЦИЯ
                    </span>
                    </>
                }
            />
        </div>
    );
};

export default MainPageContent;