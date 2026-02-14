import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Notifications() {
  const { authFetch } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/notifications')
      .then(res => res.json())
      .then(data => setNotifications(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await authFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    await authFetch('/api/notifications/read-all', { method: 'PATCH' });
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  if (loading) return <div className="loading">Loading...</div>;

  const typeIcons = {
    task_assigned: '📋',
    task_updated: '🔄',
    reminder: '🔔',
    completed: '✅'
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Notifications</h1>
        {notifications.some(n => !n.read) && (
          <button onClick={markAllRead} className="btn btn-secondary">Mark All Read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state"><p>No notifications</p></div>
      ) : (
        <div className="notification-list">
          {notifications.map(n => (
            <div key={n._id} className={`notification-item ${n.read ? 'read' : 'unread'}`} onClick={() => !n.read && markRead(n._id)}>
              <span className="notif-icon">{typeIcons[n.type] || '🔔'}</span>
              <div className="notif-content">
                <p>{n.message}</p>
                <span className="notif-time">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              {!n.read && <span className="unread-dot"></span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
