import { baseApi } from "../baseApi";


export const friendRequestApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        friendRequests: builder.query({
            query: () => "friend-requests/",
            providesTags: ["FriendRequests"]
        }),

        myFriends: builder.query({
            query: (searchTerm = "") => ({
                url: "friend-requests/my_friends/",
                params: {
                    search: searchTerm,
                },
            }),
            providesTags: ["FriendRequests"],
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
            invalidatesTags: (result, error) =>
                error ? [] : [
                    "FriendRequests",
                    "YouMayKnow",
                    "Conversations",
                ],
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

export const { useFriendRequestsQuery, useMyFriendsQuery, useYouMayKnowQuery, useSentFriendRequestsQuery, usePostFriendRequestMutation, useAcceptFriendRequestMutation, useCancelFriendRequestMutation } = friendRequestApi;