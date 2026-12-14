import { createClient } from 'redis';

const client = createClient({ url: process.env.REDIS_URL });

await client.connect();

const getCache = async (key) => {
  const raw = await client.get(key);

  if (!raw) return null;

  return JSON.parse(raw);
};

const setCache = async (key, value, ttlSeconds = 60) => {
  await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
};

const invalidatePattern = async (pattern) => {
  const keys = await client.keys(pattern);

  if (!keys.length) return;

  await client.del(keys);
};

export { getCache, setCache, invalidatePattern };
