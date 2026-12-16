
import type { z } from "zod";

export type AIProvider = "openai" | "gemini" | "anthropic";

export interface ProviderConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

export interface AIRequest {
  provider: AIProvider;
  model?: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  responseFormat?: "text" | "json";
  timeoutMs?: number;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ProviderError {
  message: string;
  type: string;
  code?: string;
  status?: number;
  retryAfterMs?: number;
}

export interface AIResponse {
  success: boolean;
  content: string;
  usage: TokenUsage;
  model: string;
  finishReason?: string;
  error?: ProviderError;
}

export interface StructuredAIResponse<T> extends Omit<AIResponse, "content"> {
  content: string;
  parsed: T;
}

export abstract class AIProviderAdapter {
  protected readonly config: ProviderConfig;
  protected readonly timeout: number;

  constructor(config: ProviderConfig) {
    if (!config.apiKey.trim()) {
      throw new Error(`${config.provider} API key is required`);
    }

    this.config = config;
    this.timeout = config.timeout ?? 30_000;
  }

  abstract sendRequest(request: AIRequest): Promise<AIResponse>;

  async parseStructuredResponse<T extends z.ZodTypeAny>(
    response: AIResponse,
    schema: T
  ): Promise<StructuredAIResponse<z.output<T>>> {
    if (!response.success) {
      throw new Error(response.error?.message ?? "AI request failed");
    }

    let value: unknown;

    try {
      value = JSON.parse(response.content);
    } catch (error) {
      throw new Error("AI response was not valid JSON", { cause: error });
    }

    const parsed = schema.parse(value);

    return {
      ...response,
      parsed,
    };
  }

  buildSystemPrompt(context: {
    task: "requirement-analysis" | "ui-design" | "code-export" | "preview";
    design?: unknown;
    requirements?: string;
  }): string {
    const taskInstructions: Record<typeof context.task, string> = {
      "requirement-analysis":
        "Analyze the user's requirements and create a design JSON representation.",
      "ui-design":
        "Generate or modify UI designs based on the provided context.",
      "code-export":
        "Generate Next.js code from a design JSON representation.",
      preview:
        "Generate a preview of the design.",
    };

    return `You are an AI assistant for UI Studio, a website builder platform.

${taskInstructions[context.task]}

Design requirements:
- Use the Design JSON schema for all representations
- Components must be registered types only
- Support responsive design for mobile, tablet, and desktop
- Include proper typography, colors, and spacing
- Generate clean, production-ready code

User requirements: ${context.requirements ?? "Not provided"}

Design context: ${
      context.design
        ? JSON.stringify(context.design, null, 2)
        : "Not provided"
    }
`;
  }

  async validateResponse<T extends z.ZodTypeAny>(
    response: AIResponse,
    schema: T
  ): Promise<StructuredAIResponse<z.output<T>>> {
    return this.parseStructuredResponse(response, schema);
  }

  extractContent(response: AIResponse): string {
    return response.content;
  }

  isSuccess(response: AIResponse): boolean {
    return response.success;
  }
}
