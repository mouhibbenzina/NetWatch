const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// GET /api/incidents
router.get('/', requireAuth, async (req, res) => {
  try {
    const isEmployee = req.user.role === 'EMPLOYEE';
    const filters = [];
    const params = [];
    if (isEmployee) { params.push(req.user.id); filters.push(`reporter_id = $${params.length}`); }
    if (req.query.status) { params.push(req.query.status); filters.push(`status = $${params.length}`); }
    if (req.query.priority) { params.push(req.query.priority); filters.push(`priority = $${params.length}`); }
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const result = await db.query(`SELECT * FROM incidents ${where} ORDER BY created_at DESC`, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch incidents', detail: err.message });
  }
});

// GET /api/incidents/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM incidents WHERE id = $1', [req.params.id]);
    const incident = result.rows[0];
    if (!incident) return res.status(404).json({ error: 'Incident not found' });
    if (req.user.role === 'EMPLOYEE' && incident.reporter_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(incident);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch incident', detail: err.message });
  }
});

// POST /api/incidents
router.post('/', requireAuth, async (req, res) => {
  const { device_id, title, description, priority } = req.body || {};
  if (!title || !description) return res.status(400).json({ error: 'title and description are required' });
  if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ error: `priority must be one of: ${PRIORITIES.join(', ')}` });

  try {
    const result = await db.query(
      `INSERT INTO incidents (reporter_id, device_id, title, description, priority, status)
       VALUES ($1,$2,$3,$4,$5,'OPEN') RETURNING *`,
      [req.user.id, device_id || null, title.trim(), description.trim(), priority || 'MEDIUM']
    );
    await logAudit({ actorId: req.user.id, action: 'incident.create', entityType: 'incident', entityId: result.rows[0].id, details: { priority: result.rows[0].priority } });
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create incident', detail: err.message });
  }
});

// PATCH /api/incidents/:id (Admin/Technician)
router.patch('/:id', requireAuth, requireRole('ADMIN', 'TECHNICIAN'), async (req, res) => {
  const { assignee_id, status, priority, title, description } = req.body || {};
  if (status && !STATUSES.includes(status)) return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` });
  if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ error: `priority must be one of: ${PRIORITIES.join(', ')}` });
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
    await logAudit({ actorId: req.user.id, action: 'incident.update', entityType: 'incident', entityId: result.rows[0].id, details: { status, priority, assignee_id } });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update incident', detail: err.message });
  }
});

// GET /api/incidents/:id/comments
router.get('/:id/comments', requireAuth, async (req, res) => {
  try {
    const incident = await db.query('SELECT id, reporter_id FROM incidents WHERE id = $1', [req.params.id]);
    if (!incident.rows[0]) return res.status(404).json({ error: 'Incident not found' });
    if (req.user.role === 'EMPLOYEE' && incident.rows[0].reporter_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const result = await db.query(
      `SELECT c.*, u.name AS author_name, u.role AS author_role
       FROM incident_comments c JOIN users u ON u.id = c.author_id
       WHERE c.incident_id = $1 ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments', detail: err.message });
  }
});

// POST /api/incidents/:id/comments
router.post('/:id/comments', requireAuth, async (req, res) => {
  const { comment } = req.body || {};
  if (!comment || !comment.trim()) return res.status(400).json({ error: 'comment is required' });
  try {
    const incident = await db.query('SELECT id, reporter_id FROM incidents WHERE id = $1', [req.params.id]);
    if (!incident.rows[0]) return res.status(404).json({ error: 'Incident not found' });
    if (req.user.role === 'EMPLOYEE' && incident.rows[0].reporter_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const result = await db.query(
      `INSERT INTO incident_comments (incident_id, author_id, comment)
       VALUES ($1,$2,$3) RETURNING *`,
      [req.params.id, req.user.id, comment.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create comment', detail: err.message });
  }
});

module.exports = router;
