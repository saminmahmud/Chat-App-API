import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import IncomingMessage from "../components/IncomingMessage";
import OutgoingMessage from "../components/OutgoingMessage";
import MessageInput from "../components/MessageInput";
import CreateGroupModal from "../components/modals/CreateGroupModal";
import PeopleModal from "../components/modals/PeopleModal";
import NotificationModal from "../components/modals/NotificationModal";

export default function Chat() {
	const [selectedChat, setSelectedChat] = useState(null);
	const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
	const [peopleModalOpen, setPeopleModalOpen] = useState(false);
	const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
	const [groups, setGroups] = useState([]);

	const handleCreateGroup = (group) => {
		setGroups((previousGroups) => [...previousGroups, group]);
		setSelectedChat(group);
		setIsGroupModalOpen(false);
	};

	const handleSelectChat = (chat) => {
		setSelectedChat(chat);
	};

	const handleBack = () => {
		setSelectedChat(null);
	};
	return (
		<div className="flex bg-app text-white font-sans h-screen overflow-hidden">
			<div
				className={`w-full md:w-[442px] md:shrink-0 ${selectedChat ? "hidden md:flex" : "flex"}`}
			>
				<Sidebar
					onSelectChat={handleSelectChat}
					onCreateGroup={() => setIsGroupModalOpen(true)}
					onShowPeople={() => setPeopleModalOpen(true)}
					onShowNotifications={() => setIsNotificationModalOpen(true)}
					groups={groups}
				/>
			</div>

			<main
				className={`flex-1 flex-col min-w-0 ${selectedChat ? "flex" : "hidden md:flex"}`}
			>
				<ChatHeader onBack={handleBack} chat={selectedChat} />

				<section className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col justify-end gap-2">
					<IncomingMessage />
					<OutgoingMessage />
				</section>

				<MessageInput />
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
		</div>
	);
}
