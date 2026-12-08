# lzy 的博客

> https://abelkeithsun.github.io/luziyang3.github.io/

[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-live-222222?logo=githubpages&logoColor=white)](https://abelkeithsun.github.io/luziyang3.github.io/)
[![Jekyll](https://img.shields.io/badge/Jekyll-4.x-blue?logo=jekyll&logoColor=white)](https://jekyllrb.com/)
[![License](https://img.shields.io/badge/license-CC%20BY--NC--SA%204.0-green.svg)](LICENSE)

个人博客的源码。Jekyll + GitHub Pages，**无追踪、无广告、无第三方统计**，
所有布局与样式自持在本仓库内，不依赖远端主题。

## 本地预览

```bash
# 依赖：Ruby 3+ 与 Jekyll 4
gem install jekyll jekyll-seo-tag jekyll-sitemap jekyll-feed

# 启动本地服务（默认 http://127.0.0.1:4000）
jekyll serve

# 只构建不启动
jekyll build
```

## 目录结构

```text
_config.yml        站点配置（标题、URL、插件）
_layouts/          default · post · page 三种布局
_includes/         header · footer
_posts/            文章（Markdown，文件名 YYYY-MM-DD-slug.md）
_data/             projects.yml —— 开源项目清单
assets/css/        main.css（浅色 / 深色双主题）
assets/js/         main.js（主题切换、导航、阅读进度、目录高亮）
index.md           首页
posts.md           全部文章
projects.md        开源项目
about.md           关于
archive.md         归档
404.html           自定义 404
```

## 写一篇文章

新建 `_posts/YYYY-MM-DD-title.md`：

```markdown
---
title: 标题
date: 2026-12-08 10:00:00 +0800
categories: [分类]
tags: [标签1, 标签2]
description: 一句话摘要，会显示在列表与 SEO meta 中
---

正文……
```

提交到 `master` 分支，GitHub Pages 自动构建发布。

## 许可

站点内容按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 授权。
