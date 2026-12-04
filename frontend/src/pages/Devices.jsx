import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = { name: '', type: 'server', ip_address: '', location: '', owner_name: '' };

function statusDot(status) {
  if (status === 'UP') return 'up';
  if (status === 'DOWN') return 'down';
  if (status === 'MAINTENANCE') return 'warn';
  return 'neutral';
}

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      setDevices(await api('/devices'));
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
      await api('/devices', { method: 'POST', body: JSON.stringify(form) });
      setMessage('Device added.');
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
          <h2>Devices</h2>
          <p>Track network assets and their latest known status.</p>
        </div>
        <div className="page-meta">{devices.length} devices</div>
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h3>Add device</h3>
            <p>Admin only. The device will appear in monitoring and incident views.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" placeholder="Core switch" value={form.name} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="type">Type</label>
            <select id="type" name="type" value={form.type} onChange={onChange}>
              <option value="router">Router</option>
              <option value="switch">Switch</option>
              <option value="server">Server</option>
              <option value="printer">Printer</option>
              <option value="pc">PC</option>
              <option value="access_point">Access point</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="ip_address">IP address</label>
            <input id="ip_address" name="ip_address" placeholder="192.168.1.10" value={form.ip_address} onChange={onChange} />
          </div>
          <div className="field">
            <label htmlFor="location">Location</label>
            <input id="location" name="location" placeholder="Server room" value={form.location} onChange={onChange} />
          </div>
          <div className="field">
            <label htmlFor="owner_name">Owner</label>
            <input id="owner_name" name="owner_name" placeholder="IT" value={form.owner_name} onChange={onChange} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Add device</button>
        </div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>IP address</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d.id}>
                <td className="cell-primary">{d.name}</td>
                <td>{d.type}</td>
                <td className="mono">{d.ip_address || '—'}</td>
                <td>{d.location || '—'}</td>
                <td>
                  <span className="status-pill">
                    <span className={`status-dot ${statusDot(d.status)}`} aria-hidden="true" />
                    <span>{d.status}</span>
                  </span>
                </td>
              </tr>
            ))}
            {devices.length === 0 && (
              <tr><td colSpan="5" className="empty">No devices yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
