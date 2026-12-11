import express, {
  type Application,
  type Request,
  type Router,
  type Response,
} from "express";
import { env } from "./config/env.js";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import { pinoHttpInstance } from "./config/pino.js";
import {
  asyncHandler,
  errorHandler,
  notFoundHandler,
} from "./middlewares/errorHandler.js";
import healthRoutes from "./routes/health.routes.js";
import projectsRoutes from "./routes/projects.routes.js";
import authRoutes from "./routes/auth.routes.js";

export function createApp(projectRouter: Router = projectsRoutes): Application {
  const app: Application = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );
  app.use(pinoHttpInstance);
  app.use(express.json({ limit: "64kb" }));
  app.use(express.urlencoded({ extended: true, limit: "10kb" }));
  app.use(cookieParser());

  app.use(
    "/api/",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        status: "fail",
        message: "Too many requests from this IP, please try again later.",
      },
    })
  );

  app.use("/api/v1", healthRoutes);
  app.use("/api/v1/projects", projectRouter);
  app.use("/api/v1/auth", authRoutes);

  app.use("/api/v1", (_req: Request, res: Response) => {
    res.status(404).json({ status: "fail", message: "API endpoint not found" });
  });
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export { app };
