import { FastifyPluginAsync, FastifyReply } from 'fastify';
import { sucessResponse } from '../lib/mount-response';
import { prisma } from '../lib/prisma.client';
import { updatePlatformRetention } from '../service/platform.service';
import { PlatformUpdateEndpointSchema } from '../validator/platform';

export const platformsController: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', {
    schema: {
      tags: ['Platform'],
      description: 'Lista todas as plataformas cadastradas',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      try {
        const platforms = await prisma.platform.findMany({
          orderBy: { id: 'asc' },
        });

        return sucessResponse({ platforms });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar plataformas', error: err });
      }
    },
  });

  fastify.patch('/:id', {
    schema: {
      ...PlatformUpdateEndpointSchema,
      tags: ['Platform'],
      description: 'Atualiza retenção na plataformas por id',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const { id } = req.params as { id: string };
      const { retentionActive, daysAmount, onlyBusinessDays } = req.body as {
        retentionActive?: boolean;
        daysAmount?: number;
        onlyBusinessDays?: boolean;
      };

      const platformId = Number(id);

      try {
        const platform = await updatePlatformRetention(platformId, {
          retentionActive,
          daysAmount,
          onlyBusinessDays,
        });

        return sucessResponse({ platform });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao atualizar plataforma', error: err });
      }
    },
  });
};
