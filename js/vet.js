/* Paws & Patches Clinic: an original pet vet game for little kids.
   Pick a patient, use one tool at a time to make them feel better, then feed them. */
(function () {
  'use strict';
  var P = window.Play, A = window.Animals, sfx = P.sfx;
  var svg = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var tray = document.getElementById('tray');
  var top = document.getElementById('topbar');
  var NS = 'http://www.w3.org/2000/svg';
  var AX = 500, AY = 450; // where the patient sits on the exam table
  var LOBBY = ['fox', 'puppy', 'kitty', 'blackcat', 'bear'];
  svg.insertAdjacentHTML('afterbegin', P.SHADE_DEFS);

  /* g(html, cls, tr): when a transform is given, the class (and any CSS animation)
     goes on an inner group, so the animation never wipes out the position. */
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

  /* ---------- Tools (120x120 drawings) ---------- */
  var TOOLS = {
    sponge: '<svg viewBox="0 0 120 120"><circle cx="34" cy="26" r="12" fill="#D8F3FF" stroke="#8FD3F2" stroke-width="4"/><circle cx="58" cy="16" r="8" fill="#D8F3FF" stroke="#8FD3F2" stroke-width="4"/><circle cx="84" cy="24" r="10" fill="#D8F3FF" stroke="#8FD3F2" stroke-width="4"/><rect x="14" y="38" width="92" height="66" rx="20" fill="#FFD84D" stroke="#E2B310" stroke-width="5"/><circle cx="38" cy="60" r="7" fill="#F2B705"/><circle cx="66" cy="82" r="8" fill="#F2B705"/><circle cx="84" cy="56" r="6" fill="#F2B705"/><circle cx="44" cy="88" r="5" fill="#F2B705"/></svg>',
    tweezers: '<svg viewBox="0 0 120 120"><path d="M44 12 L58 106" stroke="#9AA7B8" stroke-width="12" stroke-linecap="round"/><path d="M76 12 L62 106" stroke="#B9C4D3" stroke-width="12" stroke-linecap="round"/><rect x="38" y="6" width="44" height="16" rx="8" fill="#FF8FB8"/><path d="M48 40 l6 0 M70 40 l6 0 M50 52 l6 0 M68 52 l6 0" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>',
    bandage: '<svg viewBox="0 0 120 120"><g transform="rotate(-35 60 60)"><rect x="8" y="40" width="104" height="40" rx="20" fill="#8FE3C4" stroke="#4FBF97" stroke-width="5"/><rect x="42" y="44" width="36" height="32" rx="8" fill="#FFFFFF"/><circle cx="22" cy="54" r="3" fill="#4FBF97"/><circle cx="30" cy="66" r="3" fill="#4FBF97"/><circle cx="90" cy="54" r="3" fill="#4FBF97"/><circle cx="98" cy="66" r="3" fill="#4FBF97"/></g></svg>',
    thermometer: '<svg viewBox="0 0 120 120"><g transform="rotate(35 60 60)"><rect x="48" y="6" width="24" height="84" rx="12" fill="#FFFFFF" stroke="#9AA7B8" stroke-width="5"/><circle cx="60" cy="96" r="18" fill="#FF4F6E" stroke="#C9304C" stroke-width="5"/><rect x="56" y="40" width="8" height="52" fill="#FF4F6E"/><path d="M50 24 h8 M50 36 h8 M50 48 h8 M50 60 h8" stroke="#9AA7B8" stroke-width="3"/></g></svg>',
    medicine: '<svg viewBox="0 0 120 120"><rect x="16" y="40" width="46" height="66" rx="14" fill="#FF8FB8" stroke="#E0558E" stroke-width="5"/><rect x="24" y="24" width="30" height="20" rx="6" fill="#FFFFFF" stroke="#E0558E" stroke-width="5"/><path d="M39 64 c-8 -10 -20 2 0 16 c20 -14 8 -26 0 -16 Z" fill="#FFFFFF"/><path d="M70 98 L104 50" stroke="#B9C4D3" stroke-width="9" stroke-linecap="round"/><ellipse cx="102" cy="44" rx="15" ry="11" transform="rotate(-55 102 44)" fill="#E8EDF3" stroke="#9AA7B8" stroke-width="4"/><ellipse cx="102" cy="44" rx="9" ry="6" transform="rotate(-55 102 44)" fill="#FF8FB8"/></svg>',
    scanner: '<svg viewBox="0 0 120 120"><rect x="12" y="18" width="96" height="84" rx="20" fill="#6EC1FF" stroke="#3E8FD1" stroke-width="5"/><rect x="24" y="30" width="72" height="52" rx="10" fill="#26385C"/><path d="M42 50 q-8 -8 0 -12 q6 -2 8 6 L70 66 q8 -2 8 6 q-2 8 -12 2 Z" fill="#FFFFFF"/><circle cx="40" cy="92" r="5" fill="#FFD84D"/><circle cx="60" cy="92" r="5" fill="#9BE38E"/><circle cx="80" cy="92" r="5" fill="#FF8FB8"/></svg>',
    cast: '<svg viewBox="0 0 120 120"><ellipse cx="60" cy="60" rx="46" ry="42" fill="#FFFFFF" stroke="#C9C2E6" stroke-width="5"/><ellipse cx="60" cy="60" rx="18" ry="16" fill="#E9E5FA" stroke="#C9C2E6" stroke-width="4"/><path d="M20 78 Q10 104 40 108 L70 104" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/><path d="M26 34 q34 -18 68 0" fill="none" stroke="#B98CF2" stroke-width="5" stroke-dasharray="8 8"/></svg>'
  };

  /* ---------- Room backgrounds ---------- */
  var defs = '<defs>' +
    '<linearGradient id="wall-clinic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D2F6FF"/><stop offset="1" stop-color="#9FE3F5"/></linearGradient>' +
    '<linearGradient id="wall-lobby" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C2"/><stop offset="1" stop-color="#FFD98A"/></linearGradient>' +
    '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C9A0"/><stop offset="1" stop-color="#D4AE80"/></linearGradient>' +
    '<pattern id="planks" width="180" height="50" patternUnits="userSpaceOnUse"><path d="M0 49 H180 M90 0 V50" fill="none" stroke="#C99D6C" stroke-width="3" opacity=".6"/></pattern>' +
    '<pattern id="wallpaper" width="80" height="80" patternUnits="userSpaceOnUse"><path transform="translate(20 22) scale(.35)" d="M0 16 C-30 -4 -18 -30 0 -14 C18 -30 30 -4 0 16 Z" fill="#FFFFFF" opacity=".45"/><circle cx="60" cy="60" r="4" fill="#FFFFFF" opacity=".5"/></pattern>' +
    '<linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FF0DC"/><stop offset="1" stop-color="#3FD1B0"/></linearGradient>' +
    '<linearGradient id="velvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C08AFF"/><stop offset="1" stop-color="#8A4FE8"/></linearGradient>' +
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3F7"/><stop offset="1" stop-color="#D6F0FF"/></linearGradient>' +
    '</defs>';
  var PAW = '<g fill="#E8608F"><ellipse cx="0" cy="12" rx="22" ry="18"/><circle cx="-24" cy="-12" r="9"/><circle cx="-8" cy="-26" r="9"/><circle cx="10" cy="-26" r="9"/><circle cx="26" cy="-12" r="9"/></g>';
  function plant(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="-30" cy="-70" rx="18" ry="48" transform="rotate(-30 -30 -70)" fill="#5FA873"/><ellipse cx="28" cy="-74" rx="18" ry="50" transform="rotate(28 28 -74)" fill="#4F9866"/><ellipse cx="0" cy="-92" rx="18" ry="56" fill="#6DB77F"/>' +
      '<path d="M-36 -20 L36 -20 L28 40 L-28 40 Z" fill="url(#rosegold)"/><rect x="-40" y="-26" width="80" height="12" rx="6" fill="#E7A99A"/></g>';
  }
  function windowArt() {
    return '<rect x="66" y="70" width="240" height="200" rx="16" fill="#FFFFFF"/><rect x="80" y="84" width="212" height="172" rx="10" fill="url(#sky)"/>' +
      '<ellipse cx="146" cy="160" rx="42" ry="18" fill="#FFFFFF" opacity=".9"/><ellipse cx="176" cy="150" rx="28" ry="20" fill="#FFFFFF" opacity=".9"/><circle cx="252" cy="118" r="18" fill="#FFE07A"/>' +
      '<rect x="182" y="84" width="8" height="172" fill="#FFFFFF"/><rect x="80" y="166" width="212" height="8" fill="#FFFFFF"/>' +
      '<path d="M54 56 Q60 170 100 280 L54 280 Z" fill="#FF5FA8"/><path d="M318 56 Q312 170 272 280 L318 280 Z" fill="#FF5FA8"/>' +
      '<path d="M54 56 Q60 170 100 280 L54 280 Z M318 56 Q312 170 272 280 L318 280 Z" fill="url(#sheen-v)"/><rect x="40" y="48" width="292" height="12" rx="6" fill="url(#rosegold)"/>';
  }
  function room(lobby) {
    var s = defs;
    s += '<rect x="-2000" y="-2000" width="5000" height="2650" fill="url(#' + (lobby ? 'wall-lobby' : 'wall-clinic') + ')"/>';
    s += '<rect x="-2000" y="-2000" width="5000" height="2650" fill="url(#wallpaper)"/>';
    s += '<rect x="-2000" y="470" width="5000" height="180" fill="#FFFFFF" opacity=".55"/>';
    for (var x = -1980; x < 3000; x += 160) s += '<rect x="' + x + '" y="492" width="130" height="136" rx="8" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-opacity=".9"/>';
    s += '<rect x="-2000" y="464" width="5000" height="10" fill="#FFFFFF"/>';
    s += '<rect x="-2000" y="650" width="5000" height="2000" fill="url(#floor)"/><rect x="-2000" y="650" width="5000" height="2000" fill="url(#planks)"/>';
    s += '<rect x="-2000" y="644" width="5000" height="14" fill="#FFFFFF"/>';
    s += windowArt();
    if (!lobby) {
      // heart monitor on the wall
      s += '<rect x="720" y="70" width="230" height="150" rx="20" fill="#3A3550"/><rect x="734" y="84" width="202" height="122" rx="12" fill="#1F2A3A"/>' +
        '<polyline points="744,150 790,150 804,118 818,182 834,128 846,150 926,150" fill="none" stroke="#5FE3B0" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path transform="translate(900 110) scale(.6)" d="M0 16 C-30 -4 -18 -30 0 -14 C18 -30 30 -4 0 16 Z" fill="#FF6F9C"/><rect x="720" y="70" width="230" height="150" rx="20" fill="url(#sheen-d)" opacity=".5"/>';
      // shelf with jars
      s += '<rect x="690" y="318" width="270" height="14" rx="7" fill="url(#rosegold)"/>';
      [[712, '#F7B6D2', 44, 56], [766, '#B8EAE0', 46, 70], [822, '#FFE29A', 40, 50], [872, '#CDBEF5', 48, 62]].forEach(function (j) {
        s += '<rect x="' + j[0] + '" y="' + (318 - j[3]) + '" width="' + j[2] + '" height="' + j[3] + '" rx="12" fill="' + j[1] + '"/><rect x="' + j[0] + '" y="' + (318 - j[3]) + '" width="' + j[2] + '" height="' + j[3] + '" rx="12" fill="url(#sheen-d)"/><rect x="' + (j[0] + 6) + '" y="' + (318 - j[3] - 10) + '" width="' + (j[2] - 12) + '" height="12" rx="4" fill="#FFFFFF"/>';
      });
      s += plant(70, 600, 1.1);
      // exam table
      s += '<rect x="230" y="680" width="22" height="200" fill="url(#chrome)"/><rect x="748" y="680" width="22" height="200" fill="url(#chrome)"/>';
      s += '<rect x="160" y="626" width="680" height="64" rx="32" fill="url(#mat)"/><rect x="160" y="626" width="680" height="64" rx="32" fill="url(#sheen-v)"/><rect x="190" y="634" width="620" height="10" rx="5" fill="#FFFFFF" opacity=".55"/>';
    } else {
      // framed paw print and a wall clock
      s += '<rect x="420" y="100" width="150" height="150" rx="14" fill="url(#gold)"/><rect x="432" y="112" width="126" height="126" rx="8" fill="#FFF7F2"/><g transform="translate(495 178) scale(1.3)">' + PAW + '</g>';
      s += '<circle cx="820" cy="170" r="74" fill="#FFFFFF" stroke="url(#rosegold)" stroke-width="12"/><path d="M820 170 L820 120 M820 170 L856 188" stroke="#3A2A4A" stroke-width="8" stroke-linecap="round"/><circle cx="820" cy="170" r="8" fill="#E8608F"/>';
      // velvet couch
      s += '<rect x="40" y="420" width="920" height="190" rx="50" fill="url(#velvet)"/><rect x="40" y="420" width="920" height="190" rx="50" fill="url(#sheen-v)"/>';
      [200, 400, 600, 800].forEach(function (x) { s += '<circle cx="' + x + '" cy="470" r="7" fill="#5E3A92"/>'; });
      s += '<rect x="20" y="570" width="960" height="62" rx="28" fill="#A66BF5"/><rect x="20" y="570" width="960" height="62" rx="28" fill="url(#sheen-v)"/>';
      s += '<rect x="0" y="470" width="70" height="160" rx="32" fill="#8A4FE8"/><rect x="930" y="470" width="70" height="160" rx="32" fill="#8A4FE8"/>';
      s += '<rect x="60" y="630" width="20" height="40" rx="6" fill="url(#gold)"/><rect x="920" y="630" width="20" height="40" rx="6" fill="url(#gold)"/>';
      s += plant(-60, 640, 1.2) + plant(1060, 640, 1.2);
    }
    return s;
  }

  /* ---------- Lobby ---------- */
  var mode = 'lobby';
  function hearts(n) {
    var s = '', show = Math.min(n, 5);
    for (var i = 0; i < show; i++) {
      var x = (i - (show - 1) / 2) * 34;
      s += '<path transform="translate(' + x + ' 0) scale(.9)" d="M0 10 C-22 -6 -12 -24 0 -12 C12 -24 22 -6 0 10 Z" fill="#FF5C8D"/>';
    }
    return s;
  }
  function showLobby() {
    mode = 'lobby';
    P.Music.setLevel(0);
    P.clearHint();
    scene.innerHTML = '';
    scene.appendChild(g(room(true)));
    LOBBY.forEach(function (kind, i) {
      var x = 140 + i * 180;
      var wrap = g('', 'tap-target');
      var pet = g(A.animal(kind, 'sad'), '', 'translate(' + x + ' 478) scale(.46)');
      wrap.appendChild(pet);
      var n = P.Store.get('vet.healed.' + kind, 0);
      wrap.appendChild(g(hearts(n), '', 'translate(' + x + ' 730)'));
      // big invisible tap area
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - 88); hit.setAttribute('y', 330); hit.setAttribute('width', 176); hit.setAttribute('height', 300);
      hit.setAttribute('fill', '#FFFFFF'); hit.setAttribute('fill-opacity', '0');
      wrap.appendChild(hit);
      wrap.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (mode !== 'lobby') return;
        mode = 'going';
        sfx.boing();
        pet.inner.setAttribute('class', 'hop');
        setTimeout(function () { startVisit(kind); }, 700);
      });
      scene.appendChild(wrap);
    });
    top.innerHTML = '';
    var home = P.el('button', 'icon-btn', P.HOUSE); home.setAttribute('aria-label', 'Game menu');
    P.onTap(home, function () { sfx.tap(); location.href = 'index.html'; });
    top.appendChild(home);
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    tray.innerHTML = '';
    // a waving hand pointing at the patients
    var wave = P.el('div', '', '<svg viewBox="0 0 160 120" width="160" height="120"><g class="wobble"><circle cx="80" cy="60" r="48" fill="#FFFFFF" stroke="#FFC4E1" stroke-width="6"/><g transform="translate(80 66)">' + PAW + '</g></g></svg>');
    tray.appendChild(wave);
  }
  var resetExtra = [{ label: 'Reset the hearts', fn: function () { LOBBY.forEach(function (k) { P.Store.set('vet.healed.' + k, 0); }); if (mode === 'lobby') showLobby(); } }];

  /* ---------- Visit ---------- */
  var kind, petG, faceG, ailG, ringG, fxG, tasks, ti, progress, busy;
  function A2S(x, y) { return { x: AX + x, y: AY + y }; }
  function setFace(mood) { faceG.innerHTML = A.face(kind, mood); }
  function wiggle() {
    petG.classList.remove('bounce', 'hop');
    void petG.getBoundingClientRect(); // restart the animation
    petG.classList.add('bounce');
  }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }

  var AILMENTS = {
    germs: function () {
      var spots = [[-82, -150], [84, -36], [-72, 30], [86, 96], [-22, 150]];
      var targets = spots.map(function (p) {
        var s = A2S(p[0], p[1]);
        var germ = g('<g class="wobble"><circle r="26" fill="#8EDB5A" stroke="#5BA33A" stroke-width="5"/><circle cx="-18" cy="-18" r="9" fill="#8EDB5A" stroke="#5BA33A" stroke-width="4"/><circle cx="20" cy="-14" r="8" fill="#8EDB5A" stroke="#5BA33A" stroke-width="4"/><circle cx="16" cy="20" r="9" fill="#8EDB5A" stroke="#5BA33A" stroke-width="4"/><circle cx="-8" cy="-4" r="5" fill="#2E2440"/><circle cx="9" cy="-4" r="5" fill="#2E2440"/><path d="M-7 9 q7 5 14 0" stroke="#2E2440" stroke-width="3" fill="none"/></g>', '', 'translate(' + s.x + ' ' + s.y + ')');
        ailG.appendChild(germ);
        return { x: s.x, y: s.y, r: 62, onHit: function () {
          germ.innerHTML = '<g class="pop-in"><circle r="18" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="4"/><circle cx="22" cy="-14" r="11" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/><circle cx="-20" cy="12" r="12" fill="#E6F7FF" stroke="#8FD3F2" stroke-width="3"/></g>';
          sfx.pop(); setTimeout(function () { if (germ.firstChild) germ.firstChild.setAttribute('class', 'fly-away'); }, 350);
          setTimeout(function () { germ.remove(); }, 1000);
        } };
      });
      return [{ tool: 'sponge', targets: targets, scrub: true }];
    },
    thorns: function () {
      var spots = [[-104, 162], [45, 168], [-100, 58]];
      var targets = spots.map(function (p, i) {
        var s = A2S(p[0], p[1]);
        var th = g('<path d="M-10 10 L0 -26 L10 10 Z" fill="#8A5A2B" stroke="#5E3A17" stroke-width="4" stroke-linejoin="round"/>', '', 'translate(' + s.x + ' ' + s.y + ') rotate(' + (i * 40 - 30) + ')');
        ailG.appendChild(th);
        return { x: s.x, y: s.y, r: 60, onHit: function () { sfx.snap(); th.inner.setAttribute('class', 'fly-away'); setTimeout(function () { th.remove(); }, 700); } };
      });
      return [{ tool: 'tweezers', targets: targets }];
    },
    scrapes: function () {
      var spots = [[62, -162], [-86, 96], [30, 118]];
      var targets = spots.map(function (p, i) {
        var s = A2S(p[0], p[1]);
        var sc = g('<ellipse rx="26" ry="18" fill="#FF6B6B" opacity=".85"/><path d="M-14 -4 L12 -8 M-12 6 L14 2" stroke="#FFB3B3" stroke-width="4" stroke-linecap="round"/>', '', 'translate(' + s.x + ' ' + s.y + ') rotate(' + (i * 30 - 20) + ')');
        ailG.appendChild(sc);
        return { x: s.x, y: s.y, r: 60, onHit: function () {
          sfx.pop();
          sc.appendChild(g('<g class="pop-in"><rect x="-44" y="-17" width="88" height="34" rx="17" fill="#8FE3C4" stroke="#4FBF97" stroke-width="4"/><rect x="-15" y="-13" width="30" height="26" rx="6" fill="#FFFFFF"/><circle cx="-30" cy="0" r="3" fill="#4FBF97"/><circle cx="30" cy="0" r="3" fill="#4FBF97"/></g>', '', 'rotate(-20)'));
        } };
      });
      return [{ tool: 'bandage', targets: targets }];
    },
    fever: function () {
      var drop = A2S(108, -150);
      var feverG = g('<path d="M0 -24 q-16 24 0 30 q16 -6 0 -30 Z" fill="#7FC8F8" stroke="#3E8FD1" stroke-width="3"/>', 'wobble', 'translate(' + drop.x + ' ' + drop.y + ')');
      ailG.appendChild(feverG);
      var m = A2S(0, -28), popup = null;
      return [
        { tool: 'thermometer', sick: true, targets: [{ x: m.x, y: m.y, r: 75, onHit: function () {
          sfx.beep();
          popup = g('<g class="pop-in"><rect x="-70" y="-110" width="140" height="150" rx="30" fill="#FFFFFF" stroke="#FFC4E1" stroke-width="6"/><rect x="-14" y="-92" width="28" height="96" rx="14" fill="#F1F1F6" stroke="#9AA7B8" stroke-width="4"/><rect x="-6" y="-80" width="12" height="80" rx="6" fill="#FF4F6E"/><circle cx="0" cy="12" r="20" fill="#FF4F6E" stroke="#C9304C" stroke-width="4"/><path d="M34 -70 q12 -14 0 -26 M44 -60 q22 -24 0 -48" stroke="#FF8A5B" stroke-width="5" fill="none" stroke-linecap="round"/></g>', '', 'translate(' + (AX + 230) + ' ' + (AY - 120) + ')');
          fxG.appendChild(popup);
        } }] },
        { tool: 'medicine', sick: true, targets: [{ x: m.x, y: m.y, r: 75, onHit: function () {
          P.Sound.tone(500, 0.3, 'sine', 0.2, 0, 900);
          feverG.inner.setAttribute('class', 'fly-away');
          if (popup) popup.remove();
          sparkleAt(AX, AY - 60, ['#9BE38E', '#7FD8F7', '#FFFFFF']);
        } }] }
      ];
    },
    xray: function () {
      var f = A2S(100, 176);
      var ouch = g('<circle r="52" fill="#FF6B6B" opacity=".3" class="pulse-ring"/><path d="M40 -52 l10 -16 M54 -38 l16 -8 M58 -18 l18 0" stroke="#FF4F6E" stroke-width="6" stroke-linecap="round"/>', '', 'translate(' + f.x + ' ' + f.y + ')');
      ailG.appendChild(ouch);
      var panel = null;
      function bone(broken) {
        return '<g transform="rotate(-20)"><rect x="-48" y="-11" width="96" height="22" rx="10" fill="#FFFFFF"/><circle cx="-50" cy="-12" r="14" fill="#FFFFFF"/><circle cx="-50" cy="12" r="14" fill="#FFFFFF"/><circle cx="50" cy="-12" r="14" fill="#FFFFFF"/><circle cx="50" cy="12" r="14" fill="#FFFFFF"/>' +
          (broken ? '<path d="M-6 -14 L4 -2 L-4 4 L6 16" stroke="#FF4F6E" stroke-width="6" fill="none" stroke-linejoin="round"/>' : '') + '</g>';
      }
      return [
        { tool: 'scanner', targets: [{ x: f.x, y: f.y, r: 75, onHit: function () {
          sfx.beep();
          panel = g('<g class="pop-in"><rect x="-120" y="-90" width="240" height="180" rx="26" fill="#6EC1FF" stroke="#3E8FD1" stroke-width="6"/><rect x="-100" y="-70" width="200" height="140" rx="14" fill="#26385C"/><g class="b">' + bone(true) + '</g></g>', '', 'translate(' + (AX + 300) + ' ' + (AY - 150) + ')');
          fxG.appendChild(panel);
        } }] },
        { tool: 'cast', targets: [{ x: f.x, y: f.y, r: 75, onHit: function () {
          sfx.pop();
          ouch.innerHTML = '<g class="pop-in"><ellipse rx="54" ry="36" fill="#FFFFFF" stroke="#C9C2E6" stroke-width="5"/><path d="M-30 -24 q30 -12 60 0 M-40 0 q40 -12 80 0 M-30 24 q30 -12 60 0" stroke="#D9CCF7" stroke-width="5" fill="none"/><path d="M0 0 c-6 -8 -16 2 0 12 c16 -10 6 -20 0 -12 Z" fill="#FF8FB8"/></g>';
          if (panel) {
            var b = panel.querySelector('.b'); if (b) b.innerHTML = bone(false);
            var c = clientOf(AX + 300, AY - 150); P.burst(c.x, c.y, 8);
            setTimeout(function () { if (panel) panel.inner.setAttribute('class', 'fly-away'); }, 900);
          }
        } }] }
      ];
    }
  };

  function feedTask() {
    var m = A2S(0, -28), bites = 0;
    return { tool: 'food', targets: [{ x: m.x, y: m.y, r: 80, hits: 3, onHit: function () {
      bites++;
      sfx.munch(); setFace('chew');
      setTimeout(function () { if (mode === 'exam') setFace(bites >= 3 ? 'happy' : 'sad'); }, 300);
      sparkleAt(m.x, m.y + 40, ['#FFD23F', '#FF9A5C', '#FFFFFF']);
    } }] };
  }

  function startVisit(k) {
    mode = 'exam'; kind = k; busy = false;
    P.Music.setLevel(0);
    scene.innerHTML = '';
    scene.appendChild(g(room(false)));
    var outer = g(A.animal(kind, 'sad'), '', 'translate(' + AX + ' ' + AY + ')');
    petG = outer.inner; // animations go on the inner group so the position stays put
    var inner = petG;
    faceG = inner.querySelector('.face');
    scene.appendChild(outer);
    ailG = g(''); ringG = g(''); fxG = g('');
    scene.appendChild(ailG); scene.appendChild(ringG); scene.appendChild(fxG);
    // tapping the patient makes a happy boing
    inner.addEventListener('pointerdown', function (e) { e.preventDefault(); sfx.boing(); wiggle(); });

    var pool = P.shuffle(['germs', 'thorns', 'scrapes', 'fever', 'xray']).slice(0, 2);
    tasks = [];
    pool.forEach(function (a) { tasks = tasks.concat(AILMENTS[a]()); });
    tasks.push(feedTask());
    ti = 0;
    if (tasks.some(function (t) { return t.sick; })) setFace('sick');

    // top bar: back button, progress stars, parent corner
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', P.BACK); back.setAttribute('aria-label', 'Back to the waiting room');
    P.onTap(back, function () { sfx.tap(); showLobby(); });
    top.appendChild(back);
    top.appendChild(P.el('div', 'spacer'));
    progress = P.el('div', '', '');
    progress.style.display = 'flex'; progress.style.gap = '8px';
    tasks.forEach(function () {
      progress.appendChild(P.el('span', '', '<svg viewBox="0 0 30 30" width="44" height="44"><path d="' + P.STAR_PATH + '" fill="#FFFFFF" stroke="#F3A9CF" stroke-width="2.5" stroke-linejoin="round"/></svg>'));
    });
    top.appendChild(progress);
    top.appendChild(P.el('div', 'spacer'));
    P.parentCorner(top, resetExtra);
    startTask();
  }

  function drawRings(t) {
    ringG.innerHTML = '';
    t.targets.forEach(function (tg) {
      if (tg.done) return;
      tg.ring = g('<circle r="' + (tg.r - 10) + '" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="14 12" class="pulse-ring"/>', '', 'translate(' + tg.x + ' ' + tg.y + ')');
      ringG.appendChild(tg.ring);
    });
  }

  function startTask() {
    if (mode !== 'exam') return;
    if (ti >= tasks.length) return finish();
    var t = tasks[ti];
    drawRings(t);
    tray.innerHTML = '';
    var html = t.tool === 'food' ? A.FOOD[A.KINDS[kind].food] : TOOLS[t.tool];
    var btn = P.el('button', 'tool pop-in', html);
    btn.setAttribute('aria-label', t.tool);
    tray.appendChild(btn);
    P.makeDraggable(btn, function () {
      if (mode !== 'exam' || busy) return null;
      P.clearHint();
      return {
        html: html, size: 140, lift: 60,
        onMove: function (x, y) { checkHits(t, x, y); },
        onEnd: function () {
          if (t.complete) { advance(); return 'consume'; }
          P.hint(btn, nextTarget, 6000);
        }
      };
    });
    P.hint(btn, nextTarget, 4500);
  }
  function nextTarget() {
    var t = tasks[ti]; if (!t) return null;
    for (var i = 0; i < t.targets.length; i++) if (!t.targets[i].done) return clientOf(t.targets[i].x, t.targets[i].y);
    return null;
  }

  function checkHits(t, cx, cy) {
    if (t.complete) return;
    var p = P.svgPoint(svg, cx, cy), now = Date.now();
    if (t.scrub) {
      var dx = p.x - AX, dy = p.y - AY;
      if (dx * dx / (130 * 130) + (dy - 20) * (dy - 20) / (240 * 240) < 1) sfx.scrub();
    }
    t.targets.forEach(function (tg) {
      if (tg.done) return;
      var d = Math.hypot(p.x - tg.x, p.y - tg.y);
      if (d > tg.r) { tg.inside = false; return; }
      if (tg.hits && tg.hits > 1) {
        if (tg.inside && now - (tg.last || 0) < 650) return;
        tg.inside = true; tg.last = now;
        tg.count = (tg.count || 0) + 1;
        tg.onHit();
        if (tg.count >= tg.hits) markDone(t, tg);
        else wiggle();
        return;
      }
      tg.onHit();
      markDone(t, tg);
    });
  }
  function markDone(t, tg) {
    tg.done = true;
    if (tg.ring) tg.ring.remove();
    wiggle();
    var c = clientOf(tg.x, tg.y); P.burst(c.x, c.y, 8);
    if (t.targets.every(function (x) { return x.done; })) {
      t.complete = true;
      P.Music.setLevel(Math.round((ti + 1) / tasks.length * 3));
      var star = progress.children[ti];
      if (star) star.innerHTML = '<svg class="pop-in" viewBox="0 0 30 30" width="44" height="44"><path d="' + P.STAR_PATH + '" fill="#FFD23F" stroke="#E8A90C" stroke-width="2.5" stroke-linejoin="round"/></svg>';
      sfx.sparkle();
    }
  }
  function advance() {
    busy = true;
    tray.innerHTML = '';
    setTimeout(function () {
      busy = false; ti++;
      var stillSick = tasks.slice(ti).some(function (t) { return t.sick; });
      if (mode === 'exam') setFace(stillSick ? 'sick' : 'sad');
      startTask();
    }, 700);
  }

  function finish() {
    P.clearHint();
    ringG.innerHTML = '';
    setFace('happy');
    petG.setAttribute('class', 'hop');
    // ribbon medal on the chest
    var medal = g('<g class="pop-in"><path d="M-18 -10 L-30 40 L-12 30 L0 46 L0 0 Z" fill="#7FC8F8"/><path d="M18 -10 L30 40 L12 30 L0 46 L0 0 Z" fill="#FF8FB8"/><circle r="30" fill="#FFD23F" stroke="#E8A90C" stroke-width="5"/><path transform="translate(-15 -15)" d="' + P.STAR_PATH + '" fill="#FFFFFF"/></g>', '', 'translate(' + AX + ' ' + (AY + 70) + ')');
    fxG.appendChild(medal);
    for (var i = 0; i < 5; i++) {
      var h = g('<path d="M0 10 C-22 -6 -12 -24 0 -12 C12 -24 22 -6 0 10 Z" fill="#FF5C8D"/>', '', 'translate(' + (AX - 200 + i * 100) + ' ' + (AY - 150 - (i % 2) * 40) + ')');
      var inner = g(''); inner.setAttribute('class', 'float-up'); inner.style.animationDelay = (i * 0.15) + 's';
      inner.appendChild(h); fxG.appendChild(inner);
    }
    sfx.yay(); P.Music.celebrate(); P.confetti(80);
    P.Store.set('vet.healed.' + kind, P.Store.get('vet.healed.' + kind, 0) + 1);
    tray.innerHTML = '';
    setTimeout(function () {
      if (mode !== 'exam') return;
      var next = P.el('button', 'tool pop-in', '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#9BE38E" stroke="#5BBF6A" stroke-width="6"/><path d="M40 62 L54 76 L82 44" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      next.setAttribute('aria-label', 'Next patient');
      P.onTap(next, function () { sfx.tap(); showLobby(); });
      tray.appendChild(next);
    }, 1800);
  }

  // read-only peek used by the automated test
  window.__vet = { get: function () { return { mode: mode, ti: ti, tasks: tasks, kind: kind }; } };
  P.Music.want();
  showLobby();
})();
