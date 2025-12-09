import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

const PlatformSchema = z.object({
  id: z.number().int(),
  label: z.string(),
  key: z.string(),
  retentionActive: z.boolean().optional(),
  daysAmount: z.number().optional(),
  onlyBusinessDays: z.boolean().optional(),
  updatedAt: z.date().optional(),
});

export const PlatformParamsSchema = z.object({
  id: z.coerce.number(),
});

export const SuccessPlatformResponseSchema = z.object({
  ok: z.literal(true),
  platform: PlatformSchema.optional(),
  error: z.null(),
  message: z.string().optional(),
});

export const PlatformUpdateBodySchema = z.object({
  retentionActive: z.boolean().optional(),
  daysAmount: z.number().optional(),
  onlyBusinessDays: z.boolean().optional(),
});

export const PlatformUpdateEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  params: PlatformParamsSchema,
  body: PlatformUpdateBodySchema,
  response: {
    200: SuccessPlatformResponseSchema,
    ...errorResponseSchema(400, ERRORS_LABELS.BAD_REQUEST),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(404, ERRORS_LABELS.NOT_FOUND),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};
