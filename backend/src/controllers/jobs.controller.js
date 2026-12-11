const AppError = require('../utils/AppError');
const { getTodayDateString, isValidDateString } = require('../utils/date.util');
const { enqueueDailyReminder } = require('../jobs/reminder.queue');

async function triggerDailyReminder(req, res, next) {
  try {
    const rawDate = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
    const date = rawDate || getTodayDateString();

    if (!isValidDateString(date)) {
      throw new AppError(400, 'Please enter a valid date in YYYY-MM-DD format.');
    }

    const job = await enqueueDailyReminder(date);
    if (!job) {
      throw new AppError(503, 'Redis is not configured for background jobs.');
    }

    return res.status(202).json({
      status: 'queued',
      jobId: job.id,
      date,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { triggerDailyReminder };