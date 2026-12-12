import ConversationList from "./ConversationList";
import Header from "./Header";
import SearchBar from "./SearchBar";
import Stories from "./Stories";

export default function Sidebar({ onSelectChat, onCreateGroup, groups, onShowPeople, onShowNotifications }) {

	return (
		<aside className="w-[442px] max-md:w-full shrink-0 bg-panel border-r border-white/10 flex flex-col">
			<Header onCreateGroup={onCreateGroup} onShowPeople={onShowPeople} onShowNotifications={onShowNotifications} />

			<SearchBar />

			<Stories />

			<ConversationList onSelectChat={onSelectChat} groups={groups} />
		</aside>
	);
}
