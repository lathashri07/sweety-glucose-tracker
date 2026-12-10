const app = require('./app');
const env = require('./config/env');
const pool = require('./config/db');

const server = app.listen(env.port, () => {
  console.log(`Sweety API listening on http://localhost:${env.port}`);
});

const shutdown = async () => {
  console.log('Shutting down server...');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);