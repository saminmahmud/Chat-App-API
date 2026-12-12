import { createBrowserRouter } from "react-router";
import Home from "../pages/Home";
import MainLayout from "../layout/MainLayout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Chat from "../pages/Chat";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";


export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
      element: <PublicRoute />,
      children: [
          { path: "/", element: <Home /> },
          { path: "/login", element: <Login /> },
          { path: "/register", element: <Register /> },
      ],
      },
      {
        element: <ProtectedRoute />,
        children: [
            { path: "/chat", element: <Chat /> },
        ],
      }
    ]
  },
]);


