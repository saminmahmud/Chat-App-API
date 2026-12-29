import ConversationList from "./ConversationList";
import Header from "./Header";
import SearchBar from "./SearchBar";
import Stories from "./Stories";

export default function Sidebar({
    conversations,
    isLoading,
    isError,
    searchTerm,
    onSearchChange,
    onSelectChat,
    onCreateGroup,
    onShowPeople,
    onShowNotifications,
    // onShowProfile
}) {
    return (
        <aside className="w-[442px] max-md:w-full shrink-0 bg-panel border-r border-white/10 flex flex-col">

            <Header
                onCreateGroup={onCreateGroup}
                onShowPeople={onShowPeople}
                onShowNotifications={onShowNotifications}
                // onShowProfile={onShowProfile}
            />

            <SearchBar
                searchTerm={searchTerm}
                onSearchChange={onSearchChange}
            />

            <Stories />

            <ConversationList
                conversations={conversations}
                isLoading={isLoading}
                isError={isError}
                onSelectChat={onSelectChat}
            />

        </aside>
    );
}