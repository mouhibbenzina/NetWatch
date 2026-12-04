const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

export function getToken() {
  return localStorage.getItem('netwatch_token');
}

export function setToken(token) {
  localStorage.setItem('netwatch_token', token);
}

export function clearToken() {
  localStorage.removeItem('netwatch_token');
}

export async function api(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) clearToken();
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
