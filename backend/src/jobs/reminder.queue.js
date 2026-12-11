const { Queue } = require('bullmq');
const { createBullConnection } = require('../config/redis');
const { getTodayDateString } = require('../utils/date.util');

const REMINDER_QUEUE_NAME = 'daily-reminders';
let reminderQueue = null;

function getReminderQueue() {
  if (reminderQueue) return reminderQueue;

  const connection = createBullConnection();
  if (!connection) return null;

  reminderQueue = new Queue(REMINDER_QUEUE_NAME, { connection });
  return reminderQueue;
}

async function enqueueDailyReminder(date = getTodayDateString()) {
  const queue = getReminderQueue();
  if (!queue) {
    return null;
  }

  const job = await queue.add(
    'send-daily-reminders',
    { date },
    { removeOnComplete: 50, removeOnFail: 50 }
  );

  return job;
}

async function scheduleDailyReminderCron() {
  const queue = getReminderQueue();
  if (!queue) return null;

  // Repeats daily at 20:00 server time
  await queue.upsertJobScheduler(
    'daily-reminder-8pm',
    { pattern: '0 20 * * *' },
    {
      name: 'send-daily-reminders',
      data: {},
      opts: { removeOnComplete: 50, removeOnFail: 50 },
    }
  );
}

module.exports = {
  REMINDER_QUEUE_NAME,
  getReminderQueue,
  enqueueDailyReminder,
  scheduleDailyReminderCron,
};