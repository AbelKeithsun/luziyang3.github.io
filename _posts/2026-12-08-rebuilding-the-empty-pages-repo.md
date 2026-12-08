---
title: 把一个空了六年的 GitHub Pages 仓库重新填上
date: 2026-12-08 09:30:00 +0800
categories: [站点]
tags: [Jekyll, GitHub Pages, 静态站]
description: luziyang3.github.io 自 2019 年建仓后只有模板页。记录这次重建：去掉远端主题依赖、自持布局与样式、内容从哪来。
---

这个仓库是 2019 年 12 月建的，描述只有一句简单的"博客"。
六年间它只有两个文件：一行 `theme: jekyll-theme-cayman` 和 GitHub 自动生成的
<b>Welcome to GitHub Pages</b> 模板页。

站点能访问，但打开就是模板原文——一个空了六年的门面。

这次重建做了三件事。

## 一、去掉远端主题依赖

原配置是：

```yaml
theme: jekyll-theme-cayman
```

远端主题的问题是<b>样式不受你控制</b>。主题更新可能改结构、改 class 名，
你的定制 CSS 随时可能失效。而且想做的东西（深色模式、阅读进度、目录高亮）
主题未必提供。

重建后所有布局与样式都在仓库内自持：

```text
_layouts/     default · post · page
_includes/    header · footer
assets/css/   main.css（浅色 + 深色两套变量）
assets/js/    main.js（主题切换 · 导航 · 进度 · 目录高亮）
```

`_config.yml` 里不再有 `theme` 字段，只保留三个 GitHub Pages 兼容插件：
`jekyll-seo-tag`、`jekyll-sitemap`、`jekyll-feed`。

## 二、内容从哪来

博客最怕的是<b>为了填而填</b>。这个站点的内容全部来自真实接触过的项目——
先写 `_data/projects.yml`（12 个项目的描述、技术栈、亮点，
数据直接对着 GitHub 仓库 README 整理；其中 5 个是我写的，7 个是 Fork，
每条都标了 `fork` 与上游仓库，页面上会显示 Fork 徽章），再由项目反推出文章：

| 文章 | 对应来源 |
|---|---|
| disql 退出码恒为 0 | dm8-disql / dm8-dmq（我写的） |
| MCP 上下文成本 | dsh-mcp-switch（我写的） |
| 圆点导航 | dsh-question-nav（我写的） |
| 2FA 权限闸门 | lzy_totp（我写的） |
| 五轨记忆设计 | dsh-memory-evolve（Fork 自 csyangwen，读设计写笔记） |
| 本地优先设计 | Work-Review（Fork 自 wm94i，读设计写笔记） |
| 双工作台 | DSH-better-sidebar（Fork 自 omdsh-dev，读设计写笔记） |
| 列名遮蔽与授权绕过 | 真实排障记录 |
| macOS 逆向方法学 | REA / otool / Ghidra 实践 |

原则是：<b>每篇文章背后都有一件真的发生过的事</b>。
写不出来的东西就不写——模板文凑数比空白更糟。
Fork 项目的文章只写"我从中学到什么"，不把上游作者的设计说成自己的。

## 三、结构与工程

```
index.md        首页：Hero + 最新文章 + 项目精选
posts.md        全部文章列表
projects.md     项目网格
about.md        关于页
archive.md      按年归档
404.html        自定义 404
_posts/         9 篇文章
_feed.xml       jekyll-feed 自动生成
sitemap.xml     jekyll-sitemap 自动生成
```

几个实现细节：

- **主题防闪白**：`default.html` 里一段内联脚本在首屏渲染前读 `localStorage` 定 `data-theme`，
  避免深色模式用户看到白屏闪一下
- **目录解析**：post 布局用 Liquid 切 `<h2 id="` 解析标题，不引 JS 目录库
- **阅读进度**：`requestAnimationFrame` 节流，只在有 `.post` 的页面启用
- **打印样式**：文章页打印时隐藏导航与目录

## 本地验证

```bash
gem install jekyll jekyll-seo-tag jekyll-sitemap jekyll-feed
jekyll serve --config _config.yml
```

构建零 warning 就能推。GitHub Pages 用 legacy 构建（master 分支），
推上去约一两分钟生效。

## 写在最后

一个站点"空着"和"没建"是两种状态。空着的仓库比没建更可惜——
它占着名字、占着 URL，还挂着一个描述。

现在它有 9 篇文章、12 个项目、一套自持的主题。
接下来能不能持续更新，取决于我能不能持续踩到值得写的坑。
