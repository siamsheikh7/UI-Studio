import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError, asyncHandler } from "../middlewares/errorHandler.js";
import type { ProjectGenerationService } from "../services/generation.service.js";
import { generationHistoryQuerySchema } from "../validation/generation.schemas.js";

export function createGenerationController(
  generationService: ProjectGenerationService
): {
  generate: RequestHandler;
  list: RequestHandler;
  get: RequestHandler;
} {
  return {
    generate: asyncHandler(async (req, res) => {
      const idempotencyKey = parseIdempotencyKey(req.get("idempotency-key"));
      const result = await generationService.generateForProject(
        req.auth!.userId,
        getParameter(req, "id"),
        req.body,
        idempotencyKey
      );
      res.status(result.replayed ? 200 : 201).json({
        status: "success",
        data: {
          generation: result.generation,
          project: result.project,
          replayed: result.replayed,
        },
      });
    }),

    list: asyncHandler(async (req, res) => {
      const parsedQuery = generationHistoryQuerySchema.safeParse(req.query);
      if (!parsedQuery.success) {
        throw new AppError(
          "Invalid generation history query",
          400,
          parsedQuery.error.issues
        );
      }
      const result = await generationService.listProjectGenerations(
        req.auth!.userId,
        getParameter(req, "id"),
        parsedQuery.data
      );
      res.json({
        status: "success",
        data: result.generations,
        pagination: result.pagination,
      });
    }),

    get: asyncHandler(async (req, res) => {
      const generation = await generationService.getProjectGeneration(
        req.auth!.userId,
        getParameter(req, "id"),
        getParameter(req, "generationId")
      );
      res.json({ status: "success", data: generation });
    }),
  };
}

function getParameter(
  request: Parameters<RequestHandler>[0],
  name: string
): string {
  const value = request.params[name];
  if (typeof value !== "string") {
    throw new AppError("Invalid resource ID", 400);
  }
  return value;
}

function parseIdempotencyKey(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const result = z.string().regex(/^[!-~]{1,128}$/).safeParse(value);
  if (!result.success) {
    throw new AppError("Invalid Idempotency-Key header", 400);
  }
  return result.data;
}
