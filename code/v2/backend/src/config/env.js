require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const config = {
  port: parseInt(process.env.PORT, 10) || 4000,
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  adminSeedEmail: (process.env.ADMIN_SEED_EMAIL || 'admin@test.com').toLowerCase(),
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || null,
};

module.exports = config;
