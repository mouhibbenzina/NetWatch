import { useState } from 'react';
import { api, setToken, clearToken, getToken, setUser, getUser } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [hasToken, setHasToken] = useState(Boolean(getToken()));
  const [user, setUserState] = useState(getUser());

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      setUserState(data.user);
      setHasToken(true);
      setMessage(`Signed in as ${data.user.name} (${data.user.role}).`);
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearToken();
    setHasToken(false);
    setUserState(null);
    setMessage('Signed out.');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Sign in</h2>
          <p>Access the NetWatch console with your account.</p>
        </div>
      </div>

      <div className="login-wrap">
        {hasToken && (
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <div>
                <h3>Session active</h3>
                <p>{user ? `${user.name} (${user.role})` : 'You are signed in on this device.'}</p>
              </div>
              <button type="button" className="btn btn-secondary" onClick={logout}>Sign out</button>
            </div>
          </div>
        )}

        <form className="form" onSubmit={onSubmit}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h3>Account</h3>
              <p>Use your NetWatch credentials.</p>
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" autoComplete="email" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="admin@netwatch.local" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" required />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Sign in</button>
          </div>
          <div aria-live="polite">
            {message && <p className="message">{message}</p>}
            {error && <p className="error">{error}</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
