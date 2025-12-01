// src/components/Context/APIContext/UserContext.tsx

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { API_CONFIG } from '../../../config/api';

interface UserData {
  id: number;
  name: string;
  email: string;
  premium: boolean;
  stars?: number;
  gender?: string;
  age?: number;
  promoCode?: string;
  usedPromoCode?: string | null;
}

interface UserContextType {
  userData: UserData | null;
  updateUserData: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const updateUserData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUserData(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_CONFIG.baseURL}/auth/getUserByToken`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Если ошибка — например, 401 → токен невалидный
        throw new Error('Invalid or expired token');
      }

      const data: UserData = await response.json();
      setUserData(data);
      console.log('Данные пользователя:', JSON.stringify(data, null, 2));
      localStorage.removeItem('guestRequestCount');
    } catch (error) {
      console.error('Ошибка при получении данных пользователя:', error);
      // 🛑 Удаляем токен, если он больше не валиден
      localStorage.removeItem('token');
      setUserData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Автоматически проверяем токен при загрузке приложения
  useEffect(() => {
    updateUserData();
  }, [updateUserData]);

  const value: UserContextType = {
    userData,
    updateUserData,
    isAuthenticated: !!userData,
    isLoading,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};