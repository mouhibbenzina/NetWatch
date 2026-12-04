import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/incidents').then(setItems).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h2>Incidents</h2>
      <p>Ticket workflow: Open → In Progress → Resolved → Closed.</p>
      {error && <p className="error">{error}</p>}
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
