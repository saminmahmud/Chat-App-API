import { useState } from "react";
import { useGetNotificationsQuery, useGetUnreadNotificationsQuery, useMarkAllReadMutation } from "../../redux/features/notificationFeatures";
import Loading from "../common/Loading";
import { FetchError } from "../common/FetchError";
import toast from "react-hot-toast";


export default function NotificationModal({ isOpen, onClose }) {
    const { data: notifications = [], isLoading: isLoadingNotifications, isFetching: isFetchingNotifications, isError: isErrorNotifications } = useGetNotificationsQuery();
    const {data:unreadCount = { unread_count: 0 }} = useGetUnreadNotificationsQuery();
    const [activeTab, setActiveTab] = useState("all");
    const [markNotification, {isLoading: loadingMarkAllNotification}] = useMarkAllReadMutation();

    // Filter notifications
    const filteredNotifications =
        activeTab === "unread"
            ? notifications.filter(
                (notification) => !notification.is_read
            )
            : notifications;

    const handleMarkAllNotification = async () => {
        if (unreadCount.unread_count === 0 || loadingMarkAllNotification) return;

        try {
            await markNotification().unwrap();
            toast.success("All notifications marked as read.");
        } catch (error) {
            toast.error("Failed to mark notifications as read.");
        }
    };

    const handleClose = () => {
        setActiveTab("all");
        onClose();
    };

    if (!isOpen) return null;

    if (isLoadingNotifications || isFetchingNotifications ) {
        return <Loading />;
    }
    
    if (isErrorNotifications) {
        return <FetchError />;
    }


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

                            {unreadCount.unread_count > 0 && (
                                <span className="min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] grid place-items-center">
                                    {unreadCount.unread_count}
                                </span>
                            )}
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleMarkAllNotification}
                        disabled={unreadCount.unread_count === 0 || loadingMarkAllNotification}
                        className="text-[13px] font-semibold text-brand hover:underline disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                    >
                        {loadingMarkAllNotification ? "Marking..." : "Mark all as read"}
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
                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                                    !notification.is_read
                                        ? "bg-brand/5 hover:bg-brand/10"
                                        : "hover:bg-white/5"
                                }`}
                            >
                                {/* Sender avatar */}
                                <div className="relative shrink-0">
                                    <img
                                        src={notification.sender?.profile_picture || "/user.svg"}
                                        alt="Sender profile"
                                        className="w-12 h-12 rounded-full object-cover"
                                    />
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
                                        {notification.description}
                                    </p>

                                    <p
                                        className={`text-[12px] mt-1 ${
                                            notification.is_read
                                                ? "text-muted"
                                                : "text-brand font-medium"
                                        }`}
                                    >
                                        {new Date(notification.created_at).toLocaleString([], {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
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
                        {unreadCount.unread_count === 0
                            ? "No unread notifications"
                            : `${unreadCount.unread_count} unread notification${unreadCount.unread_count === 1 ? "" : "s"}`}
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