import { Router, Request, Response } from "express";
import { asyncHandler } from "../middlewares/errorHandler";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    });
  })
);

export default router;
