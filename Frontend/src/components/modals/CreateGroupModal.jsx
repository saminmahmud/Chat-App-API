import { useState } from "react";

const friends = [
	{
		id: 1,
		name: "Samin Mahmud",
		grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
	},
	{
		id: 2,
		name: "Anika Tabassum",
		grad: "bg-[radial-gradient(circle_at_50%_85%,#f5c26b,#6b3f1d_45%,#1a1108)]",
	},
	{
		id: 3,
		name: "Fahim Ahmed",
		grad: "bg-[radial-gradient(circle,#f7d9a0,#a8642b_55%,#3b2411)]",
	},
	{
		id: 4,
		name: "Rakib Hasan",
		grad: "bg-gradient-to-br from-stone-300 via-red-700 to-stone-800",
	},
	{
		id: 5,
		name: "Sumaiya Akter",
		grad: "bg-gradient-to-br from-emerald-300 via-teal-600 to-sky-800",
	},
];

export default function CreateGroupModal({ isOpen, onClose, onCreate }) {
	const [groupName, setGroupName] = useState("");
	const [search, setSearch] = useState("");
	const [selected, setSelected] = useState([]);

	const filteredFriends = friends.filter((friend) =>
		friend.name.toLowerCase().includes(search.toLowerCase()),
	);

	const toggleMember = (id) => {
		setSelected((prev) =>
			prev.includes(id)
				? prev.filter((item) => item !== id)
				: [...prev, id],
		);
	};

	const removeMember = (id) => {
		setSelected((prev) => prev.filter((item) => item !== id));
	};

	const handleClose = () => {
		setGroupName("");
		setSearch("");
		setSelected([]);
		onClose();
	};

	const handleCreate = () => {
		if (!groupName.trim() || selected.length < 2) return;

		const members = friends.filter((friend) =>
			selected.includes(friend.id),
		);

		onCreate({
			id: Date.now(),
			name: groupName.trim(),
			members,
			lastMessage: "You created this group",
			type: "group",
		});

		handleClose();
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
						Create group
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

				{/*  Group name */}
				<div className="px-4 pt-4 shrink-0">
					<div className="flex items-center gap-3">
						<div
							className="w-12 h-12 rounded-full bg-hover grid place-items-center text-muted shrink-0"
							title="Group photo (optional)"
						>
							<svg
								className="w-6 h-6"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								viewBox="0 0 24 24"
							>
								<path d="M4 8a2 2 0 012-2h1.5l1-1.5h7l1 1.5H18a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
								<circle cx="12" cy="12.5" r="3.2" />
							</svg>
						</div>
						<input
							id="group-name"
							type="text"
							maxlength="40"
							placeholder="Group name"
							autocomplete="off"
							value={groupName}
							onChange={(event) =>
								setGroupName(event.target.value)
							}
							className="flex-1 h-11 bg-hover rounded-lg px-3 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-brand"
						/>
					</div>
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

				{/*  Selected chips */}
				<div
					id="member-chips"
					className="px-4 pt-3 flex flex-wrap gap-2 shrink-0 empty:hidden"
				>
					{friends
						.filter((friend) => selected.includes(friend.id))
						.map((friend) => (
							<button
								key={friend.id}
								type="button"
								onClick={() => removeMember(friend.id)}
								className="flex items-center gap-2 rounded-full bg-hover px-3 py-1 text-sm hover:brightness-125"
								aria-label={`Remove ${friend.name}`}
							>
								<span>{friend.name}</span>
								<span aria-hidden="true">&times;</span>
							</button>
						))}
				</div>

				{/*  Friends list */}
				<div className="px-2 pt-2 pb-1 flex-1 overflow-y-auto scroll-thin min-h-[160px]">
					<p className="px-2 pb-1 text-[13px] font-semibold text-muted">
						Suggested
					</p>
					<div id="member-list">
						{filteredFriends.map((friend) => {
							const isSelected = selected.includes(friend.id);

							return (
								<button
									key={friend.id}
									type="button"
									onClick={() => toggleMember(friend.id)}
									aria-pressed={isSelected}
									className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-left"
								>
									<span
										className={`w-10 h-10 rounded-full shrink-0 ${friend.grad}`}
									/>
									<span className="flex-1 text-[15px]">
										{friend.name}
									</span>
									<span
										className={`w-5 h-5 rounded-full border grid place-items-center ${isSelected ? "border-brand bg-brand text-white" : "border-white/30"}`}
										aria-hidden="true"
									>
										{isSelected && (
											<span className="text-xs">✓</span>
										)}
									</span>
								</button>
							);
						})}
					</div>
					{filteredFriends.length === 0 && (
						<p
							id="member-empty"
							className="px-2 py-6 text-center text-[15px] text-muted"
						>
							No one matches your search.
						</p>
					)}
				</div>

				{/*  Footer */}
				<div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-white/10 shrink-0">
					<p
						id="member-hint"
						className="text-[13px] text-muted"
						aria-live="polite"
					>
						{selected.length < 2
							? "Add at least 2 people"
							: `${selected.length} people selected`}
					</p>
					<div className="flex gap-2">
						<button
							id="group-cancel"
							type="button"
							onClick={handleClose}
							className="h-10 px-4 rounded-lg bg-hover text-[15px] font-semibold hover:brightness-125"
						>
							Cancel
						</button>
						<button
							id="group-create"
							type="button"
							onClick={handleCreate}
							disabled={!groupName.trim() || selected.length < 2}
							className="h-10 px-5 rounded-lg bg-brand text-[15px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110"
						>
							Create group
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
