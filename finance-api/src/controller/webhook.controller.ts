import { randomUUID } from 'crypto';
import { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma.client';
import { extractTransactionId } from '../queues/extract-transaction-id';
import { defaultJobOptions, salesQueue } from '../queues/sales.queue';
import { ERRORS_LABELS } from '../utils/error';

export const webhookController: FastifyPluginAsync = async (fastify) => {
  // disrupty and perfectpay
  fastify.post('/register/:platformKey', {
    schema: { tags: ['Webhook'] },
    handler: async (
      req: FastifyRequest<{ Params: { platformKey: string } }>,
      reply: FastifyReply
    ) => {
      const { platformKey } = req.params;
      const payload = req.body as any;

      try {
        if (platformKey !== 'disrupty' && platformKey !== 'perfectpay') {
          return reply.code(405).send({ error: 'Método não permitido' });
        }

        const platform = await prisma.platform.findFirst({
          where: { key: platformKey },
        });

        if (!platform) {
          return reply
            .code(404)
            .send({ error: ERRORS_LABELS.PLATFORM_NOT_FOUND });
        }

        const job = extractTransactionId(platformKey, payload) || randomUUID();
        const jobId = `${job}_${randomUUID()}`;

        await salesQueue.add(
          'process-sale',
          { platformKey, platformId: platform.id, payload },
          { ...defaultJobOptions, jobId }
        );

        console.log(
          `[QUEUE] Job enfileirado para ${platform.label} (jobId=${jobId})`
        );

        return reply.code(200).send({ accepted: true });
      } catch (err) {
        console.log(`[ERROR] Falha ao enfileirar evento ${platformKey}`);
        console.log(err);
        return reply.code(500).send({ error: 'Erro interno' });
      }
    },
  });

  //CARTPANDA
  fastify.get('/register/:platformKey', {
    schema: {
      tags: ['Webhook'],
    },
    handler: async (
      req: FastifyRequest<{ Params: { platformKey: string } }>,
      reply: FastifyReply
    ) => {
      const { platformKey } = req.params;
      const payload = req.query as any;

      try {
        if (
          platformKey !== 'cartpandaProducer' &&
          platformKey !== 'cartpandaAffiliate'
        ) {
          return reply.code(405).send({ error: 'Método não permitido' });
        }

        const platform = await prisma.platform.findFirst({
          where: { key: platformKey },
        });

        if (!platform) {
          return reply
            .code(404)
            .send({ error: ERRORS_LABELS.PLATFORM_NOT_FOUND });
        }

        const job = extractTransactionId(platformKey, payload) || randomUUID();

        const jobId = `${job}_${randomUUID()}`;

        await salesQueue.add(
          'process-sale',
          { platformKey, platformId: platform.id, payload },
          { ...defaultJobOptions, jobId }
        );

        console.log(
          `[QUEUE] Job enfileirado para ${platform.label} (jobId=${jobId})`
        );
        return reply.code(200).send({ accepted: true });
      } catch (err) {
        console.log(
          `[ERROR] Erro ao atrelar evento à plataforma ${platformKey}`
        );
        console.log(err);
        return reply.code(500).send({ error: 'Erro interno' });
      }
    },
  });
};
