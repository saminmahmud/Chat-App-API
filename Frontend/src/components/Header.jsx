import { Link } from "react-router";
import SettingsDropdown from "./SettingsDropdown";

export default function Header({ onCreateGroup, onShowPeople, onShowNotifications, onShowProfile }) {
	return (
		<header className="flex items-center justify-between gap-3 px-3 pt-3 pb-3 border-b border-white/10">
			<Link to="/chat" className="w-9 h-9 rounded-full bg-brand grid place-items-center">
				<svg
					className="w-5 h-5"
					fill="currentColor"
					viewBox="0 0 24 24"
				>
					<path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.4 3.6 7.1V22l3.3-1.8c1 .3 2 .4 3.1.4 5.5 0 10-4.1 10-9.3S17.500 2 12 2z" />
				</svg>
			</Link>
			<div className="flex gap-1">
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
						strokeWidth="1.8"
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
						strokeWidth="2"
						viewBox="0 0 24 24"
					>
						<path d="M12 5v14M5 12h14" />
					</svg>
				</button>
				<button
					className="relative w-10 h-10 rounded-full bg-hover grid place-items-center hover:brightness-125"
					aria-label="Notifications"
					onClick={onShowNotifications}
				>
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						strokeLinejoin="round"
						viewBox="0 0 24 24"
					>
						<path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
						<path d="M10 21a2 2 0 004 0" />
					</svg>
					<span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full" />
				</button>
				{/* <button
					className="w-10 h-10 rounded-full bg-hover grid place-items-center hover:brightness-125"
					aria-label="Settings"
				>
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						viewBox="0 0 24 24"
					>
						<circle cx="12" cy="12" r="3" />
						<path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
					</svg>
				</button> */}
				<SettingsDropdown  />
			</div>
		</header>
	);
}
