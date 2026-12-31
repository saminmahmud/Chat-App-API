import { useState } from "react";
import {
    Reply,
    Pencil,
    Trash2,
    Ellipsis,
    X,
    Check,
    SmilePlus,
} from "lucide-react";

import MessageReply from "./MessageReply";
import MessageAttachments from "./MessageAttachments";
import MessageReactionPicker from "./MessageReactionPicker";
import MessageReactions from "./MessageReactions";
import toast from "react-hot-toast";

export default function MessageBubble({
    message,
    isOwn,
    isGroup,
    currentUserId,
    showTime,
    onReply,
    onEdit,
    onDelete,
    onReact,
}) {
    const [menuOpen, setMenuOpen] = useState(false);

    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [showReactions, setShowReactions] = useState(false);
    const [isReacting, setIsReacting] = useState(false);

    const sender = message.sender;
    const reactions = message.reactions || [];

    const currentReaction = reactions.find(
        (reaction) => reaction.user.id === currentUserId
    )?.emoji;

    const senderName =
        `${sender?.first_name || ""} ${sender?.last_name || ""}`.trim()
        || sender?.username
        || "Unknown user";

    const messageTime = new Date(
        message.created_at
    ).toLocaleString([], {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    // Start editing
    const startEditing = () => {
        setEditContent(message.content || "");
        setIsEditing(true);
        setMenuOpen(false);
        setShowReactions(false);
    };

    // Edit message
    const handleEdit = async () => {
        if (!editContent.trim() || isSaving) return;

        setIsSaving(true);

        try {
            await onEdit(message.id, editContent.trim());
            setIsEditing(false);

        } catch {
            toast.error("Failed to edit message.");

        } finally {
            setIsSaving(false);
        }
    };

    // Delete message
    const handleDelete = () => {
        setMenuOpen(false);
        onDelete(message.id);
    };

    // React to message
    const handleReaction = async (emoji) => {
        if (isReacting) return;

        setIsReacting(true);

        try {
            await onReact(message.id, emoji);
            setShowReactions(false);

        } catch {
            toast.error("Failed to create reaction.");

        } finally {
            setIsReacting(false);
        }
    };

    return (
        <div
            className={`group flex items-end gap-2 ${
                isOwn ? "justify-end" : "justify-start"
            }`}
        >
            {/* Incoming avatar */}
            {!isOwn && (
                <img
                    src={sender.profile_picture || "user.svg"}
                    alt={senderName}
                    className="w-8 h-8 rounded-full shrink-0 object-cover"
                />
            )}

            {/* Message wrapper */}
            <div
                className={`flex flex-col min-w-0 max-w-[75%] ${
                    isOwn ? "items-end" : "items-start"
                }`}
            >
                {/* Group sender name */}
                {isGroup && !isOwn && (
                    <span className="text-xs text-muted px-2 mb-1">
                        {senderName}
                    </span>
                )}

                {/* Message bubble */}
                <div
                    className={`relative rounded-[20px] px-3.5 py-2.5 text-[15px] leading-snug min-w-0 max-w-full ${
                        message.is_deleted
                            ? "border border-white/10 text-muted italic"
                            : isOwn
                                ? "bg-brand text-white"
                                : "bg-hover text-white"
                    }`}
                >
                    {message.is_deleted ? (
                        <span>This message was deleted.</span>
                    ) : (
                        <>
                            {/* Reply */}
                            {message.reply_to && (
                                <div className="mb-2">
                                    <MessageReply
                                        message={message.reply_to}
                                    />
                                </div>
                            )}

                            {/* Attachments */}
                            {!!message.attachments?.length && (
                                <MessageAttachments
                                    attachments={message.attachments}
                                    type={message.type}
                                />
                            )}

                            {/* Edit mode */}
                            {isEditing ? (
                                <div className="flex items-center gap-2">

                                    <input
                                        autoFocus
                                        value={editContent}
                                        disabled={isSaving}
                                        onChange={(event) =>
                                            setEditContent(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                handleEdit();
                                            }

                                            if (
                                                event.key === "Escape" &&
                                                !isSaving
                                            ) {
                                                setIsEditing(false);
                                            }
                                        }}
                                        className="bg-black/15 rounded-md px-2 py-1 outline-none w-full min-w-0"
                                    />

                                    <button
                                        type="button"
                                        onClick={handleEdit}
                                        disabled={isSaving}
                                        aria-label="Save message"
                                    >
                                        <Check size={17} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        disabled={isSaving}
                                        aria-label="Cancel edit"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>
                            ) : (
                                message.content && (
                                    <p className="whitespace-pre-wrap break-words">
                                        {message.content}
                                    </p>
                                )
                            )}
                        </>
                    )}
                </div>

                {/* Existing reactions */}
                {!message.is_deleted && reactions.length > 0 && (
                    <div className="-mt-1.5 mr-2 ml-2 z-10">
                        <MessageReactions
                            reactions={reactions}
                            currentUserId={currentUserId}
                        />
                    </div>
                )}

                {/* Message time */}
                {(showTime || (message.is_edited && !message.is_deleted)) && (
                    <div className="flex items-center gap-1 px-2 mt-1 text-[11px] text-muted">
                        {message.is_edited && !message.is_deleted && (
                            <span>Edited{showTime ? " ·" : ""}</span>
                        )}
                        {showTime && (
                            <span>{messageTime}</span>
                        )}
                    </div>
                )}
            </div>

            {/* Message actions */}
            {!message.is_deleted && !isEditing && (
                <div
                    className={`relative flex items-center gap-2 text-muted transition-opacity ${
                        isOwn ? "order-first" : ""
                    } ${
                        menuOpen || showReactions
                            ? "opacity-100"
                            : "opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100"
                    }`}
                >
                    {/* Reaction button */}
                    <button
                        type="button"
                        title="React"
                        aria-label="React to message"
                        aria-expanded={showReactions}
                        onClick={() => {
                            setShowReactions((prev) => !prev);
                            setMenuOpen(false);
                        }}
                        className={`hover:text-white ${
                            currentReaction ? "text-brand" : ""
                        }`}
                    >
                        <SmilePlus size={18} />
                    </button>

                    {/* Reaction picker */}
                    {showReactions && (
                        <div
                            className={`absolute bottom-full mb-2 z-30 ${
                                isOwn ? "left-0" : "right-0"
                            }`}
                        >
                            <MessageReactionPicker
                                currentReaction={currentReaction}
                                onReact={handleReaction}
                                isReacting={isReacting}
                            />
                        </div>
                    )}

                    {/* Reply button */}
                    <button
                        type="button"
                        title="Reply"
                        aria-label="Reply"
                        onClick={() => {
                            setShowReactions(false);
                            setMenuOpen(false);
                            onReply(message);
                        }}
                        className="hover:text-white"
                    >
                        <Reply size={17} />
                    </button>

                    {/* Own message options */}
                    {isOwn && (
                        <>
                            <button
                                type="button"
                                aria-label="Message options"
                                onClick={() => {
                                    setMenuOpen((prev) => !prev);
                                    setShowReactions(false);
                                }}
                                className="hover:text-white"
                            >
                                <Ellipsis size={19} />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 bottom-full mb-2 z-20 w-36 rounded-lg bg-panel border border-white/10 shadow-xl p-1">

                                    {message.content && (
                                        <button
                                            type="button"
                                            onClick={startEditing}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-hover text-sm text-white"
                                        >
                                            <Pencil size={15} />
                                            Edit
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-hover text-sm text-red-400"
                                    >
                                        <Trash2 size={15} />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

