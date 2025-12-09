import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

// Query params para paginação
export const feeQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(15),
  platforms: z
    .preprocess(
      (val) => (val ? (Array.isArray(val) ? val : [val]) : []),
      z.array(z.coerce.number())
    )
    .optional(),
});

export const feeParamsSchema = z.object({
  id: z.coerce.number(),
});

export const feeBodySchema = z.object({
  name: z.string().min(1, 'Nome da taxa é obrigatório'),
  type: z.enum(['FIXED', 'PERCENTAGE'], {
    required_error: 'Tipo da taxa é obrigatório',
  }),
  value: z.number().min(0, 'Valor deve ser maior ou igual a 0'),
  offer: z.string().optional(),
  platforms: z.array(z.number()).optional(),
});

export const feeUpdateBodySchema = z.object({
  name: z.string().optional(),
  type: z.enum(['FIXED', 'PERCENTAGE']).optional(),
  value: z.number().min(0).optional(),
  offer: z.string().optional(),
  platforms: z.array(z.number()).optional(),
});

const FeeSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  type: z.enum(['FIXED', 'PERCENTAGE']),
  value: z.number(),
  offer: z.string(),
  platforms: z
    .array(
      z.object({
        id: z.number().int(),
        key: z.string(),
        label: z.string(),
      })
    )
    .optional(),
});

export const SuccessFeeResponseSchema = z.object({
  ok: z.literal(true),
  fee: FeeSchema.optional(),
  fees: z.array(FeeSchema).optional(),
  error: z.null(),
  message: z.string().optional(),
});

export const FeeListEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessFeeResponseSchema,
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const FeeGetByIdEndpointSchema = {
  params: feeParamsSchema,
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessFeeResponseSchema,
    404: z.object({ message: z.string() }),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const FeeCreateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  body: feeBodySchema,
  response: {
    201: SuccessFeeResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const FeeUpdateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: feeParamsSchema,
  body: feeUpdateBodySchema,
  response: {
    200: SuccessFeeResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const FeeDeleteEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: feeParamsSchema,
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
