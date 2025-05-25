import {createBrowserRouter, RouterProvider} from "react-router-dom";
import Start from "./pages/Start/Start";
import Auth from "./pages/Auth/Auth.tsx";
import Authorization from "./pages/Auth/Authorization/Authorization.tsx";
import Registration from "./pages/Auth/Registration/Registration.tsx";
import MainPage from "./pages/Main/MainPage.tsx";
import ForgotPassword from "./pages/Auth/ForgotPassword/ForgotPassword.tsx";
import ResetPassword from "./pages/Auth/ResetPassword/ResetPassword.tsx";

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
        // children: [
        //     {
        //         path: '/Auth/Authorization',
        //         element: <Authorization/>,
        //     },
        //     {
        //         path: '/Auth/Registration',
        //         element: <Registration/>
        //     }
        // ]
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
        <>
            <RouterProvider router={router}/>
        </>
    )
}

export default App;