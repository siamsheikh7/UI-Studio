import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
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
