import { addHours } from 'date-fns';
import ExcelJS from 'exceljs';
import { FastifyPluginAsync } from 'fastify';
import z from 'zod';
import {
  buildSalesWhere,
  DEFAULT_COLUMNS,
  streamAllSalesToWorksheet,
} from '../service/export-sales.service';
import { getSaleById, getSales } from '../service/sales.service';
import {
  exportSalesQuerySchema,
  SalesEndpointSchema,
  salesParamsSchema,
  salesQuerySchema,
} from '../validator/sales';

export const salesController: FastifyPluginAsync = async (fastify) => {
  fastify.get<{
    Querystring: z.infer<typeof salesQuerySchema>;
  }>('/', {
    schema: {
      tags: ['Sales'],
      description: 'Retorna as vendas com paginação e filtros',
      headers: SalesEndpointSchema.headers,
      querystring: salesQuerySchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { page, limit, fromDate, toDate, platforms, status } = req.query;

      const offset = (page - 1) * limit;
      const from = fromDate ? addHours(new Date(fromDate), -3) : undefined;
      const to = toDate ? addHours(new Date(toDate), -3) : undefined;

      try {
        const [sales, total] = await getSales({
          fromDate: from,
          toDate: to,
          platforms,
          status,
          limit,
          offset,
        });

        const totalPages = Math.ceil(Number(total) / Number(limit));

        return reply.send({
          ok: true,
          sales,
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
          .send({ ok: false, message: 'Erro ao buscar vendas' });
      }
    },
  });

  fastify.get<{ Params: z.infer<typeof salesParamsSchema> }>('/:id', {
    schema: {
      tags: ['Sales'],
      description: 'Retorna a venda por id',
      headers: SalesEndpointSchema.headers,
      params: salesParamsSchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId)
        return reply
          .status(401)
          .send({ ok: false, message: 'Usuário não autenticado' });

      const { id } = req.params;

      try {
        const sale = await getSaleById(id);

        if (!sale)
          return reply
            .status(404)
            .send({ ok: false, message: 'Venda não encontrada' });

        return reply.send({
          ok: true,
          sale,
          error: null,
        });
      } catch (err) {
        console.error(err);
        return reply
          .status(500)
          .send({ ok: false, message: 'Erro ao buscar vendas' });
      }
    },
  });

  fastify.get<{
    Querystring: z.infer<typeof exportSalesQuerySchema>;
  }>('/export', {
    schema: {
      tags: ['Sales'],
      description:
        'Exporta TODAS as vendas filtradas em planilha Excel (sem paginação)',
      headers: SalesEndpointSchema.headers,
      querystring: exportSalesQuerySchema,
    },
    handler: async (req, reply) => {
      const userId = (req as any).userLogged?.id;
      if (!userId) {
        return reply.status(401).send({
          ok: false,
          message: 'Usuário não autenticado',
        });
      }

      const { fromDate, toDate, platforms, status } = req.query;

      try {
        const where = buildSalesWhere({ fromDate, toDate, platforms, status });
        const filename = `vendas_${new Date().toISOString().slice(0, 10)}.xlsx`;

        // --- CORS + headers ---
        reply.hijack();
        reply.raw.writeHead(200, {
          'Access-Control-Allow-Origin':
            req.headers.origin || 'http://localhost:3000',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Expose-Headers': 'Content-Disposition',
          'Content-Type':
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Encoding': 'identity',
          'Cache-Control': 'no-store, max-age=0',
        });

        // --- ExcelJS streaming ---
        const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
          stream: reply.raw,
          useStyles: true,
        });

        const worksheet = workbook.addWorksheet('Vendas');
        worksheet.columns = DEFAULT_COLUMNS as any;

        await streamAllSalesToWorksheet(worksheet, where);

        await worksheet.commit();
        await workbook.commit();

        reply.raw.end();
      } catch (err) {
        console.error('[EXPORT ERROR]', err);

        // fallback seguro se algo falhar após o hijack
        try {
          if (!reply.raw.headersSent) {
            reply.raw.writeHead(500, {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin':
                req.headers.origin || 'http://localhost:3000',
              'Access-Control-Allow-Credentials': 'true',
            });
          }
          reply.raw.end();
        } catch {}
      }
    },
  });
};
