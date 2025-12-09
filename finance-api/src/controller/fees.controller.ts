import { FastifyPluginAsync, FastifyReply } from 'fastify';
import z from 'zod';
import { sucessResponse } from '../lib/mount-response';
import {
  createFee,
  deleteFee,
  getFeeById,
  listFees,
  updateFee,
} from '../service/fees.service';
import {
  FeeCreateEndpointSchema,
  FeeDeleteEndpointSchema,
  FeeGetByIdEndpointSchema,
  FeeListEndpointSchema,
  feeQuerySchema,
  FeeUpdateEndpointSchema,
} from '../validator/fee';

export const feesController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof feeQuerySchema>;
  }>('/', {
    schema: {
      headers: FeeListEndpointSchema.headers,
      tags: ['Fees'],
      description: 'Lista todas as taxas cadastradas com paginação',
      querystring: feeQuerySchema,
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const { page, limit, platforms } = req.query;
      const offset = (page - 1) * limit;

      try {
        const [fees, total] = await listFees(limit, offset, platforms);
        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          fees,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems: total,
            perPage: limit,
          },
          error: null,
        });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar taxas', error: err });
      }
    },
  });

  fastify.get('/:id', {
    schema: {
      ...FeeGetByIdEndpointSchema,
      tags: ['Fees'],
      description: 'Busca uma taxa pelo ID',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const feeId = Number(id);

        const fee = await getFeeById(feeId);
        if (!fee) {
          return reply.status(404).send({ message: 'Taxa não encontrada' });
        }

        return reply.send({ ok: true, fee, error: null });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar taxa', error: err });
      }
    },
  });

  fastify.post('/', {
    schema: {
      ...FeeCreateEndpointSchema,
      tags: ['Fees'],
      description: 'Cria uma nova taxa',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { name, type, value, offer, platforms } = req.body as {
          name: string;
          type: 'FIXED' | 'PERCENTAGE';
          value: number;
          offer?: string;
          platforms?: number[];
        };

        const fee = await createFee({ name, type, value, offer, platforms });
        return sucessResponse({ fee });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao criar taxa', error: err });
      }
    },
  });

  fastify.put('/:id', {
    schema: {
      ...FeeUpdateEndpointSchema,
      tags: ['Fees'],
      description: 'Atualiza uma taxa',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const { name, type, value, offer, platforms } = req.body as {
          name?: string;
          type?: 'FIXED' | 'PERCENTAGE';
          value?: number;
          offer?: string;
          platforms?: number[];
        };

        const feeId = Number(id);
        const updatedFee = await updateFee(feeId, {
          name,
          type,
          value,
          offer,
          platforms,
        });

        return sucessResponse({ fee: updatedFee });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao atualizar taxa', error: err });
      }
    },
  });

  // Deletar taxa
  fastify.delete('/:id', {
    schema: {
      ...FeeDeleteEndpointSchema,
      tags: ['Fees'],
      description: 'Remove uma taxa',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const feeId = Number(id);

        await deleteFee(feeId);
        return sucessResponse({}, 'Taxa removida com sucesso');
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao deletar taxa', error: err });
      }
    },
  });
};
