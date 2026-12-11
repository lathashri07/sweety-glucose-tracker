const pool = require('../config/db');
const { getTodayDateString } = require('../utils/date.util');

async function findUsersNeedingReminder(date = getTodayDateString()) {
  const { rows } = await pool.query(
    `SELECT
       u.id AS user_id,
       u.name,
       u.email,
       COUNT(r.id)::int AS reading_count
     FROM users u
     LEFT JOIN readings r
       ON r.user_id = u.id
      AND r.reading_date = $1
     GROUP BY u.id, u.name, u.email
     HAVING COUNT(r.id) < 4
     ORDER BY u.id ASC`,
    [date]
  );

  return rows.map((row) => ({
    userId: row.user_id,
    name: row.name,
    email: row.email,
    readingCount: row.reading_count,
    remaining: 4 - row.reading_count,
    date,
  }));
}

async function processDailyReminders(date = getTodayDateString()) {
  const reminders = await findUsersNeedingReminder(date);

  for (const item of reminders) {
    console.log(
      `[DailyReminder] ${item.date} | ${item.name} <${item.email}> has ${item.readingCount}/4 readings logged (${item.remaining} remaining).`
    );
  }

  if (reminders.length === 0) {
    console.log(`[DailyReminder] ${date} | All users have logged 4/4 readings.`);
  }

  return {
    date,
    totalReminded: reminders.length,
    reminders,
  };
}

module.exports = {
  findUsersNeedingReminder,
  processDailyReminders,
};