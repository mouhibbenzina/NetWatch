const required = ['DATABASE_URL', 'JWT_SECRET'];

function loadConfig() {
  const config = {
    port: Number(process.env.PORT || 3001),
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    monitoringServiceToken: process.env.MONITORING_SERVICE_TOKEN || '',
    nodeEnv: process.env.NODE_ENV || 'development',
  };

  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0 && config.nodeEnv === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  if (missing.length > 0) {
    console.warn(`[config] Missing env vars (ok for dev): ${missing.join(', ')}`);
  }

  return config;
}

module.exports = { loadConfig };
