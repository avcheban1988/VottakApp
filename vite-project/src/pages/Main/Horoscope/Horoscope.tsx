import styles from './Horoscope.module.css'
import IconButton from "../../../components/IconButton/IconButton.tsx";

import Oven from "../../../assets/icons/MainPage/Horoscope/1oven.png"
import Telec from "../../../assets/icons/MainPage/Horoscope/2telec.png"
import Blizneci from "../../../assets/icons/MainPage/Horoscope/3blizneci.png"
import Rak from "../../../assets/icons/MainPage/Horoscope/4rak.png"
import Lev from "../../../assets/icons/MainPage/Horoscope/5lev.png"
import Deva from "../../../assets/icons/MainPage/Horoscope/6Deva.png"
import Vesi from "../../../assets/icons/MainPage/Horoscope/7Vesi.png"
import Scorpion from "../../../assets/icons/MainPage/Horoscope/8scorpion.png"
import Strelec from "../../../assets/icons/MainPage/Horoscope/9strelec.png"
import Kozerog from "../../../assets/icons/MainPage/Horoscope/10Kozerog.png"
import Vodoley from "../../../assets/icons/MainPage/Horoscope/11Vodoley.png"
import Fish from "../../../assets/icons/MainPage/Horoscope/12Fish.png"


const Horoscope = () => {


    const getHoroscope = (id: number) => {
        console.log(id)
    }

    return (
        <div className={styles.horoscope}>
            {/* Ряд 1 */}
            <IconButton icon={Oven} altText="Овен" text="Овен" onClick={() => getHoroscope(1)} size={70} textSize={14}/>
            <IconButton icon={Telec} altText="Телец" text="Телец" onClick={() => getHoroscope(2)} size={70}
                        textSize={14}/>
            <IconButton icon={Blizneci} altText="Близнецы" text="Близнецы" onClick={() => getHoroscope(3)} size={70}
                        textSize={14}/>

            {/* Ряд 2 */}
            <IconButton icon={Rak} altText="Рак" text="Рак" onClick={() => getHoroscope(4)} size={70} textSize={14}/>
            <IconButton icon={Lev} altText="Лев" text="Лев" onClick={() => getHoroscope(5)} size={70} textSize={14}/>
            <IconButton icon={Deva} altText="Дева" text="Дева" onClick={() => getHoroscope(6)} size={70} textSize={14}/>

            {/* Ряд 3 */}
            <IconButton icon={Vesi} altText="Весы" text="Весы" onClick={() => getHoroscope(7)} size={70} textSize={14}/>
            <IconButton icon={Scorpion} altText="Скорпион" text="Скорпион" onClick={() => getHoroscope(8)} size={70}
                        textSize={14}/>
            <IconButton icon={Strelec} altText="Стрелец" text="Стрелец" onClick={() => getHoroscope(9)} size={70}
                        textSize={14}/>

            {/* Ряд 4 */}
            <IconButton icon={Kozerog} altText="Козерог" text="Козерог" onClick={() => getHoroscope(10)} size={70}
                        textSize={14}/>
            <IconButton icon={Vodoley} altText="Водолей" text="Водолей" onClick={() => getHoroscope(11)} size={70}
                        textSize={14}/>
            <IconButton icon={Fish} altText="Рыбы" text="Рыбы" onClick={() => getHoroscope(12)} size={70}
                        textSize={14}/>
        </div>
    )
}

export default Horoscope;