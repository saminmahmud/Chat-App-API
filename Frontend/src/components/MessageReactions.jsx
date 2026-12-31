import { useState } from "react";
import { X } from "lucide-react";


export default function MessageReactions({
    reactions = [],
    currentUserId,
}) {
    const [isOpen, setIsOpen] = useState(false);

    if (!reactions.length) return null;

    const reactionCounts = {};

    reactions.forEach((reaction) => {
        reactionCounts[reaction.emoji] =
            (reactionCounts[reaction.emoji] || 0) + 1;
    });

    const sortedReactions = Object.entries(reactionCounts)
        .sort((a, b) => b[1] - a[1]);

    const hasReacted = reactions.some(
        (reaction) => reaction.user.id === currentUserId
    );

    const MESSAGE_REACTIONS = {
        like: "👍",
        love: "❤️",
        laugh: "😂",
        wow: "😲",
        sad: "😢",
        angry: "😡",
    };

    return (
        <>
            {/* Reaction badge */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className={`flex items-center gap-1 rounded-full bg-panel border px-1.5 py-0.5 shadow-md ${
                    hasReacted
                        ? "border-brand"
                        : "border-white/10"
                }`}
            >
                {sortedReactions.slice(0, 3).map(
                    ([emoji]) => (
                        <span
                            key={emoji}
                            className="text-[14px] leading-none"
                        >
                            {MESSAGE_REACTIONS[emoji]}
                        </span>
                    )
                )}

                <span className="text-[11px] text-muted">
                    {reactions.length}
                </span>
            </button>

            {/* Reaction details modal */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                >
                    <div
                        onClick={(event) => event.stopPropagation()}
                        className="w-full max-w-[360px] rounded-2xl bg-panel border border-white/10 shadow-xl"
                    >
                        <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">

                            <h3 className="font-semibold text-white">
                                Reactions ({reactions.length})
                            </h3>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close reactions"
                                className="text-muted hover:text-white"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="max-h-[350px] overflow-y-auto p-2 scroll-thin">

                            {reactions.map((reaction) => {
                                const user = reaction.user;

                                const fullName =
                                    `${user.first_name || ""} ${user.last_name || ""}`.trim()
                                    || user.username;

                                return (
                                    <div
                                        key={reaction.id}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-hover"
                                    >
                                        <img
                                            src={user.profile_picture || "user.svg"}
                                            alt={fullName}
                                            className="w-8 h-8 rounded-full shrink-0 object-cover"
                                        />                        
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-white truncate">
                                                {fullName}

                                                {user.id === currentUserId && (
                                                    <span className="text-muted">
                                                        {" "}(You)
                                                    </span>
                                                )}
                                            </p>
                                        </div>

                                        <span className="text-2xl">
                                            {MESSAGE_REACTIONS[reaction.emoji]}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}