import { env } from "../../config/env.js";
import {
  type AIProvider,
  type AIProviderAdapter,
} from "./provider.interface.js";
import { createOpenAIAdapter } from "./openai.provider.js";
import { createGeminiAdapter } from "./gemini.provider.js";
import { createAnthropicAdapter } from "./anthropic.provider.js";

export interface AIProviderMetadata {
  provider: AIProvider;
  model: string;
}

export class AIProviderConfigurationError extends Error {
  readonly code = "provider_not_configured";

  constructor(provider: AIProvider) {
    super(`API key for ${provider} is not configured`);
    this.name = "AIProviderConfigurationError";
  }
}

export function getConfiguredAIProvider(): AIProviderMetadata {
  const provider = env.AI_PROVIDER;
  return { provider, model: getModel(provider) };
}

export function createAIProviderAdapter(
  provider: AIProvider = env.AI_PROVIDER
): AIProviderAdapter {
  const apiKey = getAPIKey(provider)?.trim();
  if (!apiKey) {
    throw new AIProviderConfigurationError(provider);
  }

  const common = {
    apiKey,
    model: getModel(provider),
    temperature: 0.4,
    maxTokens: 6000,
    timeout: env.AI_REQUEST_TIMEOUT_MS,
  };

  switch (provider) {
    case "openai":
      return createOpenAIAdapter(common);
    case "gemini":
      return createGeminiAdapter(common);
    case "anthropic":
      return createAnthropicAdapter(common);
  }
}

function getAPIKey(provider: AIProvider): string | undefined {
  switch (provider) {
    case "openai":
      return env.OPENAI_API_KEY;
    case "gemini":
      return env.GEMINI_API_KEY;
    case "anthropic":
      return env.ANTHROPIC_API_KEY;
  }
}

function getModel(provider: AIProvider): string {
  switch (provider) {
    case "openai":
      return env.OPENAI_MODEL ?? "gpt-4o-mini";
    case "gemini":
      return env.GEMINI_MODEL ?? "gemini-2.5-flash";
    case "anthropic":
      return env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";
  }
}
