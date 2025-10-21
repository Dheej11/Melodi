import React, { useState, useEffect } from 'react';
import { X, Bell, UserPlus, Heart, Star, Check, X as XIcon } from 'lucide-react';

const NotificationSystem = ({ currentUser }) => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    
    // Load notifications from localStorage
    const savedNotifications = JSON.parse(localStorage.getItem(`musiclog_notifications_${currentUser.id}`) || '[]');
    setNotifications(savedNotifications);
    
    // Calculate unread count
    const unread = savedNotifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  }, [currentUser]);

  const addNotification = (notification) => {
    if (!currentUser) return;
    
    const newNotification = {
      id: Date.now(),
      ...notification,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    const updatedNotifications = [newNotification, ...notifications];
    setNotifications(updatedNotifications);
    setUnreadCount(prev => prev + 1);
    
    // Save to localStorage
    localStorage.setItem(`musiclog_notifications_${currentUser.id}`, JSON.stringify(updatedNotifications));
  };

  const markAsRead = (notificationId) => {
    const updatedNotifications = notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    
    const unread = updatedNotifications.filter(n => !n.read).length;
    setUnreadCount(unread);
    
    localStorage.setItem(`musiclog_notifications_${currentUser.id}`, JSON.stringify(updatedNotifications));
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updatedNotifications);
    setUnreadCount(0);
    
    localStorage.setItem(`musiclog_notifications_${currentUser.id}`, JSON.stringify(updatedNotifications));
  };

  const removeNotification = (notificationId) => {
    const updatedNotifications = notifications.filter(n => n.id !== notificationId);
    setNotifications(updatedNotifications);
    
    const unread = updatedNotifications.filter(n => !n.read).length;
    setUnreadCount(unread);
    
    localStorage.setItem(`musiclog_notifications_${currentUser.id}`, JSON.stringify(updatedNotifications));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'follow_request': return <UserPlus size={16} className="text-blue-500" />;
      case 'follow_accepted': return <Check size={16} className="text-green-500" />;
      case 'new_follower': return <UserPlus size={16} className="text-indigo-500" />;
      case 'review_like': return <Heart size={16} className="text-red-500" />;
      case 'review_comment': return <Star size={16} className="text-yellow-500" />;
      default: return <Bell size={16} className="text-gray-500" />;
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (!currentUser) return null;

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-indigo-600 hover:text-indigo-700"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Bell size={32} className="mx-auto mb-2 text-gray-300" />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimeAgo(notification.timestamp)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600"
                        >
                          <Check size={12} />
                        </button>
                      )}
                      <button
                        onClick={() => removeNotification(notification.id)}
                        className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600"
                      >
                        <XIcon size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Export the addNotification function for use in other components
export const addNotification = (currentUser, notification) => {
  if (!currentUser) return;
  
  const savedNotifications = JSON.parse(localStorage.getItem(`musiclog_notifications_${currentUser.id}`) || '[]');
  const newNotification = {
    id: Date.now(),
    ...notification,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  const updatedNotifications = [newNotification, ...savedNotifications];
  localStorage.setItem(`musiclog_notifications_${currentUser.id}`, JSON.stringify(updatedNotifications));
};

export default NotificationSystem;
