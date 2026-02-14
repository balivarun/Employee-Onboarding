import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CreateWorkflow() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState([{ title: '', description: '', responsibleRole: 'employee', order: 1 }]);
  const [error, setError] = useState('');

  const addStep = () => {
    setSteps([...steps, { title: '', description: '', responsibleRole: 'employee', order: steps.length + 1 }]);
  };

  const removeStep = (index) => {
    const updated = steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i + 1 }));
    setSteps(updated);
  };

  const updateStep = (index, field, value) => {
    const updated = [...steps];
    updated[index] = { ...updated[index], [field]: value };
    setSteps(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await authFetch('/api/workflows', {
        method: 'POST',
        body: JSON.stringify({ name, description, steps })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }
      navigate('/workflows');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Create Workflow Template</h1>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Template Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. New Developer Onboarding" required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe this workflow..." />
        </div>

        <h2>Steps</h2>
        {steps.map((step, i) => (
          <div key={i} className="step-form">
            <div className="step-form-header">
              <span className="step-number">Step {step.order}</span>
              {steps.length > 1 && (
                <button type="button" onClick={() => removeStep(i)} className="btn btn-danger btn-sm">Remove</button>
              )}
            </div>
            <input type="text" placeholder="Step title" value={step.title} onChange={e => updateStep(i, 'title', e.target.value)} required />
            <input type="text" placeholder="Step description" value={step.description} onChange={e => updateStep(i, 'description', e.target.value)} />
            <select value={step.responsibleRole} onChange={e => updateStep(i, 'responsibleRole', e.target.value)}>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        ))}
        <button type="button" onClick={addStep} className="btn btn-secondary">+ Add Step</button>
        <br />
        <button type="submit" className="btn btn-primary">Create Template</button>
      </form>
    </div>
  );
}
