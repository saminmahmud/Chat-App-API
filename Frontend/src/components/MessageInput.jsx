export default function MessageInput() {
	return (
		<div className="flex items-center gap-3 px-4 py-3 shrink-0 text-brand">
			<button aria-label="More">
				<svg
					className="w-7 h-7"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					viewBox="0 0 24 24"
				>
					<circle cx="12" cy="12" r="9.5" />
					<path d="M12 7.5v9M7.5 12h9" />
				</svg>
			</button>
			<button aria-label="Photo">
				<svg
					className="w-7 h-7"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					viewBox="0 0 24 24"
				>
					<rect x="3" y="3" width="18" height="18" rx="3" />
					<circle cx="9" cy="9" r="1.8" />
					<path d="M21 16l-5-5-8 9" />
				</svg>
			</button>
			<button aria-label="Sticker">
				<svg
					className="w-7 h-7"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					viewBox="0 0 24 24"
				>
					<path d="M21 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1121 12z" />
				</svg>
			</button>

			<form
				id="composer"
				className="flex-1 flex items-center bg-hover rounded-full px-4 h-11"
			>
				<input
					id="msg-input"
					type="text"
					autocomplete="off"
					placeholder="Aa"
					className="flex-1 bg-transparent outline-none text-[15px] text-white placeholder:text-muted"
				/>
				<button type="button" aria-label="Emoji">
					<svg
						className="w-6 h-6"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						viewBox="0 0 24 24"
					>
						<circle cx="12" cy="12" r="9" />
						<path
							d="M8.5 14.5a4.5 4.5 0 007 0M9 9.5v.01M15 9.5v.01"
							stroke-linecap="round"
						/>
					</svg>
				</button>
			</form>

			{/*  Like button  */}
			<button id="like-btn" aria-label="Like">
				<svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
					<path d="M2 10.5h4V21H2zM8 10.5l4-7.5c1.3 0 2.5 1 2.2 2.6L13.5 9H20a2 2 0 012 2.3l-1.3 8A2 2 0 0118.7 21H8z" />
				</svg>
			</button>
			<button id="send-btn" aria-label="Send" className="hidden">
				<svg
					className="w-8 h-8"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linejoin="round"
					viewBox="0 0 24 24"
				>
					<path d="M21.5 2.5L2.5 10l7.5 3 3 7.5zM10 13l11.5-10.5" />
				</svg>
			</button>
		</div>
	);
}
