async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchTargetsFromApi({
  apiBase,
  serviceToken,
  targetsPath = '/monitoring/targets',
  fetchImpl = fetch,
  retries = 5,
}) {
  const base = apiBase.replace(/\/$/, '');
  const path = targetsPath.replace(/^\//, '');
  const url = `${base}/${path}`;
  let lastErr;

  for (let attempt = 1; attempt <= retries; attempt++) {
    let res;
    try {
      res = await fetchImpl(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'NetWatch-Monitoring/0.1',
          ...(serviceToken ? { 'x-service-token': serviceToken } : {}),
        },
      });
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      await sleep(500 * attempt);
      continue;
    }

    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }

    if (!res.ok) {
      const message = data && data.error ? data.error : `HTTP ${res.status}`;
      const err = new Error(`Target discovery failed (${res.status}): ${message}`);
      // Auth/config errors will not improve with retries.
      if (res.status === 401 || res.status === 403) throw err;
      if (res.status >= 400 && res.status < 500 && ![408, 429].includes(res.status)) throw err;
      lastErr = err;
    } else if (Array.isArray(data)) {
      return data;
    } else {
      lastErr = new Error('Target discovery returned a non-array response');
      throw lastErr;
    }

    await sleep(500 * attempt);
  }

  throw lastErr || new Error('Target discovery failed');
}

module.exports = { fetchTargetsFromApi };
