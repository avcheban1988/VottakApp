import styles from './MainPage.module.css';
import {useState} from "react";
import IconButton from "../../components/IconButton/IconButton.tsx";
import horoscopeIcon from "../../assets/icons/MainPage/horoscope.svg";
import dreamsIcon from "../../assets/icons/MainPage/dreams.svg";
import taroIcon from "../../assets/icons/MainPage/taro.svg";

const MainPage = () => {

    const userName = "Александр";
    const getTimeBasedGreeting = (): string => {
        const hours = new Date().getHours();

        if (hours >= 5 && hours < 12) {
            return 'Доброе утро';
        } else if (hours >= 12 && hours < 18) {
            return 'Добрый день';
        } else if (hours >= 18 && hours < 23) {
            return 'Добрый вечер';
        } else {
            return 'Доброй ночи';
        }
    };

    const [description, setDescription] = useState('');

    const changeDescription = (text: string) => {
        setDescription(text);
    }


    return (
        <div className={styles.mainPage}>
            <div className='container'>
                <div className={styles.topSection}>
                    <h2 className={styles.greeting}>
                        {getTimeBasedGreeting()}, {userName}!
                    </h2>

                    <div className={styles.choosing}>
                        <IconButton
                            icon={horoscopeIcon}
                            altText="Гороскоп"
                            text="Гороскоп"
                            onClick={() => console.log('Гороскоп')}
                            size={60}
                            textSize={14}
                            onHover={() => {
                                changeDescription('Покажем гороскоп')
                            }}
                        />
                        <IconButton
                            icon={dreamsIcon}
                            altText="Сонник"
                            text="Сонник"
                            onClick={() => console.log('Сонник')}
                            size={60}
                            textSize={14}
                            onHover={() => {
                                changeDescription('Объясним сон')
                            }}
                        />
                        <IconButton
                            icon={taroIcon}
                            altText="Таро"
                            text="Карты Таро"
                            onClick={() => console.log('Таро')}
                            size={60}
                            textSize={14}
                            onHover={() => {
                                changeDescription('Разложим карты Таро')
                            }}
                        />
                    </div>

                    <p>
                        {description}
                    </p>
                </div>


                <div className={styles.bottomSection}>
                </div>
            </div>
        </div>
    );
}

export default MainPage;