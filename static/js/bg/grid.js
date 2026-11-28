/* ===========================================================
   背景特效：格子（grid）
   用 front matter 声明 background = "grid" 才会加载。

   效果：整页淡格子 + 鼠标划过时随机淡彩色格子出现，保持一会儿后缩小消失
   可调参数都在下面这几个常量里。
   =========================================================== */
(function () {
  'use strict';

  var CELL = 16;        // 格子边长（px）。16 = 极细，32 ≈ 一个字幕的大小，72 = 大格
  var MIN_GAP = 30;     // 两次触发之间的最小间隔（ms）——调大=更稀疏
  var HOLD = 500;       // 触发后保持满色不动的时间（ms）
  var FADE = 700;       // 之后缩小淡出所用的时间（ms）
  var LIFE = HOLD + FADE; // 单个格子的完整生命周期
  var END_SCALE = 0.18; // 消失时缩小到原来的多少倍
  var MAX_ACTIVE = 80;  // 同时存在的最多动画格子数

  if (!document.body) return;

  // 画布：固定铺满视口，垫在所有内容下面
  var canvas = document.createElement('canvas');
  canvas.className = 'page-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var active = [];          // 正在播放动画的格子
  var lastTime = -1e9;      // 上次触发时间
  var lastKey = -1;         // 上次触发的格子编号
  var rafId = 0;

  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isDark() {
    return document.body.classList.contains('night');
  }

  function palette() {
    return isDark()
      ? { base: '#1c1c1c', line: 'rgba(255,255,255,0.05)' }
      : { base: '#ffffff', line: '#f5f4f1' };
  }

  // 高明度 + 中等饱和：看起来是"淡彩色"而不是"灰"
  function randomColor() {
    var h = Math.random() * 360;
    if (isDark()) {
      return 'hsl(' + h.toFixed(1) + ',' +
        (14 + Math.random() * 18).toFixed(1) + '%,' +
        (30 + Math.random() * 14).toFixed(1) + '%)';
    }
    return 'hsl(' + h.toFixed(1) + ',' +
      (26 + Math.random() * 22).toFixed(1) + '%,' +
      (86 + Math.random() * 8).toFixed(1) + '%)';
  }

  function roundRect(x, y, w, h, r) {
    if (w < 0) w = 0;
    if (h < 0) h = 0;
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function paint(now) {
    var c = palette();

    ctx.fillStyle = c.base;
    ctx.fillRect(0, 0, W, H);

    // 网格线（0.5 偏移让 1px 线不发虚）
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0; x <= W; x += CELL) {
      var px = Math.round(x) + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
    }
    for (var y = 0; y <= H; y += CELL) {
      var py = Math.round(y) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(W, py);
    }
    ctx.stroke();

    // 活跃格子：先保持，再缩小 + 淡出
    for (var i = active.length - 1; i >= 0; i--) {
      var a = active[i];
      var age = now - a.t0;
      if (age >= LIFE) { active.splice(i, 1); continue; }
      if (age < 0) age = 0;

      var cx = a.col * CELL + CELL / 2;
      var cy = a.row * CELL + CELL / 2;
      var size, alpha;

      if (age < HOLD) {
        size = CELL;
        alpha = 1;
      } else {
        var p = (age - HOLD) / FADE;
        if (p > 1) p = 1;
        var e = 1 - Math.pow(1 - p, 3);                // easeOutCubic
        size = CELL * (1 - (1 - END_SCALE) * e);
        alpha = Math.pow(1 - p, 1.4);
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = a.color;
      // 铺满整格（不加 inset）：左右上下都不留缝，和网格线严丝合缝
      roundRect(cx - size / 2, cy - size / 2, size, size, Math.min(5, size * 0.18));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    paint(now);
    rafId = active.length ? requestAnimationFrame(loop) : 0;
  }

  function start() {
    if (!rafId && !document.hidden) rafId = requestAnimationFrame(loop);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(performance.now());
  }

  function onMove(ev) {
    if (reduced) return;

    var now = performance.now();
    if (now - lastTime < MIN_GAP) return;      // 时间闸门：太快划过就被丢弃

    var col = Math.floor(ev.clientX / CELL);
    var row = Math.floor(ev.clientY / CELL);
    if (col < 0 || row < 0) return;

    var key = row * 100000 + col;
    if (key === lastKey) return;               // 同一个格子不重复触发

    lastTime = now;
    lastKey = key;

    active.push({ col: col, row: row, t0: now, color: randomColor() });
    if (active.length > MAX_ACTIVE) active.shift();
    start();
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  }, { passive: true });

  window.addEventListener('pointermove', onMove, { passive: true });

  // 页面切到后台时停帧，回来再继续
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else {
      paint(performance.now());
      if (active.length) start();
    }
  });

  // 主题切换（body.night）后按新配色重绘
  new MutationObserver(function () { paint(performance.now()); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });

  resize();
})();
