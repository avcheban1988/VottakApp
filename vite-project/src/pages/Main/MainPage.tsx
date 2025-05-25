import styles from './MainPage.module.css';
import {useState} from "react";
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import taroIcon from "../../assets/icons/MainPage/taro.svg";
import image from "../../assets/img/MainPage/TopImage.svg"

const MainPage = () => {
    const userName = "Александр";
    const [activeButton, setActiveButton] = useState<string | null>(null);

    const getTimeBasedGreeting = (): string => {
        const hours = new Date().getHours();
        if (hours >= 5 && hours < 12) return 'Доброе утро';
        if (hours >= 12 && hours < 18) return 'Добрый день';
        if (hours >= 18 && hours < 23) return 'Добрый вечер';
        return 'Доброй ночи';
    };

    const handleButtonClick = (buttonName: string) => {
        setActiveButton(prev => prev === buttonName ? null : buttonName);
        console.log(buttonName);
    };


    return (
        <div className={styles.mainPage}>
            <div className='container'>
                <div className={styles.image}>
                    <img src={image} alt='image'/>
                </div>
                <div className={styles.topSection}>
                    <h2 className={styles.greeting}>
                        {getTimeBasedGreeting()}, {userName}!
                    </h2>

                    <div className={styles.choosing}>
                        <IconButton
                            icon={horoscopeIcon}
                            altText="Гороскоп"
                            text="Гороскоп"
                            onClick={() => handleButtonClick('horoscope')}
                            size={70}
                            textSize={14}
                            onHover={() => changeDescription('Покажем гороскоп')}
                            isActive={activeButton === 'horoscope'}
                        />
                        <IconButton
                            icon={dreamsIcon}
                            altText="Сонник"
                            text="Сонник"
                            onClick={() => handleButtonClick('dreams')}
                            size={70}
                            textSize={14}
                            onHover={() => changeDescription('Объясним сон')}
                            isActive={activeButton === 'dreams'}
                        />
                        <IconButton
                            icon={taroIcon}
                            altText="Таро"
                            text="Карты Таро"
                            onClick={() => handleButtonClick('taro')}
                            size={70}
                            textSize={14}
                            onHover={() => changeDescription('Разложим карты Таро')}
                            isActive={activeButton === 'taro'}
                        />
                    </div>

                </div>

                <div className={styles.bottomSection}>
                </div>
            </div>
        </div>
    );
}

export default MainPage;