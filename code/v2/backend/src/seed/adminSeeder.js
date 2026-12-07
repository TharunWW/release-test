const userDataAccess = require('../dataAccess/userDataAccess');
const passwordHasher = require('../utils/passwordHasher');
const config = require('../config/env');

/**
 * Idempotently seed the admin@test.com account (BR-15). The actual temporary-password
 * value/mechanism used on first run is a Release-phase decision (functional design §6) —
 * here we simply use whatever ADMIN_SEED_PASSWORD the environment provides, falling back
 * to a fixed placeholder only so local/dev runs without that var set still boot.
 */
async function seedAdminIfMissing() {
  const existing = await userDataAccess.findByEmail(config.adminSeedEmail);
  if (existing) {
    return existing;
  }

  const seedPassword = config.adminSeedPassword || 'ChangeMe-Admin-123';
  const passwordHash = await passwordHasher.hash(seedPassword);

  const admin = await userDataAccess.create({
    email: config.adminSeedEmail,
    passwordHash,
    role: 'admin',
  });

  // eslint-disable-next-line no-console
  console.log(`Seeded admin account: ${config.adminSeedEmail}`);
  return admin;
}

module.exports = { seedAdminIfMissing };
