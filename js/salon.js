/* Sparkle Studio: an original beauty salon game for little kids.
   Wash, hair, makeup, nails, dress-up and a photo. No wrong answers. */
(function () {
  'use strict';
  var P = window.Play, G = window.Girl, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  P.fitTray(tray);
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var GX = 500, GY = 420;      // where the friend sits

  svg.insertAdjacentHTML('afterbegin', G.defs() + G.picDefs());
  var icon = G.picIcon;
  /* warm the image cache so swapping layers does not flash */
  var warmed = {};
  function warm(names) {
    if (typeof Image === 'undefined') return;
    names.forEach(function (n) { if (warmed[n]) return; warmed[n] = true; var im = new Image(); im.src = G.ART + n + '.webp'; });
  }
  function warmFriend(i) {
    var n = G.PICS[i].n, list = ['friend-' + n, 'towels/friend-' + n, 'hand-' + G.PICS[i].hand, 'foam', 'water-drops', 'messy-1', 'messy-2', 'messy-3'];
    G.STYLES.forEach(function (s) { list.push(G.hairHref(s, G.PICS[i].shade), 'hair-' + s); });
    warm(list);
  }
  warm(['room-lobby', 'room-mirror', 'room-nails']);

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
  function svgIcon(inner, vb) { return '<svg viewBox="' + (vb || '-60 -60 120 120') + '">' + inner + '</svg>'; }

  var TOOLS = {
    shampoo: icon('tool-shampoo', 4), shower: icon('tool-shower', 4), dryer: icon('tool-dryer', 4),
    sponge: icon('tool-sponge', 6), camera: icon('tool-camera', 4)
  };
  var TABS = [
    { id: 'wash', icon: icon('tab-wash') },
    { id: 'hair', icon: icon('tab-hair') },
    { id: 'makeup', icon: icon('tab-makeup') },
    { id: 'nails', icon: icon('tab-nails') },
    { id: 'dress', icon: icon('tab-dress') },
    { id: 'photo', icon: TOOLS.camera }
  ];

  /* ---------- Background ---------- */
  /* The rooms are 1536x1024 pictures; past their edges the wall and floor carry on in solid colour */
  var ROOMS = {
    lobby: { file: 'room-lobby', box: { x: -62, y: -10, w: 1125, h: 750 }, top: '#FC6BC1', bottom: '#FCA0D0',
      side: [[0, '#FC72C2'], [0.6, '#FC84C6'], [0.66, '#FC80BA'], [0.74, '#FC7DBB'], [0.78, '#FC98CF'], [1, '#FCA0D0']] },
    mirror: { file: 'room-mirror', box: { x: -62, y: -16, w: 1125, h: 750 }, top: '#F466AF', bottom: '#EC8EBB',
      side: [[0, '#F26AB1'], [0.2, '#F56FB2'], [0.9, '#F468AC'], [1, '#EC8EBB']] },
    nails: { file: 'room-nails', box: { x: -62, y: -10, w: 1125, h: 750 }, top: '#FC6CB6', bottom: '#F6B0C6',
      side: [[0, '#FC6CB8'], [0.64, '#FC6FBA'], [0.7, '#FAB6DE'], [0.76, '#EFD2E9'], [0.92, '#F3E1EE'], [1, '#F6B0C6']] }
  };
  function room(kind) {
    var r = ROOMS[kind], R = r.box, id = 'side-' + kind, F = 48, s = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">';
    r.side.forEach(function (p) { s += '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>'; });
    s += '</linearGradient>';
    // soft fades so the plain colour past the picture has no hard seam
    s += '<linearGradient id="fade-t-' + kind + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + r.top + '"/><stop offset="1" stop-color="' + r.top + '" stop-opacity="0"/></linearGradient>';
    s += '<linearGradient id="fade-b-' + kind + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + r.bottom + '"/><stop offset="1" stop-color="' + r.bottom + '" stop-opacity="0"/></linearGradient>';
    s += '<linearGradient id="fade-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></linearGradient>';
    s += '<mask id="fade-l-' + kind + '"><rect x="' + R.x + '" y="' + R.y + '" width="' + F + '" height="' + R.h + '" fill="url(#fade-h)"/></mask>';
    s += '<mask id="fade-r-' + kind + '"><rect x="' + (R.x + R.w - F) + '" y="' + R.y + '" width="' + F + '" height="' + R.h + '" fill="url(#fade-h)" transform="rotate(180 ' + (R.x + R.w - F / 2) + ' ' + (R.y + R.h / 2) + ')"/></mask>';
    s += '</defs>';
    s += '<rect x="-3000" y="-3000" width="7000" height="' + (3000 + R.y + 2) + '" fill="' + r.top + '"/>';
    s += '<rect x="-3000" y="' + (R.y + R.h - 2) + '" width="7000" height="3000" fill="' + r.bottom + '"/>';
    s += '<rect x="-3000" y="' + R.y + '" width="' + (3000 + R.x + 2) + '" height="' + R.h + '" fill="url(#' + id + ')"/>';
    s += '<rect x="' + (R.x + R.w - 2) + '" y="' + R.y + '" width="3000" height="' + R.h + '" fill="url(#' + id + ')"/>';
    s += G.pic(r.file, R.x, R.y, R.w, R.h, ' preserveAspectRatio="none"');
    s += '<rect x="' + R.x + '" y="' + R.y + '" width="' + R.w + '" height="' + F + '" fill="url(#fade-t-' + kind + ')"/>';
    s += '<rect x="' + R.x + '" y="' + (R.y + R.h - F / 2) + '" width="' + R.w + '" height="' + F / 2 + '" fill="url(#fade-b-' + kind + ')"/>';
    s += '<rect x="' + R.x + '" y="' + R.y + '" width="' + F + '" height="' + R.h + '" fill="url(#' + id + ')" mask="url(#fade-l-' + kind + ')"/>';
    s += '<rect x="' + (R.x + R.w - F) + '" y="' + R.y + '" width="' + F + '" height="' + R.h + '" fill="url(#' + id + ')" mask="url(#fade-r-' + kind + ')"/>';
    return s;
  }
  function studio(kind) { return room(kind === 'lobby' ? 'lobby' : kind === 'nails' ? 'nails' : 'mirror'); }
  /* the vanity counter in front of the friend hides where the picture ends */
  var VANITY = '<rect x="-3000" y="768" width="7000" height="3000" fill="#F3CFE2"/><rect x="-3000" y="768" width="7000" height="200" fill="url(#vanity)"/>' +
    '<rect x="-3000" y="766" width="7000" height="8" fill="#FFFFFF"/><rect x="-3000" y="782" width="7000" height="6" fill="#F6A3C8"/>';

  /* ---------- State ---------- */
  var st = null, tab = 'wash', mode = 'lobby', washPhase = 0, busy = false;
  var PHASES = ['shampoo', 'shower', 'dryer'];
  /* Music grows as she finishes more stations: wash, hair, makeup, nails, dress */
  var doneSteps = {};
  function progress(k) {
    if (doneSteps[k]) return;
    doneSteps[k] = true;
    var n = Object.keys(doneSteps).length;
    P.Music.setLevel(n >= 4 ? 3 : n >= 2 ? 2 : 1);
  }
  function freshState(i) {
    var c = G.PICS[i];
    // she arrives with a towel on her head and her white top on; hair and outfit come later
    return { client: i, style: null, hair: c.shade, eyes: null, lips: null, blush: null, stickers: [],
      outfit: null, acc: 'none', bow: 'none', bowAt: null, neck: 'none', nails: [null, null, null, null, null], gems: [false, false, false, false, false],
      messy: true, shiny: false, wash: [0, 0, 0, 0, 0] };
  }
  var girlG = null, fxG = null;
  function drawGirl(pop) {
    if (!girlG) return;
    girlG.inner.innerHTML = G.photoGirl(st);
    if (pop) { girlG.inner.classList.remove('bounce'); void girlG.inner.getBoundingClientRect(); girlG.inner.classList.add('bounce'); }
  }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }

  /* ---------- Lobby: pick a friend, see saved photos ---------- */
  function showLobby() {
    mode = 'lobby'; P.clearHint();
    P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(studio('lobby')));
    G.PICS.forEach(function (c, i) {
      var x = 116 + i * 192, y = 300, r = 86;
      var look = freshState(i); look.messy = false; look.wash = []; look.style = c.style;
      var frame = g('<circle r="' + (r + 14) + '" fill="url(#glow)"/><circle r="' + r + '" fill="#FFF6FB" stroke="#FFFFFF" stroke-width="16"/><circle r="' + (r + 8) + '" fill="#FFFFFF" fill-opacity="0" stroke="url(#rosegold)" stroke-width="5"/>', '', 'translate(' + x + ' ' + y + ')');
      var clip = g('<defs><clipPath id="lobby-clip-' + i + '"><circle r="' + (r - 2) + '"/></clipPath></defs>', '', 'translate(' + x + ' ' + y + ')');
      var face = g(G.headIcon(look, -r, -r, r * 2, '130 20 516 516'), '', 'translate(0 0)');
      face.setAttribute('clip-path', 'url(#lobby-clip-' + i + ')');
      clip.inner.appendChild(face);
      var wrap = g('', 'tap-target');
      wrap.appendChild(frame); wrap.appendChild(clip);
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - 96); hit.setAttribute('y', y - 110); hit.setAttribute('width', 192); hit.setAttribute('height', 220);
      hit.setAttribute('fill', '#FFFFFF'); hit.setAttribute('fill-opacity', '0');
      wrap.appendChild(hit);
      wrap.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.boing(); face.inner.setAttribute('class', 'hop');
        warmFriend(i);
        setTimeout(function () { st = freshState(i); doneSteps = {}; openStudio('wash'); }, 650);
      });
      scene.appendChild(wrap);
    });
    // saved photos
    var looks = P.Store.get('salon.looks', []);
    looks.slice(0, 6).forEach(function (look, i) {
      look = G.upgradeLook(look);
      var x = 120 + i * 152;
      var ph = g('<g transform="rotate(' + ((i % 2) ? 4 : -4) + ')"><rect x="-8" y="-92" width="16" height="22" rx="3" fill="url(#rosegold)"/><rect x="-64" y="-76" width="128" height="156" rx="8" fill="#FFFFFF" stroke="#EBD3E0" stroke-width="3"/><rect x="-54" y="-66" width="108" height="112" fill="#FFE3F1"/>' + G.headIcon(look, -54, -66, 108, '150 40 476 494').replace('<svg ', '<svg height="112" ').replace(' height="108"', '') + '</g>', 'tap-target', 'translate(' + x + ' 640)');
      ph.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.sparkle();
        st = G.upgradeLook(JSON.parse(JSON.stringify(look))); st.messy = false; st.wash = [3, 3, 3, 3, 3];
        if (st.client >= G.PICS.length) st.client = 0;
        setTimeout(function () { openStudio('dress'); }, 300);
      });
      scene.appendChild(ph);
    });
    top.innerHTML = '';
    var home = P.el('button', 'icon-btn', icon('btn-home')); home.setAttribute('aria-label', 'Game menu');
    P.onTap(home, function () { sfx.tap(); location.href = 'index.html'; });
    top.appendChild(home);
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    tray.innerHTML = '';
    tray.appendChild(P.el('div', '', '<svg viewBox="-80 -60 160 120" width="160" height="120"><g class="wobble"><circle r="52" fill="#FFFFFF" stroke="#FFC4E1" stroke-width="6"/>' + G.pic('sticker-star', -46, -46, 92, 92) + '</g></svg>'));
  }
  var resetExtra = [{ label: 'Clear the saved photos', fn: function () { P.Store.set('salon.looks', []); if (mode === 'lobby') showLobby(); } }];

  /* ---------- Studio ---------- */
  var tabBtns = {};
  function openStudio(which) {
    mode = 'studio';
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', icon('btn-back')); back.setAttribute('aria-label', 'Pick a friend');
    P.onTap(back, function () { sfx.tap(); showLobby(); });
    top.appendChild(back);
    top.appendChild(P.el('div', 'spacer'));
    tabBtns = {};
    TABS.forEach(function (t) {
      var b = P.el('button', 'icon-btn', t.icon); b.setAttribute('aria-label', t.id);
      P.onTap(b, function () { if (mode !== 'studio' || busy) return; sfx.tap(); setTab(t.id); });
      tabBtns[t.id] = b; top.appendChild(b);
    });
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    setTab(which);
  }
  function setTab(id) {
    tab = id; P.clearHint();
    Object.keys(tabBtns).forEach(function (k) { tabBtns[k].classList.toggle('on', k === id); });
    scene.innerHTML = '';
    if (id === 'nails') {
      scene.appendChild(g(studio('nails')));
      girlG = null;
      handG = g(G.handPic(st), '', 'translate(0 0)');
      scene.appendChild(handG);
    } else {
      scene.appendChild(g(studio(false)));
      girlG = g('', '', 'translate(' + GX + ' ' + GY + ')');
      scene.appendChild(girlG);
      scene.appendChild(g(VANITY));
      if ((id === 'dress' || id === 'photo') && !st.style) st.style = G.PICS[st.client].style; // no towel in the photo
      drawGirl(false);
      // tapping the friend makes her giggle
      girlG.addEventListener('pointerdown', function (e) { e.preventDefault(); if (tab !== 'wash') { sfx.boing(); drawGirl(true); } });
    }
    fxG = g(''); scene.appendChild(fxG);
    tray.innerHTML = '';
    ({ wash: trayWash, hair: trayHair, makeup: trayMakeup, nails: trayNails, dress: trayDress, photo: takePhoto })[id]();
  }

  /* ---------- Wash: shampoo, rinse, dry ---------- */
  function washTargets() {
    return G.WASH_SPOTS.map(function (p, i) { return { i: i, x: GX + p[0], y: GY + p[1], r: 85 }; });
  }
  function trayWash() {
    if (!st.messy && st.wash.every(function (w) { return w === 3; })) { washDone(false); return; }
    // work out which step we are on from the spots
    washPhase = st.wash.some(function (w) { return w === 0; }) ? 0 : st.wash.some(function (w) { return w === 1; }) ? 1 : 2;
    var phase = PHASES[washPhase], html = TOOLS[phase];
    var btn = P.el('button', 'tool pop-in', html); btn.setAttribute('aria-label', phase);
    tray.appendChild(btn);
    var targets = washTargets();
    function nextT() { for (var i = 0; i < targets.length; i++) if (st.wash[i] === washPhase) return clientOf(targets[i].x, targets[i].y); return null; }
    P.makeDraggable(btn, function () {
      if (busy) return null;
      P.clearHint();
      return {
        html: html, size: 140, lift: 60,
        onMove: function (x, y) {
          var p = P.svgPoint(svg, x, y), hit = false;
          if (Math.hypot(p.x - GX, p.y - (GY - 60)) < 260) {
            if (washPhase === 1) { if (Math.random() < .2) sfx.water(); } else if (washPhase === 2) { if (Math.random() < .15) sfx.whoosh(); } else sfx.scrub();
          }
          targets.forEach(function (t) {
            if (st.wash[t.i] !== washPhase) return;
            if (Math.hypot(p.x - t.x, p.y - t.y) < t.r) { st.wash[t.i] = washPhase + 1; hit = true; sparkleAt(t.x, t.y, washPhase === 0 ? ['#FFFFFF', '#B5E3F7'] : washPhase === 1 ? ['#7FC8F8', '#FFFFFF'] : null); }
          });
          if (hit) {
            if (washPhase === 0) { sfx.pop(); st.messy = false; }
            if (washPhase === 2) { st.shiny = st.wash.every(function (w) { return w === 3; }); sfx.sparkle(); }
            drawGirl(false);
          }
        },
        onEnd: function () {
          if (st.wash.every(function (w) { return w === washPhase + 1; })) {
            busy = true; tray.innerHTML = '';
            setTimeout(function () {
              busy = false;
              if (tab !== 'wash') return;
              if (washPhase === 2) washDone(true); else { trayWash(); }
            }, 450);
            return 'consume';
          }
          P.hint(btn, nextT, 6000);
        }
      };
    });
    P.hint(btn, nextT, 4500);
  }
  function washDone(celebrate) {
    st.messy = false; st.shiny = true; drawGirl(celebrate); progress('wash');
    if (celebrate) { sfx.yay(); P.confetti(40); }
    var next = P.el('button', 'tool pop-in', TABS[1].icon); next.setAttribute('aria-label', 'Go to hair');
    P.onTap(next, function () { sfx.tap(); setTab('hair'); });
    tray.appendChild(next);
  }

  /* ---------- Hair: style and colour ---------- */
  function swatch(content, sel, fn, isColor) {
    var b = P.el('button', 'swatch' + (sel ? ' sel' : ''), isColor ? '' : content);
    if (isColor) b.style.background = content;
    P.onTap(b, function () {
      Array.prototype.forEach.call(b.parentNode.querySelectorAll('.swatch[data-grp="' + b.getAttribute('data-grp') + '"]'), function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      fn();
    });
    return b;
  }
  function group(name, icon, items) {
    tray.appendChild(P.el('span', 'group-icon', icon));
    items.forEach(function (b) { b.setAttribute('data-grp', name); tray.appendChild(b); });
    tray.appendChild(P.el('span', 'break'));
  }
  function changed(pop) { progress(tab); drawGirl(pop !== false); sfx.sparkle(); var c = clientOf(GX, GY - 160); P.burst(c.x, c.y, 8); }
  function trayHair() {
    var styleBtns = G.STYLES.map(function (s) {
      var look = { client: st.client, style: s, hair: st.hair, acc: 'none', neck: 'none', outfit: null, stickers: [] };
      return swatch(G.headIcon(look, undefined, undefined, undefined, '40 0 690 690'), st.style === s, function () { st.style = s; changed(); });
    });
    group('style', icon('icon-comb'), styleBtns);
    var cur = G.shadeOf(st.hair).id;
    var colorBtns = G.SHADES.map(function (h) { return swatch(h.c, cur === h.id, function () { st.hair = h.id; if (!st.style) st.style = G.PICS[st.client].style; changed(); trayRefreshStyles(); }, true); });
    group('color', icon('icon-palette'), colorBtns);
  }
  function trayRefreshStyles() { if (tab === 'hair') { tray.innerHTML = ''; trayHair(); } }

  /* ---------- Makeup: eyes, lips, cheeks, stickers ---------- */
  var EYES = ['#B07CFF', '#4FC3FF', '#FF8FD0', '#5FE0A0', '#FFD23F', '#FF8A5C'];
  var LIPS = ['#FF3D8B', '#FF6FA8', '#E0115F', '#B04CFF', '#FF7A45', '#E8828F'];
  var BLUSH = ['#FF7F9E', '#FFA3C8', '#FF6FAE', '#FFAE85'];
  var EYE_ICON = icon('icon-eye'), LIP_ICON = icon('icon-lips'), CHEEK_ICON = icon('icon-blush'), STICKER_ICON = icon('sticker-star');
  function trayMakeup() {
    group('eyes', EYE_ICON, EYES.map(function (c) { return swatch(c, st.eyes === c, function () { st.eyes = c; changed(); }, true); }));
    group('lips', LIP_ICON, LIPS.map(function (c) { return swatch(c, st.lips === c, function () { st.lips = c; changed(); }, true); }));
    group('blush', CHEEK_ICON, BLUSH.map(function (c) { return swatch(c, st.blush === c, function () { st.blush = c; changed(); }, true); }));
    tray.appendChild(P.el('span', 'group-icon', STICKER_ICON));
    ['star', 'heart', 'flower'].forEach(function (t) {
      var html = icon('sticker-' + t, 4);
      var b = P.el('button', 'swatch', html); tray.appendChild(b);
      P.makeDraggable(b, function () {
        return {
          html: html, size: 80, lift: 45,
          onTap: function () { addSticker(t, GX + (Math.random() * 160 - 80), GY - 40 + (Math.random() * 120 - 30)); },
          onEnd: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            if (Math.hypot(p.x - GX, p.y - (GY - 40)) < 175) { addSticker(t, p.x, p.y); return 'consume'; }
            sfx.drop();
          }
        };
      });
    });
    var wipe = P.el('button', 'swatch', TOOLS.sponge); tray.appendChild(wipe);
    P.onTap(wipe, function () { st.eyes = st.lips = st.blush = null; st.stickers = []; sfx.whoosh(); drawGirl(true); tray.innerHTML = ''; trayMakeup(); });
  }
  function addSticker(t, x, y) {
    st.stickers.push({ t: t, x: x - GX, y: y - GY });
    if (st.stickers.length > 12) st.stickers.shift();
    sfx.pop(); drawGirl(false); sparkleAt(x, y); progress('makeup');
  }

  /* ---------- Nails ---------- */
  var handG = null;
  var POLISH = ['#FF4FA3', '#E0115F', '#9B6BFF', '#38B6FF', '#2ED39A', '#FFC21A', 'glitter', 'rainbow'];
  function bottle(c) { return icon('polish-' + G.polishName(c), 2); }
  function drawHand() { if (handG) handG.inner.innerHTML = G.handPic(st); progress('nails'); }
  function nailPos(i) { return G.handNail(st, i); }
  function trayNails() {
    POLISH.forEach(function (c) {
      var html = bottle(c);
      var b = P.el('button', 'swatch', html); tray.appendChild(b);
      P.makeDraggable(b, function () {
        return {
          html: html, size: 90, lift: 55,
          onTap: function () {
            for (var i = 0; i < 5; i++) st.nails[i] = c;
            drawHand(); sfx.sparkle();
            for (var j = 0; j < 5; j++) { var q = nailPos(j); sparkleAt(q.x, q.y); }
          },
          onMove: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            for (var i = 0; i < 5; i++) {
              var q = nailPos(i);
              if (st.nails[i] !== c && Math.hypot(p.x - q.x, p.y - q.y) < 60) { st.nails[i] = c; drawHand(); sfx.pop(); sparkleAt(q.x, q.y); }
            }
          },
          onEnd: function () {}
        };
      });
    });
    tray.appendChild(P.el('span', 'break'));
    var gemHtml = icon('nail-gem', 6);
    var gem = P.el('button', 'swatch', gemHtml); tray.appendChild(gem);
    P.makeDraggable(gem, function () {
      return {
        html: gemHtml, size: 70, lift: 45,
        onTap: function () { var i = st.gems.indexOf(false); if (i < 0) i = Math.floor(Math.random() * 5); st.gems[i] = true; drawHand(); sfx.pop(); var q = nailPos(i); sparkleAt(q.x, q.y); },
        onMove: function (x, y) {
          var p = P.svgPoint(svg, x, y);
          for (var i = 0; i < 5; i++) {
            var q = nailPos(i);
            if (!st.gems[i] && Math.hypot(p.x - q.x, p.y - q.y) < 60) { st.gems[i] = true; drawHand(); sfx.pop(); sparkleAt(q.x, q.y); }
          }
        },
        onEnd: function () {}
      };
    });
    var wipe = P.el('button', 'swatch', TOOLS.sponge); tray.appendChild(wipe);
    P.onTap(wipe, function () { st.nails = [null, null, null, null, null]; st.gems = [false, false, false, false, false]; sfx.whoosh(); drawHand(); });
    var hand1 = tray.querySelector('.swatch');
    P.hint(hand1, function () { var q = nailPos(1); return clientOf(q.x, q.y); }, 6000);
  }

  /* ---------- Dress-up ---------- */
  var NONE_ICON = svgIcon('<circle r="34" fill="none" stroke="#D7C6E3" stroke-width="8"/>');
  var OUTFIT_ICONS = { dots: 'outfit-dots', stars: 'outfit-stars', stripes: 'outfit-stripes', none: 'outfit-ruffle', hearts: 'outfit-hearts', flowers: 'outfit-flowers' };
  function trayDress() {
    group('outfit', icon('tab-dress'), G.OUTFITS.map(function (o, i) {
      var html = '<svg viewBox="150 470 468 300">' + G.pic(OUTFIT_ICONS[o.p], 0, 0, 768, 768) + '</svg>';
      return swatch(html, st.outfit === i, function () { st.outfit = i; changed(); });
    }));
    group('acc', icon('acc-crown'), G.ACCS.filter(function (a) { return !a.bow; }).map(function (a) {
      return swatch(a.file ? icon(a.file, 4) : NONE_ICON, st.acc === a.id, function () { st.acc = a.id; changed(); });
    }));
    group('bow', icon('acc-bow'), [swatch(NONE_ICON, !st.bow || st.bow === 'none', function () { st.bow = 'none'; changed(); trayRefreshPlaces(); })].concat(G.BOWS.map(function (b) {
      return swatch(icon(b.file, 4), st.bow === b.id, function () { st.bow = b.id; changed(); trayRefreshPlaces(); });
    })));
    placeRow();
    group('neck', icon('neck-heart'), G.NECKS.map(function (n) {
      return swatch(n.file ? icon(n.file, 4) : NONE_ICON, st.neck === n.id, function () { st.neck = n.id; changed(); });
    }));
  }

  /* where the bow sits: left, right, on top, or a pair. Each button shows her own head with the bow there. */
  function placeRow() {
    var at = st.bowAt || G.defaultBowAt(st.style);
    var row = G.BOW_PLACES.map(function (p) {
      var look = JSON.parse(JSON.stringify(st));
      look.bow = st.bow && st.bow !== 'none' ? st.bow : 'bow'; look.bowAt = p; look.acc = 'none'; look.stickers = [];
      var b = swatch(G.headIcon(look, undefined, undefined, undefined, '110 0 548 548'), at === p, function () {
        st.bowAt = p; if (!st.bow || st.bow === 'none') st.bow = 'bow'; changed(); trayRefreshPlaces();
      });
      b.setAttribute('data-place', p); b.setAttribute('aria-label', 'Bow ' + p);
      return b;
    });
    group('bowAt', icon('acc-bow'), row);
  }
  function trayRefreshPlaces() {
    if (tab !== 'dress') return;
    var keep = tray.scrollLeft, keepTop = tray.scrollTop;
    tray.innerHTML = ''; trayDress();
    tray.scrollLeft = keep; tray.scrollTop = keepTop;
  }

  /* ---------- Photo ---------- */
  function takePhoto() {
    busy = true;
    sfx.shutter(); P.flash();
    setTimeout(function () {
      P.confetti(80); sfx.yay(); P.Music.celebrate();
      var frame = g('<g class="pop-in"><rect x="-300" y="-380" width="600" height="760" rx="20" fill="none" stroke="#FFFFFF" stroke-width="40"/><rect x="-320" y="-400" width="640" height="800" rx="26" fill="none" stroke="#F3D3E5" stroke-width="6"/></g>', '', 'translate(' + GX + ' ' + (GY - 10) + ')');
      fxG.appendChild(frame);
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        fxG.appendChild(g('<path d="' + G.STAR + '" fill="#FFD23F"/>', 'pop-in', 'translate(' + (GX + Math.cos(a) * 280).toFixed(0) + ' ' + (GY - 40 + Math.sin(a) * 300).toFixed(0) + ') scale(1.4)'));
      }
      var looks = P.Store.get('salon.looks', []);
      var save = JSON.parse(JSON.stringify(st)); save.wash = []; save.messy = false;
      looks.unshift(save); P.Store.set('salon.looks', looks.slice(0, 6));
      busy = false;
      var again = P.el('button', 'tool pop-in', icon('btn-check', 4));
      again.setAttribute('aria-label', 'Pick a new friend');
      P.onTap(again, function () { sfx.tap(); showLobby(); });
      tray.appendChild(again);
    }, 350);
  }

  // read-only peek used by the automated test
  window.__salon = { get: function () { return { mode: mode, tab: tab, st: st, washPhase: washPhase }; }, nailPos: nailPos };
  P.Music.want();
  showLobby();
})();
