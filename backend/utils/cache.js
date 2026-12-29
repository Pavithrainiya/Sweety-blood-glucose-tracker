const { createClient } = require('redis');

let client = null;
let ready = false;
let warned = false;

async function getClient() {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (!client) {
    client = createClient({ url });
    client.on('error', (err) => {
      ready = false;
      if (!warned) {
        console.warn('Redis unavailable, falling back to PostgreSQL:', err.message);
        warned = true;
      }
    });
    client.on('ready', () => {
      ready = true;
      warned = false;
      console.log('Connected to Redis cache');
    });
    try {
      await client.connect();
    } catch (err) {
      ready = false;
      if (!warned) {
        console.warn('Could not connect to Redis, caching disabled:', err.message);
        warned = true;
      }
      return null;
    }
  }

  return ready ? client : null;
}

async function getCached(key) {
  const c = await getClient();
  if (!c) return null;
  try {
    const raw = await c.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function setCached(key, value, ttlSeconds = 300) {
  const c = await getClient();
  if (!c) return;
  try {
    await c.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch {
    // ignore cache write errors
  }
}

async function clearUserReportCache(userId) {
  const c = await getClient();
  if (!c) return;
  try {
    const keysToDelete = [];
    for await (const key of c.scanIterator({ MATCH: `reports:${userId}:*`, COUNT: 100 })) {
      keysToDelete.push(key);
    }
    if (keysToDelete.length > 0) {
      await c.del(keysToDelete);
    }
  } catch {
    // ignore cache invalidation errors
  }
}

module.exports = {
  getCached,
  setCached,
  clearUserReportCache,
};
