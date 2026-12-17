const { Pool } = require('pg');

function createPool(databaseUrl) {
  return new Pool({ connectionString: databaseUrl });
}

async function fetchDevices(pool) {
  const res = await pool.query(
    `SELECT id, name, type, ip_address, status
     FROM devices
     WHERE COALESCE(is_active, true) = true
     ORDER BY id ASC`
  );
  return res.rows;
}

async function closePool(pool) {
  if (pool) await pool.end();
}

module.exports = { createPool, fetchDevices, closePool };
