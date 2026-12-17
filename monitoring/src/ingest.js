async function postMonitoringLog({ apiBase, serviceToken, payload, fetchImpl = fetch }) {
  const res = await fetchImpl(`${apiBase.replace(/\/$/, '')}/monitoring/logs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(serviceToken ? { 'x-service-token': serviceToken } : {}),
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const msg = data && data.error ? data.error : `HTTP ${res.status}`;
    throw new Error(`Monitoring ingest failed (${res.status}): ${msg}`);
  }
  return data;
}

module.exports = { postMonitoringLog };
