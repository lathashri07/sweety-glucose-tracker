const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { getSlotLabel, duplicateSlotMessage, VALID_SLOT_KEYS } = require('../constants/slots');
const { isValidDateString } = require('../utils/date.util');
const { invalidateUserReportCache } = require('./cache.service');

const READING_SELECT = `
  id,
  user_id,
  TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
  slot,
  value,
  created_at,
  updated_at
`;

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'morning_fasting' THEN 1
    WHEN 'after_breakfast' THEN 2
    WHEN 'after_lunch' THEN 3
    WHEN 'after_dinner' THEN 4
    ELSE 5
  END
`;

function formatReading(row) {
  return {
    id: row.id,
    userId: row.user_id,
    readingDate: row.reading_date,
    slot: row.slot,
    slotLabel: getSlotLabel(row.slot),
    value: row.value,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function enforceDailySlotRules(userId, readingDate, slot, excludeReadingId = null) {
  const { rows: dayReadings } = await pool.query(
    `SELECT id, slot
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND ($3::int IS NULL OR id <> $3)`,
    [userId, readingDate, excludeReadingId]
  );

  if (dayReadings.length >= 4) {
    throw new AppError(400, 'You can add only 4 readings per day.', {
      readingDate: 'You can add only 4 readings per day.',
    });
  }

  const hasSameSlot = dayReadings.some((row) => row.slot === slot);
  if (hasSameSlot) {
    const message = duplicateSlotMessage(slot);
    throw new AppError(409, message, { slot: message });
  }
}

// async function listReadings(userId, filters = {}) {
//   const conditions = ['user_id = $1'];
//   const params = [userId];

//   if (filters.date) {
//     if (!isValidDateString(filters.date)) {
//       throw new AppError(400, 'Invalid date filter. Use YYYY-MM-DD.');
//     }
//     params.push(filters.date);
//     conditions.push(`reading_date = $${params.length}`);
//   }

//   if (filters.startDate) {
//     if (!isValidDateString(filters.startDate)) {
//       throw new AppError(400, 'Invalid startDate filter. Use YYYY-MM-DD.');
//     }
//     params.push(filters.startDate);
//     conditions.push(`reading_date >= $${params.length}`);
//   }

//   if (filters.endDate) {
//     if (!isValidDateString(filters.endDate)) {
//       throw new AppError(400, 'Invalid endDate filter. Use YYYY-MM-DD.');
//     }
//     params.push(filters.endDate);
//     conditions.push(`reading_date <= $${params.length}`);
//   }

//   if (filters.slot) {
//     if (!VALID_SLOT_KEYS.includes(filters.slot)) {
//       throw new AppError(400, 'Invalid slot filter.');
//     }
//     params.push(filters.slot);
//     conditions.push(`slot = $${params.length}`);
//   }

//   const query = `
//     SELECT ${READING_SELECT}
//     FROM readings
//     WHERE ${conditions.join(' AND ')}
//     ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
//   `;

//   const { rows } = await pool.query(query, params);
//   return rows.map(formatReading);
// }

async function createReading(userId, { readingDate, slot, value }) {
  await enforceDailySlotRules(userId, readingDate, slot);

  try {
    const { rows } = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${READING_SELECT}`,
      [userId, readingDate, slot, value]
    );
    await invalidateUserReportCache(userId);
    return formatReading(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      const message = duplicateSlotMessage(slot);
      throw new AppError(409, message, { slot: message });
    }
    throw err;
  }
}

async function updateReading(userId, readingId, { readingDate, slot, value }) {
  const existing = await pool.query(
    'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
    [readingId, userId]
  );

  if (existing.rows.length === 0) {
    throw new AppError(404, 'Reading not found.');
  }

  await enforceDailySlotRules(userId, readingDate, slot, readingId);

  try {
    const { rows } = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           slot = $2,
           value = $3,
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING ${READING_SELECT}`,
      [readingDate, slot, value, readingId, userId]
    );
    await invalidateUserReportCache(userId);
    return formatReading(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      const message = duplicateSlotMessage(slot);
      throw new AppError(409, message, { slot: message });
    }
    throw err;
  }
}

async function deleteReading(userId, readingId) {
  const { rows } = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [readingId, userId]
  );

  if (rows.length === 0) {
    throw new AppError(404, 'Reading not found.');
  }

  await invalidateUserReportCache(userId);

  return { deletedId: rows[0].id };
}

function buildFilterClause(userId, filters = {}) {
  const conditions = ['user_id = $1'];
  const params = [userId];

  if (filters.date) {
    if (!isValidDateString(filters.date)) {
      throw new AppError(400, 'Invalid date filter. Use YYYY-MM-DD.');
    }
    params.push(filters.date);
    conditions.push(`reading_date = $${params.length}`);
  }

  if (filters.startDate) {
    if (!isValidDateString(filters.startDate)) {
      throw new AppError(400, 'Invalid startDate filter. Use YYYY-MM-DD.');
    }
    params.push(filters.startDate);
    conditions.push(`reading_date >= $${params.length}`);
  }

  if (filters.endDate) {
    if (!isValidDateString(filters.endDate)) {
      throw new AppError(400, 'Invalid endDate filter. Use YYYY-MM-DD.');
    }
    params.push(filters.endDate);
    conditions.push(`reading_date <= $${params.length}`);
  }

  if (filters.slot) {
    if (!VALID_SLOT_KEYS.includes(filters.slot)) {
      throw new AppError(400, 'Invalid slot filter.');
    }
    params.push(filters.slot);
    conditions.push(`slot = $${params.length}`);
  }

  return {
    whereSql: conditions.join(' AND '),
    params,
  };
}

async function listReadings(userId, filters = {}) {
  const { whereSql, params } = buildFilterClause(userId, filters);

  const query = `
    SELECT ${READING_SELECT}
    FROM readings
    WHERE ${whereSql}
    ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
  `;

  const { rows } = await pool.query(query, params);
  return rows.map(formatReading);
}

async function listReadingsPaginated(userId, filters = {}, { page = 1, limit = 20 } = {}) {
  const { whereSql, params } = buildFilterClause(userId, filters);
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM readings WHERE ${whereSql}`,
    params
  );
  const total = countResult.rows[0].total;
  const totalPages = total === 0 ? 1 : Math.ceil(total / limit);

  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT ${READING_SELECT}
    FROM readings
    WHERE ${whereSql}
    ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
    LIMIT $${dataParams.length - 1}
    OFFSET $${dataParams.length}
  `;

  const { rows } = await pool.query(dataQuery, dataParams);

  return {
    data: rows.map(formatReading),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

module.exports = {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
  listReadingsPaginated
};
