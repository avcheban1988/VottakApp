// src/components/Horoscope/Horoscope.tsx

import {useEffect, useState} from 'react';
import styles from './Horoscope.module.css';
import Question from './Question/Question';
import Loader from '../../Loader/Loader';
import { useRequestContext } from '../../../components/RequestContext/RequestContext';
import CommonText from "../../../components/CommonText/CommonText.tsx";
import Button from "../../../components/Button/Button.tsx";

const Horoscope = () => {
    const [selectedSign, setSelectedSign] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [answer, setAnswer] = useState<string | null>(null);

    const { handleRequest, requestCount, resetRequestCount, setIsModalOpen } = useRequestContext();


    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            console.log("Авторизация обнаружена — сбрасываем счётчик гостевых запросов");
            resetRequestCount();
        }
    }, []);


    const isAuthenticated = !!localStorage.getItem('token'); // Проверка авторизации

    const getHoroscope = async (id: string) => {
        setSelectedSign(id);
        setIsLoading(true);

        // Проверяем авторизацию каждый раз
        const currentUserAuthenticated = !!localStorage.getItem('token');

        handleRequest(currentUserAuthenticated); // Передаём актуальный статус

        if (!currentUserAuthenticated && requestCount >= 3) {
            setIsModalOpen(true);
            setIsLoading(false);
            return;
        }

        try {
            const response = await mockApiRequest(id);
            setAnswer(response);
        } catch (error: any) {
            setAnswer(`Ошибка: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const mockApiRequest = (id: string): Promise<string> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() < 0.2) {
                    reject(new Error('Сервер недоступен'));
                    return;
                }

                const predictions = [
                    "Хороший день для начинаний",
                    "Остерегайтесь встреч",
                    "Финансы требуют внимания",
                    "Удача на вашей стороне"
                ];

                resolve(predictions[Math.floor(Math.random() * predictions.length)]);
            }, 1500);
        });
    };

    return (
        <div className={styles.horoscope}>
            {!selectedSign && !isLoading && !answer && (
                <Question onSignSelect={getHoroscope} />
            )}

            {isLoading && <Loader />}

            {answer && (
                <div className={styles.answer}>
                    <h3>Гороскоп</h3>
                    <CommonText>{answer}</CommonText>
                    <Button
                        onClick={() => {
                            setSelectedSign(null);
                            setAnswer(null);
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