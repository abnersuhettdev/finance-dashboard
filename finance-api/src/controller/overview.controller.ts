import { endOfMonth, startOfMonth } from 'date-fns';
import { FastifyPluginAsync, FastifyReply } from 'fastify';
import { sucessResponse } from '../lib/mount-response';
import { getFeesByPlatform } from '../service/fees.service';
import {
  getDailyCashflow,
  getDailyCashHistory,
  getDailyRevenueByPlatform,
  getExpectedByPlatform,
  getOverviewByMonth,
  updateOverview,
} from '../service/overview.service';
import { getExpensesByCategory } from '../service/statements.service';
import {
  ExpensesByCategoryQuerySchema,
  overviewBodySchema,
  OverviewEndpointSchema,
} from '../validator/overview';

export const overviewController: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      const { month, year } = req.query as { month?: string; year?: string };

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const selectedMonth = month
        ? parseInt(month, 10)
        : new Date().getMonth() + 1;
      const selectedYear = year ? parseInt(year, 10) : new Date().getFullYear();

      const overview = await getOverviewByMonth(selectedMonth, selectedYear);

      if (!overview)
        return reply.status(404).send({ message: 'Dados não encontrados' });
      return sucessResponse(overview);
    },
    schema: {
      ...OverviewEndpointSchema,
      tags: ['Overview'],
      description: 'Retorna dados do usuário logado',
    },
  });

  fastify.get('/by-category', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const query = ExpensesByCategoryQuerySchema.parse(req.query);

      let fromDate: Date;
      let toDate: Date;

      if (query.month) {
        const [year, month] = query.month.split('-').map(Number);
        const baseDate = new Date(year, month - 1, 1);
        fromDate = startOfMonth(baseDate);
        toDate = endOfMonth(baseDate);
      } else {
        fromDate = query.fromDate
          ? new Date(query.fromDate)
          : startOfMonth(new Date());
        toDate = query.toDate ? new Date(query.toDate) : endOfMonth(new Date());
      }

      const expensesbyCategory = await getExpensesByCategory({
        fromDate,
        toDate,
      });
      const expensesbyFees = await getFeesByPlatform({
        fromDate,
        toDate,
      });

      const data = [...expensesbyCategory, ...expensesbyFees];

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description: 'Retorna os gastos agregados por categoria',
      querystring: ExpensesByCategoryQuerySchema,
    },
  });

  fastify.put('/update', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const body = req.body as Partial<{
        totalCash: number;
        expenses: number;
        retainedBalance: number;
        availableBalance: number;
        month: number;
        year: number;
      }>;

      if (!body.month || !body.year) {
        return reply
          .status(400)
          .send({ message: 'Mês e ano são obrigatórios' });
      }

      const updated = await updateOverview(body.month, body.year, body);

      if (!updated)
        return reply.status(404).send({ message: 'Dados não atualizados' });

      return sucessResponse(updated);
    },
    ...OverviewEndpointSchema,
    schema: {
      tags: ['Overview'],
      description:
        'Atualiza dados do overview (pode enviar todos os campos ou apenas alguns)',
      body: overviewBodySchema,
    },
  });

  fastify.get('/cash-flow', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };
      const data = await getDailyCashflow(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna o fluxo de caixa diário (entradas, saídas e saldo) considerando statements e sales',
    },
  });

  fastify.get('/cash-history', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };
      const data = await getDailyCashHistory(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna o histórico de caixa diário (Caixa Total, Saldo Retido e o Saldo Disponível)',
    },
  });

  fastify.get('/revenue-by-platform', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };
      const data = await getDailyRevenueByPlatform(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined,
        ['PAID']
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna o fluxo de caixa diário (entradas, saídas e saldo) considerando statements e sales',
    },
  });

  fastify.get('/refund-by-platform', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };
      const data = await getDailyRevenueByPlatform(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined,
        ['REIMBURSED']
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna o fluxo de caixa diário (entradas, saídas e saldo) considerando statements e sales',
    },
  });

  fastify.get('/chargeback-by-platform', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };
      const data = await getDailyRevenueByPlatform(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined,
        ['CHARGEBACK']
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna o fluxo de caixa diário (entradas, saídas e saldo) considerando statements e sales',
    },
  });

  fastify.get('/expected-by-platform', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;
      if (!userId)
        return reply.status(401).send({ message: 'Usuário não autenticado' });

      const { month, year } = req.query as { month?: string; year?: string };

      const data = await getExpectedByPlatform(
        month ? parseInt(month, 10) : undefined,
        year ? parseInt(year, 10) : undefined
      );

      return sucessResponse(data);
    },
    schema: {
      tags: ['Overview'],
      description:
        'Retorna a previsão de saldo por plataforma agrupado por data',
    },
  });
};
