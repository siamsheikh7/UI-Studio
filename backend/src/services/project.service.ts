import mongoose, { Types } from "mongoose";
import type { Design } from "@ui-studio/shared";
import { isDbEnabled } from "../config/database.js";
import { logger } from "../config/pino.js";
import { AppError } from "../middlewares/errorHandler.js";
import Project, {
  type ProjectDocument,
  type ProjectRecord,
} from "../models/project.model.js";
import {
  type CreateProjectInput,
  type ProjectListQuery,
  type UpdateProjectInput,
} from "../validation/project.schemas.js";

export interface PublicProject {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  status: ProjectRecord["status"];
  design: Design | null;
  thumbnail: string | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectListResult {
  projects: PublicProject[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function createProject(
  ownerId: string,
  input: CreateProjectInput
): Promise<PublicProject> {
  return runProjectOperation(async () => {
    const project = await Project.create({
      ...input,
      ownerId: parseOwnerId(ownerId),
    });
    return toPublicProject(project);
  });
}

export function listProjects(
  ownerId: string,
  query: ProjectListQuery
): Promise<ProjectListResult> {
  return runProjectOperation(async () => {
    const filter = {
      ownerId: parseOwnerId(ownerId),
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? { name: { $regex: escapeRegex(query.search), $options: "i" } }
        : {}),
    };
    const skip = (query.page - 1) * query.limit;
    const direction: 1 | -1 = query.sortOrder === "asc" ? 1 : -1;
    const sort: Record<string, 1 | -1> = {
      [query.sortBy]: direction,
      _id: direction,
    };

    const [documents, total] = await Promise.all([
      Project.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(query.limit)
        .exec(),
      Project.countDocuments(filter).exec(),
    ]);

    return {
      projects: documents.map(toPublicProject),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  });
}

export function getProject(ownerId: string, projectId: string): Promise<PublicProject> {
  return runProjectOperation(async () => {
    const project = await Project.findOne({
      _id: parseProjectId(projectId),
      ownerId: parseOwnerId(ownerId),
      deletedAt: null,
    }).exec();
    if (!project) {
      throw new AppError("Project not found", 404);
    }
    return toPublicProject(project);
  });
}

export function updateProject(
  ownerId: string,
  projectId: string,
  changes: UpdateProjectInput
): Promise<PublicProject> {
  return runProjectOperation(async () => {
    const set: Record<string, unknown> = {};
    const unset: Record<string, 1> = {};
    for (const field of ["name", "description", "status"] as const) {
      const value = changes[field];
      if (value !== undefined) {
        set[field] = value;
      }
    }
    if (changes.design === null) {
      unset.design = 1;
    } else if (changes.design !== undefined) {
      set.design = changes.design;
    }
    if (changes.thumbnail === null) {
      unset.thumbnail = 1;
    } else if (changes.thumbnail !== undefined) {
      set.thumbnail = changes.thumbnail;
    }

    const update: Record<string, unknown> = {};
    if (Object.keys(set).length > 0) {
      update.$set = set;
    }
    if (Object.keys(unset).length > 0) {
      update.$unset = unset;
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: parseProjectId(projectId),
        ownerId: parseOwnerId(ownerId),
        deletedAt: null,
      },
      update,
      { new: true, runValidators: true }
    ).exec();
    if (!project) {
      throw new AppError("Project not found", 404);
    }
    return toPublicProject(project);
  });
}

export function deleteProject(ownerId: string, projectId: string): Promise<void> {
  return runProjectOperation(async () => {
    const result = await Project.updateOne(
      {
        _id: parseProjectId(projectId),
        ownerId: parseOwnerId(ownerId),
        deletedAt: null,
      },
      { $set: { deletedAt: new Date() } }
    ).exec();
    if (result.modifiedCount !== 1) {
      throw new AppError("Project not found", 404);
    }
  });
}

function parseOwnerId(ownerId: string): Types.ObjectId {
  if (!/^[\da-f]{24}$/i.test(ownerId)) {
    throw new AppError("Authentication required", 401);
  }
  return new Types.ObjectId(ownerId);
}

function parseProjectId(projectId: string): Types.ObjectId {
  if (!/^[\da-f]{24}$/i.test(projectId)) {
    throw new AppError("Invalid project ID", 400);
  }
  return new Types.ObjectId(projectId);
}

function toPublicProject(project: ProjectDocument): PublicProject {
  return {
    id: project.id,
    ownerId: project.ownerId.toString(),
    name: project.name,
    description: project.description,
    status: project.status,
    design: project.design ?? null,
    thumbnail: project.thumbnail ?? null,
    deletedAt: project.deletedAt,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function runProjectOperation<T>(operation: () => Promise<T>): Promise<T> {
  if (!isDbEnabled()) {
    throw new AppError("Project database is unavailable", 503);
  }

  try {
    return await operation();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      throw new AppError("Project data is invalid", 400);
    }

    logger.error(
      { errorType: error instanceof Error ? error.name : typeof error },
      "Project operation failed"
    );
    throw new AppError("Project operation failed", 500);
  }
}
