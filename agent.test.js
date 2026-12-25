import assert from "node:assert/strict";
import test from "node:test";
import { agent, connect } from "./agent.js";

const gateway = { v1: "http://127.0.0.1:3425/v1", key: "test-key" };

test("only updates the Magpie provider and leaves model choice to Loom", () => {
  assert.equal(agent.config, "~/.loom/agent/models.json");
  assert.equal(agent.model, undefined);
  const changes = connect({ gateway, models: [] });
  assert.deepEqual(Object.keys(changes), ["providers.magpie"]);
  const provider = changes["providers.magpie"];
  assert.equal(provider.apiKey, gateway.key);
  assert.equal(provider.baseUrl, gateway.v1);
  assert.equal(Object.keys(provider.models).length, 0);
});

test("preserves dotted IDs, capabilities and bounds for Loom's registry", () => {
  const models = [
    { id: "example/model.1", context: 8192, images: true, efforts: ["high"] },
    { id: "example/other", context: 0, output: 0, efforts: [] },
    { id: "example/small", context: 4096, output: 512 },
  ];
  const catalog = connect({ gateway, models })["providers.magpie"].models;
  assert.deepEqual(catalog["example/model.1"], {
    name: "example/model.1", api: "openai-completions",
    input: ["text", "image"], reasoning: true, contextWindow: 8192, maxTokens: 8192,
  });
  assert.equal(catalog["example/other"].contextWindow, 128000);
  assert.equal(catalog["example/other"].maxTokens, 16384);
  assert.equal(catalog["example/other"].reasoning, false);
  assert.equal(catalog["example/small"].maxTokens, 512);
});
