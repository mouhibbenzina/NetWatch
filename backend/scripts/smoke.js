/**
 * DSI smoke test (requires backend running).
 * Usage: API_BASE=http://localhost:3001/api node scripts/smoke.js
 */
const base = process.env.API_BASE || 'http://localhost:3001/api';

async function check(name, fn) {
  try {
    await fn();
    console.log(`OK  - ${name}`);
  } catch (err) {
    console.error(`ERR - ${name}`);
    console.error(`      ${err.message}`);
    process.exitCode = 1;
  }
}

async function main() {
  await check('health endpoint', async () => {
    const res = await fetch(`${base}/health`);
    const data = await res.json();
    if (!res.ok || data.status !== 'ok') throw new Error(`Unexpected response: ${JSON.stringify(data)}`);
  });

  await check('login rejects bad credentials', async () => {
    const res = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'none@example.com', password: 'wrong' }),
    });
    if (res.status !== 401) throw new Error(`Expected 401, got ${res.status}`);
  });

  console.log('\nSmoke test complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
