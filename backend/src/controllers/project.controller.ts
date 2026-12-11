import type { RequestHandler } from "express";
import { asyncHandler, AppError } from "../middlewares/errorHandler.js";
import {
  createProject as createProjectRecord,
  deleteProject as deleteProjectRecord,
  getProject as getProjectRecord,
  listProjects as listProjectRecords,
  updateProject as updateProjectRecord,
} from "../services/project.service.js";
import { projectListQuerySchema } from "../validation/project.schemas.js";

function getProjectId(request: Parameters<RequestHandler>[0]): string {
  const projectId = request.params.id;
  if (typeof projectId !== "string") {
    throw new AppError("Invalid project ID", 400);
  }
  return projectId;
}

export const createProject: RequestHandler = asyncHandler(async (req, res) => {
  const project = await createProjectRecord(req.auth!.userId, req.body);
  res.status(201).json({ status: "success", data: project });
});

export const listProjects: RequestHandler = asyncHandler(async (req, res) => {
  const parsedQuery = projectListQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    throw new AppError(
      "Invalid project list query",
      400,
      parsedQuery.error.issues
    );
  }

  const result = await listProjectRecords(req.auth!.userId, parsedQuery.data);
  res.json({
    status: "success",
    data: result.projects,
    pagination: result.pagination,
  });
});

export const getProject: RequestHandler = asyncHandler(async (req, res) => {
  const project = await getProjectRecord(req.auth!.userId, getProjectId(req));
  res.json({ status: "success", data: project });
});

export const updateProject: RequestHandler = asyncHandler(async (req, res) => {
  const project = await updateProjectRecord(
    req.auth!.userId,
    getProjectId(req),
    req.body
  );
  res.json({ status: "success", data: project });
});

export const deleteProject: RequestHandler = asyncHandler(async (req, res) => {
  await deleteProjectRecord(req.auth!.userId, getProjectId(req));
  res.json({
    status: "success",
    message: "Project deleted successfully",
    data: null,
  });
});
