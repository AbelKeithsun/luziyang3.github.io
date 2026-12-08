---
layout: default
title: 标签
description: 按标签浏览全部文章。
permalink: /tags/
---

<div class="page-shell-card plain-page" style="max-width:var(--reading)">
  <header class="page-header">
    <h1 class="page-title">标签</h1>
    <p class="page-lead">
      {{ site.tags | size }} 个标签，共 {{ site.posts | size }} 篇文章。
    </p>
  </header>

  {% assign sorted_tags = site.tags | sort %}
  {% for tag_pair in sorted_tags %}
    {% assign tag_name = tag_pair[0] %}
    {% assign tag_posts = tag_pair[1] %}
    <section class="archive-year" id="{{ tag_name | replace: ' ', '-' }}">
      <h2>
        #{{ tag_name }}
        <span class="tag-pill tag-pill-muted">{{ tag_posts | size }} 篇</span>
      </h2>
      <ul class="archive-list">
        {% for post in tag_posts %}
          <li class="archive-item">
            <time class="archive-date" datetime="{{ post.date | date_to_xmlschema }}">
              {{ post.date | date: "%Y-%m-%d" }}
            </time>
            <a class="archive-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
          </li>
        {% endfor %}
      </ul>
    </section>
  {% endfor %}
</div>
