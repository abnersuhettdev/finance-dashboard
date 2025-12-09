import { CategoryType } from '@prisma/client';
import { FastifyPluginAsync, FastifyReply } from 'fastify';
import z from 'zod';
import { sucessResponse } from '../lib/mount-response';
import {
  createCategory,
  deleteCategory,
  getCategoryById,
  listCategories,
  updateCategory,
} from '../service/category.service';
import {
  CategoryCreateEndpointSchema,
  CategoryDeleteEndpointSchema,
  CategoryGetByIdEndpointSchema,
  CategoryListEndpointSchema,
  categoryQuerySchema,
  CategoryUpdateEndpointSchema,
} from '../validator/category';

export const categoryController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof categoryQuerySchema>;
  }>('/', {
    schema: {
      headers: CategoryListEndpointSchema.headers,
      tags: ['Category'],
      description: 'Lista todas as categorias cadastradas com paginação',
      querystring: categoryQuerySchema,
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = (req as any).userLogged?.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const { page, limit } = req.query;
      const offset = (page - 1) * limit;

      try {
        const [categories, total] = await listCategories(limit, offset);
        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          categories,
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
          .send({ message: 'Erro ao buscar categorias', error: err });
      }
    },
  });

  fastify.get('/:id', {
    schema: {
      ...CategoryGetByIdEndpointSchema,
      tags: ['Category'],
      description: 'Busca uma categoria pelo ID',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      try {
        const { id } = req.params as { id: string };
        const categoryId = Number(id);

        const category = await getCategoryById(categoryId);

        if (!category) {
          return reply
            .status(404)
            .send({ message: 'Categoria não encontrada' });
        }

        return reply.send({
          ok: true,
          category,
          error: null,
        });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao buscar categoria', error: err });
      }
    },
  });

  fastify.post('/', {
    schema: {
      ...CategoryCreateEndpointSchema,
      tags: ['Category'],
      description: 'Cria uma nova categoria com padrões',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      try {
        const { name, patterns, type, value, isNeutral } = req.body as {
          name: string;
          patterns?: string[];
          type: CategoryType;
          value: number;
          isNeutral: boolean;
        };

        const category = await createCategory(
          name,
          type,
          patterns,
          value,
          isNeutral
        );
        return sucessResponse({ category });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao criar categoria', error: err });
      }
    },
  });

  fastify.put('/:id', {
    schema: {
      ...CategoryUpdateEndpointSchema,
      tags: ['Category'],
      description: 'Atualiza categoria e seus padrões',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      try {
        const { id } = req.params as { id: string };
        const { name, patterns, type, value, isNeutral } = req.body as {
          name?: string;
          patterns?: string[];
          type?: CategoryType;
          value?: number;
          isNeutral?: boolean;
        };

        const categoryId = Number(id);
        const updatedCategory = await updateCategory(
          categoryId,
          name,
          type,
          value,
          patterns,
          isNeutral
        );

        return sucessResponse({ category: updatedCategory });
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao atualizar categoria', error: err });
      }
    },
  });

  fastify.delete('/:id', {
    schema: {
      ...CategoryDeleteEndpointSchema,
      tags: ['Category'],
      description: 'Remove categoria e seus padrões',
    },
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      try {
        const { id } = req.params as { id: string };
        const categoryId = Number(id);

        await deleteCategory(categoryId);
        return sucessResponse({}, 'Categoria removida com sucesso');
      } catch (err) {
        return reply
          .status(500)
          .send({ message: 'Erro ao deletar categoria', error: err });
      }
    },
  });
};
