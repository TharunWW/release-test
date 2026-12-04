const createApp = require('./app');
const config = require('./config/env');
const { seedAdminIfMissing } = require('./seed/adminSeeder');

async function start() {
  await seedAdminIfMissing();

  const app = createApp();
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend API listening on port ${config.port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});
