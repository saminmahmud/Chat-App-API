import { useRef, useState } from "react";
import {
    CirclePlus,
    Image as ImageIcon,
    Smile,
    Sticker,
    ThumbsUp,
    Send,
    X,
    FileText,
} from "lucide-react";
import MessageReply from "./MessageReply";


export default function MessageInput({
    replyTo,
    onCancelReply,
    onSend,
    isSending,
}) {
    const [content, setContent] = useState("");
    const [files, setFiles] = useState([]);
    const [showEmoji, setShowEmoji] = useState(false);

    const fileInputRef = useRef(null);
    const imageInputRef = useRef(null);
    const messageInputRef = useRef(null);

    const emojis = [
        "😀", "😂", "❤️", "😍", "👍",
        "😢", "😡", "🔥", "🎉", "😊",
        "🙏", "😎", "🥰", "🤔", "🤣",
    ];

    const canSend = !!content.trim() || files.length > 0;

    const handleFiles = (event) => {
        const selectedFiles = Array.from(
            event.target.files || []
        );

        setFiles((prev) => [...prev, ...selectedFiles]);

        event.target.value = "";
    };

    const removeFile = (index) => {
        setFiles((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    const getMessageType = () => {
        if (!files.length) return "text";

        if (
            files.every((file) =>
                file.type.startsWith("image/")
            )
        ) {
            return "image";
        }

        if (
            files.every((file) =>
                file.type.startsWith("video/")
            )
        ) {
            return "video";
        }

        return "file";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!canSend || isSending) return;

        try {
            await onSend({
                content: content.trim(),
                type: getMessageType(),
                files,
            });

            setContent("");
            setFiles([]);
            setShowEmoji(false);

            messageInputRef.current?.focus();
        } catch {
            // Keep message and files if sending fails
        }
    };

    const handleLike = async () => {
        if (isSending) return;

        try {
            await onSend({
                content: "👍",
                type: "text",
                files: [],
            });
        } catch {
            // Error handled by MessageList
        }
    };

    const handleEmoji = (emoji) => {
        setContent((prev) => prev + emoji);
        setShowEmoji(false);
        messageInputRef.current?.focus();
    };

    return (
        <div className="relative shrink-0">

            {/* Reply preview */}
            {replyTo && (
                <div className="px-4 pt-3">
                    <p className="text-xs text-muted mb-1">
                        Replying to
                    </p>

                    <MessageReply
                        message={replyTo}
                        onCancel={
                            isSending ? undefined : onCancelReply
                        }
                    />
                </div>
            )}

            {/* Selected files */}
            {files.length > 0 && (
                <div className="flex gap-2 overflow-x-auto px-4 pt-3 scroll-thin">
                    {files.map((file, index) => (
                        <div
                            key={`${file.name}-${index}`}
                            className="relative flex items-center gap-2 bg-hover rounded-lg p-3 min-w-[120px] max-w-[200px] shrink-0"
                        >
                            <FileText
                                size={24}
                                className="shrink-0 text-brand"
                            />

                            <div className="min-w-0">
                                <p className="text-xs truncate">
                                    {file.name}
                                </p>

                                <p className="text-[11px] text-muted">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => removeFile(index)}
                                disabled={isSending}
                                aria-label="Remove file"
                                className="shrink-0 text-muted hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Emoji picker */}
            {showEmoji && (
                <div className="absolute bottom-full right-4 mb-2 p-3 bg-panel rounded-xl border border-white/10 shadow-xl z-30">
                    <div className="grid grid-cols-5 gap-2">
                        {emojis.map((emoji) => (
                            <button
                                key={emoji}
                                type="button"
                                onClick={() => handleEmoji(emoji)}
                                className="text-2xl p-1 rounded hover:bg-hover"
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Hidden file inputs */}
            <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                disabled={isSending}
                onChange={handleFiles}
            />

            <input
                ref={imageInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                hidden
                disabled={isSending}
                onChange={handleFiles}
            />

            {/* Message composer */}
            <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 px-4 py-3 text-brand"
            >
                <button
                    type="button"
                    aria-label="Attach file"
                    disabled={isSending}
                    onClick={() =>
                        fileInputRef.current?.click()
                    }
                >
                    <CirclePlus size={27} />
                </button>

                <button
                    type="button"
                    aria-label="Photo or video"
                    disabled={isSending}
                    onClick={() =>
                        imageInputRef.current?.click()
                    }
                >
                    <ImageIcon size={27} />
                </button>

                <button
                    type="button"
                    aria-label="Stickers unavailable"
                    disabled
                    title="Stickers coming soon"
                    className="hidden sm:block opacity-50"
                >
                    <Sticker size={27} />
                </button>

                <div className="flex-1 min-w-0 flex items-center gap-2 bg-hover rounded-full px-4 h-11">
                    <input
                        ref={messageInputRef}
                        type="text"
                        autoComplete="off"
                        placeholder="Aa"
                        value={content}
                        disabled={isSending}
                        onChange={(event) =>
                            setContent(event.target.value)
                        }
                        className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-white placeholder:text-muted"
                    />

                    <button
                        type="button"
                        aria-label="Emoji"
                        disabled={isSending}
                        onClick={() =>
                            setShowEmoji((prev) => !prev)
                        }
                    >
                        <Smile size={24} />
                    </button>
                </div>

                {isSending ? (
                    <div className="w-7 h-7 rounded-full border-2 border-brand/30 border-t-brand animate-spin shrink-0" />
                ) : canSend ? (
                    <button
                        type="submit"
                        aria-label="Send"
                        className="shrink-0"
                    >
                        <Send size={28} />
                    </button>
                ) : (
                    <button
                        type="button"
                        aria-label="Send like"
                        onClick={handleLike}
                        className="shrink-0"
                    >
                        <ThumbsUp
                            size={28}
                            fill="currentColor"
                        />
                    </button>
                )}
            </form>
        </div>
    );
}