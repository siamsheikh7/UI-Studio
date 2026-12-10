import { GoogleGenAI } from "@google/genai";
import { AIProviderAdapter, type AIRequest, type AIResponse, type ProviderConfig } from "./provider.interface.js";

export type GeminiConfig = Omit<ProviderConfig, "provider" | "model"> & {
  model?: string;
};

export class GeminiAdapter extends AIProviderAdapter {
  private readonly client: GoogleGenAI;

  constructor(config: GeminiConfig) {
    super({
      provider: "gemini",
      apiKey: config.apiKey,
      model: config.model ?? "gemini-2.5-flash",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout,
    });

    this.client = new GoogleGenAI({
      apiKey: config.apiKey,
      httpOptions: { timeout: this.timeout },
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    const model = request.model ?? this.config.model;

    try {
      const response = await this.client.models.generateContent({
        model,
        contents: request.prompt,
        config: {
          systemInstruction:
            request.systemPrompt ??
            this.buildSystemPrompt({ task: "ui-design" }),
          temperature: request.temperature ?? this.config.temperature ?? 0.7,
          maxOutputTokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
          ...(request.responseFormat === "json" && {
            responseMimeType: "application/json",
          }),
        },
      });

      const usage = response.usageMetadata;
      return {
        success: true,
        content: response.text ?? "",
        usage: {
          promptTokens: usage?.promptTokenCount ?? 0,
          completionTokens: usage?.candidatesTokenCount ?? 0,
          totalTokens: usage?.totalTokenCount ?? 0,
        },
        model,
        finishReason: response.candidates?.[0]?.finishReason ?? undefined,
      };
    } catch (error) {
      const cause = error instanceof Error ? error : new Error(String(error));
      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model,
        error: {
          message: cause.message,
          type: "gemini_error",
        },
      };
    }
  }
}

export function createGeminiAdapter(config: GeminiConfig): GeminiAdapter {
  return new GeminiAdapter(config);
}

export type { AIRequest, AIResponse } from "./provider.interface.js";
