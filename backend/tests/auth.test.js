const request = require('supertest');
const app = require('../src/app');
const { pool, resetDatabase, closeDatabase } = require('./setup');

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Auth API', () => {
  test('registers a new user, hashes password with bcrypt, and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Lathashri',
      email: 'Lathashri@Example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({
      name: 'Lathashri',
      email: 'lathashri@example.com',
    });
    expect(res.body.user.password_hash).toBeUndefined();

    const dbRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [
      res.body.user.id,
    ]);
    expect(dbRes.rows[0].password_hash).toMatch(/^\$2[aby]\$/);
    expect(dbRes.rows[0].password_hash).not.toBe('Password123');
  });

  test('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'dup@sweety.app',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'dup@sweety.app',
      password: 'Password456',
    });

    expect(res.status).toBe(409);
  });

  test('logs in with valid credentials and rejects invalid password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user@sweety.app',
      password: 'Password123',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'user@sweety.app',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'user@sweety.app',
      password: 'Password123',
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${goodLogin.body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('user@sweety.app');
  });

  test('blocks /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});