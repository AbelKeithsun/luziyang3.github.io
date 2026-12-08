---
layout: default
title: 开源项目
description: 我写过或正在维护的开源项目。
permalink: /projects/
---

<div class="page-shell-card plain-page" style="max-width:var(--maxw)">
  <header class="page-header">
    <h1 class="page-title">开源项目</h1>
    {% assign fork_count = site.data.projects | where: "fork", true | size %}
    {% assign own_count = site.data.projects.size | minus: fork_count %}
    <p class="page-lead">
      共 {{ site.data.projects | size }} 个项目：{{ own_count }} 个是我写的，{{ fork_count }} 个是
      <b>Fork</b> 自他人仓库后再使用或二次开发的（卡片上标了 Fork 并给出上游链接）。
      按用途大致分为四类：DeepSeek Harness 插件、数据库与运维工具、桌面与移动应用、以及语音与数字人。
    </p>
  </header>

  <div class="project-grid">
    {% for project in site.data.projects %}
      {% include project-card.html project=project show_highlights=true heading='h2' %}
    {% endfor %}
  </div>
</div>
