
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  Bell,
  UserCircle,
  CheckCheck,
  Package,
  Truck,
  CircleAlert,
  X,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import API from "../services/api";
import "./Header.css";

function Header({ onMenuClick }) {
  const location = useLocation();
  const notificationRef = useRef(null);

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [notifications, setNotifications] = useState([]);

  // Fetch real notifications from backend
  const fetchNotifications = async () => {
    try {
      const response = await API.get("/notifications");

      setNotifications(
        response.data.notifications || []
      );
    } catch (error) {
      console.error(
        "Fetch notifications error:",
        error.response?.data?.message || error.message
      );
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;

    if (path.includes("dashboard")) return "Dashboard";
    if (path.includes("shipments")) return "Shipments";
    if (path.includes("riders")) return "Riders";
    if (path.includes("history")) return "Shipment History";
    if (path.includes("settings")) return "Settings";

    return "Delivery Management";
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const handleToggleNotifications = () => {
    setShowNotifications((previous) => !previous);
  };

  // Temporary local read handling.
  // Backend read API will be connected in the next step.
const handleMarkAsRead = async (id) => {
  try {
    await API.patch(`/notifications/${id}/read`);

    setNotifications((previous) =>
      previous.map((notification) =>
        notification._id === id
          ? { ...notification, isRead: true }
          : notification
      )
    );
  } catch (error) {
    console.error(
      "Mark notification as read error:",
      error.response?.data?.message || error.message
    );
  }
};

 const handleMarkAllAsRead = async () => {
  try {
    await API.patch("/notifications/read-all");

    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );
  } catch (error) {
    console.error(
      "Mark all as read error:",
      error.response?.data?.message || error.message
    );
  }
};

  const handleClearAll = async () => {
  try {
    await API.delete("/notifications");

    setNotifications([]);
  } catch (error) {
    console.error(
      "Clear notifications error:",
      error.response?.data?.message || error.message
    );
  }
};

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const getNotificationIcon = (type) => {
    if (type === "success") {
      return <CheckCheck size={18} />;
    }

    if (
      type === "delivery" ||
      type === "delivery_update" ||
      type === "assignment"
    ) {
      return <Truck size={18} />;
    }

    if (type === "warning") {
      return <CircleAlert size={18} />;
    }

    return <Package size={18} />;
  };

  const formatNotificationTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2>{getPageTitle()}</h2>
          <p>Welcome back, {user.name || "User"}</p>
        </div>
      </div>

      <div className="header-right">
        <div
          className="notification-wrapper"
          ref={notificationRef}
        >
          <button
            className="notification-button"
            type="button"
            onClick={handleToggleNotifications}
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <div>
                  <h3>Notifications</h3>
                  <p>
                    {unreadCount > 0
                      ? `${unreadCount} unread notification${
                          unreadCount > 1 ? "s" : ""
                        }`
                      : "You're all caught up"}
                  </p>
                </div>

                <button
                  type="button"
                  className="notification-close"
                  onClick={() => setShowNotifications(false)}
                  aria-label="Close notifications"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="notification-actions">
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>

                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={notifications.length === 0}
                >
                  Clear all
                </button>
              </div>

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <Bell size={28} />
                    <h4>No notifications</h4>
                    <p>
                      You don't have any notifications right now.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      className={`notification-item ${
                        notification.isRead ? "read" : "unread"
                      }`}
                      key={notification._id}
                      onClick={() =>
                        handleMarkAsRead(notification._id)
                      }
                    >
                      <div
                        className={`notification-icon ${notification.type}`}
                      >
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="notification-content">
                        <div className="notification-title-row">
                          <h4>{notification.title}</h4>

                          {!notification.isRead && (
                            <span className="notification-dot" />
                          )}
                        </div>

                        <p>{notification.message}</p>

                        <span>
                          {formatNotificationTime(
                            notification.createdAt
                          )}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="header-profile">
          <UserCircle size={30} />

          <div>
            <h4>{user.name || "User"}</h4>
            <p>{user.role || "Delivery"}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
