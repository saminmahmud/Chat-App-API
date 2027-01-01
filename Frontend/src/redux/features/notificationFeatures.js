import { baseApi } from "../baseApi";


export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getNotifications: builder.query({
            query: () => "notifications/",
            providesTags: ["Notifications"]
        }),

        getUnreadNotifications: builder.query({
            query: () => "notifications/unread_count/",
            providesTags: ["Notifications"]
        }),

        markAllRead: builder.mutation({
            query: () => ({
                url: "notifications/mark_all_read/",
                method: "PATCH",
            }),
            invalidatesTags: ["Notifications"]
        }),

        markRead: builder.mutation({
            query: (id) => ({
                url: `notifications/${id}/mark_read/`,
                method: "PATCH",
            }),
            invalidatesTags: ["Notifications"]
        }),

        
    })
})

export const { useGetNotificationsQuery, useGetUnreadNotificationsQuery, useMarkAllReadMutation, useMarkReadMutation } = notificationApi;