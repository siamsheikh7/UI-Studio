import { Queue, Worker } from "bullmq";
import { connectRedis, RedisOptions } from "bullmq";
import { AIProviderAdapter, AIRequest, AIResponse, ProviderConfig } from "@/ai/providers/provider.interface";
import { createOpenAIAdapter } from "@/ai/providers/openai.provider";
import { createGeminiAdapter } from "@/ai/providers/gemini.provider";
import { createAnthropicAdapter } from "@/ai/providers/anthropic.provider";
import { BaseAgent, AgentType, AgentConfig, AgentResult } from "@/ai/agents/agent.interface";
import { designSchema } from "@/shared/schemas/design.schema";
import type { z } from "zod";

// ============================================================
// AI Worker Configuration
// ============================================================
// Processes AI generation jobs from BullMQ queue
// Supports multiple AI providers through adapter pattern
// ============================================================

// Redis connection - optional, gracefully handles missing Redis
let redisConnection: any;

try {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    redisConnection = await connectRedis({ url: redisUrl });
    console.log("🔴 Redis connected for AI worker");
  } else {
    console.log("⚠️  No Redis URL configured. AI worker running without Redis.");
    redisConnection = { close: async () => {} };
  }
} catch (error) {
  console.warn("⚠️  Redis connection failed. AI worker running without Redis.");
  redisConnection = { close: async () => {} };
}

// AI Provider adapters
const openAIAdapter: AIProviderAdapter = createOpenAIAdapter({
  provider: "openai",
  apiKey: process.env.OPENAI_API_KEY || "",
  model: "gpt-4o-mini",
  temperature: 0.7,
  maxTokens: 4000,
  timeout: 60000,
});

const geminiAdapter: AIProviderAdapter = createGeminiAdapter({
  provider: "gemini",
  apiKey: process.env.GEMINI_API_KEY || "",
  model: "gemini-1.5-flash",
  temperature: 0.7,
  maxTokens: 4000,
  timeout: 60000,
});

const anthropicAdapter: AIProviderAdapter = createAnthropicAdapter({
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY || "",
  model: "claude-3-5-sonnet-20240620",
  temperature: 0.7,
  maxTokens: 4000,
  timeout: 60000,
});

// Provider map
const providerMap: Record<string, AIProviderAdapter> = {
  openai: openAIAdapter,
  gemini: geminiAdapter,
  anthropic: anthropicAdapter,
};

// Default provider
const DEFAULT_PROVIDER = "anthropic";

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
        model: "claude-3-5-sonnet-20240620",
        prompt: `User requirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 2000,
        temperature: 0.3,
      };

      const response = await providerMap[DEFAULT_PROVIDER].sendRequest(request);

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
    } catch (error: any) {
      return this.errorResult(error.message || "Project manager agent failed");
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
        model: "claude-3-5-sonnet-20240620",
        prompt: `User requirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 1500,
        temperature: 0.3,
      };

      const response = await providerMap[DEFAULT_PROVIDER].sendRequest(request);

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
    } catch (error: any) {
      return this.errorResult(error.message || "Requirement analysis agent failed");
    }
  }
}

/**
 * UI/UX Designer Agent - Generates design JSON
 */
classuiDesignerAgent extends BaseAgent {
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
        model: "claude-3-5-sonnet-20240620",
        prompt: `Style preferences: ${stylePreferences || "Dark SaaS with burgundy accents"}\n\nRequirements: ${requirements || "Not provided"}`,

        systemPrompt,
        maxTokens: 6000,
        temperature: 0.4,
      };

      const response = await providerMap[DEFAULT_PROVIDER].sendRequest(request);

      if (!response.success) {
        return this.errorResult("Failed to generate design");
      }

      let design: any = null;
      try {
        design = designSchema.parse(JSON.parse(response.content));
      } catch (error) {
        // If Zod validation fails, try to salvage what we can
        console.warn("Design schema validation warning:", error.message);
        design = { rawContent: response.content, schemaErrors: error.message };
      }

      const executionTime = Date.now() - start;

      return this.successResult(
        { designJson: response.content },
        design
      );
    } catch (error: any) {
      return this.errorResult(error.message || "UI/UX designer agent failed");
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
  design?: any;
  agent?: string;
  prompt?: string;
}

// ============================================================
// Queue and Worker Setup
// ============================================================

const QUEUE_NAME = "ai-jobs";

// Create queue (handles missing Redis gracefully)
let queue: Queue | null = null;

try {
  queue = new Queue(QUEUE_NAME, {
    connection: redisConnection,
    // Attempt to create queue even without full Redis
    // Jobs will be lost on restart without proper Redis
  });
  console.log(`📋 AI job queue "${QUEUE_NAME}" initialized`);
} catch (error) {
  console.warn("⚠️  Could not initialize AI job queue:", error.message);
  queue = {
    add: async () => { throw new Error("Queue not available without Redis"); },
    process: async () => { throw new Error("Queue not available without Redis"); },
    close: async () => {},
  };
}

// ============================================================
// Worker Processes
// ============================================================

/**
 * AI Job Worker - Processes jobs from the BullMQ queue
 */
export async function startAIWorker() {
  if (!queue) {
    console.warn("⚠️  AI worker cannot start: Queue not available");
    return;
  }

  console.log("🤖 Starting AI worker...");

  const worker = new Worker(QUEUE_NAME, async (job) => {
    const { jobType, ...jobData } = job.data as AIJobData;

    console.log(`🔄 Processing job: ${jobType}`);

    try {
      let result: AgentResult;

      switch (jobType) {
        case "generate-design":
          const generateAgent = new uiDesignerAgent({
            name: "UI Designer",
            agentType: "ui-designer",
            model: "claude-3-5-sonnet-20240620",
            temperature: 0.4,
            maxTokens: 6000,
            timeout: 120000,
          });
          result = await generateAgent.execute(jobData as Record<string, unknown>);
          break;

        case "analyze-requirements":
          const reqAgent = new RequirementAnalysisAgent({
            name: "Requirement Analyzer",
            agentType: "requirement-analysis",
            model: "claude-3-5-sonnet-20240620",
            temperature: 0.3,
            maxTokens: 2000,
            timeout: 60000,
          });
          result = await reqAgent.execute(jobData as Record<string, unknown>);
          break;

        case "modify-section":
          // Use UI designer for section modifications
          const modifyAgent = new uiDesignerAgent({
            name: "Section Modifier",
            agentType: "ui-designer",
            model: "claude-3-5-sonnet-20240620",
            temperature: 0.5,
            maxTokens: 4000,
            timeout: 60000,
          });
          result = await modifyAgent.execute(jobData as Record<string, unknown>);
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
            agent: jobType as string,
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

    } catch (error: any) {
      console.error(`❌ Job failed: ${jobType}`, error.message);
      return {
        success: false,
        agent: jobType as string,
        message: `Job failed: ${error.message}`,
        error: error.message,
        executionTime: 0,
      };
    }
  }, {
    connection: redisConnection,
    // Process only 1 job at a time per worker to avoid overload
    // Can be increased based on hardware
    concurrent: 1,
    // Automatic retry on failure
    // removeOnComplete: true,
    // removeOnFail: false,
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

  worker.on("stalled", (job) => {
    console.warn(`⚠️  Job stalled: ${job.id}`);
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

// Export for use in routes
export {
  QUEUE_NAME,
  AIJobType,
  AIJobData,
  startAIWorker,
  submitDesignGenerationJob,
  submitRequirementAnalysisJob,
};
