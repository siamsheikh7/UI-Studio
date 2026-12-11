import { designSchema } from "@ui-studio/shared";
import { z } from "zod";

export const projectStatuses = ["draft", "generating", "ready", "failed"] as const;

const projectNameSchema = z.string().trim().min(1).max(120);
const projectDescriptionSchema = z.string().trim().max(5000);
const projectThumbnailSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(validateProjectThumbnail, "Thumbnail must be an HTTP(S) URL or local storage reference");

export function validateProjectThumbnail(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return (
      value.startsWith("/storage") &&
      !value.includes("..") &&
      !/[\\?#]/.test(value)
    );
  }
}

export const createProjectSchema = z
  .object({
    name: projectNameSchema,
    description: projectDescriptionSchema.optional(),
    status: z.enum(projectStatuses).default("draft"),
    design: designSchema.optional(),
    thumbnail: projectThumbnailSchema.optional(),
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: projectNameSchema.optional(),
    description: projectDescriptionSchema.optional(),
    status: z.enum(projectStatuses).optional(),
    design: designSchema.nullable().optional(),
    thumbnail: projectThumbnailSchema.nullable().optional(),
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one editable project field is required",
  });

export const projectListQuerySchema = z
  .object({
    page: z.coerce.number().int().safe().min(1).max(1_000_000).default(1),
    limit: z.coerce.number().int().safe().min(1).max(100).default(20),
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(projectStatuses).optional(),
    sortBy: z.enum(["createdAt", "updatedAt"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
