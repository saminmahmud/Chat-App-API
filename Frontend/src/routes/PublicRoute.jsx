import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import LoadingPage from "../components/common/LoadingPage";


export default function PublicRoute() {
    const { isLoading, isFetching, isAuthenticated } = useAuth();

    if (isLoading || isFetching) {
        return <LoadingPage />;;
    }

    return isAuthenticated
        ? <Navigate to="/chat" replace />
        : <Outlet />;
}
