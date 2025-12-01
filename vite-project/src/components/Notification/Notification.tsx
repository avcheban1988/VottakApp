// components/Notification/Notification.tsx
import React, { useEffect, useState } from 'react';
import styles from './Notification.module.css';

interface NotificationProps {
  message: React.ReactNode;
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Задержка для плавного появления
    setIsVisible(true);
    
    const timer = setTimeout(() => {
      handleClose();
    }, 7000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    // Даем время для завершения анимации перед вызовом onClose
    setTimeout(onClose, 300);
  };

  return (
    <div className={`${styles.notification} ${isVisible ? styles.show : styles.hide}`}>
      <div className={styles.content}>
        <div className={styles.message}>
          {message}
        </div>
        <button onClick={handleClose} className={styles.closeButton}>OK</button>
      </div>
    </div>
  );
};

export default Notification;

/*

import { useNotification } from '../context/NotificationContext';

const SomeComponent = () => {
  const { showNotification } = useNotification();

  const handleClick = () => {
    showNotification('Это тестовое уведомление!');
  };

  return (
    <button onClick={handleClick}>
      Показать уведомление
    </button>
  );
};

*/