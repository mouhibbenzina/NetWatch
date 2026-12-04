import { useEffect, useState } from 'react';
import { api } from '../api';

function severityDot(severity) {
  if (severity === 'CRITICAL' || severity === 'HIGH') return 'down';
  if (severity === 'MEDIUM') return 'warn';
  return 'neutral';
}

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
      <div className="page-header">
        <div>
          <h2>Alerts</h2>
          <p>Alerts raised from monitoring logs. Network checks run in the external module.</p>
        </div>
        <div className="page-meta">{items.length} alerts</div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Severity</th>
              <th>Type</th>
              <th>Device</th>
              <th>Created</th>
              <th>Acknowledged</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>
                  <span className="status-pill">
                    <span className={`status-dot ${severityDot(a.severity)}`} aria-hidden="true" />
                    <span>{a.severity}</span>
                  </span>
                </td>
                <td className="cell-primary">{a.type}</td>
                <td className="mono">{a.device_id}</td>
                <td className="mono">{new Date(a.created_at).toLocaleString()}</td>
                <td className="mono">{a.acknowledged_at ? new Date(a.acknowledged_at).toLocaleString() : '—'}</td>
                <td>
                  {!a.acknowledged_at && (
                    <button className="btn btn-ghost" onClick={() => ack(a.id)}>Acknowledge</button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="6" className="empty">No alerts.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
