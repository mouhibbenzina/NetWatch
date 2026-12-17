const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const LOG_STATUSES = ['UP', 'DOWN', 'TIMEOUT', 'ERROR'];

function requireMonitoringToken(req, res, next) {
  const expected = process.env.MONITORING_SERVICE_TOKEN;
  if (!expected) {
    // Dev mode: allow if no token configured. Set MONITORING_SERVICE_TOKEN in production.
    return next();
  }
  const provided = req.header('x-service-token');
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: 'Invalid or missing monitoring service token' });
  }
  return next();
}

// POST /api/monitoring/logs
// Interface for the monitoring provider (included RSI agent or external component).
// Protected by x-service-token when MONITORING_SERVICE_TOKEN is configured.
router.post('/logs', requireMonitoringToken, async (req, res) => {
  const { device_id, checked_at, status, latency_ms, details } = req.body || {};
  if (!device_id || !checked_at || !status) {
    return res.status(400).json({ error: 'device_id, checked_at, and status are required' });
  }
  if (!LOG_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${LOG_STATUSES.join(', ')}` });
  }

  try {
    const device = await db.query('SELECT id FROM devices WHERE id = $1', [device_id]);
    if (!device.rows[0]) return res.status(404).json({ error: 'Device not found' });

    const result = await db.query(
      `INSERT INTO monitoring_logs (device_id, checked_at, status, latency_ms, details)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [device_id, checked_at, status, latency_ms ?? null, details || null]
    );

    // Update device current status (DSI-side reflection of latest known state)
    const deviceStatus = status === 'UP' ? 'UP' : 'DOWN';
    await db.query('UPDATE devices SET status = $1, updated_at = NOW() WHERE id = $2', [deviceStatus, device_id]);

    // Auto-create an alert on non-UP status (DSI rule; monitoring provider only sends logs)
    if (status !== 'UP') {
      await db.query(
        `INSERT INTO alerts (device_id, type, severity, details)
         VALUES ($1,$2,$3,$4)`,
        [device_id, 'DEVICE_DOWN', status === 'TIMEOUT' ? 'HIGH' : 'CRITICAL', details || `Status: ${status}`]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to store monitoring log', detail: err.message });
  }
});

// GET /api/monitoring/targets
// Service-to-service endpoint for the RSI monitoring agent to discover targets.
router.get('/targets', requireMonitoringToken, async (_req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, type, ip_address, status
       FROM devices
       WHERE ip_address IS NOT NULL AND BTRIM(ip_address) <> ''
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch monitoring targets', detail: err.message });
  }
});

// GET /api/monitoring/logs?device_id=
router.get('/logs', requireAuth, async (req, res) => {
  const { device_id } = req.query;
  try {
    const result = device_id
      ? await db.query('SELECT * FROM monitoring_logs WHERE device_id = $1 ORDER BY checked_at DESC LIMIT 200', [device_id])
      : await db.query('SELECT * FROM monitoring_logs ORDER BY checked_at DESC LIMIT 200');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch monitoring logs', detail: err.message });
  }
});

// GET /api/monitoring/alerts
router.get('/alerts', requireAuth, async (_req, res) => {
  try {
    const result = await db.query('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 200');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch alerts', detail: err.message });
  }
});

// PATCH /api/monitoring/alerts/:id/ack (Admin/Technician)
router.patch('/alerts/:id/ack', requireAuth, async (req, res) => {
  if (!['ADMIN', 'TECHNICIAN'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const result = await db.query(
      `UPDATE alerts SET acknowledged_at = NOW(), acknowledged_by = $1 WHERE id = $2 RETURNING *`,
      [req.user.id, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Alert not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to acknowledge alert', detail: err.message });
  }
});

module.exports = router;
