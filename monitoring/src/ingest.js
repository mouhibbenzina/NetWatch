async function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function postMonitoringLog({ apiBase, serviceToken, payload, fetchImpl = fetch, retries = 3 }) {
  const url = `${apiBase.replace(/\/$/, '')}/monitoring/logs`;
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    let res;
    try {
      res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'NetWatch-Monitoring/0.1',
          ...(serviceToken ? { 'x-service-token': serviceToken } : {}),
        },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      await sleep(500 * attempt);
      continue;
    }

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    if (!res.ok) {
      const msg = data && data.error ? data.error : `HTTP ${res.status}`;
      const err = new Error(`Monitoring ingest failed (${res.status}): ${msg}`);
      // Do not retry auth/validation errors.
      if (res.status >= 400 && res.status < 500 && ![408, 429].includes(res.status)) throw err;
      lastErr = err;
    } else {
      return data;
    }
    await sleep(500 * attempt);
  }
  throw lastErr || new Error('Monitoring ingest failed');
}

module.exports = { postMonitoringLog };
