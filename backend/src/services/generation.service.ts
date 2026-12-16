
import { createHash } from "node:crypto";
import mongoose, { Types } from "mongoose";
import { z } from "zod";

import { designSchema, type Design } from "@ui-studio/shared";
import {
  DEFAULT_GEMINI_FALLBACK_MODELS,
  env,
} from "../config/env.js";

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
  geminiFallbackModel?: string;
  geminiFallbackModels?: string[];
  requestTimeoutMs?: number;
  retrySleep?: (delayMs: number) => Promise<void>;
  random?: () => number;
  now?: () => number;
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
  providerStatus?: number;
  providerCode?: string;
  retryAfterMs?: number;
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
  private readonly geminiFallbackModels: string[];
  private readonly requestTimeoutMs: number;
  private readonly retrySleep: (delayMs: number) => Promise<void>;
  private readonly random: () => number;
  private readonly now: () => number;

  constructor(dependencies: GenerationServiceDependencies = {}) {
    this.providerFactory =
      dependencies.providerFactory ?? createAIProviderAdapter;

    this.providerMetadata =
      dependencies.providerMetadata ?? getConfiguredAIProvider;

    this.maxRetries =
      dependencies.maxRetries ?? env.AI_GENERATION_MAX_RETRIES;
    this.requestTimeoutMs =
      dependencies.requestTimeoutMs ?? env.AI_REQUEST_TIMEOUT_MS;
    const configuredFallbackModels =
      dependencies.geminiFallbackModels ?? env.GEMINI_FALLBACK_MODELS;
    const legacyFallbackModel =
      dependencies.geminiFallbackModel ?? env.GEMINI_FALLBACK_MODEL;
    this.geminiFallbackModels = [
      ...new Set(
        configuredFallbackModels.length > 0
          ? configuredFallbackModels
          : legacyFallbackModel
            ? [legacyFallbackModel]
            : DEFAULT_GEMINI_FALLBACK_MODELS
      ),
    ];
    this.retrySleep =
      dependencies.retrySleep ??
      ((delayMs) =>
        new Promise((resolve) => {
          setTimeout(resolve, delayMs);
        }));
    this.random = dependencies.random ?? Math.random;
    this.now = dependencies.now ?? (() => Date.now());
  }

  async generateForProject(
    ownerId: string,
    projectId: string,
    input: GenerateProjectInput,
    idempotencyKey?: string
  ): Promise<GenerateProjectResult> {
    ensureDatabase();

    const ownerObjectId = parseObjectId(
      ownerId,
      "Authentication required",
      401
    );

    const projectObjectId = parseObjectId(
      projectId,
      "Invalid project ID",
      400
    );

    try {
      await this.reconcileProjectGeneration(
        ownerObjectId,
        projectObjectId
      );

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
        throw new AppError(
          "A generation is already processing for this project",
          409
        );
      }

      const activeGeneration = await Generation.findOne({
        projectId: projectObjectId,
        status: "processing",
      }).exec();

      if (activeGeneration) {
        throw new AppError(
          "A generation is already processing for this project",
          409
        );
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
      let activeModel = metadata.model;
      let tokenUsage = emptyTokenUsage();

      try {
        const claim = await Project.updateOne(
          {
            _id: projectObjectId,
            ownerId: ownerObjectId,
            deletedAt: null,
            status: { $ne: "generating" },
          },
          {
            $set: {
              status: "generating",
            },
          }
        ).exec();

        if (claim.modifiedCount !== 1) {
          throw new GenerationRunError({
            code: "generation_in_progress",
            message:
              "A generation is already processing for this project.",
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
          (model) => {
            activeModel = model;
          },
          (usage) => {
            tokenUsage = addTokenUsage(tokenUsage, usage);
          }
        );

        const completedAt = new Date();

        const completedGeneration =
          await Generation.findOneAndUpdate(
            {
              _id: generation._id,
              status: "processing",
            },
            {
              $set: {
                status: "completed",
                design: result.design,
                model: result.model,
                attemptCount,
                promptTokens: tokenUsage.promptTokens,
                completionTokens: tokenUsage.completionTokens,
                totalTokens: tokenUsage.totalTokens,
                completedAt,
              },
            },
            {
              new: true,
              runValidators: true,
            }
          ).exec();

        if (!completedGeneration) {
          throw new Error(
            "Generation record could not be completed"
          );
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
          {
            new: true,
            runValidators: true,
          }
        ).exec();

        if (!updatedProject) {
          throw new Error(
            "Project could not be updated with generated design"
          );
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
            {
              _id: generation._id,
            },
            {
              $set: {
                status: "failed",
                model: activeModel,
                attemptCount,
                promptTokens: tokenUsage.promptTokens,
                completionTokens: tokenUsage.completionTokens,
                totalTokens: tokenUsage.totalTokens,
                error: {
                  code: failure.code,
                  message: failure.message,
                },
                completedAt: new Date(),
              },
              $unset: {
                design: 1,
              },
            }
          ).exec();

          if (projectClaimed) {
            await Project.updateOne(
              {
                _id: projectObjectId,
                ownerId: ownerObjectId,
                status: "generating",
              },
              {
                $set: {
                  status: "failed",
                },
              }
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
            {
              generationId: generation.id,
            }
          );
        }

        throw new AppError(
          failure.message,
          failure.statusCode,
          {
            generationId: generation.id,
            status: "failed",
            error: {
              code: failure.code,
              message: failure.message,
            },
          }
        );
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (error instanceof mongoose.Error.ValidationError) {
        throw new AppError(
          "Generation request is invalid",
          400
        );
      }

      logger.error(
        {
          errorType:
            error instanceof Error
              ? error.name
              : typeof error,
        },
        "Generation persistence operation failed"
      );

      throw new AppError(
        "Generation could not be completed",
        500
      );
    }
  }

  async listProjectGenerations(
    ownerId: string,
    projectId: string,
    query: GenerationHistoryQuery
  ): Promise<GenerationHistoryResult> {
    ensureDatabase();

    const ownerObjectId = parseObjectId(
      ownerId,
      "Authentication required",
      401
    );

    const projectObjectId = parseObjectId(
      projectId,
      "Invalid project ID",
      400
    );

    return this.runPersistenceOperation(async () => {
      await this.requireOwnedProject(
        ownerObjectId,
        projectObjectId
      );

      await this.reconcileProjectGeneration(
        ownerObjectId,
        projectObjectId
      );

      const filter = {
        ownerId: ownerObjectId,
        projectId: projectObjectId,
      };

      const skip = (query.page - 1) * query.limit;

      const [documents, total] = await Promise.all([
        Generation.find(filter)
          .sort({
            createdAt: -1,
            _id: -1,
          })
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

    const ownerObjectId = parseObjectId(
      ownerId,
      "Authentication required",
      401
    );

    const projectObjectId = parseObjectId(
      projectId,
      "Invalid project ID",
      400
    );

    const generationObjectId = parseObjectId(
      generationId,
      "Invalid generation ID",
      400
    );

    return this.runPersistenceOperation(async () => {
      await this.requireOwnedProject(
        ownerObjectId,
        projectObjectId
      );

      await this.reconcileProjectGeneration(
        ownerObjectId,
        projectObjectId
      );

      const generation = await Generation.findOne({
        _id: generationObjectId,
        ownerId: ownerObjectId,
        projectId: projectObjectId,
      }).exec();

      if (!generation) {
        throw new AppError(
          "Generation not found",
          404
        );
      }

      return toPublicGeneration(generation);
    });
  }

  private async generateDesign(
    project: ProjectDocument,
    input: GenerateProjectInput,
    metadata: AIProviderMetadata,
    onAttempt: () => void,
    onModelChange: (model: string) => void,
    onUsage: (usage: AIResponse["usage"]) => void
  ): Promise<{ design: Design; model: string }> {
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
      project: {
        name: project.name,
        description: project.description,
      },
      requirements: input.requirements,
      preferences: input.preferences ?? {},
    };

    const systemPrompt = `${adapter.buildSystemPrompt({
      task: "ui-design",
      requirements: JSON.stringify(requestContext, null, 2),
    })}

You are generating a production-ready website design for UI Studio.

Return exactly one complete JSON object matching the UI Studio Design Zod schema.

REQUIRED TOP-LEVEL STRUCTURE:
{
  "id": "valid UUID",
  "name": "Website name",
  "description": "Website description",
  "version": "1.0.0",
  "schemaVersion": "1.0.0",
  "root": {
    "id": "valid UUID",
    "type": "page",
    "children": [],
    "background": {
      "value": "#101014",
      "opacity": 1
    },
    "layout": "vertical"
  },
  "registeredComponents": {},
  "exportSettings": {
    "target": "nextjs",
    "includeComponents": true,
    "minify": false
  }
}

STRICT SCHEMA RULES:
1. Every id must be a valid UUID.
2. Root type must be exactly "page" or "component".
3. Page root must include children, background and layout.
4. Page layout must be vertical, horizontal or grid.
5. Component root must include props.
6. Every child must have a valid UUID.
7. Every component must have a valid type string.
8. Use valid hexadecimal colors.
9. Color objects must contain value and may contain opacity.
10. Spacing values must be integers.
11. Constraints must use valid numeric values.
12. Typography values must be strings.
13. Include registeredComponents as an object.
14. Include exportSettings with all required fields.
15. Version and schemaVersion must use semantic version format.
16. Do not use null for required fields.
17. Use ISO date strings only when dates are necessary.
18. Generate meaningful website sections and components.
19. Follow the user's requirements and preferences.
20. Return a complete design, not a partial object.

Return JSON only.
Do not include markdown fences.
Do not include explanations outside JSON.`;

    let repairInstruction = "";
    let activeModel = metadata.model;
    const modelChain = [
      metadata.model,
      ...(metadata.provider === "gemini"
        ? this.geminiFallbackModels
        : []),
    ].filter(
      (model, index, models) =>
        model.trim().length > 0 && models.indexOf(model) === index
    );

    let lastFailure: FailureInfo = {
      code: "invalid_design_output",
      message:
        "The AI provider returned a design that did not match the required schema.",
      statusCode: 502,
      retryable: false,
    };
    const requestDeadline =
      metadata.provider === "gemini"
        ? this.now() + this.requestTimeoutMs
        : undefined;

    for (
      let attempt = 1;
      attempt <= this.maxRetries + 1;
      attempt += 1
    ) {
      const remainingBudgetMs =
        requestDeadline === undefined
          ? undefined
          : requestDeadline - this.now();
      if (remainingBudgetMs !== undefined && remainingBudgetMs <= 0) {
        logger.error(
          {
            provider: metadata.provider,
            model: activeModel,
            attempt,
            finalFailureReason: lastFailure.providerCode ?? lastFailure.code,
            status: lastFailure.providerStatus ?? null,
          },
          "Gemini generation exhausted its timeout budget"
        );
        throw new GenerationRunError(lastFailure);
      }

      const attemptTimeoutMs =
        remainingBudgetMs === undefined
          ? undefined
          : Math.max(
              1,
              Math.min(
                Math.floor(
                  this.requestTimeoutMs / (this.maxRetries + 1)
                ),
                Math.floor(remainingBudgetMs)
              )
            );
      const attemptStartedAt = this.now();

      logger.info(
        {
          provider: metadata.provider,
          model: activeModel,
          attempt,
          ...(attemptTimeoutMs !== undefined
            ? { timeoutMs: attemptTimeoutMs }
            : {}),
        },
        "Starting AI provider generation attempt"
      );

      const aiRequest = {
        provider: metadata.provider,
        model: activeModel,

        prompt: `Generate the complete Design JSON for this website:\n${JSON.stringify(
          requestContext,
          null,
          2
        )}`,

        systemPrompt: `${systemPrompt}${repairInstruction}`,

        temperature: 0.4,
        maxTokens: 6000,
        responseFormat: "json" as const,
        ...(attemptTimeoutMs !== undefined
          ? { timeoutMs: attemptTimeoutMs }
          : {}),
      };

      let response: AIResponse;

      try {
        onAttempt();

        response = await adapter.sendRequest(aiRequest);
      } catch (error) {
        const failure = classifyProviderException(error);
        const failedModel = activeModel;

        logger.error(
          {
            provider: metadata.provider,
            model: failedModel,
            attempt,
            durationMs: Math.max(0, this.now() - attemptStartedAt),
            status: failure.providerStatus ?? null,
            providerErrorCode: failure.providerCode ?? failure.code,
            retryAfterMs: failure.retryAfterMs,
            errorType: error instanceof Error ? error.name : typeof error,
            providerMessage:
              error instanceof Error
                ? redactProviderMessage(error.message)
                : undefined,
          },
          "AI provider request failed"
        );

        const nextModel = getNextFallbackModelForFailure({
          provider: metadata.provider,
          failure,
          modelChain,
          currentModel: activeModel,
        });
        const hasConfiguredFallbacks = modelChain.length > 1;
        if (
          failure.retryable &&
          attempt <= this.maxRetries &&
          (!hasConfiguredFallbacks || nextModel)
        ) {
          lastFailure = failure;
          const retried = await this.waitBeforeRetry(
            attempt,
            failure,
            failedModel,
            metadata.provider,
            nextModel,
            requestDeadline,
            this.maxRetries + 1 - attempt
          );
          if (retried && nextModel) {
            activeModel = nextModel;
            onModelChange(activeModel);
            logger.warn(
              {
                provider: metadata.provider,
                model: failedModel,
                fallbackModel: nextModel,
                attempt,
                status: failure.providerStatus ?? null,
                providerErrorCode: failure.providerCode ?? failure.code,
              },
              "Falling back to configured Gemini model"
            );
          }
          if (retried) {
            continue;
          }
        }

        logger.error(
          {
            provider: metadata.provider,
            model: failedModel,
            attempt,
            durationMs: Math.max(0, this.now() - attemptStartedAt),
            status: failure.providerStatus ?? null,
            providerErrorCode: failure.providerCode ?? failure.code,
            finalFailureReason: failure.providerCode ?? failure.code,
          },
          "AI generation terminated after provider failure"
        );
        throw new GenerationRunError(failure);
      }

      onUsage(response.usage);

      if (!response.success) {
        const failure = classifyProviderResponse(response);
        const failedModel = activeModel;
        const durationMs = Math.max(0, this.now() - attemptStartedAt);
        logger.error(
          {
            provider: metadata.provider,
            model: failedModel,
            attempt,
            durationMs,
            errorType: response.error?.type,
            providerErrorCode: failure.providerCode ?? failure.code,
            status: response.error?.status,
            retryAfterMs: response.error?.retryAfterMs,
            providerMessage: response.error?.message
              ? redactProviderMessage(response.error.message)
              : undefined,
          },
          "AI provider returned an unsuccessful response"
        );

        const nextModel = getNextFallbackModelForFailure({
          provider: metadata.provider,
          failure,
          modelChain,
          currentModel: activeModel,
        });
        const hasConfiguredFallbacks = modelChain.length > 1;
        if (
          failure.retryable &&
          attempt <= this.maxRetries &&
          (!hasConfiguredFallbacks || nextModel)
        ) {
          lastFailure = failure;
          const retried = await this.waitBeforeRetry(
            attempt,
            failure,
            failedModel,
            metadata.provider,
            nextModel,
            requestDeadline,
            this.maxRetries + 1 - attempt
          );
          if (retried && nextModel) {
            activeModel = nextModel;
            onModelChange(activeModel);
            logger.warn(
              {
                provider: metadata.provider,
                model: failedModel,
                fallbackModel: nextModel,
                attempt,
                status: failure.providerStatus ?? null,
                providerErrorCode: failure.providerCode ?? failure.code,
              },
              "Falling back to configured Gemini model"
            );
          }
          if (retried) {
            continue;
          }
        }

        logger.error(
          {
            provider: metadata.provider,
            model: failedModel,
            attempt,
            durationMs,
            status: failure.providerStatus ?? null,
            providerErrorCode: failure.providerCode ?? failure.code,
            finalFailureReason: failure.providerCode ?? failure.code,
          },
          "AI generation terminated after provider failure"
        );
        throw new GenerationRunError(failure);
      }

      logger.info(
        {
          provider: metadata.provider,
          model: activeModel,
          attempt,
          durationMs: Math.max(0, this.now() - attemptStartedAt),
        },
        "AI provider request completed"
      );

      try {
        const structured =
          await adapter.parseStructuredResponse(
            response,
            designSchema
          );

        return {
          design: structured.parsed,
          model: activeModel,
        };
      } catch (error) {
        if (!isDesignValidationFailure(error)) {
          logger.error(
            {
              provider: metadata.provider,
              model: metadata.model,
              attempt,
              errorType:
                error instanceof Error
                  ? error.name
                  : typeof error,
            },
            "AI provider response could not be processed"
          );

          throw new GenerationRunError({
            code: "provider_response_invalid",
            message:
              "The AI provider response could not be processed.",
            statusCode: 502,
            retryable: false,
          });
        }

        const validationDetails =
          getDesignValidationDetails(error);

        logger.warn(
          {
            provider: metadata.provider,
            model: metadata.model,
            attempt,
            validationErrors: validationDetails,
          },
          "Generated design failed schema validation"
        );

        lastFailure = {
          code: "invalid_design_output",
          message:
            "The AI provider returned a design that did not match the required schema.",
          statusCode: 502,
          retryable: false,
        };

        if (attempt <= this.maxRetries) {
          repairInstruction = `

YOUR PREVIOUS RESPONSE FAILED UI STUDIO DESIGN SCHEMA VALIDATION.

VALIDATION ERRORS:
${validationDetails}

FIX EVERY VALIDATION ERROR.

IMPORTANT:
- Return the complete corrected Design JSON.
- Do not return only changed fields.
- Preserve the original website design and content.
- Every ID must be a valid UUID.
- Root must be a valid page or component.
- Include all required properties.
- Use valid enum values.
- Use valid hexadecimal colors.
- Use integer values for spacing.
- Include exportSettings.
- Do not use null for required properties.
- Do not include markdown fences.
- Return JSON only.
`;

          const retried = await this.waitBeforeRetry(
            attempt,
            lastFailure,
            activeModel,
            metadata.provider,
            undefined,
            requestDeadline,
            this.maxRetries + 1 - attempt
          );
          if (retried) {
            continue;
          }
        }
      }
    }

    logger.error(
      {
        provider: metadata.provider,
        model: activeModel,
        attempt: this.maxRetries + 1,
        finalFailureReason:
          lastFailure.providerCode ?? lastFailure.code,
        status: lastFailure.providerStatus ?? null,
      },
      "AI generation failed after exhausting attempts"
    );
    throw new GenerationRunError(lastFailure);
  }

  private async waitBeforeRetry(
    attempt: number,
    failure: FailureInfo,
    model: string,
    provider: AIProvider,
    fallbackModel?: string,
    requestDeadline?: number,
    remainingAttempts = 0
  ): Promise<boolean> {
    const exponentialDelay = Math.min(
      1000 * 2 ** (attempt - 1),
      10_000
    );
    const randomValue = this.random();
    const jitterFactor =
      0.5 +
      (Number.isFinite(randomValue)
        ? Math.min(1, Math.max(0, randomValue))
        : 0.5) *
        0.5;
    const delayLimitMs =
      requestDeadline === undefined
        ? env.AI_REQUEST_TIMEOUT_MS
        : Math.max(
            0,
            requestDeadline - this.now() - remainingAttempts
          );
    if (
      delayLimitMs <= 0 ||
      (failure.retryAfterMs !== undefined &&
        failure.retryAfterMs > delayLimitMs)
    ) {
      logger.warn(
        {
          provider,
          model,
          attempt,
          status: failure.providerStatus ?? null,
          providerErrorCode: failure.providerCode ?? failure.code,
          retryAfterMs: failure.retryAfterMs,
          remainingBudgetMs:
            requestDeadline === undefined
              ? undefined
              : Math.max(0, requestDeadline - this.now()),
          ...(fallbackModel ? { fallbackModel } : {}),
        },
        "Skipping retry because the remaining generation budget is insufficient"
      );
      return false;
    }

    const delayMs = Math.min(
      delayLimitMs,
      Math.max(
        Math.round(exponentialDelay * jitterFactor),
        failure.retryAfterMs ?? 0
      )
    );

    logger.warn(
      {
        provider,
        model,
        attempt,
        status: failure.providerStatus ?? null,
        providerErrorCode: failure.providerCode ?? failure.code,
        retryDelayMs: delayMs,
        ...(fallbackModel ? { fallbackModel } : {}),
      },
      "Retrying AI provider request"
    );
    await this.retrySleep(delayMs);
    return true;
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
      throw new AppError(
        "A generation is already processing for this project",
        409,
        {
          generationId: existing.id,
          status: existing.status,
        }
      );
    }

    if (existing.status === "failed") {
      throw new AppError(
        "This idempotent generation request previously failed",
        409,
        {
          generationId: existing.id,
          status: existing.status,
          error: existing.error,
        }
      );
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

    throw new AppError(
      "A generation is already processing for this project",
      409
    );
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
    const project = await this.requireOwnedProject(
      ownerId,
      projectId
    );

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
        active.provider === "gemini"
          ? env.AI_REQUEST_TIMEOUT_MS + 30_000
          : env.AI_REQUEST_TIMEOUT_MS *
              (env.AI_GENERATION_MAX_RETRIES * 2 + 1) +
            30_000;

      if (
        Date.now() - active.startedAt.getTime() <=
        allowedDuration
      ) {
        return;
      }

      await Generation.updateOne(
        {
          _id: active._id,
          status: "processing",
        },
        {
          $set: {
            status: "failed",
            error: {
              code: "generation_interrupted",
              message:
                "Generation did not complete before its processing window expired.",
            },
            completedAt: new Date(),
          },
        }
      ).exec();

      activeExpired = true;
    }

    if (!activeExpired) {
      const latestFinishedGeneration =
        await Generation.findOne({
          ownerId,
          projectId,
          status: {
            $in: ["completed", "failed"],
          },
        })
          .sort({
            createdAt: -1,
            _id: -1,
          })
          .exec();

      if (
        latestFinishedGeneration?.status === "completed" &&
        latestFinishedGeneration.design
      ) {
        await Project.updateOne(
          {
            _id: projectId,
            ownerId,
            status: "generating",
          },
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
      {
        _id: projectId,
        ownerId,
        status: "generating",
      },
      {
        $set: {
          status: "failed",
        },
      }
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
        {
          errorType:
            error instanceof Error
              ? error.name
              : typeof error,
        },
        "Generation history persistence operation failed"
      );

      throw new AppError(
        "Generation history could not be retrieved",
        500
      );
    }
  }
}

export const projectGenerationService =
  new ProjectGenerationService();

function ensureDatabase(): void {
  if (!isDbEnabled()) {
    throw new AppError(
      "Generation database is unavailable",
      503
    );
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
      ? {
          preferences: generation.preferences,
        }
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

  if (
    includeDesign &&
    generation.design !== undefined
  ) {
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

function isDesignValidationFailure(
  error: unknown
): boolean {
  return (
    error instanceof z.ZodError ||
    (error instanceof Error &&
      error.message === "AI response was not valid JSON")
  );
}

function getDesignValidationDetails(
  error: unknown
): string {
  if (error instanceof z.ZodError) {
    return error.issues
      .slice(0, 25)
      .map((issue, index) => {
        const path =
          issue.path.length > 0
            ? issue.path.join(".")
            : "root";

        return `${index + 1}. Field: ${path} | Error: ${issue.message}`;
      })
      .join("\n");
  }

  if (
    error instanceof Error &&
    error.message === "AI response was not valid JSON"
  ) {
    return (
      "The response was not valid JSON. " +
      "Return valid JSON without markdown fences."
    );
  }

  return error instanceof Error
    ? error.message
    : "Unknown design validation error";
}

function classifyProviderResponse(
  response: AIResponse
): FailureInfo {
  const error = response.error;

  return {
    ...classifyProviderError(
      `${error?.type ?? ""} ${error?.code ?? ""} ${error?.message ?? ""}`,
      error?.status
    ),
    ...(error?.status !== undefined
      ? { providerStatus: error.status }
      : {}),
    ...(error?.code ? { providerCode: error.code } : {}),
    ...(error?.retryAfterMs !== undefined
      ? { retryAfterMs: error.retryAfterMs }
      : {}),
  };
}

function classifyProviderException(
  error: unknown
): FailureInfo {
  if (error instanceof Error) {
    const apiError = error as Error & {
      status?: unknown;
      code?: unknown;
      retryAfterMs?: unknown;
    };

    const status =
      typeof apiError.status === "number"
        ? apiError.status
        : undefined;
    const code =
      typeof apiError.code === "string" ||
      typeof apiError.code === "number"
        ? String(apiError.code)
        : undefined;

    return {
      ...classifyProviderError(
        `${error.name} ${error.message} ${
        code ?? ""
        }`,
        status
      ),
      ...(status !== undefined ? { providerStatus: status } : {}),
      ...(code ? { providerCode: code } : {}),
      ...(typeof apiError.retryAfterMs === "number" &&
      Number.isFinite(apiError.retryAfterMs)
        ? { retryAfterMs: Math.max(0, apiError.retryAfterMs) }
        : {}),
    };
  }

  return classifyProviderError(String(error));
}

function classifyProviderError(
  details: string,
  status?: number
): FailureInfo {
  const normalized = details.toLowerCase();

  if (
    status === 401 ||
    /unauthenticated|invalid api key/.test(normalized)
  ) {
    return {
      code: "provider_authentication_failed",
      message:
        "Gemini API authentication failed. Check your API key.",
      statusCode: 401,
      retryable: false,
    };
  }

  if (
    status === 403 ||
    /permission_denied|permission denied/.test(normalized)
  ) {
    return {
      code: "provider_permission_denied",
      message: "Gemini API access was denied.",
      statusCode: 403,
      retryable: false,
    };
  }

  if (
    status === 404 ||
    /model_not_found|model not found|unsupported model/.test(normalized)
  ) {
    return {
      code: "provider_model_not_found",
      message:
        "The configured Gemini model was not found.",
      statusCode: 502,
      retryable: false,
    };
  }

  if (
    status === 400 ||
    status === 422 ||
    /invalid_argument|malformed request/.test(normalized)
  ) {
    return {
      code: "provider_invalid_request",
      message:
        "Gemini rejected the generation request.",
      statusCode: 400,
      retryable: false,
    };
  }

  if (
    status === 429 ||
    /\b429\b|rate.?limit|resource.?exhausted|quota/.test(
      normalized
    )
  ) {
    return {
      code: "provider_rate_limit",
      message:
        "Gemini API rate limit or quota reached.",
      statusCode: 429,
      retryable: true,
    };
  }

  if (
    status === 408 ||
    status === 504 ||
    (status === undefined &&
      /timeout|timed out|etimedout|aborterror|deadline_exceeded|und_err_.*timeout/.test(
        normalized
      ))
  ) {
    return {
      code: "provider_timeout",
      message: "The AI provider timed out.",
      statusCode: 504,
      retryable: true,
    };
  }

  if (
    (status !== undefined &&
      status >= 500 &&
      status <= 599) ||
    /\b5\d\d\b|unavailable|internal|econnreset|econnrefused|enotfound|eai_again|enetunreach|econnaborted|network|connection|fetch failed/.test(
      normalized
    )
  ) {
    return {
      code: "provider_unavailable",
      message:
        "The AI provider is temporarily unavailable.",
      statusCode: status ?? 503,
      retryable: true,
    };
  }

  return {
    code: "provider_request_failed",
    message:
      "The AI provider could not complete the generation request.",
    statusCode: 502,
    retryable: false,
  };
}

function getNextFallbackModelForFailure(options: {
  provider: AIProvider;
  failure: FailureInfo;
  modelChain: string[];
  currentModel: string;
}): string | undefined {
  if (options.provider !== "gemini" || !options.failure.retryable) {
    return undefined;
  }
  const currentIndex = options.modelChain.indexOf(options.currentModel);
  return currentIndex >= 0
    ? options.modelChain[currentIndex + 1]
    : undefined;
}

function redactProviderMessage(message: string): string {
  return message
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "[REDACTED]")
    .replace(/(api[_-]?key\s*[:=]\s*["']?)[^\s"'&,]+/gi, "$1[REDACTED]")
    .replace(/\bBearer\s+[^\s"'&,]+/gi, "Bearer [REDACTED]");
}

function normalizeGenerationFailure(
  error: unknown
): FailureInfo {
  if (error instanceof GenerationRunError) {
    return error.failure;
  }

  if (error instanceof AIProviderConfigurationError) {
    return {
      code: error.code,
      message:
        "The configured AI provider is unavailable.",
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
      message:
        "The generated design could not be saved.",
      statusCode: 500,
      retryable: false,
    };
  }

  return {
    code: "generation_failed",
    message:
      "Website generation could not be completed.",
    statusCode: 500,
    retryable: false,
  };
}

function isDuplicateKeyError(
  error: unknown
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function emptyTokenUsage(): AIResponse["usage"] {
  return {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
  };
}

function addTokenUsage(
  current: AIResponse["usage"],
  next: AIResponse["usage"]
): AIResponse["usage"] {
  const safeValue = (value: number) =>
    Number.isFinite(value) && value > 0
      ? Math.floor(value)
      : 0;

  return {
    promptTokens:
      current.promptTokens +
      safeValue(next.promptTokens),

    completionTokens:
      current.completionTokens +
      safeValue(next.completionTokens),

    totalTokens:
      current.totalTokens +
      safeValue(next.totalTokens),
  };
}

