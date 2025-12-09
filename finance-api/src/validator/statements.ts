import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const statementsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(15),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  description: z.string().optional(),
  categories: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.string())
    )
    .optional(),
  bankAccounts: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.string())
    )
    .optional(),
  showOnlyNonCategorized: z
    .preprocess((v) => v === 'true' || v === true, z.boolean())
    .default(false),
  showOnlyDuplicates: z
    .preprocess((v) => v === 'true' || v === true, z.boolean())
    .default(false),
});

export const deleteManyBodySchema = z.object({
  ids: z.array(z.number().int().positive()).min(1, 'Informe ao menos um ID'),
});

export const statementParamsSchema = z.object({
  id: z.coerce.number(),
});

const categorySchema = z.object({
  id: z.number(),
  name: z.string(),
});

export const statementBodySchema = z.object({
  date: z.preprocess((val) => new Date(val as number), z.date()),
  bankAccount: z.string(),
  value: z.number(),
  description: z.string(),
  categories: categorySchema.array(),
});

const StatementSchema = z.object({
  id: z.number().int(),
  totalCash: z.number(),
  expenses: z.number(),
  retainedBalance: z.number(),
  availableBalance: z.number(),
});

export const SuccessResponseSchema = z.object({
  ok: z.literal(true),
  statements: StatementSchema,
  error: z.null(),
  message: z.string().optional(),
});

export const StatementsEndpointSchema = {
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
