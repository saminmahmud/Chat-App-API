import { useState } from "react";

const initialNotifications = [
    {
        id: 1,
        sender: "Anika Tabassum",
        description: "sent you a friend request.",
        notification_type: "friend_request",
        is_read: false,
        created_at: "2 minutes ago",
        grad: "bg-[radial-gradient(circle_at_50%_85%,#f5c26b,#6b3f1d_45%,#1a1108)]",
    },
    {
        id: 2,
        sender: "Fahim Ahmed",
        description: "reacted to your story.",
        notification_type: "story_react",
        is_read: false,
        created_at: "15 minutes ago",
        grad: "bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900",
    },
    {
        id: 3,
        sender: "Rakib Hasan",
        description: "added a new story.",
        notification_type: "story_upload",
        is_read: true,
        created_at: "1 hour ago",
        grad: "bg-gradient-to-br from-stone-300 via-red-700 to-stone-800",
    },
    {
        id: 4,
        sender: "Sumaiya Akter",
        description: "sent you a friend request.",
        notification_type: "friend_request",
        is_read: true,
        created_at: "3 hours ago",
        grad: "bg-gradient-to-br from-emerald-300 via-teal-600 to-sky-800",
    },
    {
        id: 5,
        sender: null,
        description: "Your story has expired.",
        notification_type: "story_expired",
        is_read: true,
        created_at: "Yesterday",
        grad: "bg-hover",
    },
];

export default function NotificationModal({ isOpen, onClose }) {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [activeTab, setActiveTab] = useState("all");

    const unreadCount = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    const filteredNotifications =
        activeTab === "unread"
            ? notifications.filter(
                  (notification) => !notification.is_read
              )
            : notifications;

    const handleClose = () => {
        setActiveTab("all");
        onClose();
    };

    const markAsRead = (id) => {
        setNotifications((prev) =>
            prev.map((notification) =>
                notification.id === id
                    ? { ...notification, is_read: true }
                    : notification
            )
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) =>
            prev.map((notification) => ({
                ...notification,
                is_read: true,
            }))
        );
    };

    if (!isOpen) return null;

    return (
        <div
            id="notification-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-modal-title"
            onClick={(event) => {
                if (event.target === event.currentTarget) handleClose();
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") handleClose();
            }}
        >
            <div className="w-full max-w-[460px] max-h-[90vh] flex flex-col bg-panel rounded-xl shadow-2xl border border-white/10">

                {/* Modal header */}
                <div className="relative flex items-center justify-center h-16 border-b border-white/10 shrink-0">
                    <h2
                        id="notification-modal-title"
                        className="text-xl font-bold"
                    >
                        Notifications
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

                {/* Notification tabs */}
                <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-3 shrink-0">

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTab("all")}
                            aria-pressed={activeTab === "all"}
                            className={`px-3 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                                activeTab === "all"
                                    ? "bg-brand/15 text-brand"
                                    : "text-muted hover:bg-hover hover:text-white"
                            }`}
                        >
                            All
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab("unread")}
                            aria-pressed={activeTab === "unread"}
                            className={`px-3 py-1.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5 transition-colors ${
                                activeTab === "unread"
                                    ? "bg-brand/15 text-brand"
                                    : "text-muted hover:bg-hover hover:text-white"
                            }`}
                        >
                            Unread

                            {unreadCount > 0 && (
                                <span className="min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] grid place-items-center">
                                    {unreadCount}
                                </span>
                            )}
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                        className="text-[13px] font-semibold text-brand hover:underline disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                    >
                        Mark all as read
                    </button>
                </div>

                {/* Notification list */}
                <div className="flex-1 overflow-y-auto scroll-thin px-2 pb-3 min-h-[160px] max-h-[460px] space-y-1">

                    {filteredNotifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4">

                            <div className="w-16 h-16 rounded-full bg-hover grid place-items-center text-muted mb-4">
                                <svg
                                    className="w-8 h-8"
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
                            </div>

                            <p className="text-[16px] font-semibold">
                                {activeTab === "unread"
                                    ? "You're all caught up!"
                                    : "No notifications yet"}
                            </p>

                            <p className="text-[13px] text-muted text-center mt-1">
                                {activeTab === "unread"
                                    ? "You have no unread notifications."
                                    : "New notifications will appear here."}
                            </p>
                        </div>
                    ) : (
                        filteredNotifications.map((notification) => (
                            <button
                                key={notification.id}
                                type="button"
                                onClick={() => markAsRead(notification.id)}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                                    !notification.is_read
                                        ? "bg-brand/5 hover:bg-brand/10"
                                        : "hover:bg-white/5"
                                }`}
                            >
                                {/* Sender avatar */}
                                <div className="relative shrink-0">

                                    <div
                                        className={`w-12 h-12 rounded-full grid place-items-center ${notification.grad}`}
                                    >
                                        {!notification.sender && (
                                            <svg
                                                className="w-6 h-6 text-muted"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle cx="12" cy="12" r="9" />
                                                <path d="M12 7v5l3 2" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Notification type icon */}
                                    <span
                                        className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-panel grid place-items-center text-white ${
                                            notification.notification_type === "story_react"
                                                ? "bg-red-500"
                                                : notification.notification_type === "story_upload"
                                                  ? "bg-emerald-500"
                                                  : notification.notification_type === "story_expired"
                                                    ? "bg-zinc-600"
                                                    : "bg-brand"
                                        }`}
                                    >
                                        <NotificationTypeIcon
                                            type={notification.notification_type}
                                        />
                                    </span>
                                </div>

                                {/* Notification content */}
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={`text-[14px] leading-5 ${
                                            notification.is_read
                                                ? "text-muted"
                                                : "text-white"
                                        }`}
                                    >
                                        {notification.sender && (
                                            <span className="font-semibold text-white">
                                                {notification.sender}{" "}
                                            </span>
                                        )}

                                        {notification.description}
                                    </p>

                                    <p
                                        className={`text-[12px] mt-1 ${
                                            notification.is_read
                                                ? "text-muted"
                                                : "text-brand font-medium"
                                        }`}
                                    >
                                        {notification.created_at}
                                    </p>
                                </div>

                                {/* Unread indicator */}
                                {!notification.is_read && (
                                    <span
                                        className="w-2.5 h-2.5 rounded-full bg-brand shrink-0"
                                        aria-label="Unread notification"
                                    />
                                )}
                            </button>
                        ))
                    )}
                </div>

                {/* Modal footer */}
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-white/10 shrink-0">
                    <p
                        className="text-[13px] text-muted"
                        aria-live="polite"
                    >
                        {unreadCount === 0
                            ? "No unread notifications"
                            : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
                    </p>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="h-10 px-5 rounded-lg bg-hover text-[15px] font-semibold hover:brightness-125"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}


function NotificationTypeIcon({ type }) {
    return (
        <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
        >
            {type === "friend_request" && (
                <>
                    <circle cx="9" cy="7" r="4" />
                    <path d="M2 21v-2a7 7 0 0114 0v2" />
                    <path d="M19 8v6M16 11h6" />
                </>
            )}

            {type === "story_react" && (
                <path
                    fill="currentColor"
                    stroke="none"
                    d="M12 21S2 14.5 2 7.5A5.5 5.5 0 0112 4a5.5 5.5 0 0110 3.5C22 14.5 12 21 12 21z"
                />
            )}

            {type === "story_upload" && (
                <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v8M8 12h8" />
                </>
            )}

            {type === "story_expired" && (
                <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                </>
            )}
        </svg>
    );
}