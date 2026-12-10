import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { app } from "../dist/app.js";

let server;
let baseUrl;

before(async () => {
  server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }
});

test("health and project API return expected responses", async () => {
  const healthResponse = await fetch(`${baseUrl}/health`);
  const health = await healthResponse.json();
  assert.equal(
    healthResponse.status,
    health.data.database.status === "connected" ? 200 : 503
  );
  assert.equal(
    health.data.status,
    health.data.database.status === "connected" ? "healthy" : "degraded"
  );
  assert.equal(
    health.success,
    health.data.database.status === "connected"
  );

  const unauthenticatedRegister = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "test@example.com",
      password: "a-secure-password",
      confirmPassword: "a-secure-password",
    }),
  });
  assert.equal(unauthenticatedRegister.status, 503);
  assert.match(
    (await unauthenticatedRegister.json()).message,
    /database is unavailable/
  );

  const malformedResponse = await fetch(`${baseUrl}/projects`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"name":',
  });
  assert.equal(malformedResponse.status, 400);
  assert.equal((await malformedResponse.json()).message, "Malformed JSON request");

  const invalidResponse = await fetch(`${baseUrl}/projects`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "" }),
  });
  assert.equal(invalidResponse.status, 400);
  assert.equal((await invalidResponse.json()).status, "fail");

  const createResponse = await fetch(`${baseUrl}/projects`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "API smoke test", description: "temporary" }),
  });
  assert.equal(createResponse.status, 201);
  const created = (await createResponse.json()).data;
  assert.equal(created.name, "API smoke test");

  const readResponse = await fetch(`${baseUrl}/projects/${created.id}`);
  assert.equal(readResponse.status, 200);
  assert.equal((await readResponse.json()).data.id, created.id);

  const deleteResponse = await fetch(`${baseUrl}/projects/${created.id}`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 200);
});
