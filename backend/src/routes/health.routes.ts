import { Router } from "express";
import { isDbEnabled } from "../config/database.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (_req, res) => {
    res.json({
      status: "ok",
      apiVersion: "v1",
      database: isDbEnabled() ? "connected" : "disabled",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  })
);

export default router;
