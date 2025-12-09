import { JobsOptions, Queue, QueueEvents, connection } from './connection';

export const SALES_QUEUE_NAME = 'sales_ingestion';

export const salesQueue = new Queue(SALES_QUEUE_NAME, { connection });

export const salesQueueEvents = new QueueEvents(SALES_QUEUE_NAME, {
  connection,
});

export const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 3000 },
  removeOnComplete: { age: 3600, count: 5000 },
  removeOnFail: false,
};
