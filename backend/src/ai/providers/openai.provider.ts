import type { AIProviderAdapter, AIRequest, AIResponse, StructuredAIResponse } from "./provider.interface";
import type { z } from "zod";
import OpenAI from "openai";

// OpenAI-specific configuration
export interface OpenAIConfig extends ProviderConfig {
  model?: "gpt-4o" | "gpt-4o-mini" | "gpt-4-turbo" | "gpt-3.5-turbo";
  temperature?: number;
  maxTokens?: number;
}

// OpenAI adapter implementation
export class OpenAIAdapter extends AIProviderAdapter {
  private openai: OpenAI;

  constructor(config: OpenAIConfig) {
    super({
      provider: "openai",
      apiKey: config.apiKey,
      model: config.model || "gpt-4o-mini",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout || 30000,
    });

    this.openai = new OpenAI({
      apiKey: config.apiKey,
      timeout: this.timeout,
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    try {
      const completion = await this.openai.chat.completions.create({
        model: request.model || this.config.model || "gpt-4o-mini",
        messages: [
          { role: "system", content: request.systemPrompt || this.buildSystemPrompt({ task: "ui-design" }) },
          { role: "user", content: request.prompt },
        ],
        temperature: request.temperature ?? this.config.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
        ...(request.model && { model: request.model }),
      });

      const content = completion.choices[0]?.message?.content || "";

      return {
        success: true,
        content,
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0,
        },
        model: completion.model || request.model || this.config.model || "gpt-4o-mini",
        finishReason: completion.choices[0]?.finish_reason,
      };
    } catch (error: any) {
      console.error("OpenAI API error:", error.message);
      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model: request.model || this.config.model || "gpt-4o-mini",
        error: {
          message: error.message,
          type: error.type || "openai_error",
          code: error.code,
        },
      };
    }
  }

  async parseStructuredResponse<T>(
    response: AIResponse,
    schema: z.ZodSchema<T>
  ): Promise<StructuredAIResponse<T>> {
    if (!response.success) {
      throw new Error(response.error?.message || "OpenAI request failed");
    }

    try {
      const parsed = schema.parse(response.content);
      return {
        ...response,
        content: parsed,
        parsed,
      };
    } catch (error: any) {
      throw new Error(
        `Failed to parse OpenAI response with Zod schema: ${error.message}`
      );
    }
  }
}

// Export singleton factory
export function createOpenAIAdapter(config: OpenAIConfig): OpenAIAdapter {
  return new OpenAIAdapter(config);
}

export { OpenAIAdapter, OpenAIConfig };
