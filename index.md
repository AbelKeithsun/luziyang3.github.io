---
layout: default
title: lzy 的博客
description: 造工具、拆东西、把踩过的坑写下来。
---

<section class="hero">
  <p class="hero-eyebrow">造工具 · 拆东西 · 写坑</p>
  <h1 class="hero-title">你好，我是<span class="accent">lzy</span></h1>
  <p class="hero-sub">
    后端与基础设施方向的开发者，常年跟数据库、中间件、CI 以及各种「看起来该有、其实没人写过」的
    边角问题打交道。这里记录我做过的开源工具、拆过的软件，以及那些<b>只有自己踩过才写得出来</b>的排障经验。
  </p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="{{ '/posts/' | relative_url }}">读文章</a>
    <a class="btn btn-ghost" href="{{ '/projects/' | relative_url }}">看项目</a>
    <a class="btn btn-ghost" href="https://github.com/{{ site.social.github }}" rel="noopener">GitHub</a>
  </div>

  <div class="hero-stats">
    <div class="hero-stat">
      <b>{{ site.posts | size }}</b>
      <span>篇文章</span>
    </div>
    <div class="hero-stat">
      <b>{{ site.data.projects | size }}</b>
      <span>个开源项目</span>
    </div>
    <div class="hero-stat">
      <b>2019</b>
      <span>开始写代码</span>
    </div>
  </div>
</section>

{% assign recent = site.posts | where_exp: "p", "p.date <= site.time" | slice: 0, 4 %}
{% if recent.size > 0 %}
<section class="section">
  <div class="section-head">
    <h2 class="section-title">最新文章</h2>
    <a class="section-more" href="{{ '/posts/' | relative_url }}">全部文章 →</a>
  </div>

  <div class="post-list">
    {% for post in recent %}
      <a class="post-card" href="{{ post.url | relative_url }}">
        <div class="post-card-top">
          <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time>
          {%- if post.tags and post.tags != empty %}
            <span class="dot">·</span>
            <span>{{ post.tags | first }}</span>
          {%- endif %}
        </div>
        <h3 class="post-card-title">{{ post.title }}</h3>
        {%- if post.description %}
          <p class="post-card-desc">{{ post.description }}</p>
        {%- else %}
          <p class="post-card-desc">{{ post.excerpt | strip_html | normalize_whitespace | truncate: 130 }}</p>
        {%- endif %}
        {%- if post.tags and post.tags != empty %}
          <div class="post-card-tags">
            {%- for tag in post.tags limit: 3 %}
              <span class="tag-pill">{{ tag }}</span>
            {%- endfor %}
          </div>
        {%- endif %}
      </a>
    {% endfor %}
  </div>
</section>
{% endif %}

{% assign featured = site.data.projects | where: "featured", true %}
{% if featured.size > 0 %}
<section class="section">
  <div class="section-head">
    <h2 class="section-title">开源项目</h2>
    <a class="section-more" href="{{ '/projects/' | relative_url }}">全部项目 →</a>
  </div>

  <div class="project-grid">
    {% for project in featured limit: 6 %}
      <div class="project-card">
        <div class="project-card-head">
          <h3 class="project-name">
            <a href="https://github.com/{{ project.repo }}" rel="noopener">{{ project.name }}</a>
          </h3>
        </div>
        <p class="project-desc">{{ project.description | strip_newlines | truncate: 120 }}</p>
        <div class="project-stack">
          {%- for tech in project.stack %}
            <span class="stack-chip">{{ tech }}</span>
          {%- endfor %}
        </div>
      </div>
    {% endfor %}
  </div>
</section>
{% endif %}

<section class="section">
  <div class="section-head">
    <h2 class="section-title">关于这个站点</h2>
  </div>

  <div class="page-shell-card">
    <p>
      本站由 Jekyll 构建、托管在 GitHub Pages 上，<b>没有追踪脚本、没有第三方统计、没有广告</b>。
      所有页面、样式与脚本都在这个仓库里，改完提交就自动重新发布。
    </p>
    <p>
      文章主要围绕几个方向：<b>DeepSeek Harness 插件生态</b>、<b>数据库与运维排障</b>、
      <b>本地优先的桌面与移动工具</b>，以及 <b>逆向工程</b>。
      写东西的动机很简单——同一个坑我不想踩第二遍，那就写下来。
    </p>
    <p style="margin-bottom:0">
      想聊聊，或者发现哪篇文章写错了，欢迎在
      <a href="https://github.com/{{ site.social.github }}" rel="noopener">GitHub</a> 上开个 issue。
    </p>
  </div>
</section>
