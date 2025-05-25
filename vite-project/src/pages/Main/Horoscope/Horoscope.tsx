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


    const getHoroscope = (id: string) => {
        console.log(id)
    }

    return (
        <div className={styles.horoscope}>
            <IconButton

            />
        </div>
    )
}

export default Horoscope;