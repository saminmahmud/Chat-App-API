import ConversationImage from "./common/ConversationImage";
import Loading from "./common/Loading";

function getLastMessagePreview(message) {
    if (!message) {
        return "No messages yet";
    }

    if (message.is_deleted) {
        return "This message was deleted";
    }

    if (message.content) {
        return message.content;
    }

    switch (message.type) {
        case "image":
            return "Sent a photo";

        case "video":
            return "Sent a video";

        case "file":
            return "Sent a file";

        default:
            return "";
    }
}


export default function ConversationList({
    conversations = [],
    isLoading,
    isError,
    onSelectChat
}) {
    if (isLoading) {
        return <Loading />;
    }

    if (isError) {
        return (
            <p className="p-4 text-sm text-red-400 text-center">
                Failed to load conversations.
            </p>
        );
    }

    if (conversations.length === 0) {
        return (
            <p className="p-4 text-sm text-muted text-center">
                No conversations found.
            </p>
        );
    }

    return (
        <div
            id="chat-list"
            className="flex-1 overflow-y-auto scroll-thin px-2 pb-2 space-y-1"
        >
            {conversations.map((chat) => (
                <button
                    key={chat.id}
                    onClick={() => onSelectChat(chat)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-left"
                >
                    {/* Conversation Image */}
                    <div className="relative shrink-0">
                        {chat.image ? (
                            <img
                                src={chat.image}
                                alt={chat.name}
                                className="w-[60px] h-[60px] rounded-full object-cover"
                            />
                        ) : (
                            <ConversationImage type={chat.type} />
                        )}
                    </div>

                    {/* Conversation Details */}
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">
                            {chat.name}
                        </h3>

                        <p className={`text-sm truncate ${
                            chat.unread_count > 0
                                ? "text-white font-medium"
                                : "text-muted"
                        } ${chat.last_message?.is_deleted ? "italic" : ""}`}>
                            {getLastMessagePreview(chat.last_message)}
                        </p>
                    </div>

                    {/* Unread Message Count */}
                    {chat.unread_count > 0 && (
                        <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-green-500 text-white text-xs font-semibold flex items-center justify-center">
                            {chat.unread_count > 99
                                ? "99+"
                                : chat.unread_count}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}