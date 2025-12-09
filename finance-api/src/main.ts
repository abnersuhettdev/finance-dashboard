import type { FastifyCookieOptions } from '@fastify/cookie';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import Fastify from 'fastify';

import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import 'dotenv/config';
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { authController } from './controller/auth.controller';
import { categoryController } from './controller/category.controller';
import { dreController } from './controller/dre.controller';
import { feesController } from './controller/fees.controller';
import { overviewController } from './controller/overview.controller';
import { platformsController } from './controller/platforms.controller';
import { salesController } from './controller/sales.controller';
import { sectionsController } from './controller/sections.controller';
import { statementsController } from './controller/statements.controller';
import { userController } from './controller/user.controller';
import { webhookController } from './controller/webhook.controller';
import { exceptionHandler } from './middleware/exception-handler';
import { handleAuth, injectUser } from './middleware/jwt';
import { swaggerOptions } from './utils/swagger.options';

const server = Fastify({
  // logger: true,
  trustProxy: true,
}).withTypeProvider<ZodTypeProvider>();

const DEV_URL = process.env.DEV_URL;
const PROD_URL = process.env.PROD_URL;

server.register(cors, {
  origin: (origin, cb) => {
    cb(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

server.register(cookie, {
  secret: process.env.COOKIE_SECRET,
  parseOptions: {},
} as FastifyCookieOptions);

server.register(multipart);

server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

server.register(fastifySwagger, swaggerOptions);
server.register(fastifySwaggerUi, { routePrefix: '/docs' });
server.setErrorHandler(exceptionHandler);

server.addHook('onRequest', (request, reply, done) => {
  if (request.url.startsWith('/sales')) {
    const origin = request.headers.origin;
    const allowedOrigins = [DEV_URL, PROD_URL];

    if (origin && !allowedOrigins.includes(origin)) {
      reply.status(403).send({ error: 'Origin não permitida pelo CORS' });
      return;
    }
  }
  done();
});

server.register(webhookController, { prefix: '/webhook' });
server.register(authController, { prefix: '/auth' });

server.register(jwt, {
  secret: process.env.JWT_SECRET || 'secret',
});

server.addHook('onRequest', handleAuth);
server.addHook('onRequest', injectUser);

server.register(userController, { prefix: '/user' });
server.register(overviewController, { prefix: '/overview' });
server.register(categoryController, { prefix: '/categories' });
server.register(statementsController, { prefix: '/statements' });
server.register(sectionsController, { prefix: '/sections' });
server.register(feesController, { prefix: '/fees' });
server.register(platformsController, { prefix: '/platforms' });
server.register(salesController, { prefix: '/sales' });
server.register(dreController, { prefix: '/dre' });

server.listen({ port: Number(process.env.PORT || 3333) }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server listening at ${address}`);
});
