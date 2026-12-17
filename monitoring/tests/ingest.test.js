const test = require('node:test');
const assert = require('node:assert/strict');
const { postMonitoringLog } = require('../src/ingest');

function fakeFetchFactory(responses) {
  const calls = [];
  const impl = async () => {
    const r = responses.shift();
    calls.push(r);
    if (r.throw) throw new Error(r.throw);
    return {
      ok: r.status >= 200 && r.status < 300,
      status: r.status,
      text: async () => JSON.stringify(r.body || { error: `HTTP ${r.status}` }),
    };
  };
  return { impl, calls };
}

test('postMonitoringLog sends service token and payload', async () => {
  const { impl, calls } = fakeFetchFactory([{ status: 201, body: { id: 1 } }]);
  let seen;
  const data = await postMonitoringLog({
    apiBase: 'http://api/api/',
    serviceToken: 'secret',
    payload: { device_id: 1, status: 'UP' },
    fetchImpl: async (url, opts) => { seen = { url, opts }; return impl(url, opts); },
  });
  assert.equal(data.id, 1);
  assert.equal(seen.url, 'http://api/api/monitoring/logs');
  assert.equal(seen.opts.headers['x-service-token'], 'secret');
  assert.equal(JSON.parse(seen.opts.body).device_id, 1);
});

test('postMonitoringLog does not retry 400 validation errors', async () => {
  const { impl, calls } = fakeFetchFactory([{ status: 400, body: { error: 'bad request' } }]);
  await assert.rejects(
    postMonitoringLog({ apiBase: 'http://api/api', serviceToken: '', payload: {}, fetchImpl: impl }),
    /bad request/
  );
  assert.equal(calls.length, 1);
});

test('postMonitoringLog retries 500 failures', async () => {
  const { impl, calls } = fakeFetchFactory([
    { status: 500, body: { error: 'server error' } },
    { status: 201, body: { id: 2 } },
  ]);
  const data = await postMonitoringLog({ apiBase: 'http://api/api', serviceToken: '', payload: {}, fetchImpl: impl });
  assert.equal(data.id, 2);
  assert.equal(calls.length, 2);
});
