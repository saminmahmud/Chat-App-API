import { useDispatch } from "react-redux";
import { baseApi } from "../redux/baseApi";
import useWebSocket from "../hooks/useWebSocket";
import { Event } from "./events";


export default function useChatRealtime(
    conversationId,
    enabled = true
) {
    const dispatch = useDispatch();

    // Update message list cache
    const updateMessages = (callback) => {
        dispatch(
            baseApi.util.updateQueryData(
                "getMessages",
                conversationId,
                callback
            )
        );
    };

    // Synchronize with server
    const synchronize = () => {
        dispatch(
            baseApi.util.invalidateTags([
                {
                    type: "Messages",
                    id: conversationId,
                },
            ])
        );
    };

    const handleMessage = ({ event, data }) => {
        switch (event) {

            // Initial connection / reconnection
            case Event.CONNECTION_ESTABLISHED:
                synchronize();
                break;

            // Message created
            case Event.MESSAGE_CREATED:
                updateMessages((draft) => {
                    const message = data;

                    const index = draft.findIndex(
                        (item) => item.id === message.id
                    );

                    if (index !== -1) {
                        draft[index] = message;
                    } else {
                        draft.unshift(message);
                    }
                });
                break;

            // Message updated / deleted
            case Event.MESSAGE_UPDATED:
            case Event.MESSAGE_DELETED:
                updateMessages((draft) => {
                    const message = data;

                    const index = draft.findIndex(
                        (item) => item.id === message.id
                    );

                    if (index !== -1) {
                        draft[index] = message;
                    }

                    // Update reply previews
                    draft.forEach((item) => {
                        if (item.reply_to?.id === message.id) {
                            item.reply_to = {
                                id: message.id,
                                sender: message.sender,
                                type: message.type,
                                content: message.content,
                                attachments:
                                    message.attachments.slice(0, 1),
                                is_deleted: message.is_deleted,
                            };
                        }
                    });
                });
                break;

            case Event.ERROR:
                break;

            default:
                break;
        }
    };

    return useWebSocket(
        enabled && conversationId
            ? `chat/${conversationId}/`
            : null,
        handleMessage
    );
}