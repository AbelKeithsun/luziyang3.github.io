---
layout: default
title: 关于我
description: 后端与基础设施方向的开发者，喜欢造工具，也喜欢把坑写下来。
permalink: /about/
---

<div class="page-shell-card plain-page" style="max-width:var(--maxw)">
  <header class="page-header">
    <h1 class="page-title">关于我</h1>
    <p class="page-lead">后端与基础设施方向的开发者。喜欢造工具，也喜欢把踩过的坑写下来。</p>
  </header>

  <div class="about-grid">
    <aside class="about-card">
      <div class="about-avatar">LZ</div>
      <p class="about-name">lzy</p>
      <p class="about-handle">@{{ site.social.github }}</p>

      <div class="about-links">
        <a href="https://github.com/{{ site.social.github }}" rel="noopener">
          GitHub <span class="arrow">↗</span>
        </a>
        <a href="https://www.npmjs.com/~{{ site.social.npm }}" rel="noopener">
          npm <span class="arrow">↗</span>
        </a>
        <a href="https://gitee.com/{{ site.social.gitee }}" rel="noopener">
          Gitee <span class="arrow">↗</span>
        </a>
        <a href="{{ '/feed.xml' | relative_url }}">
          RSS 订阅 <span class="arrow">→</span>
        </a>
      </div>
    </aside>

    <div class="about-body">
      <h2>我是做什么的</h2>
      <p>
        做后端和基础设施相关的工作，日常打交道的是数据库、中间件、CI 流水线，以及各种
        「文档里写了、实际没实现」的边角问题。工作里经常遇到的一个场景是：一个工具在标准环境能用，
        一到容器、精简镜像、或者脚本化调用就翻车——这类问题往往不报错、只给一个误导性的成功返回码。
      </p>
      <p>
        我对这类问题特别敏感，所以做过的很多工具都是围绕「让失败真正失败」这个原则设计的：
        退出码要真实、错误要能被检出、日志要能定位到具体原因。
      </p>

      <h2>写什么</h2>
      <p>这个博客目前分四条线：</p>
      <ul>
        <li>
          <b>DeepSeek Harness 插件生态</b> —— 为 DSH 做插件的完整过程，包括跨会话记忆系统、
          MCP 服务治理、侧边栏与工作台增强等。这类内容最「当下」，也最容易过时，所以会写得比较细。
        </li>
        <li>
          <b>数据库与运维排障</b> —— 达梦 DM8、PostgreSQL、Nacos、Jenkins 等工具在真实环境里的
          可观测性问题与自动化坑，多数来自实际的排障记录。
        </li>
        <li>
          <b>本地优先的工具</b> —— 桌面应用、移动应用这类「数据只留在本机」的工具设计与实现，
          涉及 Rust、Flutter、Svelte。
        </li>
        <li>
          <b>逆向工程</b> —— 拆 macOS 原生应用、分析固件、还原私有协议的笔记。方法论比结论更重要。
        </li>
      </ul>

      <h2>关于本站</h2>
      <div class="callout">
        <p class="callout-title">为什么是静态站</p>
        <p>
          Jekyll + GitHub Pages，没有后端、没有数据库、没有追踪。文章写在 Markdown 文件里，
          提交即发布。不依赖任何付费服务，仓库不消失，站点就不会消失。
        </p>
      </div>
      <p>
        如果你在某篇文章里发现了错误，或者有话题想聊聊，最直接的方式是在
        <a href="https://github.com/{{ site.social.github }}" rel="noopener">GitHub</a> 上开 issue。
      </p>

      <h2>许可</h2>
      <p>
        站点内容默认按 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="noopener">
        CC BY-NC-SA 4.0</a> 授权，代码部分按仓库内 LICENSE 文件执行。
        引用请注明出处。
      </p>
    </div>
  </div>
</div>
