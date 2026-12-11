const AppError = require('../utils/AppError');
const { VALID_SLOT_KEYS } = require('../constants/slots');
const { isValidDateString, getTodayDateString } = require('../utils/date.util');

function parseWholeGlucoseValue(rawValue) {
  if (
    rawValue === undefined ||
    rawValue === null ||
    (typeof rawValue === 'string' && rawValue.trim() === '')
  ) {
    return { error: 'Please enter a glucose value.' };
  }

  let parsed;
  if (typeof rawValue === 'number') {
    if (!Number.isInteger(rawValue)) {
      return { error: 'Value must be between 40 and 600 mg/dl.' };
    }
    parsed = rawValue;
  } else if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return { error: 'Value must be between 40 and 600 mg/dl.' };
    }
    parsed = Number(trimmed);
  } else {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  if (!Number.isInteger(parsed) || parsed < 40 || parsed > 600) {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return { value: parsed };
}

function validateReadingInput(body = {}) {
  const errors = {};
  const rawDate = body.readingDate ?? body.date;
  const readingDate = typeof rawDate === 'string' ? rawDate.trim() : '';
  const slot = typeof body.slot === 'string' ? body.slot.trim() : '';

  if (!readingDate) {
    errors.readingDate = 'Please select a date.';
  } else if (!isValidDateString(readingDate)) {
    errors.readingDate = 'Please enter a valid date in YYYY-MM-DD format.';
  } else if (readingDate > getTodayDateString()) {
    errors.readingDate = 'Date cannot be in the future.';
  }

  if (!slot) {
    errors.slot = 'Please select a time slot.';
  } else if (!VALID_SLOT_KEYS.includes(slot)) {
    errors.slot = 'Invalid time slot selected.';
  }

  const valueCheck = parseWholeGlucoseValue(body.value);
  if (valueCheck.error) {
    errors.value = valueCheck.error;
  }

  if (Object.keys(errors).length > 0) {
    const firstMessage = Object.values(errors)[0];
    throw new AppError(400, firstMessage, errors);
  }

  return {
    readingDate,
    slot,
    value: valueCheck.value,
  };
}

function validateReadingId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Invalid reading ID.');
  }
  return id;
}

function validatePaginationQuery(query = {}) {
  const rawPage = query.page;
  const rawLimit = query.limit;

  let page = 1;
  let limit = 20;

  if (rawPage !== undefined && rawPage !== '') {
    const parsedPage = Number(rawPage);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      throw new AppError(400, 'Page must be a positive whole number.');
    }
    page = parsedPage;
  }

  if (rawLimit !== undefined && rawLimit !== '') {
    const parsedLimit = Number(rawLimit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 200) {
      throw new AppError(400, 'Limit must be a whole number between 1 and 200.');
    }
    limit = parsedLimit;
  }

  return { page, limit };
}

module.exports = {
  validateReadingInput,
  validateReadingId,
  parseWholeGlucoseValue,
  validatePaginationQuery,
};
