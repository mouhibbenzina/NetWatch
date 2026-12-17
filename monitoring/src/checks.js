const net = require('net');
const { execFile } = require('child_process');

function execFileAsync(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { ...options }, (error, stdout, stderr) => {
      if (error) {
        error.stdout = stdout;
        error.stderr = stderr;
        return reject(error);
      }
      resolve({ stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

function parsePingLatency(output) {
  const text = String(output || '');
  const ms = text.match(/(?:time[=<]|temps[=<])\s*(\d+(?:[\.,]\d+)?)/i);
  if (ms) return Number(ms[1].replace(',', '.'));
  const avg = text.match(/Average\s*=\s*(\d+)/i) || text.match(/moyenne\s*=\s*(\d+)/i) || text.match(/=\s*[^/]+\/([^/]+)\//);
  if (avg) return Number(String(avg[1]).replace(',', '.'));
  return null;
}

async function pingHost(host, timeoutMs = 4000) {
  const isWindows = process.platform === 'win32';
  const args = isWindows ? ['-n', '1', '-w', String(timeoutMs), host] : ['-c', '1', '-W', String(Math.max(1, Math.ceil(timeoutMs / 1000))), host];
  const started = Date.now();
  try {
    const { stdout } = await execFileAsync('ping', args, { timeout: timeoutMs + 1500, windowsHide: true });
    return { ok: true, latencyMs: parsePingLatency(stdout) ?? (Date.now() - started), details: 'Ping reply received' };
  } catch (err) {
    const output = `${err.stdout || ''}\n${err.stderr || ''}`.trim();
    return { ok: false, latencyMs: null, details: output.split('\n').filter(Boolean).slice(-1)[0] || err.message || 'Ping failed' };
  }
}

async function checkTcpPort(host, port, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    const started = Date.now();
    const finish = (result) => {
      if (settled) return;
      settled = true;
      try { socket.destroy(); } catch {}
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish({ ok: true, latencyMs: Date.now() - started, details: `TCP port ${port} open` }));
    socket.once('timeout', () => finish({ ok: false, latencyMs: null, details: `TCP port ${port} timeout` }));
    socket.once('error', (err) => finish({ ok: false, latencyMs: null, details: `TCP port ${port} error: ${err.code || err.message}` }));
    socket.connect(port, host);
  });
}

async function checkHttp(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal, redirect: 'follow' });
    const latencyMs = Date.now() - started;
    const ok = res.status >= 200 && res.status < 500;
    return { ok, latencyMs, details: `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, latencyMs: null, details: `HTTP error: ${err.name === 'AbortError' ? 'timeout' : err.message}` };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { pingHost, checkTcpPort, checkHttp, parsePingLatency, execFileAsync };
