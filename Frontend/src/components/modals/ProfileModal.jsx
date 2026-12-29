
import { useEffect } from "react";


const user = {
    id: 1,
    full_name: "Samin Mahmud",
    username: "saminmahmud",
    email: "samin@example.com",
    bio: "Hey there! I am using Talk.",
    profile_picture: null,
};


export default function ProfileModal({ isOpen, onClose }) {

    const handleClose = () => {
		onClose();
	};

    if (!isOpen) return null;

    return (
        <div
            id="profile-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-[460px] max-h-[90vh] flex flex-col bg-panel rounded-xl shadow-2xl border border-white/10">

                {/* Modal header */}
                <div className="relative flex items-center justify-center h-16 border-b border-white/10 shrink-0">

                    <h2
                        id="profile-modal-title"
                        className="text-xl font-bold"
                    >
                        My profile
                    </h2>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-3 w-9 h-9 rounded-full bg-hover grid place-items-center hover:brightness-125"
                        aria-label="Close"
                    >
                        <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </div>

                {/* Modal body */}
                <div className="flex-1 min-h-0 overflow-y-auto scroll-thin px-4 py-5">

                    {/* Profile picture */}
                    <div className="flex flex-col items-center pb-5">

                        <div className="relative">

                            <div className="w-28 h-28 rounded-full border-4 border-white/5 overflow-hidden bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900">
                                {user.profile_picture && (
                                    <img
                                        src={user.profile_picture}
                                        alt={user.full_name}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                            </div>

                            {/* Camera button */}
                            <button
                                type="button"
                                aria-label="Change profile picture"
                                className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-brand border-4 border-panel grid place-items-center hover:brightness-125"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M4 8a2 2 0 012-2h2l1-2h6l1 2h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
                                    <circle cx="12" cy="13" r="3.5" />
                                </svg>
                            </button>
                        </div>

                        {/* Profile name */}
                        <h3 className="text-xl font-bold mt-3">
                            {user.full_name}
                        </h3>

                        <p className="text-[13px] text-muted mt-0.5">
                            @{user.username}
                        </p>

                        <button
                            type="button"
                            className="mt-2 text-[13px] font-semibold text-brand hover:underline"
                        >
                            Change profile picture
                        </button>
                    </div>

                    <div className="border-t border-white/10 mb-5" />

                    {/* Personal information */}
                    <div className="space-y-4">

                        <p className="text-[13px] font-semibold text-muted">
                            Personal information
                        </p>

                        {/* Full name */}
                        <div className="space-y-1.5">

                            <label
                                htmlFor="profile-full-name"
                                className="text-[13px] font-semibold text-muted"
                            >
                                Full name
                            </label>

                            <div className="flex items-center gap-3 bg-hover rounded-lg px-3 h-11 focus-within:ring-2 focus-within:ring-brand">

                                <svg
                                    className="w-5 h-5 text-muted shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    viewBox="0 0 24 24"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21v-2a8 8 0 0116 0v2" />
                                </svg>

                                <input
                                    id="profile-full-name"
                                    type="text"
                                    defaultValue={user.full_name}
                                    placeholder="Full name"
                                    autoComplete="off"
                                    className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted"
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div className="space-y-1.5">

                            <label
                                htmlFor="profile-username"
                                className="text-[13px] font-semibold text-muted"
                            >
                                Username
                            </label>

                            <div className="flex items-center gap-3 bg-hover rounded-lg px-3 h-11 focus-within:ring-2 focus-within:ring-brand">

                                <svg
                                    className="w-5 h-5 text-muted shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    viewBox="0 0 24 24"
                                >
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8" />
                                </svg>

                                <input
                                    id="profile-username"
                                    type="text"
                                    defaultValue={user.username}
                                    placeholder="Username"
                                    autoComplete="off"
                                    className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted"
                                />
                            </div>
                        </div>

                        {/* Email address */}
                        <div className="space-y-1.5">

                            <label
                                htmlFor="profile-email"
                                className="text-[13px] font-semibold text-muted"
                            >
                                Email address
                            </label>

                            <div className="flex items-center gap-3 bg-hover rounded-lg px-3 h-11 focus-within:ring-2 focus-within:ring-brand">

                                <svg
                                    className="w-5 h-5 text-muted shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    viewBox="0 0 24 24"
                                >
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="M3 7l9 6 9-6" />
                                </svg>

                                <input
                                    id="profile-email"
                                    type="email"
                                    defaultValue={user.email}
                                    placeholder="Email address"
                                    autoComplete="off"
                                    className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted"
                                />
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="space-y-1.5">

                            <label
                                htmlFor="profile-bio"
                                className="text-[13px] font-semibold text-muted"
                            >
                                Bio
                            </label>

                            <div className="flex items-start gap-3 bg-hover rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-brand">

                                <svg
                                    className="w-5 h-5 text-muted shrink-0 mt-0.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M4 6h16M4 12h16M4 18h10" />
                                </svg>

                                <textarea
                                    id="profile-bio"
                                    defaultValue={user.bio}
                                    maxLength={150}
                                    rows={3}
                                    placeholder="Write something about yourself..."
                                    className="w-full bg-transparent outline-none resize-none text-[15px] placeholder:text-muted"
                                />
                            </div>

                            <p className="text-[12px] text-muted">
                                Write a short introduction about yourself.
                            </p>
                        </div>

                    </div>
                </div>

                {/* Modal footer */}
                <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-white/10 shrink-0">

                    <button
                        type="button"
                        onClick={handleClose}
                        className="h-10 px-5 rounded-lg bg-hover text-[15px] font-semibold hover:brightness-125"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="h-10 px-5 rounded-lg bg-brand text-[15px] font-semibold hover:brightness-110"
                    >
                        Save changes
                    </button>
                </div>

            </div>
        </div>
    );
}
