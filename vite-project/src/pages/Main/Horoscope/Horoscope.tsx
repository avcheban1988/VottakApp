import { useState } from 'react';
import styles from './Horoscope.module.css';
import Question from "./Question/Question.tsx";
import Loader from "../../Loader/Loader.tsx";

const Horoscope = () => {
    const [selectedSign, setSelectedSign] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [answer, setAnswer] = useState<string | null>(null);

    const getHoroscope = async (id: string) => {
        setSelectedSign(id);
        setIsLoading(true);

        // Имитация запроса к серверу
        try {
            const response = await mockApiRequest(id);
            setAnswer(response);
        } catch (error) {
            setAnswer(`Произошла ошибка при загрузке гороскопа ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    // Функция имитации API запроса
    const mockApiRequest = (id: string): Promise<string> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const predictions = [
                    "Сегодня хороший день для начинаний",
                    "Остерегайтесь неожиданных встреч",
                    "Финансы требуют внимания",
                    "Удача на вашей стороне",
                    "Время для отдыха и релаксации",
                    "Возможны важные известия",
                    "День подходит для творчества",
                    "Будьте осторожны в принятии решений",
                    "Встреча изменит ваши планы",
                    "Сосредоточьтесь на главном",
                    "Неожиданный поворот событий",
                    "Время действовать смело"
                ];
                resolve(`Гороскоп для знака ${id}: ${predictions[1]}`);
            }, 1500); // Имитация задержки сети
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
                    <p>{answer}</p>
                    <button
                        onClick={() => {
                            setSelectedSign(null);
                            setAnswer(null);
                        }}
                        className={styles.backButton}
                    >
                        Выбрать другой знак
                    </button>
                </div>
            )}
        </div>
    );
};

export default Horoscope;