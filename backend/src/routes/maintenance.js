const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/maintenance?device_id=
router.get('/', requireAuth, async (req, res) => {
  const { device_id } = req.query;
  try {
    const result = device_id
      ? await db.query('SELECT * FROM maintenance WHERE device_id = $1 ORDER BY maintenance_date DESC', [device_id])
      : await db.query('SELECT * FROM maintenance ORDER BY maintenance_date DESC LIMIT 200');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch maintenance records', detail: err.message });
  }
});

// POST /api/maintenance (Admin/Technician)
router.post('/', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (req, res) => {
  const { device_id, maintenance_date, action, notes } = req.body || {};
  if (!device_id || !maintenance_date || !action) {
    return res.status(400).json({ error: 'device_id, maintenance_date, and action are required' });
  }
  try {
    const result = await db.query(
      `INSERT INTO maintenance (device_id, technician_id, maintenance_date, action, notes)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [device_id, req.user.id, maintenance_date, action, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create maintenance record', detail: err.message });
  }
});

module.exports = router;
