const requiredVars = ['SUPABASE_URL', 'SUPABASE_SERVICE_KEY', 'JWT_SECRET'];

function validateEnv() {
  const missing = requiredVars.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

function getAllowedOrigins() {
  const defaults = ['http://localhost:5500', 'http://localhost:3000'];
  const fromEnv = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [...new Set([...fromEnv, ...defaults])];
}

function getPrimaryFrontendUrl() {
  const fromEnv = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return fromEnv[0] || 'http://localhost:5500';
}

module.exports = {
  validateEnv,
  getAllowedOrigins,
  getPrimaryFrontendUrl
};
