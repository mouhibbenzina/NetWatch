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

module.exports = router;
