import { baseApi } from "../baseApi";

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query({
            query: () => "/auth/user",
            providesTags: ["GetMe"],
        }),
        
        login: builder.mutation({
            query: (body) => ({
                url: "/auth/login",
                method: "POST",
                body,
            })
        }),

        register: builder.mutation({
            query: (body) => ({
                url: "/auth/register",
                method: "POST",
                body,
            })
        }),

    })
})

export const { useGetMeQuery, useLoginMutation, useRegisterMutation } = authApi;