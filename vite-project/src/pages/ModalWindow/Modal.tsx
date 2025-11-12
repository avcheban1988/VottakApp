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
            document.body.style.overflow = 'hidden';
            setTimeout(() => setIsVisible(true), 10);
        } else {
            setIsVisible(false);
            document.body.style.overflow = '';
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isVisible && shouldRender && !isOpen) {
            const timer = setTimeout(() => setShouldRender(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isVisible, shouldRender, isOpen]);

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
