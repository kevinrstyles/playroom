/* Pup Spa: an original puppy grooming salon for little kids.
   Wash, fur styles, paw polish, dress-up and a photo. No wrong answers. */
(function () {
  'use strict';
  var P = window.Play, G = window.Girl, D = window.Dogs, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var GX = 500, GY = 420;      // where the puppy sits
  var HX = 500, HY = 540;      // where the paw sits in the nail station
  var PAW_SCALE = 1.5;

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
  var PAWPRINT = '<g fill="#FF4FA3"><ellipse cx="0" cy="12" rx="22" ry="18"/><circle cx="-24" cy="-12" r="9"/><circle cx="-8" cy="-26" r="9"/><circle cx="10" cy="-26" r="9"/><circle cx="26" cy="-12" r="9"/></g>';

  var TOOLS = {
    shampoo: '<svg viewBox="0 0 120 120"><circle cx="86" cy="22" r="10" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/><circle cx="100" cy="42" r="7" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/><rect x="44" y="8" width="12" height="20" rx="4" fill="#9AA7B8"/><rect x="36" y="4" width="32" height="10" rx="5" fill="#9AA7B8"/><rect x="30" y="26" width="40" height="14" rx="6" fill="#FFFFFF" stroke="#0FA894" stroke-width="4"/><rect x="22" y="38" width="56" height="74" rx="18" fill="#3FD8C2" stroke="#0FA894" stroke-width="5"/><g transform="translate(50 76) scale(.6)"><rect x="-26" y="-8" width="52" height="16" rx="8" fill="#FFFFFF"/><circle cx="-26" cy="-8" r="9" fill="#FFFFFF"/><circle cx="-26" cy="8" r="9" fill="#FFFFFF"/><circle cx="26" cy="-8" r="9" fill="#FFFFFF"/><circle cx="26" cy="8" r="9" fill="#FFFFFF"/></g></svg>',
    shower: '<svg viewBox="0 0 120 120"><path d="M24 108 L54 60" stroke="#9AA7B8" stroke-width="14" stroke-linecap="round"/><ellipse cx="68" cy="44" rx="34" ry="22" transform="rotate(-30 68 44)" fill="#D8E0EA" stroke="#9AA7B8" stroke-width="5"/><g fill="#38B6FF"><circle cx="84" cy="78" r="5"/><circle cx="98" cy="68" r="5"/><circle cx="94" cy="92" r="5"/><circle cx="108" cy="82" r="5"/><circle cx="80" cy="100" r="5"/></g></svg>',
    dryer: '<svg viewBox="0 0 120 120"><rect x="44" y="60" width="22" height="50" rx="9" fill="#FF4FA3" stroke="#D02F82" stroke-width="5"/><rect x="10" y="22" width="76" height="50" rx="25" fill="#FF4FA3" stroke="#D02F82" stroke-width="5"/><rect x="80" y="32" width="22" height="30" rx="6" fill="#FF8FC8" stroke="#D02F82" stroke-width="5"/><circle cx="36" cy="47" r="12" fill="#FFFFFF"/><path d="M108 36 q8 4 0 8 M108 50 q8 4 0 8" stroke="#38B6FF" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    sponge: '<svg viewBox="0 0 120 120"><rect x="16" y="30" width="88" height="60" rx="26" fill="#FFC6DA" stroke="#F38BB4" stroke-width="5"/><circle cx="42" cy="54" r="6" fill="#F38BB4"/><circle cx="70" cy="68" r="7" fill="#F38BB4"/><circle cx="84" cy="48" r="5" fill="#F38BB4"/></svg>',
    camera: '<svg viewBox="0 0 120 120"><rect x="10" y="34" width="100" height="70" rx="18" fill="#3FD8C2" stroke="#0FA894" stroke-width="5"/><rect x="38" y="20" width="44" height="20" rx="8" fill="#3FD8C2" stroke="#0FA894" stroke-width="5"/><circle cx="60" cy="70" r="24" fill="#FFFFFF" stroke="#0FA894" stroke-width="5"/><circle cx="60" cy="70" r="12" fill="#26385C"/><circle cx="92" cy="50" r="6" fill="#FFD23F"/></svg>'
  };
  var TABS = [
    { id: 'wash', icon: '<svg viewBox="0 0 120 120"><circle cx="40" cy="44" r="24" fill="#E6F7FF" stroke="#38B6FF" stroke-width="6"/><circle cx="78" cy="36" r="16" fill="#E6F7FF" stroke="#38B6FF" stroke-width="6"/><circle cx="72" cy="80" r="28" fill="#E6F7FF" stroke="#38B6FF" stroke-width="6"/><circle cx="64" cy="70" r="7" fill="#FFFFFF"/></svg>' },
    { id: 'fur', icon: '<svg viewBox="0 0 120 120"><rect x="20" y="30" width="80" height="34" rx="14" fill="#FF4FA3"/><path d="M28 64 L28 96 M40 64 L40 100 M52 64 L52 96 M64 64 L64 100 M76 64 L76 96 M88 64 L88 100" stroke="#9AA7B8" stroke-width="6" stroke-linecap="round"/><circle cx="92" cy="26" r="16" fill="#F6E3C0"/><circle cx="104" cy="38" r="12" fill="#F6E3C0"/></svg>' },
    { id: 'nails', icon: '<svg viewBox="0 0 120 120"><rect x="16" y="44" width="40" height="62" rx="14" fill="#FF4FA3" stroke="#D02F82" stroke-width="5"/><rect x="24" y="18" width="24" height="30" rx="7" fill="#3A2A4A"/><g transform="translate(86 74) scale(.85)">' + PAWPRINT + '</g></svg>' },
    { id: 'dress', icon: '<svg viewBox="0 0 120 120"><path d="M14 30 Q60 50 106 30 L60 110 Z" fill="#8F5CFF"/><path d="M14 30 Q60 50 106 30 L60 110 Z" fill="url(#pat-stars)"/><path d="M10 22 Q60 44 110 22 L110 36 Q60 58 10 36 Z" fill="#6B3FD6"/></svg>' },
    { id: 'photo', icon: TOOLS.camera }
  ];

  /* ---------- Background: aqua tiles and pink trim ---------- */
  var BG_DEFS = '<defs>' +
    '<linearGradient id="wall-groom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8F6EE"/><stop offset="1" stop-color="#8FE6D8"/></linearGradient>' +
    '<pattern id="tiles" width="80" height="80" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="74" height="74" rx="12" fill="#FFFFFF" opacity=".28"/></pattern>' +
    '<clipPath id="mirror-clip-g"><ellipse cx="500" cy="420" rx="326" ry="386"/></clipPath>' +
    '<linearGradient id="cushion-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC2E2"/><stop offset="1" stop-color="#FF7FC0"/></linearGradient>' +
    '</defs>';
  function bottleArt(x, y, c, h) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-18" y="' + (-h) + '" width="36" height="' + h + '" rx="10" fill="' + c + '"/><rect x="-18" y="' + (-h) + '" width="36" height="' + h + '" rx="10" fill="url(#sheen-d)"/>' +
      '<rect x="-7" y="' + (-h - 14) + '" width="14" height="16" rx="3" fill="#FFFFFF"/></g>';
  }
  function studio(kind) {
    var s = BG_DEFS + '<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#wall-groom)"/><rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#tiles)"/>';
    s += '<rect x="-2000" y="600" width="5000" height="3000" fill="#FFE0F0"/><rect x="-2000" y="590" width="5000" height="16" fill="#FF8FC8"/>';
    var faint = PAWPRINT.replace('fill="#FF4FA3"', 'fill="#FF4FA3" fill-opacity=".35"');
    for (var x = -540; x < 1600; x += 120) s += '<g transform="translate(' + (x + 60) + ' 690) scale(.7)">' + faint + '</g>';
    if (kind === 'lobby') {
      s += '<path d="M-2000 520 Q500 590 3000 520" fill="none" stroke="#C99AB5" stroke-width="4"/>';
      for (var lx = -40; lx <= 1040; lx += 70) {
        var ly = 520 + 70 * (1 - Math.pow((lx - 500) / 2500, 2)) * 0.95;
        s += '<circle cx="' + lx + '" cy="' + (ly + 6).toFixed(1) + '" r="22" fill="url(#glow)"/><circle cx="' + lx + '" cy="' + (ly + 6).toFixed(1) + '" r="6" fill="#FFF8D6"/>';
      }
    } else if (kind === 'nails') {
      s += '<ellipse cx="500" cy="740" rx="380" ry="90" fill="url(#cushion-g)"/><ellipse cx="500" cy="740" rx="380" ry="90" fill="url(#sheen-v)"/>';
      s += bottleArt(80, 560, '#FF4FA3', 60) + bottleArt(130, 560, '#8F5CFF', 50) + bottleArt(900, 560, '#38B6FF', 56);
    } else {
      s += '<ellipse cx="500" cy="420" rx="340" ry="400" fill="url(#rosegold)"/>';
      s += '<ellipse cx="500" cy="420" rx="326" ry="386" fill="url(#glass)"/>';
      s += '<g clip-path="url(#mirror-clip-g)"><path d="M140 300 L360 40 L420 40 L200 300 Z M180 420 L460 80 L490 80 L210 420 Z" fill="#FFFFFF" opacity=".45"/></g>';
      for (var i = 0; i < 14; i++) {
        var a = -Math.PI / 2 + i * Math.PI * 2 / 14, bx = 500 + Math.cos(a) * 342, by = 420 + Math.sin(a) * 402;
        s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="30" fill="url(#glow)"/><circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="11" fill="#FFFBEA" stroke="#F2D37A" stroke-width="2"/>';
      }
      s += '<rect x="20" y="470" width="130" height="12" rx="6" fill="url(#rosegold)"/>' + bottleArt(55, 470, '#3FD8C2', 64) + bottleArt(110, 470, '#FF8FC8', 48);
    }
    return s;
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
    return { client: i, style: D.CLIENTS[i].style, fur: null, stickers: [], outfit: -1, acc: 'none', neck: 'none',
      nails: [null, null, null, null], gems: [false, false, false, false], messy: true, shiny: false, wash: [0, 0, 0, 0, 0], mood: '' };
  }
  var dogG = null, fxG = null;
  function drawDog(pop) {
    if (!dogG) return;
    dogG.inner.innerHTML = D.dog(st);
    if (pop) { dogG.inner.classList.remove('bounce'); void dogG.inner.getBoundingClientRect(); dogG.inner.classList.add('bounce'); }
  }
  function happyMoment() {
    st.mood = 'happy'; drawDog(true);
    setTimeout(function () { if (st) { st.mood = ''; drawDog(false); } }, 900);
  }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }

  /* ---------- Lobby ---------- */
  function showLobby() {
    mode = 'lobby'; P.clearHint();
    P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(studio('lobby')));
    D.CLIENTS.forEach(function (c, i) {
      var x = 155 + i * 230;
      var look = freshState(i); look.messy = false; look.wash = [];
      var frame = g('<circle r="118" fill="url(#glow)"/><circle r="112" fill="url(#glass)" stroke="url(#rosegold)" stroke-width="12"/>', '', 'translate(' + x + ' 290)');
      var clip = g('', '', 'translate(' + x + ' 290)');
      clip.setAttribute('clip-path', 'url(#clip-portrait)');
      var face = g(D.dog(look, { head: true }), '', 'translate(0 28) scale(.5)');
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
    var looks = P.Store.get('groom.looks', []);
    looks.slice(0, 6).forEach(function (look, i) {
      var x = 120 + i * 152;
      var ph = g('<g transform="rotate(' + ((i % 2) ? 4 : -4) + ')"><rect x="-8" y="-92" width="16" height="22" rx="3" fill="url(#rosegold)"/><rect x="-64" y="-76" width="128" height="156" rx="8" fill="#FFFFFF" stroke="#EBD3E0" stroke-width="3"/><rect x="-54" y="-66" width="108" height="112" fill="url(#glass)"/><g clip-path="url(#clip-photo)"><g transform="translate(0 0) scale(.3)">' + D.dog(look, { head: true }) + '</g></g></g>', 'tap-target', 'translate(' + x + ' 620)');
      ph.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (mode !== 'lobby') return;
        mode = 'going'; sfx.sparkle();
        st = JSON.parse(JSON.stringify(look)); st.messy = false; st.wash = [3, 3, 3, 3, 3]; st.mood = '';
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
    tray.appendChild(P.el('div', '', '<svg viewBox="-80 -60 160 120" width="160" height="120"><g class="wobble"><circle r="50" fill="#FFFFFF" stroke="#FF8FC8" stroke-width="6"/><g transform="translate(0 4) scale(1.3)">' + PAWPRINT + '</g></g></svg>'));
  }
  var resetExtra = [{ label: 'Clear the saved puppy photos', fn: function () { P.Store.set('groom.looks', []); if (mode === 'lobby') showLobby(); } }];

  /* ---------- Studio ---------- */
  var tabBtns = {};
  function openStudio(which) {
    mode = 'studio';
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', P.BACK); back.setAttribute('aria-label', 'Pick a puppy');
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
    Object.keys(tabBtns).forEach(function (k) { tabBtns[k].classList.toggle('on', k === id); });
    scene.innerHTML = '';
    if (id === 'nails') {
      scene.appendChild(g(studio('nails')));
      dogG = null;
      pawG = g(D.paw(st), '', 'translate(' + HX + ' ' + HY + ') scale(' + PAW_SCALE + ')');
      scene.appendChild(pawG);
    } else {
      scene.appendChild(g(studio('mirror')));
      dogG = g('', '', 'translate(' + GX + ' ' + GY + ')');
      scene.appendChild(dogG);
      drawDog(false);
      dogG.addEventListener('pointerdown', function (e) { e.preventDefault(); if (tab !== 'wash') { sfx.boing(); happyMoment(); } });
    }
    fxG = g(''); scene.appendChild(fxG);
    tray.innerHTML = '';
    ({ wash: trayWash, fur: trayFur, nails: trayNails, dress: trayDress, photo: takePhoto })[id]();
  }

  /* ---------- Wash: shampoo, rinse, dry ---------- */
  function washTargets() {
    return D.WASH_SPOTS.map(function (p, i) { return { i: i, x: GX + p[0], y: GY + p[1], r: 85 }; });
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
          if (Math.hypot(p.x - GX, p.y - (GY - 40)) < 260) {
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
  function changed() { progress(tab); drawDog(true); sfx.sparkle(); var c = clientOf(GX, GY - 160); P.burst(c.x, c.y, 8); }

  /* ---------- Fur styles and colors ---------- */
  function trayFur() {
    var styleBtns = D.STYLES.map(function (s) {
      var look = JSON.parse(JSON.stringify(st)); look.style = s; look.acc = 'none'; look.stickers = []; look.mood = '';
      return swatch(svgIcon('<g transform="translate(0 8) scale(.22)">' + D.dog(look, { head: true }) + '</g>'), st.style === s, function () { st.style = s; changed(); });
    });
    group('style', svgIcon('<path d="M-30 -20 L30 30 M-30 30 L30 -20" stroke="#9AA7B8" stroke-width="10" stroke-linecap="round"/><circle cx="-34" cy="-26" r="14" fill="none" stroke="#FF4FA3" stroke-width="8"/><circle cx="-34" cy="36" r="14" fill="none" stroke="#FF4FA3" stroke-width="8"/>'), styleBtns);
    var colorBtns = D.FUR_COLORS.map(function (c) { return swatch(c, st.fur === c, function () { st.fur = c; changed(); if (tab === 'fur') { tray.innerHTML = ''; trayFur(); } }, true); });
    group('color', svgIcon('<circle r="40" fill="url(#grad-rainbow)"/>'), colorBtns);
  }

  /* ---------- Paw polish ---------- */
  var POLISH = ['#FF4FA3', '#E0115F', '#9B6BFF', '#38B6FF', '#2ED39A', '#FFC21A', 'glitter', 'rainbow'];
  function bottle(c) {
    var fill = c === 'glitter' ? 'url(#pat-glitter)' : c === 'rainbow' ? 'url(#grad-rainbow)' : c;
    return svgIcon('<rect x="-12" y="-46" width="24" height="26" rx="6" fill="#3A2A4A"/><rect x="-26" y="-22" width="52" height="64" rx="16" fill="' + fill + '" stroke="#FFFFFF" stroke-width="4"/><path d="M-12 -6 q-4 16 0 32" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>');
  }
  function drawPaw() { if (pawG) pawG.inner.innerHTML = D.paw(st); progress('nails'); }
  function clawPos(i) { var n = D.clawCenter(i); return { x: HX + n.x * PAW_SCALE, y: HY + n.y * PAW_SCALE }; }
  function trayNails() {
    POLISH.forEach(function (c) {
      var html = bottle(c);
      var b = P.el('button', 'swatch', html); tray.appendChild(b);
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
              if (st.nails[i] !== c && Math.hypot(p.x - q.x, p.y - q.y) < 60) { st.nails[i] = c; drawPaw(); sfx.pop(); sparkleAt(q.x, q.y); }
            }
          },
          onEnd: function () {}
        };
      });
    });
    tray.appendChild(P.el('span', 'break'));
    var gemHtml = svgIcon('<path d="M0 -40 L34 0 L0 40 L-34 0 Z" fill="url(#gem)" stroke="#5FB6E8" stroke-width="5"/><path d="M-14 -10 L0 -26" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>');
    var gem = P.el('button', 'swatch', gemHtml); tray.appendChild(gem);
    P.makeDraggable(gem, function () {
      return {
        html: gemHtml, size: 70, lift: 45,
        onTap: function () { var i = st.gems.indexOf(false); if (i < 0) i = Math.floor(Math.random() * 4); st.gems[i] = true; drawPaw(); sfx.pop(); var q = clawPos(i); sparkleAt(q.x, q.y); },
        onMove: function (x, y) {
          var p = P.svgPoint(svg, x, y);
          for (var i = 0; i < 4; i++) {
            var q = clawPos(i);
            if (!st.gems[i] && Math.hypot(p.x - q.x, p.y - q.y) < 60) { st.gems[i] = true; drawPaw(); sfx.pop(); sparkleAt(q.x, q.y); }
          }
        },
        onEnd: function () {}
      };
    });
    var wipe = P.el('button', 'swatch', TOOLS.sponge); tray.appendChild(wipe);
    P.onTap(wipe, function () { st.nails = [null, null, null, null]; st.gems = [false, false, false, false]; sfx.whoosh(); drawPaw(); });
    P.hint(tray.querySelector('.swatch'), function () { var q = clawPos(1); return clientOf(q.x, q.y); }, 6000);
  }

  /* ---------- Dress-up: outfits, accessories, collars, stickers ---------- */
  var ACC = ['none', 'crown', 'bow', 'flower', 'headband', 'clips'];
  var NECK = ['none', 'pearls', 'heart'];
  var NONE_ICON = svgIcon('<circle r="34" fill="none" stroke="#D7C6E3" stroke-width="8"/>');
  function outfitIcon(o) {
    var shape = o.k === 'bandana' ? 'M-44 -30 Q0 -14 44 -30 L0 44 Z' : o.k === 'ruffle' ? 'M-46 -10 Q0 40 46 -10 L46 10 Q0 60 -46 10 Z' : 'M-44 44 C-46 0 -34 -26 -20 -36 Q0 -26 20 -36 C34 -26 46 0 44 44 Z';
    return svgIcon('<path d="' + shape + '" fill="' + o.c + '"/>' + (o.p !== 'none' ? '<path d="' + shape + '" fill="url(#pat-' + o.p + ')"/>' : ''));
  }
  function trayDress() {
    group('outfit', TABS[3].icon, [swatch(NONE_ICON, st.outfit < 0, function () { st.outfit = -1; changed(); })].concat(D.OUTFITS.map(function (o, i) {
      return swatch(outfitIcon(o), st.outfit === i, function () { st.outfit = i; changed(); });
    })));
    group('acc', svgIcon('<path d="M-44 20 L-52 -30 L-22 -6 L0 -40 L22 -6 L52 -30 L44 20 Z" fill="#FFD23F" stroke="#E8A90C" stroke-width="5" stroke-linejoin="round"/>'), ACC.map(function (a) {
      var look = { client: 0, style: 'neat', fur: '#EDE6F2', acc: a, stickers: [], mood: '' };
      var icon = a === 'none' ? NONE_ICON : svgIcon('<g transform="translate(0 18) scale(.22)">' + D.dog(look, { head: true }) + '</g>');
      return swatch(icon, st.acc === a, function () { st.acc = a; changed(); });
    }));
    group('neck', svgIcon('<path d="M-40 -20 Q0 30 40 -20" fill="none" stroke="#FF4FA3" stroke-width="10"/><path transform="translate(0 20)" d="' + G.HEART + '" fill="#FFD23F"/>'), NECK.map(function (n) {
      var icon = n === 'none' ? NONE_ICON : n === 'pearls' ? svgIcon('<path d="M-40 -20 Q0 50 40 -20" fill="none" stroke="#F3EAF7" stroke-width="16" stroke-dasharray="1 15" stroke-linecap="round"/>') :
        svgIcon('<path d="M-40 -24 Q0 26 40 -24" fill="none" stroke="#FF4FA3" stroke-width="10"/><path transform="translate(0 16)" d="' + G.HEART + '" fill="#FFD23F"/>');
      return swatch(icon, st.neck === n, function () { st.neck = n; changed(); });
    }));
    tray.appendChild(P.el('span', 'group-icon', svgIcon('<path d="' + G.STAR + '" transform="scale(1.6)" fill="#FFD23F"/>')));
    ['star', 'heart', 'flower'].forEach(function (t) {
      var html = svgIcon('<g transform="scale(1.7)">' + G.sticker(t) + '</g>');
      var b = P.el('button', 'swatch', html); tray.appendChild(b);
      P.makeDraggable(b, function () {
        return {
          html: html, size: 80, lift: 45,
          onTap: function () { addSticker(t, GX + (Math.random() * 200 - 100), GY - 80 + (Math.random() * 100)); },
          onEnd: function (x, y) {
            var p = P.svgPoint(svg, x, y);
            if (Math.hypot(p.x - GX, p.y - (GY - 20)) < 220) { addSticker(t, p.x, p.y); return 'consume'; }
            sfx.drop();
          }
        };
      });
    });
    var wipe = P.el('button', 'swatch', TOOLS.sponge); tray.appendChild(wipe);
    P.onTap(wipe, function () { st.stickers = []; sfx.whoosh(); drawDog(true); });
  }
  function addSticker(t, x, y) {
    st.stickers.push({ t: t, x: x - GX, y: y - GY });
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
      var frame = g('<g class="pop-in"><rect x="-300" y="-380" width="600" height="760" rx="20" fill="none" stroke="#FFFFFF" stroke-width="40"/><rect x="-320" y="-400" width="640" height="800" rx="26" fill="none" stroke="#F3D3E5" stroke-width="6"/></g>', '', 'translate(' + GX + ' ' + (GY - 10) + ')');
      fxG.appendChild(frame);
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        fxG.appendChild(g('<g transform="scale(1.3)">' + PAWPRINT + '</g>', 'pop-in', 'translate(' + (GX + Math.cos(a) * 280).toFixed(0) + ' ' + (GY - 40 + Math.sin(a) * 300).toFixed(0) + ')'));
      }
      var looks = P.Store.get('groom.looks', []);
      var save = JSON.parse(JSON.stringify(st)); save.wash = []; save.messy = false; save.mood = 'happy';
      looks.unshift(save); P.Store.set('groom.looks', looks.slice(0, 6));
      busy = false;
      var again = P.el('button', 'tool pop-in', '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#9BE38E" stroke="#5BBF6A" stroke-width="6"/><path d="M40 62 L54 76 L82 44" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      again.setAttribute('aria-label', 'Pick a new puppy');
      P.onTap(again, function () { sfx.tap(); showLobby(); });
      tray.appendChild(again);
    }, 350);
  }

  // read-only peek used by the automated test
  window.__groom = { get: function () { return { mode: mode, tab: tab, st: st, washPhase: washPhase }; }, clawPos: clawPos };
  P.Music.want();
  showLobby();
})();
