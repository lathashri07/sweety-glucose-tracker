const pool = require('../src/config/db');
const env = require('../src/config/env');
const { runMigrations } = require('../src/db/migrate');

let migrated = false;

async function ensureTestDbReady() {
  if (!env.databaseUrl || !env.databaseUrl.includes('test')) {
    throw new Error(
      `Refusing to run destructive test setup on non-test DB: ${env.databaseUrl}`
    );
  }

  if (!migrated) {
    await runMigrations(pool);
    migrated = true;
  }
}

async function resetDatabase() {
  await ensureTestDbReady();
  await pool.query('TRUNCATE TABLE notifications, readings, users RESTART IDENTITY CASCADE');
}

async function closeDatabase() {
  await pool.end();
}

module.exports = {
  pool,
  resetDatabase,
  closeDatabase,
};