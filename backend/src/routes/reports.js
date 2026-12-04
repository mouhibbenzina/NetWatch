const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/summary (Admin/Technician)
router.get('/summary', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (_req, res) => {
  try {
    const [devices, incidents, alerts] = await Promise.all([
      db.query(`SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'UP')::int AS up,
        COUNT(*) FILTER (WHERE status = 'DOWN')::int AS down,
        COUNT(*) FILTER (WHERE status = 'UNKNOWN')::int AS unknown
      FROM devices`),
      db.query(`SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'OPEN')::int AS open,
        COUNT(*) FILTER (WHERE status = 'IN_PROGRESS')::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'RESOLVED')::int AS resolved,
        COUNT(*) FILTER (WHERE status = 'CLOSED')::int AS closed
      FROM incidents`),
      db.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE acknowledged_at IS NULL)::int AS unacknowledged FROM alerts`),
    ]);

    res.json({
      devices: devices.rows[0],
      incidents: incidents.rows[0],
      alerts: alerts.rows[0],
      generated_at: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate summary report', detail: err.message });
  }
});

function toCsv(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(',')];
  for (const row of rows) lines.push(headers.map((h) => escape(row[h])).join(','));
  return lines.join('\n');
}

// GET /api/reports/incidents.csv (Admin/Technician)
router.get('/incidents.csv', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (_req, res) => {
  try {
    const result = await db.query(
      `SELECT i.id, i.title, i.priority, i.status, i.created_at, i.resolved_at,
              d.name AS device_name, r.name AS reporter_name, a.name AS assignee_name
       FROM incidents i
       LEFT JOIN devices d ON d.id = i.device_id
       LEFT JOIN users r ON r.id = i.reporter_id
       LEFT JOIN users a ON a.id = i.assignee_id
       ORDER BY i.created_at DESC`
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="incidents-report.csv"');
    res.send(toCsv(result.rows));
  } catch (err) {
    res.status(500).json({ error: 'Failed to export incidents CSV', detail: err.message });
  }
});

// GET /api/reports/devices.csv (Admin/Technician)
router.get('/devices.csv', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (_req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, type, ip_address, mac_address, location, owner_name, status, purchase_date, warranty_end
       FROM devices ORDER BY id DESC`
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="devices-report.csv"');
    res.send(toCsv(result.rows));
  } catch (err) {
    res.status(500).json({ error: 'Failed to export devices CSV', detail: err.message });
  }
});

module.exports = router;
