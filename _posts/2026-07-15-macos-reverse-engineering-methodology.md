---
title: 拆 macOS 原生 App 的方法学：先 otool 后 Ghidra，别一上来就反编译
date: 2026-07-15 09:30:00 +0800
categories: [逆向工程]
tags: [macOS, Ghidra, otool, 逆向, REA]
description: 逆向 macOS 原生应用的顺序比工具重要：otool 拿类与选择器定范围，Ghidra 只做具体函数。附 universal Mach-O、Ghidra 自编译等实战坑。
---

逆向一个 macOS 原生 App，最容易犯的错是<b>一上来就扔进反编译器</b>。

几 MB 的二进制，反编译出来几千个函数，没有目标地读，两小时后你还在主函数附近打转。
正确的顺序是先<b>缩小范围</b>，再<b>定点拆解</b>。

## 第一步：otool 拿结构，不读实现

macOS 的原生 App（Objective-C / Swift）有非常规整的元数据。
`otool` 能在几秒内给你：

```bash
# 类与方法列表 —— 逆向的"目录"
otool -ov MyApp.app/Contents/MacOS/MyApp | grep -A2 "class name"

# 依赖的框架 —— 判断功能边界
otool -L MyApp.app/Contents/MacOS/MyApp

# 段与节 —— 判断是否混淆、是否有额外段
otool -l MyApp.app/Contents/MacOS/MyApp
```

类名和选择器（selector）是<b>最有信息量的入口</b>。Objective-C 不会隐藏方法名——
`fetchNotebooks:`、`syncWithCloud:`、`exportToPDF:` 这些名字直接告诉你这个 App 在做什么、
模块怎么划分。拿到类名清单，就等于拿到了逆向的目录。

> 一个格式坑：`otool -ov` 的输出里，方法列表的缩进格式随版本略有差异，
> 用固定空格数切分的脚本容易漏行。解析时用"选择器名 + 结尾冒号"的模式匹配更稳。

**这一步的目标是提问，不是解答**：哪些类和我要找的功能相关？
数据模型长什么样？入口在哪个选择器？——然后才带着问题进第二步。

## 第二步：Ghidra 只做具体函数

Ghidra 的价值是把机器码变回可读的伪 C，但它的成本是**慢且量大**。
所以用法是：拿着第一步的问题，去反编译<b>具体的函数</b>，而不是全量反编译后通读。

配合 [REA（Reverse Engineer Anything）](https://github.com/AbelKeithsun/rea) 这类 agent 工具时，
这个流程更明显：让 agent 带着"这个 App 的数据模型怎么存的"这类问题去切片，
比让它"分析这个二进制"有效得多。

## 三个实战坑

**1. Ghidra 官方归档没有 macOS 反编译器，需要自编译**

Ghidra 的 release 包不含 macOS 平台的 decompiler 组件。
在 Mac 上要么从源码自编译，要么找社区构建。这是个纯粹的环境问题，
但会卡住第一步尝试——装完发现反编译按钮是灰的。

**2. 拒绝 universal Mach-O，要先 `lipo -thin`**

Apple Silicon 上的 App 常是 universal binary（arm64 + x86_64 双架构）。
Ghidra 对 universal Mach-O 的处理不稳定，常见症状是导入失败或只识别一个架构。

```bash
# 拆出单架构
lipo -thin arm64 MyApp.app/Contents/MacOS/MyApp -output MyApp-arm64
```

先 `lipo -info` 看清楚有几个架构，再决定拆哪个。

**3. 快照 / MCP 首次查询会超时**

用 agent 工具做逆向时，首次建立快照或连接 MCP 服务往往要几十秒——
默认超时内拿不到结果，容易被误判为"工具坏了"。
<b>首查给足超时</b>，之后的增量查询才是正常速度。

## 数据模型：从类名反推

举个实际场景：分析一个笔记类 App 的数据结构。

用 `otool` 拿到类清单后，能看到类似 `MNNote`、`MNNotebook`、`MNTag` 的类，
以及 `noteId`、`parentNotebookId`、`updatedAt` 这类属性。
<b>数据模型基本就浮出水面了</b>——不需要读一行实现代码。

剩下要验证的只有两件事：

1. 存储介质是 SQLite 还是自定义文件格式（看依赖的框架）
2. 关系是外键还是引用（看类之间的引用方式）

这两点用 Ghidra 定点看初始化函数就能确认。

## 方法论小结

| 阶段 | 工具 | 目标 |
|---|---|---|
| 摸底 | `otool -ov` / `-L` | 类清单、依赖、功能边界 |
| 定位 | 类名 + 选择器匹配 | 锁定目标模块 |
| 拆解 | Ghidra（定点） | 具体函数的实现逻辑 |
| 验证 | 运行时观察 | 假设与实际行为是否一致 |

顺序比工具重要。<b>先有目录，再读正文</b>——这条经验对代码审查其实也成立：
先看接口和类型定义，再决定值得读哪些实现。
