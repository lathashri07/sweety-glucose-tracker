const request = require('supertest');
const app = require('../src/app');
const { resetDatabase, closeDatabase } = require('./setup');

async function createToken() {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Report User',
    email: 'reports@sweety.app',
    password: 'Password123',
  });
  return res.body.token;
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Reports API', () => {
  test('returns zero counts and null stats when there are no readings', async () => {
    const token = await createToken();

    const res = await request(app)
      .get('/api/reports?date=2025-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.daily).toEqual({
      startDate: '2025-10-15',
      endDate: '2025-10-15',
      count: 0,
      highest: null,
      lowest: null,
      average: null,
      readings: [],
    });
    expect(res.body.monthToDate.count).toBe(0);
    expect(res.body.monthly.count).toBe(0);
  });

  test('computes daily, month-to-date, and previous monthly stats rounded to 1 decimal', async () => {
    const token = await createToken();

    // Previous month (Sep 2025)
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-09-10', slot: 'morning_fasting', value: 90 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-09-20', slot: 'after_lunch', value: 150 });

    // Month-to-date (Oct 1 - Oct 15, 2025)
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-10-02', slot: 'morning_fasting', value: 100 });

    // Selected date (Oct 15, 2025) - inserted out of slot order to verify sorting
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-10-15', slot: 'after_lunch', value: 160 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-10-15', slot: 'morning_fasting', value: 141 });

    // After selected date (should NOT be included in Oct 15 MTD!)
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: '2025-10-20', slot: 'after_dinner', value: 250 });

    const res = await request(app)
      .get('/api/reports?date=2025-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    // Daily: [141, 160] -> avg 150.5, sorted morning_fasting then after_lunch
    expect(res.body.daily.count).toBe(2);
    expect(res.body.daily.highest).toBe(160);
    expect(res.body.daily.lowest).toBe(141);
    expect(res.body.daily.average).toBe(150.5);
    expect(res.body.daily.readings.map((r) => r.slot)).toEqual([
      'morning_fasting',
      'after_lunch',
    ]);

    // MTD (Oct 1 - Oct 15): [100, 141, 160] -> sum 401 / 3 = 133.666... -> 133.7
    expect(res.body.monthToDate).toEqual({
      startDate: '2025-10-01',
      endDate: '2025-10-15',
      count: 3,
      highest: 160,
      lowest: 100,
      average: 133.7,
    });

    // Monthly (Sep 1 - Sep 30): [90, 150] -> avg 120
    expect(res.body.monthly).toEqual({
      startDate: '2025-09-01',
      endDate: '2025-09-30',
      count: 2,
      highest: 150,
      lowest: 90,
      average: 120,
    });
  });

  test('rejects future date in query', async () => {
    const token = await createToken();
    const res = await request(app)
      .get('/api/reports?date=2099-01-01')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Date cannot be in the future.');
  });
});