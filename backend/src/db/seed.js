const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { runMigrations } = require('./migrate');

const SLOTS = [
  { key: 'morning_fasting', base: 98, spread: 18 },
  { key: 'after_breakfast', base: 138, spread: 28 },
  { key: 'after_lunch', base: 146, spread: 32 },
  { key: 'after_dinner', base: 134, spread: 26 },
];

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function deterministicValue(dayOffset, slotIndex, base, spread) {
  const wave = Math.sin((dayOffset + 1) * (slotIndex + 1.7));
  const raw = Math.round(base + wave * spread);
  return Math.max(40, Math.min(600, raw));
}

async function seed() {
  await runMigrations(pool);

  const demoEmail = 'demo@sweety.app';
  const demoName = 'Demo Patient';
  const demoPassword = 'Demo@1234';
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, updated_at = NOW()
       RETURNING id, email`,
      [demoName, demoEmail, passwordHash]
    );

    const userId = userResult.rows[0].id;

    // Reset demo user's readings so re-running seed is clean and idempotent
    await client.query('DELETE FROM readings WHERE user_id = $1', [userId]);

    const today = new Date();
    const todayLocal = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const rowsToInsert = [];
    let dayOffset = 0;

    for (
      let cursor = new Date(prevMonthStart);
      cursor < todayLocal;
      cursor.setDate(cursor.getDate() + 1)
    ) {
      const dateStr = formatLocalDate(cursor);

      // Leave occasional days slightly incomplete for realistic variance
      const skipOneSlot = dayOffset % 5 === 2;

      SLOTS.forEach((slot, slotIdx) => {
        if (skipOneSlot && slotIdx === 2) return;
        rowsToInsert.push({
          readingDate: dateStr,
          slot: slot.key,
          value: deterministicValue(dayOffset, slotIdx, slot.base, slot.spread),
        });
      });

      dayOffset += 1;
    }

    // Seed 2 readings for today so 2 slots remain open for live testing
    const todayStr = formatLocalDate(todayLocal);
    rowsToInsert.push(
      { readingDate: todayStr, slot: 'morning_fasting', value: 102 },
      { readingDate: todayStr, slot: 'after_breakfast', value: 142 }
    );

    for (const row of rowsToInsert) {
      await client.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)`,
        [userId, row.readingDate, row.slot, row.value]
      );
    }

    await client.query('COMMIT');
    console.log(`Seeded user: ${demoEmail} / ${demoPassword}`);
    console.log(`Inserted ${rowsToInsert.length} sample readings.`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Seed failed:', error);
    await pool.end();
    process.exit(1);
  });