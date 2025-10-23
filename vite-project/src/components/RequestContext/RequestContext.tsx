// src/context/RequestContext.tsx

import React, { createContext, useContext, useState } from 'react';

interface RequestContextType {
    handleRequest: () => void; // теперь только для гостей, без параметров
    requestCount: number;
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
    resetRequestCount: () => void;
}

const RequestContext = createContext<RequestContextType | undefined>(undefined);

export const RequestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [requestCount, setRequestCount] = useState<number>(() => {
        const savedMonth = localStorage.getItem('lastRequestMonth');
        const currentMonth = new Date().toISOString().slice(0, 7);

        if (savedMonth !== currentMonth) {
            localStorage.setItem('guestRequestCount', '0');
            localStorage.setItem('lastRequestMonth', currentMonth);
            return 0;
        }

        const savedCount = localStorage.getItem('guestRequestCount');
        return savedCount ? parseInt(savedCount, 10) : 0;
    });

    const resetRequestCount = () => {
        setRequestCount(0);
        localStorage.setItem('guestRequestCount', '0');
        localStorage.setItem('lastRequestMonth', new Date().toISOString().slice(0, 7));
    };

    const [isModalOpen, setIsModalOpen] = useState(false);

    // Эта функция вызывается ТОЛЬКО если гость делает допустимый запрос (1-й в месяце)
    const handleRequest = () => {
        const newCount = requestCount + 1;
        const currentMonth = new Date().toISOString().slice(0, 7);

        setRequestCount(newCount);
        localStorage.setItem('guestRequestCount', String(newCount));
        localStorage.setItem('lastRequestMonth', currentMonth);
        // Модалку НЕ показываем здесь — это решает компонент
    };

    return (
        <RequestContext.Provider value={{ handleRequest, requestCount, isModalOpen, setIsModalOpen, resetRequestCount }}>
            {children}
        </RequestContext.Provider>
    );
};

export const useRequestContext = () => {
    const context = useContext(RequestContext);
    if (!context) throw new Error('useRequestContext должен использоваться внутри RequestProvider');
    return context;
};