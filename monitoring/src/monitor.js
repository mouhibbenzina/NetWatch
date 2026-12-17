const { pingHost, checkTcpPort, checkHttp } = require('./checks');

const DEFAULT_TCP_PORTS = {
  router: 80,
  switch: 80,
  server: 443,
  printer: 9100,
  access_point: 80,
  pc: 445,
};

function pickTcpPort(device, tcpPortsByType = {}) {
  if (device.monitor_port) return Number(device.monitor_port);
  const type = String(device.type || '').toLowerCase();
  return tcpPortsByType[type] || DEFAULT_TCP_PORTS[type] || null;
}

function buildHttpUrl(device) {
  if (device.monitor_url) return device.monitor_url;
  const type = String(device.type || '').toLowerCase();
  if (!['router', 'switch', 'server', 'access_point'].includes(type)) return null;
  if (!device.ip_address) return null;
  return `http://${device.ip_address}`;
}

async function checkDevice(device, options = {}) {
  const timeoutMs = options.timeoutMs || 4000;
  const tcpPortsByType = options.tcpPortsByType || {};
  const ip = device.ip_address;
  const checkedAt = new Date().toISOString();

  if (!ip) {
    return {
      device_id: device.id,
      checked_at: checkedAt,
      status: 'ERROR',
      latency_ms: null,
      details: 'No IP address configured for device',
      checks: [],
    };
  }

  const checks = [];
  const ping = await pingHost(ip, timeoutMs);
  checks.push({ kind: 'ping', ...ping });

  let overallOk = ping.ok;
  let latencyMs = ping.latencyMs;

  const port = pickTcpPort(device, tcpPortsByType);
  if (port) {
    const tcp = await checkTcpPort(ip, port, timeoutMs);
    checks.push({ kind: 'tcp', port, ...tcp });
    overallOk = overallOk || tcp.ok;
    if (latencyMs == null) latencyMs = tcp.latencyMs;
  }

  const url = buildHttpUrl(device);
  if (url) {
    const http = await checkHttp(url, timeoutMs);
    checks.push({ kind: 'http', url, ...http });
    overallOk = overallOk || http.ok;
    if (latencyMs == null) latencyMs = http.latencyMs;
  }

  // Conservative status: any success => UP. If all failed, distinguish timeout vs down.
  let status = 'UP';
  let details = checks.map((c) => `${c.kind}: ${c.ok ? 'ok' : 'fail'} (${c.details})`).join(' | ');
  if (!overallOk) {
    const allTimeout = checks.length > 0 && checks.every((c) => /timeout/i.test(c.details || ''));
    status = allTimeout ? 'TIMEOUT' : 'DOWN';
  }

  return {
    device_id: device.id,
    checked_at: checkedAt,
    status,
    latency_ms: latencyMs == null ? null : Number(latencyMs.toFixed(2)),
    details: details.slice(0, 1000),
    checks,
  };
}

module.exports = { checkDevice, pickTcpPort, buildHttpUrl, DEFAULT_TCP_PORTS };
