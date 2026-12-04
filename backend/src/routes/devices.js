const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();
const DEVICE_STATUSES = ['UP', 'DOWN', 'UNKNOWN', 'MAINTENANCE'];

// GET /api/devices
router.get('/', requireAuth, async (req, res) => {
  const { status, type, location } = req.query;
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
  const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
  const conditions = [];
  const values = [];
  if (status) { values.push(status); conditions.push(`status = $${values.length}`); }
  if (type) { values.push(type); conditions.push(`type = $${values.length}`); }
  if (location) { values.push(location); conditions.push(`location ILIKE $${values.length}`); values[values.length - 1] = `%${location}%`; }
  if (req.query.q) { values.push(`%${req.query.q}%`); conditions.push(`(name ILIKE $${values.length} OR ip_address ILIKE $${values.length} OR owner_name ILIKE $${values.length})`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  values.push(limit, offset);
  try {
    const result = await db.query(
      `SELECT * FROM devices ${where} ORDER BY id DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch devices', detail: err.message });
  }
});

// POST /api/devices (Admin)
router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, type, ip_address, mac_address, location, owner_name, status, purchase_date, warranty_end } = req.body || {};
  if (!name || !type) return res.status(400).json({ error: 'name and type are required' });
  if (status && !DEVICE_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${DEVICE_STATUSES.join(', ')}` });
  }

  try {
    const result = await db.query(
      `INSERT INTO devices (name, type, ip_address, mac_address, location, owner_name, status, purchase_date, warranty_end)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [name.trim(), type.trim(), ip_address || null, mac_address || null, location || null, owner_name || null, status || 'UNKNOWN', purchase_date || null, warranty_end || null]
    );
    await logAudit({ actorId: req.user.id, action: 'device.create', entityType: 'device', entityId: result.rows[0].id, details: { name, type } });
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Device IP or MAC already exists' });
    res.status(500).json({ error: 'Failed to create device', detail: err.message });
  }
});

// GET /api/devices/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM devices WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Device not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch device', detail: err.message });
  }
});

// PUT /api/devices/:id (Admin)
router.put('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, type, ip_address, mac_address, location, owner_name, status, purchase_date, warranty_end } = req.body || {};
  if (status && !DEVICE_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${DEVICE_STATUSES.join(', ')}` });
  }
  try {
    const result = await db.query(
      `UPDATE devices SET
        name = COALESCE($1, name),
        type = COALESCE($2, type),
        ip_address = COALESCE($3, ip_address),
        mac_address = COALESCE($4, mac_address),
        location = COALESCE($5, location),
        owner_name = COALESCE($6, owner_name),
        status = COALESCE($7, status),
        purchase_date = COALESCE($8, purchase_date),
        warranty_end = COALESCE($9, warranty_end),
        updated_at = NOW()
       WHERE id = $10 RETURNING *`,
      [name, type, ip_address, mac_address, location, owner_name, status, purchase_date, warranty_end, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Device not found' });
    await logAudit({ actorId: req.user.id, action: 'device.update', entityType: 'device', entityId: result.rows[0].id, details: { status } });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Device IP or MAC already exists' });
    res.status(500).json({ error: 'Failed to update device', detail: err.message });
  }
});

// DELETE /api/devices/:id (Admin)
router.delete('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const result = await db.query('DELETE FROM devices WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Device not found' });
    await logAudit({ actorId: req.user.id, action: 'device.delete', entityType: 'device', entityId: result.rows[0].id });
    res.json({ deleted: true, id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete device', detail: err.message });
  }
});

module.exports = router;
