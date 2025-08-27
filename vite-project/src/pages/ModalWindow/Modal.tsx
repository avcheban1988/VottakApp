import React, { useEffect, useState, ReactNode } from 'react';
import ReactDOM from 'react-dom';
import styles from './Modal.module.css';

type ModalProps = {
    text: string | ReactNode;
    onClose: () => void;
    isOpen: boolean;
};

const Modal: React.FC<ModalProps> = ({ text, onClose, isOpen }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [shouldRender, setShouldRender] = useState(isOpen);

    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            setTimeout(() => setIsVisible(true), 10); // Небольшая задержка для запуска анимации
            // Блокируем скролл боди на время показа модалки
            const prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = prev;
            };
        } else {
            setIsVisible(false);
            setTimeout(() => setShouldRender(false), 300); // Совпадает с длительностью анимации
        }
    }, [isOpen]);

    if (!shouldRender) return null;

    return ReactDOM.createPortal(
        <div className={`${styles.overlay} ${isVisible ? styles.show : styles.hide}`}>
            <div className={`${styles.modal} ${isVisible ? styles.fadeIn : styles.fadeOut}`}>
                <p className={styles.text}>{text}</p>
                <button className={styles.button} onClick={onClose}>ОК</button>
            </div>
        </div>,
        document.body
    );
};

export default Modal;
