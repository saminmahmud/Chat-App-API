
import { useEffect, useRef, useState } from "react";
import ProfileModal from "./modals/ProfileModal";
import { useGetMeQuery, useLogoutMutation } from "../redux/features/authFeatures";
import { toast } from 'react-hot-toast';


export default function SettingsDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const { data: user, isLoading: userLoading, isError: userError, isFetching: userFetching, } = useGetMeQuery(undefined, { skip: !isOpen });
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    const [logout, {isLoading:logoutLoading}] = useLogoutMutation();

    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (event) => {
            if (!dropdownRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const handleShowProfile = () => {
        setIsOpen(false);
        setIsProfileModalOpen(true);
    };

    const handleLogout = async () => {
        try {
            await logout().unwrap();
            toast.success("Logged out successfully");
        } catch (error) {
            toast.error("Failed to log out");
        }
    };

    return (
        <>
            <div className="relative" ref={dropdownRef}>

                {/* Settings button */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Settings"
                    aria-expanded={isOpen}
                    className={`w-10 h-10 rounded-full grid place-items-center transition-colors ${
                        isOpen
                            ? "bg-brand/15 text-brand"
                            : "bg-hover hover:brightness-125"
                    }`}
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
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.08A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.5-1H3a2 2 0 010-4h.08A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.5V3a2 2 0 014 0v.08A1.65 1.65 0 0015 4.6a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.08a1.65 1.65 0 00-1.52 1z" />
                    </svg>
                </button>

                {/* Settings dropdown */}
                {isOpen && (
                    <div className="absolute right-0 top-full mt-2 z-40 w-[280px] max-w-[calc(100vw-32px)] bg-panel rounded-xl shadow-2xl border border-white/10 p-2">

                        {/* Profile preview */}
                        <button
                            type="button"
                            onClick={handleShowProfile}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                        >
                            <img
                                src={user?.profile_picture || "/user.svg"}
                                alt="Profile"
                                className="w-12 h-12 rounded-full object-cover shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                                <p className="text-[15px] font-semibold truncate">
                                    {user?.first_name} {user?.last_name}
                                </p>

                                <p className="text-[12px] text-muted">
                                    View your profile
                                </p>
                            </div>

                            <svg
                                className="w-4 h-4 text-muted"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>

                        <div className="my-2 border-t border-white/10" />

                        {/* Dropdown items */}
                        <div className="space-y-0.5">

                            {/* My profile */}
                            <button
                                type="button"
                                onClick={handleShowProfile}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                            >
                                <span className="w-9 h-9 rounded-full bg-hover grid place-items-center shrink-0">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 21v-2a8 8 0 0116 0v2" />
                                    </svg>
                                </span>

                                <span className="text-[14px] font-medium">
                                    My profile
                                </span>
                            </button>

                            {/* Account settings */}
                            <button
                                type="button"
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                            >
                                <span className="w-9 h-9 rounded-full bg-hover grid place-items-center shrink-0">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M4 7h16M4 12h16M4 17h16" />
                                        <circle cx="8" cy="7" r="2" fill="currentColor" />
                                        <circle cx="16" cy="12" r="2" fill="currentColor" />
                                        <circle cx="10" cy="17" r="2" fill="currentColor" />
                                    </svg>
                                </span>

                                <span className="text-[14px] font-medium">
                                    Account settings
                                </span>
                            </button>

                            {/* Privacy & security */}
                            <button
                                type="button"
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                            >
                                <span className="w-9 h-9 rounded-full bg-hover grid place-items-center shrink-0">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                                        <path d="M9 12l2 2 4-4" />
                                    </svg>
                                </span>

                                <span className="text-[14px] font-medium">
                                    Privacy & security
                                </span>
                            </button>

                            {/* Appearance */}
                            <button
                                type="button"
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                            >
                                <span className="w-9 h-9 rounded-full bg-hover grid place-items-center shrink-0">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M20.9 13.35A9 9 0 0110.65 3.1 9 9 0 1020.9 13.35z" />
                                    </svg>
                                </span>

                                <span className="text-[14px] font-medium">
                                    Appearance
                                </span>
                            </button>

                            {/* Help & support */}
                            <button
                                type="button"
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-hover text-left"
                            >
                                <span className="w-9 h-9 rounded-full bg-hover grid place-items-center shrink-0">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M9.1 9a3 3 0 015.8 1c0 2-3 2.5-3 4" />
                                        <path d="M12 17h.01" />
                                    </svg>
                                </span>

                                <span className="text-[14px] font-medium">
                                    Help & support
                                </span>
                            </button>
                        </div>

                        <div className="my-2 border-t border-white/10" />

                        {/* Logout */}
                        <button
                            type="button"
                            className="w-full flex items-center gap-3 p-2 rounded-lg text-red-400 hover:bg-red-500/10 text-left"
                            onClick={handleLogout}
                            disabled={logoutLoading}
                        >
                            <span className="w-9 h-9 rounded-full bg-red-500/10 grid place-items-center shrink-0">
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M10 17l5-5-5-5M15 12H3" />
                                    <path d="M13 3h6a2 2 0 012 2v14a2 2 0 01-2 2h-6" />
                                </svg>
                            </span>

                            <span className="text-[14px] font-semibold">
                                Log out
                            </span>
                        </button>

                    </div>
                )}
            </div>

            {/* Profile modal */}
            <ProfileModal
                user={user}
                userLoading={userLoading}
                userFetching={userFetching}
                userError={userError}
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            />
        </>
    );
}
