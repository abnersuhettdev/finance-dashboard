import { z } from 'zod';
import { ERRORS_LABELS } from '../utils/error';
import { errorResponseSchema, sucessResponseSchema } from './response';

const createUserSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  password: z.string().min(5, 'O nome deve ter pelo menos 5 caracteres.'),
});

const loginUserSchema = z.object({
  email: z.string(),
  password: z.string().min(5, 'Campos inválidos'),
  remember: z.boolean().optional().default(false),
});

const registerEndpointSchema = {
  body: createUserSchema,
  response: {
    // 201: z.object({
    //   token: z.string(),
    // }),
    ...sucessResponseSchema(z.object({ token: z.string() }), 201),
    // 400: z.object({
    //   message: z.string({
    //     description: "Mensagem de erro, quando usuário já existe",
    //   }),
    // }),
    ...errorResponseSchema(400, ERRORS_LABELS.USER_ALREADY_EXISTS),
  },
};

const loginEndpointSchema = {
  body: loginUserSchema,
  response: {
    ...sucessResponseSchema(
      z.object({ token: z.string().jwt(), expiresIn: z.string().optional() }),
      200
    ),
    ...errorResponseSchema(404, ERRORS_LABELS.USER_NOT_FOUND),
    ...errorResponseSchema(400, ERRORS_LABELS.USER_INVALID_CREDENTIALS),
  },
};

export const authSchemas = {
  register: registerEndpointSchema,
  login: loginEndpointSchema,
};
