import { FastifyPluginAsync, FastifyReply } from 'fastify';
import z from 'zod';
import { sucessResponse } from '../lib/mount-response';
import {
  createSection,
  deleteSection,
  getSectionById,
  listSections,
  updateSection,
} from '../service/sections.service';
import {
  SectionCreateEndpointSchema,
  SectionDeleteEndpointSchema,
  SectionGetByIdEndpointSchema,
  SectionListEndpointSchema,
  sectionQuerySchema,
  SectionUpdateEndpointSchema,
} from '../validator/section';

export const sectionsController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof sectionQuerySchema>;
  }>('/', {
    schema: {
      headers: SectionListEndpointSchema.headers,
      tags: ['Costs Center'],
      description: 'Lista todos os centros de custo cadastrados com paginação',
      querystring: sectionQuerySchema,
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const { page, limit } = req.query;
      const offset = (page - 1) * limit;

      try {
        const [sections, total] = await listSections(limit, offset);
        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          sections,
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
          .send({ message: 'Erro ao buscar centros de custo ', error: err });
      }
    },
  });

  fastify.get('/:id', {
    schema: {
      ...SectionGetByIdEndpointSchema,
      tags: ['Costs Center'],
      description: 'Busca um centro de custo pelo ID',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const sectionId = Number(id);

        const section = await getSectionById(sectionId);
        if (!section) {
          return reply
            .status(404)
            .send({ message: 'centros de custo não encontrado' });
        }

        return reply.send({ ok: true, section, error: null });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar centro de custo', error: err });
      }
    },
  });

  fastify.post('/', {
    schema: {
      ...SectionCreateEndpointSchema,
      tags: ['Costs Center'],
      description: 'Cria um novo centro de custo com categorias',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { name, categories } = req.body as {
          name: string;
          categories?: number[];
        };
        const section = await createSection({ name, categories });
        return sucessResponse({ section });
      } catch (err: any) {
        if (err.message.includes('já estão em outro centro de custo')) {
          return reply.status(400).send({ message: err.message });
        }
        return reply
          .status(500)
          .send({ message: 'Erro ao criar centro de custo', error: err });
      }
    },
  });

  fastify.put('/:id', {
    schema: {
      ...SectionUpdateEndpointSchema,
      tags: ['Costs Center'],
      description: 'Atualiza centro de custo e suas categorias',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const { name, categories } = req.body as {
          name?: string;
          categories?: number[];
        };

        const sectionId = Number(id);
        const updatedSection = await updateSection(sectionId, {
          name,
          categories,
        });

        return sucessResponse({ section: updatedSection });
      } catch (err: any) {
        if (err.message.includes('já estão em outro centro de custo')) {
          return reply.status(400).send({ message: err.message });
        }
        return reply
          .status(500)
          .send({ message: 'Erro ao atualizar centro de custo', error: err });
      }
    },
  });

  fastify.delete('/:id', {
    schema: {
      ...SectionDeleteEndpointSchema,
      tags: ['Costs Center'],
      description: 'Remove centro de custo e suas categorias',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      try {
        const { id } = req.params as { id: string };
        const sectionId = Number(id);

        await deleteSection(sectionId);
        return sucessResponse({}, 'Centro de custo removido com sucesso');
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao deletar centro de custo', error: err });
      }
    },
  });
};
