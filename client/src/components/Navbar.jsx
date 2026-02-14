import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, logout, authFetch } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    authFetch('/api/notifications/unread-count')
      .then(res => res.json())
      .then(data => setUnreadCount(data.count))
      .catch(() => {});

    const interval = setInterval(() => {
      authFetch('/api/notifications/unread-count')
        .then(res => res.json())
        .then(data => setUnreadCount(data.count))
        .catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">OnboardTracker</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Dashboard</Link>
        <Link to="/workflows">Templates</Link>
        {(user.role === 'admin' || user.role === 'manager') && (
          <Link to="/onboarding/new">New Onboarding</Link>
        )}
        <Link to="/notifications" className="notif-link">
          Notifications
          {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
        </Link>
      </div>
      <div className="navbar-user">
        <span>{user.name} ({user.role})</span>
        <button onClick={handleLogout} className="btn btn-sm">Logout</button>
      </div>
    </nav>
  );
}
