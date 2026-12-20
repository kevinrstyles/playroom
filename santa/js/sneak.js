/* Shh! Presents: tiptoe Santa from the fireplace to the tree without waking the kids.
   Slide a finger slowly: Santa follows it. Moving fast, stepping on a toy or a creaky
   board makes noise. Tap toys to tidy them away. If the noise meter fills, the kids stir,
   Santa freezes, and then everyone settles down again. Nothing is ever lost. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art, S = window.Scene;
  var FLOOR = 800, START_X = 175, TREE_X = 770, SIZE = 300;
  var SPOTS = [[880, 800], [975, 822], [1065, 800], [1150, 822]];
  var CREAK = [500, 580];
  var bar, root, raf = null;

  var art = ['santa-tiptoe', 'santa-freeze', 'santa-munch', 'kids-asleep', 'kids-stirring', 'toy-duck', 'toy-blocks', 'cookies', 'crumbs'];
  for (var g = 1; g <= 6; g++) art.push('present-' + g);

  function play() {
    cancelAnimationFrame(raf);
    P.clearHint(); S.clearTray(); bar.set(0);
    P.Music.setMood('quiet'); P.Music.setLevel(1);
    var x = START_X, tx = START_X, face = 1, noise = 0, frozen = 0, phase = 'toTree', dragging = false;
    var stepT = 0, creakCd = 0, toyCd = 0, lastNoise = 0;
    var toys = [{ x: 390, name: 'toy-duck', squeak: true }, { x: 690, name: 'toy-blocks' }];

    var s = '';
    // creaky boards glint
    s += '<g id="creak" class="glow-soft"><rect x="' + CREAK[0] + '" y="740" width="' + (CREAK[1] - CREAK[0]) + '" height="150" rx="8" fill="#FFE9A8" opacity=".22"/>' +
      '<path d="M' + (CREAK[0] + 10) + ' 770 l20 0 M' + (CREAK[1] - 30) + ' 840 l20 0" stroke="#FFE9A8" stroke-width="6" stroke-linecap="round"/></g>';
    s += '<g id="kids"></g><g id="zzz"></g>';
    s += '<g id="table"><rect x="560" y="640" width="130" height="16" rx="8" fill="#8E5E33"/><rect x="615" y="650" width="20" height="90" fill="#8E5E33"/><g id="plate"></g></g>';
    toys.forEach(function (t, i) { s += '<g id="toy' + i + '" class="tap-target"><circle cx="' + t.x + '" cy="790" r="75" fill="#FFFFFF" opacity=".01"/>' + A.pic(t.name, t.x - 55, 735, 110, 110, function () { return A.item(t.name); }) + '</g>'; });
    s += '<g id="gifts"></g><g id="santa"></g><g id="rings"></g>';
    s += '<g id="meter" transform="translate(40 30)"><rect width="380" height="56" rx="28" fill="#FFFFFF" opacity=".9"/><rect id="mfill" x="8" y="8" width="0" height="40" rx="20" fill="#2DB36F"/>' +
      '<path transform="translate(330 28)" d="M8 -18 A20 20 0 1 0 8 18 A15 15 0 1 1 8 -18 Z" fill="#FFD23F" stroke="#C99A1E" stroke-width="3"/></g>';
    root.innerHTML = s;
    var gSanta = document.getElementById('santa'), mfill = document.getElementById('mfill');

    function kidsPic(stir) {
      document.getElementById('kids').innerHTML = A.pic(stir ? 'kids-stirring' : 'kids-asleep', 476, 205, 252, 252, function () { return A.kids(stir); }, stir ? 'bounce' : '');
      document.getElementById('zzz').innerHTML = stir ? '<g class="pop-in"><circle cx="700" cy="180" r="40" fill="#FFFFFF"/><text x="700" y="198" text-anchor="middle" font-size="54" font-weight="700" fill="#3D3A7A" style="-webkit-text-fill-color:#3D3A7A">?</text></g>' :
        [0, 1, 2].map(function (k) { return '<text class="zzz" style="animation-delay:' + (k * 0.8) + 's;-webkit-text-fill-color:#FFFFFF" x="' + (660 + k * 10) + '" y="' + (220 - k * 10) + '" font-size="' + (34 + k * 8) + '" font-weight="700" fill="#FFFFFF">z</text>'; }).join('');
    }
    function plate(empty) {
      document.getElementById('plate').innerHTML = A.pic(empty ? 'crumbs' : 'cookies', 545, 560, 160, 160, function () { return A.item(empty ? 'crumbs' : 'cookies'); });
    }
    var poseNow = '';
    function santaPose(pose) {
      if (pose === poseNow) return;
      poseNow = pose;
      var name = pose === 'freeze' ? 'santa-freeze' : pose === 'munch' ? 'santa-munch' : 'santa-tiptoe';
      gSanta.innerHTML = '<g id="sbody">' + A.pic(name, -SIZE / 2, -SIZE * 0.945, SIZE, SIZE, function () { return A.santa(6, pose); }) + '</g>';
    }
    function place() {
      var hop = poseNow === 'tiptoe' && Math.abs(tx - x) > 3 ? Math.abs(Math.sin(performance.now() / 140)) * -10 : 0;
      gSanta.setAttribute('transform', 'translate(' + x + ' ' + (FLOOR + hop) + ') scale(' + face + ' 1)');
    }
    function makeNoise(n, snd) {
      noise = Math.min(100, noise + n);
      if (snd) P.sfx[snd]();
      lastNoise = performance.now();
    }
    kidsPic(false); plate(false); santaPose('tiptoe'); place();

    // tidy toys
    toys.forEach(function (t, i) {
      var g = document.getElementById('toy' + i);
      g.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (t.gone) return;
        t.gone = true; P.sfx.pop(); S.burstAt(t.x, 780, 10);
        g.firstElementChild.nextElementSibling && g.firstElementChild.nextElementSibling.setAttribute('class', 'fly-away');
        setTimeout(function () { g.remove(); }, 650);
      });
    });

    // finger steering
    var svg = S.svg;
    function aim(e) { var p = S.pt(e.clientX, e.clientY); tx = Math.max(110, Math.min(phase === 'toTree' ? TREE_X : 1100, p.x)); }
    svg.onpointerdown = function (e) { if (phase !== 'toTree' && phase !== 'home') return; e.preventDefault(); dragging = true; aim(e); };
    svg.onpointermove = function (e) { if (dragging) aim(e); };
    svg.onpointerup = svg.onpointercancel = function () { dragging = false; };

    // first hint: show a slow slide toward the tree
    var hintEl = document.getElementById('sbody');
    P.hint(hintEl, function () { return x < 300 ? S.toClient(x + 180, FLOOR - 120) : null; }, 3500);

    function stir() {
      frozen = 2.4; santaPose('freeze'); kidsPic(true); P.sfx.stir(); tx = x;
      setTimeout(function () { kidsPic(false); P.sfx.shh(); noise = 0; if (phase === 'toTree' || phase === 'home') santaPose('tiptoe'); }, 2300);
    }

    var last = performance.now();
    function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      creakCd -= dt; toyCd -= dt;
      if (frozen > 0) { frozen -= dt; }
      else if (phase === 'toTree' || phase === 'home') {
        var dx = tx - x, v = Math.max(-700, Math.min(700, dx * 5)), sp = Math.abs(v);
        x += v * dt;
        if (sp > 8) face = v < 0 ? -1 : 1;
        if (sp > 30) { stepT -= dt; if (stepT <= 0) { stepT = 0.34; sp > 300 ? P.sfx.thud() : P.sfx.tiptoe(); } }
        if (sp > 300) makeNoise((sp - 300) * dt * 0.22);
        if (x > CREAK[0] && x < CREAK[1] && sp > 110 && creakCd <= 0) { creakCd = 0.7; makeNoise(28, 'creak'); }
        toys.forEach(function (t) {
          if (!t.gone && Math.abs(x - t.x) < 45 && sp > 20 && toyCd <= 0) { toyCd = 0.9; makeNoise(t.squeak ? 40 : 30, t.squeak ? 'squeak' : 'thud'); S.burstAt(t.x, 760, 4, ['#FFFFFF']); }
        });
        if (noise >= 100) stir();
        if (phase === 'toTree' && x >= TREE_X - 8) atTree();
        if (phase === 'home' && x <= 190) atChimney();
      }
      if (now - lastNoise > 400) noise = Math.max(0, noise - 9 * dt);
      mfill.setAttribute('width', (noise / 100 * 364).toFixed(1));
      mfill.setAttribute('fill', noise < 45 ? '#2DB36F' : noise < 75 ? '#FFB13B' : '#E8384F');
      place();
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);

    function atTree() {
      phase = 'gifts'; dragging = false; P.clearHint();
      x = TREE_X; tx = x; face = 1;
      bar.add(); P.sfx.sparkle(); P.Music.setLevel(2);
      var placed = 0, free = SPOTS.map(function () { return true; });
      document.getElementById('rings').innerHTML = SPOTS.map(function (p, i) { return S.ring('spot' + i, p[0], p[1] - 40, 55); }).join('');
      S.clearTray();
      var gis = P.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), first = null;
      gis.forEach(function (gi) {
        var b = S.toolBtn(A.icon('present-' + (gi + 1), function () { return A.present(gi, gi % 2); }), {
          small: true,
          onEnd: function (cx, cy) {
            var hit = -1;
            SPOTS.forEach(function (p, i) { if (free[i] && hit < 0 && S.near(cx, cy, p[0], p[1] - 40, 110)) hit = i; });
            if (hit < 0) { P.sfx.boing(); return; }
            free[hit] = false; b.classList.add('used');
            var p = SPOTS[hit];
            var r = document.getElementById('spot' + hit); if (r) r.remove();
            document.getElementById('gifts').insertAdjacentHTML('beforeend', A.pic('present-' + (gi + 1), p[0] - 55, p[1] - 105, 110, 110, function () { return A.present(gi, gi % 2); }, 'pop-in'));
            P.sfx.drop(); S.burstAt(p[0], p[1] - 50, 8);
            if (++placed === 4) { bar.add(); setTimeout(cookies, 500); }
            return 'consume';
          }
        });
        first = first || b;
      });
      P.hint(first, function () { return S.toClient(SPOTS[0][0], SPOTS[0][1] - 40); }, 5000);
    }
    function cookies() {
      P.clearHint(); S.clearTray();
      document.getElementById('rings').innerHTML = S.ring('mouth', x, FLOOR - 200, 70);
      var b = S.toolBtn(A.icon('cookies', function () { return A.item('cookies'); }), {
        onEnd: function (cx, cy) {
          if (!S.near(cx, cy, x, FLOOR - 170, 170)) { P.sfx.boing(); return; }
          document.getElementById('rings').innerHTML = '';
          S.clearTray(); P.clearHint();
          santaPose('munch'); plate(true);
          P.sfx.munch(); setTimeout(P.sfx.munch, 350); setTimeout(P.sfx.munch, 700);
          setTimeout(function () {
            santaPose('tiptoe'); bar.add(); P.sfx.sparkle();
            phase = 'home'; face = -1;
            document.getElementById('rings').innerHTML = S.ring('chim', 154, 600, 90);
            P.hint(document.getElementById('sbody'), function () { return x > 260 ? S.toClient(x - 160, FLOOR - 120) : null; }, 4000);
          }, 1300);
          return 'consume';
        }
      });
      P.hint(b, function () { return S.toClient(x, FLOOR - 180); }, 4000);
    }
    function atChimney() {
      phase = 'done'; P.clearHint();
      document.getElementById('rings').innerHTML = '';
      svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      P.sfx.chimney(); P.sfx.jingle();
      var t0 = performance.now();
      cancelAnimationFrame(raf);
      (function up(now) {
        var k = Math.min(1, (now - t0) / 900);
        gSanta.setAttribute('transform', 'translate(' + (x + (154 - x) * k) + ' ' + (FLOOR - 420 * k) + ') scale(' + (1 - 0.7 * k) + ')');
        gSanta.style.opacity = 1 - k * 0.9;
        if (k < 1) requestAnimationFrame(up);
        else { gSanta.innerHTML = ''; gSanta.style.opacity = 1; bar.add(); P.Music.setMood('merry'); S.finale('sneak', play); }
      })(t0);
    }
  }

  S.start({
    bg: 'bg-livingroom', art: art, stars: 4, top: '#3D3A7A', bottom: '#7A4A2A', side: '#3D3A7A',
    init: function (b, r) { bar = b; root = r; play(); }
  });
})();
