import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = { name: '', type: 'server', ip_address: '', location: '', owner_name: '' };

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
      setMessage('Device created.');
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
      <h2>Devices / Assets</h2>
      <p>Inventory managed by DSI. Monitoring status is fed by the external networking component.</p>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ maxWidth: 700, marginBottom: 20 }}>
        <h3>Add Device (Admin)</h3>
        <input name="name" placeholder="Name" value={form.name} onChange={onChange} required />
        <select name="type" value={form.type} onChange={onChange}>
          <option value="router">Router</option>
          <option value="switch">Switch</option>
          <option value="server">Server</option>
          <option value="printer">Printer</option>
          <option value="pc">PC</option>
          <option value="access_point">Access Point</option>
        </select>
        <input name="ip_address" placeholder="IP address" value={form.ip_address} onChange={onChange} />
        <input name="location" placeholder="Location" value={form.location} onChange={onChange} />
        <input name="owner_name" placeholder="Owner" value={form.owner_name} onChange={onChange} />
        <button type="submit">Create device</button>
      </form>

      <table className="table">
        <thead>
          <tr><th>Name</th><th>Type</th><th>IP</th><th>Location</th><th>Status</th></tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td><td>{d.type}</td><td>{d.ip_address || '-'}</td><td>{d.location || '-'}</td><td>{d.status}</td>
            </tr>
          ))}
          {devices.length === 0 && <tr><td colSpan="5">No data yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
