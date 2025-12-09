import { FastifyPluginAsync } from 'fastify';
import z from 'zod';
import { sucessResponse } from '../lib/mount-response';
import {
  createManualStatement,
  createStatementsFromImport,
  deleteManyStatements,
  deleteStatement,
  getStatementById,
  getStatements,
  updateStatement,
} from '../service/statements.service';
import { parseCsv, parseOfxOrOfc, parseXlsx } from '../utils/file-parser';
import {
  deleteManyBodySchema,
  statementBodySchema,
  statementParamsSchema,
  StatementsEndpointSchema,
  statementsQuerySchema,
} from '../validator/statements';

export const statementsController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof statementsQuerySchema>;
  }>('/', {
    schema: {
      tags: ['Statements'],
      description: 'Retorna os extratos do usuário com paginação e filtros',
      headers: StatementsEndpointSchema.headers,
      querystring: statementsQuerySchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const {
        page,
        limit,
        fromDate,
        toDate,
        description,
        categories,
        bankAccounts,
        showOnlyDuplicates,
        showOnlyNonCategorized,
      } = req.query;

      const offset = (page - 1) * limit;
      const from = fromDate ? new Date(fromDate) : undefined;
      const to = toDate ? new Date(toDate) : undefined;

      try {
        const [statements, total, totalDuplicates, totalNonCategorized] =
          await getStatements({
            fromDate: from,
            toDate: to,
            description,
            categories,
            bankAccounts,
            limit,
            offset,
            showOnlyDuplicates,
            showOnlyNonCategorized,
          });

        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          statements,
          totalDuplicates,
          totalNonCategorized,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems: total,
            perPage: limit,
          },
        });
      } catch (err) {
        console.error(err);
        return reply
          .status(500)
          .send({ ok: false, message: 'Erro ao buscar extratos' });
      }
    },
  });

  fastify.get<{
    Params: z.infer<typeof statementParamsSchema>;
  }>('/:id', {
    schema: {
      tags: ['Statements'],
      description: 'Buscar um extrato pelo ID',
      headers: StatementsEndpointSchema.headers,
      params: statementParamsSchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { id } = req.params;
      const statement = await getStatementById(id);

      if (!statement)
        return reply
          .status(404)
          .send({ ok: false, message: 'Extrato não encontrado' });

      return reply.send({ ok: true, statement: statement });
    },
  });

  fastify.put<{
    Params: z.infer<typeof statementParamsSchema>;
    Body: Partial<z.infer<typeof statementBodySchema>>;
  }>('/:id', {
    schema: {
      tags: ['Statements'],
      description: 'Atualiza um extrato pelo ID',
      headers: StatementsEndpointSchema.headers,
      params: statementParamsSchema,
      body: statementBodySchema.partial(),
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { id } = req.params;
      try {
        const updated = await updateStatement({ id, ...req.body });
        return reply.send({ ok: true, data: updated });
      } catch (err: any) {
        return reply.status(400).send({ ok: false, message: err.message });
      }
    },
  });

  fastify.delete<{
    Params: z.infer<typeof statementParamsSchema>;
  }>('/:id', {
    schema: {
      tags: ['Statements'],
      description: 'Deleta um extrato pelo ID',
      headers: StatementsEndpointSchema.headers,
      params: statementParamsSchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { id } = req.params;
      try {
        const deleted = await deleteStatement(id);
        if (!deleted)
          return reply
            .status(404)
            .send({ ok: false, message: 'Extrato não encontrado' });

        return reply.send({
          ok: true,
          message: 'Extrato deletado com sucesso',
        });
      } catch (err) {
        console.error(err);
        return reply
          .status(500)
          .send({ ok: false, message: 'Erro ao deletar extrato' });
      }
    },
  });

  fastify.delete<{
    Body: z.infer<typeof deleteManyBodySchema>;
  }>('/', {
    schema: {
      tags: ['Statements'],
      description: 'Deleta uma lista de extratos pelos IDs',
      headers: StatementsEndpointSchema.headers,
      body: deleteManyBodySchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { ids } = req.body;
      try {
        const result = await deleteManyStatements(ids);
        return reply.send(result);
      } catch (err) {
        console.error(err);
        return reply
          .status(500)
          .send({ ok: false, message: 'Erro ao deletar extrato' });
      }
    },
  });

  fastify.post<{
    Body: z.infer<typeof statementBodySchema>;
  }>('/manual', {
    schema: {
      tags: ['Statements'],
      description: 'Cria um extrato manualmente',
      headers: StatementsEndpointSchema.headers,
      body: statementBodySchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      try {
        const created = await createManualStatement({ ...req.body });
        return sucessResponse(created);
      } catch (err: any) {
        return reply.status(400).send({ ok: false, message: err.message });
      }
    },
  });

  fastify.post(
    '/import/:type/:allowDuplicates',
    {
      schema: {
        tags: ['Statements'],
        description: 'Cria extratos através de imports',
      },
    },
    async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { type, allowDuplicates } = req.params as any;

      if (!type)
        return reply
          .status(400)
          .send({ ok: false, message: 'Parâmetro "type" é obrigatório' });

      const files = await req.files();
      const parsedResults: any[] = [];

      for await (const file of files) {
        const buffer = await file.toBuffer();

        let parsedData: any[] = [];
        if (file.mimetype.includes('csv') || file.filename.endsWith('.csv')) {
          parsedData = parseCsv(buffer);
        } else if (
          file.mimetype.includes('excel') ||
          file.filename.endsWith('.xlsx')
        ) {
          parsedData = parseXlsx(buffer);
        } else if (
          file.mimetype.includes('ofx') ||
          file.mimetype.includes('xml') ||
          file.filename.endsWith('.ofx') ||
          file.filename.endsWith('.ofc')
        ) {
          parsedData = parseOfxOrOfc(buffer);
        }

        if (parsedData.length) {
          await createStatementsFromImport({
            statements: parsedData,
            bankAccount: type,
            allowDuplicates,
          });
        }

        parsedResults.push({
          filename: file.filename,
          mimetype: file.mimetype,
          size: buffer.length,
          rows: parsedData,
        });
      }

      return reply.send({
        ok: true,
        type,
        message: `${parsedResults.length} arquivo(s) processado(s)`,
        files: parsedResults,
      });
    }
  );
};
