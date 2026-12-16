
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

export function extractGeminiError(error: unknown): {
  message: string;
  type: string;
  status?: number;
  code?: string;
  retryAfterMs?: number;
} {
  const outer = asRecord(error);
  const parsedMessage = parseErrorMessage(
    error instanceof Error ? error.message : undefined
  );
  const nested =
    asRecord(outer?.error) ??
    asRecord(parsedMessage?.error);
  const response = asRecord(outer?.response);
  const responseBody = asRecord(response?.data);
  const candidates = [
    outer,
    nested,
    parsedMessage,
    response,
    responseBody,
  ].filter(
    (candidate): candidate is Record<string, unknown> =>
      candidate !== undefined
  );
  const status = candidates
    .map(
      (candidate) =>
        readHttpStatus(candidate.status) ??
        readHttpStatus(candidate.statusCode) ??
        readHttpStatus(candidate.httpStatus) ??
        readHttpStatus(candidate.code)
    )
    .find((candidate) => candidate !== undefined);
  const rawCode = candidates
    .map((candidate) => candidate.code ?? candidate.reason)
    .find((candidate) => candidate !== undefined);
  const symbolicStatus = candidates
    .map((candidate) => candidate.status)
    .find((candidate) => typeof candidate === "string");
  const code = stringValue(symbolicStatus) ?? stringValue(rawCode);
  const message =
    (typeof nested?.message === "string" ? nested.message : undefined) ??
    (error instanceof Error ? error.message : undefined) ??
    candidates
      .map((candidate) => candidate.message)
      .find((candidate): candidate is string => typeof candidate === "string") ??
    String(error);
  const retryAfterMs =
    readRetryAfter(response?.headers ?? outer?.headers ?? nested?.headers) ??
    readRetryAfterMs(nested?.retryAfterMs) ??
    readRetryAfter(nested?.retryAfter);

  return {
    message: redactCredentials(message),
    type:
      (typeof outer?.name === "string" && outer.name) ||
      (error instanceof Error && error.name) ||
      "gemini_error",
    ...(status !== undefined ? { status } : {}),
    ...(code ? { code } : {}),
    ...(retryAfterMs !== undefined ? { retryAfterMs } : {}),
  };
}

function parseErrorMessage(message: string | undefined): Record<string, unknown> | undefined {
  if (!message) {
    return undefined;
  }
  try {
    return asRecord(JSON.parse(message));
  } catch {
    return undefined;
  }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function stringValue(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "number" ? String(value) : undefined;
}

function readHttpStatus(value: unknown): number | undefined {
  const status =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d{3}$/.test(value)
        ? Number(value)
        : undefined;
  return status !== undefined && status >= 100 && status <= 599
    ? status
    : undefined;
}

function readRetryAfter(headers: unknown): number | undefined {
  const headerRecord = asRecord(headers);
  let value: unknown;

  if (
    typeof headers === "object" &&
    headers !== null &&
    "get" in headers &&
    typeof headers.get === "function"
  ) {
    value = headers.get("retry-after");
  } else if (headerRecord) {
    const entry = Object.entries(headerRecord).find(
      ([name]) => name.toLowerCase() === "retry-after"
    );
    value = entry?.[1];
  }

  if (Array.isArray(value)) {
    value = value[0];
  }
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined;
  }

  const seconds = Number(value);
  if (Number.isFinite(seconds)) {
    return Math.max(0, Math.round(seconds * 1000));
  }

  const date = Date.parse(String(value));
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

function readRetryAfterMs(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : undefined;
}

const fetchWithRetryAfter: typeof fetch = async (input, init) => {
  const response = await fetch(input, init);
  const retryAfterMs = readRetryAfter(response.headers);
  if (response.ok || retryAfterMs === undefined) {
    return response;
  }

  const bodyText = await response.clone().text();
  let payload: unknown;
  try {
    payload = JSON.parse(bodyText);
  } catch {
    return response;
  }
  const payloadRecord = asRecord(payload);
  const errorRecord = asRecord(payloadRecord?.error);
  if (!payloadRecord || !errorRecord) {
    return response;
  }

  const headers = new Headers();
  headers.set(
    "content-type",
    response.headers.get("content-type") ?? "application/json"
  );
  return new Response(
    JSON.stringify({
      ...payloadRecord,
      error: { ...errorRecord, retryAfterMs },
    }),
    {
      status: response.status,
      statusText: response.statusText,
      headers,
    }
  );
};

function redactCredentials(message: string): string {
  return message
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "[REDACTED]")
    .replace(/(api[_-]?key\s*[:=]\s*["']?)[^\s"'&,]+/gi, "$1[REDACTED]")
    .replace(/\bBearer\s+[^\s"'&,]+/gi, "Bearer [REDACTED]");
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
        fetch: fetchWithRetryAfter,
      },
    });
  }

  async sendRequest(request: AIRequest): Promise<AIResponse> {
    const model = request.model ?? this.config.model;
    const client =
      request.timeoutMs === undefined
        ? this.client
        : new GoogleGenAI({
            apiKey: this.config.apiKey,
            httpOptions: {
              timeout: request.timeoutMs,
              fetch: fetchWithRetryAfter,
            },
          });

    try {
      const response = await client.models.generateContent({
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
          ...(details.retryAfterMs !== undefined
            ? { retryAfterMs: details.retryAfterMs }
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
