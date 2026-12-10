import type { AIProviderAdapter, AIRequest, AIResponse, StructuredAIResponse } from "./provider.interface";
import type { z } from "zod";

// Anthropic adapter implementation
export class AnthropicAdapter extends AIProviderAdapter {
  constructor(config: ProviderConfig) {
    super({
      provider: "anthropic",
      apiKey: config.apiKey,
      model: config.model || "claude-3-5-sonnet-20240620",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout || 30000,
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    // Note: In production, use the official Anthropic SDK
    // For now, we'll use fetch with the Anthropic API
    const url = "https://api.anthropic.com/v1/messages";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "x-api-key": this.config.apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: request.model || this.config.model || "claude-3-5-sonnet-20240620",
          max_tokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
          temperature: request.temperature ?? this.config.temperature ?? 0.7,
          system: request.systemPrompt || this.buildSystemPrompt({ task: "ui-design" }),
          messages: [
            { role: "user", content: request.prompt }
          ],
          stream: false,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Anthropic API request failed");
      }

      const content = data.content?.[0]?.text || "";

      return {
        success: true,
        content,
        usage: {
          promptTokens: usageFromCompletion(data.usage),
          completionTokens: usageFromCompletion(data.usage),
          totalTokens: usageFromCompletion(data.usage),
        },
        model: data.model || request.model || this.config.model || "claude-3-5-sonnet-20240620",
      };
    } catch (error: any) {
      console.error("Anthropic API error:", error.message);
      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model: request.model || this.config.model || "claude-3-5-sonnet-20240620",
        error: {
          message: error.message,
          type: "anthropic_error",
        },
      };
    }
  }

  async parseStructuredResponse<T>(
    response: AIResponse,
    schema: z.ZodSchema<T>
  ): Promise<StructuredAIResponse<T>> {
    if (!response.success) {
      throw new Error(response.error?.message || "Anthropic request failed");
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
        `Failed to parse Anthropic response with Zod schema: ${error.message}`
      );
    }
  }
}

// Helper to extract token usage from Anthropic response
function usageFromCompletion(usage: any): number {
  if (!usage) return 0;
  // Anthropic uses different field names than OpenAI
  if (usage.input_tokens && usage.output_tokens) {
    return usage.input_tokens + usage.output_tokens;
  }
  if (usage.total_tokens !== undefined) {
    return usage.total_tokens;
  }
  return 0;
}

// Export singleton factory
export function createAnthropicAdapter(config: ProviderConfig): AnthropicAdapter {
  return new AnthropicAdapter(config);
}

export { AnthropicAdapter };
