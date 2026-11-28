const conversations = [
		{
			id: 1,
			name: "Samin Mahmud",
			lastMessage: "You: আসসালামু আলাইকুম!",
            isActive: true
		},
		{
			id: 2,
			name: "Anika Tabassum",
			lastMessage: "Sent a photo",
            isActive: false
		},
		{
			id: 3,
			name: "Fahim Ahmed",
			lastMessage: "See you later!",
            isActive: true
		},
	];

export default function ConversationList({ onSelectChat, groups = [] }) {
	const allConversations = [...conversations, ...groups];

	return (
		<div
			id="chat-list"
			className="flex-1 overflow-y-auto scroll-thin px-2 pb-2 space-y-1"
		>
			{allConversations.map((chat) => (
                <button
                key={chat.id}
                onClick={() => onSelectChat(chat)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-left">
                <div className="relative shrink-0">
                    <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-zinc-300 to-zinc-900 shrink-0" />
                    {chat.isActive && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-online border-2 border-panel" />
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">
                    {chat.name}
                    </h3>

                    <p className="text-sm text-muted truncate">
                    {chat.lastMessage}
                    </p>
                </div>
                </button>
            ))}
		</div>
	);
}
