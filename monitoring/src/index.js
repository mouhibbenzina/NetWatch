const { config, validateConfig } = require('./config');
const { createPool, fetchDevices, closePool, waitForDb } = require('./db');
const { checkDevice } = require('./monitor');
const { postMonitoringLog } = require('./ingest');
const { fetchTargetsFromApi } = require('./targets');

function log(level, msg, extra = {}) {
  const payload = { ts: new Date().toISOString(), level, msg, ...extra };
  const line = JSON.stringify(payload);
  if (level === 'error') console.error(line);
  else console.log(line);
}

async function loadTargets(cfg, pool) {
  if (cfg.targetSource === 'api') {
    const targets = await fetchTargetsFromApi({
      apiBase: cfg.apiBase,
      serviceToken: cfg.serviceToken,
      targetsPath: cfg.targetsPath,
    });
    return targets.map((t) => ({
      id: t.id,
      name: t.name || `Device ${t.id}`,
      type: t.type || 'unknown',
      ip_address: t.ip_address || null,
      status: t.status || 'UNKNOWN',
    }));
  }
  if (!pool) throw new Error('Database pool is required for MONITOR_TARGET_SOURCE=db');
  return fetchDevices(pool);
}

async function runOnce(pool, cfg) {
  const devices = await loadTargets(cfg, pool);
  log('info', 'devices_loaded', { count: devices.length, source: cfg.targetSource });

  const results = [];
  let index = 0;
  const workerCount = Math.min(cfg.concurrency, Math.max(devices.length, 1));
  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const i = index++;
      if (i >= devices.length) break;
      const device = devices[i];
      try {
        const result = await checkDevice(device, { timeoutMs: cfg.timeoutMs, tcpPortsByType: cfg.tcpPortsByType });
        results.push(result);
        log('info', 'device_checked', {
          device_id: device.id,
          name: device.name,
          ip: device.ip_address,
          status: result.status,
          latency_ms: result.latency_ms,
        });
        if (!cfg.dryRun) {
          await postMonitoringLog({
            apiBase: cfg.apiBase,
            serviceToken: cfg.serviceToken,
            payload: {
              device_id: result.device_id,
              checked_at: result.checked_at,
              status: result.status,
              latency_ms: result.latency_ms,
              details: result.details,
            },
          });
        } else {
          log('info', 'dry_run_skip_ingest', { device_id: device.id });
        }
      } catch (err) {
        log('error', 'device_check_failed', { device_id: device.id, name: device.name, error: err.message });
      }
    }
  });
  await Promise.all(workers);

  const summary = results.reduce((acc, r) => {
    acc.total += 1;
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, { total: 0, UP: 0, DOWN: 0, TIMEOUT: 0, ERROR: 0 });
  log('info', 'run_complete', summary);
  return summary;
}

async function main() {
  const errors = validateConfig(config);
  if (errors.length) {
    log('error', 'invalid_config', { errors });
    process.exit(1);
  }

  log('info', 'monitor_start', {
    apiBase: config.apiBase,
    targetSource: config.targetSource,
    targetsPath: config.targetsPath,
    intervalMs: config.intervalMs,
    timeoutMs: config.timeoutMs,
    concurrency: config.concurrency,
    dryRun: config.dryRun,
    runOnce: config.runOnce,
  });

  const pool = config.targetSource === 'db' ? createPool(config.databaseUrl) : null;
  if (pool) {
    await waitForDb(pool);
    log('info', 'db_ready');
  }

  let running = false;
  const tick = async () => {
    if (running) {
      log('warn', 'skip_tick_previous_run_active');
      return;
    }
    running = true;
    try {
      await runOnce(pool, config);
    } catch (err) {
      log('error', 'run_failed', { error: err.message });
    } finally {
      running = false;
    }
  };

  await tick();
  if (config.runOnce) {
    if (pool) await closePool(pool);
    return;
  }

  const timer = setInterval(tick, config.intervalMs);
  const shutdown = async (signal) => {
    log('info', 'shutdown', { signal });
    clearInterval(timer);
    if (pool) await closePool(pool);
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  main().catch((err) => {
    log('error', 'fatal', { error: err.message, stack: err.stack });
    process.exit(1);
  });
}

module.exports = { runOnce, loadTargets };
