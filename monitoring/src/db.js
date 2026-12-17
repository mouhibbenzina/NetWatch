const { Pool } = require('pg');

function createPool(databaseUrl) {
  return new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
}

async function fetchDevices(pool) {
  const res = await pool.query(
    `SELECT id, name, type, ip_address, status
     FROM devices
     ORDER BY id ASC`
  );
  return res.rows;
}

async function waitForDb(pool, { attempts = 30, delayMs = 2000 } = {}) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr || new Error('Database not ready');
}

async function closePool(pool) {
  if (pool) await pool.end();
}

module.exports = { createPool, fetchDevices, closePool, waitForDb };
