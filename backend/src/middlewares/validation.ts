import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "./errorHandler.js";

export function validateBody<T>(schema: z.ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        new AppError("Request validation failed", 400, result.error.issues)
      );
      return;
    }

    req.body = result.data;
    next();
  };
}
