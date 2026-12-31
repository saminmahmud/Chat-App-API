
export default function MessageReactionPicker({
    currentReaction,
    onReact,
    isReacting,
}) {
    const MESSAGE_REACTIONS = {
        like: "👍",
        love: "❤️",
        laugh: "😂",
        wow: "😲",
        sad: "😢",
        angry: "😡",
    };
    
    return (
        <div className="flex items-center gap-1 bg-panel border border-white/10 rounded-full px-2 py-1.5 shadow-xl">

            {Object.entries(MESSAGE_REACTIONS).map(
                ([name, emoji]) => (
                    <button
                        key={name}
                        type="button"
                        title={name}
                        aria-label={`React with ${name}`}
                        aria-pressed={currentReaction === name}
                        disabled={isReacting}
                        onClick={() => onReact(name)}
                        className={`text-[25px] w-9 h-9 flex items-center justify-center rounded-full transition-transform hover:scale-125 disabled:opacity-50 ${
                            currentReaction === name
                                ? "bg-brand/30"
                                : "hover:bg-hover"
                        }`}
                    >
                        {emoji}
                    </button>
                )
            )}

        </div>
    );
}