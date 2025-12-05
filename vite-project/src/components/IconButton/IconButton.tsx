// IconButton.tsx
import React from 'react';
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
    isDimmed?: boolean;
}

const IconButton: React.FC<IconButtonProps> = ({
                                                   icon,
                                                   altText,
                                                   text = '',
                                                   onClick = () => {},
                                                   onHover,
                                                   size = 60,
                                                   className = '',
                                                   disabled = false,
                                                   textSize = 12,
                                                   isActive = false,
                                                   isDimmed = false,
                                               }) => {
    const handleMouseEnter = () => {
        if (onHover && !disabled) {
            onHover();
        }
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <button
                className={`${styles.iconButton} ${isActive ? styles.spinForever : ''} ${isDimmed ? styles.inactive : ''}`}
                onClick={onClick}
                onMouseEnter={handleMouseEnter}
                disabled={disabled}
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                }}
                aria-label={altText}
            >
                {icon.startsWith('http') || icon.startsWith('/') || icon.includes('.') ? (
                    <img
                        src={icon}
                        alt={altText}
                        className={
                            className === 'zodiacIcon' ? styles.zodiacIcon :
                            isDimmed ? styles.iconDimmed : styles.icon
                        }
                        style={{
                            width: `${size * 0.6}px`,
                            height: `${size * 0.6}px`,
                        }}
                    />
                ) : (
                    <span 
                        className={styles.emoji}
                        style={{
                            fontSize: `${size * 0.5}px`,
                        }}
                    >
                        {icon}
                    </span>
                )}
            </button>
            {text && (
                <span
                    className={styles.text}
                    style={{ fontSize: `${textSize}px` }}
                >
                    {text}
                </span>
            )}
        </div>
    );
};

export default IconButton;