const { Worker } = require('bullmq');
const pool = require('../config/db');
const { createBullConnection } = require('../config/redis');
const { getTodayDateString } = require('../utils/date.util');
const { REMINDER_QUEUE_NAME, scheduleDailyReminderCron } = require('./reminder.queue');
const { processDailyReminders } = require('./reminder.service');

const connection = createBullConnection();
if (!connection) {
  console.error('REDIS_URL is required to run the BullMQ worker.');
  process.exit(1);
}

const worker = new Worker(
  REMINDER_QUEUE_NAME,
  async (job) => {
    const targetDate = job.data?.date || getTodayDateString();
    return processDailyReminders(targetDate);
  },
  { connection }
);

worker.on('completed', (job, result) => {
  console.log(
    `[BullMQ] Job ${job.id} (${job.name}) completed: reminded ${result.totalReminded} user(s) for ${result.date}.`
  );
});

worker.on('failed', (job, err) => {
  console.error(`[BullMQ] Job ${job?.id} failed:`, err.message);
});

scheduleDailyReminderCron()
  .then(() => {
    console.log('Sweety BullMQ reminder worker is listening (cron: 0 20 * * *)...');
  })
  .catch((err) => {
    console.error('Failed to register daily reminder cron:', err.message);
  });

const shutdown = async () => {
  console.log('Shutting down BullMQ worker...');
  await worker.close();
  await connection.quit().catch(() => connection.disconnect());
  await pool.end();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);