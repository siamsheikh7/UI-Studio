import "dotenv/config";
import { z } from "zod";

export const DEFAULT_GEMINI_FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
] as const;

const duration = (maximumSeconds: number) =>
  z
    .string()
    .regex(/^[1-9]\d{0,7}(s|m|h|d)$/, "Use a duration such as 15m or 7d")
    .refine((value) => {
      const match = /^([1-9]\d{0,7})(s|m|h|d)$/.exec(value);
      if (!match) {
        return false;
      }

      const unitSeconds: Record<string, number> = {
        s: 1,
        m: 60,
        h: 60 * 60,
        d: 24 * 60 * 60,
      };
      return Number(match[1]) * unitSeconds[match[2]] <= maximumSeconds;
    }, "Configured token lifetime exceeds its maximum");

const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  MONGODB_URI: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  JWT_ACCESS_SECRET: z
    .string()
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().min(32).optional()),
  JWT_REFRESH_SECRET: z
    .string()
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().min(32).optional()),
  ACCESS_TOKEN_EXPIRES_IN: duration(24 * 60 * 60).default("15m"),
  REFRESH_TOKEN_EXPIRES_IN: duration(30 * 24 * 60 * 60).default("7d"),
  REDIS_URL: z.string().optional(),
  AI_PROVIDER: z
    .enum(["openai", "gemini", "anthropic"])
    .default("anthropic"),
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_MODEL: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? value.trim() : undefined)),
  GEMINI_MODEL: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? value.trim() : undefined)),
  GEMINI_FALLBACK_MODELS: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((model) => model.trim())
            .filter(Boolean)
        : []
    )
    .pipe(
      z
        .array(z.enum(DEFAULT_GEMINI_FALLBACK_MODELS))
        .max(DEFAULT_GEMINI_FALLBACK_MODELS.length)
    ),
  GEMINI_FALLBACK_MODEL: z
    .enum(DEFAULT_GEMINI_FALLBACK_MODELS)
    .optional(),
  ANTHROPIC_MODEL: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? value.trim() : undefined)),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(45_000),
  AI_GENERATION_MAX_RETRIES: z.coerce.number().int().min(0).max(2).default(1),
  STORAGE_PROVIDER: z.enum(["local", "s3"]).default("local"),
  STORAGE_DIRECTORY: z.string().default("./uploads"),
  FRONTEND_URL: z.string().default("http://localhost:3000"),
}).superRefine((configuration, context) => {
  if (
    configuration.JWT_ACCESS_SECRET &&
    configuration.JWT_REFRESH_SECRET &&
    configuration.JWT_ACCESS_SECRET === configuration.JWT_REFRESH_SECRET
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["JWT_REFRESH_SECRET"],
      message: "JWT access and refresh secrets must be distinct",
    });
  }
});

const parsedEnvironment = environmentSchema.safeParse(process.env);
if (!parsedEnvironment.success) {
  const invalidVariables = [
    ...new Set(
      parsedEnvironment.error.issues.map((issue) => issue.path.join("."))
    ),
  ];
  throw new Error(
    `Invalid environment configuration: ${invalidVariables.join(", ")}`
  );
}

export const env = parsedEnvironment.data;
