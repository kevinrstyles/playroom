/* Sparkle Studio: an original beauty salon game for little kids.
   Wash, hair, makeup, nails, dress-up and a photo. No wrong answers. */
(function () {
  'use strict';
  var P = window.Play, G = window.Girl, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var GX = 500, GY = 420;      // where the friend sits
  var HX = 500, HY = 520;      // where the hand sits in the nail station

  svg.insertAdjacentHTML('afterbegin', G.defs());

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
    shampoo: '<svg viewBox="0 0 120 120"><circle cx="86" cy="22" r="10" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/><circle cx="100" cy="42" r="7" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/><rect x="44" y="8" width="12" height="20" rx="4" fill="#9AA7B8"/><rect x="36" y="4" width="32" height="10" rx="5" fill="#9AA7B8"/><rect x="30" y="26" width="40" height="14" rx="6" fill="#FFFFFF" stroke="#8A63C9" stroke-width="4"/><rect x="22" y="38" width="56" height="74" rx="18" fill="#B98CF2" stroke="#8A63C9" stroke-width="5"/><path d="M50 66 c-8 -10 -20 2 0 16 c20 -14 8 -26 0 -16 Z" fill="#FFFFFF"/></svg>',
    shower: '<svg viewBox="0 0 120 120"><path d="M24 108 L54 60" stroke="#9AA7B8" stroke-width="14" stroke-linecap="round"/><ellipse cx="68" cy="44" rx="34" ry="22" transform="rotate(-30 68 44)" fill="#D8E0EA" stroke="#9AA7B8" stroke-width="5"/><g fill="#7FC8F8"><circle cx="84" cy="78" r="5"/><circle cx="98" cy="68" r="5"/><circle cx="94" cy="92" r="5"/><circle cx="108" cy="82" r="5"/><circle cx="80" cy="100" r="5"/></g></svg>',
    dryer: '<svg viewBox="0 0 120 120"><rect x="44" y="60" width="22" height="50" rx="9" fill="#FF8FB8" stroke="#E0558E" stroke-width="5"/><rect x="10" y="22" width="76" height="50" rx="25" fill="#FF8FB8" stroke="#E0558E" stroke-width="5"/><rect x="80" y="32" width="22" height="30" rx="6" fill="#FFC6DA" stroke="#E0558E" stroke-width="5"/><circle cx="36" cy="47" r="12" fill="#FFFFFF"/><path d="M108 36 q8 4 0 8 M108 50 q8 4 0 8" stroke="#7FC8F8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    sponge: '<svg viewBox="0 0 120 120"><rect x="16" y="30" width="88" height="60" rx="26" fill="#FFC6DA" stroke="#F38BB4" stroke-width="5"/><circle cx="42" cy="54" r="6" fill="#F38BB4"/><circle cx="70" cy="68" r="7" fill="#F38BB4"/><circle cx="84" cy="48" r="5" fill="#F38BB4"/></svg>',
    camera: '<svg viewBox="0 0 120 120"><rect x="10" y="34" width="100" height="70" rx="18" fill="#7FD8F7" stroke="#3E8FD1" stroke-width="5"/><rect x="38" y="20" width="44" height="20" rx="8" fill="#7FD8F7" stroke="#3E8FD1" stroke-width="5"/><circle cx="60" cy="70" r="24" fill="#FFFFFF" stroke="#3E8FD1" stroke-width="5"/><circle cx="60" cy="70" r="12" fill="#26385C"/><circle cx="92" cy="50" r="6" fill="#FFD23F"/></svg>'
  };
  var TABS = [
    { id: 'wash', icon: '<svg viewBox="0 0 120 120"><circle cx="40" cy="44" r="24" fill="#E6F7FF" stroke="#7FC8F8" stroke-width="6"/><circle cx="78" cy="36" r="16" fill="#E6F7FF" stroke="#7FC8F8" stroke-width="6"/><circle cx="72" cy="80" r="28" fill="#E6F7FF" stroke="#7FC8F8" stroke-width="6"/><circle cx="64" cy="70" r="7" fill="#FFFFFF"/></svg>' },
    { id: 'hair', icon: '<svg viewBox="0 0 120 120"><path d="M24 70 C10 10 110 10 96 70 L100 110 L20 110 Z" fill="#C96A2B"/><circle cx="60" cy="62" r="30" fill="#FAD7BE"/><path d="M30 56 C34 26 86 26 90 56 C80 40 50 40 30 56 Z" fill="#C96A2B"/><circle cx="96" cy="40" r="10" fill="#FF6FAE"/></svg>' },
    { id: 'makeup', icon: '<svg viewBox="0 0 120 120"><rect x="44" y="62" width="32" height="48" rx="6" fill="#FFD23F" stroke="#E8A90C" stroke-width="5"/><path d="M48 62 L48 30 Q60 10 72 22 L72 62 Z" fill="#E63973" stroke="#B02659" stroke-width="5" stroke-linejoin="round"/></svg>' },
    { id: 'nails', icon: '<svg viewBox="0 0 120 120"><rect x="38" y="44" width="44" height="66" rx="16" fill="#FF6FAE" stroke="#D93A6E" stroke-width="5"/><rect x="46" y="14" width="28" height="34" rx="8" fill="#3A2A4A"/><path d="M52 64 q-4 14 0 30" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/></svg>' },
    { id: 'dress', icon: '<svg viewBox="0 0 120 120"><path d="M44 14 L60 28 L76 14 L88 40 L76 50 L96 108 L24 108 L44 50 L32 40 Z" fill="#B98CF2" stroke="#8A63C9" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="80" r="5" fill="#FFFFFF"/><circle cx="70" cy="90" r="5" fill="#FFFFFF"/><circle cx="62" cy="66" r="5" fill="#FFFFFF"/></svg>' },
    { id: 'photo', icon: TOOLS.camera }
  ];

  /* ---------- Background ---------- */
  var BG_DEFS = '<defs>' +
    '<linearGradient id="wall-salon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE0F0"/><stop offset="1" stop-color="#FFB8DC"/></linearGradient>' +
    '<pattern id="damask" width="90" height="90" patternUnits="userSpaceOnUse"><path transform="translate(45 45) scale(.5)" d="M0 -40 C20 -20 20 20 0 40 C-20 20 -20 -20 0 -40 Z M-40 0 C-20 -20 20 -20 40 0 C20 20 -20 20 -40 0 Z" fill="#FFFFFF" opacity=".32"/></pattern>' +
    '<clipPath id="mirror-clip"><ellipse cx="500" cy="420" rx="326" ry="386"/></clipPath>' +
    '<linearGradient id="cushion" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC2E2"/><stop offset="1" stop-color="#FF7FC0"/></linearGradient>' +
    '</defs>';
  function perfume(x, y, c, h) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-18" y="' + (-h) + '" width="36" height="' + h + '" rx="10" fill="' + c + '" opacity=".85"/><rect x="-18" y="' + (-h) + '" width="36" height="' + h + '" rx="10" fill="url(#sheen-d)"/>' +
      '<rect x="-7" y="' + (-h - 14) + '" width="14" height="16" rx="3" fill="url(#gold)"/><circle cx="0" cy="' + (-h - 20) + '" r="8" fill="url(#gold)"/></g>';
  }
  function plantArt(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="-30" cy="-70" rx="18" ry="48" transform="rotate(-30 -30 -70)" fill="#5FA873"/><ellipse cx="28" cy="-74" rx="18" ry="50" transform="rotate(28 28 -74)" fill="#4F9866"/><ellipse cx="0" cy="-92" rx="18" ry="56" fill="#6DB77F"/>' +
      '<path d="M-36 -20 L36 -20 L28 40 L-28 40 Z" fill="url(#rosegold)"/><rect x="-40" y="-26" width="80" height="12" rx="6" fill="#E7A99A"/></g>';
  }
  function studio(kind) {
    var s = BG_DEFS + '<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#wall-salon)"/><rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#damask)"/>';
    s += '<rect x="-2000" y="600" width="5000" height="3000" fill="#FFFFFF" opacity=".45"/><rect x="-2000" y="594" width="5000" height="10" fill="#FFFFFF"/>';
    if (kind === 'lobby') {
      // fairy lights for the photo string
      s += '<path d="M-2000 520 Q500 590 3000 520" fill="none" stroke="#C99AB5" stroke-width="4"/>';
      for (var x = -40; x <= 1040; x += 70) {
        var y = 520 + 70 * (1 - Math.pow((x - 500) / 2500, 2)) * 0.95;
        s += '<circle cx="' + x + '" cy="' + (y + 6).toFixed(1) + '" r="22" fill="url(#glow)"/><circle cx="' + x + '" cy="' + (y + 6).toFixed(1) + '" r="6" fill="#FFF8D6"/>';
      }
      s += plantArt(40, 760) + plantArt(960, 760);
    } else if (kind === 'nails') {
      s += '<ellipse cx="500" cy="740" rx="380" ry="90" fill="url(#cushion)"/><ellipse cx="500" cy="740" rx="380" ry="90" fill="url(#sheen-v)"/>';
      s += perfume(80, 560, '#F7B6D2', 70) + perfume(130, 560, '#CDBEF5', 54) + perfume(900, 560, '#B8EAE0', 60);
    } else {
      // vanity mirror with glowing bulbs
      s += '<ellipse cx="500" cy="420" rx="340" ry="400" fill="url(#rosegold)"/>';
      s += '<ellipse cx="500" cy="420" rx="326" ry="386" fill="url(#glass)"/>';
      s += '<g clip-path="url(#mirror-clip)"><path d="M140 300 L360 40 L420 40 L200 300 Z M180 420 L460 80 L490 80 L210 420 Z" fill="#FFFFFF" opacity=".45"/></g>';
      for (var i = 0; i < 14; i++) {
        var a = -Math.PI / 2 + i * Math.PI * 2 / 14, bx = 500 + Math.cos(a) * 342, by = 420 + Math.sin(a) * 402;
        s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="30" fill="url(#glow)"/><circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="11" fill="#FFFBEA" stroke="#F2D37A" stroke-width="2"/>';
      }
      s += '<rect x="20" y="470" width="130" height="12" rx="6" fill="url(#rosegold)"/>' + perfume(55, 470, '#F7B6D2', 64) + perfume(110, 470, '#CDBEF5', 48);
      s += plantArt(930, 600);
    }
    return s;
  }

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
    var c = G.CLIENTS[i];
    return { client: i, style: c.style, hair: c.hair, eyes: null, lips: null, blush: null, stickers: [],
      outfit: i % G.OUTFITS.length, acc: 'none', neck: 'none', nails: [null, null, null, null, null], gems: [false, false, false, false, false],
      messy: true, shiny: false, wash: [0, 0, 0, 0, 0] };
  }
  var girlG = null, fxG = null;
  function drawGirl(pop) {
    if (!girlG) return;
    girlG.inner.innerHTML = G.girl(st);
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
    G.CLIENTS.forEach(function (c, i) {
      var x = 155 + i * 230;
      var look = freshState(i); look.messy = false; look.wash = [];
      var frame = g('<circle r="118" fill="url(#glow)"/><circle r="112" fill="url(#glass)" stroke="url(#rosegold)" stroke-width="12"/>', '', 'translate(' + x + ' 290)');
      var clip = g('', '', 'translate(' + x + ' 290)');
      clip.setAttribute('clip-path', 'url(#clip-portrait)');
      var face = g(G.girl(look, { head: true }), '', 'translate(0 34) scale(.56)');
      clip.appendChild(face);
      var wrap = g('', 'tap-target');
      wrap.appendChild(frame); wrap.appendChild(clip);
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - 110); hit.setAttribute('y', 160); hit.setAttribute('width', 220); hit.setAttribute('height', 260);
      hit.setAttribute('fill', '#FFFFFF'); hit.setAttribute('fill-opacity', '0');
      wrap.appendChild(hit);
      wrap.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.boing(); face.inner.setAttribute('class', 'hop');
        setTimeout(function () { st = freshState(i); doneSteps = {}; openStudio('wash'); }, 650);
      });
      scene.appendChild(wrap);
    });
    // saved photos
    var looks = P.Store.get('salon.looks', []);
    looks.slice(0, 6).forEach(function (look, i) {
      var x = 120 + i * 152;
      var ph = g('<g transform="rotate(' + ((i % 2) ? 4 : -4) + ')"><rect x="-8" y="-92" width="16" height="22" rx="3" fill="url(#rosegold)"/><rect x="-64" y="-76" width="128" height="156" rx="8" fill="#FFFFFF" stroke="#EBD3E0" stroke-width="3"/><rect x="-54" y="-66" width="108" height="112" fill="url(#glass)"/><g clip-path="url(#clip-photo)"><g transform="translate(0 0) scale(.3)">' + G.girl(look, { head: true }) + '</g></g></g>', 'tap-target', 'translate(' + x + ' 620)');
      ph.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.sparkle();
        st = JSON.parse(JSON.stringify(look)); st.messy = false; st.wash = [3, 3, 3, 3, 3];
        setTimeout(function () { openStudio('dress'); }, 300);
      });
      scene.appendChild(ph);
    });
    top.innerHTML = '';
    var home = P.el('button', 'icon-btn', P.HOUSE); home.setAttribute('aria-label', 'Game menu');
    P.onTap(home, function () { sfx.tap(); location.href = 'index.html'; });
    top.appendChild(home);
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    tray.innerHTML = '';
    tray.appendChild(P.el('div', '', '<svg viewBox="-80 -60 160 120" width="160" height="120"><g class="wobble"><circle r="50" fill="#FFFFFF" stroke="#FFC4E1" stroke-width="6"/><path d="' + G.STAR + '" transform="scale(1.4)" fill="#FFD23F" stroke="#E8A90C" stroke-width="3"/></g></svg>'));
  }
  var resetExtra = [{ label: 'Clear the saved photos', fn: function () { P.Store.set('salon.looks', []); if (mode === 'lobby') showLobby(); } }];

  /* ---------- Studio ---------- */
  var tabBtns = {};
  function openStudio(which) {
    mode = 'studio';
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', P.BACK); back.setAttribute('aria-label', 'Pick a friend');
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
      handG = g(G.hand(st), '', 'translate(' + HX + ' ' + HY + ') scale(1.25)');
      scene.appendChild(handG);
    } else {
      scene.appendChild(g(studio(false)));
      girlG = g('', '', 'translate(' + GX + ' ' + GY + ')');
      scene.appendChild(girlG);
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
      var look = JSON.parse(JSON.stringify(st)); look.style = s; look.acc = 'none'; look.stickers = [];
      return swatch(svgIcon('<g transform="translate(0 6) scale(.23)">' + G.girl(look, { head: true }) + '</g>'), st.style === s, function () { st.style = s; changed(); });
    });
    group('style', svgIcon('<path d="M-30 -20 L30 30 M-30 30 L30 -20" stroke="#9AA7B8" stroke-width="10" stroke-linecap="round"/><circle cx="-34" cy="-26" r="14" fill="none" stroke="#FF6FAE" stroke-width="8"/><circle cx="-34" cy="36" r="14" fill="none" stroke="#FF6FAE" stroke-width="8"/>'), styleBtns);
    var colorBtns = G.HAIR_COLORS.map(function (c) { return swatch(c, st.hair === c, function () { st.hair = c; changed(); trayRefreshStyles(); }, true); });
    group('color', svgIcon('<circle r="40" fill="url(#grad-rainbow)"/>'), colorBtns);
  }
  function trayRefreshStyles() { if (tab === 'hair') { tray.innerHTML = ''; trayHair(); } }

  /* ---------- Makeup: eyes, lips, cheeks, stickers ---------- */
  var EYES = ['#B07CFF', '#4FC3FF', '#FF8FD0', '#5FE0A0', '#FFD23F', '#FF8A5C'];
  var LIPS = ['#FF3D8B', '#FF6FA8', '#E0115F', '#B04CFF', '#FF7A45', '#E8828F'];
  var BLUSH = ['#FF7F9E', '#FFA3C8', '#FF6FAE', '#FFAE85'];
  var EYE_ICON = svgIcon('<path d="M-46 0 Q0 -44 46 0 Q0 44 -46 0 Z" fill="#FFFFFF" stroke="#3A2A4A" stroke-width="6"/><circle r="16" fill="#6B4A2E"/><circle r="7" fill="#1E1424"/>');
  var LIP_ICON = svgIcon('<path d="M-46 -4 Q-22 -30 0 -14 Q22 -30 46 -4 Q0 50 -46 -4 Z" fill="#E63973" stroke="#B02659" stroke-width="5"/>');
  var CHEEK_ICON = svgIcon('<circle r="40" fill="#FAD7BE"/><circle cx="-16" cy="10" r="12" fill="#FF9AA2"/><circle cx="20" cy="10" r="12" fill="#FF9AA2"/>');
  var STICKER_ICON = svgIcon('<path d="' + G.STAR + '" transform="scale(1.6)" fill="#FFD23F"/>');
  function trayMakeup() {
    group('eyes', EYE_ICON, EYES.map(function (c) { return swatch(c, st.eyes === c, function () { st.eyes = c; changed(); }, true); }));
    group('lips', LIP_ICON, LIPS.map(function (c) { return swatch(c, st.lips === c, function () { st.lips = c; changed(); }, true); }));
    group('blush', CHEEK_ICON, BLUSH.map(function (c) { return swatch(c, st.blush === c, function () { st.blush = c; changed(); }, true); }));
    tray.appendChild(P.el('span', 'group-icon', STICKER_ICON));
    ['star', 'heart', 'flower'].forEach(function (t) {
      var html = svgIcon('<g transform="scale(1.7)">' + G.sticker(t) + '</g>');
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
  function bottle(c) {
    var fill = c === 'glitter' ? 'url(#pat-glitter)' : c === 'rainbow' ? 'url(#grad-rainbow)' : c;
    return svgIcon('<rect x="-12" y="-46" width="24" height="26" rx="6" fill="#3A2A4A"/><rect x="-26" y="-22" width="52" height="64" rx="16" fill="' + fill + '" stroke="#FFFFFF" stroke-width="4"/><path d="M-12 -6 q-4 16 0 32" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>');
  }
  function drawHand() { if (handG) handG.inner.innerHTML = G.hand(st); progress('nails'); }
  function nailPos(i) { var n = G.nailCenter(i); return { x: HX + n.x * 1.25, y: HY + n.y * 1.25 }; }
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
    var gemHtml = svgIcon('<path d="M0 -40 L34 0 L0 40 L-34 0 Z" fill="#E9F8FF" stroke="#7FC8F8" stroke-width="6"/><path d="M-14 -10 L0 -26" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>');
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
  var ACC = ['none', 'crown', 'bow', 'flower', 'headband', 'clips'];
  var NECK = ['none', 'pearls', 'heart'];
  var NONE_ICON = svgIcon('<circle r="34" fill="none" stroke="#D7C6E3" stroke-width="8"/>');
  function trayDress() {
    group('outfit', TABS[4].icon, G.OUTFITS.map(function (o, i) {
      var fill = o.p === 'none' ? o.c : o.c;
      return swatch(svgIcon('<path d="M-22 -40 L0 -26 L22 -40 L38 -14 L26 -4 L42 44 L-42 44 L-26 -4 L-38 -14 Z" fill="' + fill + '"/>' + (o.p !== 'none' ? '<path d="M-22 -40 L0 -26 L22 -40 L38 -14 L26 -4 L42 44 L-42 44 L-26 -4 L-38 -14 Z" transform="scale(1)" fill="url(#pat-' + o.p + ')"/>' : '')), st.outfit === i, function () { st.outfit = i; changed(); });
    }));
    group('acc', svgIcon('<path d="M-44 20 L-52 -30 L-22 -6 L0 -40 L22 -6 L52 -30 L44 20 Z" fill="#FFD23F" stroke="#E8A90C" stroke-width="5" stroke-linejoin="round"/>'), ACC.map(function (a) {
      var look = { client: st.client, style: 'bob', hair: '#E9DDF0', acc: a, stickers: [], eyes: null, lips: null, blush: null };
      var icon = a === 'none' ? NONE_ICON : svgIcon('<g transform="translate(0 30) scale(.24)">' + G.girl(look, { head: true }) + '</g>');
      return swatch(icon, st.acc === a, function () { st.acc = a; changed(); });
    }));
    group('neck', svgIcon('<path d="M-40 -20 Q0 40 40 -20" fill="none" stroke="#FFD23F" stroke-width="6"/><path transform="translate(0 22) scale(1.1)" d="' + G.HEART + '" fill="#FF5C8D"/>'), NECK.map(function (n) {
      var icon = n === 'none' ? NONE_ICON : n === 'pearls' ? svgIcon('<path d="M-40 -20 Q0 50 40 -20" fill="none" stroke="#F3EAF7" stroke-width="16" stroke-dasharray="1 15" stroke-linecap="round"/>') :
        svgIcon('<path d="M-40 -24 Q0 30 40 -24" fill="none" stroke="#FFD23F" stroke-width="5"/><path transform="translate(0 16)" d="' + G.HEART + '" fill="#FF5C8D"/>');
      return swatch(icon, st.neck === n, function () { st.neck = n; changed(); });
    }));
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
      var again = P.el('button', 'tool pop-in', '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#9BE38E" stroke="#5BBF6A" stroke-width="6"/><path d="M40 62 L54 76 L82 44" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>');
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
