import { useEffect, useState } from 'react';
import { api } from '../api';

function StatCard({ label, value, dot, meta }) {
  return (
    <div className="card stat-card">
      <p className="stat-label">
        <span className={`status-dot ${dot || 'neutral'}`} aria-hidden="true" />
        <span>{label}</span>
      </p>
      <p className="stat-value">{value ?? '—'}</p>
      {meta && <p className="stat-meta">{meta}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/summary')
      .then(setSummary)
      .catch((e) => setError(e.message));
  }, []);

  const devices = summary?.devices || {};
  const incidents = summary?.incidents || {};
  const alerts = summary?.alerts || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Device health, incidents, and alerts across your network.</p>
        </div>
        {summary && (
          <div className="page-meta">
            Updated {new Date(summary.generated_at).toLocaleString()}
          </div>
        )}
      </div>

      {error && <p className="error">Could not load summary: {error}</p>}

      <div className="card-grid">
        <StatCard
          label="Devices up"
          value={devices.up ?? '—'}
          dot="up"
          meta={summary ? `${devices.total ?? 0} total devices` : null}
        />
        <StatCard
          label="Devices down"
          value={devices.down ?? '—'}
          dot="down"
          meta={summary ? `${devices.unknown ?? 0} unknown` : null}
        />
        <StatCard
          label="Open incidents"
          value={incidents.open ?? '—'}
          dot="warn"
          meta={summary ? `${incidents.in_progress ?? 0} in progress` : null}
        />
        <StatCard
          label="Unacknowledged alerts"
          value={alerts.unacknowledged ?? '—'}
          dot={alerts.unacknowledged > 0 ? 'down' : 'neutral'}
          meta={summary ? `${alerts.total ?? 0} total alerts` : null}
        />
      </div>

      <div className="section-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Operations summary</h3>
              <p>Current counts from the DSI system.</p>
            </div>
          </div>
          <dl className="summary-list">
            <div className="summary-row"><dt>Total devices</dt><dd>{devices.total ?? '—'}</dd></div>
            <div className="summary-row"><dt>Devices up</dt><dd>{devices.up ?? '—'}</dd></div>
            <div className="summary-row"><dt>Devices down</dt><dd>{devices.down ?? '—'}</dd></div>
            <div className="summary-row"><dt>Incidents open</dt><dd>{incidents.open ?? '—'}</dd></div>
            <div className="summary-row"><dt>Incidents resolved</dt><dd>{incidents.resolved ?? '—'}</dd></div>
            <div className="summary-row"><dt>Alerts unacknowledged</dt><dd>{alerts.unacknowledged ?? '—'}</dd></div>
          </dl>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Source</h3>
              <p>How this data is produced.</p>
            </div>
          </div>
          <dl className="summary-list">
            <div className="summary-row"><dt>Inventory and tickets</dt><dd>DSI</dd></div>
            <div className="summary-row"><dt>Network checks</dt><dd>External</dd></div>
            <div className="summary-row"><dt>Status updates</dt><dd>Monitoring logs</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
