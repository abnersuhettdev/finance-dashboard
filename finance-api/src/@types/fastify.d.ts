import 'fastify';
declare module 'fastify' {
  interface FastifyRequest {
    userLogged: {
      id: number;
      email: string;
      name: string | null;
    };
  }
}
