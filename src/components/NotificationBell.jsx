// import React, { useCallback, useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import axios from "axios";
// import useSmartPolling from "../hooks/useSmartPolling";

// const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

// export default function NotificationBell({ pollInterval = 5000 }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const dropdownRef = useRef(null);

//   const getAuthHeaders = () => {
//     const token = localStorage.getItem("token");
//     return token ? { Authorization: `Bearer ${token}` } : null;
//   };

//   const fetchNotifications = useCallback(async (isBackgroundPoll = false) => {
//     const headers = getAuthHeaders();
//     if (!headers) {
//       setNotifications([]);
//       setUnreadCount(0);
//       return;
//     }

//     try {
//       if (!isBackgroundPoll) setLoading(true);
//       setError("");

//       const { data } = await axios.get(`${API_BASE_URL}/notifications`, {
//         headers,
//       });

//       const list = data?.notifications || [];
//       setNotifications(list);

//       if (typeof data?.unreadCount === "number") {
//         setUnreadCount(data.unreadCount);
//       } else {
//         setUnreadCount(list.filter((item) => !item.isRead).length);
//       }
//     } catch (err) {
//       if (!isBackgroundPoll) {
//         setError(
//           err.response?.data?.message || "Notifications load nahi ho sakein."
//         );
//       }
//     } finally {
//       if (!isBackgroundPoll) setLoading(false);
//     }
//   }, []);

//   // Initial load + polling without page reload
// //   useEffect(() => {
// //     fetchNotifications(false);

// //     const timer = setInterval(() => {
// //       fetchNotifications(true);
// //     }, pollInterval);

// //     return () => clearInterval(timer);
// //   }, [fetchNotifications, pollInterval]);

// // Component mount hone par ya token/user change hone par pehli dafa data load karein
// useEffect(() => {
//   fetchNotifications(false);
// }, [fetchNotifications]);

// // Tab visible ho tabhi poll chale; tab change karte hi pause ho jaye
// useSmartPolling(fetchNotifications, pollInterval, Boolean(getAuthHeaders()));



//   // Bahar click karne ya ESC dabane par dropdown band ho
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setIsOpen(false);
//       }
//     };

//     const handleKeyDown = (e) => {
//       if (e.key === "Escape") {
//         setIsOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     window.addEventListener("keydown", handleKeyDown);

//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//       window.removeEventListener("keydown", handleKeyDown);
//     };
//   }, []);

//   const handleToggle = () => {
//     const nextState = !isOpen;
//     setIsOpen(nextState);
//     if (nextState) {
//       fetchNotifications(true);
//     }
//   };

//   const handleMarkAsRead = async (notificationId) => {
//     const headers = getAuthHeaders();
//     if (!headers) return;

//     try {
//       await axios.patch(
//         `${API_BASE_URL}/notifications/${notificationId}/read`,
//         {},
//         { headers }
//       );

//       setNotifications((prev) =>
//         prev.map((item) =>
//           item._id === notificationId ? { ...item, isRead: true } : item
//         )
//       );
//       setUnreadCount((prev) => Math.max(0, prev - 1));
//     } catch (err) {
//       console.error("Failed to mark notification as read:", err);
//     }
//   };

//   const handleMarkAllAsRead = async () => {
//     const headers = getAuthHeaders();
//     if (!headers || unreadCount === 0) return;

//     try {
//       await axios.patch(
//         `${API_BASE_URL}/notifications/read-all`,
//         {},
//         { headers }
//       );

//       setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
//       setUnreadCount(0);
//     } catch (err) {
//       console.error("Failed to mark all notifications as read:", err);
//     }
//   };

//   const getStatusDotClass = (status) => {
//     if (status === "approved") return "bg-emerald-500";
//     if (status === "rejected") return "bg-rose-500";
//     return "bg-amber-500";
//   };

//   return (
//     <div ref={dropdownRef} className="relative">
//       {/* Bell Button */}
//       <button
//         type="button"
//         onClick={handleToggle}
//         aria-label="Notifications"
//         aria-expanded={isOpen}
//         className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
//       >
//         <svg
//           className="h-5 w-5"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="1.9"
//         >
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
//           />
//         </svg>

//         {/* Unread Badge */}
//         {unreadCount > 0 && (
//           <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white shadow-xs">
//             {unreadCount > 99 ? "99+" : unreadCount}
//           </span>
//         )}
//       </button>

//       {/* Dropdown Menu */}
//       {isOpen && (
//         <div className="fixed inset-x-3 top-16 z-50 mt-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
//           {/* Header */}
//           <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
//             <div className="flex items-center gap-2">
//               <h3 className="text-sm font-semibold text-slate-900">
//                 Notifications
//               </h3>
//               {unreadCount > 0 && (
//                 <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
//                   {unreadCount} new
//                 </span>
//               )}
//             </div>

//             {unreadCount > 0 && (
//               <button
//                 type="button"
//                 onClick={handleMarkAllAsRead}
//                 className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
//               >
//                 Mark all read
//               </button>
//             )}
//           </div>

//           {/* Body */}
//           <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
//             {loading && notifications.length === 0 ? (
//               <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
//                 <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
//                 Loading notifications...
//               </div>
//             ) : error ? (
//               <div className="px-4 py-6 text-center text-xs text-rose-600">
//                 {error}
//               </div>
//             ) : notifications.length === 0 ? (
//               <div className="px-4 py-10 text-center">
//                 <p className="text-sm font-medium text-slate-700">
//                   No notifications yet
//                 </p>
//                 <p className="mt-1 text-xs text-slate-400">
//                   Jab aapka article approve ya reject hoga to yahan show hoga.
//                 </p>
//               </div>
//             ) : (
//               notifications.map((item) => {
//                 const articleId = item.article?._id || item.article;

//                 return (
//                   <div
//                     key={item._id}
//                     onClick={() => !item.isRead && handleMarkAsRead(item._id)}
//                     className={`cursor-pointer px-4 py-3.5 transition hover:bg-slate-50 ${
//                       !item.isRead ? "bg-indigo-50/40" : "bg-white"
//                     }`}
//                   >
//                     <div className="flex items-start gap-3">
//                       <span
//                         className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${getStatusDotClass(
//                           item.status
//                         )}`}
//                       />

//                       <div className="min-w-0 flex-1">
//                         <div className="flex items-start justify-between gap-2">
//                           <p
//                             className={`text-xs leading-relaxed sm:text-sm ${
//                               !item.isRead
//                                 ? "font-semibold text-slate-900"
//                                 : "font-normal text-slate-600"
//                             }`}
//                           >
//                             {item.message}
//                           </p>

//                           {!item.isRead && (
//                             <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
//                           )}
//                         </div>

//                         <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
//                           <span>
//                             {item.createdAt
//                               ? new Date(item.createdAt).toLocaleString()
//                               : ""}
//                           </span>

//                           {articleId && (
//                             <Link
//                               to={`/articles/${articleId}`}
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 if (!item.isRead) handleMarkAsRead(item._id);
//                                 setIsOpen(false);
//                               }}
//                               className="font-semibold text-indigo-600 hover:underline"
//                             >
//                               View Article →
//                             </Link>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import useSmartPolling from "../hooks/useSmartPolling";

const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

export default function NotificationBell({ pollInterval = 5000 }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dropdownRef = useRef(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : null;
  };

  const fetchNotifications = useCallback(async (isBackgroundPoll = false) => {
    const headers = getAuthHeaders();
    if (!headers) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      if (!isBackgroundPoll) setLoading(true);
      setError("");

      const { data } = await axios.get(`${API_BASE_URL}/notifications`, {
        headers,
      });

      const list = data?.notifications || [];
      setNotifications(list);

      if (typeof data?.unreadCount === "number") {
        setUnreadCount(data.unreadCount);
      } else {
        setUnreadCount(list.filter((item) => !item.isRead).length);
      }
    } catch (err) {
      if (!isBackgroundPoll) {
        setError(
          err.response?.data?.message || "Notifications load nahi ho sakein."
        );
      }
    } finally {
      if (!isBackgroundPoll) setLoading(false);
    }
  }, []);

  // 1. Pehli dafa notifications load karein
  useEffect(() => {
    fetchNotifications(false);
  }, [fetchNotifications]);

  // 2. Smart polling: tab change karte hi ruk jayega, wapas aate hi fresh fetch karega
  useSmartPolling(fetchNotifications, pollInterval, Boolean(getAuthHeaders()));

  // Bahar click karne ya ESC dabane par dropdown band ho
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      fetchNotifications(true);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    const headers = getAuthHeaders();
    if (!headers) return;

    try {
      await axios.patch(
        `${API_BASE_URL}/notifications/${notificationId}/read`,
        {},
        { headers }
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notificationId ? { ...item, isRead: true } : item
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    const headers = getAuthHeaders();
    if (!headers || unreadCount === 0) return;

    try {
      await axios.patch(
        `${API_BASE_URL}/notifications/read-all`,
        {},
        { headers }
      );

      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  const getStatusDotClass = (status) => {
    if (status === "approved") return "bg-emerald-500";
    if (status === "rejected") return "bg-rose-500";
    return "bg-amber-500";
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Bell Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white shadow-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 z-50 mt-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Body */}
          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                Loading notifications...
              </div>
            ) : error ? (
              <div className="px-4 py-6 text-center text-xs text-rose-600">
                {error}
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Jab aapka article approve ya reject hoga to yahan show hoga.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const articleId = item.article?._id || item.article;

                return (
                  <div
                    key={item._id}
                    onClick={() => !item.isRead && handleMarkAsRead(item._id)}
                    className={`cursor-pointer px-4 py-3.5 transition hover:bg-slate-50 ${
                      !item.isRead ? "bg-indigo-50/40" : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${getStatusDotClass(
                          item.status
                        )}`}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs leading-relaxed sm:text-sm ${
                              !item.isRead
                                ? "font-semibold text-slate-900"
                                : "font-normal text-slate-600"
                            }`}
                          >
                            {item.message}
                          </p>

                          {!item.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}
                        </div>

                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString()
                              : ""}
                          </span>

                          {articleId && (
                            <Link
                              to={`/articles/${articleId}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!item.isRead) handleMarkAsRead(item._id);
                                setIsOpen(false);
                              }}
                              className="font-semibold text-indigo-600 hover:underline"
                            >
                              View Article →
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}