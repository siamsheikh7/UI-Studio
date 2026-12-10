import type {
  Component,
  DeepPartial,
  Design,
  DesignVersionRecord,
  Page,
} from "../schemas/design.schema.js";

export type {
  BaseComponent,
  ByType,
  Component,
  DeepPartial,
  Design,
  DesignVersionRecord,
  Page,
  Section,
  UsageLog,
} from "../schemas/design.schema.js";
export {
  breakpointSchema,
  validComponentTypes,
} from "../schemas/design.schema.js";

export type DesignOperation =
  | { type: "create"; design: Design }
  | { type: "update"; design: Design; changes: DeepPartial<Design> }
  | { type: "delete"; designId: string }
  | { type: "version"; designId: string; version: string; changes: string }
  | { type: "restore"; designId: string; version: DesignVersionRecord };

export type AgentRunResult =
  | { success: true; design: Design; message: string }
  | { success: false; error: string; design?: Design };

export interface DesignOperationResult {
  success: boolean;
  design?: Design;
  message: string;
  errors?: string[];
}

export interface UsageLogEntry {
  id: string;
  designId: string;
  action: "generate" | "edit" | "preview" | "export" | "delete";
  agent?: string;
  timestamp: Date;
  details?: Record<string, unknown>;
}

export interface DesignVersionInfo {
  version: string;
  changes: string;
  createdAt: Date;
  createdBy?: string;
}

export interface DesignCreationParams {
  name?: string;
  description?: string;
  root?: Page | Component;
  exportTarget?: "nextjs" | "html" | "react";
}

export interface DesignEditParams {
  changes: DeepPartial<Design>;
  agent?: string;
  notes?: string;
}
