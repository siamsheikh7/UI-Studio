import type { RequestHandler } from "express";
import { AppError, asyncHandler } from "./errorHandler.js";
import { verifyAccessToken } from "../services/auth.service.js";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
      };
    }
  }
}

export const authenticate: RequestHandler = asyncHandler((req, _res, next) => {
  const authorization = req.get("authorization");
  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) {
    throw new AppError("Authentication required", 401);
  }

  req.auth = verifyAccessToken(match[1]);
  next();
});
