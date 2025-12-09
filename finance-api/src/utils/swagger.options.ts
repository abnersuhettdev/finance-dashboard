import { SwaggerOptions } from '@fastify/swagger';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';

export const swaggerOptions: SwaggerOptions = {
  openapi: {
    info: {
      title: 'Finance API',
      description: 'Finance API Documentation',
      version: '0.1.0',
    },
  },
  transform: jsonSchemaTransform,
};
