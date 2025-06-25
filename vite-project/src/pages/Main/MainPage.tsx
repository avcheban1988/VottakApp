import styles from './MainPage.module.css';
import { useEffect, useState } from "react";
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import taroIcon from "../../assets/icons/MainPage/taro.svg";
import image from "../../assets/img/MainPage/TopImage.svg";
import { Link, Outlet, useNavigate } from "react-router-dom";
import Modal from "../ModalWindow/Modal.tsx";
import { useRequestContext } from "../../components/RequestContext/RequestContext.tsx";
import { useUser } from '../../components/Context/APIContext/UserContext.tsx';

const MainPageContent = () => {
    const { isModalOpen, setIsModalOpen } = useRequestContext();
    const { userData, updateUserData } = useUser();
    const [activeButton, setActiveButton] = useState<string | null>(null);
    const navigate = useNavigate();

    const getTimeBasedGreeting = (): string => {
        const hours = new Date().getHours();
        if (hours >= 5 && hours < 12) return 'Доброе утро';
        if (hours >= 12 && hours < 18) return 'Добрый день';
        if (hours >= 18 && hours < 23) return 'Добрый вечер';
        return 'Доброй ночи';
    };

    const handleButtonClick = (buttonName: string) => {
        setActiveButton(prev => prev === buttonName ? null : buttonName);
    };

    useEffect(() => {
        const checkAuth = async () => {
            await updateUserData();
        };
        checkAuth();
    }, [navigate, updateUserData]);

    return (
        <div className={styles.mainPage}>
            <div className={styles.image}>
                <img src={image} alt='background' />
            </div>

            <div className={styles.topSection}>
                <h2 className={styles.greeting}>
                    {getTimeBasedGreeting()}, {userData?.name || 'Гость'}!
                </h2>

                <div className={styles.choosing}>
                    <Link to='/MainPage/horoscope' className={styles.noUnderline}>
                        <IconButton
                            icon={horoscopeIcon}
                            altText="Гороскоп"
                            text="Гороскоп"
                            onClick={() => handleButtonClick('horoscope')}
                            size={70}
                            textSize={14}
                            isActive={activeButton === 'horoscope'}
                        />
                    </Link>
                    <Link to='/MainPage/Dreams' className={styles.noUnderline}>
                        <IconButton
                            icon={dreamsIcon}
                            altText="Сонник"
                            text="Сонник"
                            onClick={() => handleButtonClick('dreams')}
                            size={70}
                            textSize={14}
                            isActive={activeButton === 'dreams'}
                        />
                    </Link>
                    <Link to='/MainPage/Taro' className={styles.noUnderline}>
                        <IconButton
                            icon={taroIcon}
                            altText="Таро"
                            text="Карты Таро"
                            onClick={() => handleButtonClick('taro')}
                            size={70}
                            textSize={14}
                            isActive={activeButton === 'taro'}
                        />
                    </Link>
                </div>
            </div>

            <div className={styles.bottomSection}>
                <Outlet />
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                text={
                    <>
                        Лимит на запросы в сутки — 3 раза. Зарегистрируйтесь или войдите, чтобы увеличить количество запросов.
                        <br /><br />
                        <Link to="/Auth/Registration" style={{ color: '#4A90E2' }}>РЕГИСТРАЦИЯ</Link>
                    </>
                }
            />
        </div>
    );
};

export default MainPageContent;