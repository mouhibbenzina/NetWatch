require('dotenv').config();
const app = require('./app');
const { pool } = require('./db');

const port = Number(process.env.PORT || 3001);
const server = app.listen(port, () => {
  console.log(`NetWatch DSI backend listening on port ${port}`);
});

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down...`);
  server.close(async () => {
    try {
      await pool.end();
      console.log('Database pool closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
