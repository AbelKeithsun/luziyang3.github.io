---
layout: default
title: 开源项目
description: 我写过或正在维护的开源项目。
permalink: /projects/
---

<div class="page-shell-card plain-page" style="max-width:var(--maxw)">
  <header class="page-header">
    <h1 class="page-title">开源项目</h1>
    <p class="page-lead">
      {{ site.data.projects | size }} 个项目，全部托管在 GitHub 上。按用途大致分为四类：
      DeepSeek Harness 插件、数据库与运维工具、桌面与移动应用、以及语音与数字人。
    </p>
  </header>

  <div class="project-grid">
    {% for project in site.data.projects %}
      <div class="project-card">
        <div class="project-card-head">
          <h2 class="project-name">
            <a href="https://github.com/{{ project.repo }}" rel="noopener">{{ project.name }}</a>
          </h2>
        </div>
        <p class="project-desc">{{ project.description | strip_newlines }}</p>

        <ul class="project-highlights">
          {% for highlight in project.highlights %}
            <li>{{ highlight }}</li>
          {% endfor %}
        </ul>

        <div class="project-stack">
          {% for tech in project.stack %}
            <span class="stack-chip">{{ tech }}</span>
          {% endfor %}
        </div>
      </div>
    {% endfor %}
  </div>
</div>
