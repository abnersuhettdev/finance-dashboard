import { FastifyPluginAsync, FastifyReply } from 'fastify';
import { Body } from '../@types/Body';
import { FastifyTypedInstance } from '../@types/fastify-instance';
import { sucessResponse } from '../lib/mount-response';
import { createUser, loginUser } from '../service/user.service';
import { authSchemas } from '../validator/auth';

const REMEMBER_EXPIRES = '30d';
const NOREMEMBER_EXPIRES = '12h';

export const authController: FastifyPluginAsync = async (
  fastify: FastifyTypedInstance
) => {
  fastify.post<Body<{ email: string; name: string; password: string }>>(
    '/register',
    {
      handler: async (req, reply: FastifyReply) => {
        const user = await createUser(req.body);
        const token = fastify.jwt.sign({ id: user.id });
        return reply.status(200).send(sucessResponse({ token }));
      },
      schema: {
        tags: ['auth'],
        body: authSchemas.register.body,
        response: authSchemas.register.response,
        description: 'Endpoint para registro de usuário',
      },
    }
  );

  fastify.post<Body<{ email: string; password: string; remember: boolean }>>(
    '/login',
    {
      handler: async (req) => {
        const { email, password, remember } = req.body;

        const user = await loginUser({ email, password });

        const expiresIn = remember ? REMEMBER_EXPIRES : NOREMEMBER_EXPIRES;

        const token = fastify.jwt.sign({ id: user.id }, { expiresIn });

        return sucessResponse({ token, expiresIn });
      },
      schema: {
        tags: ['auth'],
        body: authSchemas.login.body,
        response: authSchemas.login.response,
        description: 'Endpoint para login de usuário',
      },
    }
  );
};
