import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Incidents from './pages/Incidents';
import Maintenance from './pages/Maintenance';
import Alerts from './pages/Alerts';
import Login from './pages/Login';

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h1>NetWatch</h1>
        <p className="muted">DSI Console</p>
        <p className="muted" style={{ fontSize: 12 }}>Network checks are handled by the external networking module.</p>
        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/devices">Devices</NavLink>
          <NavLink to="/incidents">Incidents</NavLink>
          <NavLink to="/maintenance">Maintenance</NavLink>
          <NavLink to="/alerts">Alerts</NavLink>
          <NavLink to="/login">Login</NavLink>
        </nav>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
    </div>
  );
}
