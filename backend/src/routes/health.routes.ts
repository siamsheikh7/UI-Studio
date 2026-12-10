import { Router } from "express";
import { getDatabaseStatus } from "../config/database.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (_req, res) => {
    const database = getDatabaseStatus();
    const healthy = database.status === "connected";
    res.status(healthy ? 200 : 503).json({
      success: healthy,
      data: {
        status: healthy ? "healthy" : "degraded",
        database: {
          status: database.status,
          configured: database.configured,
        },
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      },
    });
  })
);

export default router;
