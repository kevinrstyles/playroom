/* Dress Santa: drag each piece of the outfit onto Santa, one at a time. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art, S = window.Scene;
  var ITEMS = ['item-pants', 'item-coat', 'item-belt', 'item-boots', 'item-gloves', 'item-hat'];
  var BOX = [290, 200, 620, 620];      // where Santa stands
  var stage = 0, bar, root;

  var art = ['santa-wave'];
  for (var i = 0; i <= 6; i++) art.push('santa-dress-' + i);

  function santaPic(cls) {
    var name = stage >= 7 ? 'santa-wave' : 'santa-dress-' + stage;
    return A.pic(name, BOX[0], BOX[1], BOX[2], BOX[3], function () { return stage >= 7 ? A.santa(6, 'wave') : A.santa(stage); }, cls);
  }
  function draw(cls) {
    root.innerHTML = '<g id="santa" class="tap-target">' + santaPic(cls) + '</g>' + (stage < 6 ? S.ring('target', 600, 520, 210) : '');
  }
  function nextTool() {
    S.clearTray();
    if (stage >= 6) return done();
    var name = ITEMS[stage];
    var btn = S.toolBtn(A.icon(name, function () { return A.item(name); }), {
      onEnd: function (x, y) {
        if (!S.near(x, y, 600, 500, 300)) { P.sfx.boing(); return; }
        stage++;
        P.sfx.snap(); P.sfx.sparkle();
        S.burstAt(600, 480, 14);
        bar.add();
        P.Music.setLevel(Math.min(3, Math.floor(stage / 2) + 1));
        draw('bounce');
        P.clearHint();
        setTimeout(nextTool, 450);
        return 'consume';
      }
    });
    P.hint(btn, function () { return S.toClient(600, 520); }, 5000);
  }
  function done() {
    stage = 7;
    P.sfx.jingle();
    draw('hop');
    S.finale('dress', reset);
    var s = document.getElementById('santa');
    s.addEventListener('pointerdown', function () {
      P.sfx.jingle(); P.Sound.tone(220, .25, 'triangle', .2); P.Sound.tone(196, .3, 'triangle', .2, .28);
      S.burstAt(600, 330, 10); s.firstChild && s.firstChild.classList.remove('hop');
      void s.getBBox(); s.innerHTML = santaPic('hop');
    });
  }
  function reset() { stage = 0; bar.set(0); P.Music.setLevel(0); draw('pop-in'); nextTool(); }

  S.start({
    bg: 'bg-dressing', art: art.concat(ITEMS), stars: 6, top: '#8E5E33', bottom: '#8E5E33',
    init: function (b, r) { bar = b; root = r; reset(); }
  });
})();
