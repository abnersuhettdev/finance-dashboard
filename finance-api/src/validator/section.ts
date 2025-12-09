import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

export const sectionQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(15),
});

export const sectionParamsSchema = z.object({
  id: z.coerce.number(),
});

export const sectionBodySchema = z.object({
  name: z.string().min(1, 'Nome do cento de custo é obrigatório'),
  categories: z.array(z.number()).optional(),
});

export const sectionUpdateBodySchema = z.object({
  name: z.string().optional(),
  categories: z.array(z.number()).optional(),
});

const CategorySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  createdAt: z.date(),
});

const SectionSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categories: z.array(CategorySchema).optional(),
});

export const SuccessSectionResponseSchema = z.object({
  ok: z.literal(true),
  section: SectionSchema.optional(),
  sections: z.array(SectionSchema).optional(),
  error: z.null(),
  message: z.string().optional(),
});

// Endpoint Schemas
export const SectionListEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessSectionResponseSchema,
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const SectionGetByIdEndpointSchema = {
  params: sectionParamsSchema,
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessSectionResponseSchema,
    404: z.object({ message: z.string() }),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const SectionCreateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  body: sectionBodySchema,
  response: {
    201: SuccessSectionResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const SectionUpdateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: sectionParamsSchema,
  body: sectionUpdateBodySchema,
  response: {
    200: SuccessSectionResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};

export const SectionDeleteEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: sectionParamsSchema,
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
