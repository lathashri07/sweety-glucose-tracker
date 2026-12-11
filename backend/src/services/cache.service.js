const { getCacheClient } = require('../config/redis');

const REPORT_TTL_SECONDS = 600; // 10 minutes

function buildReportCacheKey(userId, selectedDate) {
  return `sweety:reports:${userId}:${selectedDate}`;
}

async function ensureConnected(client) {
  if (!client) return false;
  if (client.status === 'ready') return true;
  if (client.status === 'wait') {
    try {
      await client.connect();
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

async function getCachedReport(userId, selectedDate, client = getCacheClient()) {
  if (!(await ensureConnected(client))) return null;
  try {
    const raw = await client.get(buildReportCacheKey(userId, selectedDate));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function setCachedReport(userId, selectedDate, payload, client = getCacheClient()) {
  if (!(await ensureConnected(client))) return false;
  try {
    await client.set(
      buildReportCacheKey(userId, selectedDate),
      JSON.stringify(payload),
      'EX',
      REPORT_TTL_SECONDS
    );
    return true;
  } catch {
    return false;
  }
}

async function invalidateUserReportCache(userId, client = getCacheClient()) {
  if (!(await ensureConnected(client))) return 0;
  try {
    const pattern = `sweety:reports:${userId}:*`;
    let cursor = '0';
    let deleted = 0;

    do {
      const [nextCursor, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        deleted += await client.del(...keys);
      }
    } while (cursor !== '0');

    return deleted;
  } catch {
    return 0;
  }
}

module.exports = {
  buildReportCacheKey,
  getCachedReport,
  setCachedReport,
  invalidateUserReportCache,
};