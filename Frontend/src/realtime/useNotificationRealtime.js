import { useDispatch } from "react-redux";
import { baseApi } from "../redux/baseApi";
import useWebSocket from "../hooks/useWebSocket";
import { Event } from "./events";


export default function useNotificationRealtime(enabled = true) {
    const dispatch = useDispatch();

    // Update notification list cache
    const updateNotifications = (callback) => {
        dispatch(
            baseApi.util.updateQueryData(
                "getNotifications",
                undefined,
                callback
            )
        );
    };

    // Update unread count cache
    const updateUnreadCount = (count) => {
        if (!Number.isInteger(count) || count < 0) return;

        dispatch(
            baseApi.util.updateQueryData(
                "getUnreadNotifications",
                undefined,
                (draft) => {
                    draft.unread_count = count;
                }
            )
        );
    };

    // Synchronize with server
    const synchronize = () => {
        dispatch(
            baseApi.util.invalidateTags(["Notifications"])
        );
    };

    const handleMessage = ({ event, data }) => {
        switch (event) {

            // Initial connection / reconnection
            case Event.CONNECTION_ESTABLISHED:
                synchronize();
                break;

            // New notification
            case Event.NOTIFICATION_CREATED:
                console.log(
                    "Profile picture:",
                    data.notification.sender?.profile_picture
                );
                updateNotifications((draft) => {
                    const notification = data.notification;

                    const index = draft.findIndex(
                        (item) => item.id === notification.id
                    );

                    if (index !== -1) {
                        draft[index] = notification;
                    } else {
                        draft.unshift(notification);
                    }
                });

                updateUnreadCount(data.unread_count);
                break;

            // Notification updated
            case Event.NOTIFICATION_UPDATED:
                updateNotifications((draft) => {
                    const notification = data.notification;

                    const index = draft.findIndex(
                        (item) => item.id === notification.id
                    );

                    if (index !== -1) {
                        draft[index] = notification;
                    }
                });

                updateUnreadCount(data.unread_count);
                break;

            // Notifications deleted
            case Event.NOTIFICATION_DELETED:
                updateNotifications((draft) => {
                    const ids = new Set(data.notification_ids);

                    return draft.filter(
                        (notification) => !ids.has(notification.id)
                    );
                });

                updateUnreadCount(data.unread_count);
                break;

            // All notifications marked as read
            case Event.NOTIFICATION_ALL_READ:
                updateNotifications((draft) => {
                    draft.forEach((notification) => {
                        notification.is_read = true;
                    });
                });

                updateUnreadCount(data.unread_count);
                break;

            case Event.ERROR:
                break;

            default:
                break;
        }
    };

    return useWebSocket(
        enabled ? "notifications/" : null,
        handleMessage
    );
}