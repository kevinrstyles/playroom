/* Cookie Cottage: an original cookie and gingerbread house decorating game for little kids.
   Pick a season pack, pick a cookie, then choose the dough, spread frosting, pipe icing,
   shake sprinkles and add candies. Finished cookies go on the bake sale shelf.
   No wrong answers, no reading, no timers, no purchases, no network. */
(function () {
  'use strict';
  var P = window.Play, C = window.Cookies, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var CX = 500, CY = 410, CS = 1.22;          // cookie being decorated
  var SHELF_MAX = 36, SPRINKLE_MAX = 900, POINTS_MAX = 500;

  svg.insertAdjacentHTML('afterbegin', P.SHADE_DEFS);

  /* A group; when it has both a transform and a class, the class goes on an inner group,
     so CSS animations never replace the placement transform. */
  function g(html, cls, tr) {
    var e = document.createElementNS(NS, 'g');
    if (!tr || !cls) {
      if (tr) e.setAttribute('transform', tr);
      if (cls) e.setAttribute('class', cls);
      e.innerHTML = html || '';
      return e;
    }
    e.setAttribute('transform', tr);
    var inner = document.createElementNS(NS, 'g');
    inner.setAttribute('class', cls);
    inner.innerHTML = html || '';
    e.appendChild(inner);
    return e;
  }
  function wrap(html, tr) { var o = g('', '', tr); var inner = g(html); o.appendChild(inner); o.inner = inner; return o; }
  function bounce(el) { el.classList.remove('bounce'); void el.getBoundingClientRect(); el.classList.add('bounce'); }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function r1(n) { return Math.round(n); }
  function btn(cls, html, label) { var b = P.el('button', cls, html); b.setAttribute('aria-label', label); return b; }
  function svgIcon(drawn) { return '<svg viewBox="-50 -50 100 100">' + drawn + '</svg>'; }

  /* ---------- State ---------- */
  var mode = 'packs', busy = false, look = null, tool = 'spread', used = {}, hist = [];
  var sel = { frost: null, pipe: null, w: 14, set: 0 };
  var curPack = C.packForMonth(new Date().getMonth() + 1);
  function shelfList() { return P.Store.get('cookies.shelf', []); }
  function fresh(packId, shape, dough) { return { pack: packId, shape: shape, dough: dough, spread: [], pipes: [], sprinkles: [], candies: [] }; }

  /* ---------- Top bar ---------- */
  var STEPS = ['dough', 'spread', 'pipe', 'sprinkle', 'candy', 'shelf'];
  var stepBtns = {};
  function topBar() {
    top.innerHTML = '';
    var home = mode === 'packs';
    var back = btn('icon-btn', home ? P.HOUSE : P.BACK, home ? 'Game menu' : 'Back');
    P.onTap(back, function () {
      if (busy) return; sfx.tap();
      if (home) location.href = 'index.html';
      else if (mode === 'decorate') showShapes(look.pack);
      else showPacks();
    });
    top.appendChild(back);
    top.appendChild(P.el('div', 'spacer'));
    stepBtns = {};
    if (mode === 'decorate') {
      STEPS.forEach(function (id) {
        var b = btn('icon-btn step' + (id === tool ? ' on' : used[id] ? ' done' : ''), C.step(id), id);
        P.onTap(b, function () {
          if (busy) return;
          if (id === 'shelf') { saveCookie(); return; }
          if (id === tool) { bounce(b); return; }
          sfx.tap(); setTool(id);
        });
        stepBtns[id] = b; top.appendChild(b);
      });
      top.appendChild(P.el('div', 'spacer'));
    }
    P.parentCorner(top, [{ label: 'Clear the bake sale shelf', fn: function () { P.Store.set('cookies.shelf', []); if (mode === 'shelf') showShelf(); } }]);
  }
  function markStep() {
    STEPS.forEach(function (id) {
      var b = stepBtns[id]; if (!b) return;
      b.classList.toggle('on', id === tool);
      b.classList.toggle('done', id !== tool && !!used[id]);
    });
  }
  function use(id) {
    if (!used[id]) { used[id] = true; markStep(); }
    var n = Object.keys(used).length;
    P.Music.setLevel(Math.min(3, n));
  }

  /* ---------- Pack shelf: pick a season ---------- */
  function showPacks() {
    mode = 'packs'; busy = false; P.clearHint(); P.Music.setLevel(0);
    topBar();
    scene.innerHTML = '';
    scene.appendChild(g(C.shop()));
    C.PACKS.forEach(function (pk, i) {
      var x = 140 + (i % 4) * 240, y = i < 4 ? 240 : 578;
      var w = wrap('', 'translate(' + x + ' ' + y + ')');
      w.setAttribute('class', 'tap-target');
      w.setAttribute('data-pack', pk.id);
      if (pk.id === curPack) w.inner.appendChild(g('<circle r="124" fill="url(#glow)"/><circle r="122" fill="none" stroke="#FFD23F" stroke-width="8" class="pulse-ring"/>'));
      var b = g(C.badge(pk), 'pop-in');
      b.style.animationDelay = (i * 0.06) + 's';
      w.inner.appendChild(b);
      w.inner.appendChild(g('<rect x="-115" y="-115" width="230" height="230" fill="#FFFFFF" fill-opacity="0"/>'));
      w.addEventListener('pointerup', function () {
        if (busy || mode !== 'packs') return;
        busy = true; sfx.pop(); bounce(w.inner); sparkleAt(x, y, [pk.ring, '#FFD23F', '#FFFFFF']);
        setTimeout(function () { busy = false; showShapes(pk.id); }, 380);
      });
      scene.appendChild(w);
    });
    tray.innerHTML = '';
    var sh = btn('tool pop-in', C.step('shelf'), 'Bake sale shelf');
    P.onTap(sh, function () { if (busy) return; sfx.tap(); showShelf(); });
    tray.appendChild(sh);
    var cur = scene.querySelector('[data-pack="' + curPack + '"]');
    if (cur) {
      P.clearHint();
    }
  }

  /* ---------- Baking sheet: pick a cookie shape ---------- */
  var shapeDough = {};
  function layout(n) {
    if (n <= 3) return [[230, 420], [500, 420], [770, 420]].slice(0, n);
    if (n === 4) return [[310, 290], [690, 290], [310, 560], [690, 560]];
    return [[230, 290], [500, 290], [770, 290], [365, 565], [635, 565]];
  }
  function showShapes(packId) {
    mode = 'shapes'; busy = false; P.clearHint(); P.Music.setLevel(0);
    var pk = C.pack(packId);
    if (!shapeDough[packId]) shapeDough[packId] = pk.doughs[0];
    topBar();
    scene.innerHTML = '';
    scene.appendChild(g(C.sheet()));
    var spots = layout(pk.shapes.length);
    pk.shapes.forEach(function (shape, i) {
      var x = spots[i][0], y = spots[i][1], s = shape === 'house' ? 0.5 : 0.42;
      var w = wrap('', 'translate(' + x + ' ' + y + ')');
      w.setAttribute('class', 'tap-target');
      w.setAttribute('data-shape', shape);
      var c = g(C.cookie(fresh(packId, shape, shapeDough[packId]), 'pick' + i), 'pop-in', 'scale(' + s + ')');
      c.style.animationDelay = (i * 0.08) + 's';
      w.inner.appendChild(c);
      w.inner.appendChild(g('<rect x="-125" y="-125" width="250" height="250" fill="#FFFFFF" fill-opacity="0"/>'));
      w.addEventListener('pointerup', function () {
        if (busy || mode !== 'shapes') return;
        busy = true; sfx.pick(); bounce(w.inner); sparkleAt(x, y);
        setTimeout(function () { busy = false; showDecorate(fresh(packId, shape, shapeDough[packId])); }, 350);
      });
      scene.appendChild(w);
    });
    tray.innerHTML = '';
    pk.doughs.forEach(function (id) {
      var b = btn('swatch big-swatch' + (id === shapeDough[packId] ? ' sel' : ''), svgIcon(C.swatchDough(id)), id + ' dough');
      P.onTap(b, function () {
        if (busy) return; sfx.pop();
        shapeDough[packId] = id; showShapes(packId);
      });
      tray.appendChild(b);
    });
  }

  /* ---------- Decorating table ---------- */
  var cookieG = null;
  function render() { cookieG.innerHTML = C.cookie(look, 'main'); }
  function layer(name) { return document.getElementById(name + '-main'); }
  function inside(x, y) {
    var hit = layer('hit'); if (!hit) return false;
    try {
      var pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
      for (var i = 0; i < hit.children.length; i++) if (hit.children[i].isPointInFill(pt)) return true;
      return false;
    } catch (e) { return x * x + y * y < 225 * 225; }
  }
  function local(cx, cy) { var p = P.svgPoint(svg, cx, cy); return { x: (p.x - CX) / CS, y: (p.y - CY) / CS }; }
  function stagePt(lx, ly) { return { x: CX + lx * CS, y: CY + ly * CS }; }
  function snapshot() { return JSON.stringify({ d: look.dough, a: look.spread, b: look.pipes, c: look.sprinkles, e: look.candies }); }
  function remember() { hist.push(snapshot()); if (hist.length > 40) hist.shift(); }
  function undo() {
    if (!hist.length) { sfx.boing(); return; }
    var s = JSON.parse(hist.pop());
    look.dough = s.d; look.spread = s.a; look.pipes = s.b; look.sprinkles = s.c; look.candies = s.e;
    render(); sfx.whoosh(); arm();
  }
  function wipe() {
    if (!look.spread.length && !look.pipes.length && !look.sprinkles.length && !look.candies.length) { sfx.boing(); return; }
    remember();
    look.spread = []; look.pipes = []; look.sprinkles = []; look.candies = [];
    render(); sfx.water(); sparkleAt(CX, CY, ['#BFE8FF', '#FFFFFF', '#FFE07A']); arm();
  }

  function showDecorate(l) {
    look = l; mode = 'decorate'; busy = false; hist = []; used = {};
    var pk = C.pack(look.pack);
    sel.frost = pk.frostings[0]; sel.pipe = pk.frostings[1]; sel.w = 14; sel.set = 0;
    tool = (look.spread.length || look.pipes.length) ? 'sprinkle' : 'spread';
    P.Music.want(); P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(C.table()));
    var holder = g('', '', 'translate(' + CX + ' ' + CY + ') scale(' + CS + ')');
    cookieG = g('');
    holder.appendChild(cookieG);
    scene.appendChild(holder);
    render();
    topBar();
    setTool(tool);
  }

  function setTool(id) {
    tool = id; markStep(); P.clearHint();
    tray.innerHTML = '';
    var pk = C.pack(look.pack);
    if (id === 'dough') {
      pk.doughs.forEach(function (d) {
        var b = btn('swatch big-swatch' + (d === look.dough ? ' sel' : ''), svgIcon(C.swatchDough(d)), d + ' dough');
        P.onTap(b, function () {
          if (d === look.dough) { bounce(b); return; }
          remember(); look.dough = d; render(); use('dough');
          sfx.pop(); sparkleAt(CX, CY, ['#FFE07A', '#FFFFFF', '#FF8FC8']);
          Array.prototype.forEach.call(tray.querySelectorAll('.swatch'), function (s) { s.classList.remove('sel'); });
          b.classList.add('sel');
        });
        tray.appendChild(b);
      });
      return;
    }
    if (id === 'spread') {
      pk.frostings.forEach(function (c) { tray.appendChild(frostSwatch(c, 'frost', true)); });
    } else if (id === 'pipe') {
      pk.frostings.forEach(function (c) { tray.appendChild(frostSwatch(c, 'pipe', false)); });
      tray.appendChild(P.el('div', 'break'));
      [[10, 'thin'], [22, 'thick']].forEach(function (t) {
        var b = btn('swatch tip' + (sel.w === t[0] ? ' sel' : ''), svgIcon(C.tip(t[0])), t[1] + ' tip');
        P.onTap(b, function () {
          sel.w = t[0]; sfx.tap();
          Array.prototype.forEach.call(tray.querySelectorAll('.tip'), function (s) { s.classList.remove('sel'); });
          b.classList.add('sel');
        });
        tray.appendChild(b);
      });
    } else if (id === 'sprinkle') {
      pk.sprinkles.forEach(function (set, i) { tray.appendChild(shakerBtn(set, i)); });
    } else if (id === 'candy') {
      pk.candies.forEach(function (t) { tray.appendChild(candyBtn(t)); });
    }
    tray.appendChild(P.el('div', 'break'));
    var u = btn('chip quiet', C.step('undo'), 'Undo');
    P.onTap(u, function () { if (!busy) undo(); });
    var w = btn('chip quiet', C.step('sponge'), 'Wipe clean');
    P.onTap(w, function () { if (!busy) wipe(); });
    tray.appendChild(u); tray.appendChild(w);
    arm();
  }
  function arm() {
    if (mode !== 'decorate' || tool === 'dough') return;
    var first = tray.querySelector('.chip:not(.quiet), .swatch:not(.tip)');
    if (!first) return;
    P.hint(first, function () { return clientOf(CX, CY); }, 9000);
  }

  /* Frosting swatch: tap floods the cookie (spread) or picks the icing color (pipe);
     dragging a spread swatch across the cookie spreads that color. */
  function frostSwatch(c, kind, flood) {
    var cur = kind === 'frost' ? sel.frost : sel.pipe;
    var b = btn('swatch' + (c === cur ? ' sel' : ''), svgIcon(C.swatchFrost(c)), 'frosting ' + c);
    b.setAttribute('data-c', c);
    function pick() {
      if (kind === 'frost') sel.frost = c; else sel.pipe = c;
      Array.prototype.forEach.call(tray.querySelectorAll('.swatch:not(.tip)'), function (s) { s.classList.toggle('sel', s.getAttribute('data-c') === c); });
    }
    if (!flood) {
      P.onTap(b, function () { pick(); sfx.tap(); bounce(cookieG); });
      return b;
    }
    var stroke = null;
    P.makeDraggable(b, function () {
      stroke = null;
      return {
        html: svgIcon(C.swatchFrost(c)), size: 96, lift: 40,
        onStart: pick,
        onMove: function (x, y) { var p = local(x, y); if (!inside(p.x, p.y) && !stroke) return; stroke = extend(stroke, 'spread', p); },
        onEnd: function () { if (stroke) { finish(stroke); stroke = null; return 'consume'; } },
        onTap: function () { pick(); flood(c); }
      };
    });
    return b;
  }
  function flood(c) {
    remember();
    look.spread = [{ c: c, f: 1 }];
    render(); use('spread');
    sfx.drop(); sfx.scrub(); sparkleAt(CX, CY - 80, [c, '#FFFFFF']);
    arm();
  }

  /* A stroke in progress (spread or pipe), drawn live while the finger moves */
  function extend(s, kind, p) {
    if (!s) {
      remember();
      var obj = kind === 'spread' ? { c: sel.frost, w: 110, p: [r1(p.x), r1(p.y)] } : { c: sel.pipe, w: sel.w, p: [r1(p.x), r1(p.y)] };
      (kind === 'spread' ? look.spread : look.pipes).push(obj);
      var el = g('', '');
      layer(kind === 'spread' ? 'sp' : 'pi').appendChild(el);
      s = { kind: kind, obj: obj, el: el };
    } else {
      var a = s.obj.p, lx = a[a.length - 2], ly = a[a.length - 1];
      if (Math.hypot(p.x - lx, p.y - ly) < (kind === 'spread' ? 9 : 5) || a.length >= POINTS_MAX * 2) return s;
      a.push(r1(p.x), r1(p.y));
    }
    s.el.innerHTML = kind === 'spread' ? C.spreadEl(s.obj) : C.pipeEl(s.obj);
    if (kind === 'spread') sfx.scrub(); else squeeze();
    return s;
  }
  function finish(s) { use(s.kind === 'spread' ? 'spread' : 'pipe'); arm(); }
  var lastSqueeze = 0;
  function squeeze() { var n = Date.now(); if (n - lastSqueeze < 120) return; lastSqueeze = n; P.Sound.tone(300 + Math.random() * 80, 0.08, 'sine', 0.05); }

  /* Sprinkles */
  var lastTick = 0;
  function tick() { var n = Date.now(); if (n - lastTick < 70) return; lastTick = n; P.Sound.tone(1800 + Math.random() * 900, 0.04, 'triangle', 0.05); }
  function addSprinkles(set, cx, cy, n, spread) {
    var out = '', made = 0, tries = 0;
    while (made < n && tries++ < n * 6 && look.sprinkles.length < SPRINKLE_MAX) {
      var a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * spread;
      var x = r1(cx + Math.cos(a) * d), y = r1(cy + Math.sin(a) * d);
      if (!inside(x, y)) continue;
      var s = { x: x, y: y, r: r1(rnd(0, 180)), c: set.colors[Math.floor(Math.random() * set.colors.length)], k: set.k };
      look.sprinkles.push(s); out += C.sprinkle(s); made++;
    }
    if (out) layer('sk').insertAdjacentHTML('beforeend', out);
    return made;
  }
  function shower(set) {
    remember();
    var i = 0;
    (function rain() {
      if (mode !== 'decorate') return;
      addSprinkles(set, rnd(-150, 150), rnd(-170, 170), 10, 120); tick();
      if (++i < 6) setTimeout(rain, 70); else { use('sprinkle'); arm(); }
    })();
  }
  function shakerBtn(set, i) {
    var b = btn('chip' + (i === sel.set ? ' sel' : ''), svgIcon(C.shaker(set)), 'sprinkles');
    b.setAttribute('data-i', i);
    function pick() {
      sel.set = i;
      Array.prototype.forEach.call(tray.querySelectorAll('.chip[data-i]'), function (s) { s.classList.toggle('sel', s.getAttribute('data-i') === String(i)); });
    }
    var started = false, last = null;
    P.makeDraggable(b, function () {
      started = false; last = null;
      return {
        html: svgIcon(C.shaker(set)), size: 100, lift: 60,
        onStart: pick,
        onMove: function (x, y) {
          var p = local(x, y + 50);
          if (last && Math.hypot(p.x - last.x, p.y - last.y) < 12) return;
          if (!started && inside(p.x, p.y)) { remember(); started = true; }
          if (started && addSprinkles(set, p.x, p.y, 3, 32)) { tick(); last = p; }
        },
        onEnd: function () { if (started) { use('sprinkle'); arm(); return 'consume'; } },
        onTap: function () { pick(); shower(set); }
      };
    });
    return b;
  }

  /* Candies */
  function placeCandy(t, x, y) {
    remember();
    var c = { t: t, x: r1(x), y: r1(y), r: r1(rnd(-14, 14)), s: 1 };
    look.candies.push(c);
    var el = g(C.candy(c.t), 'pop-in', 'translate(' + c.x + ' ' + c.y + ') rotate(' + c.r + ') scale(' + c.s + ')');
    layer('ca').appendChild(el);
    sfx.pop(); var sp = stagePt(c.x, c.y); sparkleAt(sp.x, sp.y);
    use('candy'); arm();
  }
  function candyBtn(t) {
    var b = btn('chip', svgIcon(C.has('candy-' + t) ? '<image href="' + C.path('candy-' + t) + '" x="-45" y="-45" width="90" height="90"/>' : C.candyDrawn(t)), 'candy');
    P.makeDraggable(b, function () {
      return {
        html: b.innerHTML, size: 96, lift: 50,
        onEnd: function (x, y) {
          var p = local(x, y);
          if (inside(p.x, p.y) || Math.hypot(p.x, p.y) < 250) { placeCandy(t, p.x, p.y); return 'consume'; }
          sfx.drop();
        },
        onTap: function () {
          for (var k = 0; k < 40; k++) {
            var x = rnd(-180, 180), y = rnd(-190, 190);
            if (inside(x, y)) { placeCandy(t, x, y); bounce(b); return; }
          }
          placeCandy(t, 0, 0);
        }
      };
    });
    return b;
  }

  /* Finger on the cookie: spread, pipe or sprinkle with the chosen color or shaker */
  svg.addEventListener('pointerdown', function (e) {
    if (mode !== 'decorate' || busy) return;
    if (tool !== 'spread' && tool !== 'pipe' && tool !== 'sprinkle') return;
    var p0 = local(e.clientX, e.clientY);
    if (!inside(p0.x, p0.y)) { if (Math.hypot(p0.x, p0.y) < 300) { bounce(cookieG); sfx.boing(); } return; }
    e.preventDefault(); P.clearHint();
    var id = e.pointerId, s = null, set = C.pack(look.pack).sprinkles[sel.set], first = true;
    if (tool === 'sprinkle') { remember(); addSprinkles(set, p0.x, p0.y, 4, 30); tick(); }
    else s = extend(null, tool, p0);
    function move(ev) {
      if (ev.pointerId !== id) return;
      var p = local(ev.clientX, ev.clientY);
      if (tool === 'sprinkle') { if (addSprinkles(set, p.x, p.y, 2, 28)) tick(); }
      else s = extend(s, tool, p);
      first = false;
    }
    function end(ev) {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (tool === 'sprinkle') { use('sprinkle'); arm(); }
      else if (s) finish(s);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  });

  /* ---------- Save to the bake sale shelf ---------- */
  function saveCookie() {
    var empty = !look.spread.length && !look.pipes.length && !look.sprinkles.length && !look.candies.length;
    if (empty) { sfx.boing(); bounce(cookieG); if (stepBtns.spread) bounce(stepBtns.spread); return; }
    busy = true; P.clearHint();
    sfx.shutter(); P.flash();
    setTimeout(function () { sfx.yay(); P.Music.celebrate(); P.confetti(80); }, 250);
    var list = shelfList();
    if (!look.id) look.id = 'c' + Date.now();
    list = list.filter(function (l) { return l.id !== look.id; });
    list.unshift(copy(look));
    if (list.length > SHELF_MAX) list = list.slice(0, SHELF_MAX);
    P.Store.set('cookies.shelf', list);
    setTimeout(function () { cookieG.classList.add('fly-away'); }, 900);
    setTimeout(function () { busy = false; showShelf(look.id); }, 1600);
  }

  /* ---------- Bake sale shelf ---------- */
  function showShelf(newId) {
    mode = 'shelf'; busy = false; P.clearHint(); P.Music.setLevel(1);
    topBar();
    scene.innerHTML = '';
    scene.appendChild(g(C.shelf()));
    var list = shelfList().slice(0, 18);
    list.forEach(function (l, i) {
      var row = Math.floor(i / 6), col = i % 6;
      var x = 125 + col * 150, y = [192, 430, 668][row];
      var w = wrap('', 'translate(' + x + ' ' + y + ')');
      w.setAttribute('class', 'tap-target');
      w.inner.appendChild(g('<ellipse cx="0" cy="62" rx="66" ry="12" fill="#FFFFFF" stroke="#F3C6DD" stroke-width="3"/>'));
      w.inner.appendChild(g(C.cookie(l, 'shelf' + i), l.id === newId ? 'pop-in' : '', 'scale(' + (l.shape === 'house' ? 0.3 : 0.27) + ')'));
      w.inner.appendChild(g('<rect x="-70" y="-75" width="140" height="150" fill="#FFFFFF" fill-opacity="0"/>'));
      w.addEventListener('pointerup', function () {
        if (busy || mode !== 'shelf') return;
        busy = true; sfx.pick(); bounce(w.inner);
        setTimeout(function () { busy = false; showDecorate(copy(l)); }, 320);
      });
      scene.appendChild(w);
      if (l.id === newId) setTimeout(function () { sparkleAt(x, y, ['#FFD23F', '#FF8FC8', '#FFFFFF']); bounce(w.inner); }, 400);
    });
    tray.innerHTML = '';
    var more = btn('tool pop-in', svgIcon('<g transform="scale(.42)">' + C.cookie(C.sample(curPack), 'tray') + '</g>'), 'Decorate another cookie');
    P.onTap(more, function () { if (busy) return; sfx.tap(); showPacks(); });
    tray.appendChild(more);
  }

  /* ---------- Start ---------- */
  var started = false;
  function start() { if (started) return; started = true; showPacks(); }
  P.Art.load(C.files(), start);

  /* Test hook (used by the automated check, harmless on the iPad) */
  window.__cookies = {
    state: function () { return { mode: mode, tool: tool, look: look, used: used, hist: hist.length }; },
    showPacks: showPacks, showShapes: showShapes, showDecorate: showDecorate, showShelf: showShelf, setTool: setTool,
    flood: flood, shower: function (i) { shower(C.pack(look.pack).sprinkles[i || 0]); }, placeCandy: placeCandy, undo: undo, wipe: wipe, save: saveCookie, inside: inside
  };
})();
