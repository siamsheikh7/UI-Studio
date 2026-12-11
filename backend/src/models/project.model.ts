import mongoose, { type HydratedDocument, type Model, type Types } from "mongoose";
import { designSchema, type Design } from "@ui-studio/shared";
import { projectStatuses, validateProjectThumbnail } from "../validation/project.schemas.js";

export interface ProjectRecord {
  ownerId: Types.ObjectId;
  name: string;
  description: string;
  status: (typeof projectStatuses)[number];
  design?: Design;
  thumbnail?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new mongoose.Schema<ProjectRecord>(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, default: "", maxlength: 5000 },
    status: {
      type: String,
      enum: projectStatuses,
      default: "draft",
      required: true,
    },
    design: {
      type: mongoose.Schema.Types.Mixed,
      validate: {
        validator: (value: unknown) =>
          value === undefined || designSchema.safeParse(value).success,
        message: "Design does not match the shared design schema",
      },
    },
    thumbnail: {
      type: String,
      maxlength: 2048,
      validate: {
        validator: (value: unknown) =>
          value === undefined || validateProjectThumbnail(value),
        message: "Thumbnail must be an HTTP(S) URL or local storage reference",
      },
    },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        const { _id, __v: _version, ...fields } = result;
        return { ...fields, id: String(_id) };
      },
    },
    toObject: {
      transform: (_document, result) => {
        const { _id, __v: _version, ...fields } = result;
        return { ...fields, id: String(_id) };
      },
    },
  }
);

projectSchema.index({ ownerId: 1, deletedAt: 1, createdAt: -1 });
projectSchema.index({ ownerId: 1, deletedAt: 1, updatedAt: -1 });

export type ProjectDocument = HydratedDocument<ProjectRecord>;

const Project =
  (mongoose.models.Project as Model<ProjectRecord> | undefined) ??
  mongoose.model<ProjectRecord>("Project", projectSchema);

export default Project;
