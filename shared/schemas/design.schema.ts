import { z } from "zod";

// ============================================================
// Design JSON Schema Architecture
// ============================================================
// This schema is the single source of truth for all design representation.
// It must be usable by: AI generation, manual editor, hybrid editing,
// live preview, and code export.
//
// Key principles:
// 1. No arbitrary component types - all must be registered
// 2. Versioned for forward/backward compatibility
// 3. Flattenable to/from component tree
// 4. Serializable to JSON for storage/transmission
// ============================================================

// Base types
export const designVersion = z.string().regex(/^\d+\.\d+\.\d+$/, "Semantic version format (e.g., 1.0.0)");

// ---------------------------------------------------------------------------
// Constraints - defines how a component can be constrained/resized
// ---------------------------------------------------------------------------
export const constraintsSchema = z.object({
  minWidth: z.number().int().min(0).default(0),
  maxWidth: z.number().int().positive().default(1920),
  minHeight: z.number().int().min(0).default(0),
  maxHeight: z.number().int().positive().default(1080),
  minAspectRatio: z.number().positive().default(0.1),
  maxAspectRatio: z.number().positive().default(16),
  preserveRatio: z.boolean().default(true),
});

// ---------------------------------------------------------------------------
// Typography - font styling for text components
// ---------------------------------------------------------------------------
export const typographySchema = z.object({
  fontFamily: z.string().default("system-ui"),
  fontSize: z.string().default("16px"),
  fontWeight: z.string().default("400"),
  fontStyle: z.string().default("normal"),
  textTransform: z.enum(["none", "capitalize", "uppercase", "lowercase"]).default("none"),
  lineHeight: z.string().default("normal"),
  letterSpacing: z.string().default("0px"),
  color: z.string().default("#F5F5F5"),
});

// ---------------------------------------------------------------------------
// Colors - color definitions
// ---------------------------------------------------------------------------
export const colorSchema = z.object({
  value: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Valid hex color"),
  opacity: z.number().min(0).max(1).default(1),
});

// ---------------------------------------------------------------------------
// Spacing - margin/padding values
// ---------------------------------------------------------------------------
export const spacingSchema = z.object({
  top: z.number().int().default(0),
  right: z.number().int().default(0),
  bottom: z.number().int().default(0),
  left: z.number().int().default(0),
});

// ---------------------------------------------------------------------------
// Responsive styles - breakpoints and their styles
// ---------------------------------------------------------------------------
export const breakpointSchema = z.enum(["xs", "sm", "md", "lg", "xl", "2xl"]);

const breakpointStyleSchema = z.object({
  width: z.number().optional(),
  height: z.number().optional(),
  maxWidth: z.string().optional(),
  maxHeight: z.string().optional(),
  margin: spacingSchema.optional(),
  padding: spacingSchema.optional(),
});

export const responsiveStyleSchema = z.object({
  xs: breakpointStyleSchema.optional(),
  sm: breakpointStyleSchema.optional(),
  md: breakpointStyleSchema.optional(),
  lg: breakpointStyleSchema.optional(),
  xl: breakpointStyleSchema.optional(),
  "2xl": breakpointStyleSchema.optional(),
});

// ---------------------------------------------------------------------------
// Component variant - a named variant of a component
// ---------------------------------------------------------------------------
export const componentVariantSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  styles: z.record(z.any()).default({}),
});

// ---------------------------------------------------------------------------
// Asset reference - embedded or external asset
// ---------------------------------------------------------------------------
export const assetRefSchema = z.object({
  id: z.string(),
  type: z.enum(["image", "font", "icon", "svg"]),
  src: z.string().url("Must be a valid URL"),
  alt: z.string().optional(),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
});

// ---------------------------------------------------------------------------
// Animation definition
// ---------------------------------------------------------------------------
export const animationSchema = z.object({
  name: z.string().default("animation"),
  type: z.enum(["fade", "slide", "scale", "rotate", "custom"]).default("fade"),
  duration: z.number().int().positive().default(300),
  easing: z.string().default("ease"),
  delay: z.number().int().default(0),
  iterationCount: z.number().int().default(1),
  direction: z.enum(["normal", "reverse", "alternate", "alternate-reverse"]).default("normal"),
  playState: z.enum(["running", "paused"]).default("running"),
  from: z.record(z.any()).optional(),
  to: z.record(z.any()).optional(),
  config: z.record(z.any()).optional(),
});

// ---------------------------------------------------------------------------
// Base Component Schema - the foundation for all components
// ---------------------------------------------------------------------------
export const baseComponentSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  tag: z.string().optional(),
  text: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  constraints: constraintsSchema.default({}),
  typography: typographySchema.default({}),
  colors: z.record(colorSchema).default({}),
  spacing: spacingSchema.default({}),
  responsive: responsiveStyleSchema.default({}),
  visible: z.boolean().default(true),
  zIndex: z.number().int().optional(),
  // Asset references
  assets: z.array(assetRefSchema).default([]),
  // Animation
  animation: animationSchema.default({}),
  // Variants
  variants: z.array(componentVariantSchema).default([]),
  // Version tracking
  version: designVersion.default("1.0.0"),
  // Metadata
  metadata: z.record(z.any()).default({}),
  // Created/updated timestamps
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Export type for use throughout the app
export type BaseComponent = z.infer<typeof baseComponentSchema>;

// ---------------------------------------------------------------------------
// Page Schema - top-level page representation
// ---------------------------------------------------------------------------
export const pageSchema = baseComponentSchema.extend({
  type: z.literal("page"),
  children: z.array(baseComponentSchema).default([]),
  background: colorSchema.default({ value: "#101014" }),
  layout: z.enum(["vertical", "horizontal", "grid"]).default("vertical"),
});

// Export type
export type Page = z.infer<typeof pageSchema>;

// ---------------------------------------------------------------------------
// Section Schema - a section within a page
// ---------------------------------------------------------------------------
export const sectionSchema = baseComponentSchema.extend({
  type: z.literal("section"),
  layout: z.enum(["vertical", "horizontal"]).default("vertical"),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  backgroundColor: colorSchema.default({ value: "#1A1A22" }),
  padding: spacingSchema.default({}),
  margin: spacingSchema.default({}),
});

// Export type
export type Section = z.infer<typeof sectionSchema>;

// ---------------------------------------------------------------------------
// Component Schema - reusable component definition
// ---------------------------------------------------------------------------
export const componentSchema = baseComponentSchema.extend({
  type: z.literal("component"),
  // Reference to a registered component
  componentId: z.string().optional(),
  // Props specific to this component instance
  props: z.record(z.any()).default({}),
});

// Export type
export type Component = z.infer<typeof componentSchema>;

// ---------------------------------------------------------------------------
// Design Schema - root container with versioning
// ---------------------------------------------------------------------------
export const designSchema = z.object({
  id: z.string().uuid(),
  name: z.string().default("Untitled Design"),
  description: z.string().default(""),
  version: designVersion.default("1.0.0"),
  // Schema version for compatibility tracking
  schemaVersion: z.string().default("1.0.0"),
  // Root can be a page or a component
  root: z.union([pageSchema, componentSchema]),
  // All components registered for rendering
  registeredComponents: z.record(z.string(), z.any()).default({}),
  // Export settings
  exportSettings: z.object({
    target: z.enum(["nextjs", "html", "react"]).default("nextjs"),
    includeComponents: z.boolean().default(true),
    minify: z.boolean().default(false),
  }),
  // Audit trail
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

// Export type
export type Design = z.infer<typeof designSchema>;

// ---------------------------------------------------------------------------
// Design Version Schema - version history
// ---------------------------------------------------------------------------
export const designVersionSchema = z.object({
  version: designVersion,
  designId: z.string().uuid(),
  changes: z.string().default(""),
  createdAt: z.date().default(() => new Date()),
  createdBy: z.string().optional(),
});

// Export type
export type DesignVersionRecord = z.infer<typeof designVersionSchema>;

// ---------------------------------------------------------------------------
// Usage Log - tracking AI generation and edits
// ---------------------------------------------------------------------------
export const usageLogSchema = z.object({
  id: z.string().uuid(),
  designId: z.string().uuid(),
  action: z.enum(["generate", "edit", "preview", "export", "delete"]),
  agent: z.string().optional(),
  timestamp: z.date().default(() => new Date()),
  details: z.record(z.any()).default({}),
});

// Export type
export type UsageLog = z.infer<typeof usageLogSchema>;

// ============================================================
// Utility Types and Helpers
// ============================================================

// Valid component types that can be registered and rendered
export const validComponentTypes = z.enum([
  "page",
  "section",
  "div",
  "heading",
  "paragraph",
  "image",
  "button",
  "input",
  "card",
  "container",
  "grid",
  "column",
]);

// Deep partial for optional updates
export type DeepPartial<T> = T extends object ? {
  [P in keyof T]?: DeepPartial<T[P]>;
} : T;

// Partial by type key
export type ByType<T, K extends keyof T> = Pick<T, K> & Partial<Omit<T, K>>;

// Schema version upgrade helper
export function upgradeDesignSchema(
  design: z.infer<typeof designSchema>,
  newSchemaVersion: string
): z.infer<typeof designSchema> {
  const parsedTarget = designVersion.safeParse(newSchemaVersion);
  if (!parsedTarget.success) {
    throw new Error("Target schema version must use semantic version format");
  }

  const currentParts = design.schemaVersion.split(".").map(Number);
  const targetParts = newSchemaVersion.split(".").map(Number);
  const isAhead = currentParts.some((part, index) => {
    const targetPart = targetParts[index] ?? 0;
    return part > targetPart && currentParts
      .slice(0, index)
      .every((previous, previousIndex) => previous === targetParts[previousIndex]);
  });
  if (isAhead) {
    throw new Error("Design schema version is ahead of target");
  }

  return designSchema.parse({ ...design, schemaVersion: newSchemaVersion });
}

// Validate design and return errors
export function validateDesign(
  data: unknown
): { success: true; data: Design } | { success: false; errors: z.ZodError } {
  const result = designSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

// Create empty design
export function createEmptyDesign(): Design {
  return designSchema.parse({
    id: crypto.randomUUID(),
    name: "New Design",
    version: "1.0.0",
    schemaVersion: "1.0.0",
    root: pageSchema.parse({
      id: crypto.randomUUID(),
      type: "page",
      children: [],
    }),
    registeredComponents: {},
    exportSettings: {
      target: "nextjs",
      includeComponents: true,
      minify: false,
    },
  });
}

// ============================================================
// Export Types for Integration
// ============================================================

// Export the design as JSON-compatible object
export function designToJSON(design: Design): string {
  return JSON.stringify(design, null, 2);
}

// Parse design from JSON string
export function designFromJSON(jsonString: string): Design {
  return designSchema.parse(JSON.parse(jsonString));
}
