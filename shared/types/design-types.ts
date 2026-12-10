import type { BaseComponent, Page, Section, Component, Design, DesignVersionRecord, UsageLog } from "@/schemas/design.schema";

// ============================================================
// Type Exports
// ============================================================

// Export all schema types for use in other packages
export type {
  BaseComponent,
  Page,
  Section,
  Component,
  Design,
  DesignVersionRecord,
  UsageLog,
  // Utility types
  DeepPartial,
  ByType,
  // Enum exports
  validComponentTypes,
  breakpointSchema,
} from "@/schemas/design.schema";

// Design operation types
export type DesignOperation =
  | { type: "create"; design: Design }
  | { type: "update"; design: Design; changes: DeepPartial<Design> }
  | { type: "delete"; designId: string }
  | { type: "version"; designId: string; version: string; changes: string }
  | { type: "restore"; designId: string; version: DesignVersionRecord };

// Agent run result types
export type AgentRunResult =
  | { success: true; design: Design; message: string }
  | { success: false; error: string; design?: Design };

// Export type for design operations
export interface DesignOperationResult {
  success: boolean;
  design?: Design;
  message: string;
  errors?: string[];
}

// Export usage log entry type
export interface UsageLogEntry {
  id: string;
  designId: string;
  action: "generate" | "edit" | "preview" | "export" | "delete";
  agent?: string;
  timestamp: Date;
  details?: Record<string, unknown>;
}

// Export design version type
export interface DesignVersionInfo {
  version: string;
  changes: string;
  createdAt: Date;
  createdBy?: string;
}

// Export design creation parameters
export interface DesignCreationParams {
  name?: string;
  description?: string;
  root?: Page | Component;
  exportTarget?: "nextjs" | "html" | "react";
}

// Export design edit parameters
export interface DesignEditParams {
  changes: DeepPartial<Design>;
  agent?: string;
  notes?: string;
}

// ============================================================
// Module Export
// ============================================================

// Re-export from schemas for convenience
export * from "@/schemas/design.schema";
