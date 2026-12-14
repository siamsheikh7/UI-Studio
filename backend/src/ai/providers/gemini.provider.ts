
import { GoogleGenAI } from "@google/genai";
import {
  AIProviderAdapter,
  type AIRequest,
  type AIResponse,
  type ProviderConfig,
} from "./provider.interface.js";

export type GeminiConfig = Omit<
  ProviderConfig,
  "provider" | "model"
> & {
  model?: string;
};

function extractGeminiError(error: unknown): {
  message: string;
  type: string;
  status?: number;
  code?: string;
} {
  if (!(error instanceof Error)) {
    return {
      message: String(error),
      type: "gemini_error",
    };
  }

  const apiError = error as Error & {
    status?: unknown;
    code?: unknown;
  };

  return {
    message: error.message,
    type: error.name || "gemini_error",
    ...(typeof apiError.status === "number"
      ? { status: apiError.status }
      : {}),
    ...(typeof apiError.code === "string"
      ? { code: apiError.code }
      : {}),
  };
}

export class GeminiAdapter extends AIProviderAdapter {
  private readonly client: GoogleGenAI;

  constructor(config: GeminiConfig) {
    super({
      provider: "gemini",
      apiKey: config.apiKey,
      model: config.model ?? "gemini-3.5-flash-lite",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout,
    });

    this.client = new GoogleGenAI({
      apiKey: config.apiKey,
      httpOptions: {
        timeout: this.timeout,
      },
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
            this.buildSystemPrompt({
              task: "ui-design",
            }),

          temperature:
            request.temperature ??
            this.config.temperature ??
            0.7,

          maxOutputTokens:
            request.maxTokens ??
            this.config.maxTokens ??
            4000,

          ...(request.responseFormat === "json"
            ? {
                responseMimeType: "application/json",
              }
            : {}),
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
        finishReason:
          response.candidates?.[0]?.finishReason ?? undefined,
      };
    } catch (error) {
      const details = extractGeminiError(error);

      return {
        success: false,
        content: "",
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
        },
        model,
        error: {
          message: details.message,
          type: details.type,
          ...(details.status !== undefined
            ? { status: details.status }
            : {}),
          ...(details.code
            ? { code: details.code }
            : {}),
        },
      };
    }
  }
}

export function createGeminiAdapter(
  config: GeminiConfig
): GeminiAdapter {
  return new GeminiAdapter(config);
}

export type {
  AIRequest,
  AIResponse,
} from "./provider.interface.js";
