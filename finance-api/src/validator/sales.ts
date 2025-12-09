import { StatusType } from '@prisma/client';
import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const salesQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(15),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  platforms: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.coerce.number())
    )
    .optional(),
  status: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.nativeEnum(StatusType))
    )
    .optional(),
});

export const exportSalesQuerySchema = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  platforms: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.coerce.number())
    )
    .optional(),
  status: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.nativeEnum(StatusType))
    )
    .optional(),
});

export const salesParamsSchema = z.object({
  id: z.coerce.number(),
});

const PlatformSchema = z.object({
  id: z.number().int(),
  key: z.string(),
  label: z.string(),
});

// export const statementBodySchema = z.object({
//   date: z.preprocess((val) => new Date(val as number), z.date()),
//   bankAccount: z.string(),
//   value: z.number(),
//   description: z.string(),
//   categories: categorySchema.array(),
// });

const SalesSchema = z.object({
  id: z.number().int(),
  transactionId: z.string(),
  saleValue: z.number(),
  feesValue: z.number(),
  returnedValue: z.number().optional(),
  producerComission: z.number(),
  coProducerComission: z.number(),
  affiliatedComission: z.number(),
  netValue: z.number(),
  status: z.enum(['PAID', 'REIMBURSED', 'CHARGEBACK']),
  platformId: z.number().int(),
  createdAt: z.string().datetime(),
  platform: PlatformSchema.optional(),
});

export const SuccessResponseSchema = z.object({
  ok: z.literal(true),
  sales: z.array(SalesSchema),
  total: z.number(),
  error: z.null(),
  message: z.string().optional(),
});

export const SalesEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  querystring: salesQuerySchema,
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
