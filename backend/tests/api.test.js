const test = require('node:test');
const assert = require('node:assert/strict');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/netwatch';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'ci-jwt-secret';
process.env.MONITORING_SERVICE_TOKEN = process.env.MONITORING_SERVICE_TOKEN || 'ci-monitor-token';
process.env.NODE_ENV = 'test';
process.env.PORT = '0';

const app = require('../src/app');
const { pool } = require('../src/db');

let server;
let baseUrl;

async function request(path, { method = 'GET', token, headers = {}, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
}

async function login(email, password) {
  const res = await request('/api/auth/login', { method: 'POST', body: { email, password } });
  assert.equal(res.status, 200, `login failed for ${email}: ${JSON.stringify(res.data)}`);
  return res.data.token;
}

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('health endpoint is public', async () => {
  const res = await request('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.status, 'ok');
});

test('login rejects invalid credentials', async () => {
  const res = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@netwatch.local', password: 'wrong' },
  });
  assert.equal(res.status, 401);
});

test('devices require authentication', async () => {
  const res = await request('/api/devices');
  assert.equal(res.status, 401);
});

test('employee cannot create device (RBAC)', async () => {
  const token = await login('employee@netwatch.local', 'Admin123!');
  const res = await request('/api/devices', {
    method: 'POST',
    token,
    body: { name: 'RBAC Test Device', type: 'server' },
  });
  assert.equal(res.status, 403);
});

test('admin can create device and employee can read devices', async () => {
  const adminToken = await login('admin@netwatch.local', 'Admin123!');
  const created = await request('/api/devices', {
    method: 'POST',
    token: adminToken,
    body: { name: 'CI Test Switch', type: 'switch', ip_address: '10.10.10.10', location: 'Lab' },
  });
  assert.equal(created.status, 201);
  assert.ok(created.data.id);

  const employeeToken = await login('employee@netwatch.local', 'Admin123!');
  const list = await request('/api/devices', { token: employeeToken });
  assert.equal(list.status, 200);
  assert.ok(list.data.some((d) => d.id === created.data.id));
});

test('employee sees only own incidents (BOLA/list protection)', async () => {
  const adminToken = await login('admin@netwatch.local', 'Admin123!');
  const employeeToken = await login('employee@netwatch.local', 'Admin123!');

  const employeeIncident = await request('/api/incidents', {
    method: 'POST',
    token: employeeToken,
    body: { title: 'Employee incident', description: 'Mine', priority: 'LOW' },
  });
  assert.equal(employeeIncident.status, 201);

  const adminIncident = await request('/api/incidents', {
    method: 'POST',
    token: adminToken,
    body: { title: 'Admin incident', description: 'Not employee', priority: 'HIGH' },
  });
  assert.equal(adminIncident.status, 201);

  const list = await request('/api/incidents', { token: employeeToken });
  assert.equal(list.status, 200);
  assert.ok(list.data.some((i) => i.id === employeeIncident.data.id));
  assert.ok(!list.data.some((i) => i.id === adminIncident.data.id));

  const forbidden = await request(`/api/incidents/${adminIncident.data.id}`, { token: employeeToken });
  assert.equal(forbidden.status, 403);
});

test('monitoring targets require service token when configured', async () => {
  const noToken = await request('/api/monitoring/targets');
  assert.equal(noToken.status, 401);

  const withToken = await request('/api/monitoring/targets', {
    headers: { 'x-service-token': process.env.MONITORING_SERVICE_TOKEN },
  });
  assert.equal(withToken.status, 200);
  assert.ok(Array.isArray(withToken.data));
  assert.ok(withToken.data.every((t) => t.id && t.ip_address));
});

test('monitoring ingest requires service token when configured', async () => {
  const adminToken = await login('admin@netwatch.local', 'Admin123!');
  const device = await request('/api/devices', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Monitor Target', type: 'router', ip_address: '10.10.10.11' },
  });
  assert.equal(device.status, 201);

  const noToken = await request('/api/monitoring/logs', {
    method: 'POST',
    body: { device_id: device.data.id, checked_at: new Date().toISOString(), status: 'UP', latency_ms: 4.2 },
  });
  assert.equal(noToken.status, 401);

  const withToken = await request('/api/monitoring/logs', {
    method: 'POST',
    headers: { 'x-service-token': process.env.MONITORING_SERVICE_TOKEN },
    body: { device_id: device.data.id, checked_at: new Date().toISOString(), status: 'UP', latency_ms: 4.2 },
  });
  assert.equal(withToken.status, 201);
});
