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

  /* ---------- Pictures ---------- */
  var ART = A.DIR; // 'art/vet/'
  function img(name, cx, cy, size, extra) {
    return '<image href="' + ART + name + '.webp" x="' + (cx - size / 2) + '" y="' + (cy - size / 2) + '" width="' + size + '" height="' + size + '"' + (extra || '') + '/>';
  }
  /* shared buttons from art/ui (home, back, done), cropped a little so they fill the button */
  function uiIcon(name) { return '<svg viewBox="40 40 304 304"><image href="art/ui/' + name + '.webp" x="0" y="0" width="384" height="384"/></svg>'; }
  var TOOLS = {};
  ['sponge', 'tweezers', 'bandage', 'thermometer', 'medicine', 'scanner', 'cast'].forEach(function (t) { TOOLS[t] = A.iconSvg('tool-' + t); });
  A.preload(['room-waiting', 'room-exam', 'germ', 'thorn', 'scrape', 'sweat-drop', 'fever-popup', 'bandage-on', 'cast-on',
    'xray-broken', 'xray-fixed', 'heart', 'medal']);

  /* ---------- Room backgrounds ----------
     The 1536x1024 room picture is shown at x -100..1100, y 0..800. Around it, solid bands in
     the picture's own colours (sampled from its edges) carry the wall, wainscot and floor out
     past the viewBox, so no white shows on iPad in either orientation. */
  var ROOMS = {
    lobby: { pic: 'room-waiting', ceil: '#FFF0BF', wall: '#FECE41', wains: '#EEDEDD', wainTop: 363, base: '#D0875A', baseTop: 641, floorTop: 690, floor: '#F7B571', below: '#FBBE81', plank: '#E39A5C' },
    exam:  { pic: 'room-exam', ceil: '#D6F7F7', wall: '#55DCE0', wains: '#C6BADC', wainTop: 459, base: '#B9A2C9', baseTop: 655, floorTop: 662, floor: '#FBB475', below: '#FBBE81', plank: '#E39A5C' }
  };
  function room(lobby) {
    var c = ROOMS[lobby ? 'lobby' : 'exam'], s = '';
    // side bands, under the picture
    s += '<rect x="-2000" y="-2000" width="5000" height="' + (2000 + c.wainTop) + '" fill="' + c.wall + '"/>';
    s += '<rect x="-2000" y="' + c.wainTop + '" width="5000" height="' + (c.baseTop - c.wainTop) + '" fill="' + c.wains + '"/>';
    s += '<rect x="-2000" y="' + c.baseTop + '" width="5000" height="' + (c.floorTop - c.baseTop) + '" fill="' + c.base + '"/>';
    s += '<rect x="-2000" y="' + c.floorTop + '" width="5000" height="3000" fill="' + c.floor + '"/>';
    // the painted room
    s += '<image href="' + ART + c.pic + '.webp" x="-100" y="0" width="1200" height="800" preserveAspectRatio="none"/>';
    // floor below the picture, with plank seams
    s += '<rect x="-2000" y="798" width="5000" height="2200" fill="' + c.below + '"/>';
    for (var y = 836; y < 1500; y += 46) s += '<rect x="-2000" y="' + y + '" width="5000" height="3" fill="' + c.plank + '" fill-opacity=".45"/>';
    // ceiling above the picture, with a crown moulding where the two meet
    s += '<rect x="-2000" y="-2000" width="5000" height="1984" fill="' + c.ceil + '"/>';
    s += '<rect x="-2000" y="-20" width="5000" height="26" fill="#FFFFFF"/><rect x="-2000" y="2" width="5000" height="4" fill="' + c.plank + '" fill-opacity=".35"/>';
    return s;
  }

  /* ---------- Lobby ---------- */
  var mode = 'lobby';
  var PAW = '<g fill="#E8608F"><ellipse cx="0" cy="12" rx="22" ry="18"/><circle cx="-24" cy="-12" r="9"/><circle cx="-8" cy="-26" r="9"/><circle cx="10" cy="-26" r="9"/><circle cx="26" cy="-12" r="9"/></g>';
  // patients sit on the purple couch in the waiting-room picture
  var LOB = { x0: 178, dx: 161, seat: 626, size: 262 };
  function hearts(n) {
    var s = '', show = Math.min(n, 5);
    for (var i = 0; i < show; i++) s += img('heart', (i - (show - 1) / 2) * 34, 0, 36);
    return s;
  }
  function showLobby() {
    mode = 'lobby';
    P.Music.setLevel(0);
    P.clearHint();
    scene.innerHTML = '';
    scene.appendChild(g(room(true)));
    var k = LOB.size / 1024, top0 = LOB.seat - 0.87 * LOB.size;
    LOBBY.forEach(function (kind, i) {
      var x = LOB.x0 + i * LOB.dx;
      var wrap = g('', 'tap-target');
      var pet = g(A.animal(kind, 'sad'), '', 'translate(' + x + ' ' + LOB.seat + ') scale(' + k + ')');
      wrap.appendChild(pet);
      var n = P.Store.get('vet.healed.' + kind, 0);
      wrap.appendChild(g(hearts(n), '', 'translate(' + x + ' 748)'));
      // big invisible tap area over the whole animal
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('x', x - LOB.dx / 2 + 2); hit.setAttribute('y', top0 - 10);
      hit.setAttribute('width', LOB.dx - 4); hit.setAttribute('height', LOB.seat - top0 + 30);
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
    var home = P.el('button', 'icon-btn', uiIcon('btn-home')); home.setAttribute('aria-label', 'Game menu');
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
  /* The patient picture sits on the green exam bench: its seat point (512, 963 of the
     1024-unit picture) goes to (EX.x, EX.y), drawn EX.size wide. at(u, v) turns a point on
     the picture into stage coordinates, so ailments land on the painted body. */
  var EX = { x: 500, y: 640, size: 580 };
  var EK = EX.size / 1024;
  function at(u, v) { return { x: Math.round(EX.x + (u - A.SEAT_X) * EK), y: Math.round(EX.y + (v - A.SEAT_Y) * EK) }; }
  var AX = EX.x, AY = at(512, 620).y; // patient centre (chest)
  /* Spots on the picture (1024 units). All five patients share one pose, so one map fits;
     KIND_SPOTS can nudge a spot for one animal. Regions are kept apart so any two
     ailments can show together without piling up. */
  var SPOTS = {
    germs: [[300, 205], [724, 205], [512, 652], [380, 604]],     // both ears, chest, left shoulder
    thorns: [[300, 884], [718, 884], [446, 918]],                 // hind paw pads, left front paw
    scrapes: [[322, 760], [694, 760], [432, 712]],                // thighs, left upper arm
    drop: [398, 236],                                             // sweat drop on the forehead
    mouth: [512, 482],
    leg: [574, 790],                                              // right front leg (x-ray and cast)
    chest: [512, 660]
  };
  var KIND_SPOTS = {
    puppy: { germs: [[214, 392], [812, 392], [512, 652], [380, 604]] },   // floppy ears hang low
    bear: { germs: [[282, 196], [744, 196], [512, 652], [380, 604]] }
  };
  function spot(name, kd) { var o = KIND_SPOTS[kd]; return (o && o[name]) || SPOTS[name]; }

  var kind, petG, bodyG, ailG, ringG, fxG, tasks, ti, progress, busy;
  function setFace(mood) { A.setMood(petG, kind, mood); }
  function wiggle() {
    bodyG.classList.remove('bounce', 'hop');
    void bodyG.getBoundingClientRect(); // restart the animation
    bodyG.classList.add('bounce');
  }
  function clientOf(x, y) { return P.clientPoint(svg, x, y); }
  function sparkleAt(x, y, colors) { var c = clientOf(x, y); P.burst(c.x, c.y, 10, colors); }

  var AILMENTS = {
    germs: function () {
      var targets = spot('germs', kind).map(function (p, i) {
        var s = at(p[0], p[1]);
        var germ = g('<g class="wobble">' + img('germ', 0, 0, 92, i % 2 ? ' transform="scale(-1 1)"' : '') + '</g>', '', 'translate(' + s.x + ' ' + s.y + ')');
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
      var targets = spot('thorns', kind).map(function (p, i) {
        var s = at(p[0], p[1]);
        // a thorn stuck in the paw pad, pointing outwards
        var flip = s.x < AX ? 'scale(-1 1) ' : '';
        var th = g(img('thorn', 0, 0, 78, ' transform="' + flip + 'rotate(' + (i === 2 ? 10 : -6) + ')"'), '', 'translate(' + s.x + ' ' + s.y + ')');
        ailG.appendChild(th);
        return { x: s.x, y: s.y, r: 60, onHit: function () { sfx.snap(); th.inner.setAttribute('class', 'fly-away'); setTimeout(function () { th.remove(); }, 700); } };
      });
      return [{ tool: 'tweezers', targets: targets }];
    },
    scrapes: function () {
      var targets = spot('scrapes', kind).map(function (p, i) {
        var s = at(p[0], p[1]);
        var rot = [-25, 25, -10][i % 3];
        var sc = g(img('scrape', 0, 0, 104, ' transform="rotate(' + rot + ')"'), '', 'translate(' + s.x + ' ' + s.y + ')');
        ailG.appendChild(sc);
        return { x: s.x, y: s.y, r: 60, onHit: function () {
          sfx.pop();
          sc.appendChild(g('<g class="pop-in">' + img('bandage-on', 0, 0, 112) + '</g>', '', 'rotate(' + (rot + (i === 2 ? 90 : 0)) + ')'));
        } };
      });
      return [{ tool: 'bandage', targets: targets }];
    },
    fever: function () {
      var dp = spot('drop', kind), drop = at(dp[0], dp[1]);
      var feverG = g(img('sweat-drop', 0, 0, 66), 'wobble', 'translate(' + drop.x + ' ' + drop.y + ')');
      ailG.appendChild(feverG);
      var mp = spot('mouth', kind), m = at(mp[0], mp[1]), popup = null;
      var head = at(512, 330);
      return [
        { tool: 'thermometer', sick: true, targets: [{ x: m.x, y: m.y, r: 75, onHit: function () {
          sfx.beep();
          popup = g('<g class="pop-in">' + img('fever-popup', 0, 0, 230) + '</g>', '', 'translate(' + (AX + 330) + ' ' + (head.y + 60) + ')');
          fxG.appendChild(popup);
        } }] },
        { tool: 'medicine', sick: true, targets: [{ x: m.x, y: m.y, r: 75, onHit: function () {
          P.Sound.tone(500, 0.3, 'sine', 0.2, 0, 900);
          feverG.inner.setAttribute('class', 'fly-away');
          setTimeout(function () { feverG.remove(); }, 700);
          if (popup) popup.remove();
          sparkleAt(AX, m.y - 40, ['#9BE38E', '#7FD8F7', '#FFFFFF']);
        } }] }
      ];
    },
    xray: function () {
      var lp = spot('leg', kind), f = at(lp[0], lp[1]);
      var ouch = g('<circle r="48" fill="#FF6B6B" fill-opacity=".35" stroke="#FF4F6E" stroke-width="5" stroke-opacity=".85" class="pulse-ring"/><path d="M40 -50 l10 -16 M54 -36 l16 -8 M58 -16 l18 0" stroke="#FF4F6E" stroke-width="6" stroke-linecap="round"/>', '', 'translate(' + f.x + ' ' + f.y + ')');
      ailG.appendChild(ouch);
      var panel = null, PX = AX + 305, PY = at(512, 520).y - 30;
      return [
        { tool: 'scanner', targets: [{ x: f.x, y: f.y, r: 75, onHit: function () {
          sfx.beep();
          panel = g('<g class="pop-in"><g class="b">' + img('xray-broken', 0, 0, 270) + '</g></g>', '', 'translate(' + PX + ' ' + PY + ')');
          fxG.appendChild(panel);
        } }] },
        { tool: 'cast', targets: [{ x: f.x, y: f.y, r: 75, onHit: function () {
          sfx.pop();
          ouch.innerHTML = '<g class="pop-in">' + img('cast-on', 0, 8, 112) + '</g>';
          if (panel) {
            var b = panel.querySelector('.b'); if (b) b.innerHTML = img('xray-fixed', 0, 0, 270);
            var c = clientOf(PX, PY); P.burst(c.x, c.y, 8);
            var pn = panel;
            setTimeout(function () { pn.inner.setAttribute('class', 'fly-away'); }, 900);
            setTimeout(function () { pn.remove(); }, 1600);
          }
        } }] }
      ];
    }
  };

  function feedTask() {
    var mp = spot('mouth', kind), m = at(mp[0], mp[1]), bites = 0;
    return { tool: 'food', targets: [{ x: m.x, y: m.y, r: 80, hits: 3, onHit: function () {
      bites++;
      sfx.munch(); setFace('eating');
      setTimeout(function () { if (mode === 'exam') setFace(bites >= 3 ? 'happy' : 'sad'); }, 600);
      sparkleAt(m.x, m.y + 40, ['#FFD23F', '#FF9A5C', '#FFFFFF']);
    } }] };
  }

  function startVisit(k) {
    mode = 'exam'; kind = k; busy = false;
    P.Music.setLevel(0);
    A.preload(['sad', 'sick', 'eating', 'happy'].map(function (m) { return kind + '-' + m; }));
    scene.innerHTML = '';
    scene.appendChild(g(room(false)));
    var outer = g(A.animal(kind, 'sad'), '', 'translate(' + EX.x + ' ' + EX.y + ') scale(' + EK + ')');
    petG = outer.inner; // animations go on the inner group so the position stays put
    var inner = petG;
    // the patient and everything stuck on it (germs, bandages, cast, medal) move together
    bodyG = g(''); ailG = g(''); ringG = g(''); fxG = g('');
    bodyG.appendChild(outer); bodyG.appendChild(ailG);
    scene.appendChild(bodyG); scene.appendChild(ringG); scene.appendChild(fxG);
    // tapping the patient makes a happy boing
    inner.addEventListener('pointerdown', function (e) { e.preventDefault(); sfx.boing(); wiggle(); });

    var pool = P.shuffle(['germs', 'thorns', 'scrapes', 'fever', 'xray']).slice(0, 2);
    if (window.__vetForce) pool = window.__vetForce.slice(); // test hook: choose the ailments
    tasks = [];
    pool.forEach(function (a) { tasks = tasks.concat(AILMENTS[a]()); });
    tasks.push(feedTask());
    ti = 0;
    if (tasks.some(function (t) { return t.sick; })) setFace('sick');

    // top bar: back button, progress stars, parent corner
    top.innerHTML = '';
    var back = P.el('button', 'icon-btn', uiIcon('btn-back')); back.setAttribute('aria-label', 'Back to the waiting room');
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
      if (dx * dx / (170 * 170) + (dy + 50) * (dy + 50) / (270 * 270) < 1) sfx.scrub();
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
    bodyG.setAttribute('class', 'hop');
    // ribbon medal on the chest
    var cp = spot('chest', kind), ch = at(cp[0], cp[1]);
    var medal = g('<g class="pop-in">' + img('medal', 0, 0, 132) + '</g>', '', 'translate(' + ch.x + ' ' + ch.y + ')');
    ailG.appendChild(medal);
    // hearts start around the patient (not over its face) and float up
    var HP = [[150, 560], [250, 300], [512, 40], [774, 300], [874, 560]];
    for (var i = 0; i < 5; i++) {
      var hp = at(HP[i][0], HP[i][1]);
      var h = g(img('heart', 0, 0, i % 2 ? 54 : 66), '', 'translate(' + hp.x + ' ' + hp.y + ')');
      var inner = g(''); inner.setAttribute('class', 'float-up'); inner.style.animationDelay = (i * 0.15) + 's';
      inner.appendChild(h); fxG.appendChild(inner);
    }
    sfx.yay(); P.Music.celebrate(); P.confetti(80);
    P.Store.set('vet.healed.' + kind, P.Store.get('vet.healed.' + kind, 0) + 1);
    tray.innerHTML = '';
    setTimeout(function () {
      if (mode !== 'exam') return;
      var next = P.el('button', 'tool pop-in', uiIcon('btn-check'));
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
