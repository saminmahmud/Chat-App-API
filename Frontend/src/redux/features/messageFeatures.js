import { baseApi } from "../baseApi";

export const messageApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getMessages: builder.query({
            query: (conversationId) => ({
                url: "messages/",
                params: {
                    conversation: conversationId,
                },
            }),

            providesTags: (result, error, conversationId) => [
                {
                    type: "Messages",
                    id: conversationId,
                },
            ],
        }),

        postMessage: builder.mutation({
            query: ({ conversationId, data }) => ({
                url: "messages/",
                method: "POST",
                body: data,
            }),

            invalidatesTags: (result, error, { conversationId }) =>
                error ? [] : [
                    { type: "Messages", id: conversationId },
                    "Conversations",
                ],
        }),

        updateMessage: builder.mutation({
            query: ({ messageId, content }) => ({
                url: `messages/${messageId}/`,
                method: "PATCH",
                body: { content },
            }),

            invalidatesTags: (result, error, { conversationId }) =>
                error ? [] : [
                    { type: "Messages", id: conversationId },
                    "Conversations",
                ],
        }),

        deleteMessage: builder.mutation({
            query: ({ messageId }) => ({
                url: `messages/${messageId}/`,
                method: "DELETE",
            }),

            invalidatesTags: (result, error, { conversationId }) =>
                error ? [] : [
                    { type: "Messages", id: conversationId },
                    "Conversations",
                ],
        }),

        reactToMessage: builder.mutation({
            query: ({ messageId, emoji }) => ({
                url: "reactions/",
                method: "POST",
                body: {
                    message: messageId,
                    emoji,
                },
            }),

            invalidatesTags: (result, error, { conversationId }) =>
                error ? [] : [
                    {
                        type: "Messages",
                        id: conversationId,
                    },
                ],
        }),

    }),
});

export const {
    useGetMessagesQuery,
    usePostMessageMutation,
    useUpdateMessageMutation,
    useDeleteMessageMutation,
    useReactToMessageMutation
} = messageApi;