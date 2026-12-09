import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";


export default function ProtectedRoute() {
    const { isLoading, isFetching, isAuthenticated } = useAuth();

    if (isLoading || isFetching) {
        return <h1>loading...</h1>;
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;

}
