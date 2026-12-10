const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function registerUser({ name, email, password }) {
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existing.rows.length > 0) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, passwordHash]
    );
    const user = rows[0];
    const token = signToken(user);
    return { token, user };
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError(409, 'An account with this email already exists.');
    }
    throw err;
  }
}

async function loginUser({ email, password }) {
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  const record = rows[0];
  if (!record) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, record.password_hash);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const user = {
    id: record.id,
    name: record.name,
    email: record.email,
    created_at: record.created_at,
  };
  const token = signToken(user);
  return { token, user };
}

async function getUserById(userId) {
  const { rows } = await pool.query(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (rows.length === 0) {
    throw new AppError(404, 'User not found.');
  }

  return rows[0];
}

module.exports = { registerUser, loginUser, getUserById };
