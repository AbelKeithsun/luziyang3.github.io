---
layout: default
title: 归档
description: 全部文章按年份归档。
permalink: /archive/
---

<div class="page-shell-card plain-page" style="max-width:var(--reading)">
  <header class="page-header">
    <h1 class="page-title">归档</h1>
    <p class="page-lead">全部 {{ site.posts | size }} 篇文章，按年份排列。</p>
  </header>

  {% assign posts_by_year = site.posts | group_by_exp: "post", "post.date | date: '%Y'" %}

  {% for year in posts_by_year %}
    <section class="archive-year">
      <h2>{{ year.name }} <span class="tag-pill tag-pill-muted">{{ year.items | size }} 篇</span></h2>
      <ul class="archive-list">
        {% for post in year.items %}
          <li class="archive-item">
            <time class="archive-date" datetime="{{ post.date | date_to_xmlschema }}">
              {{ post.date | date: "%m-%d" }}
            </time>
            <a class="archive-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
          </li>
        {% endfor %}
      </ul>
    </section>
  {% endfor %}

  {% if site.posts.size == 0 %}
    <p>还没有文章。</p>
  {% endif %}
</div>
