import { Router, Request, Response } from "express";
import { asyncHandler } from "../middlewares/errorHandler";
import { body, param, query } from "express-validator";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// Validation
const validateProject = [
  body("name").trim().notEmpty().withMessage("Project name is required"),
  body("description").optional().isString().trim(),
];

// In-memory storage (simulated - replace with MongoDB)
let projects: any[] = [];

// GET /api/v1/projects - List projects
router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, search } = req.query;
    let filtered = projects;

    if (search) {
      const s = (search as string).toLowerCase();
      filtered = projects.filter(p =>
        p.name.toLowerCase().includes(s) ||
        p.description?.toLowerCase().includes(s)
      );
    }

    const start = (Number(page) - 1) * Number(limit);
    const end = start + Number(limit);

    res.json({
      status: "success",
      data: filtered.slice(start, end),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / Number(limit)),
      },
    });
  })
);

// POST /api/v1/projects - Create project
router.post(
  "/",
  validateProject,
  asyncHandler(async (req: Request, res: Response) => {
    const { name, description } = req.body;

    const project = {
      id: uuidv4(),
      name,
      description: description || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      designId: null,
    };

    projects.push(project);

    res.status(201).json({
      status: "success",
      data: project,
    });
  })
);

// GET /api/v1/projects/:id - Get project
router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const project = projects.find(p => p.id === req.params.id);

    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found",
      });
    }

    res.json({
      status: "success",
      data: project,
    });
  })
);

// PATCH /api/v1/projects/:id - Update project
router.patch(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const index = projects.findIndex(p => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found",
      });
    }

    projects[index] = {
      ...projects[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    res.json({
      status: "success",
      data: projects[index],
    });
  })
);

// DELETE /api/v1/projects/:id - Delete project
router.delete(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const index = projects.findIndex(p => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found",
      });
    }

    projects.splice(index, 1);

    res.json({
      status: "success",
      message: "Project deleted",
    });
  })
);

export default router;
