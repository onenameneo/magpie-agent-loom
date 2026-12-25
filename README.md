# Loom for Magpie

[下载 Loom 桌面版](https://github.com/onenameneo/Loom/releases/latest) · [Magpie](https://usemagpie.ai/) · [English](#english)

在 [Loom](https://github.com/onenameneo/Loom) 的对话和分支画布中使用 Magpie 网关提供的模型。这个第三方插件只配置连接，桌面应用需要单独安装。

## 安装和连接

1. 安装并打开一次 Loom。在 Magpie 中配置至少一个可用模型。
2. 在 Magpie 的「插件 → 发现 → 非官方插件 · GitHub」中找到 Loom 并安装。也可以在「添加插件」中输入 `github:onenameneo/magpie-agent-loom`，或用下面的命令。
3. 在 Magpie 的 Agent 页连接 Loom。重新打开 Loom，在模型选择器的 Magpie 分组中选择模型。

```sh
magpie plugin add github:onenameneo/magpie-agent-loom
magpie loom provider magpie
```

连接时 Magpie 会将网关地址、访问密钥和模型列表写入 `~/.loom/agent/models.json` 的 `providers.magpie`。已有同名配置会暂时被替换。不要分享这个文件。其他提供商和默认模型保持不变。卸载插件前请先在 Agent 页断开连接，或运行 `magpie loom disconnect` 恢复原配置。

## English

[Download Loom](https://github.com/onenameneo/Loom/releases/latest) and open it once. Configure at least one model in Magpie. Install this third-party plugin from Plugins → Discover → Unofficial on GitHub, or use the commands above. Connect Loom on the Agents page, reopen Loom and choose a model under Magpie.

Magpie writes the gateway URL, key and model catalog to `providers.magpie` in `~/.loom/agent/models.json`. Keep this file private. An existing entry with the same ID is temporarily replaced. Other providers and model defaults stay unchanged. Disconnect before uninstalling to restore the previous entry.

```sh
magpie loom disconnect
```

The plugin uses the [Magpie Agent plugin API](https://usemagpie.ai/docs/plugins#agents) and OpenAI-compatible Chat Completions. Missing context and output limits default to 128,000 and 16,384 tokens respectively, with output capped at the context limit. Run the tests with `node --test agent.test.js`.
