// src/components/Horoscope/Horoscope.tsx
import { useEffect, useState } from 'react';
import styles from './Horoscope.module.css';
import Question from './Question/Question';
import Loader from '../../Loader/Loader';
import { useRequestContext } from '../../../components/RequestContext/RequestContext';
import CommonText from "../../../components/CommonText/CommonText.tsx";
import Button from "../../../components/Button/Button.tsx";

interface HoroscopeResponse {
    horo: {
        [sign: string]: Array<{
            yesterday: string[];
            today: string[];
            tomorrow: string[];
            tomorrow02: string[];
        }>;
    };
}

const Horoscope = () => {
    const [selectedSign, setSelectedSign] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [horoscopeData, setHoroscopeData] = useState<HoroscopeResponse | null>(null);
    const [selectedDay, setSelectedDay] = useState<'yesterday' | 'today' | 'tomorrow' | 'tomorrow02'>('today');

    const { handleRequest, requestCount, resetRequestCount, setIsModalOpen } = useRequestContext();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            console.log("Авторизация обнаружена — сбрасываем счётчик гостевых запросов");
            resetRequestCount();
        }
    }, []);

    const getHoroscope = async (sign: string) => {
        setSelectedSign(sign);
        setIsLoading(true);

        const currentUserAuthenticated = !!localStorage.getItem('token');
        handleRequest(currentUserAuthenticated);

        if (!currentUserAuthenticated && requestCount >= 3) {
            setIsModalOpen(true);
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:7003/api/horoscope');
            const data: HoroscopeResponse = await response.json();
            setHoroscopeData(data);
        } catch (error: any) {
            console.error('Ошибка при получении гороскопа:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getCurrentPrediction = () => {
        if (!horoscopeData || !selectedSign) return null;

        const signData = horoscopeData.horo[selectedSign]?.[0];
        if (!signData) return null;

        return signData[selectedDay]?.[0]?.trim() || 'Прогноз не доступен';
    };

    const getCurrentDate = () => {
        const now = new Date();
        const days = ['yesterday', 'today', 'tomorrow', 'tomorrow02'];
        const dates: Record<string, string> = {};

        // Форматируем даты
        dates.today = formatDate(now);

        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        dates.yesterday = formatDate(yesterday);

        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        dates.tomorrow = formatDate(tomorrow);

        const tomorrow02 = new Date(now);
        tomorrow02.setDate(tomorrow02.getDate() + 2);
        dates.tomorrow02 = formatDate(tomorrow02);

        return dates[selectedDay];
    };

    const formatDate = (date: Date) => {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}.${month}.${year}`;
    };

    const renderDayTab = (day: 'yesterday' | 'today' | 'tomorrow' | 'tomorrow02', label: string) => {
        return (
            <span
                className={`${styles.dayTab} ${selectedDay === day ? styles.active : ''}`}
                onClick={() => setSelectedDay(day)}
            >
                {label}
            </span>
        );
    };

    return (
        <div className={styles.horoscope}>
            {!selectedSign && !isLoading && !horoscopeData && (
                <Question onSignSelect={getHoroscope} />
            )}

            {isLoading && <Loader />}

            {horoscopeData && selectedSign && (
                <div className={styles.answer}>
                    {/*<h3 className={styles.title}>Гороскоп для {selectedSign}</h3>*/}

                    <div className={styles.daySelector}>
                        {renderDayTab('yesterday', 'Вчера')}
                        <span className={styles.divider}>|</span>
                        {renderDayTab('today', 'Сегодня')}
                        <span className={styles.divider}>|</span>
                        {renderDayTab('tomorrow', 'Завтра')}
                        <span className={styles.divider}>|</span>
                        {renderDayTab('tomorrow02', 'Послезавтра')}
                    </div>

                    <div className={styles.date}>
                        {getCurrentDate()}
                    </div>

                    <div className={styles.prediction}>
                        <CommonText className={styles.noUpperCase}>{getCurrentPrediction()}</CommonText>
                    </div>

                    <Button
                        onClick={() => {
                            setSelectedSign(null);
                            setHoroscopeData(null);
                        }}
                        className={styles.backButton}
                    >
                        Выбрать другой знак
                    </Button>
                </div>
            )}
        </div>
    );
};

export default Horoscope;