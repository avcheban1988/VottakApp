import style from './Start.module.css';
import moon from '../../assets/img/start/moon.svg';
import cloud from '../../assets/img/start/cloud.svg';
import Header from "../../components/Header/Header.tsx";
import CommonText from "../../components/CommonText/CommonText.tsx";
import Button from "../../components/Button/Button.tsx";
import {Link} from "react-router-dom";


const Start = () => {
    return (
        <div className={style.start}>
            <div className='container'>
                <div className={style.moon}>
                    <img src={moon} alt="moon"/>
                </div>
                <div className={style.cloudOne}>
                    <img src={cloud} alt="cloud"/>
                </div>
                <div className={style.cloudTwo}>
                    <img src={cloud} alt="cloud"/>
                </div>
                <Header
                    title='Добро пожаловать в ВотТак!'
                    className={style.header}
                />
                <CommonText
                    children='Приложение, которое знает'
                    className={style.CommonText}
                />
                <Link to={'/MainPage'}>
                    <Button
                        children='Хочу знать'
                        className={style.Button}
                    />
                </Link>

            </div>
        </div>
    )
}

export default Start;