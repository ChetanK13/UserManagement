// Lightweight Redis helper. In test env this uses an in-memory Map so tests don't
// require a running Redis instance.
const DEFAULT_URL = () => process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`;

let client = null;
let inMemoryStore = null;

// eslint-disable-next-line no-console
const log = (level, msg, ...args) => console.log(`[Redis ${level}]`, msg, ...args);

async function connect() {
  if (process.env.NODE_ENV === 'test') {
    if (!inMemoryStore) {
      inMemoryStore = new Map();
      log('INFO', 'Test mode: using in-memory store');
    }
    return { isMock: true };
  }

  if (client) {
    log('DEBUG', 'Reusing existing Redis client');
    return client;
  }

  try {
    const redisUrl = DEFAULT_URL();
    log('INFO', `Connecting to Redis at ${redisUrl}`);
    const { createClient } = require('redis');
    client = createClient({ url: redisUrl });
    client.on('error', (err) => {
      log('ERROR', 'Redis client error:', err && err.message ? err.message : err);
    });
    client.on('connect', () => {
      log('INFO', 'Redis client connected');
    });
    client.on('ready', () => {
      log('INFO', 'Redis client ready');
    });
    await client.connect();
    log('INFO', 'Redis connection established successfully');
    return client;
  } catch (err) {
    log('ERROR', 'Failed to connect to Redis:', err && err.message ? err.message : err);
    throw err;
  }
}

async function set(key, value, ttlSeconds) {
  if (process.env.NODE_ENV === 'test') {
    await connect();
    const stringVal = JSON.stringify(value);
    inMemoryStore.set(key, stringVal);
    log('DEBUG', `SET (test-memory) key="${key}" ttl=${ttlSeconds}s value=${stringVal.substring(0, 50)}`);
    if (ttlSeconds) {
      setTimeout(() => {
        inMemoryStore.delete(key);
        log('DEBUG', `SET (test-memory) expired key="${key}"`);
      }, ttlSeconds * 1000);
    }
    return true;
  }

  const c = await connect();
  const stringVal = JSON.stringify(value);
  log('DEBUG', `SET key="${key}" ttl=${ttlSeconds}s value=${stringVal.substring(0, 50)}`);
  if (ttlSeconds) {
    const result = await c.set(key, stringVal, { EX: ttlSeconds });
    log('INFO', `SET key="${key}" with ttl=${ttlSeconds}s result=${result}`);
    return result;
  }
  const result = await c.set(key, stringVal);
  log('INFO', `SET key="${key}" (no ttl) result=${result}`);
  return result;
}

async function get(key) {
  if (process.env.NODE_ENV === 'test') {
    await connect();
    const raw = inMemoryStore.get(key);
    const found = raw ? JSON.parse(raw) : null;
    log('DEBUG', `GET (test-memory) key="${key}" found=${!!found}`);
    return found;
  }

  const c = await connect();
  const raw = await c.get(key);
  const found = raw ? JSON.parse(raw) : null;
  log('DEBUG', `GET key="${key}" found=${!!found}`);
  if (found) {
    log('INFO', `GET key="${key}" resolved to ${JSON.stringify(found).substring(0, 50)}`);
  }
  return found;
}

async function del(key) {
  if (process.env.NODE_ENV === 'test') {
    await connect();
    const deleted = inMemoryStore.delete(key);
    log('DEBUG', `DEL (test-memory) key="${key}" deleted=${deleted}`);
    return deleted;
  }

  const c = await connect();
  const result = await c.del(key);
  log('INFO', `DEL key="${key}" result=${result} (0=not found, 1=deleted)`);
  return result;
}

async function quit() {
  if (process.env.NODE_ENV === 'test') {
    if (inMemoryStore) {
      const size = inMemoryStore.size;
      inMemoryStore.clear();
      log('INFO', `QUIT (test-memory) cleared ${size} entries`);
    }
    inMemoryStore = null;
    return;
  }

  if (client) {
    log('INFO', 'QUIT closing Redis connection');
    await client.quit();
    log('INFO', 'QUIT Redis connection closed successfully');
    client = null;
  } else {
    log('DEBUG', 'QUIT called but no client connected');
  }
}

module.exports = {
  connect,
  set,
  get,
  del,
  quit,
};
