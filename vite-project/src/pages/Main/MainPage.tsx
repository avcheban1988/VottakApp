// MainPageContent.tsx
import {useEffect, useState} from "react";
import styles from './MainPage.module.css';
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import taroIcon from "../../assets/icons/MainPage/taro.svg";
import image from "../../assets/img/MainPage/TopImage.svg";
import { Link, Outlet } from "react-router-dom";
import Modal from "../ModalWindow/Modal.tsx";
import { useRequestContext } from "../../components/RequestContext/RequestContext.tsx";
import { useUser } from '../../components/Context/APIContext/UserContext.tsx';
import { useNavigate } from 'react-router-dom';
import { useStars } from '../../components/Context/StarsContext/StarsContext.tsx';
import { useNotification } from '../../components/Notification/NotificationContext.tsx';

type ActiveButton = 'horoscope' | 'dreams' | 'taro' | null;

const MainPageContent = () => {
    const { isModalOpen, setIsModalOpen } = useRequestContext();
    const { userData, updateUserData, isAuthenticated, isLoading } = useUser();
    const { stars } = useStars();
    const { showNotification } = useNotification();
    const [activeButton, setActiveButton] = useState<ActiveButton>(null);
    const [showStarsAnimation, setShowStarsAnimation] = useState(false);
    const navigate = useNavigate();

    const handleButtonClick = (buttonName: ActiveButton) => {
        setActiveButton(prev => prev === buttonName ? null : buttonName);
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

                <div className={styles.choosing}>
                    <Link to='/MainPage/horoscope' className={styles.noUnderline}>
                        <IconButton
                            icon={horoscopeIcon}
                            altText="Гороскоп"
                            text="Гороскоп"
                            size={70}
                            textSize={14}
                            isActive={activeButton === 'horoscope'}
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
                            onClick={() => handleButtonClick('dreams')}
                        />
                    </Link>
                    <Link to='/MainPage/Taro' className={styles.noUnderline}>
                        <IconButton
                            icon={taroIcon}
                            altText="Таро"
                            text="Карты Таро"
                            size={70}
                            textSize={14}
                            isActive={activeButton === 'taro'}
                            onClick={() => handleButtonClick('taro')}
                        />
                    </Link>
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
                        Если нужно больше, вы можете приобрести звезды.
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