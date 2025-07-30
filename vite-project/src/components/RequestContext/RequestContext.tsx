// src/context/RequestContext.tsx

import React, {createContext, useContext, useState} from 'react';

interface RequestContextType {
    handleRequest: (isAuthenticated: boolean) => void;
    requestCount: number;
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
    resetRequestCount: () => void;
}

const RequestContext = createContext<RequestContextType | undefined>(undefined);

export const RequestProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [requestCount, setRequestCount] = useState<number>(() => {
        const savedDate = localStorage.getItem('lastRequestDate');
        const today = new Date().toISOString().split('T')[0];

        if (savedDate !== today) {
            localStorage.setItem('guestRequestCount', '0');
            localStorage.setItem('lastRequestDate', today);
            return 0;
        }

        const savedCount = localStorage.getItem('guestRequestCount');
        return savedCount ? parseInt(savedCount, 10) : 0;
    });


    const resetRequestCount = () => {
        setRequestCount(0);
        localStorage.setItem('guestRequestCount', '0');
    };


    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleRequest = (isAuthenticated: boolean) => {
        // Если пользователь авторизован — ничего не делаем
        if (isAuthenticated) {
            console.log("Пользователь авторизован — запрос не считаем");
            return;
        } else {
            const newCount = requestCount + 1;
            console.log("Счётчик запросов:", newCount);
            setRequestCount(newCount);
            localStorage.setItem('guestRequestCount', String(newCount));

            const today = new Date().toISOString().split('T')[0];
            localStorage.setItem('lastRequestDate', today);
            if (newCount >= 2) {
                setIsModalOpen(true);
            }
        }


    };

    return (
        <RequestContext.Provider value={{handleRequest, requestCount, isModalOpen, setIsModalOpen, resetRequestCount}}>
            {children}
        </RequestContext.Provider>
    );
};

export const useRequestContext = () => {
    const context = useContext(RequestContext);
    if (!context) throw new Error('useRequestContext должен использоваться внутри RequestProvider');
    return context;
};