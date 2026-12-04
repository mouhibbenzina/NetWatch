const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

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
// Interface for the external networking component (not DSI-owned).
// Protected by x-service-token when MONITORING_SERVICE_TOKEN is configured.
router.post('/logs', requireMonitoringToken, async (req, res) => {
  const { device_id, checked_at, status, latency_ms, details } = req.body || {};
  if (!device_id || !checked_at || !status) {
    return res.status(400).json({ error: 'device_id, checked_at, and status are required' });
  }

  try {
    const result = await db.query(
      `INSERT INTO monitoring_logs (device_id, checked_at, status, latency_ms, details)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [device_id, checked_at, status, latency_ms ?? null, details || null]
    );

    // Update device current status (DSI-side reflection of latest known state)
    await db.query('UPDATE devices SET status = $1, updated_at = NOW() WHERE id = $2', [status === 'UP' ? 'UP' : 'DOWN', device_id]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to store monitoring log', detail: err.message });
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

module.exports = router;
