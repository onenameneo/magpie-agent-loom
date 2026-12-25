const LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];

function thinkingLevelMap(efforts) {
  const supported = new Set(efforts);
  return Object.fromEntries(
    LEVELS.map((level) => [
      level,
      level === "off" ? (supported.has("none") ? "none" : null) : supported.has(level) ? level : null,
    ]),
  );
}

export const agent = {
  id: "loom",
  name: "Loom",
  description: "Personal agent thinking workbench",
  descriptions: { zh: "个人 agent 思考工作台" },
  notice: "Reopen Loom to refresh the models and start a new chat to use the selected default.",
  dir: "~/.loom",
  config: "~/.loom/agent/models.json",
  merge: ["providers.magpie"],
  startup: {
    config: "~/.loom/agent/settings.json",
    model: "defaults.model.modelId",
    keys: { "defaults.model.providerId": "magpie" },
  },
  ua: ["loom"],
};

export function connect({ gateway, models }) {
  const map = Object.create(null);
  for (const m of models) {
    const endpoints = m.native_endpoints ?? [];
    const efforts = m.efforts ?? [];
    const reasoning = efforts.length ? efforts.some((effort) => effort !== "none") : Boolean(m.reasoning);
    const contextWindow = m.context > 0 ? m.context : 32768;
    map[m.id] = {
      name: m.name || m.id,
      api: endpoints.includes("/v1/responses") && !endpoints.includes("/v1/chat/completions") ? "openai-responses" : "openai-completions",
      reasoning,
      ...(reasoning && efforts.length ? { thinkingLevelMap: thinkingLevelMap(efforts) } : {}),
      input: m.images ? ["text", "image"] : ["text"],
      // Loom rejects zero limits; keep unknown ones conservative instead of claiming a large window.
      contextWindow,
      maxTokens: Math.min(contextWindow, m.output > 0 ? m.output : 4096),
    };
  }
  return {
    "providers.magpie": {
      name: "Magpie",
      baseUrl: gateway.v1,
      apiKey: gateway.key,
      models: map,
    },
  };
}
