import styles from './Question.module.css';
import IconButton from '../../../../components/IconButton/IconButton.tsx';
import { useRequestContext } from '../../../../components/RequestContext/RequestContext';
// Иконки знаков зодиака
import Oven from '../../../../assets/icons/MainPage/Horoscope/1oven.png';
import Telec from '../../../../assets/icons/MainPage/Horoscope/2telec.png';
import Blizneci from '../../../../assets/icons/MainPage/Horoscope/3blizneci.png';
import Rak from '../../../../assets/icons/MainPage/Horoscope/4rak.png';
import Lev from '../../../../assets/icons/MainPage/Horoscope/5lev.png';
import Deva from '../../../../assets/icons/MainPage/Horoscope/6Deva.png';
import Vesi from '../../../../assets/icons/MainPage/Horoscope/7Vesi.png';
import Scorpion from '../../../../assets/icons/MainPage/Horoscope/8scorpion.png';
import Strelec from '../../../../assets/icons/MainPage/Horoscope/9strelec.png';
import Kozerog from '../../../../assets/icons/MainPage/Horoscope/10Kozerog.png';
import Vodoley from '../../../../assets/icons/MainPage/Horoscope/11Vodoley.png';
import Fish from '../../../../assets/icons/MainPage/Horoscope/12Fish.png';


// Типы
interface QuestionProps {
    onSignSelect: (id: string) => void;
}

const Question = ({ onSignSelect }: QuestionProps) => {
    const { handleRequest } = useRequestContext();
    // const isAuthenticated = !!localStorage.getItem('token'); // ← получаем актуальный статус

    const handleSignClick = (signId: string) => {
        onSignSelect(signId);      // Передаём выбор знака в Horoscope
        handleRequest();           // Увеличиваем счётчик запросов
    };

    return (
        <div className={styles.horoscopeSection}>
            <div className={styles.horoscope}>

                {/* Ряд 1 */}
                <IconButton
                    icon={Oven}
                    altText="Овен"
                    text="Овен"
                    onClick={() => handleSignClick('aries')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Telec}
                    altText="Телец"
                    text="Телец"
                    onClick={() => handleSignClick('taurus')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Blizneci}
                    altText="Близнецы"
                    text="Близнецы"
                    onClick={() => handleSignClick('gemini')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />

                {/* Ряд 2 */}
                <IconButton
                    icon={Rak}
                    altText="Рак"
                    text="Рак"
                    onClick={() => handleSignClick('cancer')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Lev}
                    altText="Лев"
                    text="Лев"
                    onClick={() => handleSignClick('leo')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Deva}
                    altText="Дева"
                    text="Дева"
                    onClick={() => handleSignClick('virgo')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />

                {/* Ряд 3 */}
                <IconButton
                    icon={Vesi}
                    altText="Весы"
                    text="Весы"
                    onClick={() => handleSignClick('libra')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Scorpion}
                    altText="Скорпион"
                    text="Скорпион"
                    onClick={() => handleSignClick('scorpio')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Strelec}
                    altText="Стрелец"
                    text="Стрелец"
                    onClick={() => handleSignClick('sagittarius')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />

                {/* Ряд 4 */}
                <IconButton
                    icon={Kozerog}
                    altText="Козерог"
                    text="Козерог"
                    onClick={() => handleSignClick('capricorn')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Vodoley}
                    altText="Водолей"
                    text="Водолей"
                    onClick={() => handleSignClick('aquarius')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />
                <IconButton
                    icon={Fish}
                    altText="Рыбы"
                    text="Рыбы"
                    onClick={() => handleSignClick('pisces')}
                    size={70}
                    textSize={14}
                    className="zodiacIcon"
                />

            </div>
        </div>
    );
};

export default Question;