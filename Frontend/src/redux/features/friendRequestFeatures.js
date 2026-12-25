import { baseApi } from "../baseApi";


export const friendRequestApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        friendRequests: builder.query({
            query: () => "friend-requests/",
            providesTags: ["FriendRequests"]
        }),

        youMayKnow: builder.query({
            query: () => "friend-requests/you_may_know/",
            providesTags: ["YouMayKnow"]
        }),

        sentFriendRequests: builder.query({
            query: () => "friend-requests/sent/",
            providesTags: ["FriendRequests"]
        }),

        postFriendRequest: builder.mutation({
            query: (data) => ({
                url: "friend-requests/",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["FriendRequests", "YouMayKnow"]
        }),

        acceptFriendRequest: builder.mutation({
            query: (id) => ({
                url: `friend-requests/${id}/accept/`,
                method: "POST"
            }),
            invalidatesTags: ["FriendRequests", "YouMayKnow"]
        }),

        cancelFriendRequest: builder.mutation({
            query: (id) => ({
                url: `friend-requests/${id}/cancel/`,
                method: "POST"
            }),
            invalidatesTags: ["FriendRequests", "YouMayKnow"]
        }),

        
    })
})

export const { useFriendRequestsQuery, useYouMayKnowQuery, useSentFriendRequestsQuery, usePostFriendRequestMutation, useAcceptFriendRequestMutation, useCancelFriendRequestMutation } = friendRequestApi;