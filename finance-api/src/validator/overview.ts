import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const overviewBodySchema = z.object({
  totalCash: z.number().optional(),
  expenses: z.number().optional(),
  retainedBalance: z.number().optional(),
  availableBalance: z.number().optional(),
  month: z.number(),
  year: z.number(),
});

const overviewSchema = z.object({
  id: z.number().int(),
  totalCash: z.number(),
  expenses: z.number(),
  retainedBalance: z.number(),
  availableBalance: z.number(),
});

export const SuccessResponseSchema = z.object({
  ok: z.literal(true),
  data: overviewSchema,
  error: z.null(),
  message: z.string().optional(),
});

export const ExpensesByCategoryQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
});

export const OverviewEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessResponseSchema,
    404: z.object({
      message: z.string({
        description: 'Mensagem de erro, quando dado não existe',
      }),
    }),
    ...errorResponseSchema(404, ERRORS_LABELS.USER_NOT_FOUND),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};
