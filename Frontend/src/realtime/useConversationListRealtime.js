import { useDispatch } from "react-redux";
import { baseApi } from "../redux/baseApi";
import useWebSocket from "../hooks/useWebSocket";
import { Event } from "./events";


export default function useConversationListRealtime(enabled = true, searchTerm = "") {
    const dispatch = useDispatch();

    // Update conversation list cache
    const updateConversations = (callback) => {
        dispatch(
            baseApi.util.updateQueryData(
                "getConversations",
                "",
                callback
            )
        );
    };

    // Synchronize with server
    const synchronize = () => {
        dispatch(
            baseApi.util.invalidateTags(["Conversations"])
        );
    };

    const handleMessage = ({ event, data }) => {
        if (
            searchTerm &&
            [
                Event.CONVERSATION_CREATED,
                Event.CONVERSATION_UPDATED,
                Event.CONVERSATION_DELETED,
            ].includes(event)
        ) {
            synchronize();
            return;
        }

        switch (event) {

            // Initial connection / reconnection
            case Event.CONNECTION_ESTABLISHED:
                synchronize();
                break;

            // Conversation created / updated
            case Event.CONVERSATION_CREATED:
            case Event.CONVERSATION_UPDATED:
                updateConversations((draft) => {
                    const conversation = data;

                    const index = draft.findIndex(
                        (item) => item.id === conversation.id
                    );

                    if (index !== -1) {
                        draft[index] = conversation;
                    } else {
                        draft.unshift(conversation);
                    }

                    draft.sort(
                        (a, b) =>
                            new Date(b.updated_at) -
                            new Date(a.updated_at)
                    );
                });
                break;

            // Conversation deleted
            case Event.CONVERSATION_DELETED:
                updateConversations((draft) => {
                    return draft.filter(
                        (item) => item.id !== data.conversation_id
                    );
                });
                break;

            case Event.ERROR:
                break;

            default:
                break;
        }
    };

    return useWebSocket(
        enabled ? "conversations/" : null,
        handleMessage
    );
}