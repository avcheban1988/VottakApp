import React from 'react';
import styles from './IconButton.module.css';

interface IconButtonProps {
    icon: string; // URL или путь к изображению
    altText: string; // Альтернативный текст для иконки
    text?: string; // Текст под иконкой (опционально)
    onClick?: () => void; // Обработчик клика (опционально)
    onHover?: () => void; // Обработчик наведения (опционально)
    size?: number; // Размер кнопки в пикселях (опционально)
    className?: string; // Дополнительные классы стилей (опционально)
    disabled?: boolean; // Состояние disabled (опционально)
    textSize?: number; // Размер текста в пикселях (опционально)
}

const IconButton: React.FC<IconButtonProps> = ({
                                                   icon,
                                                   altText,
                                                   text = '',
                                                   onClick = () => {
                                                   },
                                                   onHover,
                                                   size = 60,
                                                   className = '',
                                                   disabled = false,
                                                   textSize = 12,
                                               }) => {
    const handleMouseEnter = () => {
        if (onHover && !disabled) {
            onHover();
        }
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <button
                className={styles.iconButton}
                onClick={onClick}
                onMouseEnter={handleMouseEnter}
                disabled={disabled}
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                }}
                aria-label={altText}
            >
                <img
                    src={icon}
                    alt={altText}
                    className={styles.icon}
                    style={{
                        width: `${size * 0.6}px`,
                        height: `${size * 0.6}px`,
                    }}
                />
            </button>
            {text && (
                <span
                    className={styles.text}
                    style={{fontSize: `${textSize}px`}}
                >
          {text}
        </span>
            )}
        </div>
    );
};

export default IconButton;