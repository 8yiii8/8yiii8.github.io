(function () {
  'use strict';

  // 滚动淡入：IntersectionObserver 添加 .show
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // 不支持时直接显示
    revealEls.forEach(function (el) {
      el.classList.add('show');
    });
  }

  // 数字滚动动画
  var statNumbers = document.querySelectorAll('.stat-number');
  var statsAnimated = false;

  function animateNumber(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    var duration = 1600;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toString();
      }
    }

    requestAnimationFrame(step);
  }

  function triggerStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    statNumbers.forEach(animateNumber);
  }

  var statsSection = document.getElementById('stats');

  if (statsSection && 'IntersectionObserver' in window) {
    var statsObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            triggerStats();
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    statsObserver.observe(statsSection);
  } else {
    triggerStats();
  }
})();
/* ---------- 返回顶部按钮 ---------- */
const toTop = document.getElementById('toTop');

window.addEventListener('scroll', function () {
  // 往下滚超过 400px 就显示，回到顶部就藏起来
  toTop.classList.toggle('show', window.scrollY > 400);
});

toTop.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =========================================================
   新增增强 1：顶部阅读进度条 + 导航滚动状态
   用 rAF 节流，避免滚动时频繁计算
   ========================================================= */
(function () {
  var progressBar = document.querySelector('.scroll-progress > span');
  var header = document.querySelector('header');
  var ticking = false;

  function update() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    }
    if (header) {
      header.classList.toggle('scrolled', y > 24);
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  update();
})();

/* =========================================================
   新增增强 2：导航当前章节高亮（scrollspy）
   滚动到哪个区块，对应导航项就加上 .active
   ========================================================= */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('nav a[href^="#"]'));
  var map = {};

  links.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var sec = document.getElementById(id);
    if (sec) map[id] = a;
  });

  if (!('IntersectionObserver' in window)) return;

  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        links.forEach(function (a) { a.classList.remove('active'); });
        var active = map[entry.target.id];
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

  Object.keys(map).forEach(function (id) {
    spy.observe(document.getElementById(id));
  });
})();

/* =========================================================
   新增增强 3：自定义双层光标
   小圆点实时跟随，外圈用 lerp 缓动跟随；
   悬停在链接/按钮/卡片/数据格上时外圈放大
   仅在桌面精细指针设备启用，触屏自动跳过
   ========================================================= */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var dot = document.querySelector('.cursor-dot');
  var ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mx = window.innerWidth / 2;
  var my = window.innerHeight / 2;
  var rx = mx;
  var ry = my;
  var ready = false;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;

    if (!ready) {
      ready = true;
      dot.classList.add('ready');
      ring.classList.add('ready');
    }

    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';

    // 减少动态偏好时，外圈直接跟随，不做缓动
    if (reduceMotion) {
      rx = mx;
      ry = my;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
    }
  }, { passive: true });

  if (!reduceMotion) {
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
  }

  document.addEventListener('mouseover', function (e) {
    if (e.target.closest && e.target.closest('a, button, .course-card, .stat-item')) {
      ring.classList.add('hovering');
    }
  });

  document.addEventListener('mouseout', function (e) {
    if (e.target.closest && e.target.closest('a, button, .course-card, .stat-item')) {
      ring.classList.remove('hovering');
    }
  });
})();

/* =========================================================
   新增增强 4：毛孩子卡片 3D 倾斜 + 光斑跟随
   只更新 CSS 变量（--rx/--ry/--mx/--my），
   具体 transform 由 CSS 控制，避免和 hover 动画打架
   ========================================================= */
(function () {
  var cards = document.querySelectorAll('.course-card');

  cards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width;   // 0 ~ 1
      var y = (e.clientY - rect.top) / rect.height;

      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      card.classList.add('tilting');

      // 左右倾斜 7deg，上下倾斜 7deg
      card.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
    });

    card.addEventListener('mouseleave', function () {
      card.classList.remove('tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
})();

/* =========================================================
   新增增强 5：点击页面飘落小爪印
   每次点击生成一个随机大小/角度/偏移的爪印，动画结束自动移除
   减少动态偏好时不生成
   ========================================================= */
(function () {
  var layer = document.getElementById('pawLayer');
  if (!layer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var count = 0;
  var MAX = 22;

  document.addEventListener('click', function (e) {
    if (count >= MAX) return;

    var paw = document.createElement('span');
    paw.className = 'paw-pop';

    var size = 18 + Math.random() * 16;
    paw.style.width = size + 'px';
    paw.style.height = size + 'px';
    paw.style.left = e.clientX + 'px';
    paw.style.top = e.clientY + 'px';
    paw.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
    paw.style.setProperty('--rot', (Math.random() * 70 - 35) + 'deg');

    layer.appendChild(paw);
    count++;

    setTimeout(function () {
      if (paw.parentNode) paw.parentNode.removeChild(paw);
      count--;
    }, 1000);
  });
})();
//（注：内容由AI生成）
