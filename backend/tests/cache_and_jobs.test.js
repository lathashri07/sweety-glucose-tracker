const request = require('supertest');
const app = require('../src/app');
const cacheService = require('../src/services/cache.service');
const { processDailyReminders } = require('../src/jobs/reminder.service');
const { formatLocalDate } = require('../src/utils/date.util');
const { resetDatabase, closeDatabase } = require('./setup');

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Daily reminder job service', () => {
  test('identifies only users with fewer than 4 readings for the target date', async () => {
    const today = formatLocalDate(new Date());

    const user1 = await request(app).post('/api/auth/register').send({
      name: 'Incomplete User',
      email: 'incomplete@sweety.app',
      password: 'Password123',
    });
    const user2 = await request(app).post('/api/auth/register').send({
      name: 'Complete User',
      email: 'complete@sweety.app',
      password: 'Password123',
    });

    // User 1 logs 2 readings
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${user1.body.token}`)
      .send({ readingDate: today, slot: 'morning_fasting', value: 100 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${user1.body.token}`)
      .send({ readingDate: today, slot: 'after_lunch', value: 140 });

    // User 2 logs all 4 readings
    for (const slot of [
      'morning_fasting',
      'after_breakfast',
      'after_lunch',
      'after_dinner',
    ]) {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${user2.body.token}`)
        .send({ readingDate: today, slot, value: 115 });
    }

    const result = await processDailyReminders(today);
    expect(result.totalReminded).toBe(1);
    expect(result.reminders[0]).toMatchObject({
      email: 'incomplete@sweety.app',
      readingCount: 2,
      remaining: 2,
    });

    const incompleteNotifications = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${user1.body.token}`);
    expect(incompleteNotifications.status).toBe(200);
    expect(incompleteNotifications.body.unreadCount).toBe(1);
    expect(incompleteNotifications.body.data[0].message).toContain('2/4 glucose readings');

    const completeNotifications = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${user2.body.token}`);
    expect(completeNotifications.status).toBe(200);
    expect(completeNotifications.body.data).toHaveLength(0);
  });
});

describe('Report cache key & mock Redis invalidation', () => {
  test('reads, writes, and invalidates cached reports cleanly', async () => {
    const store = new Map();
    const mockRedis = {
      status: 'ready',
      async get(key) {
        return store.get(key) || null;
      },
      async set(key, val) {
        store.set(key, val);
        return 'OK';
      },
      async scan(cursor, _match, pattern) {
        const prefix = pattern.replace('*', '');
        const keys = [...store.keys()].filter((k) => k.startsWith(prefix));
        return ['0', keys];
      },
      async del(...keys) {
        keys.forEach((k) => store.delete(k));
        return keys.length;
      },
    };

    await cacheService.setCachedReport(7, '2026-10-15', { count: 3 }, mockRedis);
    const hit = await cacheService.getCachedReport(7, '2026-10-15', mockRedis);
    expect(hit).toEqual({ count: 3 });

    const cleared = await cacheService.invalidateUserReportCache(7, mockRedis);
    expect(cleared).toBe(1);
    expect(await cacheService.getCachedReport(7, '2026-10-15', mockRedis)).toBeNull();
  });
});