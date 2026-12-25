// Loom selects models in the app. Leave its global and project defaults alone.
export const agent = {
  id: "loom",
  name: "Loom",
  dir: "~/.loom/agent",
  config: "~/.loom/agent/models.json",
  notice: "Reopen Loom to refresh the model list. Choose a model under Magpie.",
};

export function connect({ gateway, models }) {
  const catalog = Object.create(null);
  for (const model of models) {
    // Loom requires both limits even when the gateway doesn't know them.
    const contextWindow = model.context > 0 ? model.context : 128000;
    catalog[model.id] = {
      name: model.name || model.id,
      api: "openai-completions",
      contextWindow,
      maxTokens: Math.min(contextWindow, model.output > 0 ? model.output : 16384),
      input: model.images ? ["text", "image"] : ["text"],
      reasoning: Boolean(model.reasoning || (model.efforts && model.efforts.length)),
    };
  }
  return {
    "providers.magpie": {
      name: "Magpie",
      baseUrl: gateway.v1,
      apiKey: gateway.key,
      models: catalog,
    },
  };
}
