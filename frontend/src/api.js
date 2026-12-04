const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

export function getToken() {
  return localStorage.getItem('netwatch_token');
}

export function setToken(token) {
  localStorage.setItem('netwatch_token', token);
}

function notifyAuthChange() {
  window.dispatchEvent(new Event('netwatch-auth-change'));
}

export function clearToken() {
  localStorage.removeItem('netwatch_token');
  localStorage.removeItem('netwatch_user');
  notifyAuthChange();
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('netwatch_user') || 'null');
  } catch {
    return null;
  }
}

export function setUser(user) {
  localStorage.setItem('netwatch_user', JSON.stringify(user));
  notifyAuthChange();
}

export function hasRole(...roles) {
  const user = getUser();
  return Boolean(user && roles.includes(user.role));
}

export async function api(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : await res.text();
  if (!res.ok) {
    if (res.status === 401) clearToken();
    const message = typeof data === 'object' && data?.error ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export function apiUrl(path) {
  return `${API_BASE}${path}`;
}
