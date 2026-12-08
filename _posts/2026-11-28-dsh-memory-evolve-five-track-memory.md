---
title: 读一套跨会话记忆系统的设计：dsh-memory-evolve 五轨记忆笔记
date: 2026-11-28 14:00:00 +0800
categories: [DeepSeek Harness, 插件开发]
tags: [DSH, 记忆系统, TypeScript, 插件]
description: AI 的对话是"一次性"的——换会话就忘了你是谁。笔记：dsh-memory-evolve 五轨记忆的分层逻辑、写入确认机制与 git 分支感知。
upstream: csyangwen/dsh-memory-evolve
---

<div class="callout">
  <p class="callout-title">归属说明</p>
  <p>
    <a href="https://github.com/csyangwen/dsh-memory-evolve">dsh-memory-evolve</a>
    是 <a href="https://github.com/csyangwen">csyangwen</a> 的项目，我
    <a href="https://github.com/AbelKeithsun/dsh-memory-evolve">fork</a> 了一份来用和读源码。
    下面是我读它设计时的笔记与体会，<b>设计功劳属于上游作者</b>；文中的"我"指的是作为使用者和读者的我。
  </p>
</div>

AI 助手有个结构性缺陷：<b>它的记忆是一次性的</b>。

今天跟你聊了两小时的部署方案，明天开新会话，它不知道你是谁、不知道项目在哪个目录、
不知道昨天那个端口冲突怎么解的。你得重新讲一遍。

[`dsh-memory-evolve`](https://github.com/csyangwen/dsh-memory-evolve) 就是为了解决这件事——
给 DeepSeek Harness 插上一套跨会话的长期记忆。这篇是设计笔记，不讲用法（README 里有）。

## 为什么是五轨，而不是一个"记忆文件"

最朴素的做法是把所有东西塞进一个 Markdown 文件。做下去会立刻遇到三个问题：

1. <b>注入成本</b>——上下文窗口有限，把三个月的日志全塞进去，工具定义都放不下
2. <b>权限边界</b>——"用户的偏好"和"项目的部署端口"不该有同样的可见范围
3. <b>写入冲突</b>——多会话并发写同一个文件，追加和覆盖会互相踩

五轨是按<b>可见范围</b>和<b>生命周期</b>切的：

| 轨道 | 内容 | 生命周期 | 注入方式 |
|---|---|---|---|
| user | 用户档案：偏好、习惯、沟通风格 | 长期 | 每回合注入 |
| memory | 全局事实：环境、工具、跨项目惯例 | 长期 | 按需读取 |
| key | 项目关键记忆：约定、决策、架构、踩坑 | 长期 | **自动注入** |
| project | 项目日志：本回合做了什么 | 追加 | 按需读取 |
| daily | 每日日志：今天做了什么 | 追加 | 按需读取 |

关键区分在 **key vs project**：key 是"值得每回合都看到的结论"，project 是"编年史"。
日志只追加、不注入，需要时才翻。这样既不丢历史，也不吃上下文。

## 写入要确认：AI 不能擅自往记忆里写东西

这是我作为使用者<b>最认可</b>的一处设计。

记忆是<b>长期生效</b>的——写错一条，之后每个会话都会被它污染。所以 `dsh-memory-evolve` 的规则是：

> AI 提交记忆写入 → 进入待确认队列 → **你确认后**才生效

```text
你：记一下，这个项目的部署端口是 8080
AI：[提交到待确认队列]
你：[在记忆 Tab 里点确认]
→ 之后所有该项目的会话都能看到这条
```

这条规则的价值在于：**AI 会记错**。它可能把一次性的临时状态当成事实写进去，
或者把 A 项目的结论写到 B 项目。确认环节是唯一的人类闸门。

另一个配套机制是**归档而非删除**。记忆条目可以 archive 到独立的归档文件，主轨里移除，
但随时可以移回来。写坏了不至于丢。

## git 分支感知：避免跨项目串味

一条容易被忽略的问题：项目日志和关键记忆如果只按"目录"隔离，
一旦你用 git worktree 在两个分支上并行工作，两边的会话会往同一个项目轨道里写，
结论互相矛盾。

`dsh-memory-evolve` 的 key 轨支持 <b>branch 标记</b>：

```yaml
# 这条记忆只在 main 和 dev 分支可见
branches: main,dev
```

分支不匹配的会话看不到这条。这解决了一个真实场景：
main 上定的架构决策，不该自动出现在 feature 分支的会话里——那边可能正在推翻它。

## 回合内自我审查

记忆写多了会膨胀、会重复、会自相矛盾。插件提供了一个可选的**回合内审查**：

```yaml
- id: dsh-memory-evolve
  config:
    reviewEnabled: true
    reviewInterval: 10   # 每 10 个用户回合审查一次
```

审查做的事：找重复条目、找冲突、找该合并的相似项。默认关闭——因为它会消耗额外的模型调用。

## 一个设计原则：卸载即净

插件的所有效果随卸载自动清理。这也是我选插件时的硬标准：

- 不改 DSH 核心代码（零核心修改）
- 不引运行时依赖（纯插件实现）
- 卸载后不留残留

原因很实际：**记忆系统是最容易把环境搞坏的插件类型**。它写文件、注入上下文、注册工具，
一旦有问题，你希望"删掉它"这个动作是干净的。

## 写在最后

让 AI 记住东西的动机很朴素——发现自己每周都在重复同一批自我介绍：

- 项目在哪个目录
- 用什么数据库、什么端口
- 上次那个坑是怎么解的
- 我偏好什么样的输出格式

这些信息 AI 完全可以记住，只是默认不记。`dsh-memory-evolve` 做的就是把"记住"这件事
从偶然变成默认——同时把"记住什么"的决定权留在人这边。

上游仓库是 [csyangwen/dsh-memory-evolve](https://github.com/csyangwen/dsh-memory-evolve)，
我的 fork 在 [AbelKeithsun/dsh-memory-evolve](https://github.com/AbelKeithsun/dsh-memory-evolve)。
喜欢的话请给<b>上游</b>点 star、提 issue。
