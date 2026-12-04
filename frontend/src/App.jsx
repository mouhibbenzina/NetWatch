import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Incidents from './pages/Incidents';
import Maintenance from './pages/Maintenance';
import Alerts from './pages/Alerts';
import Login from './pages/Login';
import Users from './pages/Users';
import { getUser } from './api';

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/devices', label: 'Devices' },
  { to: '/incidents', label: 'Incidents' },
  { to: '/maintenance', label: 'Maintenance' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/users', label: 'Users', roles: ['ADMIN'] },
  { to: '/login', label: 'Login' },
];

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="8" cy="8" r="0.8" fill="currentColor" />
        <path d="M8 2.5V1M8 15V13.5M2.5 8H1M15 8H13.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function App() {
  const [user, setUserState] = useState(getUser());
  useEffect(() => {
    const sync = () => setUserState(getUser());
    window.addEventListener('netwatch-auth-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('netwatch-auth-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <div>
            <p className="brand-name">NetWatch</p>
            <p className="brand-sub">Network operations</p>
          </div>
        </div>

        <p className="nav-label">Workspace</p>
        <nav>
          {navItems.filter((item) => !item.roles || (user && item.roles.includes(user.role))).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <span className="nav-dot" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <p>{user ? `${user.name} · ${user.role}` : 'Not signed in'}</p>
          <p style={{ marginTop: 8 }}>Monitoring data comes from the external network module.</p>
        </div>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/users" element={<Users />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
    </div>
  );
}
