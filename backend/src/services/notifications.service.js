const pool = require('../config/db');
const AppError = require('../utils/AppError');

function formatNotification(row) {
  return {
    id: row.id,
    reminderDate: row.reminder_date,
    title: row.title,
    message: row.message,
    readingCount: row.reading_count,
    remainingCount: row.remaining_count,
    isRead: row.is_read,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function listUserNotifications(userId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       TO_CHAR(reminder_date, 'YYYY-MM-DD') AS reminder_date,
       title,
       message,
       reading_count,
       remaining_count,
       is_read,
       created_at,
       updated_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY reminder_date DESC, updated_at DESC
     LIMIT 30`,
    [userId]
  );

  const notifications = rows.map(formatNotification);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return { data: notifications, unreadCount };
}

async function markNotificationAsRead(userId, notificationId) {
  const { rows } = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE, updated_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING
       id,
       TO_CHAR(reminder_date, 'YYYY-MM-DD') AS reminder_date,
       title,
       message,
       reading_count,
       remaining_count,
       is_read,
       created_at,
       updated_at`,
    [notificationId, userId]
  );

  if (rows.length === 0) {
    throw new AppError(404, 'Notification not found.');
  }

  return formatNotification(rows[0]);
}

async function markAllNotificationsAsRead(userId) {
  await pool.query(
    `UPDATE notifications
     SET is_read = TRUE, updated_at = NOW()
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );

  return { success: true };
}

module.exports = {
  listUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};