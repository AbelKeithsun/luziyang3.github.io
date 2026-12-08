---
title: 双工作台：读 DSH-better-sidebar 的底部面板设计
date: 2026-11-22 20:00:00 +0800
categories: [DeepSeek Harness, 插件开发]
tags: [DSH, 工作台, TypeScript, 插件]
description: 笔记：DSH-better-sidebar 为什么做第二个工作台、ctx.betterSidebar 服务怎么开放给三方插件，以及启动体积的取舍。
upstream: omdsh-dev/DSH-better-sidebar
---

<div class="callout">
  <p class="callout-title">归属说明</p>
  <p>
    <a href="https://github.com/omdsh-dev/DSH-better-sidebar">DSH-better-sidebar</a> 是
    <a href="https://github.com/omdsh-dev">omdsh-dev</a> 的项目，我
    <a href="https://github.com/AbelKeithsun/DSH-better-sidebar">fork</a> 了一份使用。
    下面是我读它实现时的笔记，<b>设计功劳属于上游作者</b>。
  </p>
</div>

Harness 的原生右侧栏解决了一部分问题：文件、预览、Git。但用久了会发现它<b>不够装</b>——
文件树和终端抢同一个位置，看代码时想看子代理拓扑，得切过去再切回来。

[`DSH-better-sidebar`](https://github.com/omdsh-dev/DSH-better-sidebar) 的思路是：
<b>不替换原生侧栏，而是加一个自绘的底部面板</b>，两者共存，按需分屏。

```
┌──────────────────────────────────────────┐
│              对话 / 主工作区              │
├───────────────────────────┬──────────────┤
│  底部面板（自绘）          │ 原生右侧栏   │
│  终端 · Git · 编辑器      │ 文件树 · 预览 │
└───────────────────────────┴──────────────┘
```

## 为什么是"共存"而不是"替换"

替换原生侧栏意味着要跟进宿主的每一次更新——面板结构变了、事件变了、权限模型变了，
插件就会碎。而且用户可能就是喜欢原生的某些行为。

共存的代价是布局复杂度上升（两个面板怎么分配空间），收益是：
<b>宿主升级时插件的破损面小得多</b>，用户的选择权也在。

## 内置的六块能力

| 面板 | 内容 |
|---|---|
| 文件管理 | 懒加载树、git 状态着色、目录实时监听、全局搜索、拖拽上传、批量操作 |
| Git | 源码管理（Merge/Staged/Changes 分组）+ 只读提交图（分叉、合并边、标签徽章） |
| 编辑器 | CodeMirror 可编辑（原生预览是只读的）、Markdown + Mermaid + 浮动大纲、沙箱 HTML 预览 |
| Tasks | 实时子代理拓扑（workflow 图 / 树两种模式）+ 后台任务列表（退出码、实时输出、强杀） |
| Side Chat | Codex 式侧线对话：继承父上下文、独立运行、可提升为顶层会话 |
| 终端 | 多标签终端，布局按会话持久化 |

几个值得展开的点：

**只读提交图**。分支选择器只过滤历史，<b>绝不 checkout 或 fetch</b>——
一个"看图"的操作不该有副作用。历史按页加载（每页 200 commit），超过上限显式报错而不是静默截断。

**Side Chat 的队列可见**。侧线对话继承父上下文后独立运行，
排队中的消息**可见且可撤销**。黑盒队列是这类功能最常见的体验问题：
你不知道它在等什么，也不知道能不能取消。

## 开放服务：ctx.betterSidebar

这是我觉得最有意思的部分。面板不是插件私有的——`ctx.betterSidebar` 服务向<b>所有第三方插件</b>开放，
别的插件可以注册自己的侧边栏页面。

```text
DSH-better-sidebar 提供底座
  └─ 其他插件注册新页面（不必自己实现面板框架）
```

这和 DSH 本身"Everything is a Plugin"的哲学是一致的：
与其每个插件都自己造一个侧栏容器，不如让一个插件把容器做好，其他人往里填内容。

## 体积取舍：325KB 起步，重块按需

启动时核心约 325KB，重的 chunk 按需加载。

对 GUI 插件来说这个数字是要盯的——插件是加到用户每天打开的界面上的，
每多 100KB 都是每次打开的负担。上游的做法是：把"打开面板才用得到"的部分
（编辑器、Mermaid 渲染、提交图）全部切成独立 chunk，首屏只加载面板框架。

## 一个版本适配的教训

这个插件在 DSH 0.2.2 升级时踩过一个典型的投影形状变更：

0.2.2 把 Session 投影 `agentTeam` 的 wire 形状从 `{enabled, tasks, members}`
改成了 `{enabled, tasks, failure?}`——**members 名册没了**（改由 Lead 的 subagentCatalog 提供）。

任何按旧形状读 `team.members.map` 的代码都会抛
`Cannot read properties of undefined (reading 'map')`，插件渲染直接崩。

教训是：<b>读宿主投影的客户端必须对"字段被移除"做防御</b>，而不是只对"字段为空"做防御。
`members` 不是变成 null，是整个键不存在——`team.members && team.members.map` 也照样要写，
但更稳的写法是先判断投影的版本或用可选链 + 兜底：

```js
const members = team?.members ?? derivedFromSubagentCatalog;
```

排查这类崩溃的优先级也很明确：<b>先查宿主版本改没改过投影形状</b>，再查自己的逻辑。

## 小结

读完这个插件，我记下三条：

1. <b>共存优于替换</b>——宿主在演进，插件的破损面要可控
2. <b>有副作用的操作不该出现在"看"的路径里</b>——看图不 checkout
3. <b>容器型能力要开放</b>——面板做好了给别人用，比每个插件各造一个强

上游仓库是 [omdsh-dev/DSH-better-sidebar](https://github.com/omdsh-dev/DSH-better-sidebar)，
我的 fork 在 [AbelKeithsun/DSH-better-sidebar](https://github.com/AbelKeithsun/DSH-better-sidebar)，
需要 DSH 0.2.2-rc.2+。
