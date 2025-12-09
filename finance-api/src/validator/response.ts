import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
export function sucessResponseSchema(
  schema: z.ZodObject<any> | z.ZodArray<any> | z.ZodEffects<any>,
  status: number = 200
) {
  return {
    [status]: z.union([
      z.object({
        data: schema,
        error: z.null(),
        message: z.string().optional(),
        ok: z.literal(true),
      }),
      z.any(),
    ]),
  };
}

export function errorResponseSchema(status: number = 500, error?: string) {
  return {
    [status]: z.union([
      z.object({
        data: z.null(),
        error: error ? z.literal(error) : z.string(),
        message: z.string().optional(),
        ok: z.literal(false),
        fields: z.array(z.string()).optional(),
      }),
      z.any(),
    ]),
  };
}

export function validationErrorResponseSchema() {
  return {
    422: z.union([
      z.object({
        data: z.null(),
        error: z.literal(ERRORS_LABELS.VALIDATION_ERROR),
        message: z.string().optional(),
        ok: z.literal(false),
        fields: z.array(z.string()).optional(),
      }),
      z.any(),
    ]),
  };
}

export function withAuth() {
  return {
    headers: z.object({
      authorization: z
        .string({ description: 'Token JWT' })
        // .jwt({ alg })
        .nonempty('Token JWT é obrigatório.'),
    }),
  };
}
