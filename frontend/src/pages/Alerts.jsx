import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Alerts() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try { setItems(await api('/monitoring/alerts')); } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function ack(id) {
    setError('');
    try {
      await api(`/monitoring/alerts/${id}/ack`, { method: 'PATCH' });
      load();
    } catch (e) { setError(e.message); }
  }

  return (
    <div>
      <h2>Alerts</h2>
      <p>Alerts generated from monitoring logs (network checks are external; DSI stores/displays alerts).</p>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead><tr><th>Severity</th><th>Type</th><th>Device</th><th>Created</th><th>Acknowledged</th><th>Action</th></tr></thead>
        <tbody>
          {items.map((a) => (
            <tr key={a.id}>
              <td>{a.severity}</td>
              <td>{a.type}</td>
              <td>{a.device_id}</td>
              <td>{new Date(a.created_at).toLocaleString()}</td>
              <td>{a.acknowledged_at ? new Date(a.acknowledged_at).toLocaleString() : 'No'}</td>
              <td>{!a.acknowledged_at && <button onClick={() => ack(a.id)}>Acknowledge</button>}</td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan="6">No alerts.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
