import styles from './Header.module.css';
import { HeaderProps } from "./Header.props.ts";

const Header = ({ title, className }: HeaderProps) => {
    return (
        <header className={`${styles.header} ${className || ''}`}>
            <h1>{title}</h1>
        </header>
    )
}

export default Header;
