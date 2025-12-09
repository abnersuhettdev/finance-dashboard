export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
  fields: string[];
  constructor(message: string, statusCode = 400, fields: string[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;
    this.fields = fields;
    Error.captureStackTrace(this, this.constructor);
  }
}
