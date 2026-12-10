import express, { type Application, type Request, type Response } from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import { connectDB, isDbEnabled } from "./config/database";
import { logger } from "./config/pino";
import { errorHandler, asyncHandler } from "./middlewares/errorHandler";
import healthRoutes from "./routes/health.routes";
import projectsRoutes from "./routes/projects.routes";
import authRoutes from "./routes/auth.routes";

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Cookie parser
app.use(cookieParser());

// HTTP request logger (dev in dev, compact in prod)
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per window
  message: { status: "error", message: "Too many requests from this IP, please try again later." },
});
app.use("/api/", limiter);

// Health check endpoint - always available
app.get("/api/v1/health", asyncHandler(async (_req: Request, res: Response) => {
  const dbStatus = isDbEnabled() ? "connected" : "disabled (simulated)";
  res.json({
    status: "ok",
    apiVersion: "v1",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}));

// API v1 routes
app.use("/api/v1/projects", projectsRoutes);
app.use("/api/v1/auth", authRoutes);

// 404 handler for API routes
app.use("/api/v1", (_req: Request, res: Response) => {
  res.status(404).json({
    status: "fail",
    message: "API endpoint not found",
  });
});

// Unknown route handler
app.all("*", (_req: Request, res: Response) => {
  res.status(404).json({
    status: "fail",
    message: "Route not found",
  });
});

// Global error handler
app.use(errorHandler.errorHandler);

export { app };
