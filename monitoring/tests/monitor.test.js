const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePortMap, validateConfig } = require('../src/config');
const { pickTcpPort, buildHttpUrl } = require('../src/monitor');
const { parsePingLatency } = require('../src/checks');

test('parsePortMap parses type:port pairs', () => {
  assert.deepEqual(parsePortMap('router:80, server:443, bad:x, printer:9100'), { router: 80, server: 443, printer: 9100 });
});

test('validateConfig rejects unknown target source', () => {
  const errors = validateConfig({
    databaseUrl: 'postgres://x',
    apiBase: 'http://api/api',
    targetSource: 'magic',
    nodeEnv: 'test',
    intervalMs: 60000,
    timeoutMs: 4000,
  });
  assert.ok(errors.some((e) => e.includes('MONITOR_TARGET_SOURCE')));
});

test('parsePingLatency parses common outputs', () => {
  assert.equal(parsePingLatency('Reply from 1.1.1.1: bytes=32 time=14ms TTL=57'), 14);
  assert.equal(parsePingLatency('time=12.5 ms'), 12.5);
});

test('pickTcpPort uses monitor_port then type mapping', () => {
  assert.equal(pickTcpPort({ type: 'server', monitor_port: 2222 }, { server: 443 }), 2222);
  assert.equal(pickTcpPort({ type: 'server' }, { server: 443 }), 443);
  assert.equal(pickTcpPort({ type: 'unknown' }, {}), null);
});

test('buildHttpUrl builds URL for web-managed devices', () => {
  assert.equal(buildHttpUrl({ type: 'router', ip_address: '192.168.1.1' }), 'http://192.168.1.1');
  assert.equal(buildHttpUrl({ type: 'printer', ip_address: '192.168.1.50' }), null);
});
