import { Redis } from '@upstash/redis';

let redis = null;
const memStore = new Map();

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = Redis.fromEnv();
  } else {
    console.warn('Upstash Redis not configured — using in-memory store (data will be lost).');
  }
} catch (e) {
  console.warn('Redis init failed:', e.message);
}

export const kv = {
  async get(key) {
    if (redis) return await redis.get(key);
    return memStore.get(key) ?? null;
  },
  async set(key, value) {
    if (redis) return await redis.set(key, value);
    memStore.set(key, value);
  },
  async del(key) {
    if (redis) return await redis.del(key);
    memStore.delete(key);
  },
};
