import { useState } from 'react';
import { api, setToken, clearToken, getToken } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [hasToken, setHasToken] = useState(Boolean(getToken()));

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
      setHasToken(true);
      setMessage(`Logged in as ${data.user.name} (${data.user.role})`);
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearToken();
    setHasToken(false);
    setMessage('Logged out.');
  }

  return (
    <div>
      <h2>Login</h2>
      {hasToken && <p>You are logged in. <button type="button" onClick={logout}>Logout</button></p>}
      <form className="form" onSubmit={onSubmit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        <label>Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        <button type="submit">Sign in</button>
        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}
