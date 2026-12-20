/* Extra animations for Menna's portfolio. All effects are skipped when the visitor prefers reduced motion. */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---- scroll progress bar ---- */
  var bar = d.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  d.body.appendChild(bar);
  function onScroll() {
    var h = d.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (window.scrollY || h.scrollTop) / max : 0;
    bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, p)) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---- helper: add a class the first time an element is on screen ---- */
  function reveal(selector, cls, threshold, stagger) {
    var els = d.querySelectorAll(selector);
    if (!els.length) return;
    if (!hasIO || reduce) { els.forEach(function (el) { el.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (stagger) el.style.animationDelay = ((Array.prototype.indexOf.call(el.parentNode.parentNode.children, el.parentNode) % 2) * 120) + 'ms';
        el.classList.add(cls);
        io.unobserve(el);
      });
    }, { threshold: threshold || 0.15 });
    els.forEach(function (el) { io.observe(el); });
  }
  reveal('.section-title', 'is-drawn', 0.4);
  reveal('.portfolio-card', 'in-view', 0.12, true);

  /* ---- typed roles in the hero ---- */
  var roles = d.querySelector('.hero-roles[data-roles]');
  if (roles && !reduce) {
    var list = roles.getAttribute('data-roles').split('|');
    var out = roles.querySelector('.typed-text');
    var i = 0, j = 0, erasing = false;
    roles.classList.add('is-typing');
    out.textContent = '';
    var tick = function () {
      var word = list[i];
      if (!erasing) {
        j++; out.textContent = word.slice(0, j);
        if (j === word.length) { erasing = true; return setTimeout(tick, 1700); }
        return setTimeout(tick, 80);
      }
      j--; out.textContent = word.slice(0, j);
      if (j === 0) { erasing = false; i = (i + 1) % list.length; return setTimeout(tick, 350); }
      setTimeout(tick, 40);
    };
    setTimeout(tick, 700);
  }

  /* ---- count-up numbers ---- */
  d.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || !hasIO) { el.textContent = target + suffix; return; }
    el.textContent = '0' + suffix;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        var t0 = null;
        (function step(t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 1500);
          el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* ---- gentle mouse parallax for the hero circles (mouse devices only) ---- */
  var hero = d.querySelector('#hero');
  var stage = d.querySelector('.hero-stage');
  if (hero && stage && !reduce && window.matchMedia('(hover: hover)').matches) {
    var raf = null;
    hero.addEventListener('mousemove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = hero.getBoundingClientRect();
        var mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var my = ((e.clientY - r.top) / r.height - 0.5) * 2;
        stage.style.setProperty('--mx', mx.toFixed(3));
        stage.style.setProperty('--my', my.toFixed(3));
      });
    });
    hero.addEventListener('mouseleave', function () {
      stage.style.setProperty('--mx', 0);
      stage.style.setProperty('--my', 0);
    });
  }
})();
