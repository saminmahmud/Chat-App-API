import { X } from "lucide-react";

export default function MessageReply({ message, onCancel }) {
    if (!message) return null;

    const senderName =
        `${message.sender?.first_name || ""} ${message.sender?.last_name || ""}`.trim()
        || message.sender?.username
        || "Unknown user";

    const getContent = () => {
        if (message.is_deleted) {
            return "This message was deleted.";
        }

        if (message.content) return message.content;

        switch (message.type) {
            case "image":
                return "📷 Photo";
            case "video":
                return "🎥 Video";
            case "file":
                return "📎 Attachment";
            default:
                return "Message";
        }
    };

    const thumbnail = !message.is_deleted
        ? message.attachments?.[0]?.thumbnail
        : null;

    return (
        <div className="flex items-center gap-3 rounded-lg bg-black/15 border-l-[3px] border-current px-3 py-2">

            <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">
                    {senderName}
                </p>

                <p className="text-[13px] opacity-75 truncate">
                    {getContent()}
                </p>
            </div>

            {thumbnail && (
                <img
                    src={thumbnail}
                    alt="Attachment preview"
                    className="w-10 h-10 rounded-md object-cover"
                />
            )}

            {onCancel && (
                <button
                    type="button"
                    onClick={onCancel}
                    aria-label="Cancel reply"
                    className="shrink-0 opacity-70 hover:opacity-100"
                >
                    <X size={18} />
                </button>
            )}
        </div>
    );
}