import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  UserPlus,
  ClipboardList,
  MessageCircle,
  RefreshCw,
} from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../../api/notificationApi.js";
import { useSocket } from "../../context/SocketContext.jsx";

const getNotificationIcon = (type) => {
  switch (type) {
    case "project_added":
      return UserPlus;

    case "task_assigned":
    case "task_status_changed":
      return ClipboardList;

    case "new_comment":
      return MessageCircle;

    default:
      return Bell;
  }
};

const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const NotificationBell = () => {
  const { socket } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getNotifications();

      setNotifications(response.data || []);
      setUnreadCount(response.unreadCount || 0);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setNotifications((previous) => {
        // Prevent duplicate notifications
        if (previous.some((item) => item._id === notification._id)) {
          return previous;
        }

        return [notification, ...previous];
      });

      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket]);

  const handleMarkRead = async (notification) => {
    if (notification.isRead) return;

    try {
      await markNotificationRead(notification._id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to mark notification as read.",
      );
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update notifications.",
      );
    }
  };

  const handleDelete = async (id) => {
    const notification = notifications.find((item) => item._id === id);

    try {
      await deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id),
      );

      if (notification && !notification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete notification.");
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const nextState = !isOpen;
          setIsOpen(nextState);

          if (nextState) {
            loadNotifications();
          }
        }}
        className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <div>
                <h3 className="font-semibold text-gray-900">Notifications</h3>
                <p className="text-xs text-gray-500">{unreadCount} unread</p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={loadNotifications}
                  title="Refresh"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <RefreshCw size={16} />
                </button>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    title="Mark all as read"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <CheckCheck size={17} />
                  </button>
                )}
              </div>
            </div>

            {error && (
              <p className="bg-red-50 p-3 text-xs text-red-700">{error}</p>
            )}

            <div className="max-h-[420px] overflow-y-auto">
              {loading ? (
                <p className="p-6 text-center text-sm text-gray-500">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="mx-auto mb-2 text-gray-300" size={30} />
                  <p className="text-sm font-medium text-gray-700">
                    No notifications yet
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Updates will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);

                  return (
                    <div
                      key={notification._id}
                      className={`flex gap-3 border-b border-gray-100 p-4 ${
                        notification.isRead ? "bg-white" : "bg-blue-50/60"
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {formatDate(notification.createdAt)}
                        </p>

                        <div className="mt-2 flex items-center gap-3">
                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkRead(notification)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                            >
                              <Check size={13} />
                              Mark read
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(notification._id)}
                            className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </div>

                      {!notification.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
