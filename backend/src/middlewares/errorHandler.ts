import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import { logger } from "../config/pino.js";

export class AppError extends Error {
  readonly statusCode: number;
  readonly status: "fail" | "error";
  readonly details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";
    this.details = details;
  }
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const isMalformedJson =
    error instanceof SyntaxError &&
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 400;
  const appError =
    error instanceof AppError
      ? error
      : isMalformedJson
        ? new AppError("Malformed JSON request", 400)
        : new AppError(
            process.env.NODE_ENV !== "production" && error instanceof Error
              ? error.message
              : "Internal server error",
            500
          );

  logger.error(
    {
      err:
        error instanceof Error
          ? {
              type: error.name,
              message: error.message,
              stack: error.stack,
            }
          : { type: typeof error, message: "Non-Error exception" },
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
    },
    "Request failed"
  );

  const exposeMessage =
    appError.statusCode < 500 || process.env.NODE_ENV !== "production";

  res.status(appError.statusCode).json({
    status: appError.status,
    message: exposeMessage ? appError.message : "Internal server error",
    ...(appError.details ? { errors: appError.details } : {}),
  });
};

export function asyncHandler(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    status: "fail",
    message: `Not found - ${req.originalUrl}`,
  });
};

export default { errorHandler, asyncHandler, notFoundHandler };
