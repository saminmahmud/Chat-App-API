import {
    ArrowLeft,
    Phone,
    Video,
    Info,
} from "lucide-react";

export default function ChatHeader({
    onBack,
    chat,
    onInfo,
}) {
    return (
        <header className="flex items-center gap-3 px-4 h-[70px] border-b border-brand/40 shrink-0">

            {/* Mobile back button */}
            <button
                type="button"
                onClick={onBack}
                className="md:hidden text-brand mr-1"
                aria-label="Back to chats"
            >
                <ArrowLeft size={26} />
            </button>

            {/* Conversation avatar */}
            <div className="relative shrink-0">
				{chat.type === "private"? (
					<img
                        src={chat.image || "user.svg"}
                        alt={chat.name}
                        className="w-12 h-12 rounded-full object-cover"
                    />
				):(
					<img
                        src={chat.image || "group.svg"}
                        alt={chat.name}
                        className="w-12 h-12 rounded-full object-cover"
                    />
				)}
            </div>

            {/* Conversation info */}
            <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-[17px] leading-5 truncate">
                    {chat.name || "Conversation"}
                </h2>

                <p className="text-[13px] text-muted">
                    {chat.type === "group"
                        ? "Group conversation"
                        : null}
                </p>
            </div>

            {/* Header actions */}
            <div className="flex items-center gap-5 text-brand pr-1">

                <button
                    type="button"
                    aria-label="Voice call"
                    disabled
                    title="Voice call coming soon"
                >
                    <Phone size={24} />
                </button>

                <button
                    type="button"
                    aria-label="Video call"
                    disabled
                    title="Video call coming soon"
                >
                    <Video size={25} />
                </button>

                <button
                    type="button"
                    aria-label="Conversation info"
                    onClick={onInfo}
                    disabled={!onInfo}
                >
                    <Info size={24} />
                </button>
            </div>
        </header>
    );
}

// export default function ChatHeader({ onBack, chat }) {
// 	return (
// 		<header className="flex items-center gap-3 px-4 h-[70px] border-b border-brand/40 shrink-0">
// 			{/* Back button: Mobile only */}
//             <button
//                 onClick={onBack}
//                 className="md:hidden text-brand text-2xl mr-1"
//                 aria-label="Back to chats"
//             >
//                 ←
//             </button>
            
//             <div className="relative">
// 				<div className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900"></div>
// 				<span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-online border-2 border-app"></span>
// 			</div>
// 			<div className="flex-1">
// 				<h2 className="font-semibold text-[17px] leading-5">
// 					{chat?.name || "Samin Mahmud"}
// 				</h2>
// 				<p className="text-[13px] text-muted">Active now</p>
// 			</div>
// 			<div className="flex items-center gap-5 text-brand pr-1">
// 				<button aria-label="Voice call">
// 					<svg
// 						className="w-6 h-6"
// 						fill="none"
// 						stroke="currentColor"
// 						strokeWidth="1.8"
// 						viewBox="0 0 24 24"
// 					>
// 						<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
// 					</svg>
// 				</button>
// 				<button aria-label="Video call">
// 					<svg
// 						className="w-6 h-6"
// 						fill="none"
// 						stroke="currentColor"
// 						strokeWidth="1.8"
// 						viewBox="0 0 24 24"
// 					>
// 						<rect x="2" y="6" width="14" height="12" rx="2.5" />
// 						<path d="M16 10.5l5.5-3v9l-5.5-3" />
// 					</svg>
// 				</button>
// 				<button aria-label="Info">
// 					<svg
// 						className="w-6 h-6"
// 						fill="none"
// 						stroke="currentColor"
// 						strokeWidth="1.8"
// 						viewBox="0 0 24 24"
// 					>
// 						<circle cx="12" cy="12" r="9.5" />
// 						<path d="M12 11v6M12 7.5v.01" strokeLinecap="round" />
// 					</svg>
// 				</button>
// 			</div>
// 		</header>
// 	);
// }
