// context/NotificationContext.tsx
import React, { createContext, useContext, useState } from 'react';
import Notification from './Notification';
import ReactDOM from 'react-dom';

interface NotificationContextType {
  showNotification: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<{ message: string; isOpen: boolean } | null>(null);

  const showNotification = (message: string) => {
    setNotification({ message, isOpen: true });
  };

  const closeNotification = () => {
    setNotification(null);
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {notification && (
        ReactDOM.createPortal(
          <Notification message={notification.message} onClose={closeNotification} />,
          document.body
        )
      )}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};