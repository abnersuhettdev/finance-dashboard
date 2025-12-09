import { prisma } from '../lib/prisma.client';
import { Worker, connection } from '../queues/connection';
import { SALES_QUEUE_NAME } from '../queues/sales.queue';
import {
  processCartpandaAffiliate,
  processCartpandaProducer,
  processDisrupty,
  processPerfectPay,
} from '../service/sales.service';

type JobData = {
  platformKey:
    | 'disrupty'
    | 'cartpandaProducer'
    | 'cartpandaAffiliate'
    | 'perfectpay';
  platformId: number;
  payload: any;
};

const processorMap: Record<JobData['platformKey'], Function> = {
  disrupty: processDisrupty,
  cartpandaProducer: processCartpandaProducer,
  cartpandaAffiliate: processCartpandaAffiliate,
  perfectpay: processPerfectPay,
};

const CONCURRENCY = Number(process.env.SALES_WORKER_CONCURRENCY || 10);

export const salesWorker = new Worker<JobData>(
  SALES_QUEUE_NAME,
  async (job) => {
    const { platformKey, platformId, payload } = job.data;
    const processor = processorMap[platformKey];

    if (!processor) {
      throw new Error(`Processor not found for platformKey=${platformKey}`);
    }

    const platform = await prisma.platform.findUnique({
      where: { id: platformId },
    });
    if (!platform) {
      throw new Error(`Platform id=${platformId} not found`);
    }

    await processor(platform, payload);
    return { ok: true };
  },
  {
    connection,
    concurrency: CONCURRENCY,
    lockDuration: 60000,
  }
);

salesWorker.on('completed', (job) => {
  console.log(`[WORKER] completed jobId=${job.id}`);
});

salesWorker.on('failed', (job, err) => {
  console.error(
    `[WORKER] failed jobId=${job?.id} attemptsMade=${job?.attemptsMade}`,
    err
  );
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('[WORKER] Shutting down...');
  await salesWorker.close();
  await prisma.$disconnect();
  process.exit(0);
});
