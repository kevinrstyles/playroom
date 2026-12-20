/* Reindeer Stable: pick a reindeer, fix two problems, then feed it a snack. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art, S = window.Scene;
  var KINDS = ['maple', 'frost', 'juniper', 'pepper'];
  var EX = [320, 180, 560], K = 560 / 1024;          // exam box
  function X(b) { return EX[0] + b * K; }
  function Y(b) { return EX[1] + b * K; }
  var bar, root, kind, mood, overlays, shiver, steps, problems;

  var PROBLEMS = {
    mud: function () {
      var spots = [[400, 700], [620, 660], [520, 830]];
      return { start: function () { spots.forEach(function (s, i) { overlays['mud' + i] = ['mud', s[0], s[1], 170]; }); },
        steps: [{ tool: 'tool-brush', scrub: spots.map(function (s, i) { return { id: 'mud' + i, x: X(s[0]), y: Y(s[1]) }; }), sound: 'brush' }] };
    },
    cold: function () {
      var f = [[330, 150], [700, 150], [380, 760], [660, 760]];
      return { start: function () { shiver = true; f.forEach(function (s, i) { overlays['frost' + i] = ['frost', s[0], s[1], 130]; }); },
        steps: [{ tool: 'tool-blanket', target: [X(512), Y(660)], fix: function () { shiver = false; f.forEach(function (s, i) { delete overlays['frost' + i]; }); overlays.blanket = ['blanket-on', 512, 690, 560]; } }] };
    },
    sniffles: function () {
      return { start: function () { overlays.drip = ['drip', 560, 500, 110]; },
        steps: [{ tool: 'tool-tissue', target: [X(512), Y(450)], fix: function () { delete overlays.drip; } },
                { tool: 'tool-medicine', target: [X(512), Y(500)], fix: function () {} }] };
    },
    hoof: function () {
      return { start: function () { overlays.stone = ['stone', 440, 925, 120]; },
        steps: [{ tool: 'tool-pick', target: [X(440), Y(925)], fix: function () { delete overlays.stone; } },
                { tool: 'tool-bandage', target: [X(440), Y(880)], fix: function () { overlays.band = ['bandage-on', 440, 870, 200]; } }] };
    },
    antlers: function () {
      var d = [[340, 130], [684, 130]];
      return { start: function () { d.forEach(function (s, i) { overlays['dull' + i] = ['dull', s[0], s[1], 220]; }); },
        steps: [{ tool: 'tool-polish', scrub: d.map(function (s, i) { return { id: 'dull' + i, x: X(s[0]), y: Y(s[1]) }; }), sound: 'scrub', sparkle: true }] };
    }
  };
  var FOODS = ['food-carrot', 'food-apple', 'food-oats', 'food-hay'];

  var art = ['mud', 'frost', 'drip', 'stone', 'dull', 'blanket-on', 'bandage-on', 'tool-brush', 'tool-blanket', 'tool-tissue', 'tool-medicine', 'tool-pick', 'tool-bandage', 'tool-polish'].concat(FOODS);
  KINDS.forEach(function (k) { ['sick', 'eating', 'happy'].forEach(function (m) { art.push('reindeer-' + k + '-' + m); }); });

  function deerPic(k, m, x, y, size, cls) {
    return A.pic('reindeer-' + k + '-' + m, x, y, size, size, function () { return A.reindeer(k, m); }, cls);
  }
  function heartRow(n, cx, y) {
    var s = '', w = Math.min(n, 5);
    for (var i = 0; i < w; i++) s += '<path transform="translate(' + (cx - (w - 1) * 22 + i * 44) + ' ' + y + ') scale(1.2)" d="M0 12 C-10 4 -16 -2 -12 -8 C-8 -14 -2 -12 0 -7 C2 -12 8 -14 12 -8 C16 -2 10 4 0 12 Z" fill="#E8384F" stroke="#FFFFFF" stroke-width="2.5"/>';
    return s;
  }

  /* Stable view */
  function stable() {
    P.clearHint(); S.clearTray(); bar.set(0); P.Music.setLevel(0);
    var hearts = P.Store.get('hearts', {}), s = '';
    KINDS.forEach(function (k, i) {
      var x = 30 + i * 290;
      s += '<g id="pick-' + k + '" class="tap-target">' + '<rect x="' + x + '" y="480" width="280" height="330" fill="#FFFFFF" opacity=".01"/>' +
        deerPic(k, (hearts[k] || 0) ? 'happy' : 'sick', x, 520, 280, 'pop-in') + heartRow(hearts[k] || 0, x + 140, 835) + '</g>';
    });
    root.innerHTML = s;
    KINDS.forEach(function (k) {
      document.getElementById('pick-' + k).addEventListener('pointerdown', function (e) { e.preventDefault(); P.sfx.boing(); exam(k); });
    });
    var hb = P.el('div', 'tool', A.icon('food-carrot', function () { return A.item('food-carrot'); }));
    hb.style.animationDuration = '2.4s';
    S.tray().appendChild(hb);
  }

  /* Exam view */
  function draw(cls) {
    var s = '<g class="' + (shiver ? 'shiver' : '') + '">' + deerPic(kind, mood, EX[0], EX[1], EX[2], cls) + '</g>';
    Object.keys(overlays).forEach(function (id) {
      var o = overlays[id], sz = o[3] * K;
      s += '<g id="ov-' + id + '">' + A.pic(o[0], X(o[1]) - sz / 2, Y(o[2]) - sz / 2, sz, sz, function () { return A.item(o[0]); }) + '</g>';
    });
    s += '<g id="rings"></g>';
    root.innerHTML = s;
  }
  function exam(k) {
    kind = k; mood = 'sick'; overlays = {}; shiver = false; steps = [];
    problems = P.shuffle(Object.keys(PROBLEMS)).slice(0, 2).map(function (p) { return PROBLEMS[p](); });
    problems.forEach(function (p, i) { p.start(); p.steps.forEach(function (st, j) { st.last = j === p.steps.length - 1; steps.push(st); }); });
    bar.set(0);
    draw('pop-in');
    next();
  }
  function rings(list) {
    var g = document.getElementById('rings'); if (!g) return;
    g.innerHTML = list.map(function (t, i) { return S.ring('r' + i, t[0], t[1], t[2] || 70); }).join('');
  }
  function next() {
    S.clearTray(); P.clearHint();
    var st = steps.shift();
    if (!st) return feed();
    var target = st.target, left = st.scrub ? st.scrub.slice() : null, rub = {};
    var btn = S.toolBtn(A.icon(st.tool, function () { return A.item(st.tool); }), {
      onMove: left ? function (x, y) {
        left.forEach(function (t) {
          if (!S.near(x, y, t.x, t.y, 80)) return;
          P.sfx[st.sound || 'scrub']();
          rub[t.id] = (rub[t.id] || 0) + 1;
          var g = document.getElementById('ov-' + t.id);
          if (g) g.style.opacity = Math.max(0, 1 - rub[t.id] / 7);
          if (rub[t.id] >= 7) {
            delete overlays[t.id]; if (g) g.remove();
            S.burstAt(t.x, t.y, 8, st.sparkle ? ['#FFD23F', '#FFFFFF'] : undefined);
            if (st.sparkle) P.sfx.sparkle();
            left = left.filter(function (q) { return q !== t; });
            rings(left.map(function (q) { return [q.x, q.y, 70]; }));
            if (!left.length) finishStep(st);
          }
        });
      } : null,
      onEnd: function (x, y) {
        if (left) return left.length ? undefined : 'consume';
        if (!S.near(x, y, target[0], target[1], 110)) { P.sfx.boing(); return; }
        st.fix(); P.sfx.pop(); S.burstAt(target[0], target[1], 10);
        draw('bounce'); finishStep(st);
        return 'consume';
      }
    });
    if (left) rings(left.map(function (q) { return [q.x, q.y, 70]; }));
    else rings([[target[0], target[1], 70]]);
    var aim = left ? [left[0].x, left[0].y] : target;
    P.hint(btn, function () { return S.toClient(aim[0], aim[1]); }, 5000);
  }
  function finishStep(st) {
    P.clearHint();
    S.tray().querySelector('.tool') && S.tray().querySelector('.tool').classList.add('used');
    if (st.last) { bar.add(); P.Music.setLevel(bar.count); }
    setTimeout(next, 500);
  }
  function feed() {
    rings([[X(512), Y(480), 80]]);
    var first = null;
    FOODS.forEach(function (f) {
      var b = S.toolBtn(A.icon(f, function () { return A.item(f); }), {
        small: true,
        onEnd: function (x, y) {
          if (!S.near(x, y, X(512), Y(480), 130)) { P.sfx.boing(); return; }
          P.clearHint(); S.clearTray();
          mood = 'eating'; draw(''); rings([]);
          P.sfx.munch(); setTimeout(P.sfx.munch, 400); setTimeout(P.sfx.munch, 800);
          setTimeout(function () {
            mood = 'happy'; draw('hop'); bar.add();
            var h = P.Store.get('hearts', {}); h[kind] = (h[kind] || 0) + 1; P.Store.set('hearts', h);
            S.finale('reindeer', stable);
          }, 1300);
          return 'consume';
        }
      });
      first = first || b;
    });
    P.hint(first, function () { return S.toClient(X(512), Y(480)); }, 5000);
  }

  S.start({
    bg: 'bg-stable', art: art, stars: 3, top: '#6B3F1E', bottom: '#E2B85C', side: '#9A6236',
    extra: [{ label: 'Reset the reindeer hearts', fn: function () { P.Store.set('hearts', {}); stable(); } }],
    init: function (b, r) { bar = b; root = r; stable(); }
  });
})();
