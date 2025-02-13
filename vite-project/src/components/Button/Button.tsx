import { FC } from 'react';
import styles from './Button.module.css';
import { ButtonProps } from './Button.props.ts';

const Button: FC<ButtonProps> = ({
                                     type = 'button',
                                     onClick,
                                     disabled = false,
                                     children,
                                     className, // Добавляем это
                                 }) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${styles.button} ${className || ''}`} // Обновляем это
        >
            {children}
        </button>
    );
};

export default Button;
