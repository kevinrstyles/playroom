/* Sleigh Ride: load the presents, then fly over the town and drop a present
   down each glowing chimney. Drag up and down on the sky to steer. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art, S = window.Scene;
  var NEED = 6;
  var bar, root, raf = null;

  var art = ['sleigh-team', 'house-1', 'house-2', 'house-3'];
  for (var g = 1; g <= 6; g++) art.push('present-' + g);

  /* ---------- Part 1: load the sleigh ---------- */
  var SL = [150, 330, 900, 600], SACK = [277, 590];
  function load() {
    cancelAnimationFrame(raf); raf = null;
    bar.set(0); P.Music.setLevel(1); P.clearHint();
    var loaded = 0;
    root.innerHTML = '<path d="M-200 900 Q300 800 700 870 Q1000 820 1400 880 L1400 1000 L-200 1000 Z" fill="url(#a-snow)"/>' +
      A.pic('sleigh-team', SL[0], SL[1], SL[2], SL[3], function () { return A.sleigh(0); }) +
      '<g id="pile"></g>' + S.ring('target', SACK[0], SACK[1], 110);
    S.clearTray();
    var first = null;
    for (var i = 0; i < 6; i++) (function (gi) {
      var b = S.toolBtn(A.icon('present-' + (gi + 1), function () { return A.present(gi, gi % 2); }), {
        small: true,
        onEnd: function (x, y) {
          if (!S.near(x, y, SACK[0], SACK[1], 170)) { P.sfx.boing(); return; }
          b.classList.add('used');
          var px = SACK[0] - 70 + (loaded % 3) * 70, py = SACK[1] - 150 - Math.floor(loaded / 3) * 60;
          document.getElementById('pile').insertAdjacentHTML('beforeend', A.pic('present-' + (gi + 1), px - 45, py - 45, 90, 90, function () { return A.present(gi, gi % 2); }, 'pop-in'));
          P.sfx.drop(); P.sfx.jingle(); S.burstAt(px, py, 8);
          loaded++;
          P.clearHint();
          if (loaded === 6) setTimeout(goButton, 300);
          else P.hint(S.tray().querySelector('.tool:not(.used)'), function () { return S.toClient(SACK[0], SACK[1]); }, 6000);
          return 'consume';
        }
      });
      first = first || b;
    })(i);
    P.hint(first, function () { return S.toClient(SACK[0], SACK[1]); }, 5000);
  }
  function goButton() {
    S.clearTray();
    document.getElementById('target') && document.getElementById('target').remove();
    var b = P.el('button', 'big-btn pop-in', '<svg viewBox="0 0 60 60"><path d="M10 40 Q30 44 50 30" stroke="#C81D3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="' + 'M30 6 L34 18 L46 18 L36 25 L40 37 L30 30 L20 37 L24 25 L14 18 L26 18 Z' + '" fill="#FFFFFF" stroke="#C81D3A" stroke-width="3" stroke-linejoin="round"/></svg>');
    b.setAttribute('aria-label', 'Fly');
    P.onTap(b, function () { P.sfx.whoosh(); P.sfx.jingle(); fly(); });
    S.tray().appendChild(b);
    P.hint(b, function () { var r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; }, 4000);
  }

  /* ---------- Part 2: fly and deliver ---------- */
  function fly() {
    P.clearHint();
    P.Music.setLevel(2);
    var delivered = 0, ended = false;
    var sx = 330, sy = 300, ty = 300, frame = 0, phaseT = 0, ph = 0;
    var houses = [], gifts = [], stars = [], nextHouse = 900, nextStar = 0, groundX = 0;
    root.innerHTML = '<g id="ground"></g><g id="houses"></g><g id="stars"></g><g id="gifts"></g><g id="sleigh"></g>';
    var gGround = document.getElementById('ground'), gHouses = document.getElementById('houses'), gStars = document.getElementById('stars'), gGifts = document.getElementById('gifts'), gSleigh = document.getElementById('sleigh');
    var hasPng = A.have['sleigh-team'];
    var frames = [0, 1].map(function (ph) { return A.pic('sleigh-team', -210, -140, 420, 280, function () { return A.sleigh(ph); }); });
    gSleigh.innerHTML = frames[0];
    var ground = '';
    for (var k = 0; k < 8; k++) ground += '<path d="M' + (k * 400) + ' 900 Q' + (k * 400 + 200) + ' 840 ' + (k * 400 + 400) + ' 900 Z" fill="#FFFFFF"/>';
    gGround.innerHTML = '<rect x="-300" y="880" width="1800" height="200" fill="#FFFFFF"/><g id="gtile">' + ground + '</g>';
    var gTile = document.getElementById('gtile');

    // Steering: touch the sky and slide up or down
    function steer(e) { if (ended) return; var p = S.pt(e.clientX, e.clientY); ty = Math.max(150, Math.min(520, p.y)); }
    var svg = S.svg;
    svg.onpointerdown = function (e) { e.preventDefault(); steer(e); };
    svg.onpointermove = function (e) { if (e.buttons || e.pointerType === 'touch') steer(e); };

    S.clearTray();
    var drop = P.el('button', 'big-btn pop-in', A.icon('present-1', function () { return A.present(0); }));
    drop.setAttribute('aria-label', 'Drop a present');
    P.onTap(drop, function () { dropGift(); });
    S.tray().appendChild(drop);

    function dropGift() {
      if (ended || gifts.length >= 3) return;
      var gi = Math.floor(Math.random() * 6);
      var el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = A.pic('present-' + (gi + 1), -40, -40, 80, 80, function () { return A.present(gi, gi % 2); });
      gGifts.appendChild(el);
      gifts.push({ x: sx - 150, y: sy, vy: 0, el: el });
      P.sfx.drop();
    }
    function addHouse() {
      var i = houses.length % 3, el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = '<g class="glow-soft"><circle cx="150" cy="40" r="80" fill="url(#a-glow)"/></g>' + A.pic('house-' + (i + 1), 0, 0, 300, 300, function () { return A.house(i); });
      gHouses.appendChild(el);
      houses.push({ x: 1300, need: true, el: el });
    }
    function addStar() {
      var el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = '<g class="twinkle">' + A.star(0, 0, 30, '#FFE36E', '#FFFFFF') + '</g>';
      gStars.appendChild(el);
      stars.push({ x: 1300, y: 150 + Math.random() * 360, el: el });
    }
    function deliver(h, x) {
      h.need = false; delivered++;
      h.el.firstChild.remove();
      h.el.insertAdjacentHTML('beforeend', '<g class="float-up"><path transform="translate(' + 150 + ' 20) scale(3)" d="M0 12 C-10 4 -16 -2 -12 -8 C-8 -14 -2 -12 0 -7 C2 -12 8 -14 12 -8 C16 -2 10 4 0 12 Z" fill="#E8384F" stroke="#FFFFFF" stroke-width="1.5"/></g>');
      P.sfx.chimney(); S.burstAt(x, 650, 14);
      bar.add();
      if (delivered >= 3) P.Music.setLevel(3);
      if (delivered >= NEED) finish();
    }
    function finish() {
      ended = true;
      drop.classList.add('off');
      svg.onpointerdown = svg.onpointermove = null;
      ty = -400;
      setTimeout(function () { S.finale('sleigh', load); }, 900);
    }

    var last = performance.now();
    function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; frame++;
      var speed = 170;
      // sleigh
      sy += (ty - sy) * Math.min(1, dt * (ended ? 2 : 5));
      if (ended) sx += 380 * dt;
      var tilt = Math.max(-12, Math.min(12, (ty - sy) * 0.08));
      gSleigh.setAttribute('transform', 'translate(' + sx + ' ' + sy + ') rotate(' + tilt + ')');
      phaseT += dt;
      if (!hasPng && phaseT > 0.28) { phaseT = 0; ph = 1 - ph; gSleigh.innerHTML = frames[ph]; }
      groundX = (groundX - speed * 0.6 * dt) % 400;
      gTile.setAttribute('transform', 'translate(' + groundX + ' 0)');
      // houses
      nextHouse -= speed * dt;
      if (nextHouse <= 0 && !ended) { addHouse(); nextHouse = 560; }
      houses = houses.filter(function (h) {
        h.x -= speed * dt;
        h.el.setAttribute('transform', 'translate(' + h.x + ' 600)');
        if (h.x < -320) { h.el.remove(); return false; }
        return true;
      });
      // stars
      nextStar -= dt;
      if (nextStar <= 0 && !ended) { addStar(); nextStar = 1.3 + Math.random(); }
      stars = stars.filter(function (s) {
        s.x -= speed * 1.4 * dt;
        s.el.setAttribute('transform', 'translate(' + s.x + ' ' + s.y + ')');
        if (Math.hypot(s.x - sx, s.y - sy) < 110) { P.sfx.star(); S.burstAt(s.x, s.y, 8, ['#FFE36E', '#FFFFFF']); s.el.remove(); return false; }
        if (s.x < -60) { s.el.remove(); return false; }
        return true;
      });
      // falling presents, gently pulled toward the nearest glowing chimney
      gifts = gifts.filter(function (g) {
        g.vy += 900 * dt; g.y += g.vy * dt;
        var best = null;
        houses.forEach(function (h) { if (!h.need) return; var cx = h.x + 150; if (Math.abs(cx - g.x) < 260 && (!best || Math.abs(cx - g.x) < Math.abs(best.x + 150 - g.x))) best = h; });
        if (best) { var cx = best.x + 150; g.x += Math.max(-260 * dt, Math.min(260 * dt, cx - g.x)); }
        g.el.setAttribute('transform', 'translate(' + g.x + ' ' + g.y + ') rotate(' + (g.y * 0.3) + ')');
        if (best && g.y >= 655 && Math.abs(best.x + 150 - g.x) < 80) { g.el.remove(); deliver(best, g.x); return false; }
        if (g.y > 870) { S.burstAt(g.x, 870, 8, ['#FFFFFF', '#BFE6FF']); P.sfx.thud(); g.el.remove(); return false; }
        return true;
      });
      if (sx > 1500) return;
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }

  S.start({
    bg: 'bg-sky', art: art, stars: NEED, top: '#0E1640', bottom: '#FFFFFF', side: '#2A2F78',
    init: function (b, r) { bar = b; root = r; load(); }
  });
})();
