import { useGetMeQuery } from "../redux/features/authFeatures";


export const useAuth = () => {
    const { data: user, isLoading, isError, isSuccess, isFetching, error, refetch } = useGetMeQuery();
    const isAuthenticated  = isSuccess && Boolean(user);
    const isUnauthenticated = isError && error?.status === 401;
    return {
        user,
        isAuthenticated,
        isUnauthenticated,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    };
}