/* ===========================================================
   背景特效：弹簧粒子（spring-particles）
   用 front matter 声明 background = "spring-particles" 才会加载。

   效果：铺满视口的点阵，鼠标靠近会被推开，点击（按住）会炸开，
         松手后每个点靠弹簧缓缓回到原位。
   可调参数都在下面的常量里。
   =========================================================== */
(function () {
  'use strict';

  var GAP = 62;         // 粒子间距（px）
  var RADIUS = 120;     // 鼠标影响半径（px）
  var SPRING = 0.045;   // 回位弹力（越小越软）
  var FRICTION = 0.90;  // 阻尼（越小停得越快）
  var PUSH = 10;        // 悬停时的推力
  var BURST = 26;       // 按住时的推力
  var MAX_PARTICLES = 900;

  if (!document.body) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'page-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var parts = [];
  var mouse = { x: -9999, y: -9999, down: false };
  var rafId = 0;

  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isDark() {
    return document.body.classList.contains('night');
  }

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    parts = [];
    var cols = Math.max(1, Math.floor(W / GAP));
    var rows = Math.max(1, Math.floor(H / GAP));
    var ox = (W - (cols - 1) * GAP) / 2;
    var oy = (H - (rows - 1) * GAP) / 2;

    for (var j = 0; j < rows; j++) {
      for (var i = 0; i < cols; i++) {
        if (parts.length >= MAX_PARTICLES) break;
        var hx = ox + i * GAP;
        var hy = oy + j * GAP;
        parts.push({ x: hx, y: hy, hx: hx, hy: hy, vx: 0, vy: 0 });
      }
    }
  }

  function paint() {
    var dark = isDark();
    ctx.fillStyle = dark ? '#1c1c1c' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    var rgb = dark ? '235, 235, 235' : '43, 43, 40';
    var maxOff = 0;

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];

      var dx = p.x - mouse.x;
      var dy = p.y - mouse.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < RADIUS && dist > 0.001) {
        var force = (1 - dist / RADIUS) * (mouse.down ? BURST : PUSH);
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      p.vx += (p.hx - p.x) * SPRING;
      p.vy += (p.hy - p.y) * SPRING;
      p.vx *= FRICTION;
      p.vy *= FRICTION;
      p.x += p.vx;
      p.y += p.vy;

      var offx = p.x - p.hx;
      var offy = p.y - p.hy;
      var off = Math.min(Math.sqrt(offx * offx + offy * offy) / 56, 1);
      if (off > maxOff) maxOff = off;

      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.1 + off * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + rgb + ',' + (0.14 + off * 0.5).toFixed(3) + ')';
      ctx.fill();
    }

    return maxOff;
  }

  function loop() {
    var maxOff = paint();
    // 全部归位且没按住 → 停止动画，省电
    if (maxOff > 0.02 || mouse.down) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

  function start() {
    if (!rafId && !document.hidden && !reduced) rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function onMove(ev) {
    mouse.x = ev.clientX;
    mouse.y = ev.clientY;
    if (rafId || reduced) return;
    start();
  }

  window.addEventListener('pointermove', onMove, { passive: true });

  window.addEventListener('pointerdown', function (ev) {
    mouse.x = ev.clientX;
    mouse.y = ev.clientY;
    mouse.down = true;
    start();
  });

  window.addEventListener('pointerup', function () { mouse.down = false; });

  // 鼠标移出窗口：停止施力，让粒子自己回位
  document.addEventListener('pointerleave', function () {
    mouse.x = -9999;
    mouse.y = -9999;
    mouse.down = false;
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); paint(); }, 150);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  new MutationObserver(function () { paint(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });

  build();

  if (reduced) {
    paint();          // 只画一帧静态图
  } else {
    // 首帧画出来（此时没有鼠标在动），之后由 pointermove 触发动画
    paint();
  }
})();
