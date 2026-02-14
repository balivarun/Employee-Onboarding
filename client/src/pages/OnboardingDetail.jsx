import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OnboardingDetail() {
  const { id } = useParams();
  const { user, authFetch } = useAuth();
  const [process, setProcess] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProcess = () => {
    authFetch(`/api/onboarding/${id}`)
      .then(res => res.json())
      .then(data => setProcess(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProcess(); }, [id]);

  const updateTaskStatus = async (taskId, status) => {
    const res = await authFetch(`/api/onboarding/${id}/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      const data = await res.json();
      setProcess(data);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!process) return <div className="container"><p>Process not found</p></div>;

  const progress = process.tasks.length
    ? Math.round((process.tasks.filter(t => t.status === 'completed').length / process.tasks.length) * 100)
    : 0;

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✓';
      case 'in-progress': return '●';
      default: return '○';
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Onboarding: {process.employee?.name}</h1>
          <p className="meta">Template: {process.template?.name} | Assigned by: {process.assignedBy?.name}</p>
        </div>
        <span className={`status-badge status-${process.status}`}>{process.status}</span>
      </div>

      <div className="progress-section">
        <div className="progress-bar large">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="progress-text">{progress}% complete</p>
      </div>

      <div className="tasks-timeline">
        {process.tasks.sort((a, b) => a.order - b.order).map(task => (
          <div key={task._id} className={`task-card task-${task.status}`}>
            <div className="task-header">
              <div className="task-status-icon">{getStatusIcon(task.status)}</div>
              <div className="task-info">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <div className="task-meta">
                  <span>Assigned to: {task.assignee?.name}</span>
                  <span className="role-badge">{task.responsibleRole}</span>
                  {task.completedAt && <span>Completed: {new Date(task.completedAt).toLocaleDateString()}</span>}
                </div>
              </div>
            </div>
            <div className="task-actions">
              {task.status === 'pending' && (
                <button onClick={() => updateTaskStatus(task._id, 'in-progress')} className="btn btn-sm btn-secondary">
                  Start
                </button>
              )}
              {task.status === 'in-progress' && (
                <button onClick={() => updateTaskStatus(task._id, 'completed')} className="btn btn-sm btn-primary">
                  Complete
                </button>
              )}
              {task.status === 'completed' && (
                <span className="completed-label">Done</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
