import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CreateOnboarding() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [assignments, setAssignments] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      authFetch('/api/workflows').then(r => r.json()),
      authFetch('/api/auth/users').then(r => r.json())
    ])
      .then(([t, u]) => { setTemplates(t); setUsers(u); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const template = templates.find(t => t._id === selectedTemplate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await authFetch('/api/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          templateId: selectedTemplate,
          employeeId: selectedEmployee,
          assignments
        })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }
      const data = await res.json();
      navigate(`/onboarding/${data._id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h1>Start New Onboarding</h1>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Select Employee</label>
          <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} required>
            <option value="">-- Select Employee --</option>
            {users.map(u => (
              <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Select Workflow Template</label>
          <select value={selectedTemplate} onChange={e => { setSelectedTemplate(e.target.value); setAssignments({}); }} required>
            <option value="">-- Select Template --</option>
            {templates.map(t => (
              <option key={t._id} value={t._id}>{t.name} ({t.steps.length} steps)</option>
            ))}
          </select>
        </div>

        {template && (
          <div className="section">
            <h2>Assign Tasks</h2>
            <p className="meta">Optionally assign each step to a specific person. Defaults to the selected employee.</p>
            {template.steps.sort((a, b) => a.order - b.order).map(step => (
              <div key={step.order} className="assignment-row">
                <div>
                  <strong>Step {step.order}: {step.title}</strong>
                  <span className="role-badge">{step.responsibleRole}</span>
                </div>
                <select
                  value={assignments[step.order] || ''}
                  onChange={e => setAssignments({ ...assignments, [step.order]: e.target.value })}
                >
                  <option value="">Default (Employee)</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={!selectedTemplate || !selectedEmployee}>
          Start Onboarding
        </button>
      </form>
    </div>
  );
}
