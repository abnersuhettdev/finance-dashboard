import { FastifyPluginAsync, FastifyReply } from 'fastify';
import { sucessResponse } from '../lib/mount-response';
import { getUserById } from '../service/user.service';
import { UserEndpointSchema } from '../validator/user';

export const userController: FastifyPluginAsync = async (fastify) => {
  fastify.get('/me', {
    handler: async (req, reply: FastifyReply) => {
      const userId = req.userLogged.id;

      if (!userId) {
        return reply.status(401).send({ message: 'Usuário não autenticado' });
      }

      const user = await getUserById(userId);
      if (!user)
        return reply.status(404).send({ message: 'Usuário não encontrado' });
      return sucessResponse(user);
    },
    schema: {
      ...UserEndpointSchema,
      tags: ['User'],
      description: 'Retorna dados do usuário logado',
    },
  });
};
