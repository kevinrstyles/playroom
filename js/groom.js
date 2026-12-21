/* Pup Spa: an original puppy grooming salon for little kids.
   Wash, fur styles, paw polish, dress-up and a photo. No wrong answers.
   Pictures live in art/groom/; js/art-groom.js stacks the pup layers. */
(function () {
  'use strict';
  var P = window.Play, D = window.Dogs, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  P.fitTray(tray);
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var A = 'art/groom/';
  /* warm the pictures for what comes next (only the current pup's), so swapping layers doesn't flash */
  var warmed = {};
  function warm(names) {
    if (typeof Image === 'undefined') return;
    names.forEach(function (n) { if (warmed[n]) return; warmed[n] = true; var im = new Image(); im.src = A + n + '.webp'; });
  }
  function warmPup(i) {
    var n = i + 1, list = ['dog-' + n, 'dog-' + n + '-happy', 'paw-' + n, 'messy-bits', 'foam', 'water-drops'];
    D.STYLES.forEach(function (s) { if (s !== 'neat') list.push('fur-' + s); });
    warm(list);
  }
  warm(['room-lobby', 'room-mirror', 'room-nails']);

  // The pup's 1024-unit canvas is drawn DS times its size, centred on (GX, GY).
  var GX = 500, GY = 408, DS = 0.6;
  // The paw for nails, centred on (HX, HY), PS times its 1024-unit canvas.
  var HX = 500, HY = 600, PS = 0.74;

  // Rooms: [picture, scale, x offset, y offset, top edge colour, bottom edge colour, average colour]
  var ROOMS = {
    lobby: ['room-lobby', 0.85, -153, -35, '#FD96CD', '#CDE1C0', '#F0A4C6'],
    mirror: ['room-mirror', 1.12, -368, 40, '#E2A6BC', '#DCA380', '#CCB9B6'],
    nails: ['room-nails', 0.85, -153, -67, '#FC94C9', '#55C2C7', '#E4A9C8']
  };
  // the grooming table top in room-mirror, in picture pixels; drawn again in front of the pup
  var SLAB = 'M432 590 L1110 590 Q1136 594 1140 626 L1142 676 Q1140 698 1116 700 L428 700 Q404 698 402 676 L404 626 Q408 594 432 590 Z';

  var EXTRA_DEFS = '<defs>' +
    '<clipPath id="gr-top"><rect x="-3000" y="-400" width="7536" height="401"/></clipPath>' +
    '<clipPath id="gr-bot"><rect x="-3000" y="1023" width="7536" height="401"/></clipPath>' +
    '<clipPath id="gr-left"><rect x="-400" y="-400" width="401" height="1824"/></clipPath>' +
    '<clipPath id="gr-right"><rect x="1535" y="-400" width="401" height="1824"/></clipPath>' +
    '<clipPath id="gr-slab"><path d="' + SLAB + '"/></clipPath>' +
    '<clipPath id="gr-portrait"><circle r="106"/></clipPath>' +
    '<clipPath id="gr-photo"><rect x="-54" y="-66" width="108" height="112"/></clipPath>' +
    '<radialGradient id="gr-glass" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFE7F4"/><stop offset="1" stop-color="#FFC9E6"/></radialGradient>' +
    '<linearGradient id="gr-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".5" stop-color="#F2B6C9"/><stop offset="1" stop-color="#E6A15A"/></linearGradient>' +
    '<radialGradient id="gr-glow"><stop offset=".6" stop-color="#FFF6D6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6D6" stop-opacity="0"/></radialGradient>' +
    '</defs>';
  svg.insertAdjacentHTML('afterbegin', D.defs() + EXTRA_DEFS);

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
  // a square picture as a tray icon (UI pictures are 384 square, props 512)
  function pic(name, size, vb) {
    size = size || 384;
    return svgIcon('<image href="' + A + name + '.webp" x="0" y="0" width="' + size + '" height="' + size + '"/>', vb || ('0 0 ' + size + ' ' + size));
  }
  // a pup-canvas layer cropped to the part that matters
  function layerIcon(name, vb) { return svgIcon(D.img(name, -512, -512, 1024, 1024), vb); }
  var PAWPRINT = '<g fill="#FF4FA3"><ellipse cx="0" cy="12" rx="22" ry="18"/><circle cx="-24" cy="-12" r="9"/><circle cx="-8" cy="-26" r="9"/><circle cx="10" cy="-26" r="9"/><circle cx="26" cy="-12" r="9"/></g>';

  var TOOLS = {
    shampoo: pic('tool-shampoo'), shower: pic('tool-shower'), dryer: pic('tool-dryer'),
    sponge: pic('tool-sponge'), camera: pic('tool-camera')
  };
  var TABS = [
    { id: 'wash', icon: pic('tab-wash') },
    { id: 'fur', icon: pic('tab-fur') },
    { id: 'nails', icon: pic('tab-nails') },
    { id: 'dress', icon: pic('tab-dress') },
    { id: 'photo', icon: TOOLS.camera }
  ];

  /* ---------- Rooms: the picture, with its top and bottom rows stretched past the edges ---------- */
  function room(kind) {
    var r = ROOMS[kind], href = A + r[0] + '.webp', s = '';
    s += '<rect x="-3000" y="-3000" width="7000" height="7000" fill="' + r[6] + '"/>';
    s += '<rect x="-3000" y="-3000" width="7000" height="' + (3000 + r[3] + 200) + '" fill="' + r[4] + '"/>';
    s += '<rect x="-3000" y="' + (r[3] + 1024 * r[1] - 200) + '" width="7000" height="4000" fill="' + r[5] + '"/>';
    s += '<g transform="translate(' + r[2] + ' ' + r[3] + ') scale(' + r[1] + ')">';
    s += '<g clip-path="url(#gr-top)"><image href="' + href + '" x="0" y="-400" width="1536" height="409600" preserveAspectRatio="none"/></g>';
    s += '<g clip-path="url(#gr-bot)"><image href="' + href + '" x="0" y="' + (1024 - 1023 * 400) + '" width="1536" height="409600" preserveAspectRatio="none"/></g>';
    s += '<g clip-path="url(#gr-left)"><image href="' + href + '" x="-400" y="0" width="614400" height="1024" preserveAspectRatio="none"/></g>';
    s += '<g clip-path="url(#gr-right)"><image href="' + href + '" x="' + (1536 - 1535 * 400) + '" y="0" width="614400" height="1024" preserveAspectRatio="none"/></g>';
    s += '<image href="' + href + '" x="0" y="0" width="1536" height="1024" preserveAspectRatio="none"/>';
    return s + '</g>';
  }
  function slabFront() {
    var r = ROOMS.mirror;
    return '<g pointer-events="none" transform="translate(' + r[2] + ' ' + r[3] + ') scale(' + r[1] + ')"><g clip-path="url(#gr-slab)"><image href="' + A + r[0] + '.webp" x="0" y="0" width="1536" height="1024" preserveAspectRatio="none"/></g></g>';
  }

  /* ---------- State ---------- */
  var st = null, tab = 'wash', mode = 'lobby', washPhase = 0, busy = false;
  var PHASES = ['shampoo', 'shower', 'dryer'];
  var doneSteps = {};
  function progress(k) {
    if (doneSteps[k]) return;
    doneSteps[k] = true;
    var n = Object.keys(doneSteps).length;
    P.Music.setLevel(n >= 3 ? 3 : n >= 2 ? 2 : 1);
  }
  function freshState(i) {
    return { client: i, style: D.CLIENTS[i].style, fur: null, stickers: [], outfit: -1, acc: 'none', bow: 'none', bowAt: 'pair', neck: 'none',
      nails: [null, null, null, null], gems: [false, false, false, false], messy: true, shiny: false, wash: [0, 0, 0, 0, 0], mood: '' };
  }
  var dogG = null, fxG = null;
  function drawDog(pop) {
    if (!dogG) return;
    dogG.inner.innerHTML = D.dog(st);
    if (pop) { dogG.inner.classList.remove('bounce'); void dogG.inner.getBoundingClientRect(); dogG.inner.classList.add('bounce'); }
  }
  var moodTimer = null;
  function happyMoment() {
    st.mood = 'happy'; drawDog(true);
    clearTimeout(moodTimer);
    moodTimer = setTimeout(function () { if (st && mode === 'studio' && tab !== 'photo') { st.mood = ''; drawDog(false); } }, 900);
  }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }
  function local(x, y) { return { x: (x - GX) / DS, y: (y - GY) / DS }; }

  /* ---------- Lobby ---------- */
  function showLobby() {
    mode = 'lobby'; P.clearHint();
    P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(room('lobby')));
    D.CLIENTS.forEach(function (c, i) {
      var x = 155 + i * 230;
      var look = freshState(i); look.messy = false; look.wash = [];
      var frame = g('<circle r="128" fill="url(#gr-glow)"/><circle r="110" fill="url(#gr-glass)"/>', '', 'translate(' + x + ' 290)');
      var clip = g('', '', 'translate(' + x + ' 290)');
      clip.setAttribute('clip-path', 'url(#gr-portrait)');
      var face = g(D.dog(look), '', 'translate(0 36) scale(.31)');
      clip.appendChild(face);
      var ring = g('<circle r="110" fill="none" stroke="url(#gr-ring)" stroke-width="12"/><circle r="117" fill="none" stroke="#FFFFFF" stroke-width="3"/>', '', 'translate(' + x + ' 290)');
      var wrap = g('', 'tap-target');
      wrap.appendChild(frame); wrap.appendChild(clip); wrap.appendChild(ring);
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - 115); hit.setAttribute('y', 165); hit.setAttribute('width', 230); hit.setAttribute('height', 255);
      hit.setAttribute('fill', '#FFFFFF'); hit.setAttribute('fill-opacity', '0');
      wrap.appendChild(hit);
      wrap.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.boing(); face.inner.setAttribute('class', 'hop');
        warmPup(i);
        setTimeout(function () { st = freshState(i); doneSteps = {}; openStudio('wash'); }, 650);
      });
      scene.appendChild(wrap);
    });
    var looks = P.Store.get('groom.looks', []);
    looks.slice(0, 6).forEach(function (raw, i) {
      var look = D.normalize(JSON.parse(JSON.stringify(raw))); look.wash = [];
      var x = 120 + i * 152;
      var ph = g('<g transform="rotate(' + ((i % 2) ? 4 : -4) + ')"><rect x="-8" y="-92" width="16" height="22" rx="3" fill="#E6A15A"/><rect x="-64" y="-76" width="128" height="156" rx="8" fill="#FFFFFF" stroke="#EBD3E0" stroke-width="3"/><rect x="-54" y="-66" width="108" height="112" fill="url(#gr-glass)"/><g clip-path="url(#gr-photo)"><g transform="translate(0 4) scale(.13)">' + D.dog(look) + '</g></g></g>', 'tap-target', 'translate(' + x + ' 620)');
      ph.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.sparkle();
        st = look; st.messy = false; st.wash = [3, 3, 3, 3, 3]; st.mood = ''; st.shiny = true;
        if (!st.nails) st.nails = [null, null, null, null];
        if (!st.gems) st.gems = [false, false, false, false];
        setTimeout(function () { openStudio('dress'); }, 300);
      });
      scene.appendChild(ph);
    });
    top.innerHTML = '';
    var home = P.el('button', 'icon-btn', pic('btn-home')); home.setAttribute('aria-label', 'Game menu');
    P.onTap(home, function () { sfx.tap(); location.href = 'index.html'; });
    top.appendChild(home);
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    tray.innerHTML = '';
    tray.appendChild(P.el('div', '', '<svg viewBox="-80 -60 160 120" width="160" height="120"><g class="wobble"><circle r="50" fill="#FFFFFF" stroke="#FF8FC8" stroke-width="6"/><g transform="translate(0 4) scale(1.3)">' + PAWPRINT + '</g></g></svg>'));
  }
  var resetExtra = [{ label: 'Clear the saved puppy photos', fn: function () { P.Store.set('groom.looks', []); if (mode === 'lobby') showLobby(); } }];

  /* ---------- Studio ---------- */
  var tabBtns = {};
  function openStudio(which) {
    mode = 'studio';
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', pic('btn-back')); back.setAttribute('aria-label', 'Pick a puppy');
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
  var pawG = null;
  function setTab(id) {
    tab = id; P.clearHint();
    if (st.mood === 'happy' && id !== 'photo') st.mood = '';
    Object.keys(tabBtns).forEach(function (k) { tabBtns[k].classList.toggle('on', k === id); });
    scene.innerHTML = '';
    if (id === 'nails') {
      scene.appendChild(g(room('nails')));
      dogG = null;
      pawG = g(D.paw(st), '', 'translate(' + HX + ' ' + HY + ') scale(' + PS + ')');
      scene.appendChild(pawG);
    } else {
      pawG = null;
      scene.appendChild(g(room('mirror')));
      dogG = g('', '', 'translate(' + GX + ' ' + GY + ') scale(' + DS + ')');
      scene.appendChild(dogG);
      scene.appendChild(g(slabFront()));
      drawDog(false);
      dogG.addEventListener('pointerdown', function (e) { e.preventDefault(); if (tab !== 'wash' && tab !== 'photo') { sfx.boing(); happyMoment(); } });
    }
    fxG = g(''); scene.appendChild(fxG);
    tray.innerHTML = '';
    ({ wash: trayWash, fur: trayFur, nails: trayNails, dress: trayDress, photo: takePhoto })[id]();
  }

  /* ---------- Wash: shampoo, rinse, dry ---------- */
  function washPos(i) { var p = D.WASH_SPOTS[i]; return { x: GX + p[0] * DS, y: GY + p[1] * DS }; }
  function washTargets() {
    return D.WASH_SPOTS.map(function (p, i) { var q = washPos(i); return { i: i, x: q.x, y: q.y, r: 85 }; });
  }
  function trayWash() {
    if (!st.messy && st.wash.every(function (w) { return w === 3; })) { washDone(false); return; }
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
          if (Math.hypot(p.x - GX, p.y - (GY - 40)) < 280) {
            if (washPhase === 1) { if (Math.random() < .2) sfx.water(); } else if (washPhase === 2) { if (Math.random() < .15) sfx.whoosh(); } else sfx.scrub();
          }
          targets.forEach(function (t) {
            if (st.wash[t.i] !== washPhase) return;
            if (Math.hypot(p.x - t.x, p.y - t.y) < t.r) { st.wash[t.i] = washPhase + 1; hit = true; sparkleAt(t.x, t.y, washPhase === 0 ? ['#FFFFFF', '#B5E3F7'] : washPhase === 1 ? ['#38B6FF', '#FFFFFF'] : null); }
          });
          if (hit) {
            if (washPhase === 0) { sfx.pop(); st.messy = false; }
            if (washPhase === 2) { st.shiny = st.wash.every(function (w) { return w === 3; }); sfx.sparkle(); }
            drawDog(false);
          }
        },
        onEnd: function () {
          if (st.wash.every(function (w) { return w === washPhase + 1; })) {
            busy = true; tray.innerHTML = '';
            setTimeout(function () {
              busy = false;
              if (tab !== 'wash') return;
              if (washPhase === 2) washDone(true); else trayWash();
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
    st.messy = false; st.shiny = true; progress('wash');
    if (celebrate) { sfx.yay(); P.confetti(40); happyMoment(); } else drawDog(false);
    var next = P.el('button', 'tool pop-in', TABS[1].icon); next.setAttribute('aria-label', 'Go to fur styles');
    P.onTap(next, function () { sfx.tap(); setTab('fur'); });
    tray.appendChild(next);
  }

  /* ---------- Shared tray helpers ---------- */
  function swatch(content, sel, fn, isColor, cls) {
    var b = P.el('button', 'swatch' + (cls ? ' ' + cls : '') + (sel ? ' sel' : ''), isColor ? '' : content);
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
  function changed() { progress(tab); drawDog(true); sfx.sparkle(); var c = clientOf(GX, GY - 160); P.burst(c.x, c.y, 8); }
  var NONE_ICON = svgIcon('<circle r="34" fill="none" stroke="#D7C6E3" stroke-width="8"/>');
  var HEAD_VB = '-500 -512 1000 900';   // the head and ears of the pup canvas

  /* ---------- Fur styles and colors ---------- */
  function trayFur() {
    var styleBtns = D.STYLES.map(function (s) {
      var look = { client: st.client, style: s, fur: st.fur, outfit: -1, neck: 'none', bow: 'none', acc: 'none', stickers: [], mood: '' };
      return swatch(svgIcon(D.dog(look, { noWash: true }), HEAD_VB), st.style === s, function () { st.style = s; changed(); }, false, 'pic');
    });
    group('style', pic('icon-comb'), styleBtns);
    var tone = D.toneOf(st);
    var colorBtns = D.FUR_COLORS.map(function (c) {
      return swatch(D.FUR_SWATCH[c], tone === c, function () {
        st.fur = c;
        // the neat cut shows no fur layer, so a colour gives the pup a fluffy cut to show it
        if (st.style === 'neat') st.style = D.CLIENTS[st.client].style !== 'neat' ? D.CLIENTS[st.client].style : 'teddy';
        changed();
        if (tab === 'fur') { tray.innerHTML = ''; trayFur(); }
      }, true);
    });
    group('color', pic('icon-palette'), colorBtns);
  }

  /* ---------- Paw polish ---------- */
  function drawPaw() { if (pawG) pawG.inner.innerHTML = D.paw(st); progress('nails'); }
  function clawPos(i) { var n = D.clawCenter(st ? st.client : 0, i); return { x: HX + n.x * PS, y: HY + n.y * PS }; }
  function trayNails() {
    D.POLISH.forEach(function (c) {
      var html = pic('polish-' + c);
      var b = P.el('button', 'swatch pic', html); tray.appendChild(b);
      b.setAttribute('data-grp', 'polish');
      P.makeDraggable(b, function () {
        return {
          html: html, size: 90, lift: 55,
          onTap: function () {
            for (var i = 0; i < 4; i++) st.nails[i] = c;
            drawPaw(); sfx.sparkle();
            for (var j = 0; j < 4; j++) { var q = clawPos(j); sparkleAt(q.x, q.y); }
          },
          onMove: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            for (var i = 0; i < 4; i++) {
              var q = clawPos(i);
              if (st.nails[i] !== c && Math.hypot(p.x - q.x, p.y - q.y) < 62) { st.nails[i] = c; drawPaw(); sfx.pop(); sparkleAt(q.x, q.y); }
            }
          },
          onEnd: function () {}
        };
      });
    });
    tray.appendChild(P.el('span', 'break'));
    var gemHtml = pic('nail-gem', 512);
    var gem = P.el('button', 'swatch pic', gemHtml); tray.appendChild(gem);
    gem.setAttribute('data-grp', 'gem');
    P.makeDraggable(gem, function () {
      return {
        html: gemHtml, size: 70, lift: 45,
        onTap: function () { var i = st.gems.indexOf(false); if (i < 0) i = Math.floor(Math.random() * 4); st.gems[i] = true; drawPaw(); sfx.pop(); var q = clawPos(i); sparkleAt(q.x, q.y); },
        onMove: function (x, y) {
          var p = P.svgPoint(svg, x, y);
          for (var i = 0; i < 4; i++) {
            var q = clawPos(i);
            if (!st.gems[i] && Math.hypot(p.x - q.x, p.y - q.y) < 62) { st.gems[i] = true; drawPaw(); sfx.pop(); sparkleAt(q.x, q.y); }
          }
        },
        onEnd: function () {}
      };
    });
    var wipe = P.el('button', 'swatch pic', TOOLS.sponge); tray.appendChild(wipe);
    wipe.setAttribute('data-grp', 'wipe');
    P.onTap(wipe, function () { st.nails = [null, null, null, null]; st.gems = [false, false, false, false]; sfx.whoosh(); drawPaw(); });
    P.hint(tray.querySelector('.swatch'), function () { var q = clawPos(1); return clientOf(q.x, q.y); }, 6000);
  }

  /* ---------- Dress-up: outfits, collars, bows, accessories, stickers ---------- */
  var OUTFIT_VB = '-260 176 520 340', COLLAR_VB = '-190 250 380 250';
  var ACC_ICON = { crown: 'acc-crown', headband: 'acc-headband', clips: 'acc-clips', flower: 'acc-flower' };
  function trayDress() {
    group('outfit', pic('tab-dress'), [swatch(NONE_ICON, st.outfit < 0, function () { st.outfit = -1; changed(); })].concat(D.OUTFITS.map(function (o, i) {
      return swatch(layerIcon('outfit-' + o, OUTFIT_VB), st.outfit === i, function () { st.outfit = i; changed(); }, false, 'wide');
    })));
    group('neck', layerIcon('collar-heart', COLLAR_VB), [swatch(NONE_ICON, st.neck === 'none', function () { st.neck = 'none'; changed(); })].concat(D.COLLARS.map(function (n) {
      return swatch(layerIcon('collar-' + n, COLLAR_VB), st.neck === n, function () { st.neck = n; changed(); }, false, 'wide');
    })));
    group('bow', pic('acc-bow', 512), [swatch(NONE_ICON, st.bow === 'none', function () { st.bow = 'none'; changed(); })].concat(D.BOWS.map(function (b) {
      return swatch(pic(b === 'satin' ? 'acc-bow' : 'bow-' + b, 512), st.bow === b, function () { st.bow = b; changed(); refreshDress(); }, false, 'pic');
    })));
    var at = st.bowAt || 'pair';
    group('bowAt', pic('acc-bow', 512), D.BOW_PLACES.map(function (w) {
      var look = { client: st.client, style: st.style, fur: st.fur, outfit: -1, neck: 'none', bow: st.bow && st.bow !== 'none' ? st.bow : 'satin', bowAt: w, acc: 'none', stickers: [], mood: '' };
      var b = swatch(svgIcon(D.dog(look, { noWash: true }), HEAD_VB), at === w, function () {
        st.bowAt = w; if (!st.bow || st.bow === 'none') st.bow = 'satin'; changed(); refreshDress();
      }, false, 'pic');
      b.setAttribute('aria-label', 'Bow ' + w);
      return b;
    }));
    group('acc', pic('acc-crown', 512), [swatch(NONE_ICON, st.acc === 'none', function () { st.acc = 'none'; changed(); })].concat(D.ACCS.map(function (a) {
      return swatch(pic(ACC_ICON[a], 512), st.acc === a, function () { st.acc = a; changed(); }, false, 'pic');
    })));
    tray.appendChild(P.el('span', 'group-icon', pic('sticker-star', 512)));
    ['star', 'heart', 'flower'].forEach(function (t) {
      var html = pic('sticker-' + t, 512);
      var b = P.el('button', 'swatch pic', html); tray.appendChild(b);
      b.setAttribute('data-grp', 'sticker');
      P.makeDraggable(b, function () {
        return {
          html: html, size: 80, lift: 45,
          onTap: function () { var q = TAP_SPOTS[st.stickers.length % TAP_SPOTS.length]; addSticker(t, GX + q[0] * DS + Math.random() * 20 - 10, GY + q[1] * DS + Math.random() * 20 - 10); },
          onEnd: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            if (Math.hypot(p.x - GX, p.y - (GY - 20)) < 240) { addSticker(t, p.x, p.y); return 'consume'; }
            sfx.drop();
          }
        };
      });
    });
    var wipe = P.el('button', 'swatch pic', TOOLS.sponge); tray.appendChild(wipe);
    wipe.setAttribute('data-grp', 'wipe');
    P.onTap(wipe, function () { st.stickers = []; sfx.whoosh(); drawDog(true); });
  }
  /* redraw the dress tray so the bow-place buttons show the bow just picked */
  function refreshDress() {
    if (tab !== 'dress') return;
    var keep = tray.scrollLeft, keepTop = tray.scrollTop;
    tray.innerHTML = ''; trayDress();
    tray.scrollLeft = keep; tray.scrollTop = keepTop;
  }
  // where a tapped sticker lands, in the pup's frame: ears, top of the head and shoulders (not the face)
  var TAP_SPOTS = [[-330, -120], [330, -120], [-200, 330], [200, 330], [-150, -330], [150, -330], [0, 420]];
  function addSticker(t, x, y) {
    var q = local(x, y);
    st.stickers.push({ t: t, x: Math.round(q.x), y: Math.round(q.y), r: Math.round(Math.random() * 30 - 15), u: 1 });
    if (st.stickers.length > 12) st.stickers.shift();
    sfx.pop(); drawDog(false); sparkleAt(x, y); progress('dress');
  }

  /* ---------- Photo ---------- */
  function takePhoto() {
    busy = true;
    sfx.shutter(); P.flash();
    st.mood = 'happy'; drawDog(false);
    setTimeout(function () {
      P.confetti(80); sfx.yay(); P.Music.celebrate();
      var frame = g('<g class="pop-in"><rect x="-320" y="-330" width="640" height="650" rx="20" fill="none" stroke="#FFFFFF" stroke-width="36"/><rect x="-342" y="-352" width="684" height="694" rx="26" fill="none" stroke="#F3D3E5" stroke-width="6"/></g>', '', 'translate(' + GX + ' ' + (GY + 2) + ')');
      fxG.appendChild(frame);
      var corners = [['sticker-heart', -310, -320], ['sticker-star', 310, -320], ['sticker-flower', -310, 310], ['sticker-heart', 310, 310]];
      corners.forEach(function (c, i) {
        fxG.appendChild(g(D.img(c[0], -45, -45, 90, 90), 'pop-in', 'translate(' + (GX + c[1]) + ' ' + (GY + 2 + c[2]) + ') rotate(' + (i % 2 ? 12 : -12) + ')'));
      });
      var looks = P.Store.get('groom.looks', []);
      var save = JSON.parse(JSON.stringify(st)); save.wash = []; save.messy = false; save.mood = 'happy';
      looks.unshift(save); P.Store.set('groom.looks', looks.slice(0, 6));
      busy = false;
      var again = P.el('button', 'tool pop-in', pic('btn-check'));
      again.setAttribute('aria-label', 'Pick a new puppy');
      P.onTap(again, function () { sfx.tap(); showLobby(); });
      tray.appendChild(again);
    }, 350);
  }

  // read-only peek used by the automated test
  window.__groom = { get: function () { return { mode: mode, tab: tab, st: st, washPhase: washPhase }; }, clawPos: clawPos, washPos: washPos };
  P.Music.want();
  showLobby();
})();
