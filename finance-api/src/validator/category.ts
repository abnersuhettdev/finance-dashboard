import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const categoryQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(15),
});

export const categoryParamsSchema = z.object({
  id: z.coerce.number(),
});

export const categoryBodySchema = z.object({
  name: z.string().min(1, 'Nome da categoria é obrigatório'),
  type: z.enum(['ALL', 'GREATER_THAN', 'LESS_THAN', 'EQUAL'], {
    required_error: 'Tipo da categoria é obrigatório',
  }),
  value: z.number().min(0),
  patterns: z.array(z.string()).optional(),
  isNeutral: z.boolean().optional().default(false),
});

export const categoryUpdateBodySchema = z.object({
  name: z.string().optional(),
  type: z.enum(['ALL', 'GREATER_THAN', 'LESS_THAN', 'EQUAL']).optional(),
  value: z.number().min(0).optional(),
  patterns: z.array(z.string()).optional(),
  isNeutral: z.boolean().optional().default(false),
});

const CategoryPatternSchema = z.object({
  id: z.number().int(),
  pattern: z.string(),
  categoryId: z.number().int(),
});

const CategorySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  createdAt: z.date(),
  type: z.enum(['ALL', 'GREATER_THAN', 'LESS_THAN', 'EQUAL']),
  value: z.number().optional(),
  patterns: z.array(CategoryPatternSchema),
  isNeutral: z.boolean().optional().default(false),
});

export const SuccessCategoryResponseSchema = z.object({
  ok: z.literal(true),
  category: CategorySchema.optional(),
  categories: z.array(CategorySchema).optional(),
  error: z.null(),
  message: z.string().optional(),
});

export const CategoryListEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessCategoryResponseSchema,
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const CategoryGetByIdEndpointSchema = {
  params: categoryParamsSchema,
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessCategoryResponseSchema,
    404: z.object({ message: z.string() }),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const CategoryCreateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  body: categoryBodySchema,
  response: {
    201: SuccessCategoryResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const CategoryUpdateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: categoryParamsSchema,
  body: categoryUpdateBodySchema,
  response: {
    200: SuccessCategoryResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const CategoryDeleteEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: categoryParamsSchema,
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
