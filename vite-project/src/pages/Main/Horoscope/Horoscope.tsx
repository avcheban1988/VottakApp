// src/components/Horoscope/Horoscope.tsx
import { useEffect, useState } from 'react';
import styles from './Horoscope.module.css';
import Question from './Question/Question';
import Loader from '../../Loader/Loader';
import { useRequestContext } from '../../../components/RequestContext/RequestContext';
import CommonText from "../../../components/CommonText/CommonText.tsx";
import Button from "../../../components/Button/Button.tsx";
import { API_CONFIG } from '../../../config/api';

interface HoroscopeResponse {
    horo: {
        date: Array<{
            $: {
                yesterday: string;
                today: string;
                tomorrow: string;
                tomorrow02: string;
            };
        }>;
    } & {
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

    const { /*requestCount*/ resetRequestCount, /*setIsModalOpen*/ } = useRequestContext();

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

        /*Убрал, чтоб гороскоп могли все смотреть*/
        // const currentUserAuthenticated = !!localStorage.getItem('token');
        // handleRequest(currentUserAuthenticated);
        // if (!currentUserAuthenticated && requestCount >= 1) {
        //     setIsModalOpen(true);
        //     setIsLoading(false);
        //     return;
        // }

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/api/horoscope`);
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

        const signData = horoscopeData.horo[selectedSign];
        if (!signData || !Array.isArray(signData) || signData.length === 0) return null;

        const firstSignData = signData[0];
        if (!firstSignData || typeof firstSignData !== 'object') return null;

        // Проверяем, есть ли свойство selectedDay в данных знака
        if (selectedDay in firstSignData && Array.isArray(firstSignData[selectedDay])) {
            return firstSignData[selectedDay][0]?.trim() || 'Прогноз не доступен';
        }

        return 'Прогноз не доступен';
    };

    const getFormattedDate = (dateType: keyof HoroscopeResponse['horo']['date'][0]['$']) => {
        if (!horoscopeData) return '';
        return horoscopeData.horo.date[0].$[dateType];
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
                        {getFormattedDate(selectedDay)}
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