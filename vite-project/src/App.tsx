import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Start from "./pages/Start/Start";
import Auth from "./pages/Auth/Auth.tsx";
import Authorization from "./pages/Auth/Authorization/Authorization.tsx";
import Registration from "./pages/Auth/Registration/Registration.tsx";
import MainPage from "./pages/Main/MainPage.tsx";
import ForgotPassword from "./pages/Auth/ForgotPassword/ForgotPassword.tsx";
import ResetPassword from "./pages/Auth/ResetPassword/ResetPassword.tsx";
import Horoscope from "./pages/Main/Horoscope/Horoscope.tsx";
import Dreams from "./pages/Main/Dreams/Dreams.tsx";
import Taro from "./pages/Main/Taro/Taro.tsx";
import { NotificationProvider } from "./components/Notification/NotificationContext.tsx";
import { UserProvider } from "./components/Context/APIContext/UserContext.tsx"; // Добавляем UserProvider
import { RequestProvider } from "./components/RequestContext/RequestContext.tsx"; // Добавляем RequestProvider

// Создаем кастомный скролл-бихевиор
const scrollBehavior = () => {
  // Получаем сохраненную позицию скролла из sessionStorage
  const savedPosition = sessionStorage.getItem('scrollPosition');
  
  if (savedPosition) {
    // Если есть сохраненная позиция - возвращаемся к ней
    return { top: parseInt(savedPosition), behavior: 'auto' };
  }
  
  // Иначе оставляем скролл как есть (не прокручиваем наверх)
  return false;
};


const router = createBrowserRouter([
    {
        path: '/',
        element: <Start/>,
    },
    {
        path: '/Auth',
        element: <Auth/>,
        children: [
            {
                path: '/Auth/Authorization',
                element: <Authorization/>,
            },
            {
                path: '/Auth/Registration',
                element: <Registration/>
            }
        ]
    },
    {
        path: '/MainPage',
        element: <MainPage/>,
        children: [
            {
                path: '/MainPage/Horoscope',
                element: <Horoscope/>,
            },
            {
                path: '/MainPage/Dreams',
                element: <Dreams/>
            },
            {
                path: '/MainPage/Taro',
                element: <Taro/>
            }
        ]
    },
    {
        path: '/ForgotPassword',
        element: <ForgotPassword/>,
    },
    {
        path: '/reset-password',
        element: <ResetPassword/>,
    }
]);

const App = () => {
    return (
        <NotificationProvider>
            <UserProvider>
                <RequestProvider>
                    <RouterProvider router={router} />
                </RequestProvider>
            </UserProvider>
        </NotificationProvider>
    )
}

export default App;