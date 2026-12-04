import { useEffect, useState } from 'react';
import { api, apiUrl, getToken, getUser } from '../api';

const empty = { title: '', description: '', priority: 'MEDIUM', device_id: '' };

function priorityDot(priority) {
  if (priority === 'CRITICAL' || priority === 'HIGH') return 'down';
  if (priority === 'MEDIUM') return 'warn';
  return 'neutral';
}
function statusDot(status) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'up';
  if (status === 'IN_PROGRESS') return 'warn';
  return 'neutral';
}

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const user = getUser();
  const canManage = user && ['ADMIN', 'TECHNICIAN'].includes(user.role);

  async function load(status = statusFilter) {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      setItems(await api(`/incidents${qs}`));
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(''); }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      const payload = { ...form, device_id: form.device_id ? Number(form.device_id) : null };
      await api('/incidents', { method: 'POST', body: JSON.stringify(payload) });
      setMessage('Incident created.');
      setForm(empty);
      load();
    } catch (e) { setError(e.message); }
  }

  async function updateStatus(id, status) {
    try {
      await api(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
      if (selected?.id === id) setSelected({ ...selected, status });
    } catch (e) { setError(e.message); }
  }

  async function openComments(incident) {
    setSelected(incident);
    setComment('');
    try { setComments(await api(`/incidents/${incident.id}/comments`)); }
    catch (e) { setError(e.message); }
  }

  async function addComment(e) {
    e.preventDefault();
    if (!selected || !comment.trim()) return;
    try {
      await api(`/incidents/${selected.id}/comments`, { method: 'POST', body: JSON.stringify({ comment }) });
      setComment('');
      setComments(await api(`/incidents/${selected.id}/comments`));
    } catch (e) { setError(e.message); }
  }

  async function downloadCsv() {
    try {
      const res = await fetch(apiUrl('/reports/incidents.csv'), { headers: { Authorization: `Bearer ${getToken()}` } });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'incidents-report.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError(e.message); }
  }

  function onChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  return (
    <div>
      <div className="page-header">
        <div><h2>Incidents</h2><p>Report issues and track resolution from open to closed.</p></div>
        <div className="page-meta">{items.length} tickets</div>
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-header">
          <div><h3>Filter and export</h3><p>Filter by status or export the incident report.</p></div>
          <button className="btn btn-secondary" type="button" onClick={downloadCsv}>Export CSV</button>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <button className="btn btn-secondary" type="button" onClick={() => load(statusFilter)}>Apply</button>
        </div>
      </div>

      <form className="form" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div><h3>New incident</h3><p>Create a ticket for a device issue or service request.</p></div>
        </div>
        <div className="form-grid">
          <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" placeholder="Switch unreachable" value={form.title} onChange={onChange} required /></div>
          <div className="field"><label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={form.priority} onChange={onChange}>
              <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div className="field"><label htmlFor="description">Description</label><input id="description" name="description" placeholder="What happened" value={form.description} onChange={onChange} required /></div>
          <div className="field"><label htmlFor="device_id">Device ID</label><input id="device_id" name="device_id" placeholder="Optional" value={form.device_id} onChange={onChange} /></div>
        </div>
        <div className="form-actions"><button type="submit" className="btn btn-primary">Create incident</button></div>
      </form>

      <div className="section-grid">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Title</th><th>Priority</th><th>Status</th><th>Device</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="cell-primary">{i.title}</td>
                  <td><span className="status-pill"><span className={`status-dot ${priorityDot(i.priority)}`} aria-hidden="true" /><span>{i.priority}</span></span></td>
                  <td><span className="status-pill"><span className={`status-dot ${statusDot(i.status)}`} aria-hidden="true" /><span>{i.status}</span></span></td>
                  <td className="mono">{i.device_id || '—'}</td>
                  <td className="mono">{new Date(i.created_at).toLocaleString()}</td>
                  <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost" type="button" onClick={() => openComments(i)}>View</button>
                    {canManage && i.status !== 'IN_PROGRESS' && <button className="btn btn-ghost" type="button" onClick={() => updateStatus(i.id, 'IN_PROGRESS')}>Start</button>}
                    {canManage && i.status !== 'RESOLVED' && <button className="btn btn-ghost" type="button" onClick={() => updateStatus(i.id, 'RESOLVED')}>Resolve</button>}
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan="6" className="empty">No incidents found.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div><h3>Incident details</h3><p>{selected ? `Ticket #${selected.id}: ${selected.title}` : 'Select an incident to view comments.'}</p></div>
          </div>
          {selected ? (
            <>
              <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>{selected.description}</p>
              <div className="summary-list" style={{ marginBottom: 16 }}>
                {comments.map((c) => (
                  <div key={c.id} className="summary-row" style={{ alignItems: 'flex-start' }}>
                    <dt>{c.author_name} <span className="mono">({c.author_role})</span></dt>
                    <dd style={{ fontFamily: 'inherit', fontSize: 14 }}>{c.comment}</dd>
                  </div>
                ))}
                {comments.length === 0 && <p className="empty">No comments yet.</p>}
              </div>
              <form onSubmit={addComment} style={{ display: 'grid', gap: 8 }}>
                <input placeholder="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)} />
                <button className="btn btn-secondary" type="submit">Add comment</button>
              </form>
            </>
          ) : <p className="empty">No incident selected.</p>}
        </div>
      </div>
    </div>
  );
}
