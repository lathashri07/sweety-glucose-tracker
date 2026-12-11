const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateString() {
  return formatLocalDate(new Date());
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

function getReportDateRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  const monthToDateStart = `${year}-${pad2(month)}-01`;

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMonthLastDay = new Date(prevYear, prevMonth, 0).getDate();

  const prevMonthStart = `${prevYear}-${pad2(prevMonth)}-01`;
  const prevMonthEnd = `${prevYear}-${pad2(prevMonth)}-${pad2(prevMonthLastDay)}`;

  return {
    daily: { startDate: selectedDate, endDate: selectedDate },
    monthToDate: { startDate: monthToDateStart, endDate: selectedDate },
    monthly: { startDate: prevMonthStart, endDate: prevMonthEnd },
  };
}

module.exports = {
  formatLocalDate,
  getTodayDateString,
  isValidDateString,
  getReportDateRanges,
};
