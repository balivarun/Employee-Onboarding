import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, authFetch } = useAuth();
  const [processes, setProcesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/onboarding')
      .then(res => res.json())
      .then(data => setProcesses(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getProgress = (tasks) => {
    if (!tasks.length) return 0;
    const completed = tasks.filter(t => t.status === 'completed').length;
    return Math.round((completed / tasks.length) * 100);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#3b82f6';
      case 'completed': return '#22c55e';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user.name}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{processes.length}</h3>
          <p>Total Onboardings</p>
        </div>
        <div className="stat-card">
          <h3>{processes.filter(p => p.status === 'active').length}</h3>
          <p>Active</p>
        </div>
        <div className="stat-card">
          <h3>{processes.filter(p => p.status === 'completed').length}</h3>
          <p>Completed</p>
        </div>
        <div className="stat-card">
          <h3>{processes.reduce((acc, p) => acc + p.tasks.filter(t => t.status === 'pending').length, 0)}</h3>
          <p>Pending Tasks</p>
        </div>
      </div>

      <div className="section">
        <h2>Onboarding Processes</h2>
        {processes.length === 0 ? (
          <div className="empty-state">
            <p>No onboarding processes yet.</p>
            {(user.role === 'admin' || user.role === 'manager') && (
              <Link to="/onboarding/new" className="btn btn-primary">Start New Onboarding</Link>
            )}
          </div>
        ) : (
          <div className="card-grid">
            {processes.map(p => (
              <Link to={`/onboarding/${p._id}`} key={p._id} className="process-card">
                <div className="process-card-header">
                  <h3>{p.employee?.name || 'Unknown'}</h3>
                  <span className="status-badge" style={{ backgroundColor: getStatusColor(p.status) }}>
                    {p.status}
                  </span>
                </div>
                <p className="template-name">{p.template?.name || 'Template'}</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${getProgress(p.tasks)}%` }}></div>
                </div>
                <p className="progress-text">{getProgress(p.tasks)}% complete ({p.tasks.filter(t => t.status === 'completed').length}/{p.tasks.length} tasks)</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
