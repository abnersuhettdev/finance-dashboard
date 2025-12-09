import { FastifyReply, FastifyRequest } from 'fastify';
import { errorResponse } from '../lib/mount-response';
import { prisma } from '../lib/prisma.client';
import { ERRORS_LABELS } from '../utils/error';
import { isNonAuthEndPoint } from '../utils/non-auth-endpoints';

export const handleAuth = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  if (isNonAuthEndPoint(request.url, request.method)) return;

  try {
    await request.jwtVerify();
  } catch (err) {
    // console.log({ err });
    reply.status(401).send(errorResponse(ERRORS_LABELS.JWT));
  }
};

export const injectUser = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  if (isNonAuthEndPoint(request.url, request.method)) return;

  if (!request.user) {
    return reply.status(401).send(errorResponse(ERRORS_LABELS.JWT));
  }

  try {
    // Supondo que request.user seja um JWT string
    const user = request.user as { id: string };
    // Busca o usuário pelo ID do JWT
    request.userLogged = (await prisma.user.findUnique({
      where: { id: Number(user.id) },
      select: {
        id: true,
        email: true,
        name: true,
      },
    }))!;

    // Se o usuário não for encontrado, retorna erro
    if (!request.userLogged) {
      return reply
        .status(404)
        .send(errorResponse(ERRORS_LABELS.USER_NOT_FOUND));
    }
  } catch (err) {
    return reply
      .status(500)
      .send(errorResponse(ERRORS_LABELS.INTERNAL_SERVER_ERROR));
  }
};
