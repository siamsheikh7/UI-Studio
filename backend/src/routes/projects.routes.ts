import { Router } from "express";
import rateLimit from "express-rate-limit";
import { createGenerationController } from "../controllers/generation.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError } from "../middlewares/errorHandler.js";
import { validateBody } from "../middlewares/validation.js";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../controllers/project.controller.js";
import { projectGenerationService } from "../services/generation.service.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validation/project.schemas.js";
import { generateProjectSchema } from "../validation/generation.schemas.js";

const generationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.auth?.userId ?? "unauthenticated",
  message: {
    status: "fail",
    message: "Too many website generation requests",
  },
});

export function createProjectsRouter(
  generationService = projectGenerationService
): Router {
  const router = Router();
  const generationController = createGenerationController(generationService);

  router.use(authenticate);

  for (const parameter of ["id", "generationId"]) {
    router.param(parameter, (_req, _res, next, value: string) => {
      if (!/^[\da-f]{24}$/i.test(value)) {
        next(new AppError(`Invalid ${parameter}`, 400));
        return;
      }
      next();
    });
  }

  router.get("/", listProjects);
  router.post("/", validateBody(createProjectSchema), createProject);
  router.post(
    "/:id/generations",
    generationLimiter,
    validateBody(generateProjectSchema),
    generationController.generate
  );
  router.get("/:id/generations", generationController.list);
  router.get("/:id/generations/:generationId", generationController.get);
  router.get("/:id", getProject);
  router.patch("/:id", validateBody(updateProjectSchema), updateProject);
  router.delete("/:id", deleteProject);

  return router;
}

const router = createProjectsRouter();

export default router;
