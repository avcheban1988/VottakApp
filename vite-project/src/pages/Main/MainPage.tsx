import styles from './MainPage.module.css';
import { useState, useEffect } from "react";
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import taroIcon from "../../assets/icons/MainPage/taro.svg";
import image from "../../assets/img/MainPage/TopImage.svg";
import { Link, Outlet, useNavigate } from "react-router-dom";
import Modal from "../ModalWindow/Modal.tsx";
import { RequestProvider } from "../../components/RequestContext/RequestContext.tsx";
import { useRequestContext } from "../../components/RequestContext/RequestContext.tsx";

interface UserData {
    id: string;
    name: string;
    email: string;
}

const MainPageContent = () => {
    const { isModalOpen, setIsModalOpen } = useRequestContext();

    const [userData, setUserData] = useState<any>(null);
    const [userName, setUserName] = useState<string>("Гость");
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
        const checkAuthAndFetchUser = async () => {
            const token = localStorage.getItem('token');
            console.log('Токен из localStorage:', token);

            if (!token) {
                setUserName("Гость");
                return;
            }

            try {
                const response = await fetch('http://localhost:7003/auth/getUserByToken', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log('Статус ответа:', response.status);

                if (!response.ok) {
                    const errorData = await response.json();
                    console.error('Ошибка сервера:', errorData);

                    // Если токен невалидный - удаляем его
                    if (response.status === 401) {
                        // localStorage.removeItem('token');
                    }

                    throw new Error(errorData.message || 'Ошибка при получении данных');
                }

                const userData = await response.json();
                console.log('Данные пользователя:', userData);

                setUserData(userData);
                setUserName(userData.name);
                localStorage.removeItem('guestRequestCount');
            } catch (error) {
                console.error('Ошибка получения данных:', error);
                setUserName("Гость");
            }
        };

        checkAuthAndFetchUser();
    }, [navigate]);

    return (
        <div className={styles.mainPage}>
            {/* <div className='container'> */}
                <div className={styles.image}>
                    <img src={image} alt='image'/>
                </div>
                <div className={styles.topSection}>
                    <h2 className={styles.greeting}>
                        {getTimeBasedGreeting()}, {userName}!
                    </h2>

                    <div className={styles.choosing}>
                        <Link to='/MainPage/horoscope'>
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
                        <Link to='/MainPage/Dreams'>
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
                        <Link to='/MainPage/Taro'>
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
                    <Outlet/>
                {/* </div> */}
            </div>

            {/* Модальное окно */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                text={
                    <>
                        Лимит на запросы в сутки — 3 раза. Зарегистрируйтесь или войдите, чтобы увеличить количество запросов.
                        <br/><br/>
                        <Link to="/Auth/Registration" style={{ color: '#4A90E2' }}>РЕГИСТРАЦИЯ</Link>
                    </>
                }
            />
        </div>
    );
};

// Обёртка с провайдером
const MainPage = () => {
    return (
        <RequestProvider>
            <MainPageContent />
        </RequestProvider>
    );
};

export default MainPage;