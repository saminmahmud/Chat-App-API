

export default function Header({ onCreateGroup, onShowPeople }) {
	return (
		<header className="flex items-center gap-3 px-3 pt-4 pb-3 border-b border-white/10">
			<div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-green-700 shrink-0"></div>
			<div className="flex-1 min-w-0">
				<h1 className="text-[28px] font-bold leading-8">Chats</h1>
				<p className="text-[11px] font-semibold uppercase tracking-wide text-brand">
					Logged in as samin123
				</p>
			</div>
			{/*  icon buttons */}
			<button
				className="w-10 h-10 rounded-full bg-hover grid place-items-center hover:brightness-125"
				aria-label="People"
				onClick={onShowPeople}
			>
				<svg
					className="w-5 h-5"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					viewBox="0 0 24 24"
				>
					<circle cx="9" cy="8" r="3.5" />
					<path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
					<path d="M16 4.7a3.5 3.5 0 010 6.6M18 14.4c2 .7 3.5 2.6 3.5 5.6" />
				</svg>
			</button>
			<button
				className="w-10 h-10 rounded-full bg-hover grid place-items-center hover:brightness-125"
				aria-label="New chat"
                onClick={onCreateGroup}
			>
				<svg
					className="w-5 h-5"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					viewBox="0 0 24 24"
				>
					<path d="M12 5v14M5 12h14" />
				</svg>
			</button>
			<button
				className="w-10 h-10 rounded-full bg-hover grid place-items-center hover:brightness-125"
				aria-label="Settings"
			>
				<svg
					className="w-5 h-5"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					viewBox="0 0 24 24"
				>
					<circle cx="12" cy="12" r="3" />
					<path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
				</svg>
			</button>
		</header>
	);
}
