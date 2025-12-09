import {
  errorCodes,
  FastifyError,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { AppError } from "../lib/appError";
import { errorResponse } from "../lib/mount-response";
import { ERRORS_LABELS } from "../utils/error";

export async function exceptionHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  console.log({ error });
  if (error instanceof AppError) {
    // reply.status(error.statusCode).send({
    //   status: error.statusCode,
    //   message: error.message,
    //   isOperational: true,
    //   // stack: error.stack
    // });
    reply.status(error.statusCode).send(errorResponse(error.message));
  }
  // TODO: adaptar forma da validação
  if (error.code === "FST_ERR_VALIDATION" && error.validation) {
    const missing: string[] = [];
    error.validation.forEach((i) => {
      console.log(i.params);
      missing.push(i.instancePath.replaceAll("/", ""));
    });
    reply.status(422).send(
      errorResponse(ERRORS_LABELS.VALIDATION_ERROR, {
        fields: missing,
        message: error.message.split(" ").slice(1).join(" "),
      })
    );
  }
  reply.status(500).send(errorResponse(ERRORS_LABELS.INTERNAL_SERVER_ERROR));
  // reply
  //   .status(error.statusCode || 500)
  //   .send({ ...error, isOperational: false });
}
