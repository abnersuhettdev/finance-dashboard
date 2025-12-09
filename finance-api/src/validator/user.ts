import z from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema } from './response';

const UserSchema = z.object({
  id: z.number().int(),
  email: z.string().email(),
  name: z.string().optional(),
  createdAt: z.date(),
  remember: z.boolean().optional(),
});

export const DeleteResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    message: z.string(),
  }),
  error: z.null(),
  message: z.string().optional(),
});

export const SuccessResponseSchema = z.object({
  ok: z.literal(true),
  data: UserSchema,
  error: z.null(),
  message: z.string().optional(),
});

export const UserEndpointSchema = {
  headers: z.object({
    authorization: z
      .string({ description: 'Token JWT' })
      .nonempty('Token JWT é obrigatório.'),
  }),
  response: {
    200: SuccessResponseSchema,
    404: z.object({
      message: z.string({
        description: 'Mensagem de erro, quando usuário não existe',
      }),
    }),
    ...errorResponseSchema(404, ERRORS_LABELS.USER_NOT_FOUND),
    ...errorResponseSchema(401, ERRORS_LABELS.JWT),
    ...errorResponseSchema(500, ERRORS_LABELS.INTERNAL_SERVER_ERROR),
  },
};
