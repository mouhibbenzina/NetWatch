export default function Dashboard() {
  return (
    <div>
      <h2>Dashboard</h2>
      <p className="muted">Overview of network status and IT service activity (DSI view).</p>
      <div className="card-grid">
        <div className="card"><h3>Devices Up</h3><p>--</p></div>
        <div className="card"><h3>Devices Down</h3><p>--</p></div>
        <div className="card"><h3>Open Incidents</h3><p>--</p></div>
        <div className="card"><h3>Recent Alerts</h3><p>--</p></div>
      </div>
      <p style={{ marginTop: 20 }}>
        Connect this page to <code>/api/monitoring</code> and <code>/api/incidents</code> to show live data.
      </p>
    </div>
  );
}
