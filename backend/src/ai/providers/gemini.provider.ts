import type { AIProviderAdapter, AIRequest, AIResponse, StructuredAIResponse } from "./provider.interface";
import type { z } from "zod";

// Google Gemini adapter implementation
export class GeminiAdapter extends AIProviderAdapter {
  private readonly baseUrl = "https://generativelanguage.googleapis.com/v1beta";

  constructor(config: ProviderConfig) {
    super({
      provider: "gemini",
      apiKey: config.apiKey,
      model: config.model || "gemini-1.5-flash",
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeout: config.timeout || 30000,
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    try {
      const url = `${this.baseUrl}/models/${request.model || this.config.model || "gemini-1.5-flash"}:generateContent?key=${this.config.apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{ text: `${request.systemPrompt || this.buildSystemPrompt({ task: "ui-design" })}\n\n${request.prompt}` }],
          }],
          generationConfig: {
            temperature: request.temperature ?? this.config.temperature ?? 0.7,
            maxOutputTokens: request.maxTokens ?? this.config.maxTokens ?? 4000,
            topP: 1,
            topK: 1,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Gemini API request failed");
      }

      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

      return {
        success: true,
        content,
        usage: {
          promptTokens: data.usageMetadata?.promptTokenCount || 0,
          completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
          totalTokens: data.usageMetadata?.totalTokenCount || 0,
        },
        model: data.model || request.model || this.config.model || "gemini-1.5-flash",
      };
    } catch (error: any) {
      console.error("Gemini API error:", error.message);
      return {
        success: false,
        content: "",
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        model: request.model || this.config.model || "gemini-1.5-flash",
        error: {
          message: error.message,
          type: "gemini_error",
        },
      };
    }
  }

  async parseStructuredResponse<T>(
    response: AIResponse,
    schema: z.ZodSchema<T>
  ): Promise<StructuredAIResponse<T>> {
    if (!response.success) {
      throw new Error(response.error?.message || "Gemini request failed");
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
        `Failed to parse Gemini response with Zod schema: ${error.message}`
      );
    }
  }
}

// Export singleton factory
export function createGeminiAdapter(config: ProviderConfig): GeminiAdapter {
  return new GeminiAdapter(config);
}

export { GeminiAdapter };
