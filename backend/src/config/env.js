// const path = require('path');
// const dotenv = require('dotenv');

// dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// module.exports = {
//   port: Number(process.env.PORT) || 5000,
//   nodeEnv: process.env.NODE_ENV || 'development',
//   clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
//   databaseUrl: process.env.DATABASE_URL,
//   jwtSecret: process.env.JWT_SECRET || 'dev_fallback_secret_change_me',
//   jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
// };

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

const databaseUrl =
  nodeEnv === 'test'
    ? process.env.TEST_DATABASE_URL ||
      (process.env.DATABASE_URL
        ? process.env.DATABASE_URL.replace(/\/[^/?]+(\?.*)?$/, '/sweety_test_db$1')
        : undefined)
    : process.env.DATABASE_URL;

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl,
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};