const pool = require('../config/db');
const { SLOTS } = require('../constants/slots');
const { getTodayDateString } = require('../utils/date.util');

async function findUsersNeedingReminder(date = getTodayDateString()) {
  const { rows } = await pool.query(
    `SELECT
       u.id AS user_id,
       u.name,
       u.email,
       COUNT(r.id)::int AS reading_count,
       COALESCE(ARRAY_AGG(r.slot) FILTER (WHERE r.slot IS NOT NULL), '{}') AS logged_slots
     FROM users u
     LEFT JOIN readings r
       ON r.user_id = u.id
      AND r.reading_date = $1
     GROUP BY u.id, u.name, u.email
     HAVING COUNT(r.id) < 4
     ORDER BY u.id ASC`,
    [date]
  );

  return rows.map((row) => {
    const loggedSet = new Set(row.logged_slots || []);
    const missingSlotLabels = SLOTS.filter((s) => !loggedSet.has(s.key)).map(
      (s) => s.label
    );

    return {
      userId: row.user_id,
      name: row.name,
      email: row.email,
      readingCount: row.reading_count,
      remaining: 4 - row.reading_count,
      missingSlotLabels,
      date,
    };
  });
}

async function saveReminderNotification(item) {
  const title = `Daily Check-in (${item.readingCount}/4 logged)`;
  const missingText =
    item.missingSlotLabels.length > 0
      ? ` Still open: ${item.missingSlotLabels.join(', ')}.`
      : '';
  const message = `Hi ${item.name}! You've logged ${item.readingCount}/4 glucose readings for ${item.date}.${missingText}`;

  await pool.query(
    `INSERT INTO notifications (
       user_id, reminder_date, title, message, reading_count, remaining_count, is_read
     )
     VALUES ($1, $2, $3, $4, $5, $6, FALSE)
     ON CONFLICT (user_id, reminder_date)
     DO UPDATE SET
       title = EXCLUDED.title,
       message = EXCLUDED.message,
       reading_count = EXCLUDED.reading_count,
       remaining_count = EXCLUDED.remaining_count,
       is_read = FALSE,
       updated_at = NOW()`,
    [
      item.userId,
      item.date,
      title,
      message,
      item.readingCount,
      item.remaining,
    ]
  );
}

async function processDailyReminders(date = getTodayDateString()) {
  const reminders = await findUsersNeedingReminder(date);

  for (const item of reminders) {
    await saveReminderNotification(item);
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