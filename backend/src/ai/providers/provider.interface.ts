import type { z } from "zod";

// ============================================================
// AI Provider Interface
// ============================================================
// This defines the contract for all AI provider adapters.
// Supports: OpenAI, Google Gemini, Anthropic
// Future: Add more providers without changing core code
// ============================================================

export type AIProvider = "openai" | "gemini" | "anthropic" | "cohere" | "mistral";

// Provider configuration interface
export interface ProviderConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
  [key: string]: unknown;
}

// Base request interface - common across all providers
export interface AIRequest {
  provider: AIProvider;
  model: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  [key: string]: unknown;
}

// Base response interface - standardized across providers
export interface AIResponse {
  success: boolean;
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
  finishReason?: string;
  rawResponse?: unknown;
  error?: {
    message: string;
    type: string;
    code?: string;
  };
}

// Structured output response - for Zod-validated outputs
export interface StructuredAIResponse<T> extends AIResponse {
  content: T;
  parsed: T;
}

// Provider adapter base class
export abstract class AIProviderAdapter {
  protected config: ProviderConfig;
  protected readonly timeout: number;

  constructor(config: ProviderConfig) {
    this.config = config;
    this.timeout = config.timeout || 30000;
  }

  // Abstract method - each provider implements its own request logic
  abstract sendRequest(request: AIRequest): Promise<AIResponse>;

  // Abstract method - each provider implements structured output parsing
  abstract parseStructuredResponse<T>(
    response: AIResponse,
    schema: z.ZodSchema<T>
  ): Promise<StructuredAIResponse<T>>;

  // Common utility: build system prompt from design context
  buildSystemPrompt(context: {
    task: "requirement-analysis" | "ui-design" | "code-export" | "preview";
    design?: any;
    requirements?: string;
  }): string {
    return `You are an AI assistant for UI Studio, a website builder platform.

${context.task === "requirement-analysis"
      ? "Analyze the user's requirements and create a design JSON representation."
      : context.task === "ui-design"
      ? "Generate or modify UI designs based on the provided context."
      : context.task === "code-export"
      ? "Generate Next.js code from a design JSON representation."
      : context.task === "preview"
      ? "Generate a preview of the design."
      : ""}

Design requirements:
- Use the Design JSON schema for all representations
- Components must be registered types only
- Support responsive design for mobile, tablet, and desktop
- Include proper typography, colors, and spacing
- Generate clean, production-ready code

User requirements: ${context.requirements || "Not provided"}

Design context: ${context.design ? JSON.stringify(context.design, null, 2) : "Not provided"}
`;
  }

  // Common utility: validate response with Zod schema
  async validateResponse<T>(
    response: AIResponse,
    schema: z.ZodSchema<T>
  ): Promise<StructuredAIResponse<T>> {
    if (!response.success) {
      throw new Error(response.error?.message || "AI request failed");
    }

    return this.parseStructuredResponse(response, schema);
  }

  // Common utility: extract just the content
  extractContent(response: AIResponse): string {
    return response.content;
  }

  // Common utility: check if response indicates success
  isSuccess(response: AIResponse): boolean {
    return response.success;
  }
}

export { AIProviderAdapter, AIProvider, ProviderConfig, AIRequest, AIResponse, StructuredAIResponse };
