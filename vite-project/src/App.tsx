import {createBrowserRouter, RouterProvider} from "react-router-dom";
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
import { NotificationProvider } from "./components/Notification/NotificationContext.tsx"; // Импортируем провайдер

// Создаем компонент-обертку для роутера
const RouterWrapper = () => {
  return <RouterProvider router={router} />;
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
        <NotificationProvider> {/* Обертываем все приложение в провайдер */}
            <RouterWrapper />
        </NotificationProvider>
    )
}

export default App;