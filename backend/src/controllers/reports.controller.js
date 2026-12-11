const AppError = require('../utils/AppError');
const { getTodayDateString, isValidDateString } = require('../utils/date.util');
const reportsService = require('../services/reports.service');

async function getReports(req, res, next) {
  try {
    const rawDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    const selectedDate = rawDate || getTodayDateString();

    if (!isValidDateString(selectedDate)) {
      throw new AppError(400, 'Please enter a valid date in YYYY-MM-DD format.');
    }

    if (selectedDate > getTodayDateString()) {
      throw new AppError(400, 'Date cannot be in the future.');
    }

    const { report, cacheStatus } = await reportsService.getReportsWithCache(
    req.userId,
    selectedDate
    );
    res.set('X-Cache', cacheStatus);
    return res.status(200).json(report);
  } catch (error) {
    return next(error);
  }
}

module.exports = { getReports };