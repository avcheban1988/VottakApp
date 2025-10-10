import cloud from '../../assets/img/Auth/cloud.svg';
import styles from './Auth.module.css';
import {NavLink, Outlet, Link} from "react-router-dom";
import cn from 'classnames';

const Auth = () => {


    return (
        <div className={styles.Auth}>
            <div className='container'>
                {/* Кнопка "домой" */}
                <Link to="/MainPage" className={styles.homeButton}>
                    <div className={styles.homeIcon}>
                        🏠
                    </div>
                </Link>

                <div className={styles.cloud}>
                    <img src={cloud} alt='cloud'/>
                </div>
                
                <div className={styles.choose}>
                    <NavLink
                        to='/Auth/Authorization'
                        className={({isActive}) => cn(
                            styles.link,
                            {[styles.active]: isActive}
                        )}>
                        Авторизоваться
                    </NavLink>
                    <div className={styles.line}> |</div>
                    <NavLink
                        to='/Auth/Registration'
                        className={({isActive}) => cn(
                            styles.link,
                            {[styles.active]: isActive}
                        )}>
                        Зарегистрироваться
                    </NavLink>
                </div>
                
                <div>
                    <Outlet/>
                </div>
            </div>
        </div>
    )
}

export default Auth;