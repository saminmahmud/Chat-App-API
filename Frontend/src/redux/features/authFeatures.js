import { baseApi } from "../baseApi";

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query({
            query: () => "/users/me/",
            keepUnusedDataFor: 0,
            providesTags: ["GetMe"],
        }),
    })
})

export const { useGetMeQuery } = authApi;