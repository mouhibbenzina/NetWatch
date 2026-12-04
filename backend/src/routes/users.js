const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();
const ROLES = ['ADMIN', 'TECHNICIAN', 'EMPLOYEE'];

// GET /api/users (Admin)
router.get('/', requireAuth, requireRole('ADMIN'), async (_req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users', detail: err.message });
  }
});

// POST /api/users (Admin)
router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'name, email, password, role are required' });
  }
  if (!ROLES.includes(role)) return res.status(400).json({ error: `role must be one of: ${ROLES.join(', ')}` });
  if (String(password).length < 8) return res.status(400).json({ error: 'password must be at least 8 characters' });

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1,$2,$3,$4)
       RETURNING id, name, email, role, is_active, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, role]
    );
    await logAudit({ actorId: req.user.id, action: 'user.create', entityType: 'user', entityId: result.rows[0].id, details: { email: result.rows[0].email, role } });
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Failed to create user', detail: err.message });
  }
});

// PATCH /api/users/:id (Admin) - update role / active status
router.patch('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { role, is_active, name } = req.body || {};
  if (role && !ROLES.includes(role)) return res.status(400).json({ error: `role must be one of: ${ROLES.join(', ')}` });
  try {
    const result = await db.query(
      `UPDATE users SET
        role = COALESCE($1, role),
        is_active = COALESCE($2, is_active),
        name = COALESCE($3, name),
        updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role, is_active, created_at`,
      [role, typeof is_active === 'boolean' ? is_active : null, name, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
    await logAudit({ actorId: req.user.id, action: 'user.update', entityType: 'user', entityId: result.rows[0].id, details: { role, is_active, name } });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user', detail: err.message });
  }
});

module.exports = router;
