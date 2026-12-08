---
title: MCP 服务开得越多，上下文越贵：给 Harness 做一个开关页
date: 2026-11-18 09:20:00 +0800
categories: [DeepSeek Harness, 插件开发]
tags: [DSH, MCP, 上下文, 插件]
description: 每个 MCP 服务都往模型上下文里塞工具 schema。记录 dsh-mcp-switch 的设计：先看清占用再决定开关，以及探测缓存与安全边界。
---

MCP 服务是好事：模型能直接调用外部工具。但有个代价常被忽略——<b>每个工具的 schema 都进上下文</b>。

## 问题：看不见的成本

DSH 里 MCP 客户端一多，就会遇到一个尴尬的局面：

- 你不知道某个服务到底提供几个工具、占多少 token
- 想关掉它，得翻 profile 配置文件改 YAML
- 关掉之前不确定关了会不会丢掉正在用的功能

我做过一个粗略测算：一个中等规模的 MCP 服务（10 个左右工具）大约占用 **5K~6K tokens** 的上下文。
三个服务就是 15K+——相当于凭空少了一大截可用窗口，而且每轮都在重复发送。

问题的本质是：**开关决策缺少信息**。

## dsh-mcp-switch 做什么

[`dsh-mcp-switch`](https://github.com/AbelKeithsun/dsh-mcp-switch) 是一个 Harness 的「MCP 服务」开关页，
位置在 **设置 → MCP 服务**。核心是三件事：

**1. 先看清，再决定**

不用先开启就能预览每个服务提供哪些工具、参数名、说明。第一次打开页面时自动连接读一次 `tools/list`，
结果缓存在磁盘上，之后直接引用缓存。

**2. 一键开关，热生效**

点开关 → 调宿主已有的 `pluginManager` Remote → 写 profile 补丁 → Loader 的 reload 生命周期**立即**卸载或挂载，
同步移除或恢复工具。<b>不用重启 Harness</b>。

**3. 显示上下文占用**

每个服务旁边显示 `上下文占用 ≈ 5.7K tokens`（工具 schema + 服务说明），展开有明细和按工具的单价，
页面底部显示已启用服务合计。估算公式与 DSH 的 `dsh-token-meter` 用同一套启发式。

## 探测是怎么实现的

开关只决定 Agent 侧要不要挂载 MCP 客户端，**MCP 服务本身一直存在**。所以预览不依赖开关：
Host 半边可以用 profile 里已有的 server 配置自己连过去问一次。

两条只读路由：

```text
GET  /api/mcp-switch/servers   # 页面现状：Loader 行 + 实时工具 + 探测缓存
POST /api/mcp-switch/probe     # { entryId, force? }：连接该服务读 tools/list 并缓存
```

`POST` 用该行的已解析配置连接服务：`stdio` 就 spawn 子进程走换行分隔的 JSON-RPC，
`streamable-http` 就 POST JSON-RPC，完成 `initialize` → `notifications/initialized` → `tools/list` 后立即断开。

实现是零依赖的，只用 Node 内置模块。

### 一个真实踩过的坑

早期版本从 `entry.fiber.config` 取配置，导致**启用行**的 `Authorization` 头被字符串化成
`[object Object]`，服务器一律 401——而停用行反而正常。

根因：DSH 0.2.2 的 `entry.fiber.config` 是**原始**输入，里面的 `!!js` 节点还是 `{__jsExpr}` 对象；
只有 `fiber.effectiveConfig` 才是插值后的副本。

正确做法是取 `entry.options.config` 再自己求值。这个 bug 的教训很典型：
<b>配置对象有"原始态"和"求值态"两种，取错了不报错，只是值不对</b>。

### 缓存与失效

探测结果落盘在 `$DSH_HOME/cache/mcp-switch/probe.json`，内容只有工具元数据、时间戳、协议版本和
<b>配置指纹</b>——不含 command/args/env/headers/token。

指纹 = 解析后配置的 SHA-256。配置任何一项变化（含 token 轮换）→ 缓存失效 → 下次打开重新探测。

这个设计同时满足两件事：**重复打开不重复连接**（性能），**token 换了能立刻发现**（正确性）。

## 安全边界

两条路由都在 DSH 的 `/api` 鉴权前缀之前匹配，所以自带本机围栏：

- socket 必须是回环地址
- `Host` 必须是回环主机
- `Sec-Fetch-Site: cross-site` 与不匹配的 `Origin` 一律 403
- GET/POST 之外 405，请求体上限 4 KiB

探测<b>只是读</b>：不调用任何 MCP 工具、不改 profile、不把配置发给浏览器。
它执行的命令与"打开该服务"时 Loader 执行的命令相同——同样只信任本机操作者。

通过局域网 IP 打开 DSH 时预览显示"暂不可用"，开关本身不受影响。

## 设计心得

做这个插件我总结出一条：<b>治理类工具的第一性原理是"降低决策成本"，而不是"增加控制能力"</b>。

Harness 本来就能改 YAML 关服务。缺的不是能力，是**信息**——关之前不知道会丢什么、花多少。
把这两个数字摆到开关旁边，决策就从"猜"变成"选"。

这也是为什么我把 token 估算和工具预览放在同一个页面，而不是分成两个功能。
