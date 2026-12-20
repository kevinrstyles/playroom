/* Elf Workshop: pick a toy, build it from 3 parts, hammer the bolts, paint it, wrap it. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art, S = window.Scene;
  var KINDS = ['train', 'teddy', 'robot', 'boat'];
  var COLOR_NAMES = { train: ['red', 'blue', 'green'], teddy: ['brown', 'pink', 'blue'], robot: ['blue', 'red', 'purple'], boat: ['red', 'blue', 'orange'] };
  var BOLTS = { train: [[400, 680], [700, 450], [280, 540]], teddy: [[512, 520], [330, 600], [694, 600]], robot: [[400, 520], [624, 520], [512, 470]], boat: [[400, 660], [624, 660], [512, 560]] };
  var TOY = [380, 260, 440, 440], K = 440 / 1024;
  var bar, root, kind = null, stage = 0, color = null, wrapped = null, cheer = false;

  var art = ['elf-a', 'elf-b', 'elf-a-cheer', 'elf-b-cheer', 'hammer'];
  KINDS.forEach(function (k) {
    [1, 2, 3].forEach(function (n) { art.push('toy-' + k + '-' + n, 'part-' + k + '-' + n); });
    COLOR_NAMES[k].forEach(function (c) { art.push('toy-' + k + '-' + c); });
  });
  for (var g = 1; g <= 6; g++) art.push('present-' + g);

  function toyName() { return color !== null ? 'toy-' + kind + '-' + COLOR_NAMES[kind][color] : 'toy-' + kind + '-' + stage; }
  function toyPic(cls) {
    if (wrapped !== null) return A.pic('present-' + (wrapped + 1), TOY[0] + 40, TOY[1] + 60, TOY[2] - 80, TOY[3] - 80, function () { return A.present(wrapped); }, cls);
    if (!kind || stage === 0) return '';
    return A.pic(toyName(), TOY[0], TOY[1], TOY[2], TOY[3], function () { return A.toy(kind, stage, color); }, cls);
  }
  function elves() {
    var a = cheer ? 'elf-a-cheer' : 'elf-a', b = cheer ? 'elf-b-cheer' : 'elf-b';
    return A.pic(a, -20, 545, 330, 330, function () { return A.elf('a', cheer); }, cheer ? 'hop' : '') +
      A.pic(b, 890, 545, 330, 330, function () { return A.elf('b', cheer); }, cheer ? 'hop' : '');
  }
  function draw(cls, extra) {
    var ghost = '';
    if (kind && stage < 3 && color === null) ghost = '<g opacity=".22">' + A.pic('toy-' + kind + '-3', TOY[0], TOY[1], TOY[2], TOY[3], function () { return A.toy(kind, 3); }) + '</g>';
    root.innerHTML = elves() + ghost + '<g id="toy">' + toyPic(cls) + '</g>' + (extra || '');
  }
  function cheerUp() { cheer = true; draw(''); setTimeout(function () { cheer = false; draw(''); }, 1600); }

  /* 1. Pick a toy */
  function pick() {
    kind = null; stage = 0; color = null; wrapped = null; bar.set(0); P.Music.setLevel(0);
    draw('');
    S.clearTray();
    KINDS.forEach(function (k, i) {
      var b = P.el('button', 'tool small pop-in', A.icon('toy-' + k + '-' + COLOR_NAMES[k][0], function () { return A.toy(k, 3, 0); }));
      b.style.animationDelay = (i * 0.1) + 's';
      P.onTap(b, function () { P.sfx.pop(); kind = k; build(); });
      S.tray().appendChild(b);
    });
  }
  /* 2. Build from 3 parts */
  function build() {
    P.clearHint();
    draw('', S.ring('target', 600, 470, 190));
    S.clearTray();
    if (stage >= 3) return hammer();
    var part = stage + 1, name = 'part-' + kind + '-' + part;
    var btn = S.toolBtn(A.icon(name, function () { return A.toyPartIcon(kind, part); }), {
      onEnd: function (x, y) {
        if (!S.near(x, y, 600, 470, 260)) { P.sfx.boing(); return; }
        stage = part; P.sfx.snap(); bar.add(); S.burstAt(600, 470, 10);
        P.Music.setLevel(Math.min(2, stage));
        draw('bounce', stage < 3 ? S.ring('target', 600, 470, 190) : '');
        setTimeout(build, 450);
        return 'consume';
      }
    });
    P.hint(btn, function () { return S.toClient(600, 470); }, 5000);
  }
  /* 3. Hammer the 3 glowing bolts */
  function hammer() {
    var left = 3, bolts = '';
    BOLTS[kind].forEach(function (b, i) {
      var x = TOY[0] + b[0] * K, y = TOY[1] + b[1] * K;
      bolts += '<g id="bolt' + i + '" class="tap-target" data-x="' + x + '" data-y="' + y + '"><circle cx="' + x + '" cy="' + y + '" r="46" fill="#FFF6C9" opacity=".01"/><circle class="pulse-ring" cx="' + x + '" cy="' + y + '" r="30" fill="#FFD23F" stroke="#FFFFFF" stroke-width="6"/><circle cx="' + x + '" cy="' + y + '" r="12" fill="#B07A0C"/></g>';
    });
    draw('', bolts);
    S.clearTray();
    var hb = P.el('button', 'tool', A.icon('hammer', function () { return A.item('hammer'); }));
    S.tray().appendChild(hb);
    function hit(g) {
      if (!g || g.getAttribute('data-hit')) return;
      g.setAttribute('data-hit', '1');
      var x = +g.getAttribute('data-x'), y = +g.getAttribute('data-y');
      g.innerHTML = '<g class="pop-in"><circle cx="' + x + '" cy="' + y + '" r="16" fill="#8E99A8" stroke="#5F6570" stroke-width="5"/></g>' +
        '<g transform="translate(' + (x - 50) + ' ' + (y - 120) + ') scale(.12)" class="fly-away">' + A.item('hammer') + '</g>';
      P.sfx.hammer(); S.burstAt(x, y, 8, ['#FFD23F', '#FFFFFF']);
      if (--left === 0) { bar.add(); setTimeout(paint, 700); }
    }
    for (var i = 0; i < 3; i++) (function (g) { g.addEventListener('pointerdown', function (e) { e.preventDefault(); hit(g); }); })(document.getElementById('bolt' + i));
    P.makeDraggable(hb, function () {
      return { html: hb.innerHTML, size: 130, onMove: function (x, y) {
        for (var i = 0; i < 3; i++) { var g = document.getElementById('bolt' + i); if (g && S.near(x, y, +g.getAttribute('data-x'), +g.getAttribute('data-y'), 60)) hit(g); }
      } };
    });
    P.hint(hb, function () { var g = document.getElementById('bolt0'); return g && !g.getAttribute('data-hit') ? S.toClient(+g.getAttribute('data-x'), +g.getAttribute('data-y')) : null; }, 6000);
  }
  /* 4. Paint: tap a pot, then the green check */
  function paint() {
    P.clearHint();
    draw('');
    S.clearTray();
    var first = true;
    A.TOYS[kind].colors.forEach(function (c, i) {
      var b = P.el('button', 'swatch pop-in');
      b.style.background = c[0]; b.style.width = b.style.height = '84px';
      b.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="' + c[1] + '"/></svg>';
      P.onTap(b, function () {
        S.tray().querySelectorAll('.swatch').forEach(function (s) { s.classList.remove('sel'); });
        b.classList.add('sel');
        color = i; P.sfx.splat(); S.burstAt(600, 450, 16, [c[0], c[1], '#FFFFFF']);
        draw('bounce');
        if (first) { first = false; bar.add(); P.Music.setLevel(3); showCheck(); }
      });
      S.tray().appendChild(b);
    });
  }
  function showCheck() {
    var ok = P.el('button', 'big-btn pop-in', '<svg viewBox="0 0 60 60"><path d="M12 32 L25 45 L49 17" fill="none" stroke="#1E9E5A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    ok.setAttribute('aria-label', 'Done painting');
    P.onTap(ok, function () { P.sfx.tap(); wrap(); });
    S.tray().appendChild(ok);
  }
  /* 5. Wrap: drag a paper onto the toy */
  function wrap() {
    draw('', S.ring('target', 600, 470, 200));
    S.clearTray();
    var picks = P.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3);
    var first = null;
    picks.forEach(function (gi) {
      var b = S.toolBtn(A.icon('present-' + (gi + 1), function () { return A.present(gi); }), {
        small: true,
        onEnd: function (x, y) {
          if (!S.near(x, y, 600, 470, 280)) { P.sfx.boing(); return; }
          wrapped = gi; P.sfx.wrap(); bar.add(); P.clearHint();
          P.Store.set('gifts', P.Store.get('gifts', 0) + 1);
          draw('pop-in');
          cheerUp();
          setTimeout(function () { S.finale('workshop', pick); }, 500);
          return 'consume';
        }
      });
      first = first || b;
    });
    P.hint(first, function () { return S.toClient(600, 470); }, 5000);
  }

  S.start({
    bg: 'bg-workshop', art: art, stars: 6, top: '#DDB57C', bottom: '#A8743F',
    init: function (b, r) { bar = b; root = r; pick(); }
  });
})();
