import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import Loading from "./common/Loading";
import {
    useGetMessagesQuery,
    usePostMessageMutation,
    useUpdateMessageMutation,
    useDeleteMessageMutation,
    useReactToMessageMutation,
} from "../redux/features/messageFeatures";
import {
    useMarkConversationReadMutation,
} from "../redux/features/conversationFeatures";

const isSameMinute = (first, second) => {
    return (
        Math.floor(new Date(first).getTime() / 60000) ===
        Math.floor(new Date(second).getTime() / 60000)
    );
};

export default function MessageList({ chat, currentUserId }) {
    const [replyTo, setReplyTo] = useState(null);
    const [isAtBottom, setIsAtBottom] = useState(true);

    const scrollRef = useRef(null);
    const lastMarkedReadRef = useRef(null);

    const {
        data: currentData = [],
        isFetching,
        isError,
        refetch,
    } = useGetMessagesQuery(chat.id);

    const [reactToMessage] = useReactToMessageMutation();

    const [postMessage, { isLoading: isSending }] =
        usePostMessageMutation();

    const [updateMessage] = useUpdateMessageMutation();

    const [deleteMessage] = useDeleteMessageMutation();

    const [markConversationRead] =
        useMarkConversationReadMutation();

    const messages = useMemo(() => {
        const items = Array.isArray(currentData)
            ? currentData
            : currentData?.results || [];

        return [...items].sort((a, b) =>
            new Date(a.created_at) - new Date(b.created_at)
            || a.id - b.id
        );
    }, [currentData]);

    const latestMessageId =
        messages[messages.length - 1]?.id;

    // Auto scroll when near the bottom
    useEffect(() => {
        if (isAtBottom && scrollRef.current) {
            scrollRef.current.scrollTop =
                scrollRef.current.scrollHeight;
        }
    }, [latestMessageId, isAtBottom]);

    // Mark messages as read
    useEffect(() => {
        if (!latestMessageId || !isAtBottom) return;

        let pending = false;

        const markRead = async () => {
            if (
                document.visibilityState !== "visible" ||
                !document.hasFocus() ||
                pending ||
                lastMarkedReadRef.current === latestMessageId
            ) {
                return;
            }

            pending = true;

            try {
                await markConversationRead({
                    conversationId: chat.id,
                    messageId: latestMessageId,
                }).unwrap();

                lastMarkedReadRef.current = latestMessageId;
            } catch (error) {
                console.error("Failed to mark as read:", error);
            } finally {
                pending = false;
            }
        };

        markRead();

        document.addEventListener(
            "visibilitychange",
            markRead
        );

        window.addEventListener("focus", markRead);

        return () => {
            document.removeEventListener(
                "visibilitychange",
                markRead
            );

            window.removeEventListener("focus", markRead);
        };
    }, [
        chat.id,
        latestMessageId,
        isAtBottom,
        markConversationRead,
    ]);

    const handleScroll = () => {
        const element = scrollRef.current;

        if (!element) return;

        const distanceFromBottom =
            element.scrollHeight -
            element.scrollTop -
            element.clientHeight;

        setIsAtBottom(distanceFromBottom < 80);
    };

    // Send message
    const handleSend = async ({ content, type, files }) => {
        let data;

        if (files.length > 0) {
            data = new FormData();

            data.append("conversation", chat.id);
            data.append("type", type);
            data.append("content", content);

            if (replyTo) {
                data.append("reply_to", replyTo.id);
            }

            files.forEach((file) => {
                data.append("files", file);
            });

        } else {
            data = {
                conversation: chat.id,
                type,
                content,
                reply_to: replyTo?.id || null,
            };
        }

        try {
            await postMessage({
                conversationId: chat.id,
                data,
            }).unwrap();

            setReplyTo(null);
            setIsAtBottom(true);

        } catch (error) {
            toast.error(
                "Failed to send message."
            );

            throw error;
        }
    };

    // Edit message
    const handleEdit = async (messageId, content) => {
        try {
            await updateMessage({
                conversationId: chat.id,
                messageId,
                content,
            }).unwrap();

            toast.success("Message updated.");

        } catch (error) {
            toast.error(
                error?.data?.detail ||
                "Failed to edit message."
            );

            throw error;
        }
    };

    // Delete message
    const handleDelete = async (messageId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this message?"
        );

        if (!confirmed) return;

        try {
            await deleteMessage({
                conversationId: chat.id,
                messageId,
            }).unwrap();

            if (replyTo?.id === messageId) {
                setReplyTo(null);
            }

            toast.success("Message deleted.");

        } catch (error) {
            toast.error(
                "Failed to delete message."
            );
            throw error;
        }
    };

    // Reaction handler
    const handleReact = async (messageId, emoji) => {
        try {
            await reactToMessage({
                conversationId: chat.id,
                messageId,
                emoji,
            }).unwrap();

        } catch (error) {
            toast.error("Failed to update reaction.");
            throw error;
        }
    };

    return (
        <>
            {/* Scrollable message area */}
            <section
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex-1 min-h-0 overflow-y-auto px-4 py-4 scroll-thin"
            >
                <div className="min-h-full flex flex-col justify-end gap-3">

                    {isFetching && !currentData ? (
                        <div className="flex-1 flex items-center justify-center">
                            <Loading />
                        </div>

                    ) : isError && !currentData ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3">
                            <p className="text-red-400 text-sm">
                                Failed to load messages.
                            </p>

                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="bg-hover rounded-lg px-4 py-2 text-sm"
                            >
                                Try again
                            </button>
                        </div>

                    ) : messages.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted">

                            {chat.type === "private"? (
                                <img
                                    src={chat.image || "user.svg"}
                                    alt={chat.name}
                                    className="w-20 h-20 rounded-full object-cover"
                                />
                            ):(
                                <img
                                    src={chat.image || "group.svg"}
                                    alt={chat.name}
                                    className="w-20 h-20 rounded-full object-cover"
                                />
                            )}

                            <h3 className="text-xl font-semibold text-white">
                                {chat.name}
                            </h3>

                            <p className="text-sm">
                                Start your conversation.
                            </p>
                        </div>

                    ) : (
                        messages.map((message, index) => {
                            const nextMessage = messages[index + 1];
                            const showTime =
                                !nextMessage ||
                                message.sender?.id !== nextMessage.sender?.id ||
                                !isSameMinute(
                                    message.created_at,
                                    nextMessage.created_at
                                );
                            return(
                                <MessageBubble
                                    key={message.id}
                                    message={message}
                                    isOwn={
                                        message.sender?.id === currentUserId
                                    }
                                    isGroup={chat.type === "group"}
                                    currentUserId={currentUserId}
                                    showTime={showTime}
                                    onReply={setReplyTo}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    onReact={handleReact}
                                />
                        )}
                        )
                    )}
                </div>
            </section>

            {/* Message composer */}
            <MessageInput
                replyTo={replyTo}
                onCancelReply={() => setReplyTo(null)}
                onSend={handleSend}
                isSending={isSending}
            />
        </>
    );
}