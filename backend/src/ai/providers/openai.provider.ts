import OpenAI from "openai";
import { AIProviderAdapter, type AIRequest, type AIResponse, type ProviderConfig } from "./provider.interface.js";

export type OpenAIConfig = Omit<ProviderConfig, "provider" | "model"> & {
  model?: string;
};

export class OpenAIAdapter extends AIProviderAdapter {
  private readonly client: OpenAI;

  constructor(config: OpenAIConfig) {
    super({
      provider: "openai",
      apiKey: config.apiKey,
      model: config.model ?? "gpt-4o-mini",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout,
    });

    this.client = new OpenAI({
      apiKey: config.apiKey,
      timeout: this.timeout,
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    const model = request.model ?? this.config.model;

    try {
      const completion = await this.client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content:
              request.systemPrompt ??
              this.buildSystemPrompt({ task: "ui-design" }),
          },
          { role: "user", content: request.prompt },
        ],
        temperature: request.temperature ?? this.config.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
        ...(request.responseFormat === "json" && {
          response_format: { type: "json_object" as const },
        }),
      });

      const choice = completion.choices[0];
      return {
        success: true,
        content: choice?.message.content ?? "",
        usage: {
          promptTokens: completion.usage?.prompt_tokens ?? 0,
          completionTokens: completion.usage?.completion_tokens ?? 0,
          totalTokens: completion.usage?.total_tokens ?? 0,
        },
        model: completion.model || model,
        finishReason: choice?.finish_reason ?? undefined,
      };
    } catch (error) {
      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model,
        error: normalizeProviderError(error, "openai"),
      };
    }
  }
}

export function createOpenAIAdapter(config: OpenAIConfig): OpenAIAdapter {
  return new OpenAIAdapter(config);
}

function normalizeProviderError(error: unknown, provider: string) {
  const cause = error instanceof Error ? error : new Error(String(error));
  const details =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; type?: unknown })
      : undefined;
  const code =
    typeof details?.code === "string" ? details.code : undefined;

  return {
    message: cause.message,
    type:
      (typeof details?.type === "string" ? details.type : undefined) ??
      `${provider}_error`,
    ...(code ? { code } : {}),
  };
}
