import { baseApi } from "../baseApi";


export const conversationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getConversations: builder.query({
            query: (searchTerm = "") => ({
                url: "conversations/",
                params: {
                    search: searchTerm,
                },
            }),

            providesTags: (result, error, searchTerm) => [
                "Conversations",
                {
                    type: "Conversations",
                    id: searchTerm
                        ? `SEARCH:${searchTerm}`
                        : "LIST",
                },
            ],
        }),

        postConversation: builder.mutation({
            query: (data) => ({
                url: "conversations/",
                method: "POST",
                body: data,
            }),

            invalidatesTags: ["Conversations"],
        }),

        updateConversation: builder.mutation({
            query: ({ id, data }) => ({
                url: `conversations/${id}/`,
                method: "PATCH",
                body: data,
            }),

            invalidatesTags: ["Conversations"],
        }),

        markConversationRead: builder.mutation({
            query: ({ conversationId, messageId }) => ({
                url: `conversations/${conversationId}/mark_read/`,
                method: "POST",
                body: {
                    message_id: messageId,
                },
            }),

            invalidatesTags: ["Conversations"],
        }),

    }),
});


export const {
    useGetConversationsQuery,
    usePostConversationMutation,
    useUpdateConversationMutation,
    useMarkConversationReadMutation,
} = conversationApi;