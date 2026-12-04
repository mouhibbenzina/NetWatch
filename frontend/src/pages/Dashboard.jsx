import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/summary')
      .then(setSummary)
      .catch((e) => setError(e.message));
  }, []);

  const devices = summary?.devices || {};
  const incidents = summary?.incidents || {};
  const alerts = summary?.alerts || {};

  return (
    <div>
      <h2>Dashboard</h2>
      <p className="muted">Overview of network status and IT service activity (DSI view).</p>
      {error && <p className="error">Could not load summary: {error}</p>}
      <div className="card-grid">
        <div className="card"><h3>Devices Up</h3><p>{devices.up ?? '--'}</p></div>
        <div className="card"><h3>Devices Down</h3><p>{devices.down ?? '--'}</p></div>
        <div className="card"><h3>Open Incidents</h3><p>{incidents.open ?? '--'}</p></div>
        <div className="card"><h3>Unacknowledged Alerts</h3><p>{alerts.unacknowledged ?? '--'}</p></div>
      </div>
      {summary && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3>Summary</h3>
          <p>Total devices: {devices.total} | Total incidents: {incidents.total} | Alerts: {alerts.total}</p>
          <p className="muted">Generated: {new Date(summary.generated_at).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
