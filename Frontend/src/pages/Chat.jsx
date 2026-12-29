import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import IncomingMessage from "../components/IncomingMessage";
import OutgoingMessage from "../components/OutgoingMessage";
import MessageInput from "../components/MessageInput";
import CreateGroupModal from "../components/modals/CreateGroupModal";
import PeopleModal from "../components/modals/PeopleModal";
import NotificationModal from "../components/modals/NotificationModal";
import { useGetConversationsQuery } from "../redux/features/conversationFeatures";
// import ProfileModal from "../components/modals/ProfileModal";


export default function Chat() {

    const [selectedChatId, setSelectedChatId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [peopleModalOpen, setPeopleModalOpen] = useState(false);
    const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
    // const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // Fetch conversations
    const {
        data: conversations = [],
        isLoading,
        isError
    } = useGetConversationsQuery(searchTerm);

    // Find selected conversation
    const selectedChat = conversations.find(
        (chat) => chat.id === selectedChatId
    );

    const handleSelectChat = (chat) => {
        setSelectedChatId(chat.id);
    };

    const handleCreateGroup = (group) => {
        setSelectedChatId(group.id);
        setIsGroupModalOpen(false);
    };

    const handleBack = () => {
        setSelectedChatId(null);
    };

    return (
        <div className="flex bg-app text-white font-sans h-screen overflow-hidden">

            <div
                className={`w-full md:w-[442px] md:shrink-0 ${
                    selectedChat ? "hidden md:flex" : "flex"
                }`}
            >
                <Sidebar
                    conversations={conversations}
                    isLoading={isLoading}
                    isError={isError}
                    searchTerm={searchTerm}
                    onSearchChange={(e) => setSearchTerm(e.target.value)}
                    onSelectChat={handleSelectChat}
                    onCreateGroup={() => setIsGroupModalOpen(true)}
                    onShowPeople={() => setPeopleModalOpen(true)}
                    onShowNotifications={() => setIsNotificationModalOpen(true)}
                    // onShowProfile={() => setIsProfileModalOpen(true)}
                />
            </div>

            <main
                className={`flex-1 flex-col min-w-0 ${
                    selectedChat ? "flex" : "hidden md:flex"
                }`}
            >
                {selectedChat ? (
                    <>
                        <ChatHeader
                            onBack={handleBack}
                            chat={selectedChat}
                        />

                        <section className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col justify-end gap-2">
                            <IncomingMessage />
                            <OutgoingMessage />
                        </section>

                        <MessageInput />
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-400">
                        Select a conversation to start chatting
                    </div>
                )}
            </main>

            <CreateGroupModal
                isOpen={isGroupModalOpen}
                onClose={() => setIsGroupModalOpen(false)}
                onCreate={handleCreateGroup}
            />

            <PeopleModal
                isOpen={peopleModalOpen}
                onClose={() => setPeopleModalOpen(false)}
            />

            <NotificationModal
                isOpen={isNotificationModalOpen}
                onClose={() => setIsNotificationModalOpen(false)}
            />

            {/* <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            /> */}
        </div>
    );
}
