import { z } from "zod";
import { generationStatuses } from "../models/generation.model.js";

const generationPreferencesSchema = z
  .object({
    style: z.string().trim().max(2000).optional(),
    colorPalette: z
      .array(z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i))
      .max(8)
      .optional(),
    typography: z.string().trim().max(500).optional(),
    layout: z.string().trim().max(1000).optional(),
  })
  .strict();

export const generateProjectSchema = z
  .object({
    requirements: z.string().trim().min(10).max(12_000),
    preferences: generationPreferencesSchema.optional(),
  })
  .strict();

export const generationHistoryQuerySchema = z
  .object({
    page: z.coerce.number().int().safe().min(1).max(1_000_000).default(1),
    limit: z.coerce.number().int().safe().min(1).max(100).default(20),
  })
  .strict();

export type GenerateProjectInput = z.infer<typeof generateProjectSchema>;
export type GenerationPreferences = z.infer<
  typeof generationPreferencesSchema
>;
export type GenerationStatus = (typeof generationStatuses)[number];
export type GenerationHistoryQuery = z.infer<
  typeof generationHistoryQuerySchema
>;
