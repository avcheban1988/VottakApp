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
                                               }) => {
    const handleMouseEnter = () => {
        if (onHover && !disabled) {
            onHover();
        }
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <button
                className={`${styles.iconButton} ${isActive ? styles.spinForever : ''}`}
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
                    style={{ fontSize: `${textSize}px` }}
                >
                    {text}
                </span>
            )}
        </div>
    );
};

export default IconButton;