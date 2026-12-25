import { useEffect, useState } from "react";
import Loading from "../common/Loading";
import { useFriendRequestsQuery, useYouMayKnowQuery } from "../../redux/features/friendRequestFeatures";
import FriendRequests from "../FriendRequests";
import PeopleYouMayKnow from "../PeopleYouMayKnow";

const people = [
	{
		id: 1,
		name: "Samin Mahmud",
		request: "Confirmed",
		grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
	},
	{
		id: 2,
		name: "Anika Tabassum",
		request: "Confirmed",
		grad: "bg-[radial-gradient(circle_at_50%_85%,#f5c26b,#6b3f1d_45%,#1a1108)]",
	},
	{
		id: 3,
		name: "Fahim Ahmed",
		request: "Friend Request",
		grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
	},
	{
		id: 4,
		name: "Rakib Hasan",
		request: "Friend Request",
		grad: "bg-gradient-to-br from-stone-300 via-red-700 to-stone-800",
	},
];

export default function PeopleModal({ isOpen, onClose }) {
	const [search, setSearch] = useState("");
	const [activeTab, setActiveTab] = useState("friend-requests");
	const { data: friendRequests, isLoading: isFriendRequestsLoading, refetch: refetchFriendRequests } = useFriendRequestsQuery(undefined, {skip: !isOpen || activeTab !== "friend-requests"});
	const { data: youMayKnow, isLoading: isYouMayKnowLoading, refetch: refetchYouMayKnow } = useYouMayKnowQuery(undefined, {skip: !isOpen || activeTab !== "people-you-may-know"});

	useEffect(() => {
		if (!isOpen) return;

		if(activeTab === "friend-requests") {
			refetchFriendRequests();
		}
		else if(activeTab === "people-you-may-know") {
			refetchYouMayKnow();
		}
	}, [isOpen, activeTab, refetchFriendRequests, refetchYouMayKnow]);

	const handleClose = () => {
		onClose();
	};

	if (!isOpen) return null;

	return (
		<div
			id="group-modal"
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
			role="dialog"
			aria-modal="true"
			aria-labelledby="group-modal-title"
			onClick={(event) => {
				if (event.target === event.currentTarget) handleClose();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") handleClose();
			}}
		>
			<div className="w-full max-w-[460px] max-h-[90vh] flex flex-col bg-panel rounded-xl shadow-2xl border border-white/10">
				{/*  Modal header */}
				<div className="relative flex items-center justify-center h-16 border-b border-white/10 shrink-0">
					<h2 id="group-modal-title" className="text-xl font-bold">
						People
					</h2>
					<button
						id="group-close"
						type="button"
						onClick={handleClose}
						className="absolute right-3 w-9 h-9 rounded-full bg-hover grid place-items-center hover:brightness-125"
						aria-label="Close"
					>
						<svg
							className="w-5 h-5"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							viewBox="0 0 24 24"
						>
							<path d="M6 6l12 12M18 6L6 18" />
						</svg>
					</button>
				</div>

				{/*  Search members */}
				<div className="px-4 pt-3 shrink-0">
					<label className="flex items-center gap-3 bg-hover rounded-full px-4 h-10 text-muted">
						<svg
							className="w-4 h-4"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							viewBox="0 0 24 24"
						>
							<circle cx="11" cy="11" r="7" />
							<path d="M20 20l-3.5-3.5" />
						</svg>
						<input
							id="member-search"
							type="text"
							placeholder="Search people"
							autocomplete="off"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							className="bg-transparent outline-none w-full text-[15px] placeholder:text-muted text-white"
						/>
					</label>
				</div>

				{/*  Friends list */}
				<div className="px-2 pt-2 pb-1 flex gap-1">
					<button onClick={() => setActiveTab("friend-requests")} className={`px-2 pb-1 text-[13px] font-semibold text-muted border-b-2 ${activeTab === "friend-requests" ? "border-brand transition-all duration-300" : "border-transparent"} bg-inherit hover:text-white`}>
						Friend Requests
					</button>
					<button onClick={() => setActiveTab("people-you-may-know")} className={`px-2 pb-1 text-[13px] font-semibold text-muted border-b-2 ${activeTab === "people-you-may-know" ? "border-brand transition-all duration-300" : "border-transparent"} bg-inherit hover:text-white`}>
						People You May Know
					</button>
				</div>

				<div className="flex-1 overflow-y-auto scroll-thin px-2 pb-2 space-y-1 my-5">
					{	
						(activeTab === "friend-requests" && isFriendRequestsLoading) ? (
							<div className="flex items-center justify-center h-full">
								<Loading />
							</div>
						):(activeTab === "friend-requests" && !isFriendRequestsLoading) ? (
							<FriendRequests friendRequests={friendRequests} />
						): null
					}

					{	
						(activeTab === "people-you-may-know" && isYouMayKnowLoading) ? (
							<div className="flex items-center justify-center h-full">
								<Loading />
							</div>
						):(activeTab === "people-you-may-know" && !isYouMayKnowLoading) ? (
							<PeopleYouMayKnow youMayKnow={youMayKnow} />
						) : null
					}
				</div>
			</div>
		</div>
	);
}
