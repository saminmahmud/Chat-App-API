import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import LoadingPage from './../components/common/LoadingPage';


export default function ProtectedRoute() {
    const { isLoading, isFetching, isAuthenticated } = useAuth();

    if (isLoading || isFetching) {
        return <LoadingPage />;
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;

}
