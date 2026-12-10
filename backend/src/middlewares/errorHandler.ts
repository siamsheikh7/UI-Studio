import type { Request, Response, NextFunction } from "express";
import { logger } from "../config/pino";

export class AppError extends Error {
  public statusCode: number;
  public status: string;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log the error
  logger.error({
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  }, "Application error");

  // Determine status code
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const status = err.status ?? "error";

  // Don't leak stack traces in production
  const isProduction = process.env.NODE_ENV === "production";
  const errorResponse = isProduction
    ? { message: err.message || "Internal server error" }
    : { error: err, message: err.message || "Internal server error" };

  res.status(statusCode).json({
    status,
    ...errorResponse,
  });
};

// Async wrapper for express handlers
export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    status: "fail",
    message: `Not found - ${req.originalUrl}`,
  });
};

export default { errorHandler, asyncHandler, notFoundHandler };
