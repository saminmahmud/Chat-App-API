import { baseApi } from "../baseApi";


export const conversationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getConversations: builder.query({
            query: () => "conversations/",
            providesTags: ["Conversations"]
        }),

        postConversation: builder.mutation({
            query: (data) => ({
                url: "conversations/",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Conversations"]
        }),

        updateConversation: builder.mutation({
            query: ({ id, data }) => ({
                url: `conversations/${id}/`,
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["Conversations"]
        }),

        
    })
})

export const { useGetConversationsQuery, usePostConversationMutation, useUpdateConversationMutation } = conversationApi;