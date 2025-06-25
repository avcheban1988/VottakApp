import { createContext, useContext, useState, useCallback } from 'react';



interface UserContextType {
  userData: UserData | null;
  setUserData: (data) => void;
  updateUserData: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [userData, setUserData] = useState(null);

  const updateUserData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUserData(null);
      return;
    }

    try {
      const response = await fetch('http://localhost:7003/auth/getUserByToken', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Ошибка получения данных');

      const data = await response.json();
      setUserData(data);
      console.log('Данные пользователя:', JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Ошибка обновления данных:', error);
      setUserData(null);
    }
  }, []);

  return (
    <UserContext.Provider value={{ userData, setUserData, updateUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};