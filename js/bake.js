/* Sprinkle Bakery: an original baking game for little kids.
   Pick a treat, mix, fill the pan, bake, decorate and take a photo. No wrong answers. */
(function () {
  'use strict';
  var P = window.Play, B = window.Bake, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var BX = 500, BY = 470, BS = 3.2;     // mixing bowl
  var PX = 500, PY = 440, PS = 5.4;     // pan being filled
  var OX = 730, OY = 380, OS = 3.8;     // oven
  var TX = 280, TY = 230;               // oven timer
  var OUTX = 280, OUTY = 490, OUTS = 3.2; // baked pan on the counter
  var HX = 500, HY = 370, HS = 1.15;    // treat being decorated
  var BAKE_MS = 6000, WHISK_LEN = 2600;

  svg.insertAdjacentHTML('afterbegin', P.SHADE_DEFS + B.defs());

  function g(html, cls, tr) {
    var e = document.createElementNS(NS, 'g');
    if (!tr) { if (cls) e.setAttribute('class', cls); e.innerHTML = html || ''; return e; }
    e.setAttribute('transform', tr);
    var inner = document.createElementNS(NS, 'g');
    if (cls) inner.setAttribute('class', cls);
    inner.innerHTML = html || '';
    e.appendChild(inner); e.inner = inner;
    return e;
  }
  function bounce(el) { el.classList.remove('bounce'); void el.getBoundingClientRect(); el.classList.add('bounce'); }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }
  function tool(html, label, cls) { var b = P.el('button', 'tool pop-in' + (cls ? ' ' + cls : ''), html); b.setAttribute('aria-label', label); return b; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- State ---------- */
  var STEPS = ['mix', 'pan', 'bake', 'decorate', 'photo'];
  var st = null, mode = 'lobby', busy = false, decoDone = false;
  function fresh(kind) {
    var n = B.SPOTS[kind].length;
    return { kind: kind, flavor: null, added: {}, mix: 0, fills: new Array(n).fill(false), shapes: new Array(n).fill(null), shape: 'heart',
      baked: false, frosting: null, sprinkles: [], toppings: [] };
  }
  function lookOf(s) { return { kind: s.kind, flavor: s.flavor || 'vanilla', shape: s.kind === 'cookie' ? (s.shapes[0] || s.shape) : null, frosting: s.frosting, sprinkles: s.sprinkles, toppings: s.toppings }; }

  /* ---------- Top bar ---------- */
  var stepBtns = {};
  function topBar(current) {
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', current === 'lobby' ? P.HOUSE : P.BACK);
    back.setAttribute('aria-label', current === 'lobby' ? 'Game menu' : 'Pick a treat');
    P.onTap(back, function () { if (busy) return; sfx.tap(); if (current === 'lobby') location.href = 'index.html'; else showLobby(); });
    top.appendChild(back);
    top.appendChild(P.el('div', 'spacer'));
    stepBtns = {};
    if (current !== 'lobby') {
      var at = STEPS.indexOf(current);
      STEPS.forEach(function (id, i) {
        var b = P.el('button', 'icon-btn step' + (i === at ? ' on' : i < at ? ' done' : ' later'), B.step(id));
        b.setAttribute('aria-label', id);
        var open = st.baked && (id === 'decorate' || id === 'photo');
        P.onTap(b, function () {
          if (busy || mode === id) return;
          if (!open) { sfx.boing(); bounce(b); return; }
          sfx.tap(); if (id === 'decorate') showDecorate(); else showPhoto();
        });
        stepBtns[id] = b; top.appendChild(b);
      });
      top.appendChild(P.el('div', 'spacer'));
    }
    P.parentCorner(top, resetExtra);
  }
  var resetExtra = [{ label: 'Clear the saved treat photos', fn: function () { P.Store.set('bake.looks', []); if (mode === 'lobby') showLobby(); } }];
  function nextButton(id, fn) {
    var b = tool(B.step(id), 'Next: ' + id);
    P.onTap(b, function () { if (busy) return; sfx.tap(); fn(); });
    tray.appendChild(b);
    return b;
  }

  /* ---------- Lobby: pick a treat ---------- */
  var SAMPLE = {
    cupcake: { kind: 'cupcake', flavor: 'strawberry', frosting: '#FF8FC8', toppings: [{ t: 'cherry', x: 0, y: -150 }] },
    cookie: { kind: 'cookie', flavor: 'vanilla', shape: 'heart', frosting: '#C7A6FF', toppings: [{ t: 'heart', x: 0, y: -10 }] },
    donut: { kind: 'donut', flavor: 'chocolate', frosting: '#FF8FC8', toppings: [] },
    cake: { kind: 'cake', flavor: 'vanilla', frosting: '#7FE0E8', toppings: [{ t: 'candle', x: -40, y: -78 }, { t: 'candle', x: 40, y: -78 }] }
  };
  function sampleLook(kind) {
    var l = copy(SAMPLE[kind]);
    l.sprinkles = scatter(l, B.SPRINKLES[kind === 'donut' ? 0 : kind === 'cake' ? 3 : 1], 26, 1);
    return l;
  }
  function scatter(look, set, n, seed) {
    var r = B.region(look), out = [], s = seed || 1;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    var tries = 0;
    while (out.length < n && tries++ < 400) {
      var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
      var x = r.cx + Math.cos(a) * r.rx * d, y = r.cy + Math.sin(a) * r.ry * d;
      if (r.inner && Math.hypot(x, y) < r.inner) continue;
      out.push({ x: x, y: y, r: rnd() * 180, c: set.colors[Math.floor(rnd() * set.colors.length)], k: set.k });
    }
    return out;
  }
  function showLobby() {
    mode = 'lobby'; busy = false; P.clearHint(); P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(B.shop()));
    B.KINDS.forEach(function (kind, i) {
      var x = 140 + i * 240, y = 300;
      var wrap = g('', 'tap-target');
      wrap.appendChild(g('<circle r="112" fill="url(#glow)"/><ellipse cx="0" cy="104" rx="96" ry="18" fill="#FFFFFF" stroke="#FFB3D9" stroke-width="5"/>', '', 'translate(' + x + ' ' + y + ')'));
      var t = g(B.treat(sampleLook(kind)), '', 'translate(' + x + ' ' + (y - 4) + ') scale(.56)');
      wrap.appendChild(t);
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - 115); hit.setAttribute('y', y - 130); hit.setAttribute('width', 230); hit.setAttribute('height', 260);
      hit.setAttribute('fill', '#FFFFFF'); hit.setAttribute('fill-opacity', '0');
      wrap.appendChild(hit);
      wrap.setAttribute('data-kind', kind);
      wrap.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.boing(); t.inner.setAttribute('class', 'hop');
        setTimeout(function () { st = fresh(kind); decoDone = false; showMix(); }, 650);
      });
      scene.appendChild(wrap);
    });
    var looks = P.Store.get('bake.looks', []);
    looks.slice(0, 6).forEach(function (look, i) {
      var x = 120 + i * 152;
      var ph = g('<g transform="rotate(' + ((i % 2) ? 4 : -4) + ')"><rect x="-8" y="-92" width="16" height="22" rx="3" fill="url(#rosegold)"/><rect x="-64" y="-76" width="128" height="156" rx="8" fill="#FFFFFF" stroke="#EBD3E0" stroke-width="3"/><rect x="-54" y="-66" width="108" height="112" fill="#FFF4FA"/><g transform="translate(0 -8) scale(.28)">' + B.treat(look) + '</g></g>', 'tap-target', 'translate(' + x + ' 650)');
      ph.setAttribute('data-photo', String(i));
      ph.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.sparkle();
        st = fresh(look.kind); st.flavor = look.flavor; st.baked = true; st.frosting = look.frosting || null;
        st.sprinkles = look.sprinkles || []; st.toppings = look.toppings || [];
        if (look.kind === 'cookie') { st.shape = look.shape || 'circle'; st.shapes = st.shapes.map(function () { return st.shape; }); }
        st.fills = st.fills.map(function () { return true; });
        decoDone = true;
        setTimeout(showDecorate, 300);
      });
      scene.appendChild(ph);
    });
    topBar('lobby');
    tray.innerHTML = '';
    tray.appendChild(P.el('div', '', '<svg viewBox="-80 -70 160 140" width="160" height="140"><g class="wobble"><circle r="58" fill="#FFFFFF" stroke="#FF8FC8" stroke-width="6"/><g transform="translate(0 6) scale(.27)">' + B.treat(sampleLook('cupcake')) + '</g></g></svg>'));
  }

  /* ---------- Mix: ingredients, flavour, whisk ---------- */
  var bowlG = null, cardG = null;
  function drawBowl(pop) {
    bowlG.inner.innerHTML = B.bowl({ added: st.added, flavor: st.flavor, mix: st.mix });
    if (pop) bounce(bowlG.inner);
  }
  function drawCard() {
    var ings = B.TREATS[st.kind].ings, n = ings.length + 1, w = n * 100 + 30;
    var s = '<rect x="' + (-w / 2) + '" y="-62" width="' + w + '" height="124" rx="28" fill="#FFFFFF" stroke="#FFC2E2" stroke-width="6"/>';
    ings.concat(['flavor']).forEach(function (k, i) {
      var x = -w / 2 + 65 + i * 100, done = k === 'flavor' ? !!st.flavor : !!st.added[k];
      var art = k === 'flavor' ? (st.flavor ? B.flavorArt(st.flavor) : '<circle r="50" fill="#F3EAF7" stroke="#D7C6E3" stroke-width="5" stroke-dasharray="10 8"/>') : B.ingArt(k);
      s += '<g transform="translate(' + x + ' 0)"><g transform="scale(.7)" opacity="' + (done ? 1 : 0.35) + '">' + art + '</g>';
      if (done) s += '<g transform="translate(30 30)"><circle r="18" fill="#9BE38E" stroke="#FFFFFF" stroke-width="4"/><path d="M-8 0 L-2 6 L9 -6" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>';
      s += '</g>';
    });
    cardG.innerHTML = s;
  }
  function inBowl(p, pad) { return Math.hypot((p.x - BX) / 1.4, p.y - (BY - 40)) < (pad || 170); }
  function showMix() {
    mode = 'mix'; busy = false; P.clearHint();
    topBar('mix');
    scene.innerHTML = '';
    scene.appendChild(g(B.kitchen()));
    cardG = g('', '', 'translate(500 120)'); scene.appendChild(cardG);
    bowlG = g('', '', 'translate(' + BX + ' ' + BY + ') scale(' + BS + ')'); scene.appendChild(bowlG);
    drawBowl(false); drawCard();
    trayMix();
  }
  function addIngredient(k, from) {
    if (st.added[k]) return;
    st.added[k] = true;
    sfx.pop(); if (k === 'milk' || k === 'egg') sfx.water();
    var c = clientOf(BX, BY - 60); P.burst(c.x, c.y, 10, k === 'butter' ? ['#FFE27A', '#FFFFFF'] : ['#FFFFFF', '#FFE6F2', '#E9F6FF']);
    drawBowl(true); drawCard();
    if (from) { from.remove(); }
    var left = B.TREATS[st.kind].ings.filter(function (x) { return !st.added[x]; });
    if (!left.length) { busy = true; setTimeout(function () { busy = false; if (mode === 'mix') trayMix(); }, 450); }
    else hintIngredient();
  }
  function hintIngredient() {
    var first = tray.querySelector('.tool');
    if (first) P.hint(first, function () { return clientOf(BX, BY - 60); }, 5000);
  }
  function trayMix() {
    tray.innerHTML = '';
    var ings = B.TREATS[st.kind].ings, left = ings.filter(function (k) { return !st.added[k]; });
    if (left.length) {
      left.forEach(function (k) {
        var html = B.ing(k), b = tool(html, k, 'sm');
        tray.appendChild(b);
        P.makeDraggable(b, function () {
          if (busy) return null;
          P.clearHint();
          return {
            html: html, size: 130, lift: 55,
            onTap: function () { addIngredient(k, b); },
            onEnd: function (x, y) {
              if (inBowl(P.svgPoint(svg, x, y), 230)) { addIngredient(k, b); return 'consume'; }
              sfx.drop(); hintIngredient();
            }
          };
        });
      });
      hintIngredient();
      return;
    }
    if (!st.flavor) {
      B.FLAVORS.forEach(function (f) {
        var b = tool(B.flavorIcon(f.id), f.id, 'sm');
        P.onTap(b, function () {
          if (busy || st.flavor) return;
          st.flavor = f.id; sfx.sparkle(); sfx.water();
          var c = clientOf(BX, BY - 60); P.burst(c.x, c.y, 12, [f.batter, '#FFFFFF', B.light(f.batter, 0.5)]);
          drawBowl(true); drawCard();
          busy = true; setTimeout(function () { busy = false; if (mode === 'mix') trayMix(); }, 450);
        });
        tray.appendChild(b);
      });
      return;
    }
    if (st.mix < 1) {
      var html = B.tool('whisk'), w = tool(html, 'whisk');
      tray.appendChild(w);
      var lastP = null;
      P.makeDraggable(w, function () {
        if (busy) return null;
        P.clearHint(); lastP = null;
        return {
          html: html, size: 150, lift: 70,
          onTap: function () { stir(220); },
          onMove: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            if (inBowl(p)) { if (lastP) stir(Math.min(80, Math.hypot(p.x - lastP.x, p.y - lastP.y))); lastP = p; }
            else lastP = null;
          },
          onEnd: function () { if (st.mix >= 1) return 'consume'; P.hint(w, function () { return clientOf(BX + 80, BY - 50); }, 5000); }
        };
      });
      P.hint(w, function () { return clientOf(BX + 80, BY - 50); }, 4000);
      return;
    }
    mixDone(false);
  }
  function stir(d) {
    if (st.mix >= 1) return;
    st.mix = Math.min(1, st.mix + d / WHISK_LEN);
    sfx.scrub(); drawBowl(false);
    if (Math.random() < 0.12) sparkleAt(BX + (Math.random() * 200 - 100), BY - 60, ['#FFFFFF', B.flavor(st.flavor).batter]);
    if (st.mix >= 1) {
      P.clearHint(); tray.innerHTML = ''; busy = true;
      setTimeout(function () { busy = false; if (mode === 'mix') mixDone(true); }, 300);
    }
  }
  function mixDone(celebrate) {
    P.Music.setLevel(Math.max(P.Music.level, 1));
    if (celebrate) { sfx.yay(); P.confetti(40); drawBowl(true); }
    tray.innerHTML = '';
    nextButton('pan', showPan);
  }

  /* ---------- Pan: pour or scoop into each spot ---------- */
  var panG = null, fillG = null;
  function spotXY(i) { var p = B.SPOTS[st.kind][i]; return { x: PX + p[0] * PS, y: PY + p[1] * PS }; }
  function drawPan(pop) {
    fillG.innerHTML = B.panFill(st.kind, st.flavor, st.fills, st.baked ? 'baked' : 'raw', st.shapes);
    if (pop) bounce(panG.inner);
  }
  function showPan() {
    mode = 'pan'; busy = false; P.clearHint();
    topBar('pan');
    scene.innerHTML = '';
    scene.appendChild(g(B.kitchen()));
    panG = g(B.pan(st.kind), '', 'translate(' + PX + ' ' + PY + ') scale(' + PS + ')');
    fillG = document.createElementNS(NS, 'g'); panG.inner.appendChild(fillG);
    scene.appendChild(panG);
    drawPan(false);
    trayPan();
  }
  function fillSpot(i) {
    if (st.fills[i]) return;
    st.fills[i] = true;
    if (st.kind === 'cookie') st.shapes[i] = st.shape;
    sfx.drop(); sfx.water();
    var q = spotXY(i); sparkleAt(q.x, q.y, [B.flavor(st.flavor).batter, '#FFFFFF']);
    drawPan(true);
    if (st.fills.every(Boolean)) {
      P.clearHint(); busy = true; tray.innerHTML = '';
      setTimeout(function () { busy = false; if (mode === 'pan') { sfx.yay(); P.confetti(30); nextButton('bake', showBake); } }, 450);
    }
  }
  function nextSpot() { for (var i = 0; i < st.fills.length; i++) if (!st.fills[i]) return clientOf(spotXY(i).x, spotXY(i).y); return null; }
  function trayPan() {
    tray.innerHTML = '';
    if (st.fills.every(Boolean)) { nextButton('bake', showBake); return; }
    if (st.kind === 'cookie') {
      B.SHAPES.forEach(function (sh) {
        var b = P.el('button', 'swatch' + (st.shape === sh ? ' sel' : ''), B.shapeIcon(sh));
        b.setAttribute('data-grp', 'shape'); b.setAttribute('aria-label', sh);
        P.onTap(b, function () {
          Array.prototype.forEach.call(tray.querySelectorAll('.swatch'), function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); st.shape = sh; sfx.tap();
        });
        tray.appendChild(b);
      });
      tray.appendChild(P.el('span', 'break'));
    }
    var html = B.bowlIcon({ added: {}, flavor: st.flavor, mix: 1 }), b = tool(html, 'bowl of batter');
    tray.appendChild(b);
    P.makeDraggable(b, function () {
      if (busy) return null;
      P.clearHint();
      return {
        html: html, size: 150, lift: 70,
        onTap: function () { var i = st.fills.indexOf(false); if (i >= 0) fillSpot(i); },
        onMove: function (x, y) {
          var p = P.svgPoint(svg, x, y);
          for (var i = 0; i < st.fills.length; i++) {
            var q = spotXY(i);
            if (!st.fills[i] && Math.hypot(p.x - q.x, p.y - q.y) < (st.kind === 'cake' ? 110 : 90)) fillSpot(i);
          }
        },
        onEnd: function () { if (st.fills.every(Boolean)) return 'consume'; P.hint(b, nextSpot, 5000); }
      };
    });
    P.hint(b, nextSpot, 4000);
  }

  /* ---------- Bake: into the oven, timer, ding, take it out ---------- */
  var ovenG = null, timerG = null, outG = null, bakeState = 'ready', bakeTimer = null, tickTimer = null;
  function drawOven(on) { ovenG.inner.innerHTML = B.oven(on); }
  function drawTimer(k) {
    var a = Math.PI * 2 * Math.max(0, Math.min(1, k)), x = Math.sin(a) * 62, y = -Math.cos(a) * 62;
    var wedge = k >= 1 ? '<circle r="62" fill="#FF8FC8"/>' : k <= 0 ? '' : '<path d="M0 0 L0 -62 A62 62 0 ' + (a > Math.PI ? 1 : 0) + ' 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Z" fill="#FF8FC8"/>';
    timerG.innerHTML = '<circle r="84" fill="#FFFFFF" stroke="#FF6FB5" stroke-width="10"/><rect x="-14" y="-104" width="28" height="18" rx="6" fill="#FF6FB5"/>' + wedge +
      '<circle r="62" fill="none" stroke="#FFC2E2" stroke-width="4"/><circle r="10" fill="#7A5C8E"/>' +
      (k <= 0 && bakeState === 'ding' ? '<path d="M-26 2 L-8 20 L28 -18" fill="none" stroke="#5BBF6A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' : '');
  }
  function showBake() {
    mode = 'bake'; busy = false; P.clearHint();
    topBar('bake');
    scene.innerHTML = '';
    scene.appendChild(g(B.kitchen()));
    ovenG = g('', 'tap-target', 'translate(' + OX + ' ' + OY + ') scale(' + OS + ')'); ovenG.setAttribute('id', 'oven'); scene.appendChild(ovenG);
    timerG = g(''); timerG.setAttribute('transform', 'translate(' + TX + ' ' + TY + ')'); timerG.setAttribute('opacity', '0'); scene.appendChild(timerG);
    outG = g('', '', 'translate(' + OUTX + ' ' + OUTY + ') scale(' + OUTS + ')'); scene.appendChild(outG);
    ovenG.addEventListener('pointerdown', function (e) { e.preventDefault(); if (bakeState === 'ding') takeOut(); else if (bakeState === 'baking') { sfx.tap(); } });
    tray.innerHTML = '';
    if (st.baked) { bakeState = 'out'; drawOven(false); outG.inner.innerHTML = B.pan(st.kind) + B.panFill(st.kind, st.flavor, st.fills, 'baked', st.shapes); nextButton('decorate', showDecorate); return; }
    bakeState = 'ready'; drawOven(false);
    var html = B.panIcon(st.kind, st.flavor, st.fills, 'raw', st.shapes), b = tool(html, 'pan');
    tray.appendChild(b);
    var target = function () { return clientOf(OX, OY + 40); };
    P.makeDraggable(b, function () {
      if (busy || bakeState !== 'ready') return null;
      P.clearHint();
      return {
        html: html, size: 170, lift: 60,
        onTap: function () { startBake(b); },
        onEnd: function (x, y) {
          var p = P.svgPoint(svg, x, y);
          if (Math.abs(p.x - OX) < 240 && Math.abs(p.y - OY) < 260) { startBake(b); return 'consume'; }
          sfx.drop(); P.hint(b, target, 5000);
        }
      };
    });
    P.hint(b, target, 4000);
  }
  function startBake(btn) {
    if (bakeState !== 'ready') return;
    bakeState = 'baking'; busy = true; P.clearHint();
    if (btn) btn.remove();
    sfx.whoosh(); sfx.snap(); drawOven(true); bounce(ovenG.inner);
    timerG.setAttribute('opacity', '1');
    var t0 = Date.now();
    drawTimer(1);
    tickTimer = setInterval(function () {
      if (mode !== 'bake') { clearInterval(tickTimer); return; }
      var k = 1 - (Date.now() - t0) / BAKE_MS;
      drawTimer(k);
      P.Sound.tone(1250, 0.03, 'square', 0.04);
    }, 500);
    bakeTimer = setTimeout(function () {
      clearInterval(tickTimer);
      if (mode !== 'bake') return;
      bakeState = 'ding'; busy = false; st.baked = true;
      drawTimer(0);
      [1568, 2093, 1568, 2093].forEach(function (f, i) { P.Sound.tone(f, 0.25, 'sine', 0.18, i * 0.18); });
      ovenG.inner.setAttribute('class', 'wobble');
      sparkleAt(OX, OY - 120); sparkleAt(TX, TY);
    }, BAKE_MS);
  }
  function takeOut() {
    if (bakeState !== 'ding') return;
    bakeState = 'out';
    ovenG.inner.removeAttribute('class');
    drawOven(false); sfx.whoosh();
    outG.inner.innerHTML = B.pan(st.kind) + B.panFill(st.kind, st.flavor, st.fills, 'baked', st.shapes);
    outG.inner.setAttribute('class', 'pop-in');
    for (var i = 0; i < 3; i++) {
      outG.appendChild(g('<path d="M0 0 q-8 -10 0 -20 q8 -10 0 -20" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>', 'float-up', 'translate(' + (-30 + i * 30) + ' -20)'));
    }
    setTimeout(function () { if (mode !== 'bake') return; timerG.setAttribute('opacity', '0'); }, 600);
    sfx.yay(); P.confetti(50); P.Music.setLevel(Math.max(P.Music.level, 2));
    tray.innerHTML = '';
    nextButton('decorate', showDecorate);
  }

  /* ---------- Decorate: frosting, sprinkles, toppings ---------- */
  var heroG = null;
  function drawHero(pop) {
    heroG.inner.innerHTML = B.treat(lookOf(st));
    if (pop) bounce(heroG.inner);
  }
  function heroLocal(p) { return { x: (p.x - HX) / HS, y: (p.y - HY) / HS }; }
  function onTreat(l, pad, anyHole) {
    var r = B.region(lookOf(st)), k = pad || 1;
    var e = Math.pow((l.x - r.cx) / (r.rx * k), 2) + Math.pow((l.y - r.cy) / (r.ry * k), 2);
    return e <= 1 && (anyHole || !r.inner || Math.hypot(l.x, l.y) > r.inner * 0.85);
  }
  function clampToTreat(l) {
    var r = B.region(lookOf(st)), dx = (l.x - r.cx) / r.rx, dy = (l.y - r.cy) / r.ry, d = Math.hypot(dx, dy);
    if (d > 0.85) { dx *= 0.85 / d; dy *= 0.85 / d; }
    var x = r.cx + dx * r.rx, y = r.cy + dy * r.ry;
    if (r.inner) { var h = Math.hypot(x, y), want = (r.inner + r.rx) / 2; if (h < want * 0.85) { var a = Math.atan2(y, x || 0.01); x = Math.cos(a) * want; y = Math.sin(a) * want; } }
    return { x: x, y: y };
  }
  function decorated() {
    if (decoDone) return;
    decoDone = true; P.Music.setLevel(3);
  }
  function showDecorate() {
    mode = 'decorate'; busy = false; P.clearHint();
    clearTimeout(bakeTimer); clearInterval(tickTimer);
    topBar('decorate');
    scene.innerHTML = '';
    scene.appendChild(g(B.kitchen()));
    scene.appendChild(g(B.stand(st.kind), '', 'translate(' + HX + ' ' + HY + ') scale(' + HS + ')'));
    heroG = g('', '', 'translate(' + HX + ' ' + HY + ') scale(' + HS + ')'); scene.appendChild(heroG);
    heroG.addEventListener('pointerdown', function (e) { e.preventDefault(); sfx.boing(); bounce(heroG.inner); });
    drawHero(false);
    trayDecorate();
  }
  function swatch(content, sel, fn, isColor, grp) {
    var b = P.el('button', 'swatch' + (sel ? ' sel' : ''), isColor ? '' : content);
    if (isColor) b.style.background = content;
    b.setAttribute('data-grp', grp);
    P.onTap(b, function () {
      Array.prototype.forEach.call(tray.querySelectorAll('.swatch[data-grp="' + grp + '"]'), function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      fn();
    });
    return b;
  }
  function groupIcon(html) { tray.appendChild(P.el('span', 'group-icon', html)); }
  var NONE_ICON = '<svg viewBox="-60 -60 120 120"><circle r="34" fill="none" stroke="#D7C6E3" stroke-width="8"/></svg>';
  function trayDecorate() {
    tray.innerHTML = '';
    groupIcon(B.tool('piping'));
    tray.appendChild(swatch(NONE_ICON, !st.frosting, function () { st.frosting = null; sfx.whoosh(); drawHero(true); }, false, 'frost'));
    B.FROSTINGS.forEach(function (c) {
      tray.appendChild(swatch(c, st.frosting === c, function () {
        st.frosting = c; sfx.sparkle(); drawHero(true); decorated();
        var q = clientOf(HX, HY - 80 * HS); P.burst(q.x, q.y, 10, [c, '#FFFFFF']);
      }, true, 'frost'));
    });
    tray.appendChild(P.el('span', 'break'));
    groupIcon(B.tool('shaker'));
    B.SPRINKLES.forEach(function (set) {
      var html = B.shakerIcon(set), b = P.el('button', 'swatch', html);
      b.setAttribute('aria-label', set.id + ' sprinkles');
      tray.appendChild(b);
      var lastAdd = 0;
      P.makeDraggable(b, function () {
        return {
          html: html, size: 100, lift: 60,
          onTap: function () { addSprinkles(set, null, 16); },
          onMove: function (x, y) {
            var now = Date.now(); if (now - lastAdd < 40) return;
            var l = heroLocal(P.svgPoint(svg, x, y + 50));
            if (onTreat(l, 1.1)) { lastAdd = now; addSprinkles(set, l, 3); }
          },
          onEnd: function () {}
        };
      });
    });
    tray.appendChild(P.el('span', 'break'));
    groupIcon(B.toppingIcon('cherry'));
    B.TOPPINGS.forEach(function (t) {
      var html = B.toppingIcon(t), b = P.el('button', 'swatch', html);
      b.setAttribute('aria-label', t);
      tray.appendChild(b);
      P.makeDraggable(b, function () {
        return {
          html: html, size: 90, lift: 50,
          onTap: function () { var r = B.region(lookOf(st)); addTopping(t, clampToTreat({ x: r.cx + (Math.random() * 2 - 1) * r.rx * 0.6, y: r.cy + (Math.random() * 2 - 1) * r.ry * 0.6 })); },
          onEnd: function (x, y) {
            var l = heroLocal(P.svgPoint(svg, x, y));
            if (onTreat(l, 1.5, true)) { addTopping(t, clampToTreat(l)); return 'consume'; }
            sfx.drop();
          }
        };
      });
    });
    var wipe = P.el('button', 'swatch', B.plainIcon('sponge')); wipe.setAttribute('aria-label', 'wipe off');
    tray.appendChild(wipe);
    P.onTap(wipe, function () { st.sprinkles = []; st.toppings = []; sfx.whoosh(); drawHero(true); });
    tray.appendChild(P.el('span', 'break'));
    var cam = tool(B.step('photo'), 'take a photo', 'sm');
    P.onTap(cam, function () { if (busy) return; showPhoto(); });
    tray.appendChild(cam);
  }
  function addSprinkles(set, at, n) {
    var r = B.region(lookOf(st));
    for (var i = 0; i < n; i++) {
      var x, y, tries = 0;
      do {
        if (at) { x = at.x + (Math.random() * 60 - 30); y = at.y + (Math.random() * 40 - 20); }
        else { var a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()); x = r.cx + Math.cos(a) * r.rx * d; y = r.cy + Math.sin(a) * r.ry * d; }
      } while (!onTreat({ x: x, y: y }) && ++tries < 8);
      if (tries >= 8) continue;
      st.sprinkles.push({ x: x, y: y, r: Math.random() * 180, c: set.colors[Math.floor(Math.random() * set.colors.length)], k: set.k });
    }
    if (st.sprinkles.length > 160) st.sprinkles.splice(0, st.sprinkles.length - 160);
    sfx.scrub(); drawHero(false); decorated();
  }
  function addTopping(t, l) {
    st.toppings.push({ t: t, x: l.x, y: l.y });
    if (st.toppings.length > 10) st.toppings.shift();
    sfx.pop(); drawHero(false); sparkleAt(HX + l.x * HS, HY + l.y * HS); decorated();
  }

  /* ---------- Photo ---------- */
  function showPhoto() {
    if (mode !== 'decorate') showDecorate();
    mode = 'photo'; busy = true; P.clearHint();
    Object.keys(stepBtns).forEach(function (k) { stepBtns[k].classList.toggle('on', k === 'photo'); });
    sfx.shutter(); P.flash();
    tray.innerHTML = '';
    setTimeout(function () {
      P.confetti(80); sfx.yay(); P.Music.celebrate();
      var fx = g('<g class="pop-in"><rect x="-300" y="-330" width="600" height="640" rx="20" fill="none" stroke="#FFFFFF" stroke-width="40"/><rect x="-320" y="-350" width="640" height="680" rx="26" fill="none" stroke="#F3D3E5" stroke-width="6"/></g>', '', 'translate(' + HX + ' ' + (HY + 10) + ')');
      scene.appendChild(fx);
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        scene.appendChild(g('<g transform="scale(.5)">' + B.topping(i % 2 ? 'star' : 'heart') + '</g>', 'pop-in', 'translate(' + (HX + Math.cos(a) * 280).toFixed(0) + ' ' + (HY + Math.sin(a) * 290).toFixed(0) + ')'));
      }
      var looks = P.Store.get('bake.looks', []);
      looks.unshift(copy(lookOf(st))); P.Store.set('bake.looks', looks.slice(0, 6));
      busy = false;
      var again = tool(B.plainIcon('check'), 'Bake something new');
      P.onTap(again, function () { sfx.tap(); showLobby(); });
      tray.appendChild(again);
    }, 350);
  }

  // read-only peek used by the automated test
  window.__bake = {
    get: function () { return { mode: mode, st: st, bakeState: bakeState, busy: busy }; },
    spotXY: spotXY, bowl: { x: BX, y: BY }, oven: { x: OX, y: OY }, hero: { x: HX, y: HY, s: HS }, BAKE_MS: BAKE_MS
  };
  function start() { P.Music.want(); showLobby(); }
  var started = false;
  P.Art.load(B.files(), function () { if (!started) { started = true; start(); } });
})();
