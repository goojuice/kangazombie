/* KangaZombie Christmas switch.
 *
 *   ON : by default, for every visitor, until CHRISTMAS_DEFAULT_ON is set to false.
 *   OFF: set CHRISTMAS_DEFAULT_ON to false below, then publish that file.
 *        ?christmas=0 also turns Christmas off for that one page only.
 *
 * When OFF this file does nothing at all: window.KZX is never created, and every
 * Christmas line in the games is written as  if (window.KZX) ...
 */
(function () {
  'use strict';
  /* On for everyone until after Christmas. Set to false to put the normal look back. */
  var CHRISTMAS_DEFAULT_ON = true;
  var christmasParam = new URLSearchParams(location.search).get('christmas');
  if (christmasParam === '0') return;
  if (christmasParam !== '1' && !CHRISTMAS_DEFAULT_ON) return;

  /* Santa Punch goes first on the arcade page. Set to false to put it last. */
  var SANTA_PUNCH_FIRST = true;

  var OL = '#1b1b2f';
  var X = window.KZX = { on: true };
  document.documentElement.classList.add('kzx');

  /* ---------------- small helpers ---------------- */
  function el(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, 7); }
  function paint(c, fill, lw) {
    if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); }
    c.fillStyle = fill; c.fill();
  }
  function line(c, pts, col, w, ol) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    var go = function () { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); };
    if (ol) { c.strokeStyle = OL; c.lineWidth = w + ol * 2; go(); }
    c.strokeStyle = col; c.lineWidth = w; go();
  }

  /* A small random size and tilt for each hat. It stays the same for one character. */
  var seen = new WeakMap(), named = {};
  X.jit = function (key) {
    var store = key && typeof key === 'object';
    var j = store ? seen.get(key) : named[key];
    if (!j) {
      j = { s: 0.82 + Math.random() * 0.4, r: (Math.random() - 0.5) * 0.45, v: Math.random() < 0.5 ? 0 : 1 };
      if (store) seen.set(key, j); else named[key] = j;
    }
    return j;
  };

  /* ---------------- Santa hat: two drawings ---------------- */
  /* (cx, y) = middle of the white brim. w = brim width. */
  X.hat = function (c, cx, y, w, rot, v) {
    c.save(); c.translate(cx, y); c.rotate(rot || 0); c.scale(w / 32, w / 32);
    var tx = v ? -17 : 17, ty = v ? -14 : -24;
    c.beginPath(); c.moveTo(-13, -2);
    c.quadraticCurveTo(v ? -12 : -11, v ? -30 : -25, tx, ty);
    c.quadraticCurveTo(v ? 6 : 14, v ? -18 : -15, 13, -2);
    c.closePath(); paint(c, '#e3202c', 3);
    el(c, v ? 4 : -4, -11, 2.2, 6, 0.3); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
    c.beginPath(); c.rect(-15, -4.5, 30, 9);
    c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#fff'; c.fill();
    el(c, -15, 0, 4.5, 4.5); paint(c, '#fff'); el(c, 15, 0, 4.5, 4.5); paint(c, '#fff');
    el(c, tx, ty, 5.5, 5.5); paint(c, '#fff', 2.5);
    c.restore();
  };
  /* Hat with the per-character jitter applied. */
  X.hatFor = function (c, key, cx, y, w, rot) {
    var j = X.jit(key);
    X.hat(c, cx, y, w * j.s, (rot || 0) + j.r, j.v);
  };

  /* ---------------- elf bits ---------------- */
  X.elfEars = function (c, x, y, r, skin) {
    [-1, 1].forEach(function (s) {
      c.beginPath(); c.moveTo(x + s * r * 0.75, y - r * 0.3); c.lineTo(x + s * r * 1.75, y - r * 0.65);
      c.lineTo(x + s * r * 0.85, y + r * 0.35); c.closePath(); paint(c, skin, Math.max(1.5, r * 0.22));
    });
  };
  X.elfHat = function (c, key, cx, y, w) {
    var j = X.jit(key);
    c.save(); c.translate(cx, y); c.rotate(j.r * 0.6); c.scale(w * j.s / 30, w * j.s / 30);
    c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-6, -24, j.v ? -16 : 16, -22); c.quadraticCurveTo(8, -14, 13, 0); c.closePath(); paint(c, '#1f9d47', 3.5);
    c.beginPath(); c.moveTo(-15, -3); for (var i = 0; i <= 5; i++) { c.lineTo(-15 + i * 6, 4); if (i < 5) c.lineTo(-12 + i * 6, -1); } c.lineTo(15, -3); c.closePath(); paint(c, '#e3202c', 3);
    el(c, j.v ? -16 : 16, -22, 4, 4); paint(c, '#ffd23f', 2.5);
    c.restore();
  };

  /* ---------------- reindeer bits ---------------- */
  X.antlers = function (c, x, y, s) {
    [-1, 1].forEach(function (d) {
      line(c, [[x + d * 0.2 * s, y], [x + d * 0.55 * s, y - 0.55 * s], [x + d * 0.5 * s, y - 1.1 * s]], '#c89456', 0.2 * s, Math.max(1, 0.07 * s));
      line(c, [[x + d * 0.52 * s, y - 0.55 * s], [x + d * 0.95 * s, y - 0.85 * s]], '#c89456', 0.17 * s, Math.max(1, 0.07 * s));
    });
  };
  X.redNose = function (c, x, y, r) {
    el(c, x, y, r, r); paint(c, '#ff2d3a', Math.max(1, r * 0.35));
    el(c, x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.3); paint(c, 'rgba(255,255,255,.8)');
  };

  /* Full reindeer, facing right, feet at (0,0), about 300 tall. */
  X.reindeer = function (c, o) {
    var z = !!o.zombie, phase = o.phase || 0, flat = o.flat || 0;
    var coat = z ? '#7ea862' : '#a8672f', dark = z ? '#56804a' : '#7c4520', belly = z ? '#bcd6a2' : '#edcc93';
    var air = flat ? 0 : Math.max(0, Math.sin(phase)) * 52, kick = flat ? 1 : Math.sin(phase);
    c.save(); c.translate(0, -air); c.scale(1 + flat * 0.35, 1 - flat * 0.68); c.lineJoin = 'round';
    function leg(hx, bend, col) { line(c, [[hx, -108], [hx + bend * 26, -58], [hx + bend * 44, -10]], col, 19, 4); el(c, hx + bend * 46, -8, 14, 9); paint(c, '#3a2418', 4); }
    leg(-58, -kick * 0.8 - flat, dark); leg(38, kick * 0.9 + flat, dark);
    el(c, -92, -146, 17, 12, -0.7); paint(c, '#fff', 5);                      // tail
    el(c, -20, -122, 76, 52, -0.06); paint(c, coat, 6);                       // body
    el(c, -12, -102, 52, 27, -0.04); paint(c, belly);
    [[-56, -136, 8], [-36, -150, 6], [-16, -138, 5]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.8); paint(c, belly); });
    leg(-34, kick * 0.7 - flat, coat); leg(56, -kick * 0.6 + flat, coat);
    c.beginPath(); c.moveTo(18, -150); c.quadraticCurveTo(34, -196, 46, -214); c.lineTo(88, -196); c.quadraticCurveTo(66, -150, 54, -112); c.closePath(); paint(c, coat, 6); // neck
    line(c, [[26, -148], [52, -130], [66, -146]], '#e3202c', 13, 4);           // collar
    el(c, 52, -120, 11, 11); paint(c, '#ffd23f', 4); line(c, [[46, -118], [58, -118]], OL, 3);   // bell
    var hx = 70, hy = -220;
    [-1, 1].forEach(function (d) {                                             // antlers
      var bx = hx + d * 14 - 6, tx = bx + d * 34 - 8;
      line(c, [[bx, hy - 30], [bx + d * 24 - 4, hy - 66], [tx, hy - 104]], '#d9a566', 11, 4);
      line(c, [[bx + d * 20 - 4, hy - 60], [bx + d * 46, hy - 70]], '#d9a566', 9, 4);
      line(c, [[bx + d * 26 - 6, hy - 82], [bx + d * 6 - 6, hy - 102]], '#d9a566', 8, 4);
    });
    el(c, hx - 40, hy - 14, 24, 11, 0.45); paint(c, coat, 5);                  // ear
    el(c, hx, hy, 40, 36); paint(c, coat, 6);                                  // head
    el(c, hx + 30, hy + 13, 31, 21, 0.12); paint(c, belly, 5);                 // snout
    el(c, hx + 58, hy + 5, 13, 12); paint(c, z ? '#5c2d6b' : '#ff2d3a', 5);    // nose
    el(c, hx + 54, hy + 1, 4, 3.5); paint(c, 'rgba(255,255,255,.75)');
    c.beginPath(); c.arc(hx + 30, hy + 18, 14, 0.2, Math.PI - 0.5); paint(c, '#7a1a2a', 4);
    [[hx - 4, 11], [hx + 20, 10]].forEach(function (e) {
      el(c, e[0], hy - 11, e[1], e[1] * 1.2); paint(c, z ? '#e4ff4a' : '#fff', 4);
      el(c, e[0] + 3, hy - 9, 4.5, 6); paint(c, z ? '#4a1010' : OL);
      el(c, e[0] + 5, hy - 12, 1.8, 2); paint(c, '#fff');
    });
    if (z) {
      line(c, [[-62, -128], [-14, -112]], '#2b1a10', 4);
      for (var i = 0; i < 4; i++) line(c, [[-56 + i * 12, -134], [-60 + i * 12, -114]], '#2b1a10', 3);
      el(c, 6, -96, 15, 9); paint(c, '#3f9a2a');
    }
    X.hat(c, hx - 8, hy - 32, 52, -0.28, o.hatV || 0);
    c.restore();
  };
  /* Same layout as the game's kangaroo sheet: 10 frames of 320x400, run 0-5, splat 6-9. */
  X.reindeerSheet = function (zombie) {
    var cv = document.createElement('canvas'); cv.width = 3200; cv.height = 400;
    var c = cv.getContext('2d');
    for (var i = 0; i < 10; i++) {
      c.save(); c.translate(i * 320 + 150, 376); c.scale(0.9, 0.9);
      X.reindeer(c, { zombie: zombie, phase: i < 6 ? i / 6 * Math.PI * 2 : 0, flat: i < 6 ? 0 : (i - 5) / 4 });
      c.restore();
    }
    cv.src = zombie ? 'kzx-reindeer-zombie' : 'kzx-reindeer';
    return cv;
  };

  /* ---------------- gingerbread man (replaces chooks) ---------------- */
  /* Feet at (0,0), about 50 tall, facing +x. */
  X.gingerbread = function (c, o) {
    o = o || {};
    var dough = o.col || '#c4772f', walk = o.walk || 0, lean = (o.peck || 0) * 0.75, sit = o.sit ? 9 : 0;
    c.save(); c.translate(0, sit); c.lineJoin = 'round';
    if (!sit) {
      line(c, [[-5, -16], [-9 - walk * 5, -3]], dough, 9, 2.5);
      line(c, [[5, -16], [9 + walk * 5, -3]], dough, 9, 2.5);
      line(c, [[-11 - walk * 5, -6], [-7 - walk * 5, -1]], '#fff', 2); line(c, [[11 + walk * 5, -6], [7 + walk * 5, -1]], '#fff', 2);
    }
    c.translate(0, -16); c.rotate(lean); c.translate(0, 16);
    var wave = o.flap ? Math.sin((o.t || 0) * 30) * 8 : walk * 3;
    line(c, [[-6, -27], [-19, -22 - wave]], dough, 8, 2.5);
    line(c, [[6, -27], [19, -22 + wave]], dough, 8, 2.5);
    el(c, 0, -22, 11, 12); paint(c, dough, 3.5);
    line(c, [[-16, -26 - wave * 0.7], [-14, -20 - wave * 0.7]], '#fff', 2); line(c, [[16, -26 + wave * 0.7], [14, -20 + wave * 0.7]], '#fff', 2);
    el(c, 0, -25, 2.6, 2.6); paint(c, '#e3202c', 1.5); el(c, 0, -17, 2.6, 2.6); paint(c, '#1f9d47', 1.5);
    el(c, 1, -42, 13, 12.5); paint(c, dough, 3.5);
    if (o.blink) { line(c, [[-5, -44], [-1, -44]], OL, 2); line(c, [[5, -44], [9, -44]], OL, 2); }
    else [-3, 7].forEach(function (x) { el(c, x, -44, 3.2, 3.6); paint(c, '#fff', 1.5); el(c, x + 0.8, -43.6, 1.8, 2.1); paint(c, OL); });
    el(c, -7, -39, 2.6, 2); paint(c, 'rgba(255,90,130,.65)'); el(c, 10, -39, 2.6, 2); paint(c, 'rgba(255,90,130,.65)');
    if (o.open) { el(c, 2, -37, 3, 3.4); paint(c, '#6a1a20', 1.5); }
    else { c.beginPath(); c.arc(2, -40, 5, 0.35, Math.PI - 0.35); c.lineWidth = 2; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); }
    if (o.rooster) { c.beginPath(); c.moveTo(2, -31); c.lineTo(-6, -35); c.lineTo(-6, -27); c.lineTo(2, -31); c.lineTo(10, -35); c.lineTo(10, -27); c.closePath(); paint(c, '#e3202c', 2); }
    X.hatFor(c, o.key || 'ginger', 0, -53, 20);
    c.restore();
  };

  /* ---------------- keep the switch on when moving between pages ---------------- */
  function carry(a) {
    var h = a.getAttribute('href');
    if (!h || /^([a-z]+:|\/\/|#)/i.test(h) || /[?&]christmas=/.test(h)) return;
    var hash = '', i = h.indexOf('#');
    if (i >= 0) { hash = h.slice(i); h = h.slice(0, i); }
    a.setAttribute('href', h + (h.indexOf('?') >= 0 ? '&' : '?') + 'christmas=1' + hash);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a) carry(a); }, true);

  /* ---------------- page decorations ---------------- */
  function hatCanvas(size, rot, v) {
    var cv = document.createElement('canvas'), d = 2;
    cv.width = size * 1.7 * d; cv.height = size * 1.4 * d;
    cv.style.cssText = 'width:' + size * 1.7 + 'px;height:' + size * 1.4 + 'px;position:absolute;pointer-events:none;z-index:6;background:transparent;border:0;box-shadow:none';
    cv.setAttribute('aria-hidden', 'true');
    var c = cv.getContext('2d'); c.scale(d, d);
    X.hat(c, size * 0.85, size * 1.1, size, rot, v);
    return cv;
  }
  function pinHat(node, size, left, top, rot) {
    if (getComputedStyle(node).position === 'static') node.style.position = 'relative';
    var h = hatCanvas(size, rot + (Math.random() - 0.5) * 0.2, Math.random() < 0.5 ? 0 : 1);
    h.style.left = left; h.style.top = top;
    node.appendChild(h);
  }

  function overlay() {
    var cv = document.createElement('canvas');
    cv.id = 'kzxOverlay'; cv.setAttribute('aria-hidden', 'true');
    /* !important: some games style every <canvas> (Chibi Clash paints them black) */
    cv.style.cssText = ['position:fixed', 'left:0', 'top:0', 'right:auto', 'bottom:auto', 'width:100%', 'height:100%', 'max-width:none', 'max-height:none', 'margin:0', 'padding:0', 'border:0', 'border-radius:0', 'box-shadow:none', 'transform:none', 'display:block', 'background:transparent', 'pointer-events:none', 'z-index:2147482000'].join(' !important;') + ' !important';
    document.body.appendChild(cv);
    var c = cv.getContext('2d'), W = 0, H = 0, flakes = [], cols = ['#ff2d3a', '#ffe14d', '#2ee86a', '#3da5ff', '#ff7ad9'];
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 38; i++) flakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.025 + Math.random() * 0.05, p: Math.random() * 7 });
    var last = performance.now(), t = 0;
    (function frame(now) {
      var dt = Math.min(0.05, Math.max(0, ((now || last) - last) / 1000)); last = now || last; t += dt;
      c.clearRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.75)';
      flakes.forEach(function (f) { f.y += f.v * dt; if (f.y > 1) f.y = -0.02; el(c, f.x * W + Math.sin(t + f.p) * 10, f.y * H, f.r, f.r); c.fill(); });
      var n = Math.max(8, Math.round(W / 44));
      c.beginPath(); c.moveTo(0, 0);
      for (var s = 0; s < n; s++) c.quadraticCurveTo((s + 0.5) * W / n, 9, (s + 1) * W / n, 0);
      c.strokeStyle = '#123b22'; c.lineWidth = 2; c.stroke();
      for (var j = 0; j < n; j++) {
        var x = (j + 0.5) * W / n, on = (Math.floor(t * 2) + j) % 3 !== 0;
        el(c, x, 9, 3.6, 5.2); c.fillStyle = on ? cols[j % cols.length] : '#46604f'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#111'; c.stroke();
      }
      requestAnimationFrame(frame);
    })(last);
  }

  var CSS = [
    'html.kzx{background:#0b3d2a}',
    'html.kzx #kzArcade{background:#e3202c linear-gradient(#ff6b73,#c9141f)!important;color:#fff!important}'
  ];
  var ARCADE_CSS = [
    'html.kzx body{background:radial-gradient(circle at 50% -10%,#fff3b0 0,#e3202c 22%,#8f0f24 42%,#12633c 72%,#072a1c 100%) fixed}',
    'html.kzx h1{color:#fff;text-shadow:0 6px 0 #0f7a36,0 12px 0 #1b1b2f,0 16px 22px rgba(0,0,0,.4)}',
    'html.kzx h1 span{color:#ffd23f}',
    'html.kzx .tag{background:repeating-linear-gradient(135deg,#fff 0 14px,#ffd9dc 14px 28px)}',
    'html.kzx .tile{background:#f4fbff;box-shadow:0 9px 0 #0f7a36,0 16px 26px rgba(0,0,0,.35)}',
    'html.kzx .tile:nth-child(odd){border-color:#c9141f}',
    'html.kzx .tile:nth-child(even){border-color:#0f7a36;box-shadow:0 9px 0 #c9141f,0 16px 26px rgba(0,0,0,.35)}',
    'html.kzx .shot{border-bottom-color:#ffd23f}',
    'html.kzx .body{background:linear-gradient(#fff,#eef8ff)}',
    'html.kzx .badge{background:#e3202c;color:#fff}',
    'html.kzx .tile h2{color:#c9141f}',
    'html.kzx .tile:nth-child(even) h2{color:#0f7a36}',
    'html.kzx .tile .play{background:linear-gradient(#ff7a80,#d6121f);color:#fff;text-shadow:0 2px 0 #1b1b2f}',
    'html.kzx .tile:nth-child(even) .play{background:linear-gradient(#6fe08e,#138a3d)}',
    '.kzx-art{display:block;width:100%;height:100%}'
  ];

  function santaTile(main) {
    var a = document.createElement('a');
    a.className = 'tile kzx-santa'; a.href = 'santa-punch/';
    a.innerHTML = '<div class="shot"><canvas class="kzx-art" width="640" height="360" role="img" aria-label="Santa Punch: a round Santa and a big leather boxing glove"></canvas><span class="badge">🎅 New!</span></div>' +
      '<div class="body"><h2>Santa Punch</h2><p>Santa ate too many mince pies. Punch him slim with one giant glove. Ho ho ho!</p><span class="play">▶ Play</span></div>';
    if (SANTA_PUNCH_FIRST) main.insertBefore(a, main.firstElementChild); else main.appendChild(a);
    var c = a.querySelector('canvas').getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#0b4a31'); g.addColorStop(1, '#1a8a5a'); c.fillStyle = g; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#eef6ff'; c.fillRect(0, 300, 640, 60);
    for (var i = 0; i < 60; i++) { el(c, (i * 137) % 640, (i * 71) % 300, 2 + i % 3, 2 + i % 3); paint(c, 'rgba(255,255,255,.7)'); }
    el(c, 235, 215, 112, 105); paint(c, '#e3202c', 7);
    c.beginPath(); c.rect(125, 224, 220, 30); paint(c, '#2a2020', 6);
    c.beginPath(); c.rect(213, 219, 44, 40); paint(c, '#ffd23f', 5);
    el(c, 235, 100, 52, 48); paint(c, '#ffd2a8', 6);
    c.beginPath(); c.ellipse(235, 106, 60, 74, 0, 0, Math.PI); c.closePath(); paint(c, '#fff', 6);
    [213, 257].forEach(function (x) { el(c, x, 90, 7, 9); paint(c, OL); });
    el(c, 235, 108, 15, 14); paint(c, '#ff8f8f', 5);
    X.hat(c, 235, 62, 112, 0.06, 0);
    X.glove(c, 470, 214, 3.9, -0.35);
  }

  /* The one light-leather glove (also used by the arcade tile). */
  X.glove = function (c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    el(c, -15.5, -6, 7.5, 11.5, -0.5); paint(c, '#cf9a5e', 2.4);
    el(c, 0, -14, 18, 21); paint(c, '#e6bd84', 2.4);
    el(c, -6, -24, 4.5, 8, 0.4); paint(c, 'rgba(255,255,255,.5)');
    c.beginPath(); c.rect(-13, 4, 26, 18); paint(c, '#c88f52', 2.4);
    line(c, [[-9, 10], [9, 10]], '#fff3da', 2); line(c, [[-9, 16], [9, 16]], '#fff3da', 2);
    c.restore();
  };

  function decorate() {
    var style = document.createElement('style');
    var main = document.querySelector('main');
    var arcade = !!(main && main.querySelector('a.tile'));
    var extra = /protein-punch/.test(location.pathname) ? [      // colours only: Brad's game is unchanged
      'html.kzx,html.kzx body{background:#0f5c36}',
      'html.kzx header,html.kzx header p,html.kzx #status,html.kzx #back{color:#fff}',
      'html.kzx header h1,html.kzx #start h1{color:#ff3b45;text-shadow:2px 2px 0 #fff,3px 3px 0 #1fa34a}',
      'html.kzx #tray{background:repeating-linear-gradient(135deg,#fff 0 22px,#ffe1e4 22px 44px)}',
      'html.kzx #btn-outfit{background:#7be39a}'
    ] : [];
    style.textContent = CSS.concat(arcade ? ARCADE_CSS : [], extra).join('\n');
    document.head.appendChild(style);
    var isSanta = /santa-punch/.test(location.pathname);
    if (arcade) {
      santaTile(main);
      var h1 = document.querySelector('header h1');
      if (h1) pinHat(h1, 70, 'calc(50% - 4em)', '-0.35em', -0.45);
      var tag = document.querySelector('header .tag'); if (tag) pinHat(tag, 30, 'calc(100% - 28px)', '-30px', 0.35);
      var sizes = [62, 40, 52, 34, 58, 44, 36, 60, 48, 38, 54];
      Array.prototype.forEach.call(main.querySelectorAll('.tile .shot'), function (shot, i) {
        var s = sizes[i % sizes.length];
        pinHat(shot, s, 'calc(100% - ' + s * 1.5 + 'px)', '-6px', i % 2 ? 0.3 : -0.15);   // top right, clear of the badge
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), carry);
    if (!isSanta) overlay();            // Santa Punch already draws its own lights and snow
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate);
  else decorate();
})();
