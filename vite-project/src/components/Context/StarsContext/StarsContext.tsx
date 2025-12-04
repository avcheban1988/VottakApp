import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from '../APIContext/UserContext';
import { API_CONFIG } from '../../../config/api';

interface StarsContextType {
    stars: number;
    useStars: (amount: number) => Promise<boolean>;
    setStars: (amount: number) => void;
    updateStars: () => Promise<void>;
}

const StarsContext = createContext<StarsContextType | undefined>(undefined);

export const StarsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated, userData } = useUser();
    const [stars, setStarsState] = useState(0);

    useEffect(() => {
        if (isAuthenticated && userData) {
            // Для авторизованных пользователей берем звезды из бэка
            setStarsState(userData.stars || (userData.premium ? 100 : 0) || 0);
        } else if (!isAuthenticated) {
            // Логика для гостей: 2 звезды каждый месяц
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            const monthKey = `${currentYear}-${currentMonth}`;
            
            const savedData = localStorage.getItem('guestStars');
            
            if (savedData) {
                const { month, stars: savedStars } = JSON.parse(savedData);
                
                if (month === monthKey) {
                    setStarsState(savedStars);
                } else {
                    setStarsState(2);
                    localStorage.setItem('guestStars', JSON.stringify({ month: monthKey, stars: 2 }));
                }
            } else {
                setStarsState(2);
                localStorage.setItem('guestStars', JSON.stringify({ month: monthKey, stars: 2 }));
            }
        }
    }, [isAuthenticated, userData]);

    const useStars = async (amount: number): Promise<boolean> => {
        console.log('useStars called:', { amount, stars, isAuthenticated });
        
        if (stars < amount) {
            console.log('Not enough stars');
            return false;
        }

        if (isAuthenticated) {
            // Для авторизованных - обновляем через API
            try {
                const token = localStorage.getItem('token');
                console.log('Sending API request to update stars:', { token: !!token, starsChange: -amount });
                
                const response = await fetch(`${API_CONFIG.baseURL}/auth/updateStars`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ starsChange: -amount })
                });

                console.log('API response:', response.status, response.statusText);
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('Stars updated successfully:', data);
                    setStarsState(data.stars);
                    return true;
                } else {
                    const errorData = await response.text();
                    console.error('API error:', errorData);
                    return false;
                }
            } catch (error) {
                console.error('Ошибка обновления звезд:', error);
                return false;
            }
        } else {
            // Для гостей - обновляем localStorage
            console.log('Updating guest stars in localStorage');
            const newStars = stars - amount;
            setStarsState(newStars);
            
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            const monthKey = `${currentYear}-${currentMonth}`;
            localStorage.setItem('guestStars', JSON.stringify({ month: monthKey, stars: newStars }));
            
            console.log('Guest stars updated:', newStars);
            return true;
        }
    };

    const setStars = (amount: number) => {
        setStarsState(amount);
    };

    const updateStars = async () => {
        if (isAuthenticated && userData) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_CONFIG.baseURL}/auth/getUserByToken`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setStarsState(data.stars || 0);
                }
            } catch (error) {
                console.error('Ошибка обновления звезд:', error);
            }
        }
    };

    return (
        <StarsContext.Provider value={{ stars, useStars, setStars, updateStars }}>
            {children}
        </StarsContext.Provider>
    );
};

export const useStars = (): StarsContextType => {
    const context = useContext(StarsContext);
    if (!context) {
        throw new Error('useStars must be used within a StarsProvider');
    }
    return context;
};