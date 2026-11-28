import { Navigate, Outlet } from "react-router";


export default function PublicRoute() {
  const isAuthenticated = true; 

    return isAuthenticated
        ? <Navigate to="/chat" replace />
        : <Outlet />;
}
