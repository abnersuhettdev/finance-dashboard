import { FastifyPluginAsync, FastifyReply } from 'fastify';
import z from 'zod';
import { sucessResponse } from '../lib/mount-response';
import {
  createOrUpdateDre,
  getDreById,
  listDre,
  updateDreFlexible,
} from '../service/dre.service';
import {
  DreCreateEndpointSchema,
  DreGetByIdEndpointSchema,
  DreListEndpointSchema,
  DreUpdateEndpointSchema,
  dreBodySchema,
  dreQuerySchema,
} from '../validator/dre';

export const dreController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof dreQuerySchema>;
  }>('/', {
    schema: {
      headers: DreListEndpointSchema.headers,
      tags: ['DRE'],
      description: 'Lista todas as DREs cadastradas com paginação',
      querystring: dreQuerySchema,
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { page, limit, fromMonth, toMonth } = req.query;
      const offset = (page - 1) * limit;

      const parseYM = (ym?: string) => {
        if (!ym)
          return undefined as unknown as
            | { year: number; month: number }
            | undefined;
        const [y, m] = ym.split('-').map(Number);
        return { year: y, month: m };
      };

      const from = parseYM(fromMonth);
      const to = parseYM(toMonth);

      try {
        const [dres, total] = await listDre(
          limit,
          offset,
          from && to
            ? {
                fromYear: from.year,
                fromMonth: from.month,
                toYear: to.year,
                toMonth: to.month,
              }
            : undefined
        );

        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          dres,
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
          .send({ message: 'Erro ao listar DREs', error: err });
      }
    },
  });

  // Buscar DRE por ID
  fastify.get('/:id', {
    schema: {
      headers: DreGetByIdEndpointSchema.headers,
      tags: ['DRE'],
      description: 'Busca uma DRE pelo ID',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const dreId = Number(id);

        const dre = await getDreById(dreId);
        if (!dre)
          return reply.status(404).send({ message: 'DRE não encontrada' });

        return reply.send({ ok: true, dre, error: null });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar DRE', error: err });
      }
    },
  });

  fastify.post('/', {
    schema: {
      ...DreCreateEndpointSchema,
      tags: ['DRE'],
      description: 'Cria uma nova DRE',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { year, month } = req.body as z.infer<typeof dreBodySchema>;

        const dre = await createOrUpdateDre(year, month);

        return sucessResponse({ dre });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao criar DRE', error: err });
      }
    },
  });

  // Atualizar DRE (edição manual)
  fastify.put('/:id', {
    schema: {
      ...DreUpdateEndpointSchema,
      tags: ['DRE'],
      description: 'Atualiza uma DRE (edição manual de campos)',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const dreId = Number(id);
        const updates = req.body as Record<string, any>;

        const updatedDre = await updateDreFlexible(dreId, updates);
        return reply.status(200).send({
          ok: true,
          dre: updatedDre,
          error: null,
        });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao atualizar DRE', error: err });
      }
    },
  });
};
