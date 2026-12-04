const db = require('../db');

async function logAudit({ actorId, action, entityType, entityId = null, details = null }) {
  try {
    await db.query(
      `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [actorId || null, action, entityType, entityId, details ? JSON.stringify(details) : null]
    );
  } catch (err) {
    // Audit logging should not block the main DSI flow.
    console.error('[audit] failed to write audit log', err.message);
  }
}

module.exports = { logAudit };
