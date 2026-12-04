import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = { device_id: '', maintenance_date: '', action: '', notes: '' };

export default function Maintenance() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try { setItems(await api('/maintenance')); } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      await api('/maintenance', {
        method: 'POST',
        body: JSON.stringify({ ...form, device_id: Number(form.device_id) }),
      });
      setMessage('Maintenance record created.');
      setForm(empty);
      load();
    } catch (e) { setError(e.message); }
  }

  function onChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  return (
    <div>
      <h2>Maintenance</h2>
      <p>Track maintenance actions per device (DSI).</p>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ maxWidth: 700, marginBottom: 20 }}>
        <h3>Add Maintenance Record (Admin/Technician)</h3>
        <input name="device_id" placeholder="Device ID" value={form.device_id} onChange={onChange} required />
        <input name="maintenance_date" type="date" value={form.maintenance_date} onChange={onChange} required />
        <input name="action" placeholder="Action" value={form.action} onChange={onChange} required />
        <input name="notes" placeholder="Notes (optional)" value={form.notes} onChange={onChange} />
        <button type="submit">Save record</button>
      </form>

      <table className="table">
        <thead><tr><th>Date</th><th>Device</th><th>Action</th><th>Notes</th></tr></thead>
        <tbody>
          {items.map((m) => (
            <tr key={m.id}><td>{m.maintenance_date}</td><td>{m.device_id}</td><td>{m.action}</td><td>{m.notes || '-'}</td></tr>
          ))}
          {items.length === 0 && <tr><td colSpan="4">No maintenance records.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
