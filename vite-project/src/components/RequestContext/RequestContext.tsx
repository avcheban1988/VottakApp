// src/context/RequestContext.tsx

import React, { createContext, useContext, useState } from 'react';

interface RequestContextType {
    handleRequest: () => void;
    requestCount: number;
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
}

const RequestContext = createContext<RequestContextType | undefined>(undefined);

export const RequestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [requestCount, setRequestCount] = useState<number>(() => {
        // Проверяем дату
        const savedDate = localStorage.getItem('lastRequestDate');
        const today = new Date().toISOString().split('T')[0]; // Формат YYYY-MM-DD

        if (savedDate !== today) {
            localStorage.setItem('guestRequestCount', '0');
            localStorage.setItem('lastRequestDate', today);
            return 0;
        }

        // Восстанавливаем счётчик
        const savedCount = localStorage.getItem('guestRequestCount');
        return savedCount ? parseInt(savedCount, 10) : 0;
    });

    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleRequest = (isAuthenticated: boolean) => {
        const newCount = requestCount + 1;
        setRequestCount(newCount);
        localStorage.setItem('guestRequestCount', String(newCount));

        const today = new Date().toISOString().split('T')[0];
        localStorage.setItem('lastRequestDate', today);

        // Открываем модалку только если пользователь не авторизован
        if (!isAuthenticated && newCount >= 4) {
            setIsModalOpen(true);
        }
    };

    return (
        <RequestContext.Provider value={{ handleRequest, requestCount, isModalOpen, setIsModalOpen }}>
            {children}
        </RequestContext.Provider>
    );
};

export const useRequestContext = () => {
    const context = useContext(RequestContext);
    if (!context) throw new Error('useRequestContext должен использоваться внутри RequestProvider');
    return context;
};