import test from "node:test";
import assert from "node:assert/strict";
import worker from "../public/index.js";

const env = { ASSETS: { fetch: async () => new Response("static asset") } };

test("health endpoint reports status without exposing secrets", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/health"), env);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.apiKeyConfigured, false);
  assert.equal(body.loginRequired, false);
});

test("teacher endpoint gives a useful 503 when API key is missing", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/teacher", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ task: "chat", message: "Hello" })
  }), env);
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /OPENAI_API_KEY/);
});

test("teacher endpoint rejects invalid JSON", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/teacher", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{"
  }), env);
  assert.equal(response.status, 400);
});

test("API preflight requests receive CORS headers", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/teacher", { method: "OPTIONS" }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
});

test("unknown API routes return JSON 404", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/missing"), env);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error, "API route not found.");
});
