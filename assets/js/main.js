/* ==========================================================================
   lzy's blog — 交互脚本
   · 深色 / 浅色主题切换（记住偏好，跟随系统默认）
   · 移动端导航展开
   · 阅读进度条
   · 目录当前项高亮
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'theme';

  /* ── 主题切换 ────────────────────────────────────────────── */
  var toggle = document.getElementById('theme-toggle');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* 隐私模式下写入失败，忽略即可 */
    }
    if (toggle) {
      toggle.setAttribute('title', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0d1017' : '#0b1020');
    }
  }

  if (toggle) {
    applyTheme(currentTheme());
    toggle.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  // 用户没有显式选择过时，跟随系统主题变化
  try {
    if (!localStorage.getItem(THEME_KEY) && window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', onChange);
      } else if (mq.addListener) {
        mq.addListener(onChange);
      }
    }
  } catch (e) {
    /* 忽略 */
  }

  /* ── 移动端导航 ──────────────────────────────────────────── */
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '收起导航' : '展开导航');
    });

    // 点击导航项或页面其它区域后收起
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ── 阅读进度条 ──────────────────────────────────────────── */
  var progress = document.querySelector('.reading-progress');
  var article = document.querySelector('.post');

  if (progress && article) {
    var ticking = false;

    var updateProgress = function () {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var scrolled = -rect.top;
      var pct = total > 0 ? Math.min(100, Math.max(0, (scrolled / total) * 100)) : 0;
      progress.style.width = pct.toFixed(2) + '%';
      ticking = false;
    };

    var onScroll = function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateProgress();
  }

  /* ── 目录高亮 ────────────────────────────────────────────── */
  var tocLinks = document.querySelectorAll('.toc a');
  var headingMap = [];

  tocLinks.forEach(function (link) {
    var id = link.getAttribute('href');
    if (!id || id.charAt(0) !== '#') return;
    var heading = document.getElementById(id.slice(1));
    if (heading) headingMap.push({ link: link, heading: heading });
  });

  if (headingMap.length && 'IntersectionObserver' in window) {
    var visible = new Set();

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          visible.add(entry.target.id);
        } else {
          visible.delete(entry.target.id);
        }
      });

      var active = null;
      headingMap.forEach(function (item) {
        if (visible.has(item.heading.id)) active = item;
      });

      tocLinks.forEach(function (l) { l.classList.remove('is-active'); });
      if (active) active.link.classList.add('is-active');
    }, {
      rootMargin: '-80px 0px -70% 0px',
      threshold: 0
    });

    headingMap.forEach(function (item) { observer.observe(item.heading); });
  }
})();
