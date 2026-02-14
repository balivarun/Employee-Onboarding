import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function WorkflowTemplates() {
  const { user, authFetch } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/workflows')
      .then(res => res.json())
      .then(data => setTemplates(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this template?')) return;
    await authFetch(`/api/workflows/${id}`, { method: 'DELETE' });
    setTemplates(templates.filter(t => t._id !== id));
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1>Workflow Templates</h1>
        {user.role === 'admin' && (
          <Link to="/workflows/new" className="btn btn-primary">Create Template</Link>
        )}
      </div>

      {templates.length === 0 ? (
        <div className="empty-state">
          <p>No templates yet.</p>
        </div>
      ) : (
        <div className="card-grid">
          {templates.map(t => (
            <div key={t._id} className="template-card">
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <p className="meta">{t.steps.length} steps | Created by {t.createdBy?.name}</p>
              <div className="steps-preview">
                {t.steps.sort((a, b) => a.order - b.order).map((step, i) => (
                  <div key={i} className="step-item">
                    <span className="step-number">{step.order}</span>
                    <span>{step.title}</span>
                    <span className="role-badge">{step.responsibleRole}</span>
                  </div>
                ))}
              </div>
              {user.role === 'admin' && (
                <button onClick={() => handleDelete(t._id)} className="btn btn-danger btn-sm">Delete</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
