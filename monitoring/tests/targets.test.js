const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTargetsFromApi } = require('../src/targets');

function fakeFetchFactory(responses) {
  const calls = [];
  const impl = async () => {
    const r = responses.shift();
    calls.push(r);
    if (r.throw) throw new Error(r.throw);
    return {
      ok: r.status >= 200 && r.status < 300,
      status: r.status,
      text: async () => (typeof r.body === 'string' ? r.body : JSON.stringify(r.body || {})),
    };
  };
  return { impl, calls };
}

test('fetchTargetsFromApi sends service token and returns targets', async () => {
  const targets = [{ id: 1, name: 'Core Router', type: 'router', ip_address: '192.168.1.1' }];
  const { impl } = fakeFetchFactory([{ status: 200, body: targets }]);
  let seen;
  const result = await fetchTargetsFromApi({
    apiBase: 'http://api/api/',
    serviceToken: 'secret',
    fetchImpl: async (url, opts) => {
      seen = { url, opts };
      return impl(url, opts);
    },
  });
  assert.deepEqual(result, targets);
  assert.equal(seen.url, 'http://api/api/monitoring/targets');
  assert.equal(seen.opts.headers['x-service-token'], 'secret');
});

test('fetchTargetsFromApi does not retry auth failures', async () => {
  const { impl, calls } = fakeFetchFactory([{ status: 401, body: { error: 'unauthorized' } }]);
  await assert.rejects(
    fetchTargetsFromApi({ apiBase: 'http://api/api', serviceToken: 'bad', fetchImpl: impl }),
    /unauthorized/
  );
  assert.equal(calls.length, 1);
});

test('fetchTargetsFromApi retries server failures', async () => {
  const { impl, calls } = fakeFetchFactory([
    { status: 500, body: { error: 'server error' } },
    { status: 200, body: [] },
  ]);
  const result = await fetchTargetsFromApi({ apiBase: 'http://api/api', serviceToken: '', fetchImpl: impl });
  assert.deepEqual(result, []);
  assert.equal(calls.length, 2);
});

test('fetchTargetsFromApi retries transient rate-limit failures', async () => {
  const { impl, calls } = fakeFetchFactory([
    { status: 429, body: { error: 'too many requests' } },
    { status: 200, body: [] },
  ]);
  const result = await fetchTargetsFromApi({ apiBase: 'http://api/api', serviceToken: '', fetchImpl: impl, retries: 3 });
  assert.deepEqual(result, []);
  assert.equal(calls.length, 2);
});
