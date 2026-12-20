/* Wander Wagon: an original family trip game for little kids.
   A map with the family van and five trips. Each trip has three
   activities, each worth a star, then a family postcard.
   No reading needed, no timers, no wrong answers, no network, no ads. */
(function () {
  'use strict';
  var P = window.Play, A = window.TripArt, NS = 'http://www.w3.org/2000/svg';
  function $(id) { return document.getElementById(id); }
  var svg = $('stage'), wrap = $('wrap');
  var L = { bg: $('bg'), scene: $('scene'), top: $('top') };
  var ORDER = ['dad', 'mom', 'brother', 'sister', 'pup'];
  var HAND = { dad: [62, -112], mom: [59, -106], brother: [48, -87], sister: [40, -72], pup: [0, -66] };

  /* ---------- Timing that stops when the scene changes ---------- */
  var gen = 0;
  function later(fn, ms) { var g = gen; return setTimeout(function () { if (g === gen) fn(); }, ms); }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
  function easeIn(k) { return k * k; }
  function lin(k) { return k; }
  function tween(ms, step, done, e) {
    var g = gen, t0 = performance.now(); e = e || ease;
    function f(now) {
      if (g !== gen) return;
      var k = Math.min(1, (now - t0) / ms);
      step(e(k), k);
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    }
    requestAnimationFrame(f);
  }
  function loop(fn) {
    var g = gen, t0 = performance.now(), last = t0;
    function f(now) {
      if (g !== gen) return;
      var dt = Math.min(50, now - last) / 1000; last = now;
      if (fn((now - t0) / 1000, dt) !== false) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  /* ---------- SVG helpers ---------- */
  function add(parent, html, cls) {
    var g = document.createElementNS(NS, 'g');
    if (cls) g.setAttribute('class', cls);
    if (html) g.innerHTML = html;
    parent.appendChild(g); return g;
  }
  function at(g, x, y, s, r) {
    g.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' +
      (r ? ' rotate(' + (+r).toFixed(1) + ')' : '') + (s !== undefined && s !== 1 ? ' scale(' + s + ')' : ''));
  }
  /* A positioned group (moved with at) holding an inner group (animated with CSS) */
  function put(parent, x, y, html, cls, s) {
    var o = add(parent, ''); at(o, x, y, s); o.inner = add(o, html, cls || ''); return o;
  }
  function pathEl(parent, d, attrs) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none');
    for (var k in attrs) p.setAttribute(k, attrs[k]);
    parent.appendChild(p); return p;
  }
  function restart(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  function toClient(x, y) { return P.clientPoint(svg, x, y); }
  function fromClient(x, y) { return P.svgPoint(svg, x, y); }
  function sparkAt(x, y, n, cols) { var c = toClient(x, y); P.burst(c.x, c.y, n || 10, cols); }
  function hitCircle(r) { return '<circle r="' + r + '" fill="#FFFFFF" fill-opacity="0"/>'; }
  function hitRect(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#FFFFFF" fill-opacity="0"/>'; }
  function ring(x, y, r) { return put(L.scene, x, y, '<circle r="' + r + '" fill="#FFFFFF" fill-opacity=".18" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="18 14"/>', 'pulse-ring'); }
  function bigText(t, x, y, size) {
    return put(L.top, x, y, '<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="' + (size || 220) + '" font-weight="800" fill="#FFFFFF" stroke="#7A5C8E" stroke-width="14" paint-order="stroke" font-family="ui-rounded, \'Arial Rounded MT Bold\', system-ui, sans-serif">' + t + '</text>', 'pop-in no-hit');
  }
  function tapOnce(g, fn) { P.onTap(g, function () { fn(); }); g.classList.add('tap-target'); }
  /* Moving targets (bubbles, shooting stars) react on touch-down, so they can't slip away mid-tap */
  function tapDown(g, fn) { g.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(); }); g.classList.add('tap-target'); }

  /* Little happy sounds for each family member. No words, no voices. */
  function voice(who) {
    var S = P.Sound;
    if (who === 'pup') { S.tone(880, .07, 'square', .05); S.tone(1180, .09, 'square', .05, .09); return; }
    var f = { dad: 294, mom: 440, brother: 523, sister: 659 }[who];
    S.tone(f, .12, 'triangle', .15); S.tone(f * 1.5, .18, 'triangle', .12, .1);
  }

  /* ---------- The family ---------- */
  function member(layer, who, outfit, x, y, s, idleCls) {
    var g = add(layer, '', 'member');
    at(g, x, y, s);
    var idle = add(g, '', idleCls || 'idle');
    idle.style.animationDelay = (-Math.random() * 2.5).toFixed(2) + 's';
    var inner = add(idle, A.person(who, outfit, 'stand'));
    return { who: who, g: g, idle: idle, inner: inner, outfit: outfit, pose: 'stand', x: x, y: y, s: s };
  }
  function family(layer, outfit, spots, scale, idleCls) {
    var F = {};
    ORDER.forEach(function (who) {
      if (!spots[who]) return;
      var sp = spots[who], m = member(layer, who, outfit, sp[0], sp[1], sp[2] || scale || 1, idleCls);
      F[who] = m;
      P.onTap(m.g, function () { cheer(m); });
    });
    return F;
  }
  function headY(m) { return m.y - A.HT[m.who] * m.s; }
  function midY(m) { return m.y - A.HT[m.who] * m.s * .5; }
  function setPose(m, pose) { if (m.pose === pose) return; m.pose = pose; m.inner.innerHTML = A.person(m.who, m.outfit, pose); }
  function cheer(m, ms, quiet) {
    setPose(m, 'cheer'); restart(m.inner, 'jump');
    if (!quiet) voice(m.who);
    clearTimeout(m.t); var g = gen;
    m.t = setTimeout(function () { if (g === gen) setPose(m, 'stand'); }, ms || 1100);
  }
  function cheerAll(F, ms) {
    var i = 0;
    Object.keys(F).forEach(function (k) {
      (function (m, d) { later(function () { cheer(m, ms || 1600, d > 1); }, d * 110); })(F[k], i++);
    });
  }
  function anyone(F) { var k = Object.keys(F); return F[k[Math.floor(Math.random() * k.length)]]; }

  /* ---------- Screens ---------- */
  var cur = null, step = 0, driving = false, partyShown = false;
  var stamps = P.Store.get('trip.stamps', {});

  function fade(fn) {
    wrap.classList.add('fading');
    setTimeout(function () {
      gen++; P.clearHint();
      L.scene.innerHTML = ''; L.top.innerHTML = '';
      fn();
      requestAnimationFrame(function () { wrap.classList.remove('fading'); });
    }, 270);
  }
  function scene(bgKey, sky) {
    L.bg.innerHTML = A.bg(bgKey);
    wrap.style.backgroundColor = sky;
  }

  /* Top bar: van button back to the map, stars or stamps, grown-up corner */
  function topbar(mode) {
    var tb = $('topbar'); tb.innerHTML = '';
    if (mode === 'trip') {
      var b = P.el('button', 'icon-btn');
      b.setAttribute('aria-label', 'Drive back to the map');
      b.innerHTML = '<svg viewBox="-160 -110 320 220">' + A.pic('van', 300, 200) + '</svg>';
      P.onTap(b, function () { P.sfx.beep(); goMap(); });
      tb.appendChild(b);
    }
    tb.appendChild(P.el('div', 'spacer'));
    var mid = P.el('div', mode === 'trip' ? 'tstars' : 'stamps');
    if (mode === 'trip') {
      for (var i = 0; i < 3; i++) {
        mid.innerHTML += '<svg class="tstar" id="tstar' + i + '" viewBox="-36 -36 72 72"><path d="' + A.star5(32) + '" fill="#FFFFFF" fill-opacity=".45" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/></svg>';
      }
    } else {
      Object.keys(TRIPS).forEach(function (id) {
        mid.innerHTML += '<svg class="stamp-mini' + (stamps[id] ? ' on' : '') + '" viewBox="-100 -100 200 200">' + A.pic(TRIPS[id].pin, 180, 180) + '</svg>';
      });
    }
    tb.appendChild(mid);
    tb.appendChild(P.el('div', 'spacer'));
    var corner = P.el('div'); tb.appendChild(corner);
    P.parentCorner(corner, [{ label: 'Clear the trip stamps on the map', fn: function () { stamps = {}; P.Store.set('trip.stamps', stamps); partyShown = false; goMap(); } }]);
  }
  function fillStar(i) {
    var s = $('tstar' + i); if (!s) return;
    s.innerHTML = '<path d="' + A.star5(32) + '" fill="url(#gold)" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>';
    restart(s, 'on');
    var r = s.getBoundingClientRect(); P.burst(r.left + r.width / 2, r.top + r.height / 2, 10);
  }

  /* ---------- The map ---------- */
  var START = { x: 300, y: 655 };
  var TRIPS = {
    beach:      { pin: 'pin-beach',      x: 430, y: 170, road: 'M300 655 C 430 560, 270 380, 430 265', outfit: 'swim',  sky: '#BDEBFF' },
    waterpark:  { pin: 'pin-waterpark',  x: 790, y: 150, road: 'M300 655 C 520 600, 580 330, 790 245', outfit: 'swim',  sky: '#C6EDFF' },
    playground: { pin: 'pin-playground', x: 1060, y: 320, road: 'M300 655 C 620 660, 820 430, 1060 415', outfit: 'play', sky: '#C9F0FF' },
    themepark:  { pin: 'pin-themepark',  x: 640, y: 460, road: 'M300 655 C 420 640, 520 600, 640 555', outfit: 'play', sky: '#D8F1FF' },
    space:      { pin: 'pin-space',      x: 980, y: 560, road: 'M300 655 C 520 750, 790 740, 980 655', outfit: 'space', sky: '#C2B6FF' }
  };

  function goMap() {
    driving = false;
    fade(function () {
      cur = null; P.Music.setLevel(0);
      topbar('map');
      scene('bg-map', '#8BDC7C');
      var roads = add(L.scene, ''), roadEls = {};
      Object.keys(TRIPS).forEach(function (id) {
        var d = TRIPS[id].road;
        pathEl(roads, d, { stroke: '#E5CB8E', 'stroke-width': 58, 'stroke-linecap': 'round' });
      });
      Object.keys(TRIPS).forEach(function (id) {
        var d = TRIPS[id].road;
        roadEls[id] = pathEl(roads, d, { stroke: '#FFF1CF', 'stroke-width': 46, 'stroke-linecap': 'round' });
      });
      Object.keys(TRIPS).forEach(function (id) {
        pathEl(roads, TRIPS[id].road, { stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-dasharray': '16 16', 'stroke-linecap': 'round' });
      });
      put(L.scene, 112, 600, A.pic('home', 200, 200));
      Object.keys(TRIPS).forEach(function (id, i) {
        var T = TRIPS[id];
        var pinG = put(L.scene, T.x, T.y, hitCircle(105) + A.pic(T.pin, 180, 180), 'throb');
        pinG.inner.style.animationDelay = (i * .3) + 's';
        if (stamps[id]) put(pinG, 62, -62, A.pic('stamp', 70, 70), 'pop-in');
        tapOnce(pinG, function () { drive(id, roadEls[id], pinG); });
      });
      var van = put(L.scene, START.x, START.y, '<g transform="translate(0 -70)">' + A.pic('van', 230, 153) + '</g>' + hitRect(-120, -150, 240, 160), '', 1);
      van.inner.classList.add('tap-target');
      P.onTap(van, function () { if (driving) return; P.sfx.beep(); restart(van.inner, 'jump'); });
      L.van = van;
      var done = Object.keys(TRIPS).filter(function (k) { return stamps[k]; }).length;
      if (done === 5 && !partyShown) {
        partyShown = true;
        later(function () { P.confetti(120); P.Music.celebrate(); P.sfx.yay(); restart(van.inner, 'jump'); }, 500);
      }
    });
  }

  function drive(id, road, pinG) {
    if (driving) return;
    driving = true;
    P.sfx.beep(); P.sfx.tap();
    var van = L.van, len = road.getTotalLength(), lastPuff = 0;
    restart(pinG.inner, 'bounce');
    tween(2600, function (e) {
      var a = road.getPointAtLength(e * len), b = road.getPointAtLength(Math.min(len, e * len + 3));
      var dx = b.x - a.x, dy = b.y - a.y, flip = dx < -.4;
      var ang = Math.atan2(dy, Math.abs(dx) || .001) * 180 / Math.PI;
      ang = Math.max(-20, Math.min(20, ang));
      van.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ') rotate(' + (flip ? -ang : ang).toFixed(1) + ') scale(' + (flip ? -1 : 1) + ' 1)');
      if (e - lastPuff > .08 && e < .95) {
        lastPuff = e;
        var puff = put(L.scene, a.x - (flip ? -100 : 100) * Math.cos(ang * Math.PI / 180), a.y - 20, '<circle r="16" fill="#FFFFFF" opacity=".8"/>', 'float-up');
        later(function () { puff.remove(); }, 1500);
      }
    }, function () {
      P.sfx.sparkle(); sparkAt(TRIPS[id].x, TRIPS[id].y, 14);
      later(function () { startTrip(id); }, 450);
    }, ease);
  }

  /* ---------- A trip: three activities, then a postcard ---------- */
  function startTrip(id, from) {
    cur = id; step = Math.max(0, Math.min(2, from || 0)); P.Music.setLevel(step);
    fade(function () { topbar('trip'); for (var i = 0; i < step; i++) fillStar(i); runAct(); });
  }
  function runAct() {
    var T = TRIPS[cur], fired = false, g = gen;
    ACTS[cur][step](T, function () {
      if (fired || g !== gen) return;
      fired = true; actDone();
    });
  }
  function actDone() {
    P.clearHint();
    fillStar(step);
    step++;
    P.Music.setLevel(step);
    P.sfx.yay();
    if (step < 3) later(function () { fade(runAct); }, 1700);
    else later(postcard, 1500);
  }

  function postcard() {
    fade(function () {
      var T = TRIPS[cur], space = cur === 'space';
      scene(space ? 'bg-space' : 'bg-' + cur, T.sky);
      if (space) put(L.scene, 600, 1180, A.pic('planet-2', 1100, 1100));
      var F = family(L.scene, T.outfit, { dad: [380, 690], mom: [510, 690], brother: [635, 690], sister: [745, 690], pup: [850, 694] }, .9, space ? 'floaty' : 'idle');
      add(L.top, '<path fill-rule="evenodd" fill="#FFFFFF" d="M0 0 H1200 V800 H0 Z M36 36 H1164 V700 H36 Z"/>' +
        '<rect x="36" y="36" width="1128" height="664" fill="none" stroke="#F1E6F5" stroke-width="4"/>' +
        '<rect x="500" y="8" width="200" height="48" rx="6" fill="#FFE48A" opacity=".85" transform="rotate(-3 600 32)"/>');
      put(L.top, 110, 750, A.pic(T.pin, 84, 84));
      for (var s = 0; s < 3; s++) put(L.top, 230 + s * 70, 750, '<path d="' + A.star5(28) + '" fill="url(#gold)" stroke="#E0A100" stroke-width="3" stroke-linejoin="round"/>');
      later(function () {
        P.flash(); P.sfx.shutter();
        later(function () { P.confetti(90); P.Music.celebrate(); cheerAll(F, 2200); }, 300);
      }, 500);
      stamps[cur] = true; P.Store.set('trip.stamps', stamps);
      later(function () {
        var again = put(L.top, 960, 750, hitCircle(50) + '<circle r="44" fill="#FFD23F" stroke="#E0A100" stroke-width="5"/>' +
          '<path d="M18 -16 A24 24 0 1 0 22 10" stroke="#7A5C8E" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M8 -30 L26 -16 L6 -4 Z" fill="#7A5C8E"/>', 'pop-in');
        tapOnce(again, function () { P.sfx.tap(); startTrip(cur); });
        var home = put(L.top, 1090, 750, hitCircle(54) + '<circle r="48" fill="#BFF3FF" stroke="#2EC4B6" stroke-width="5"/><g transform="translate(0 4)">' + A.pic('van', 78, 52) + '</g>', 'pop-in');
        home.id = 'postcard-home';
        later(function () { home.inner.classList.remove('pop-in'); home.inner.classList.add('throb'); }, 500);
        tapOnce(home, function () { P.sfx.beep(); goMap(); });
      }, 1800);
    });
  }

  /* =========================== BEACH =========================== */
  var BEACH_FAM = { dad: [120, 765], mom: [235, 765], brother: [340, 765], sister: [430, 765], pup: [515, 768] };

  function actCastle(T, done) {
    scene('bg-beach', T.sky);
    var F = family(L.scene, 'swim', BEACH_FAM, .72);
    var spot = { x: 850, y: 660 };
    var spotRing = put(L.scene, spot.x, spot.y, '<ellipse rx="160" ry="42" fill="#FFFFFF" fill-opacity=".25" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="18 14"/>', 'pulse-ring');
    var castle = put(L.scene, spot.x, spot.y - 140, '');
    var bucket = put(L.scene, 1095, 700, hitCircle(90) + A.pic('sand-bucket', 160, 160), 'throb');
    var lvl = 0;
    function target() { return toClient(spot.x, spot.y - 50); }
    P.makeDraggable(bucket, function () {
      if (lvl >= 3) return null;
      return { html: A.ghost('sand-bucket'), size: 150, onEnd: function (x, y) {
        var p = fromClient(x, y);
        if (Math.abs(p.x - spot.x) < 210 && p.y > spot.y - 280 && p.y < spot.y + 120) { grow(); return 'consume'; }
      } };
    });
    function grow() {
      lvl++;
      if (lvl === 1) spotRing.remove();
      castle.inner.innerHTML = A.pic('castle-' + lvl, 360, 300);
      restart(castle.inner, 'pop-in');
      P.sfx.drop(); P.sfx.whoosh();
      sparkAt(spot.x, spot.y - 60, 14, ['#FFE3A3', '#F5C46A', '#FFFFFF', '#FF6FAE']);
      cheer(anyone(F));
      if (lvl === 3) { P.clearHint(); bucket.inner.classList.remove('throb'); later(function () { cheerAll(F); done(); }, 700); }
      else P.hint(bucket, target, 4500);
    }
    P.hint(bucket, target, 3500);
  }

  function actShells(T, done) {
    scene('bg-beach', T.sky);
    var F = family(L.scene, 'swim', BEACH_FAM, .72);
    var pail = put(L.scene, 625, 715, A.pic('shell-pail', 150, 150));
    var spots = [[760, 560], [985, 600], [1110, 705], [850, 745], [1080, 520], [700, 660]], got = 0, need = 6;
    spots.forEach(function (s, i) {
      var sh = put(L.scene, s[0], s[1], hitCircle(62) + A.pic('shell-' + (i % 3 + 1), 100, 100) +
        '<path class="twinkle" d="' + A.star5(13) + '" transform="translate(36 -36)" fill="#FFFFFF"/>' +
        '<path class="twinkle" style="animation-delay:-.8s" d="' + A.star5(9) + '" transform="translate(-38 -18)" fill="#FFFFFF"/>', 'throb');
      sh.inner.style.animationDelay = (-i * .3) + 's';
      tapOnce(sh, function () {
        if (sh.taken) return; sh.taken = true;
        P.sfx.sparkle(); sparkAt(s[0], s[1], 8);
        tween(750, function (e, k) {
          at(sh, s[0] + (625 - s[0]) * k, s[1] + (690 - s[1]) * k - Math.sin(k * Math.PI) * 170, 1 - .5 * k);
        }, function () {
          sh.remove(); got++;
          restart(pail.inner, 'bounce'); P.sfx.drop();
          cheer(F[ORDER[got % 5]]);
          if (got === need) later(function () { cheerAll(F); done(); }, 400);
        }, lin);
      });
    });
  }

  function actBall(T, done) {
    scene('bg-beach', T.sky);
    var F = family(L.scene, 'swim', { dad: [220, 765], mom: [420, 765], brother: [620, 765], sister: [800, 765], pup: [975, 768] }, .8);
    var idx = 0, passes = 0, busy = false;
    function rest(i) { var m = F[ORDER[i]]; return { x: m.x, y: headY(m) - 70 }; }
    var p0 = rest(0);
    var ball = put(L.scene, p0.x, p0.y, hitCircle(75) + A.pic('beach-ball', 120, 120), 'throb');
    tapOnce(ball, function () {
      if (busy) return; busy = true;
      var from = rest(idx); idx = (idx + 1) % 5; var to = rest(idx);
      P.sfx.boing();
      ball.inner.classList.remove('throb');
      tween(950, function (e, k) {
        at(ball, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 260, 1, k * 540);
      }, function () {
        busy = false; passes++;
        cheer(F[ORDER[idx]]); P.sfx.pop();
        ball.inner.classList.add('throb');
        if (passes === 6) { busy = true; later(function () { cheerAll(F); done(); }, 500); }
      }, lin);
    });
  }

  /* ========================= WATER PARK ========================= */
  function waterFront(y) {
    var g = add(L.scene, '<rect x="0" y="' + y + '" width="1200" height="' + (800 - y) + '" fill="#2DB8E0" fill-opacity=".55"/>' +
      '<path d="M0 ' + y + ' q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" stroke="#FFFFFF" stroke-width="6" fill="none" opacity=".75"/>', 'no-hit');
    return g;
  }
  function splash(x, y, n) {
    for (var i = 0; i < (n || 12); i++) {
      (function () {
        var a = -Math.PI * (.15 + Math.random() * .7), sp = 120 + Math.random() * 160;
        var d = put(L.top, x, y, '<circle r="' + (6 + Math.random() * 8).toFixed(1) + '" fill="#BFF3FF" stroke="#FFFFFF" stroke-width="2"/>');
        tween(700, function (e, k) {
          at(d, x + Math.cos(a) * sp * k, y + Math.sin(a) * sp * k + 300 * k * k, 1 - .5 * k);
        }, function () { d.remove(); }, lin);
      })();
    }
  }

  function actSlide(T, done) {
    scene('bg-waterpark', T.sky);
    var S = add(L.scene, '');
    S.innerHTML = '<path d="M165 250 V640 M305 250 V640" stroke="#B07CFF" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M96 270 V640 M134 270 V640" stroke="#FFFFFF" stroke-width="8"/>' +
      [300, 350, 400, 450, 500, 550, 600].map(function (y) { return '<path d="M96 ' + y + ' H134" stroke="#FFFFFF" stroke-width="7"/>'; }).join('') +
      '<rect x="120" y="232" width="220" height="26" rx="13" fill="#FFD23F"/><path d="M130 232 V196 M330 232 V196 M130 200 H330" stroke="#FFFFFF" stroke-width="6"/>';
    var d = 'M300 252 C 470 240, 570 300, 480 380 S 330 500, 520 560 S 800 560, 930 668';
    var probe = pathEl(S, d, { stroke: 'none' }), len = probe.getTotalLength();
    [.3, .52, .74].forEach(function (f) {
      var p = probe.getPointAtLength(f * len);
      pathEl(S, 'M' + p.x.toFixed(1) + ' ' + (p.y + 30).toFixed(1) + ' V640', { stroke: '#B07CFF', 'stroke-width': 14, 'stroke-linecap': 'round' });
    });
    pathEl(S, d, { stroke: '#E0458F', 'stroke-width': 78, 'stroke-linecap': 'round' });
    pathEl(S, d, { stroke: 'url(#tp-tube)', 'stroke-width': 64, 'stroke-linecap': 'round' });
    pathEl(S, d, { stroke: '#BFF3FF', 'stroke-width': 18, 'stroke-dasharray': '26 18', 'stroke-linecap': 'round', 'class': 'flow', opacity: '.8' });
    var swim = add(L.scene, '');
    waterFront(690);
    var watch = family(L.scene, 'swim', { mom: [1020, 615], pup: [1120, 620] }, .6);
    var riders = add(L.scene, '');
    var queue = ['sister', 'brother', 'dad'], n = 0, busy = false, rider = null, rr = null;
    function next() {
      var who = queue[n];
      var me = rider = member(riders, who, 'swim', 285, 247, .62);
      restart(rider.inner, 'pop-in');
      rr = ring(285, 247 - A.HT[who] * .62 / 2, 80);
      tapOnce(me.g, function () { if (me === rider && !me.slid) { me.slid = true; go(); } });
    }
    function go() {
      if (busy) return; busy = true;
      rr.remove(); setPose(rider, 'cheer'); voice(rider.who);
      P.sfx.whoosh();
      var m = rider;
      tween(2300, function (e) {
        var a = probe.getPointAtLength(e * len), b = probe.getPointAtLength(Math.min(len, e * len + 3));
        var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        at(m.g, a.x, a.y + 14, .62, Math.max(-25, Math.min(25, ang * .35)));
      }, function () {
        P.sfx.water(); splash(930, 690, 16); sparkAt(930, 680, 10, ['#BFF3FF', '#FFFFFF', '#5FD0F0']);
        var x = 800 + n * 110;
        swim.appendChild(m.g);
        at(m.g, x, 770, .62); m.x = x; m.y = 770;
        restart(m.inner, 'jump');
        P.onTap(m.g, function () { cheer(m); });
        n++; busy = false;
        cheer(watch.mom, 1200, true);
        if (n === 3) later(function () { cheerAll(watch); done(); }, 700);
        else later(next, 700);
      }, easeIn);
    }
    next();
  }

  function actBucket(T, done) {
    scene('bg-waterpark', T.sky);
    add(L.scene, '<path d="M760 640 V170 M1040 640 V170" stroke="#FF6FAE" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="M760 420 L1040 300 M760 300 L1040 420" stroke="#FF6FAE" stroke-width="10"/>' +
      '<rect x="736" y="150" width="328" height="28" rx="14" fill="#B07CFF"/>' +
      '<path d="M1210 96 H900 V128" stroke="#8E99A8" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    var F = family(L.scene, 'swim', { mom: [790, 715], dad: [890, 720], brother: [980, 720], sister: [1060, 720], pup: [1140, 722] }, .62);
    waterFront(700);
    var bucket = put(L.scene, 900, 250, hitRect(-130, -120, 260, 240) + A.pic('big-bucket', 220, 200));
    bucket.classList.add('tap-target');
    var meter = add(L.scene, '');
    for (var i = 0; i < 3; i++) meter.innerHTML += '<path id="drop' + i + '" d="M0 -26 C14 -8 20 4 20 12 A20 20 0 0 1 -20 12 C-20 4 -14 -8 0 -26 Z" transform="translate(680 ' + (240 + i * 64) + ')" fill="#FFFFFF" fill-opacity=".5" stroke="#1FA8E0" stroke-width="5"/>';
    var rr = ring(900, 250, 140);
    var fills = 0, busy = false;
    tapOnce(bucket, function () {
      if (busy) return; busy = true;
      if (rr) { rr.remove(); rr = null; }
      var drop = put(L.top, 900, 140, '<path d="M0 -20 C11 -6 16 3 16 9 A16 16 0 0 1 -16 9 C-16 3 -11 -6 0 -20 Z" fill="#5FD0F0" stroke="#FFFFFF" stroke-width="3"/>');
      P.sfx.water();
      tween(380, function (e) { at(drop, 900, 140 + 60 * e); }, function () {
        drop.remove();
        var m = $('drop' + (2 - fills)); if (m) m.setAttribute('fill', '#5FD0F0'), m.setAttribute('fill-opacity', '1');
        fills++;
        restart(bucket.inner, 'jiggle'); P.sfx.drop();
        if (fills < 3) { busy = false; return; }
        later(tip, 350);
      }, easeIn);
    });
    function tip() {
      P.sfx.whoosh();
      tween(650, function (e) { at(bucket, 900, 250, 1, 130 * e); }, function () {
        P.sfx.water(); later(P.sfx.water, 250); later(P.sfx.water, 500);
        for (var k = 0; k < 46; k++) {
          (function (k) {
            later(function () {
              var x0 = 830 + Math.random() * 60, y0 = 300 + Math.random() * 30, x1 = 760 + Math.random() * 420;
              var d = put(L.top, x0, y0, '<ellipse rx="' + (8 + Math.random() * 10).toFixed(1) + '" ry="' + (12 + Math.random() * 12).toFixed(1) + '" fill="#8FE6FA" stroke="#FFFFFF" stroke-width="2" opacity=".9"/>');
              tween(600 + Math.random() * 300, function (e, q) { at(d, x0 + (x1 - x0) * q, y0 + 420 * q * q); }, function () { d.remove(); }, lin);
            }, k * 22);
          })(k);
        }
        later(function () { cheerAll(F, 2000); splash(960, 700, 18); }, 350);
        later(function () { tween(900, function (e) { at(bucket, 900, 250, 1, 130 * (1 - e)); }); done(); }, 1300);
      }, easeIn);
    }
  }

  function actFountains(T, done) {
    scene('bg-waterpark', T.sky);
    var F = family(L.scene, 'swim', { dad: [700, 605], mom: [815, 605], brother: [925, 605], sister: [1015, 605], pup: [1105, 608] }, .56);
    waterFront(690);
    var cols = ['#FF6FAE', '#FFD23F', '#9BE38E', '#B98CF2', '#FF9A5C'], on = 0;
    [140, 340, 540, 740, 940].forEach(function (x, i) {
      var y = 730;
      var jet = add(L.scene, ''); at(jet, x, y);
      var col = add(jet, '');
      var noz = add(jet, hitRect(-70, -320, 140, 360) + '<ellipse rx="40" ry="14" fill="#FFFFFF"/><ellipse rx="26" ry="8" fill="' + cols[i] + '"/>');
      var rr = put(jet, 0, 0, '<ellipse rx="56" ry="20" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="12 10"/>', 'pulse-ring');
      noz.classList.add('tap-target');
      var lit = false;
      P.onTap(noz, function () {
        if (lit) { restart(col, 'jiggle'); P.sfx.water(); return; }
        lit = true; rr.remove(); on++;
        P.sfx.water(); P.sfx.pop();
        tween(500, function (e) {
          var h = 280 * e;
          col.innerHTML = '<path d="M-16 0 Q-24 ' + (-h / 2) + ' -10 ' + (-h) + ' Q0 ' + (-h - 22) + ' 10 ' + (-h) + ' Q24 ' + (-h / 2) + ' 16 0 Z" fill="url(#tp-jet)" stroke="#FFFFFF" stroke-width="3"/>' +
            '<circle cx="-26" cy="' + (-h + 6) + '" r="9" fill="' + cols[i] + '" opacity=".85"/><circle cx="26" cy="' + (-h + 14) + '" r="8" fill="#FFFFFF"/><circle cx="0" cy="' + (-h - 26) + '" r="10" fill="' + cols[i] + '" opacity=".85"/>';
        }, function () { col.classList.add('spurt'); sparkAt(x, y - 280, 8, [cols[i], '#FFFFFF', '#BFF3FF']); }, easeOut);
        cheer(F[ORDER[i]]);
        if (on === 5) later(function () { cheerAll(F); done(); }, 800);
      });
    });
  }

  /* ========================= PLAYGROUND ========================= */
  function actSwing(T, done) {
    scene('bg-playground', T.sky);
    var F = family(L.scene, 'play', { dad: [180, 750], mom: [300, 750], brother: [900, 750], pup: [1020, 754] }, .72);
    put(L.scene, 600, 480, A.pic('swing-frame', 600, 400));
    var swing = add(L.scene, '');
    swing.innerHTML = hitRect(-90, 0, 180, 420) +
      '<path d="M-40 0 V280 M40 0 V280" stroke="#7A5C8E" stroke-width="6" stroke-dasharray="10 6"/>' +
      '<g transform="translate(0 280)">' + A.person('sister', 'play', 'sit') + '</g>' +
      '<rect x="-58" y="276" width="116" height="18" rx="9" fill="#FF9A3C"/>';
    swing.classList.add('tap-target');
    var rr = ring(600, 540, 110);
    var amp = 4, pushes = 0, finished = false;
    at(swing, 600, 304, 1, 0);
    loop(function (t, dt) {
      amp = Math.max(4, amp * (1 - .07 * dt));
      at(swing, 600, 304, 1, amp * Math.sin(t * 2.6));
    });
    P.onTap(swing, function () {
      if (rr) { rr.remove(); rr = null; }
      amp = Math.min(42, amp + 10); pushes++;
      P.sfx.whoosh(); voice('sister');
      cheer(pushes % 2 ? F.dad : F.mom, 900, true);
      if (pushes === 4 && !finished) { finished = true; later(function () { cheerAll(F); done(); }, 1400); }
    });
  }

  function actSeesaw(T, done) {
    scene('bg-playground', T.sky);
    var F = family(L.scene, 'play', { dad: [85, 752], mom: [195, 752], pup: [1070, 756] }, .72);
    var all = add(L.scene, '');
    var base = put(all, 600, 640, A.pic('seesaw-base', 160, 120));
    var plank = add(all, A.pic('seesaw-plank', 640, 427));
    var bro = put(all, 0, 0, A.person('brother', 'play', 'sit'));
    var sis = put(all, 0, 0, A.person('sister', 'play', 'sit'));
    add(all, hitRect(300, 400, 600, 330), '');
    all.classList.add('tap-target');
    var a = -12, target = -12, taps = 0, busy = false;
    var PV = { x: 600, y: 594 };
    function draw() {
      var rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
      at(plank, PV.x, PV.y, 1, a);
      at(bro, PV.x - 250 * c + 16 * s, PV.y - 250 * s - 16 * c);
      at(sis, PV.x + 250 * c + 16 * s, PV.y + 250 * s - 16 * c);
    }
    draw();
    var rr = ring(600, 560, 120);
    P.onTap(all, function () {
      if (busy) return; busy = true;
      if (rr) { rr.remove(); rr = null; }
      var from = a; target = target > 0 ? -14 : 14;
      var up = target > 0 ? bro : sis;
      P.sfx.boing();
      tween(520, function (e) { a = from + (target - from) * e; draw(); }, function () {
        busy = false; taps++;
        restart(up.inner, 'jump'); voice(up === bro ? 'brother' : 'sister');
        P.sfx.drop();
        if (taps === 6) { busy = true; later(function () { cheerAll(F); done(); }, 700); }
      }, function (k) { return 1 - Math.pow(1 - k, 2) * Math.cos(k * 6) ; });
    });
  }

  function actBubbles(T, done) {
    scene('bg-playground', T.sky);
    var F = family(L.scene, 'play', { dad: [140, 752], mom: [265, 752], brother: [935, 752], sister: [1045, 752], pup: [1135, 756] }, .72);
    var layer = add(L.scene, ''), list = [], popped = 0, need = 10, spawnT = 0, finished = false;
    put(L.scene, 1045 + 40, 752 - 120, '<path d="M0 0 L30 -50" stroke="#B07CFF" stroke-width="6" stroke-linecap="round"/><circle cx="36" cy="-62" r="16" fill="none" stroke="#B07CFF" stroke-width="5"/>');
    function spawn() {
      var r = 40 + Math.random() * 28;
      var b = { x: 330 + Math.random() * 540, y: 820, r: r, ph: Math.random() * 6, vy: 55 + Math.random() * 40 };
      b.g = put(layer, b.x, b.y, hitCircle(r + 16) + A.pic('bubble', r * 2.2, r * 2.2));
      b.g.classList.add('tap-target');
      tapDown(b.g, function () {
        if (b.dead) return; b.dead = true;
        P.sfx.pop(); sparkAt(b.cx || b.x, b.y, 8, ['#FFFFFF', '#C9B6FF', '#FF9FD0', '#BFF3FF']);
        b.g.remove(); popped++;
        cheer(anyone(F), 900, Math.random() < .5);
        if (popped >= need && !finished) { finished = true; later(function () { cheerAll(F); done(); }, 600); }
      });
      list.push(b);
    }
    loop(function (t, dt) {
      spawnT -= dt;
      var alive = list.filter(function (b) { return !b.dead; });
      if (!finished && spawnT <= 0 && alive.length < 7) { spawn(); spawnT = .75; }
      alive.forEach(function (b) {
        b.y -= b.vy * dt;
        var x = b.x + Math.sin(t * 1.6 + b.ph) * 26;
        at(b.g, x, b.y);
        if (b.y < -80) { b.dead = true; b.g.remove(); }
        b.cx = x;
      });
    });
  }

  /* ========================== SPACE ========================== */
  function actLaunch(T, done) {
    scene('bg-launchpad', T.sky);
    add(L.scene, '<rect x="912" y="260" width="26" height="420" fill="#8E99A8"/>' +
      '<path d="M912 300 L938 340 M938 300 L912 340 M912 380 L938 420 M938 380 L912 420 M912 460 L938 500 M938 460 L912 500 M912 540 L938 580 M938 540 L912 580" stroke="#C9CEDA" stroke-width="5"/>' +
      '<rect x="850" y="330" width="80" height="12" rx="6" fill="#8E99A8"/><rect x="850" y="470" width="80" height="12" rx="6" fill="#8E99A8"/>' +
      '<circle cx="925" cy="252" r="10" fill="#FF3D6E"/>');
    var flame = put(L.scene, 780, 672, '<path d="M-44 0 Q0 190 44 0 Z" fill="url(#tp-flame)"/><path d="M-22 0 Q0 110 22 0 Z" fill="#FFFBD0"/>', 'flicker');
    flame.style.display = 'none';
    var rocket = put(L.scene, 780, 430, A.pic('rocket', 300, 480));
    var F = family(L.scene, 'space', { dad: [110, 765], mom: [230, 765], brother: [340, 765], sister: [430, 765], pup: [515, 768] }, .72);
    var btn = put(L.scene, 1070, 700, hitCircle(100) + '<ellipse cx="0" cy="34" rx="84" ry="22" fill="#7A5C8E"/><rect x="-74" y="-4" width="148" height="42" rx="14" fill="#FFD23F"/>' +
      '<path d="M-60 0 A60 50 0 0 1 60 0 Z" fill="#FF3D6E"/><ellipse cx="-18" cy="-26" rx="18" ry="9" fill="#FFFFFF" opacity=".55"/>', 'throb');
    var count = 3, launching = false, num = null;
    tapOnce(btn, function () {
      if (launching) return;
      restart(btn.inner, 'press');
      if (num) num.remove();
      if (count > 0) {
        P.sfx.beep();
        num = bigText(String(count), 600, 300);
        cheer(F[ORDER[3 - count]], 800, true);
        count--;
      }
      if (count === 0) { launching = true; later(launch, 700); }
    });
    function launch() {
      if (num) num.remove();
      flame.style.display = '';
      P.sfx.whoosh(); later(P.sfx.whoosh, 400);
      cheerAll(F, 2400);
      for (var i = 0; i < 18; i++) {
        (function (i) {
          later(function () {
            var x = 780 + (Math.random() - .5) * 120;
            var p = put(L.scene, x, 690, '<circle r="' + (24 + Math.random() * 20).toFixed(1) + '" fill="#FFFFFF" opacity=".85"/>');
            L.scene.insertBefore(p, rocket);
            var dx = (Math.random() - .5) * 400;
            tween(1200, function (e, k) { at(p, x + dx * k, 690 - 40 * k, 1 + k * 1.5); p.setAttribute('opacity', (1 - k).toFixed(2)); }, function () { p.remove(); }, easeOut);
          }, i * 60);
        })(i);
      }
      tween(900, function (e, k) {
        var j = Math.sin(k * 80) * 5;
        at(rocket, 780 + j, 430); at(flame, 780 + j, 672);
      }, function () {
        P.sfx.whoosh(); sparkAt(780, 680, 14, ['#FFD23F', '#FF6A3D', '#FFFFFF']);
        tween(1900, function (e) {
          var y = 430 - 1100 * e;
          at(rocket, 780, y); at(flame, 780, y + 242);
        }, function () { done(); }, easeIn);
      }, lin);
    }
  }

  function actPlanets(T, done) {
    scene('bg-space', '#2A2070');
    var planets = [
      { x: 390, y: 300, r: 105, k: 'planet-1', al: 'alien-1' },
      { x: 770, y: 560, r: 120, k: 'planet-2', al: 'alien-2' },
      { x: 1040, y: 240, r: 95, k: 'planet-3', al: 'alien-3' }
    ];
    var rocket = put(L.scene, 130, 640, A.pic('rocket', 150, 240));
    var flame = put(rocket, 0, 120, '<path d="M-22 0 Q0 90 22 0 Z" fill="url(#tp-flame)"/>', 'flicker');
    var visited = 0, busy = false, pos = { x: 130, y: 640 };
    planets.forEach(function (p, i) {
      var al = put(L.scene, p.x + p.r * .62, p.y - p.r * .55, '<g class="wave">' + A.pic(p.al, 110, 126) + '</g>', '', .001);
      var pl = put(L.scene, p.x, p.y, hitCircle(p.r + 20) + A.pic(p.k, p.r * 2.6, p.r * 2.6), 'floaty');
      pl.inner.style.animationDelay = (-i) + 's';
      var rr = ring(p.x, p.y, p.r + 26);
      tapOnce(pl, function () {
        if (busy || p.done) return; busy = true;
        rr.remove();
        var to = { x: p.x - p.r * .1, y: p.y - p.r - 105 }, from = { x: pos.x, y: pos.y };
        var cx = (from.x + to.x) / 2 + (Math.random() < .5 ? -1 : 1) * 160, cy = Math.min(from.y, to.y) - 200;
        P.sfx.whoosh();
        var prev = from;
        tween(1700, function (e) {
          var u = 1 - e, x = u * u * from.x + 2 * u * e * cx + e * e * to.x, y = u * u * from.y + 2 * u * e * cy + e * e * to.y;
          var ang = Math.atan2(y - prev.y, x - prev.x) * 180 / Math.PI + 90;
          if (e > .8) ang = ang * (1 - (e - .8) / .2);
          if (Math.abs(x - prev.x) + Math.abs(y - prev.y) > .5) at(rocket, x, y, 1, ang); else at(rocket, x, y);
          prev = { x: x, y: y };
        }, function () {
          at(rocket, to.x, to.y); pos = to;
          P.sfx.boing(); sparkAt(to.x, to.y + 120, 10);
          tween(450, function (e) { at(al, p.x + p.r * .62, p.y - p.r * .55, Math.max(.001, e)); }, function () {
            P.sfx.sparkle(); sparkAt(p.x + p.r * .62, p.y - p.r * .55 - 40, 12);
          }, function (k) { return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); });
          p.done = true; visited++; busy = false;
          if (visited === 3) later(done, 1100);
        }, ease);
      });
    });
  }

  function actStars(T, done) {
    scene('bg-space', '#2A2070');
    put(L.scene, 1020, 980, A.pic('planet-3', 900, 900));
    var rocket = put(L.scene, 160, 560, A.pic('rocket', 160, 256), 'floaty');
    var jar = put(L.scene, 330, 690, '<rect x="-56" y="-70" width="112" height="130" rx="30" fill="#DFF3FF" fill-opacity=".35" stroke="#FFFFFF" stroke-width="6"/>' +
      '<rect x="-46" y="-92" width="92" height="24" rx="8" fill="#B07CFF"/><path d="M-36 -50 V20" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".6"/>');
    var inside = add(jar, ''), caught = 0, need = 6, finished = false, spawnT = .4, live = 0;
    loop(function (t, dt) {
      if (finished) return false;
      spawnT -= dt;
      if (spawnT <= 0 && live < 3) { spawnT = 1.4; shoot(); }
    });
    function shoot() {
      live++;
      var x0 = 600 + Math.random() * 640, y0 = -70, x1 = x0 - 640, y1 = 640, s = { caught: false };
      s.g = put(L.scene, x0, y0, hitCircle(80) + A.pic('shooting-star', 130, 130));
      tapDown(s.g, function () {
        if (s.caught || finished) return; s.caught = true; live--;
        P.sfx.sparkle(); var tr = s.g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
        var sx = +tr[1], sy = +tr[2]; sparkAt(sx, sy, 12, ['#FFD23F', '#FFFFFF', '#FFF3A0']);
        tween(700, function (e, k) { at(s.g, sx + (330 - sx) * e, sy + (660 - sy) * e - Math.sin(k * Math.PI) * 120, 1 - .7 * e); }, function () {
          s.g.remove(); caught++;
          add(inside, '<path d="' + A.star5(14) + '" transform="translate(' + (-28 + (caught % 3) * 28) + ' ' + (36 - Math.floor((caught - 1) / 3) * 30) + ')" fill="url(#gold)" stroke="#FFFFFF" stroke-width="2"/>');
          restart(jar.inner, 'bounce'); P.sfx.drop();
          if (caught >= need && !finished) { finished = true; later(done, 600); }
        }, ease);
      });
      tween(3800, function (e, k) {
        if (s.caught) return;
        at(s.g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
      }, function () { if (!s.caught) { s.g.remove(); live--; } }, lin);
    }
  }

  /* ======================== THEME PARK ======================== */
  function actCoaster(T, done) {
    scene('bg-themepark', T.sky);
    var d = 'M70 600 L250 600 C330 600 360 360 470 360 C580 360 570 600 690 600 C800 600 900 590 960 520 C1020 440 990 320 900 320 C810 320 790 430 850 500 C900 560 980 600 1060 600 L1170 600';
    var S = add(L.scene, '');
    var probe = pathEl(S, d, { stroke: 'none' }), len = probe.getTotalLength();
    for (var l = 0; l < len; l += 46) {
      var p = probe.getPointAtLength(l);
      if (p.y < 585) pathEl(S, 'M' + p.x.toFixed(1) + ' ' + (p.y + 12).toFixed(1) + ' V700', { stroke: '#FFFFFF', 'stroke-width': 7, opacity: '.9' });
    }
    pathEl(S, 'M40 700 H1180', { stroke: '#F4C46A', 'stroke-width': 10 });
    pathEl(S, d, { stroke: '#7A5C8E', 'stroke-width': 28, 'stroke-dasharray': '6 18' });
    pathEl(S, d, { stroke: '#FF5A7A', 'stroke-width': 11, 'stroke-linecap': 'round' });
    pathEl(S, d, { stroke: '#FFFFFF', 'stroke-width': 3, opacity: '.6' });
    add(L.scene, '<rect x="40" y="606" width="240" height="18" rx="6" fill="#B07CFF"/><path d="M50 606 V520 M270 606 V520" stroke="#B07CFF" stroke-width="10"/><path d="M30 524 Q160 460 290 524 Z" fill="#FFD23F"/>');
    var car = put(L.scene, 160, 600, hitRect(-110, -150, 220, 160) + '<g transform="translate(0 -60)">' + A.pic('coaster-car', 200, 125) + '</g>');
    car.classList.add('tap-target');
    var rr = ring(160, 540, 110);
    var rides = 0, busy = false, start = probe.getPointAtLength(0);
    var startLen = 90;
    function place(L0) {
      var a = probe.getPointAtLength(L0), b = probe.getPointAtLength(Math.min(len, L0 + 3));
      at(car, a.x, a.y, 1, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
    }
    place(startLen);
    P.onTap(car, function () {
      if (busy) return; busy = true;
      if (rr) { rr.remove(); rr = null; }
      P.sfx.beep(); voice('sister');
      var yelled = false;
      tween(5600, function (e) {
        var Lc = startLen + (len - startLen) * e;
        place(Lc);
        if (!yelled && e > .55) { yelled = true; P.sfx.whoosh(); voice('brother'); voice('dad'); }
      }, function () {
        P.sfx.yay(); sparkAt(1100, 560, 12);
        rides++;
        later(function () {
          place(startLen); restart(car.inner, 'pop-in'); busy = false;
          if (rides === 2) { busy = true; done(); }
        }, 700);
      }, function (k) { return k < .1 ? 5 * k * k : k < .9 ? .05 + (k - .1) * 1.125 : 1 - 5 * (1 - k) * (1 - k); });
    });
  }

  function actWheel(T, done) {
    scene('bg-themepark', T.sky);
    put(L.scene, 640, 560, A.pic('ferris-stand', 420, 360));
    var HUB = { x: 640, y: 372 }, R = 230, rot = 0;
    var wheel = add(L.scene, A.pic('ferris-wheel', 520, 520));
    var gl = add(L.scene, ''), gs = [];
    for (var i = 0; i < 6; i++) gs.push(add(gl, A.pic('ferris-gondola', 92, 92)));
    var F = family(L.scene, 'play', { dad: [140, 762], mom: [260, 762], pup: [905, 766], brother: [1010, 762], sister: [1110, 762] }, .72);
    var hit = put(L.scene, HUB.x, HUB.y, hitCircle(290));
    hit.classList.add('tap-target');
    function draw() {
      at(wheel, HUB.x, HUB.y, 1, rot);
      gs.forEach(function (g, i) {
        var a = (rot + i * 60) * Math.PI / 180;
        at(g, HUB.x + Math.cos(a) * R, HUB.y + Math.sin(a) * R + 42);
      });
    }
    draw();
    var rr = ring(HUB.x, HUB.y, 70);
    var turns = 0, busy = false, notes = [523, 587, 659, 784, 880, 1047];
    P.onTap(hit, function () {
      if (busy) return; busy = true;
      if (rr) { rr.remove(); rr = null; }
      var from = rot;
      P.Sound.tone(notes[turns % 6], .3, 'triangle', .15);
      tween(1000, function (e) { rot = from + 60 * e; draw(); }, function () {
        turns++; busy = false;
        cheer(anyone(F), 900);
        sparkAt(HUB.x, HUB.y - R, 8);
        if (turns === 6) { busy = true; later(function () { cheerAll(F); done(); }, 500); }
      }, ease);
    });
  }

  function actTreats(T, done) {
    scene('bg-themepark', T.sky);
    var F = family(L.scene, 'play', { dad: [140, 762], mom: [275, 762], brother: [400, 762], sister: [505, 762], pup: [605, 766] }, .8);
    put(L.scene, 960, 545, A.pic('treat-cart', 320, 320));
    var keys = ['treat-icecream', 'treat-cottoncandy', 'treat-popcorn', 'treat-pretzel', 'treat-bone'];
    var left = 5, items = [];
    keys.forEach(function (k, i) {
      var x = 790 + i * 92, y = 742;
      var t = put(L.scene, x, y, hitCircle(52) + A.pic(k, 96, 96), 'throb');
      t.inner.style.animationDelay = (-i * .25) + 's';
      t.key = k; items.push(t);
      P.makeDraggable(t, function () {
        if (t.gone) return null;
        return { html: A.ghost(k), size: 110, onEnd: function (cx, cy) {
          var p = fromClient(cx, cy), best = null, bd = 1e9;
          ORDER.forEach(function (w) {
            var m = F[w]; if (m.has) return;
            var dd = Math.hypot(p.x - m.x, p.y - midY(m));
            var reach = Math.max(95, A.HT[w] * m.s * .62);
            if (dd < reach && dd < bd) { bd = dd; best = m; }
          });
          if (!best) return;
          give(best, t); return 'consume';
        } };
      });
    });
    function give(m, t) {
      t.gone = true; m.has = true; t.remove(); left--;
      var h = HAND[m.who], sz = m.who === 'pup' ? 60 : 78;
      put(m.idle, h[0], h[1] - (m.who === 'pup' ? 0 : 20), A.pic(t.key, sz, sz), 'pop-in');
      P.sfx.munch(); cheer(m, 1200);
      sparkAt(m.x, midY(m), 8);
      if (left === 0) { P.clearHint(); later(function () { cheerAll(F); done(); }, 700); }
      else hintNext();
    }
    function hintNext() {
      var t = items.filter(function (x) { return !x.gone; })[0];
      var m = ORDER.map(function (w) { return F[w]; }).filter(function (x) { return !x.has; })[0];
      if (t && m) P.hint(t, function () { return toClient(m.x, midY(m)); }, 4500);
    }
    hintNext();
  }

  var ACTS = {
    beach: [actCastle, actShells, actBall],
    waterpark: [actSlide, actBucket, actFountains],
    playground: [actSwing, actSeesaw, actBubbles],
    space: [actLaunch, actPlanets, actStars],
    themepark: [actCoaster, actWheel, actTreats]
  };

  /* ---------- Start ---------- */
  $('defs').innerHTML = P.SHADE_DEFS + A.DEFS;
  P.Music.want();
  A.preload(function () {
    var hash = (location.hash || '').slice(1).split('/');
    if (TRIPS[hash[0]]) startTrip(hash[0], +hash[1] || 0);   // e.g. trip.html#space/2 opens a trip at its third activity
    else goMap();
  });
  window.WanderWagon = { TRIPS: TRIPS, ACTS: ACTS, goMap: goMap, startTrip: startTrip, postcard: function (id) { cur = id; postcard(); } };
})();
