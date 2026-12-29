import { baseApi } from "../baseApi";

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query({
            query: () => "auth/user/",
            providesTags: ["GetMe"],
        }),
        
        login: builder.mutation({
            query: (body) => ({
                url: "auth/login/",
                method: "POST",
                body,
            })
        }),

        register: builder.mutation({
            query: (body) => ({
                url: "auth/registration/",
                method: "POST",
                body,
            })
        }),

        logout: builder.mutation({
            query: () => ({
                url: "auth/logout/",
                method: "POST",
            }),

            invalidatesTags: (result, error) =>
                error ? [] : ["GetMe"],
        }),

        updateProfile: builder.mutation({
            query: (body) => ({
                url: "auth/user/",
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["GetMe"],
        }),

    })
})

export const { useGetMeQuery, useLoginMutation, useRegisterMutation, useLogoutMutation, useUpdateProfileMutation } = authApi;