import {
  ConnectionOptions,
  JobsOptions,
  Queue,
  QueueEvents,
  Worker,
} from 'bullmq';
import IORedis from 'ioredis';

const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

export const redisClient = new IORedis({
  host: connection.host as string,
  port: connection.port as number,
  password: connection.password as string | undefined,
});

export { connection, JobsOptions, Queue, QueueEvents, Worker };
