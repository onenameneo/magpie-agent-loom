import assert from "node:assert/strict";
import { test } from "node:test";
import { agent, connect } from "./agent.js";

const gateway = { key: "magpie-loom", v1: "http://127.0.0.1:3425/v1" };
const model = (overrides) => ({
  id: "provider/model",
  name: "Model",
  context: 1000,
  output: 100,
  images: false,
  efforts: [],
  ...overrides,
});

test("maps model metadata and thinking levels", () => {
  const provider = connect({
    gateway,
    models: [
      model({ id: "kimi", images: true, efforts: ["low", "high", "max"], native_endpoints: ["/v1/chat/completions", "/v1/responses"] }),
      model({ id: "deepseek", efforts: ["none", "low", "high", "max"] }),
      model({ id: "codex", efforts: ["none", "medium"], native_endpoints: ["/v1/responses"] }),
      model({ id: "plain", efforts: ["none"], context: 0, output: 0 }),
      model({ id: "empty", efforts: undefined, native_endpoints: undefined }),
    ],
  })["providers.magpie"];

  assert.equal(provider.name, "Magpie");
  assert.equal(provider.baseUrl, gateway.v1);
  assert.equal(provider.apiKey, gateway.key);

  assert.deepEqual(provider.models.kimi, {
    name: "Model",
    api: "openai-completions",
    reasoning: true,
    thinkingLevelMap: { off: null, minimal: null, low: "low", medium: null, high: "high", xhigh: null, max: "max" },
    input: ["text", "image"],
    contextWindow: 1000,
    maxTokens: 100,
  });
  assert.equal(provider.models.deepseek.thinkingLevelMap.off, "none");
  assert.equal(provider.models.deepseek.thinkingLevelMap.max, "max");
  assert.equal(provider.models.deepseek.thinkingLevelMap.medium, null);
  assert.equal(provider.models.codex.api, "openai-responses");
  assert.equal(provider.models.codex.thinkingLevelMap.off, "none");
  assert.equal(provider.models.codex.thinkingLevelMap.low, null);
  assert.equal(provider.models.plain.reasoning, false);
  assert.equal("thinkingLevelMap" in provider.models.plain, false);
  assert.deepEqual(provider.models.plain.input, ["text"]);
  assert.equal(provider.models.plain.contextWindow, 32768);
  assert.equal(provider.models.plain.maxTokens, 4096);
  assert.equal(provider.models.empty.reasoning, false);
  assert.equal(provider.models.empty.api, "openai-completions");
});

test("sets the startup model without replacing other provider settings", () => {
  assert.equal(agent.config, "~/.loom/agent/models.json");
  assert.deepEqual(agent.merge, ["providers.magpie"]);
  assert.deepEqual(agent.startup, {
    config: "~/.loom/agent/settings.json",
    model: "defaults.model.modelId",
    keys: { "defaults.model.providerId": "magpie" },
  });
  const id = "provider/model.1";
  const changes = connect({ gateway, models: [model({ id, name: "", output: 0 })] });
  assert.deepEqual(Object.keys(changes), ["providers.magpie"]);
  const entry = changes["providers.magpie"].models[id];
  assert.equal(entry.name, id);
  assert.equal(entry.maxTokens, 1000);
});
