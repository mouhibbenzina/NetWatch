let dotenvLoaded = false;
function loadDotenv() {
  if (dotenvLoaded) return;
  dotenvLoaded = true;
  try { require('dotenv').config(); } catch { /* optional in tests/containers */ }
}
loadDotenv();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/netwatch',
  apiBase: process.env.NETWATCH_API_BASE || 'http://localhost:3001/api',
  serviceToken: process.env.MONITORING_SERVICE_TOKEN || '',
  targetSource: String(process.env.MONITOR_TARGET_SOURCE || 'api').toLowerCase(),
  targetsPath: process.env.MONITOR_TARGETS_PATH || '/monitoring/targets',
  intervalMs: Number(process.env.MONITOR_INTERVAL_MS || 60000),
  timeoutMs: Number(process.env.MONITOR_TIMEOUT_MS || 4000),
  concurrency: Math.max(1, Number(process.env.MONITOR_CONCURRENCY || 4)),
  tcpPortsByType: parsePortMap(process.env.MONITOR_TCP_PORTS || ''),
  runOnce: process.env.MONITOR_RUN_ONCE === 'true',
  dryRun: process.env.MONITOR_DRY_RUN === 'true',
};

function parsePortMap(value) {
  const map = {};
  for (const part of String(value).split(',').map((s) => s.trim()).filter(Boolean)) {
    const [type, portStr] = part.split(':').map((s) => s.trim());
    const port = Number(portStr);
    if (type && Number.isInteger(port) && port > 0 && port < 65536) map[type.toLowerCase()] = port;
  }
  return map;
}

function validateConfig(cfg = config) {
  const errors = [];
  if (cfg.targetSource === 'db' && !cfg.databaseUrl) errors.push('DATABASE_URL is required');
  if (!cfg.apiBase) errors.push('NETWATCH_API_BASE is required');
  if (!['api', 'db'].includes(cfg.targetSource)) errors.push('MONITOR_TARGET_SOURCE must be api or db');
  if (cfg.targetSource === 'api' && cfg.nodeEnv === 'production' && !cfg.serviceToken) {
    errors.push('MONITORING_SERVICE_TOKEN is required when MONITOR_TARGET_SOURCE=api in production');
  }
  if (!Number.isFinite(cfg.intervalMs) || cfg.intervalMs < 5000) errors.push('MONITOR_INTERVAL_MS must be >= 5000');
  if (!Number.isFinite(cfg.timeoutMs) || cfg.timeoutMs < 500) errors.push('MONITOR_TIMEOUT_MS must be >= 500');
  return errors;
}

module.exports = { config, parsePortMap, validateConfig };
