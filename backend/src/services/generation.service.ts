import { createHash } from "node:crypto";
import mongoose, { Types } from "mongoose";
import { z } from "zod";
import { designSchema, type Design } from "@ui-studio/shared";
import { env } from "../config/env.js";
import {
  AIProviderConfigurationError,
  createAIProviderAdapter,
  getConfiguredAIProvider,
  type AIProviderMetadata,
} from "../ai/providers/provider.factory.js";
import type {
  AIProvider,
  AIProviderAdapter,
  AIResponse,
} from "../ai/providers/provider.interface.js";
import { isDbEnabled } from "../config/database.js";
import { logger } from "../config/pino.js";
import { AppError } from "../middlewares/errorHandler.js";
import Generation, {
  type GenerationDocument,
  type GenerationRecord,
} from "../models/generation.model.js";
import Project, {
  type ProjectDocument,
  type ProjectRecord,
} from "../models/project.model.js";
import type {
  GenerateProjectInput,
  GenerationHistoryQuery,
  GenerationPreferences,
} from "../validation/generation.schemas.js";

interface ProviderFactory {
  (provider: AIProvider): AIProviderAdapter;
}

interface GenerationServiceDependencies {
  providerFactory?: ProviderFactory;
  providerMetadata?: () => AIProviderMetadata;
  maxRetries?: number;
}

export interface PublicGeneration {
  id: string;
  projectId: string;
  status: GenerationRecord["status"];
  requirements: string;
  preferences?: GenerationPreferences;
  provider: AIProvider;
  model: string;
  attemptCount: number;
  tokenUsage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  design?: Design;
  error: {
    code: string;
    message: string;
  } | null;
  startedAt: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface GenerationHistoryResult {
  generations: PublicGeneration[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GenerateProjectResult {
  generation: PublicGeneration;
  project: {
    id: string;
    name: string;
    status: ProjectRecord["status"];
    design: Design | null;
    updatedAt: Date;
  };
  replayed: boolean;
}

interface FailureInfo {
  code: string;
  message: string;
  statusCode: number;
  retryable: boolean;
}

class GenerationRunError extends Error {
  constructor(readonly failure: FailureInfo) {
    super(failure.message);
    this.name = "GenerationRunError";
  }
}

export class ProjectGenerationService {
  private readonly providerFactory: ProviderFactory;
  private readonly providerMetadata: () => AIProviderMetadata;
  private readonly maxRetries: number;

  constructor(dependencies: GenerationServiceDependencies = {}) {
    this.providerFactory =
      dependencies.providerFactory ?? createAIProviderAdapter;
    this.providerMetadata =
      dependencies.providerMetadata ?? getConfiguredAIProvider;
    this.maxRetries =
      dependencies.maxRetries ?? env.AI_GENERATION_MAX_RETRIES;
  }

  async generateForProject(
    ownerId: string,
    projectId: string,
    input: GenerateProjectInput,
    idempotencyKey?: string
  ): Promise<GenerateProjectResult> {
    ensureDatabase();
    const ownerObjectId = parseObjectId(ownerId, "Authentication required", 401);
    const projectObjectId = parseObjectId(projectId, "Invalid project ID", 400);

    try {
      await this.reconcileProjectGeneration(ownerObjectId, projectObjectId);
      const project = await Project.findOne({
        _id: projectObjectId,
        ownerId: ownerObjectId,
        deletedAt: null,
      }).exec();
      if (!project) {
        throw new AppError("Project not found", 404);
      }

      const requestFingerprint = fingerprint(input);
      if (idempotencyKey) {
        const existing = await Generation.findOne({
          ownerId: ownerObjectId,
          projectId: projectObjectId,
          idempotencyKey,
        })
          .select("+requestFingerprint")
          .exec();
        if (existing) {
          return this.resolveIdempotentRequest(
            existing,
            requestFingerprint,
            project
          );
        }
      }

      if (project.status === "generating") {
        throw new AppError("A generation is already processing for this project", 409);
      }

      const activeGeneration = await Generation.findOne({
        projectId: projectObjectId,
        status: "processing",
      }).exec();
      if (activeGeneration) {
        throw new AppError("A generation is already processing for this project", 409);
      }

      const metadata = this.providerMetadata();
      let generation: GenerationDocument;
      try {
        generation = await Generation.create({
          ownerId: ownerObjectId,
          projectId: projectObjectId,
          ...(idempotencyKey ? { idempotencyKey } : {}),
          requestFingerprint,
          status: "processing",
          requirements: input.requirements,
          preferences: input.preferences,
          provider: metadata.provider,
          model: metadata.model,
          attemptCount: 0,
          startedAt: new Date(),
        });
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          return this.resolveDuplicateGeneration(
            ownerObjectId,
            projectObjectId,
            idempotencyKey,
            requestFingerprint,
            project
          );
        }
        throw error;
      }

      let projectClaimed = false;
      let attemptCount = 0;
      let tokenUsage = emptyTokenUsage();

      try {
        const claim = await Project.updateOne(
          {
            _id: projectObjectId,
            ownerId: ownerObjectId,
            deletedAt: null,
            status: { $ne: "generating" },
          },
          { $set: { status: "generating" } }
        ).exec();
        if (claim.modifiedCount !== 1) {
          throw new GenerationRunError({
            code: "generation_in_progress",
            message: "A generation is already processing for this project.",
            statusCode: 409,
            retryable: false,
          });
        }
        projectClaimed = true;

        const result = await this.generateDesign(
          project,
          input,
          metadata,
          () => {
            attemptCount += 1;
          },
          (usage) => {
            tokenUsage = addTokenUsage(tokenUsage, usage);
          }
        );

        const completedAt = new Date();
        const completedGeneration = await Generation.findOneAndUpdate(
          { _id: generation._id, status: "processing" },
          {
            $set: {
              status: "completed",
              design: result.design,
              attemptCount,
              promptTokens: tokenUsage.promptTokens,
              completionTokens: tokenUsage.completionTokens,
              totalTokens: tokenUsage.totalTokens,
              completedAt,
            },
          },
          { new: true, runValidators: true }
        ).exec();
        if (!completedGeneration) {
          throw new Error("Generation record could not be completed");
        }

        const updatedProject = await Project.findOneAndUpdate(
          {
            _id: projectObjectId,
            ownerId: ownerObjectId,
            deletedAt: null,
            status: "generating",
          },
          {
            $set: {
              status: "ready",
              design: result.design,
            },
          },
          { new: true, runValidators: true }
        ).exec();
        if (!updatedProject) {
          throw new Error("Project could not be updated with generated design");
        }

        return {
          generation: toPublicGeneration(completedGeneration),
          project: toProjectSummary(updatedProject),
          replayed: false,
        };
      } catch (error) {
        const failure = normalizeGenerationFailure(error);
        try {
          await Generation.updateOne(
            { _id: generation._id },
            {
              $set: {
                status: "failed",
                attemptCount,
                promptTokens: tokenUsage.promptTokens,
                completionTokens: tokenUsage.completionTokens,
                totalTokens: tokenUsage.totalTokens,
                error: { code: failure.code, message: failure.message },
                completedAt: new Date(),
              },
              $unset: { design: 1 },
            }
          ).exec();
          if (projectClaimed) {
            await Project.updateOne(
              {
                _id: projectObjectId,
                ownerId: ownerObjectId,
                status: "generating",
              },
              { $set: { status: "failed" } }
            ).exec();
          }
        } catch (persistenceError) {
          logger.error(
            {
              generationId: generation.id,
              errorType:
                persistenceError instanceof Error
                  ? persistenceError.name
                  : typeof persistenceError,
            },
            "Failed to persist generation failure"
          );
          throw new AppError(
            "Generation failed and its status could not be saved",
            500,
            { generationId: generation.id }
          );
        }

        throw new AppError(failure.message, failure.statusCode, {
          generationId: generation.id,
          status: "failed",
          error: { code: failure.code, message: failure.message },
        });
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      if (error instanceof mongoose.Error.ValidationError) {
        throw new AppError("Generation request is invalid", 400);
      }
      logger.error(
        { errorType: error instanceof Error ? error.name : typeof error },
        "Generation persistence operation failed"
      );
      throw new AppError("Generation could not be completed", 500);
    }
  }

  async listProjectGenerations(
    ownerId: string,
    projectId: string,
    query: GenerationHistoryQuery
  ): Promise<GenerationHistoryResult> {
    ensureDatabase();
    const ownerObjectId = parseObjectId(ownerId, "Authentication required", 401);
    const projectObjectId = parseObjectId(projectId, "Invalid project ID", 400);

    return this.runPersistenceOperation(async () => {
      await this.requireOwnedProject(ownerObjectId, projectObjectId);
      await this.reconcileProjectGeneration(ownerObjectId, projectObjectId);
      const filter = { ownerId: ownerObjectId, projectId: projectObjectId };
      const skip = (query.page - 1) * query.limit;
      const [documents, total] = await Promise.all([
        Generation.find(filter)
          .sort({ createdAt: -1, _id: -1 })
          .skip(skip)
          .limit(query.limit)
          .exec(),
        Generation.countDocuments(filter).exec(),
      ]);
      return {
        generations: documents.map((document) =>
          toPublicGeneration(document, false)
        ),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.ceil(total / query.limit),
        },
      };
    });
  }

  async getProjectGeneration(
    ownerId: string,
    projectId: string,
    generationId: string
  ): Promise<PublicGeneration> {
    ensureDatabase();
    const ownerObjectId = parseObjectId(ownerId, "Authentication required", 401);
    const projectObjectId = parseObjectId(projectId, "Invalid project ID", 400);
    const generationObjectId = parseObjectId(
      generationId,
      "Invalid generation ID",
      400
    );

    return this.runPersistenceOperation(async () => {
      await this.requireOwnedProject(ownerObjectId, projectObjectId);
      await this.reconcileProjectGeneration(ownerObjectId, projectObjectId);
      const generation = await Generation.findOne({
        _id: generationObjectId,
        ownerId: ownerObjectId,
        projectId: projectObjectId,
      }).exec();
      if (!generation) {
        throw new AppError("Generation not found", 404);
      }
      return toPublicGeneration(generation);
    });
  }

  private async generateDesign(
    project: ProjectDocument,
    input: GenerateProjectInput,
    metadata: AIProviderMetadata,
    onAttempt: () => void,
    onUsage: (usage: AIResponse["usage"]) => void
  ): Promise<{ design: Design }> {
    let adapter: AIProviderAdapter;
    try {
      adapter = this.providerFactory(metadata.provider);
    } catch (error) {
      if (error instanceof AIProviderConfigurationError) {
        throw new GenerationRunError({
          code: error.code,
          message: "The configured AI provider is unavailable.",
          statusCode: 503,
          retryable: false,
        });
      }
      throw new GenerationRunError({
        code: "provider_unavailable",
        message: "The configured AI provider is unavailable.",
        statusCode: 503,
        retryable: false,
      });
    }

    const requestContext = {
      project: { name: project.name, description: project.description },
      requirements: input.requirements,
      preferences: input.preferences ?? {},
    };
    const systemPrompt = `${adapter.buildSystemPrompt({
      task: "ui-design",
      requirements: JSON.stringify(requestContext, null, 2),
    })}

Return exactly one JSON object that conforms to the UI Studio shared Design schema. Do not include markdown fences or explanatory text.`;
    let repairInstruction = "";
    let lastFailure: FailureInfo = {
      code: "invalid_design_output",
      message: "The AI provider returned a design that did not match the required schema.",
      statusCode: 502,
      retryable: false,
    };

    for (let attempt = 1; attempt <= this.maxRetries + 1; attempt += 1) {
      const aiRequest = {
        provider: metadata.provider,
        model: metadata.model,
        prompt: `Generate the complete Design JSON for this website:\n${JSON.stringify(requestContext, null, 2)}`,
        systemPrompt: `${systemPrompt}${repairInstruction}`,
        temperature: 0.4,
        maxTokens: 6000,
        responseFormat: "json" as const,
      };

      let response: AIResponse;
      try {
        onAttempt();
        response = await adapter.sendRequest(aiRequest);
      } catch (error) {
        const failure = classifyProviderException(error);
        if (failure.retryable && attempt <= this.maxRetries) {
          lastFailure = failure;
          await waitBeforeRetry(attempt);
          continue;
        }
        throw new GenerationRunError(failure);
      }

      onUsage(response.usage);
      if (!response.success) {
        const failure = classifyProviderResponse(response);
        if (failure.retryable && attempt <= this.maxRetries) {
          lastFailure = failure;
          await waitBeforeRetry(attempt);
          continue;
        }
        throw new GenerationRunError(failure);
      }

      try {
        const structured = await adapter.parseStructuredResponse(
          response,
          designSchema
        );
        return { design: structured.parsed };
      } catch (error) {
        if (!isDesignValidationFailure(error)) {
          throw new GenerationRunError({
            code: "provider_response_invalid",
            message: "The AI provider response could not be processed.",
            statusCode: 502,
            retryable: false,
          });
        }

        lastFailure = {
          code: "invalid_design_output",
          message:
            "The AI provider returned a design that did not match the required schema.",
          statusCode: 502,
          retryable: false,
        };
        if (attempt <= this.maxRetries) {
          repairInstruction = `\nThe previous response failed schema validation. Return a corrected complete Design JSON object. Ensure required IDs are UUIDs, root is a page or component, and every required schema field is present.`;
          await waitBeforeRetry(attempt);
          continue;
        }
      }
    }

    throw new GenerationRunError(lastFailure);
  }

  private async resolveIdempotentRequest(
    existing: GenerationDocument,
    requestFingerprint: string,
    project: ProjectDocument
  ): Promise<GenerateProjectResult> {
    if (existing.requestFingerprint !== requestFingerprint) {
      throw new AppError(
        "Idempotency key was already used with a different request",
        409
      );
    }
    if (existing.status === "processing") {
      throw new AppError("A generation is already processing for this project", 409, {
        generationId: existing.id,
        status: existing.status,
      });
    }
    if (existing.status === "failed") {
      throw new AppError("This idempotent generation request previously failed", 409, {
        generationId: existing.id,
        status: existing.status,
        error: existing.error,
      });
    }

    return {
      generation: toPublicGeneration(existing),
      project: toProjectSummary(project),
      replayed: true,
    };
  }

  private async resolveDuplicateGeneration(
    ownerId: Types.ObjectId,
    projectId: Types.ObjectId,
    idempotencyKey: string | undefined,
    requestFingerprint: string,
    project: ProjectDocument
  ): Promise<GenerateProjectResult> {
    if (idempotencyKey) {
      const existing = await Generation.findOne({
        ownerId,
        projectId,
        idempotencyKey,
      })
        .select("+requestFingerprint")
        .exec();
      if (existing) {
        return this.resolveIdempotentRequest(
          existing,
          requestFingerprint,
          project
        );
      }
    }
    throw new AppError("A generation is already processing for this project", 409);
  }

  private async requireOwnedProject(
    ownerId: Types.ObjectId,
    projectId: Types.ObjectId
  ): Promise<ProjectDocument> {
    const project = await Project.findOne({
      _id: projectId,
      ownerId,
      deletedAt: null,
    }).exec();
    if (!project) {
      throw new AppError("Project not found", 404);
    }
    return project;
  }

  private async reconcileProjectGeneration(
    ownerId: Types.ObjectId,
    projectId: Types.ObjectId
  ): Promise<void> {
    const project = await this.requireOwnedProject(ownerId, projectId);
    if (project.status !== "generating") {
      return;
    }

    const active = await Generation.findOne({
      ownerId,
      projectId,
      status: "processing",
    })
      .sort({ createdAt: -1 })
      .exec();
    let activeExpired = false;
    if (active) {
      const allowedDuration =
        env.AI_REQUEST_TIMEOUT_MS * (env.AI_GENERATION_MAX_RETRIES + 1) +
        30_000;
      if (Date.now() - active.startedAt.getTime() <= allowedDuration) {
        return;
      }
      await Generation.updateOne(
        { _id: active._id, status: "processing" },
        {
          $set: {
            status: "failed",
            error: {
              code: "generation_interrupted",
              message: "Generation did not complete before its processing window expired.",
            },
            completedAt: new Date(),
          },
        }
      ).exec();
      activeExpired = true;
    }

    if (!activeExpired) {
      const latestFinishedGeneration = await Generation.findOne({
        ownerId,
        projectId,
        status: { $in: ["completed", "failed"] },
      })
        .sort({ createdAt: -1, _id: -1 })
        .exec();
      if (
        latestFinishedGeneration?.status === "completed" &&
        latestFinishedGeneration.design
      ) {
        await Project.updateOne(
          { _id: projectId, ownerId, status: "generating" },
          {
            $set: {
              status: "ready",
              design: latestFinishedGeneration.design,
            },
          }
        ).exec();
        return;
      }
    }

    await Project.updateOne(
      { _id: projectId, ownerId, status: "generating" },
      { $set: { status: "failed" } }
    ).exec();
  }

  private async runPersistenceOperation<T>(
    operation: () => Promise<T>
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error(
        { errorType: error instanceof Error ? error.name : typeof error },
        "Generation history persistence operation failed"
      );
      throw new AppError("Generation history could not be retrieved", 500);
    }
  }
}

export const projectGenerationService = new ProjectGenerationService();

function ensureDatabase(): void {
  if (!isDbEnabled()) {
    throw new AppError("Generation database is unavailable", 503);
  }
}

function parseObjectId(
  value: string,
  message: string,
  statusCode: number
): Types.ObjectId {
  if (!/^[\da-f]{24}$/i.test(value)) {
    throw new AppError(message, statusCode);
  }
  return new Types.ObjectId(value);
}

function fingerprint(input: GenerateProjectInput): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        requirements: input.requirements,
        preferences: input.preferences ?? null,
      })
    )
    .digest("hex");
}

function toPublicGeneration(
  generation: GenerationDocument,
  includeDesign = true
): PublicGeneration {
  const result: PublicGeneration = {
    id: generation.id,
    projectId: generation.projectId.toString(),
    status: generation.status,
    requirements: generation.requirements,
    ...(generation.preferences
      ? { preferences: generation.preferences }
      : {}),
    provider: generation.provider,
    model: generation.model,
    attemptCount: generation.attemptCount,
    tokenUsage: {
      promptTokens: generation.promptTokens,
      completionTokens: generation.completionTokens,
      totalTokens: generation.totalTokens,
    },
    error: generation.error ?? null,
    startedAt: generation.startedAt,
    completedAt: generation.completedAt ?? null,
    createdAt: generation.createdAt,
    updatedAt: generation.updatedAt,
  };
  if (includeDesign && generation.design !== undefined) {
    result.design = generation.design;
  }
  return result;
}

function toProjectSummary(project: ProjectDocument) {
  return {
    id: project.id,
    name: project.name,
    status: project.status,
    design: project.design ?? null,
    updatedAt: project.updatedAt,
  };
}

function isDesignValidationFailure(error: unknown): boolean {
  return (
    error instanceof z.ZodError ||
    (error instanceof Error &&
      error.message === "AI response was not valid JSON")
  );
}

function classifyProviderResponse(response: AIResponse): FailureInfo {
  const error = response.error;
  return classifyProviderError(
    `${error?.type ?? ""} ${error?.code ?? ""} ${error?.message ?? ""}`
  );
}

function classifyProviderException(error: unknown): FailureInfo {
  return classifyProviderError(
    error instanceof Error ? `${error.name} ${error.message}` : String(error)
  );
}

function classifyProviderError(details: string): FailureInfo {
  const normalized = details.toLowerCase();
  if (/timeout|timed out|etimedout|aborterror/.test(normalized)) {
    return {
      code: "provider_timeout",
      message: "The AI provider timed out.",
      statusCode: 504,
      retryable: true,
    };
  }
  if (
    /\b429\b|rate.?limit|5\d\d|econnreset|econnrefused|enotfound|network|connection/.test(
      normalized
    )
  ) {
    return {
      code: "provider_unavailable",
      message: "The AI provider is temporarily unavailable.",
      statusCode: 503,
      retryable: true,
    };
  }
  return {
    code: "provider_request_failed",
    message: "The AI provider could not complete the generation request.",
    statusCode: 502,
    retryable: false,
  };
}

function normalizeGenerationFailure(error: unknown): FailureInfo {
  if (error instanceof GenerationRunError) {
    return error.failure;
  }
  if (error instanceof AIProviderConfigurationError) {
    return {
      code: error.code,
      message: "The configured AI provider is unavailable.",
      statusCode: 503,
      retryable: false,
    };
  }
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return {
      code: "design_persistence_failed",
      message: "The generated design could not be saved.",
      statusCode: 500,
      retryable: false,
    };
  }
  return {
    code: "generation_failed",
    message: "Website generation could not be completed.",
    statusCode: 500,
    retryable: false,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function emptyTokenUsage(): AIResponse["usage"] {
  return { promptTokens: 0, completionTokens: 0, totalTokens: 0 };
}

function addTokenUsage(
  current: AIResponse["usage"],
  next: AIResponse["usage"]
): AIResponse["usage"] {
  const safeValue = (value: number) =>
    Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  return {
    promptTokens: current.promptTokens + safeValue(next.promptTokens),
    completionTokens:
      current.completionTokens + safeValue(next.completionTokens),
    totalTokens: current.totalTokens + safeValue(next.totalTokens),
  };
}

function waitBeforeRetry(attempt: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 200 * 2 ** (attempt - 1)));
}
