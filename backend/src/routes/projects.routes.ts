import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../middlewares/errorHandler.js";
import { validateBody } from "../middlewares/validation.js";

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  designId: string | null;
}

const projectBodySchema = z.object({
  name: z.string().trim().min(1, "Project name is required"),
  description: z.string().trim().optional(),
});

const projectPatchSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    description: z.string().trim().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one project field is required",
  });

const router = Router();
let projects: Project[] = [];

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const querySchema = z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().max(100).default(20),
      search: z.string().optional(),
    });
    const parsedQuery = querySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw new AppError("Invalid project list query", 400, parsedQuery.error.issues);
    }

    const { page, limit, search } = parsedQuery.data;
    const normalizedSearch = search?.trim().toLowerCase();
    const filtered = normalizedSearch
      ? projects.filter(
          (project) =>
            project.name.toLowerCase().includes(normalizedSearch) ||
            project.description.toLowerCase().includes(normalizedSearch)
        )
      : projects;
    const total = filtered.length;

    res.json({
      status: "success",
      data: filtered.slice((page - 1) * limit, page * limit),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  })
);

router.post(
  "/",
  validateBody(projectBodySchema),
  asyncHandler(async (req, res) => {
    const { name, description } = req.body as z.infer<
      typeof projectBodySchema
    >;
    const timestamp = new Date().toISOString();
    const project: Project = {
      id: randomUUID(),
      name,
      description: description ?? "",
      createdAt: timestamp,
      updatedAt: timestamp,
      designId: null,
    };

    projects.push(project);
    res.status(201).json({ status: "success", data: project });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const project = projects.find((item) => item.id === req.params.id);
    if (!project) {
      throw new AppError("Project not found", 404);
    }
    res.json({ status: "success", data: project });
  })
);

router.patch(
  "/:id",
  validateBody(projectPatchSchema),
  asyncHandler(async (req, res) => {
    const index = projects.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      throw new AppError("Project not found", 404);
    }

    const changes = req.body as z.infer<typeof projectPatchSchema>;
    projects[index] = {
      ...projects[index],
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    res.json({ status: "success", data: projects[index] });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const index = projects.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      throw new AppError("Project not found", 404);
    }

    projects.splice(index, 1);
    res.json({ status: "success", message: "Project deleted" });
  })
);

export default router;
