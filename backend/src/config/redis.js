const Redis = require('ioredis');
const env = require('./env');

let cacheClient = null;
let warnLogged = false;

function getCacheClient() {
  if (env.nodeEnv === 'test' || !env.redisUrl) {
    return null;
  }

  if (!cacheClient) {
    cacheClient = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        // Reconnect gently in background, up to every 5s
        return Math.min(times * 500, 5000);
      },
    });

    cacheClient.on('error', (err) => {
      if (!warnLogged) {
        console.warn('Redis cache unavailable (falling back to DB):', err.message);
        warnLogged = true;
      }
    });

    cacheClient.on('ready', () => {
      warnLogged = false;
    });
  }

  return cacheClient;
}

function createBullConnection() {
  if (!env.redisUrl) {
    return null;
  }

  // BullMQ requires maxRetriesPerRequest: null
  return new Redis(env.redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
}

async function closeRedis() {
  if (cacheClient) {
    await cacheClient.quit().catch(() => cacheClient.disconnect());
    cacheClient = null;
  }
}

module.exports = {
  getCacheClient,
  createBullConnection,
  closeRedis,
};