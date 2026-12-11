const AppError = require('../utils/AppError');
const notificationsService = require('../services/notifications.service');

async function list(req, res, next) {
  try {
    const result = await notificationsService.listUserNotifications(req.userId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function markRead(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'Invalid notification ID.');
    }
    const data = await notificationsService.markNotificationAsRead(req.userId, id);
    return res.status(200).json({ data });
  } catch (error) {
    return next(error);
  }
}

async function markAllRead(req, res, next) {
  try {
    const result = await notificationsService.markAllNotificationsAsRead(req.userId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, markRead, markAllRead };