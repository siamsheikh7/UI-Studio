import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import {
  createGeminiAdapter,
  extractGeminiError,
} from "../dist/ai/providers/gemini.provider.js";
import { AIProviderAdapter } from "../dist/ai/providers/provider.interface.js";

class TestAdapter extends AIProviderAdapter {
  async sendRequest() {
    throw new Error("Not implemented in test adapter");
  }
}

test("structured responses retain string content and expose parsed data", async () => {
  const adapter = new TestAdapter({
    provider: "openai",
    apiKey: "test-key",
    model: "test-model",
  });
  const response = {
    success: true,
    content: '{"title":"Studio"}',
    usage: { promptTokens: 3, completionTokens: 2, totalTokens: 5 },
    model: "test-model",
  };

  const structured = await adapter.parseStructuredResponse(
    response,
    z.object({ title: z.string() })
  );

  assert.equal(structured.content, response.content);
  assert.deepEqual(structured.parsed, { title: "Studio" });
  assert.equal(structured.usage.totalTokens, 5);
});

test("structured parsing rejects invalid JSON and provider failures", async () => {
  const adapter = new TestAdapter({
    provider: "openai",
    apiKey: "test-key",
    model: "test-model",
  });
  const schema = z.object({ title: z.string() });
  const response = {
    success: true,
    content: "not JSON",
    usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    model: "test-model",
  };

  await assert.rejects(
    adapter.parseStructuredResponse(response, schema),
    /not valid JSON/
  );
  await assert.rejects(
    adapter.parseStructuredResponse(
      { ...response, success: false, error: { message: "provider unavailable", type: "network" } },
      schema
    ),
    /provider unavailable/
  );
});

test("Gemini errors preserve HTTP status, provider code, and Retry-After", () => {
  const details = extractGeminiError(
    new Error(
      JSON.stringify({
        error: {
          code: 503,
          status: "UNAVAILABLE",
          message: "Model capacity is temporarily unavailable",
          retryAfterMs: 3000,
        },
      })
    )
  );

  assert.equal(details.status, 503);
  assert.equal(details.code, "UNAVAILABLE");
  assert.equal(details.retryAfterMs, 3000);
  assert.match(details.message, /temporarily unavailable/);
});

test("Gemini adapter normalizes a successful mocked response", async () => {
  const adapter = createGeminiAdapter({
    apiKey: "test-only-mock-key",
    model: "gemini-3.5-flash-lite",
  });
  adapter.client.models.generateContent = async () => ({
    text: '{"name":"Studio"}',
    usageMetadata: {
      promptTokenCount: 7,
      candidatesTokenCount: 11,
      totalTokenCount: 18,
    },
    candidates: [{ finishReason: "STOP" }],
  });

  const response = await adapter.sendRequest({
    provider: "gemini",
    prompt: "Generate a test design",
    responseFormat: "json",
  });

  assert.equal(response.success, true);
  assert.equal(response.content, '{"name":"Studio"}');
  assert.equal(response.model, "gemini-3.5-flash-lite");
  assert.deepEqual(response.usage, {
    promptTokens: 7,
    completionTokens: 11,
    totalTokens: 18,
  });
});

test("Gemini adapter carries the HTTP Retry-After header into provider errors", async () => {
  const adapter = createGeminiAdapter({
    apiKey: "test-only-mock-key",
    model: "gemini-3.5-flash-lite",
  });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: 503,
          status: "UNAVAILABLE",
          message: "Model capacity is temporarily unavailable",
        },
      }),
      {
        status: 503,
        headers: {
          "content-type": "application/json",
          "retry-after": "2",
        },
      }
    );

  try {
    const response = await adapter.sendRequest({
      provider: "gemini",
      prompt: "Generate a test design",
    });
    assert.equal(response.success, false);
    assert.equal(response.error.status, 503);
    assert.equal(response.error.code, "UNAVAILABLE");
    assert.equal(response.error.retryAfterMs, 2000);
    assert.match(response.error.message, /Model capacity/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
