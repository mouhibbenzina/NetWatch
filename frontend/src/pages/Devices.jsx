import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/devices').then(setDevices).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h2>Devices / Assets</h2>
      <p>Inventory managed by DSI. Monitoring status is fed by the external networking component.</p>
      {error && <p className="error">{error}</p>}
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
