import { redisClient } from '../queues/connection';

export async function withRedisLock<T>(
  key: string,
  ttlSec: number,
  fn: () => Promise<T>
): Promise<T | undefined> {
  const res = await redisClient.set(key, '1', 'EX', ttlSec, 'NX');
  if (res !== 'OK') {
    return;
  }

  try {
    return await fn();
  } finally {
    await redisClient.del(key);
  }
}
