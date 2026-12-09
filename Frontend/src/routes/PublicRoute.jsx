import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";


export default function PublicRoute() {
    const { isLoading, isFetching, isAuthenticated } = useAuth();

    if (isLoading || isFetching) {
        return <h1>loading...</h1>;
    }

    return isAuthenticated
        ? <Navigate to="/chat" replace />
        : <Outlet />;
}
