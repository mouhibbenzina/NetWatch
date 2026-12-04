import { useEffect, useState } from 'react';
import { api, hasRole } from '../api';

const empty = { name: '', email: '', password: '', role: 'EMPLOYEE' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const isAdmin = hasRole('ADMIN');

  async function load() {
    try { setUsers(await api('/users')); }
    catch (e) { setError(e.message); }
  }

  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      await api('/users', { method: 'POST', body: JSON.stringify(form) });
      setMessage('User created.');
      setForm(empty);
      load();
    } catch (e) { setError(e.message); }
  }

  async function toggleActive(user) {
    try {
      await api(`/users/${user.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !user.is_active }) });
      load();
    } catch (e) { setError(e.message); }
  }

  if (!isAdmin) {
    return (
      <div>
        <div className="page-header"><div><h2>Users</h2><p>Admin access required.</p></div></div>
        <div className="panel"><p className="error">You do not have permission to manage users.</p></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Users</h2>
          <p>Manage accounts and roles for the DSI console.</p>
        </div>
        <div className="page-meta">{users.length} users</div>
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div><h3>Create user</h3><p>Admin only. Password must be at least 8 characters.</p></div>
        </div>
        <div className="form-grid">
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="field"><label htmlFor="password">Temporary password</label><input id="password" name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
          <div className="field"><label htmlFor="role">Role</label>
            <select id="role" name="role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="ADMIN">Admin</option>
              <option value="TECHNICIAN">Technician</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
          </div>
        </div>
        <div className="form-actions"><button type="submit" className="btn btn-primary">Create user</button></div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="cell-primary">{u.name}</td>
                <td className="mono">{u.email}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? 'Active' : 'Disabled'}</td>
                <td><button className="btn btn-ghost" onClick={() => toggleActive(u)}>{u.is_active ? 'Disable' : 'Enable'}</button></td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan="5" className="empty">No users found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
