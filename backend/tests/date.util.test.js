const {
  isValidDateString,
  getReportDateRanges,
} = require('../src/utils/date.util');

describe('date.util', () => {
  test('validates calendar dates strictly', () => {
    expect(isValidDateString('2026-10-15')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('15-10-2026')).toBe(false);
  });

  test('computes daily, month-to-date, and previous monthly ranges', () => {
    expect(getReportDateRanges('2026-10-15')).toEqual({
      daily: { startDate: '2026-10-15', endDate: '2026-10-15' },
      monthToDate: { startDate: '2026-10-01', endDate: '2026-10-15' },
      monthly: { startDate: '2026-09-01', endDate: '2026-09-30' },
    });
  });

  test('rolls January monthly range back to previous year December', () => {
    expect(getReportDateRanges('2026-01-10').monthly).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    });
  });

  test('handles leap year February in previous monthly range', () => {
    expect(getReportDateRanges('2024-03-05').monthly).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
  });
});