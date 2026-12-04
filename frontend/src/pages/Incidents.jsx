import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = { title: '', description: '', priority: 'MEDIUM', device_id: '' };

function priorityDot(priority) {
  if (priority === 'CRITICAL' || priority === 'HIGH') return 'down';
  if (priority === 'MEDIUM') return 'warn';
  return 'neutral';
}

function statusDot(status) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'up';
  if (status === 'IN_PROGRESS') return 'warn';
  return 'neutral';
}

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      setItems(await api('/incidents'));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = { ...form, device_id: form.device_id ? Number(form.device_id) : null };
      await api('/incidents', { method: 'POST', body: JSON.stringify(payload) });
      setMessage('Incident created.');
      setForm(empty);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Incidents</h2>
          <p>Report issues and track resolution from open to closed.</p>
        </div>
        <div className="page-meta">{items.length} tickets</div>
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h3>New incident</h3>
            <p>Create a ticket for a device issue or service request.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" placeholder="Switch unreachable" value={form.title} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={form.priority} onChange={onChange}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="description">Description</label>
            <input id="description" name="description" placeholder="What happened" value={form.description} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="device_id">Device ID</label>
            <input id="device_id" name="device_id" placeholder="Optional" value={form.device_id} onChange={onChange} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Create incident</button>
        </div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Device</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td className="cell-primary">{i.title}</td>
                <td>
                  <span className="status-pill">
                    <span className={`status-dot ${priorityDot(i.priority)}`} aria-hidden="true" />
                    <span>{i.priority}</span>
                  </span>
                </td>
                <td>
                  <span className="status-pill">
                    <span className={`status-dot ${statusDot(i.status)}`} aria-hidden="true" />
                    <span>{i.status}</span>
                  </span>
                </td>
                <td className="mono">{i.device_id || '—'}</td>
                <td className="mono">{new Date(i.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="5" className="empty">No incidents yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
