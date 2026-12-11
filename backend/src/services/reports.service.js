const pool = require('../config/db');
const { getReportDateRanges } = require('../utils/date.util');
const { listReadings } = require('./readings.service');
const { getCachedReport, setCachedReport } = require('./cache.service');

async function getSummaryForRange(userId, startDate, endDate) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value)::numeric, 1)::float8 AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3`,
    [userId, startDate, endDate]
  );

  const summary = rows[0];
  return {
    startDate,
    endDate,
    count: summary.count,
    highest: summary.count > 0 ? summary.highest : null,
    lowest: summary.count > 0 ? summary.lowest : null,
    average: summary.count > 0 ? summary.average : null,
  };
}

async function getReports(userId, selectedDate) {
  const ranges = getReportDateRanges(selectedDate);

  const [dailySummary, dailyReadings, monthToDateSummary, monthlySummary] =
    await Promise.all([
      getSummaryForRange(userId, ranges.daily.startDate, ranges.daily.endDate),
      listReadings(userId, { date: selectedDate }),
      getSummaryForRange(
        userId,
        ranges.monthToDate.startDate,
        ranges.monthToDate.endDate
      ),
      getSummaryForRange(
        userId,
        ranges.monthly.startDate,
        ranges.monthly.endDate
      ),
    ]);

  return {
    selectedDate,
    daily: {
      ...dailySummary,
      readings: dailyReadings,
    },
    monthToDate: monthToDateSummary,
    monthly: monthlySummary,
  };
}

async function getReportsWithCache(userId, selectedDate) {
  const cached = await getCachedReport(userId, selectedDate);
  if (cached) {
    return { report: cached, cacheStatus: 'HIT' };
  }

  const report = await getReports(userId, selectedDate);
  const stored = await setCachedReport(userId, selectedDate, report);

  return {
    report,
    cacheStatus: stored ? 'MISS' : 'BYPASS',
  };
}

module.exports = {
  getSummaryForRange,
  getReports,
  getReportsWithCache,
};