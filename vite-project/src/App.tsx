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
import Audio from "./pages/Main/Audio/Audio.tsx";
import Breathing from "./pages/Main/Breathing/Breathing.tsx";
import { NotificationProvider } from "./components/Notification/NotificationContext.tsx";
import { UserProvider } from "./components/Context/APIContext/UserContext.tsx";
import { RequestProvider } from "./components/RequestContext/RequestContext.tsx";
import { StarsProvider } from "./components/Context/StarsContext/StarsContext.tsx";
import SharedResult from "./pages/SharedResult/SharedResult.tsx";
import BuyStars from "./pages/BuyStars/BuyStars.tsx";
import Compatibility from "./pages/Main/Compatibility/Compatibility.tsx";
import PaymentSuccess from "./pages/PaymentSuccess/PaymentSuccess.tsx";
import { API_CONFIG } from "./config/api";
// import ComingSoon from "./components/ComingSoon/ComingSoon.tsx";

// Временный вывод для проверки переменных окружения
console.log('API URL (env):', (import.meta as any).env?.VITE_API_URL);
console.log('API URL (effective):', API_CONFIG.baseURL);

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
            },
            {
                path: '/MainPage/audio',
                element: <Audio/>
            },
            {
                path: '/MainPage/breathing',
                element: <Breathing/>
            },
            {
                path: '/MainPage/Compatibility',
                element: <Compatibility/>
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
    },
    {
        path: '/share/:shareId',
        element: <SharedResult/>,
    },
    {
        path: '/buy-stars',
        element: <BuyStars/>,
    },
    {
        path: '/payment-success',
        element: <PaymentSuccess/>,
    }
]);

const App = () => {
    return (
        <NotificationProvider>
            <UserProvider>
                <StarsProvider>
                    <RequestProvider>
                        <RouterProvider router={router} />
                    </RequestProvider>
                </StarsProvider>
            </UserProvider>
        </NotificationProvider>
    )
}

export default App;