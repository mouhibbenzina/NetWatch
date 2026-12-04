import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = { title: '', description: '', priority: 'MEDIUM', device_id: '' };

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
      <h2>Incidents</h2>
      <p>Ticket workflow: Open → In Progress → Resolved → Closed.</p>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ maxWidth: 700, marginBottom: 20 }}>
        <h3>Create Incident</h3>
        <input name="title" placeholder="Title" value={form.title} onChange={onChange} required />
        <input name="description" placeholder="Description" value={form.description} onChange={onChange} required />
        <select name="priority" value={form.priority} onChange={onChange}>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
        <input name="device_id" placeholder="Device ID (optional)" value={form.device_id} onChange={onChange} />
        <button type="submit">Create incident</button>
      </form>

      <table className="table">
        <thead>
          <tr><th>Title</th><th>Priority</th><th>Status</th><th>Device</th><th>Created</th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.title}</td><td>{i.priority}</td><td>{i.status}</td><td>{i.device_id || '-'}</td><td>{new Date(i.created_at).toLocaleString()}</td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan="5">No incidents yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
