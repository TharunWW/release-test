require('dotenv').config();

const { getDb } = require('./config/db');
const { migrate } = require('./db/migrate');
const { createApp } = require('./app');

const db = getDb();
migrate(db);

const app = createApp(db);
const port = process.env.PORT || 5000;

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Leave Management backend listening on port ${port}`);
});
