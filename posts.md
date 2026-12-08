---
layout: default
title: 全部文章
description: 按时间倒序排列的所有文章。
permalink: /posts/
---

<div class="page-shell-card plain-page" style="max-width:var(--reading)">
  <header class="page-header">
    <h1 class="page-title">全部文章</h1>
    <p class="page-lead">按时间倒序排列，共 {{ site.posts | size }} 篇。</p>
  </header>

  <div class="post-list">
    {% for post in site.posts %}
      <a class="post-card" href="{{ post.url | relative_url }}">
        <div class="post-card-top">
          <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time>
          {%- if post.tags and post.tags != empty %}
            <span class="dot">·</span>
            <span>{{ post.tags | first }}</span>
          {%- endif %}
        </div>
        <h2 class="post-card-title">{{ post.title }}</h2>
        {%- if post.description %}
          <p class="post-card-desc">{{ post.description }}</p>
        {%- else %}
          <p class="post-card-desc">{{ post.excerpt | strip_html | normalize_whitespace | truncate: 150 }}</p>
        {%- endif %}
        {%- if post.tags and post.tags != empty %}
          <div class="post-card-tags">
            {%- for tag in post.tags %}
              <span class="tag-pill">{{ tag }}</span>
            {%- endfor %}
          </div>
        {%- endif %}
      </a>
    {% endfor %}
  </div>
</div>
