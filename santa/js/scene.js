/* Scene frame shared by all five Santa games.
   Stage is a 1200 x 900 SVG. Rooms are 1536 x 1024 pictures scaled to cover it. */
(function () {
  'use strict';
  var P = window.Play, A = window.Art;
  var svg = null;

  function start(o) {
    var bar = P.topbar(o.stars || 0, o.extra);
    svg = document.getElementById('stage');
    var names = (o.art || []).slice();
    if (o.bg) names.push(o.bg);
    A.load(names, function () {
      if (svg.getAttribute('data-ready')) return;
      svg.setAttribute('data-ready', '1');
      var defs = A.DEFS;
      var bands = '<rect x="-3000" y="-3000" width="7200" height="3010" fill="' + (o.top || '#1C2C5E') + '"/>' +
        '<rect x="-3000" y="890" width="7200" height="3000" fill="' + (o.bottom || '#7A4A2A') + '"/>' +
        '<rect x="-3000" y="0" width="2930" height="900" fill="' + (o.side || o.bottom || '#7A4A2A') + '"/><rect x="1270" y="0" width="2930" height="900" fill="' + (o.side || o.bottom || '#7A4A2A') + '"/>';
      svg.innerHTML = defs + bands + '<g id="bg">' + (o.bg ? A.pic(o.bg, -75, 0, 1350, 900, function () { return A.room(o.bg); }) : '') + '</g><g id="scene"></g><g id="fx"></g>';
      P.Music.want();
      o.init(bar, document.getElementById('scene'));
    });
    return bar;
  }

  /* Client point to stage point */
  function pt(cx, cy) { return P.svgPoint(svg, cx, cy); }
  function near(cx, cy, x, y, r) { var p = pt(cx, cy); return Math.hypot(p.x - x, p.y - y) <= r; }
  function toClient(x, y) { return P.clientPoint(svg, x, y); }
  function burstAt(x, y, n, colors) { var c = toClient(x, y); P.burst(c.x, c.y, n || 12, colors); }

  function ring(id, x, y, r) {
    return '<g id="' + id + '"><circle class="pulse-ring" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFFFFF" fill-opacity=".25" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="18 14"/></g>';
  }
  function tray() { return document.getElementById('tray'); }
  function clearTray() { tray().innerHTML = ''; }

  /* A big draggable tool button in the tray */
  function toolBtn(iconSvg, opts) {
    var b = P.el('button', 'tool pop-in' + (opts.small ? ' small' : ''), iconSvg);
    P.makeDraggable(b, function () {
      if (b.classList.contains('used')) return null;
      return {
        html: iconSvg, size: opts.size || 140, lift: opts.lift === undefined ? 60 : opts.lift,
        onMove: opts.onMove, onEnd: opts.onEnd, onTap: opts.onTap, onStart: opts.onStart
      };
    });
    tray().appendChild(b);
    return b;
  }

  /* End of a scene: party, then a play-again button */
  function finale(scene, again) {
    P.markDone(scene);
    P.clearHint();
    P.Music.setLevel(3);
    P.Music.celebrate();
    P.sfx.yay();
    P.confetti(90);
    setTimeout(function () {
      clearTray();
      var b = P.el('button', 'big-btn', P.REPLAY.replace('<svg', '<svg'));
      b.setAttribute('aria-label', 'Play again');
      P.onTap(b, function () { P.sfx.tap(); again(); });
      tray().appendChild(b);
      var h = P.el('button', 'big-btn', P.HOME);
      h.setAttribute('aria-label', 'Menu');
      h.style.animationDelay = '.4s';
      P.onTap(h, function () { P.sfx.tap(); setTimeout(function () { location.href = 'index.html'; }, 150); });
      tray().appendChild(h);
    }, 1400);
  }

  window.Scene = {
    start: start, pt: pt, near: near, toClient: toClient, burstAt: burstAt, ring: ring,
    tray: tray, clearTray: clearTray, toolBtn: toolBtn, finale: finale,
    get svg() { return svg; }
  };
})();
