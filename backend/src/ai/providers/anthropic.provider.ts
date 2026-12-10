import Anthropic from "@anthropic-ai/sdk";
import type { Message } from "@anthropic-ai/sdk/resources/messages/messages.js";
import { AIProviderAdapter, type AIRequest, type AIResponse, type ProviderConfig } from "./provider.interface.js";

export type AnthropicConfig = Omit<ProviderConfig, "provider" | "model"> & {
  model?: string;
};

export class AnthropicAdapter extends AIProviderAdapter {
  private readonly client: Anthropic;

  constructor(config: AnthropicConfig) {
    super({
      provider: "anthropic",
      apiKey: config.apiKey,
      model: config.model ?? "claude-sonnet-4-20250514",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout,
    });

    this.client = new Anthropic({
      apiKey: config.apiKey,
      timeout: this.timeout,
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    const model = request.model ?? this.config.model;
    const systemPrompt =
      request.systemPrompt ?? this.buildSystemPrompt({ task: "ui-design" });

    try {
      const response = await this.client.post<Message>("/messages", {
        body: {
          model,
          max_tokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
          temperature: request.temperature ?? this.config.temperature ?? 0.7,
          system:
            request.responseFormat === "json"
              ? `${systemPrompt}\nReturn only valid JSON with no markdown fences.`
              : systemPrompt,
          messages: [{ role: "user", content: request.prompt }],
        },
      });

      const content = response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("");

      return {
        success: true,
        content,
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens:
            response.usage.input_tokens + response.usage.output_tokens,
        },
        model: response.model || model,
        finishReason: response.stop_reason ?? undefined,
      };
    } catch (error) {
      const cause = error instanceof Error ? error : new Error(String(error));
      const details =
        typeof error === "object" && error !== null
          ? (error as { status?: unknown; name?: unknown })
          : undefined;
      const status =
        typeof details?.status === "number"
          ? String(details.status)
          : undefined;

      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model,
        error: {
          message: cause.message,
          type:
            (typeof details?.name === "string" ? details.name : undefined) ??
            "anthropic_error",
          ...(status ? { code: status } : {}),
        },
      };
    }
  }
}

export function createAnthropicAdapter(
  config: AnthropicConfig
): AnthropicAdapter {
  return new AnthropicAdapter(config);
}

export type { AIRequest, AIResponse } from "./provider.interface.js";
