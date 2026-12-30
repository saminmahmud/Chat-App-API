import { Link } from "react-router";
import SettingsDropdown from "./SettingsDropdown";
import { useGetUnreadNotificationsQuery } from "../redux/features/notificationFeatures";

export default function Header({ onCreateGroup, onShowPeople, onShowNotifications }) {
	const {data:unreadCount = { unread_count: 0 }} = useGetUnreadNotificationsQuery();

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
					{unreadCount.unread_count > 0 && (
						<span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full" />
					)}
				</button>
				<SettingsDropdown  />
			</div>
		</header>
	);
}
