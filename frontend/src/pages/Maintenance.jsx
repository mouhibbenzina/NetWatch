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
    setError('');
    setMessage('');
    try {
      await api('/maintenance', {
        method: 'POST',
        body: JSON.stringify({ ...form, device_id: Number(form.device_id) }),
      });
      setMessage('Maintenance record saved.');
      setForm(empty);
      load();
    } catch (e) { setError(e.message); }
  }

  function onChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Maintenance</h2>
          <p>Record and review maintenance actions for each device.</p>
        </div>
        <div className="page-meta">{items.length} records</div>
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h3>Add maintenance record</h3>
            <p>Admin or technician. Log what was done and when.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="device_id">Device ID</label>
            <input id="device_id" name="device_id" placeholder="1" value={form.device_id} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="maintenance_date">Date</label>
            <input id="maintenance_date" name="maintenance_date" type="date" value={form.maintenance_date} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="action">Action</label>
            <input id="action" name="action" placeholder="Replaced patch cable" value={form.action} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <input id="notes" name="notes" placeholder="Optional" value={form.notes} onChange={onChange} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Save record</button>
        </div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Device</th>
              <th>Action</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id}>
                <td className="mono">{m.maintenance_date}</td>
                <td className="mono">{m.device_id}</td>
                <td className="cell-primary">{m.action}</td>
                <td>{m.notes || '—'}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="4" className="empty">No maintenance records.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
