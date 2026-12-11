import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import { designSchema, type Design } from "@ui-studio/shared";
import type { AIProvider } from "../ai/providers/provider.interface.js";
import type { GenerationPreferences } from "../validation/generation.schemas.js";

export const generationStatuses = [
  "processing",
  "completed",
  "failed",
] as const;

export interface GenerationRecord {
  ownerId: Types.ObjectId;
  projectId: Types.ObjectId;
  idempotencyKey?: string;
  requestFingerprint: string;
  status: (typeof generationStatuses)[number];
  requirements: string;
  preferences?: GenerationPreferences;
  provider: AIProvider;
  model: string;
  attemptCount: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  design?: Design;
  error?: {
    code: string;
    message: string;
  };
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const preferencesSchema = new mongoose.Schema(
  {
    style: { type: String, maxlength: 2000 },
    colorPalette: [{ type: String, match: /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i }],
    typography: { type: String, maxlength: 500 },
    layout: { type: String, maxlength: 1000 },
  },
  { _id: false }
);

const generationErrorSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, maxlength: 80 },
    message: { type: String, required: true, maxlength: 300 },
  },
  { _id: false }
);

const generationSchema = new mongoose.Schema<GenerationRecord>(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    idempotencyKey: { type: String, maxlength: 128, select: false },
    requestFingerprint: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: generationStatuses,
      required: true,
      default: "processing",
    },
    requirements: { type: String, required: true, maxlength: 12_000 },
    preferences: { type: preferencesSchema, default: undefined },
    provider: {
      type: String,
      enum: ["openai", "gemini", "anthropic"],
      required: true,
    },
    model: { type: String, required: true, maxlength: 200 },
    attemptCount: { type: Number, required: true, default: 0, min: 0, max: 3 },
    promptTokens: { type: Number, required: true, default: 0, min: 0 },
    completionTokens: { type: Number, required: true, default: 0, min: 0 },
    totalTokens: { type: Number, required: true, default: 0, min: 0 },
    design: {
      type: mongoose.Schema.Types.Mixed,
      validate: {
        validator: (value: unknown) =>
          value === undefined || designSchema.safeParse(value).success,
        message: "Generation design must be validated before persistence",
      },
    },
    error: { type: generationErrorSchema, default: undefined },
    startedAt: { type: Date, required: true, default: Date.now },
    completedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        const {
          _id,
          __v: _version,
          idempotencyKey: _idempotencyKey,
          requestFingerprint: _fingerprint,
          ...fields
        } = result;
        return { ...fields, id: String(_id) };
      },
    },
    toObject: {
      transform: (_document, result) => {
        const {
          _id,
          __v: _version,
          idempotencyKey: _idempotencyKey,
          requestFingerprint: _fingerprint,
          ...fields
        } = result;
        return { ...fields, id: String(_id) };
      },
    },
  }
);

generationSchema.index({ ownerId: 1, projectId: 1, createdAt: -1 });
generationSchema.index(
  { ownerId: 1, projectId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  }
);
generationSchema.index(
  { projectId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "processing" },
  }
);

export type GenerationDocument = HydratedDocument<GenerationRecord>;

const Generation =
  (mongoose.models.Generation as Model<GenerationRecord> | undefined) ??
  mongoose.model<GenerationRecord>("Generation", generationSchema);

export default Generation;
