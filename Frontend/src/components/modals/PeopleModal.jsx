import { useState } from "react";

const people = [
		{
            id: 1,
            name: "Samin Mahmud",
            request : "Confirmed",
            grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
        },
        {
            id: 2,
            name: "Anika Tabassum",
            request : "Confirmed",
            grad: "bg-[radial-gradient(circle_at_50%_85%,#f5c26b,#6b3f1d_45%,#1a1108)]",
        },
        {
            id: 3,
            name: "Fahim Ahmed",
            request : "Friend Request",
            grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
        },
        {
            id: 4,
            name: "Rakib Hasan",
            request : "Friend Request",
            grad: "bg-gradient-to-br from-stone-300 via-red-700 to-stone-800",
        }
	];

export default function PeopleModal({ isOpen, onClose }) {
    const [search, setSearch] = useState("");
    // const [selected, setSelected] = useState([]);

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
					<button className="px-2 pb-1 text-[13px] font-semibold text-muted border-b-2 border-brand bg-inherit">
						Friend Requests
					</button>
					<button className="px-2 pb-1 text-[13px] font-semibold text-muted border-b-2 border-transparent bg-inherit hover:text-white hover:border-brand">
						People You May Know
					</button>
				</div>

                <div className="flex-1 overflow-y-auto scroll-thin px-2 pb-2 space-y-1 my-5">
                    {!people.length ? (
                        <p className="text-[15px] text-muted text-center mt-4">No people found</p>
                    ) : (
                        people.map((person) => (
                            <button
                                key={person.id}
                                type="button"
                                // aria-pressed={isSelected}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-left"
                            >
                                <span
                                    className={`w-10 h-10 rounded-full shrink-0 ${person.grad}`}
                                />
                                <span className="flex-1 text-[15px]">
                                    {person.name}
                                </span>

                                {person.request == "Confirmed"? (
                                    <button className="py-1 px-5 rounded-lg bg-brand text-[15px] disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110">
                                        Confirm
                                    </button>
                                ):(
                                    <button className="py-1 px-5 rounded-lg bg-brand text-[15px] disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110">
                                        Add friend
                                    </button>
                                )}
                                
                            </button>
                        ))
                    )}
                </div>
			</div>
		</div>
  )
}
