const request = require('supertest');
const app = require('../src/app');
const { formatLocalDate } = require('../src/utils/date.util');
const { resetDatabase, closeDatabase } = require('./setup');

async function createUserAndToken(email = 'patient1@sweety.app', name = 'Patient One') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123',
  });
  return res.body.token;
}

function getPastDate(daysAgo = 1) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatLocalDate(d);
}

function getFutureDate(daysAhead = 2) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return formatLocalDate(d);
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Readings API', () => {
    test('paginates readings with page and limit parameters', async () => {
    const token = await createUserAndToken('paged@sweety.app', 'Paged User');

    // Insert 25 readings across past days
    for (let i = 1; i <= 25; i += 1) {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ readingDate: getPastDate(i), slot: 'morning_fasting', value: 100 + i });
      expect(res.status).toBe(201);
    }

    const page1 = await request(app)
      .get('/api/readings?page=1&limit=20')
      .set('Authorization', `Bearer ${token}`);
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(20);
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 20,
      total: 25,
      totalPages: 2,
      hasNextPage: true,
      hasPrevPage: false,
    });

    const page2 = await request(app)
      .get('/api/readings?page=2&limit=20')
      .set('Authorization', `Bearer ${token}`);
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(5);
    expect(page2.body.pagination).toEqual({
      page: 2,
      limit: 20,
      total: 25,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });
  });
    
  test('requires authentication', async () => {
    const res = await request(app).get('/api/readings');
    expect(res.status).toBe(401);
  });

  test('enforces all 5 validation rules with exact error messages', async () => {
    const token = await createUserAndToken();
    const date = getPastDate(1);

    // 1. Value is required
    const missingVal = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'morning_fasting', value: '' });
    expect(missingVal.status).toBe(400);
    expect(missingVal.body.error).toBe('Please enter a glucose value.');

    // 2. Whole number between 40 and 600
    for (const invalidVal of [39, 601, 120.5, 'abc']) {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ readingDate: date, slot: 'morning_fasting', value: invalidVal });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Value must be between 40 and 600 mg/dl.');
    }

    // 3. Future date rejected
    const futureRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: getFutureDate(1), slot: 'morning_fasting', value: 110 });
    expect(futureRes.status).toBe(400);
    expect(futureRes.body.error).toBe('Date cannot be in the future.');

    // 4. Duplicate slot on same day rejected
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'after_lunch', value: 145 });

    const dupSlot = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'after_lunch', value: 150 });
    expect(dupSlot.status).toBe(409);
    expect(dupSlot.body.error).toBe(
      'You already have an After lunch reading for this date.'
    );

    // 5. Maximum 4 readings per day enforced
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'morning_fasting', value: 95 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'after_breakfast', value: 135 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'after_dinner', value: 130 });

    const fifthReading = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ readingDate: date, slot: 'after_lunch', value: 160 });
    expect(fifthReading.status).toBe(400);
    expect(fifthReading.body.error).toBe('You can add only 4 readings per day.');
  });

  test('supports edit on same slot/date and delete, while isolating users', async () => {
    const tokenA = await createUserAndToken('a@sweety.app', 'User A');
    const tokenB = await createUserAndToken('b@sweety.app', 'User B');
    const date = getPastDate(1);

    const created = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ readingDate: date, slot: 'morning_fasting', value: 105 });
    expect(created.status).toBe(201);
    const readingId = created.body.data.id;

    // User A can edit their reading without triggering duplicate-slot error
    const updated = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ readingDate: date, slot: 'morning_fasting', value: 112 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.value).toBe(112);

    // User B cannot see, edit, or delete User A's reading
    const listB = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.data).toHaveLength(0);

    const editB = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ readingDate: date, slot: 'morning_fasting', value: 90 });
    expect(editB.status).toBe(404);

    const deleteB = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(deleteB.status).toBe(404);

    // User A deletes successfully
    const deleteA = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(deleteA.status).toBe(200);
  });
});