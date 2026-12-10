import "dotenv/config";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type {
  AIProvider,
  AIProviderAdapter,
  AIRequest,
} from "../backend/src/ai/providers/provider.interface.js";
import { createOpenAIAdapter } from "../backend/src/ai/providers/openai.provider.js";
import { createGeminiAdapter } from "../backend/src/ai/providers/gemini.provider.js";
import { createAnthropicAdapter } from "../backend/src/ai/providers/anthropic.provider.js";
import {
  BaseAgent,
  type AgentConfig,
  type AgentResult,
} from "../backend/src/ai/agents/agent.interface.js";
import { designSchema } from "../shared/schemas/design.schema.js";

// ============================================================
// AI Worker Configuration
// ============================================================
// Processes AI generation jobs from BullMQ queue
// Supports multiple AI providers through adapter pattern
// ============================================================

const redisConnection = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null })
  : null;

const configuredProvider = process.env.AI_PROVIDER;
const DEFAULT_PROVIDER: AIProvider =
  configuredProvider === "openai" ||
  configuredProvider === "gemini" ||
  configuredProvider === "anthropic"
    ? configuredProvider
    : "anthropic";

function getProvider(provider: AIProvider): AIProviderAdapter {
  const apiKey =
    provider === "openai"
      ? process.env.OPENAI_API_KEY
      : provider === "gemini"
        ? process.env.GEMINI_API_KEY
        : process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(`Missing API key for configured AI provider: ${provider}`);
  }

  const config = {
    apiKey,
    model:
      provider === "openai"
        ? process.env.OPENAI_MODEL ?? "gpt-4o-mini"
        : provider === "gemini"
          ? process.env.GEMINI_MODEL ?? "gemini-2.5-flash"
          : process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
    temperature: 0.7,
    maxTokens: 4000,
    timeout: 60_000,
  };

  switch (provider) {
    case "openai":
      return createOpenAIAdapter(config);
    case "gemini":
      return createGeminiAdapter(config);
    case "anthropic":
      return createAnthropicAdapter(config);
  }
}

// ============================================================
// Agent Implementations
// ============================================================

/**
 * Project Manager Agent - Orchestrates the overall generation process
 */
class ProjectManagerAgent extends BaseAgent {
  async execute(input: Record<string, unknown>): Promise<AgentResult> {
    const { requirements, preferences, constraints } = input;

    const start = Date.now();

    try {
      // Analyze requirements and plan the project structure
      const systemPrompt = `You are the Project Manager Agent for UI Studio.
Analyze the user requirements and create a project plan with:
1. Project scope and goals
2. Required sections and pages
3. Technology stack recommendations
4. Timeline estimate
5. Design direction suggestions

Return a structured JSON with the project plan.`;

      const request: AIRequest = {
        provider: DEFAULT_PROVIDER,
        prompt: `User requirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 2000,
        temperature: 0.3,
      };

      const response = await getProvider(DEFAULT_PROVIDER).sendRequest(request);

      if (!response.success) {
        return this.errorResult("Failed to analyze requirements");
      }

      // Try to parse the design from the response
      let design: any = null;
      try {
        design = designSchema.parse(JSON.parse(response.content));
      } catch {
        // If parsing fails, just store the raw content
        design = { rawContent: response.content };
      }

      const executionTime = Date.now() - start;

      return this.successResult(
        { requirementsAnalysis: response.content },
        design
      );
    } catch (error) {
      return this.errorResult(getErrorMessage(error, "Project manager agent failed"));
    }
  }
}

/**
 * Requirement Analysis Agent - Analyzes user requirements
 */
class RequirementAnalysisAgent extends BaseAgent {
  async execute(input: Record<string, unknown>): Promise<AgentResult> {
    const { requirements, context } = input;

    const start = Date.now();

    try {
      const systemPrompt = `You are the Requirement Analysis Agent for UI Studio.
Analyze the user's requirements and extract:
1. Key features and functionalities
2. Target audience
3. Design preferences
4. Technical constraints
5. Required integrations

Return a structured analysis in JSON format.`;

      const request: AIRequest = {
        provider: DEFAULT_PROVIDER,
        prompt: `User requirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 1500,
        temperature: 0.3,
      };

      const response = await getProvider(DEFAULT_PROVIDER).sendRequest(request);

      if (!response.success) {
        return this.errorResult("Failed to analyze requirements");
      }

      let analysis: any = null;
      try {
        analysis = JSON.parse(response.content);
      } catch {
        analysis = { rawContent: response.content };
      }

      const executionTime = Date.now() - start;

      return this.successResult(
        { requirementsAnalysis: response.content },
        analysis as any
      );
    } catch (error) {
      return this.errorResult(getErrorMessage(error, "Requirement analysis agent failed"));
    }
  }
}

/**
 * UI/UX Designer Agent - Generates design JSON
 */
class UIDesignerAgent extends BaseAgent {
  async execute(input: Record<string, unknown>): Promise<AgentResult> {
    const { requirements, stylePreferences, existingDesign } = input;

    const start = Date.now();

    try {
      const systemPrompt = `You are the UI/UX Designer Agent for UI Studio.
Generate a complete design JSON representation based on the requirements.
Follow the Design JSON schema exactly.
Include:
- Page structure with sections
- Component variants
- Responsive styles for mobile, tablet, desktop
- Typography, colors, spacing
- Assets and animations

Return ONLY valid JSON that conforms to the Design JSON schema. No explanatory text.`;

      const request: AIRequest = {
        provider: DEFAULT_PROVIDER,
        prompt: `Style preferences: ${stylePreferences || "Dark SaaS with burgundy accents"}\n\nRequirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 6000,
        temperature: 0.4,
      };

      const response = await getProvider(DEFAULT_PROVIDER).sendRequest(request);

      if (!response.success) {
        return this.errorResult("Failed to generate design");
      }

      let design: any = null;
      try {
        design = designSchema.parse(JSON.parse(response.content));
      } catch (error) {
        // If Zod validation fails, try to salvage what we can
        const message = getErrorMessage(error, "Design schema validation failed");
        console.warn("Design schema validation warning:", message);
        design = { rawContent: response.content, schemaErrors: message };
      }

      const executionTime = Date.now() - start;

      return this.successResult(
        { designJson: response.content },
        design
      );
    } catch (error) {
      return this.errorResult(getErrorMessage(error, "UI/UX designer agent failed"));
    }
  }
}

// ============================================================
// Worker Job Types
// ============================================================

export type AIJobType =
  | "generate-design"
  | "analyze-requirements"
  | "modify-section"
  | "preview-design"
  | "export-code";

// Job data interface
export interface AIJobData {
  jobType: AIJobType;
  designId?: string;
  requirements?: string;
  preferences?: Record<string, unknown>;
  design?: unknown;
  agent?: string;
  prompt?: string;
}

// ============================================================
// Queue and Worker Setup
// ============================================================

const QUEUE_NAME = "ai-jobs";

const queue: Queue | null = redisConnection
  ? new Queue(QUEUE_NAME, { connection: redisConnection })
  : null;

// ============================================================
// Worker Processes
// ============================================================

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function getModelForConfiguredProvider(): string {
  if (DEFAULT_PROVIDER === "openai") {
    return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  }
  if (DEFAULT_PROVIDER === "gemini") {
    return process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  }
  return process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";
}

export async function startAIWorker(): Promise<Worker> {
  if (!queue || !redisConnection) {
    throw new Error("REDIS_URL is required to start the AI worker");
  }

  console.log("Starting AI worker");
  const worker = new Worker(QUEUE_NAME, async (job) => {
    const { jobType, ...jobData } = job.data as AIJobData;

    console.log(`🔄 Processing job: ${jobType}`);

    try {
      let result: AgentResult;

      switch (jobType) {
        case "generate-design":
          const generateAgent = new UIDesignerAgent({
            name: "UI Designer",
            description: "Generates a validated website design",
            agentType: "ui-designer",
            model: getModelForConfiguredProvider(),
            temperature: 0.4,
            maxTokens: 6000,
            timeout: 120000,
          });
          result = await generateAgent.execute(jobData);
          break;

        case "analyze-requirements":
          const reqAgent = new RequirementAnalysisAgent({
            name: "Requirement Analyzer",
            description: "Analyzes website requirements",
            agentType: "requirement-analysis",
            model: getModelForConfiguredProvider(),
            temperature: 0.3,
            maxTokens: 2000,
            timeout: 60000,
          });
          result = await reqAgent.execute(jobData);
          break;

        case "modify-section":
          // Use UI designer for section modifications
          const modifyAgent = new UIDesignerAgent({
            name: "Section Modifier",
            description: "Updates a website design section",
            agentType: "ui-designer",
            model: getModelForConfiguredProvider(),
            temperature: 0.5,
            maxTokens: 4000,
            timeout: 60000,
          });
          result = await modifyAgent.execute(jobData);
          break;

        case "preview-design":
          // Return the design for preview
          result = {
            success: true,
            agent: "preview",
            output: jobData.design,
            message: "Design ready for preview",
            executionTime: 0,
          };
          break;

        case "export-code":
          // Basic code export placeholder
          result = {
            success: true,
            agent: "export",
            output: { message: "Code export placeholder" },
            message: "Code export initiated",
            executionTime: 0,
          };
          break;

        default:
          result = {
            success: false,
            agent: "self-healing",
            message: `Unknown job type: ${jobType}`,
            error: `Unknown job type: ${jobType}`,
            executionTime: 0,
          };
      }

      console.log(`✅ Job completed: ${jobType}`, {
        success: result.success,
        executionTime: result.executionTime,
      });

      return result;

    } catch (error) {
      const message = getErrorMessage(error, "Unknown worker error");
      console.error(`Job failed: ${jobType}`, message);
      return {
        success: false,
        agent: "self-healing",
        message: `Job failed: ${message}`,
        error: message,
        executionTime: 0,
      };
    }
  }, {
    connection: redisConnection,
    concurrency: 1,
  });

  // Handle worker events
  worker.on("completed", (job) => {
    console.log(`✅ Job completed: ${job.id} (${job.name})`);
  });

  worker.on("failed", (job, error) => {
    console.error(`❌ Job failed: ${job?.id || "unknown"}`, error);
  });

  worker.on("error", (error) => {
    console.error("❌ Worker error:", error);
  });

  worker.on("stalled", (jobId) => {
    console.warn(`Job stalled: ${jobId}`);
  });

  return worker;
}

// ============================================================
// Job Submission Helpers
// ============================================================

/**
 * Submit a design generation job to the queue
 */
export async function submitDesignGenerationJob(
  requirements: string,
  preferences?: Record<string, unknown>,
  designId?: string
): Promise<AIJobData> {
  if (!queue) {
    throw new Error("Queue not available without Redis");
  }

  const jobData: AIJobData = {
    jobType: "generate-design",
    requirements,
    preferences,
    designId,
  };

  await queue.add("generate-design", jobData);
  return jobData;
}

/**
 * Submit a requirement analysis job to the queue
 */
export async function submitRequirementAnalysisJob(
  requirements: string
): Promise<AIJobData> {
  if (!queue) {
    throw new Error("Queue not available without Redis");
  }

  const jobData: AIJobData = {
    jobType: "analyze-requirements",
    requirements,
  };

  await queue.add("analyze-requirements", jobData);
  return jobData;
}

async function shutdownWorker(): Promise<void> {
  await queue?.close();
  await redisConnection?.quit();
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const worker = await startAIWorker();
  const shutdown = async () => {
    await worker.close();
    await shutdownWorker();
  };
  process.once("SIGINT", () => void shutdown());
  process.once("SIGTERM", () => void shutdown());
}
