import React, {useEffect, useRef} from 'react';
import styles from './IconButton.module.css';

interface IconButtonProps {
    icon: string;
    altText: string;
    text?: string;
    onClick?: () => void;
    onHover?: () => void;
    size?: number;
    className?: string;
    disabled?: boolean;
    textSize?: number;
    isActive?: boolean;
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
                                                   isActive = false,
                                               }) => {
    const buttonRef = useRef<HTMLButtonElement>(null);

    const handleMouseEnter = () => {
        if (onHover && !disabled) {
            onHover();
        }
    };

    // Эффект для сброса анимации при деактивации
    useEffect(() => {
        if (!isActive && buttonRef.current) {
            buttonRef.current.style.animation = 'none';
            // Трюк для перезапуска анимации при следующей активации
            setTimeout(() => {
                if (buttonRef.current) {
                    buttonRef.current.style.animation = '';
                }
            }, 10);
        }
    }, [isActive]);

    return (
        <div className={`${styles.container} ${className}`}>
            <button
                ref={buttonRef}
                className={`${styles.iconButton} ${isActive ? styles.active : ''}`}
                onClick={onClick}
                onMouseEnter={handleMouseEnter}
                disabled={disabled}
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    transform: isActive ? 'scale(1.05)' : 'none',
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