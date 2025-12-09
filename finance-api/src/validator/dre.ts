import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const dreQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(15),
    fromMonth: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
    toMonth: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
  })
  .refine((q) => (!q.fromMonth && !q.toMonth) || (q.fromMonth && q.toMonth), {
    message: 'fromMonth e toMonth devem ser enviados juntos',
  })
  .refine(
    (q) => {
      if (!q.fromMonth || !q.toMonth) return true;
      return q.fromMonth <= q.toMonth;
    },
    { message: 'fromMonth deve ser anterior ou igual a toMonth' }
  )
  .refine(
    (q) => {
      if (!q.fromMonth || !q.toMonth) return true;
      const [fy, fm] = q.fromMonth.split('-').map(Number);
      const [ty, tm] = q.toMonth.split('-').map(Number);
      const months = (ty - fy) * 12 + (tm - fm);
      return months <= 12;
    },
    { message: 'O intervalo máximo permitido é de 1 ano' }
  );

export const dreParamsSchema = z.object({
  id: z.coerce.number(),
});

export const dreBodySchema = z.object({
  year: z.number().min(2000, 'Ano inválido'),
  month: z.number().min(1).max(12, 'Mês inválido'),
});

export const dreUpdateBodySchema = z.object({
  year: z.number().min(2000).optional(),
  month: z.number().min(1).max(12).optional(),
});

const DreSchema = z.object({
  id: z.number().int(),
  year: z.number(),
  month: z.number(),
  revenues: z.number().optional(),
  deductions: z.number().optional(),
  costs: z.number().optional(),
  grossProfit: z.number().optional(),
  operatingExpenses: z.number().optional(),
  financialResults: z.number().optional(),
  netProfit: z.number().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const SuccessDreResponseSchema = z.object({
  ok: z.literal(true),
  dre: z.any().optional(),
  dres: z.array(DreSchema).optional(),
  error: z.null(),
  message: z.string().optional(),
});

export const DreListEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  querystring: dreQuerySchema,
  response: {
    200: SuccessDreResponseSchema,
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const DreGetByIdEndpointSchema = {
  params: dreParamsSchema,
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessDreResponseSchema,
    404: z.object({ message: z.string() }),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const DreCreateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  body: dreBodySchema,
  response: {
    201: SuccessDreResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const DreUpdateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: dreParamsSchema,
  body: z.any(),
  response: {
    200: SuccessDreResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const DreDeleteEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: dreParamsSchema,
  response: {
    200: z.object({
      ok: z.literal(true),
      error: z.null(),
      message: z.string(),
    }),
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};
