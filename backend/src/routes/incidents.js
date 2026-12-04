const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/incidents
router.get('/', requireAuth, async (req, res) => {
  try {
    const isEmployee = req.user.role === 'EMPLOYEE';
    const query = isEmployee
      ? 'SELECT * FROM incidents WHERE reporter_id = $1 ORDER BY created_at DESC'
      : 'SELECT * FROM incidents ORDER BY created_at DESC';
    const params = isEmployee ? [req.user.id] : [];
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch incidents', detail: err.message });
  }
});

// POST /api/incidents
router.post('/', requireAuth, async (req, res) => {
  const { device_id, title, description, priority } = req.body || {};
  if (!title || !description) return res.status(400).json({ error: 'title and description are required' });

  try {
    const result = await db.query(
      `INSERT INTO incidents (reporter_id, device_id, title, description, priority, status)
       VALUES ($1,$2,$3,$4,$5,'OPEN') RETURNING *`,
      [req.user.id, device_id || null, title, description, priority || 'MEDIUM']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create incident', detail: err.message });
  }
});

// PATCH /api/incidents/:id (Admin/Technician)
router.patch('/:id', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (req, res) => {
  const { assignee_id, status, priority, title, description } = req.body || {};
  const resolvedAt = status === 'RESOLVED' ? new Date().toISOString() : null;

  try {
    const result = await db.query(
      `UPDATE incidents SET
        assignee_id = COALESCE($1, assignee_id),
        status = COALESCE($2, status),
        priority = COALESCE($3, priority),
        title = COALESCE($4, title),
        description = COALESCE($5, description),
        resolved_at = CASE WHEN $2 = 'RESOLVED' THEN COALESCE(resolved_at, $6::timestamptz) ELSE resolved_at END,
        updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [assignee_id, status, priority, title, description, resolvedAt, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Incident not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update incident', detail: err.message });
  }
});

module.exports = router;
