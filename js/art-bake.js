/* Sprinkle Bakery art: every picture is drawn here in code, and each one is
   swapped for a PNG from art/bake/ when that file exists (see the ChatGPT art brief).
   All original art. */
(function () {
  'use strict';
  var P = window.Play;
  var DIR = 'art/bake/';
  function path(n) { return DIR + n + '.png'; }
  function has(n) { return P.Art.has(path(n)); }
  /* Picture in a square box centred on 0,0: the PNG when it exists, else the drawn version */
  function pic(n, box, drawn, extra) {
    if (!has(n)) return drawn;
    return '<image href="' + path(n) + '" x="' + (-box / 2) + '" y="' + (-box / 2) + '" width="' + box + '" height="' + box + '" preserveAspectRatio="xMidYMid meet"' + (extra || '') + '/>';
  }
  /* Button picture: an <img> of the PNG, else an <svg> of the drawn version (box 120) */
  function icon(n, drawn) {
    if (has(n)) return '<img src="' + path(n) + '" alt="" draggable="false">';
    return '<svg viewBox="-60 -60 120 120">' + drawn + '</svg>';
  }

  function hex(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mixc(a, b, k) {
    var x = hex(a), y = hex(b);
    return '#' + x.map(function (v, i) { var n = Math.round(v + (y[i] - v) * k); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  }
  function dark(c, k) { return mixc(c, '#3A1A2E', k === undefined ? 0.32 : k); }
  function light(c, k) { return mixc(c, '#FFFFFF', k === undefined ? 0.4 : k); }

  /* A white PNG is recoloured with a multiply filter, so one frosting picture serves every colour */
  var tintHost = null;
  function tint(color) {
    var id = 'tint-' + color.replace('#', '').toLowerCase();
    if (!document.getElementById(id)) {
      if (!tintHost) {
        tintHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        tintHost.setAttribute('width', '0'); tintHost.setAttribute('height', '0');
        tintHost.setAttribute('style', 'position:absolute;width:0;height:0');
        document.body.appendChild(tintHost);
      }
      var c = hex(color).map(function (v) { return (v / 255).toFixed(3); });
      tintHost.insertAdjacentHTML('beforeend', '<filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' +
        c[0] + ' 0 0 0 0 0 ' + c[1] + ' 0 0 0 0 0 ' + c[2] + ' 0 0 0 0 0 1 0"/></filter>');
    }
    return id;
  }

  /* ---------- Data ---------- */
  var FLAVORS = [
    { id: 'vanilla', batter: '#FFE6A3', cake: '#F7CF85', crumb: '#D99A45' },
    { id: 'chocolate', batter: '#9B6142', cake: '#8C5235', crumb: '#5A2F1B' },
    { id: 'strawberry', batter: '#FFBCD2', cake: '#F8A2BF', crumb: '#D9668C' },
    { id: 'blueberry', batter: '#CDBBFF', cake: '#B7A0F2', crumb: '#7D5FD0' }
  ];
  function flavor(id) { for (var i = 0; i < FLAVORS.length; i++) if (FLAVORS[i].id === id) return FLAVORS[i]; return FLAVORS[0]; }
  var FROSTINGS = ['#FF8FC8', '#FFFFFF', '#8A5236', '#C7A6FF', '#7FE0E8', '#FFE07A', '#9BE8B8'];
  var SPRINKLES = [
    { id: 'rainbow', k: 'rod', colors: ['#FF4FA3', '#FFD23F', '#38B6FF', '#2ED39A', '#9B6BFF', '#FF8A3D'] },
    { id: 'pastel', k: 'rod', colors: ['#FFFFFF', '#FFB3D9', '#D2B8FF', '#AEEBFF'] },
    { id: 'choc', k: 'rod', colors: ['#5A2F1B', '#7A4428', '#3E1E10'] },
    { id: 'stars', k: 'star', colors: ['#FFD23F', '#FFE98A', '#F6B71C'] },
    { id: 'pearls', k: 'dot', colors: ['#FFFFFF', '#F6E9FA', '#FFE0EF'] }
  ];
  var TOPPINGS = ['cherry', 'strawberry', 'heart', 'star', 'candle', 'flower'];
  var SHAPES = ['circle', 'heart', 'star', 'flower'];
  var TREATS = {
    cupcake: { ings: ['flour', 'sugar', 'egg', 'milk'] },
    cookie: { ings: ['flour', 'sugar', 'butter', 'egg'] },
    donut: { ings: ['flour', 'sugar', 'milk', 'butter'] },
    cake: { ings: ['flour', 'sugar', 'egg', 'milk', 'butter'] }
  };
  var KINDS = ['cupcake', 'cookie', 'donut', 'cake'];

  /* Where sprinkles and toppings can sit on each treat (treat box is 340 wide, centred on 0,0) */
  function region(look) {
    if (look.kind === 'cupcake') return look.frosting ? { cx: 0, cy: -62, rx: 108, ry: 62 } : { cx: 0, cy: -40, rx: 100, ry: 40 };
    if (look.kind === 'cookie') return { cx: 0, cy: 0, rx: 112, ry: 112 };
    if (look.kind === 'donut') return { cx: 0, cy: 0, rx: 124, ry: 124, inner: 70 };
    return { cx: 0, cy: -40, rx: 132, ry: 40 };
  }

  /* ---------- Shared shapes ---------- */
  var HEART = 'M0 140 C-70 90 -158 34 -150 -46 C-142 -122 -46 -138 0 -72 C46 -138 142 -122 150 -46 C158 34 70 90 0 140 Z';
  function polar(fn, n) {
    var d = '';
    for (var i = 0; i <= n; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / n, r = fn(a + Math.PI / 2, i);
      d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  var STAR = polar(function (a, i) { return i % 2 ? 80 : 162; }, 10);
  var FLOWER = polar(function (a) { return 122 + 30 * Math.cos(6 * a); }, 96);
  var CIRCLE = 'M-150 0 A150 150 0 1 0 150 0 A150 150 0 1 0 -150 0 Z';
  function shapePath(s) { return s === 'heart' ? HEART : s === 'star' ? STAR : s === 'flower' ? FLOWER : CIRCLE; }
  var DONUT_RING = 'M-150 0 A150 150 0 1 0 150 0 A150 150 0 1 0 -150 0 Z M-50 0 A50 50 0 1 1 50 0 A50 50 0 1 1 -50 0 Z';
  var GLAZE = polar(function (a) { return 130 + 9 * Math.sin(9 * a) + 5 * Math.sin(4 * a); }, 108) + ' M-64 0 A64 64 0 1 1 64 0 A64 64 0 1 1 -64 0 Z';
  var CAKE_DRIP = (function () {
    var d = 'M-166 -40 A166 56 0 0 1 166 -40 ', n = 12, lens = [26, 52, 34, 60, 30, 46, 64, 32, 50, 28, 56, 36];
    for (var i = 0; i < n; i++) {
      var t0 = i * Math.PI / n, t1 = (i + 1) * Math.PI / n;
      var x1 = 166 * Math.cos(t1), y1 = -40 + 56 * Math.sin(t1);
      var x0 = 166 * Math.cos(t0), y0 = -40 + 56 * Math.sin(t0), L = lens[i];
      d += 'C' + x0.toFixed(1) + ' ' + (y0 + L).toFixed(1) + ' ' + x1.toFixed(1) + ' ' + (y1 + L).toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' ';
    }
    return d + 'Z';
  })();

  function defs() {
    var s = '<defs>' +
      '<pattern id="bk-liner" width="26" height="40" patternUnits="userSpaceOnUse"><rect width="26" height="40" fill="#FF8FC8"/><rect x="13" width="13" height="40" fill="#FFC6E2"/></pattern>' +
      '<pattern id="bk-dots" width="70" height="70" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="6" fill="#FFFFFF" opacity=".55"/><circle cx="53" cy="53" r="6" fill="#FFFFFF" opacity=".55"/></pattern>' +
      '<pattern id="bk-awning" width="120" height="10" patternUnits="userSpaceOnUse"><rect width="120" height="10" fill="#FF6FB5"/><rect x="60" width="60" height="10" fill="#FFFFFF"/></pattern>' +
      '<pattern id="bk-stripes" width="80" height="10" patternUnits="userSpaceOnUse"><rect width="80" height="10" fill="#D8F8F0"/><rect x="40" width="40" height="10" fill="#E9FCF7"/></pattern>' +
      '<linearGradient id="bk-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9F3"/><stop offset="1" stop-color="#FFD3E7"/></linearGradient>' +
      '<linearGradient id="bk-counter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F6E6F1"/></linearGradient>' +
      '<linearGradient id="bk-cabinet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9F0E6"/><stop offset="1" stop-color="#8EDFD2"/></linearGradient>' +
      '<linearGradient id="bk-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F6FA"/><stop offset=".55" stop-color="#D3DAE4"/><stop offset="1" stop-color="#B4BECC"/></linearGradient>' +
      '<linearGradient id="bk-oven" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9F7EE"/><stop offset=".6" stop-color="#8FE6D6"/><stop offset="1" stop-color="#5FCFBE"/></linearGradient>' +
      '<linearGradient id="bk-window" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A3A6A"/><stop offset="1" stop-color="#2A2040"/></linearGradient>' +
      '<radialGradient id="bk-ovenglow" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".5" stop-color="#FFB84D"/><stop offset="1" stop-color="#FF7A3D"/></radialGradient>' +
      '<radialGradient id="bk-cherry" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8FA6"/><stop offset=".5" stop-color="#F0244F"/><stop offset="1" stop-color="#A80F33"/></radialGradient>' +
      '<linearGradient id="bk-bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9BE7F7"/><stop offset="1" stop-color="#4FC2E2"/></linearGradient>' +
      '<linearGradient id="bk-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF7A3D"/><stop offset=".6" stop-color="#FFD23F"/><stop offset="1" stop-color="#FFF6C8"/></linearGradient>';
    SHAPES.forEach(function (sh) {
      s += '<clipPath id="ck-' + sh + '"><path d="' + shapePath(sh) + '"/></clipPath>';
      s += '<clipPath id="ck-' + sh + '-in"><path transform="scale(.86)" d="' + shapePath(sh) + '"/></clipPath>';
    });
    s += '<clipPath id="ck-ring"><path fill-rule="evenodd" clip-rule="evenodd" d="' + DONUT_RING + '"/></clipPath>';
    s += '<clipPath id="ck-glaze"><path fill-rule="evenodd" clip-rule="evenodd" d="' + GLAZE + '"/></clipPath>';
    s += '<clipPath id="ck-bowl"><ellipse cx="0" cy="-18" rx="47" ry="12.5"/></clipPath>';
    return s + '</defs>';
  }

  /* ---------- Ingredients, flavours, tools (drawn in a 120 box) ---------- */
  var ING = {
    flour: '<ellipse cx="0" cy="50" rx="40" ry="6" fill="#2A1030" opacity=".12"/>' +
      '<path d="M-38 -26 Q-46 12 -40 46 Q0 56 40 46 Q46 12 38 -26 Z" fill="#FFF7E8" stroke="#D9B98C" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M-38 -26 Q-46 12 -40 46 Q0 56 40 46 Q46 12 38 -26 Z" fill="url(#sheen-d)"/>' +
      '<path d="M-36 -26 L-30 -46 L-18 -34 L-6 -48 L6 -34 L18 -48 L30 -36 L36 -26 Z" fill="#FFFFFF" stroke="#D9B98C" stroke-width="5" stroke-linejoin="round"/>' +
      '<rect x="-40" y="-32" width="80" height="11" rx="5.5" fill="#FF6FB5"/>' +
      '<circle cx="0" cy="12" r="20" fill="#FFE1EF"/><path d="M0 28 V-2" stroke="#E0A33A" stroke-width="4" stroke-linecap="round"/>' +
      '<g fill="#F2B84B"><ellipse cx="-6" cy="4" rx="4" ry="7" transform="rotate(-30 -6 4)"/><ellipse cx="6" cy="4" rx="4" ry="7" transform="rotate(30 6 4)"/><ellipse cx="-6" cy="14" rx="4" ry="7" transform="rotate(-30 -6 14)"/><ellipse cx="6" cy="14" rx="4" ry="7" transform="rotate(30 6 14)"/><ellipse cx="0" cy="-4" rx="4" ry="7"/></g>',
    sugar: '<ellipse cx="0" cy="50" rx="36" ry="6" fill="#2A1030" opacity=".12"/>' +
      '<rect x="-34" y="-24" width="68" height="74" rx="16" fill="url(#glass)" stroke="#9FCBE6" stroke-width="5"/>' +
      '<path d="M-30 4 Q0 -4 30 4 L30 34 Q30 46 18 46 L-18 46 Q-30 46 -30 34 Z" fill="#FFFFFF"/>' +
      '<g fill="#E3F2FB"><rect x="-20" y="12" width="12" height="12" rx="2"/><rect x="0" y="20" width="12" height="12" rx="2"/><rect x="-12" y="30" width="12" height="12" rx="2"/><rect x="12" y="6" width="10" height="10" rx="2"/></g>' +
      '<rect x="-38" y="-40" width="76" height="20" rx="8" fill="#FF6FB5" stroke="#D9479A" stroke-width="4"/>' +
      '<rect x="-34" y="-24" width="68" height="74" rx="16" fill="url(#sheen-d)"/>' +
      '<path d="M-22 -14 V30" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M24 -50 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#FFD23F"/>',
    egg: '<ellipse cx="0" cy="50" rx="34" ry="6" fill="#2A1030" opacity=".12"/>' +
      '<path d="M-14 -46 C-38 -46 -46 0 -40 24 C-34 48 -2 52 8 44 C22 34 18 -46 -14 -46 Z" fill="#FFF6EA" stroke="#E2C9A6" stroke-width="5"/>' +
      '<path d="M22 -30 C2 -30 -4 4 0 22 C6 44 36 46 44 30 C52 12 44 -30 22 -30 Z" fill="#FFFDF8" stroke="#E2C9A6" stroke-width="5"/>' +
      '<path d="M22 -30 C2 -30 -4 4 0 22 C6 44 36 46 44 30 C52 12 44 -30 22 -30 Z" fill="url(#shade-r)"/>' +
      '<ellipse cx="14" cy="-14" rx="5" ry="9" fill="#FFFFFF" transform="rotate(-20 14 -14)"/>',
    milk: '<ellipse cx="0" cy="52" rx="34" ry="6" fill="#2A1030" opacity=".12"/>' +
      '<path d="M-30 -18 L0 -36 L30 -18 L30 50 L-30 50 Z" fill="#FFFFFF" stroke="#7FC8E8" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M-30 -18 L0 -36 L30 -18 L30 50 L-30 50 Z" fill="url(#sheen-d)"/>' +
      '<path d="M-26 -56 L26 -56 L30 -18 L-30 -18 Z" fill="#AEEBFF" stroke="#7FC8E8" stroke-width="5" stroke-linejoin="round"/>' +
      '<rect x="-30" y="2" width="60" height="30" fill="#7FD8F7"/>' +
      '<path d="M0 6 C-9 16 -9 24 0 26 C9 24 9 16 0 6 Z" fill="#FFFFFF"/>' +
      '<rect x="12" y="-66" width="12" height="12" rx="3" fill="#FF6FB5"/>',
    butter: '<ellipse cx="0" cy="44" rx="48" ry="8" fill="#2A1030" opacity=".12"/>' +
      '<ellipse cx="0" cy="30" rx="52" ry="16" fill="#FFFFFF" stroke="#C9B4E6" stroke-width="5"/>' +
      '<path d="M-36 -8 L10 -22 L40 -6 L40 22 L-6 36 L-36 22 Z" fill="#FFE27A" stroke="#E6B526" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M-36 -8 L10 -22 L40 -6 L-6 8 Z" fill="#FFF1A8" stroke="#E6B526" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M-6 8 L-6 36" stroke="#E6B526" stroke-width="5"/>' +
      '<path d="M-20 -4 L8 -12" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
  };
  var FLAV_ART = {
    vanilla: '<circle r="50" fill="#FFF3C9" stroke="#F2D27A" stroke-width="5"/>' +
      '<g transform="rotate(-30)"><rect x="-6" y="-44" width="10" height="88" rx="5" fill="#6B3A1E"/></g>' +
      '<g transform="translate(14 -6)">' + [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-16" rx="9" ry="16" fill="#FFFBEA" stroke="#EFD98A" stroke-width="3" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="7" fill="#FFD23F"/></g>',
    chocolate: '<circle r="50" fill="#F5E3D6" stroke="#C99A7A" stroke-width="5"/>' +
      '<g transform="rotate(-12)"><rect x="-36" y="-26" width="72" height="52" rx="8" fill="#7A4428" stroke="#4A2616" stroke-width="5"/>' +
      '<path d="M-12 -26 V26 M12 -26 V26 M-36 0 H36" stroke="#5A2F1B" stroke-width="4"/><rect x="-30" y="-20" width="14" height="12" rx="3" fill="#9B6142"/></g>',
    strawberry: '<circle r="50" fill="#FFE3EC" stroke="#FF9FBE" stroke-width="5"/>' +
      '<path d="M0 38 C-30 20 -38 -6 -26 -20 C-14 -32 14 -32 26 -20 C38 -6 30 20 0 38 Z" fill="url(#bk-cherry)"/>' +
      '<g fill="#FFE27A"><circle cx="-12" cy="-6" r="2.5"/><circle cx="10" cy="-8" r="2.5"/><circle cx="0" cy="6" r="2.5"/><circle cx="-14" cy="12" r="2.5"/><circle cx="14" cy="10" r="2.5"/><circle cx="0" cy="22" r="2.5"/></g>' +
      '<path d="M0 -24 L-16 -34 L-6 -26 L-10 -40 L0 -28 L10 -40 L6 -26 L16 -34 Z" fill="#3FC46B" stroke="#24994D" stroke-width="3" stroke-linejoin="round"/>',
    blueberry: '<circle r="50" fill="#EAE4FF" stroke="#B6A2F0" stroke-width="5"/>' +
      [[-14, 8], [14, 8], [0, -14], [0, 24]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="17" fill="#5B5FD6" stroke="#3E3FA8" stroke-width="3"/><circle cx="' + (p[0] - 5) + '" cy="' + (p[1] - 6) + '" r="5" fill="#FFFFFF" opacity=".5"/><path d="M' + (p[0] - 4) + ' ' + (p[1] - 1) + ' l4 3 4 -3" stroke="#2E2F80" stroke-width="2.5" fill="none"/>'; }).join('') +
      '<path d="M8 -30 q10 -10 22 -6 q-6 12 -22 6 Z" fill="#3FC46B"/>'
  };
  var TOOL_ART = {
    whisk: '<g transform="rotate(30)"><rect x="-7" y="10" width="14" height="50" rx="7" fill="#FF6FB5" stroke="#D9479A" stroke-width="4"/>' +
      '<path d="M-4 12 C-30 -10 -24 -52 0 -56 C24 -52 30 -10 4 12" fill="none" stroke="#B4BECC" stroke-width="5"/>' +
      '<path d="M-2 12 C-16 -10 -12 -50 0 -54 C12 -50 16 -10 2 12" fill="none" stroke="#D3DAE4" stroke-width="5"/>' +
      '<path d="M0 12 V-54" stroke="#C3CCD8" stroke-width="5"/></g>',
    shaker: '<ellipse cx="0" cy="52" rx="30" ry="6" fill="#2A1030" opacity=".12"/>' +
      '<rect x="-28" y="-20" width="56" height="70" rx="14" fill="url(#glass)" stroke="#9FCBE6" stroke-width="5"/>' +
      '<g>' + [[-14, 30, '#FF4FA3'], [0, 38, '#FFD23F'], [14, 28, '#38B6FF'], [-8, 16, '#2ED39A'], [10, 12, '#9B6BFF'], [-16, 40, '#FF8A3D'], [6, 24, '#FF4FA3']].map(function (p, i) { return '<rect x="-6" y="-2.5" width="12" height="5" rx="2.5" fill="' + p[2] + '" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (i * 47) + ')"/>'; }).join('') + '</g>' +
      '<rect x="-28" y="-20" width="56" height="70" rx="14" fill="url(#sheen-d)"/>' +
      '<path d="M-24 -20 L-24 -36 Q0 -50 24 -36 L24 -20 Z" fill="#FF6FB5" stroke="#D9479A" stroke-width="4" stroke-linejoin="round"/>' +
      '<g fill="#D9479A"><circle cx="-10" cy="-34" r="3"/><circle cx="0" cy="-38" r="3"/><circle cx="10" cy="-34" r="3"/></g>',
    piping: '<g transform="rotate(-35)"><path d="M-34 -50 L34 -50 L8 40 Q0 50 -8 40 Z" fill="#FFFFFF" stroke="#C9B4E6" stroke-width="5" stroke-linejoin="round" opacity=".95"/>' +
      '<path d="M-26 -30 L26 -30 L10 30 Q0 40 -10 30 Z" fill="#FF8FC8"/>' +
      '<path d="M-36 -58 Q0 -72 36 -58 L34 -46 Q0 -58 -34 -46 Z" fill="#FF6FB5"/>' +
      '<path d="M-8 40 L8 40 L5 56 L-5 56 Z" fill="url(#chrome)" stroke="#8E99A8" stroke-width="3"/></g>',
    sponge: '<rect x="-44" y="-30" width="88" height="60" rx="26" fill="#FFC6DA" stroke="#F38BB4" stroke-width="5"/><circle cx="-18" cy="-6" r="6" fill="#F38BB4"/><circle cx="10" cy="8" r="7" fill="#F38BB4"/><circle cx="24" cy="-12" r="5" fill="#F38BB4"/>',
    camera: '<rect x="-50" y="-26" width="100" height="70" rx="18" fill="#3FD8C2" stroke="#0FA894" stroke-width="5"/><rect x="-22" y="-40" width="44" height="20" rx="8" fill="#3FD8C2" stroke="#0FA894" stroke-width="5"/><circle cx="0" cy="10" r="24" fill="#FFFFFF" stroke="#0FA894" stroke-width="5"/><circle cx="0" cy="10" r="12" fill="#26385C"/><circle cx="32" cy="-10" r="6" fill="#FFD23F"/>',
    check: '<circle r="52" fill="#9BE38E" stroke="#5BBF6A" stroke-width="6"/><path d="M-20 2 L-6 16 L22 -16" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  /* ---------- Bowl with what is in it (120 box). The opening is the oval at 0,-18 ---------- */
  function bowlShell() {
    return '<ellipse cx="0" cy="48" rx="40" ry="7" fill="#2A1030" opacity=".14"/>' +
      '<ellipse cx="0" cy="-18" rx="54" ry="16" fill="#E9FAFF" stroke="#4FB4D6" stroke-width="4"/>' +
      '<ellipse cx="0" cy="-18" rx="47" ry="12.5" fill="#BFE9F6"/>' +
      '<ellipse cx="0" cy="-14" rx="40" ry="8" fill="#A6DDEF"/>';
  }
  function bowlFront() {
    return '<path d="M-54 -18 A54 16 0 0 0 54 -18 Q52 38 0 44 Q-52 38 -54 -18 Z" fill="url(#bk-bowl)" stroke="#2F9BC0" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M-50 2 A60 18 0 0 0 50 2 L48 12 A58 18 0 0 1 -48 12 Z" fill="#FF8FC8"/>' +
      '<g fill="#FFFFFF" opacity=".9"><circle cx="-26" cy="14" r="3"/><circle cx="0" cy="17" r="3"/><circle cx="26" cy="14" r="3"/></g>' +
      '<path d="M-54 -18 A54 16 0 0 0 54 -18 Q52 38 0 44 Q-52 38 -54 -18 Z" fill="url(#sheen-v)"/>' +
      '<path d="M-40 -4 Q-40 24 -22 34" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<rect x="-16" y="40" width="32" height="8" rx="4" fill="#4FB4D6"/>';
  }
  /* c = { added: {flour:true...}, flavor: id or null, mix: 0..1 } */
  function bowlContents(c) {
    var s = '<g clip-path="url(#ck-bowl)">', m = c.mix || 0;
    var f = c.flavor ? flavor(c.flavor) : null;
    var lumps = 1 - Math.min(1, m * 1.4);
    if (c.added.milk) s += '<ellipse cx="0" cy="-15" rx="46" ry="11" fill="#FFFFFF" opacity="' + (0.95 * lumps + 0.05).toFixed(2) + '"/>';
    if (lumps > 0) {
      s += '<g opacity="' + lumps.toFixed(2) + '">';
      if (c.added.flour) s += '<path d="M-40 -10 Q-30 -30 -14 -30 Q0 -28 4 -10 Z" fill="#FFFDF6" stroke="#EADCC4" stroke-width="2"/>';
      if (c.added.sugar) s += '<path d="M6 -10 Q14 -26 28 -24 Q40 -20 42 -10 Z" fill="#FFFFFF" stroke="#D6E9F5" stroke-width="2"/><g fill="#CFE8F7"><circle cx="18" cy="-16" r="1.6"/><circle cx="28" cy="-18" r="1.6"/><circle cx="34" cy="-13" r="1.6"/></g>';
      if (c.added.egg) s += '<ellipse cx="-4" cy="-14" rx="12" ry="5" fill="#FFFFFF" opacity=".9"/><ellipse cx="-4" cy="-15" rx="6" ry="3.4" fill="#FFC21A"/><ellipse cx="-6" cy="-16" rx="2" ry="1" fill="#FFFFFF"/>';
      if (c.added.butter) s += '<path d="M18 -20 L30 -24 L36 -20 L36 -14 L24 -10 L18 -14 Z" fill="#FFE27A" stroke="#E6B526" stroke-width="1.6"/>';
      if (f) s += '<ellipse cx="-22" cy="-20" rx="12" ry="4" fill="' + f.batter + '"/>';
      s += '</g>';
    }
    if (f && m > 0) {
      s += '<ellipse cx="0" cy="-18" rx="48" ry="13" fill="' + f.batter + '" opacity="' + Math.min(1, m * 1.25).toFixed(2) + '"/>';
      s += '<g opacity="' + Math.min(1, m * 1.25).toFixed(2) + '" transform="translate(0 -18) scale(1 .27) rotate(' + Math.round(m * 900) + ')">' +
        '<path d="M0 0 C10 -10 24 0 20 16 C14 34 -14 36 -28 20 C-44 0 -34 -30 -6 -38 C20 -44 44 -26 44 0" fill="none" stroke="' + light(f.batter, 0.55) + '" stroke-width="5" stroke-linecap="round"/></g>';
      s += '<ellipse cx="-18" cy="-24" rx="14" ry="3" fill="#FFFFFF" opacity=".35"/>';
    }
    return s + '</g>';
  }
  function bowl(c) {
    var shell = has('tool-bowl') ? pic('tool-bowl', 120, '') : bowlShell();
    return shell + bowlContents(c || { added: {} }) + (has('tool-bowl') ? '' : bowlFront());
  }
  function bowlIcon(c) {
    return '<svg viewBox="-60 -60 120 120">' + bowl(c) + '</svg>';
  }

  /* ---------- Pans (120 box). Spots are where each treat goes ---------- */
  var SPOTS = {
    cupcake: [[-36, -9], [0, -9], [36, -9], [-36, 17], [0, 17], [36, 17]],
    cookie: [[-36, -9], [0, -9], [36, -9], [-36, 17], [0, 17], [36, 17]],
    donut: [[-36, -9], [0, -9], [36, -9], [-36, 17], [0, 17], [36, 17]],
    cake: [[-24, 4], [0, 4], [24, 4]]
  };
  function panShell(kind) {
    var s = '<ellipse cx="0" cy="40" rx="56" ry="7" fill="#2A1030" opacity=".12"/>';
    if (kind === 'cake') {
      s += '<path d="M-50 2 L-50 20 A50 22 0 0 0 50 20 L50 2 Z" fill="url(#bk-steel)" stroke="#8E99A8" stroke-width="3"/>' +
        '<ellipse cx="0" cy="2" rx="50" ry="22" fill="#E6EBF2" stroke="#8E99A8" stroke-width="3"/>' +
        '<ellipse cx="0" cy="4" rx="44" ry="18" fill="#C8D0DC"/>';
      return s;
    }
    s += '<path d="M-58 -26 L58 -26 L56 34 L-56 34 Z" fill="url(#bk-steel)" stroke="#8E99A8" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-58 -26 L58 -26 L56 -20 L-56 -20 Z" fill="#FFFFFF" opacity=".6"/>';
    if (kind === 'cookie') {
      s += '<rect x="-52" y="-20" width="104" height="48" rx="4" fill="#FFE3EE"/>' +
        '<path d="M-52 -20 h104 v48 h-104 Z" fill="none" stroke="#FFC2DA" stroke-width="2" stroke-dasharray="4 4"/>';
      return s;
    }
    SPOTS[kind].forEach(function (p) {
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="15" ry="9.5" fill="#97A3B4" stroke="#7A8698" stroke-width="2"/>';
      if (kind === 'cupcake') s += '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 1) + '" rx="12.5" ry="7.5" fill="url(#bk-liner)"/>';
      else s += '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 1) + '" rx="5" ry="3.2" fill="#DCE2EA"/>';
    });
    return s;
  }
  function pan(kind) { return pic('pan-' + kind, 120, panShell(kind)); }
  /* What sits in each spot. stage: 'raw' or 'baked'. shapes: cookie shapes per spot */
  function panFill(kind, fl, fills, stage, shapes) {
    var f = flavor(fl), s = '';
    if (kind === 'cake') {
      var n = fills.filter(Boolean).length;
      if (!n) return '';
      if (stage === 'baked') {
        return has('treat-cake-' + fl) ? '<g transform="translate(0 -6) scale(.27)">' + pic('treat-cake-' + fl, 340, '') + '</g>' :
          '<ellipse cx="0" cy="2" rx="44" ry="17" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="2.5"/><ellipse cx="0" cy="-1" rx="38" ry="13" fill="' + light(f.cake, 0.25) + '"/><ellipse cx="-12" cy="-4" rx="12" ry="4" fill="#FFFFFF" opacity=".35"/>';
      }
      var k = 0.45 + 0.55 * n / 3;
      return '<ellipse cx="0" cy="5" rx="' + (44 * k).toFixed(1) + '" ry="' + (17 * k).toFixed(1) + '" fill="' + f.batter + '"/><ellipse cx="-8" cy="2" rx="' + (14 * k).toFixed(1) + '" ry="4" fill="#FFFFFF" opacity=".4"/>';
    }
    SPOTS[kind].forEach(function (p, i) {
      if (!fills[i]) return;
      var x = p[0], y = p[1];
      if (stage === 'baked') {
        if (has('treat-' + kind + '-' + fl)) {
          var shape = kind === 'cookie' ? (shapes && shapes[i]) || 'circle' : null;
          var img = pic('treat-' + kind + '-' + fl, 340, '');
          if (shape) img = '<g clip-path="url(#ck-' + shape + ')">' + img + '</g>';
          s += '<g transform="translate(' + x + ' ' + (kind === 'cupcake' ? y - 8 : y) + ') scale(' + (kind === 'cupcake' ? '.1' : '.09 .06') + ')">' + img + '</g>';
          return;
        }
        if (kind === 'cupcake') s += '<path d="M' + (x - 13) + ' ' + (y + 1) + ' C' + (x - 14) + ' ' + (y - 14) + ' ' + (x + 14) + ' ' + (y - 14) + ' ' + (x + 13) + ' ' + (y + 1) + ' Z" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="2"/><ellipse cx="' + (x - 4) + '" cy="' + (y - 7) + '" rx="4" ry="2" fill="#FFFFFF" opacity=".4"/>';
        else if (kind === 'donut') s += '<g transform="translate(' + x + ' ' + y + ') scale(.09 .06)"><path fill-rule="evenodd" d="' + DONUT_RING + '" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="22"/></g>';
        else s += '<g transform="translate(' + x + ' ' + y + ') scale(.09 .06)"><path d="' + shapePath((shapes && shapes[i]) || 'circle') + '" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="22" stroke-linejoin="round"/></g>';
      } else {
        if (kind === 'cupcake') s += '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="6" fill="' + f.batter + '"/><ellipse cx="' + (x - 3) + '" cy="' + (y - 2) + '" rx="4" ry="1.6" fill="#FFFFFF" opacity=".5"/>';
        else if (kind === 'donut') s += '<g transform="translate(' + x + ' ' + y + ') scale(.085 .055)"><path fill-rule="evenodd" d="' + DONUT_RING + '" fill="' + f.batter + '"/></g>';
        else s += '<g transform="translate(' + x + ' ' + y + ') scale(.075 .05)"><path d="' + shapePath((shapes && shapes[i]) || 'circle') + '" fill="' + f.batter + '" stroke="' + dark(f.batter, 0.15) + '" stroke-width="16" stroke-linejoin="round"/></g>';
      }
    });
    return s;
  }
  function panIcon(kind, fl, fills, stage, shapes) {
    return '<svg viewBox="-60 -60 120 120">' + pan(kind) + panFill(kind, fl, fills, stage, shapes) + '</svg>';
  }

  /* ---------- Oven (120 box) ---------- */
  function ovenDrawn(on) {
    var s = '<ellipse cx="0" cy="56" rx="50" ry="6" fill="#2A1030" opacity=".14"/>' +
      '<rect x="-50" y="-54" width="100" height="108" rx="14" fill="url(#bk-oven)" stroke="#2FA89A" stroke-width="4"/>' +
      '<rect x="-44" y="-48" width="88" height="20" rx="8" fill="#FFFFFF" opacity=".75"/>' +
      '<g fill="#FF6FB5" stroke="#D9479A" stroke-width="2"><circle cx="-32" cy="-38" r="6"/><circle cx="-16" cy="-38" r="6"/><circle cx="32" cy="-38" r="6"/></g>' +
      '<rect x="0" y="-44" width="22" height="12" rx="3" fill="#2A2040"/><g fill="' + (on ? '#FFD23F' : '#7FE0D6') + '"><circle cx="6" cy="-38" r="1.6"/><circle cx="11" cy="-38" r="1.6"/><circle cx="16" cy="-38" r="1.6"/></g>' +
      '<rect x="-44" y="-22" width="88" height="68" rx="10" fill="#A8EEE3" stroke="#2FA89A" stroke-width="3"/>' +
      '<rect x="-34" y="-18" width="68" height="7" rx="3.5" fill="url(#chrome)" stroke="#8E99A8" stroke-width="1.5"/>' +
      '<rect x="-36" y="-4" width="72" height="42" rx="8" fill="' + (on ? 'url(#bk-ovenglow)' : 'url(#bk-window)') + '" stroke="#2FA89A" stroke-width="3"/>';
    if (on) s += '<g opacity=".8"><path d="M-24 22 q4 -8 0 -14 M-8 20 q4 -8 0 -14 M8 22 q4 -8 0 -14 M24 20 q4 -8 0 -14" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>';
    else s += '<path d="M-28 2 L-12 2 L-26 18 Z" fill="#FFFFFF" opacity=".18"/>';
    s += '<rect x="-36" y="-4" width="72" height="42" rx="8" fill="url(#sheen-d)"/>' +
      '<rect x="-46" y="50" width="12" height="8" rx="3" fill="#2FA89A"/><rect x="34" y="50" width="12" height="8" rx="3" fill="#2FA89A"/>';
    return s;
  }
  function oven(on) { return on && has('oven-on') ? pic('oven-on', 120, '') : !on && has('oven') ? pic('oven', 120, '') : ovenDrawn(on); }

  /* ---------- Treats (340 box) ---------- */
  function crumbs(f, pts) {
    return '<g fill="' + f.crumb + '" opacity=".5">' + pts.map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (p[2] || 5) + '" ry="3"/>'; }).join('') + '</g>';
  }
  function baseDrawn(kind, f, shape) {
    if (kind === 'cupcake') {
      var dome = 'M-126 24 C-136 -48 -74 -94 0 -94 C74 -94 136 -48 126 24 Z';
      return '<ellipse cx="0" cy="152" rx="104" ry="14" fill="#2A1030" opacity=".14"/>' +
        '<path d="' + dome + '" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="6"/><path d="' + dome + '" fill="url(#shade-r)"/>' +
        crumbs(f, [[-60, -40], [-20, -60], [30, -50], [70, -20], [-80, 0], [10, -20]]) +
        '<path d="M-124 16 L124 16 L96 146 Q0 158 -96 146 Z" fill="url(#bk-liner)" stroke="#E0569B" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M-124 16 L124 16 L96 146 Q0 158 -96 146 Z" fill="url(#sheen-v)"/>' +
        '<path d="M-128 16 ' + [-104, -80, -56, -32, -8, 16, 40, 64, 88, 112, 128].map(function (x, i) { return 'Q' + (x - 12) + ' ' + (i % 2 ? 30 : 30) + ' ' + x + ' 16'; }).join(' ') + '" fill="#FFC6E2" stroke="#E0569B" stroke-width="5" stroke-linejoin="round"/>';
    }
    if (kind === 'cookie') {
      var d = shapePath(shape || 'circle');
      return '<g transform="translate(6 10)"><path d="' + d + '" fill="#2A1030" opacity=".14"/></g>' +
        '<path d="' + d + '" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="10" stroke-linejoin="round"/>' +
        '<path transform="scale(.9)" d="' + d + '" fill="none" stroke="' + light(f.cake, 0.35) + '" stroke-width="8" stroke-linejoin="round" opacity=".7"/>' +
        '<g clip-path="url(#ck-' + (shape || 'circle') + ')"><path d="' + d + '" fill="url(#shade-r)"/>' +
        crumbs(f, [[-70, -50, 7], [40, -80, 6], [80, 20, 7], [-30, 60, 6], [10, 0, 5], [-90, 30, 6], [50, 80, 6], [-40, -100, 5]]) + '</g>';
    }
    if (kind === 'donut') {
      return '<g transform="translate(6 10)"><path fill-rule="evenodd" d="' + DONUT_RING + '" fill="#2A1030" opacity=".14"/></g>' +
        '<path fill-rule="evenodd" d="' + DONUT_RING + '" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="8"/>' +
        '<path fill-rule="evenodd" d="' + DONUT_RING + '" fill="url(#shade-r)"/>' +
        '<circle r="100" fill="none" stroke="' + light(f.cake, 0.45) + '" stroke-width="40" opacity=".35"/>';
    }
    var top = light(f.cake, 0.22);
    return '<ellipse cx="0" cy="112" rx="168" ry="28" fill="#2A1030" opacity=".12"/>' +
      '<path d="M-160 -40 L-160 100 A160 52 0 0 0 160 100 L160 -40 Z" fill="' + f.cake + '" stroke="' + f.crumb + '" stroke-width="6"/>' +
      '<path d="M-160 30 A160 52 0 0 0 160 30 L160 48 A160 52 0 0 1 -160 48 Z" fill="#FFF6EA" stroke="' + light(f.crumb, 0.3) + '" stroke-width="3"/>' +
      '<path d="M-160 -40 L-160 100 A160 52 0 0 0 160 100 L160 -40 Z" fill="url(#sheen-v)" opacity=".8"/>' +
      '<ellipse cx="0" cy="-40" rx="160" ry="52" fill="' + top + '" stroke="' + f.crumb + '" stroke-width="6"/>' +
      crumbs(f, [[-60, -40], [40, -54], [80, -30], [-100, -30], [0, -26]]);
  }
  function frostingDrawn(kind, c, shape) {
    var st = dark(c, c === '#FFFFFF' ? 0.18 : 0.28);
    if (kind === 'cupcake') {
      function tier(y, w, h) { return 'M' + (-w) + ' ' + y + ' Q' + (-w - 16) + ' ' + (y - h * 0.6) + ' ' + (-w * 0.66) + ' ' + (y - h) + ' Q0 ' + (y - h - 20) + ' ' + (w * 0.66) + ' ' + (y - h) + ' Q' + (w + 16) + ' ' + (y - h * 0.6) + ' ' + w + ' ' + y + ' Q0 ' + (y + 26) + ' ' + (-w) + ' ' + y + ' Z'; }
      var t = [tier(26, 136, 64), tier(-24, 106, 58), tier(-70, 72, 48)];
      var s = '';
      t.forEach(function (d) { s += '<path d="' + d + '" fill="' + c + '" stroke="' + st + '" stroke-width="6" stroke-linejoin="round"/><path d="' + d + '" fill="url(#sheen-d)"/>'; });
      s += '<path d="M-34 -112 Q-30 -150 0 -164 Q8 -140 34 -112 Q0 -100 -34 -112 Z" fill="' + c + '" stroke="' + st + '" stroke-width="6" stroke-linejoin="round"/>';
      s += '<path d="M-90 4 Q-60 -12 -30 -8 M-64 -42 Q-40 -56 -16 -54" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" fill="none" opacity=".55"/>';
      return s;
    }
    if (kind === 'cookie') {
      var d = shapePath(shape || 'circle');
      return '<path transform="scale(.84)" d="' + d + '" fill="' + c + '" stroke="' + st + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path transform="scale(.84)" d="' + d + '" fill="url(#sheen-d)"/>' +
        '<path d="M-70 -64 Q-40 -92 -6 -94" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" fill="none" opacity=".5"/>';
    }
    if (kind === 'donut') {
      return '<path fill-rule="evenodd" d="' + GLAZE + '" fill="' + c + '" stroke="' + st + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path fill-rule="evenodd" d="' + GLAZE + '" fill="url(#sheen-d)"/>' +
        '<path d="M-92 -50 Q-70 -86 -30 -100" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" fill="none" opacity=".5"/>';
    }
    return '<path d="' + CAKE_DRIP + '" fill="' + c + '" stroke="' + st + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="' + CAKE_DRIP + '" fill="url(#sheen-d)"/>' +
      '<path d="M-110 -58 Q-60 -80 0 -82" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" fill="none" opacity=".5"/>';
  }
  function sprinkle(s) {
    var t = 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') rotate(' + Math.round(s.r) + ')';
    if (s.k === 'star') return '<path transform="' + t + ' scale(.55) translate(-15 -15)" d="' + P.STAR_PATH + '" fill="' + s.c + '" stroke="#E0A100" stroke-width="2"/>';
    if (s.k === 'dot') return '<circle transform="' + t + '" r="6" fill="' + s.c + '" stroke="#D9C8DF" stroke-width="1.5"/>';
    return '<rect transform="' + t + '" x="-10" y="-3.5" width="20" height="7" rx="3.5" fill="' + s.c + '"/>';
  }
  var TOP_ART = {
    cherry: '<path d="M2 -6 C4 -30 14 -46 30 -54" stroke="#3FA45B" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M28 -54 q14 -6 20 4 q-12 6 -20 -4 Z" fill="#3FC46B"/>' +
      '<circle cx="0" cy="16" r="32" fill="url(#bk-cherry)" stroke="#A80F33" stroke-width="4"/><ellipse cx="-12" cy="4" rx="9" ry="6" fill="#FFFFFF" opacity=".7"/>',
    strawberry: '<path d="M0 50 C-40 30 -48 -6 -34 -24 C-20 -40 20 -40 34 -24 C48 -6 40 30 0 50 Z" fill="url(#bk-cherry)" stroke="#A80F33" stroke-width="4"/>' +
      '<g fill="#FFE27A">' + [[-16, -8], [14, -10], [0, 6], [-20, 14], [20, 12], [0, 26], [-8, -20], [10, 30]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.6" ry="4"/>'; }).join('') + '</g>' +
      '<path d="M0 -30 L-22 -44 L-8 -34 L-14 -52 L0 -36 L14 -52 L8 -34 L22 -44 Z" fill="#3FC46B" stroke="#24994D" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="-14" cy="-14" rx="7" ry="10" fill="#FFFFFF" opacity=".35"/>',
    heart: '<g transform="scale(.32)"><path d="' + HEART + '" fill="#FF4FA3" stroke="#C72C7E" stroke-width="14"/><path d="' + HEART + '" fill="url(#sheen-d)"/></g><ellipse cx="-16" cy="-12" rx="8" ry="5" fill="#FFFFFF" opacity=".7" transform="rotate(-30 -16 -12)"/>',
    star: '<g transform="scale(.33)"><path d="' + STAR + '" fill="#FFD23F" stroke="#E0A100" stroke-width="14" stroke-linejoin="round"/><path d="' + STAR + '" fill="url(#sheen-d)"/></g><circle cx="-8" cy="-12" r="5" fill="#FFFFFF" opacity=".7"/>',
    candle: '<circle cx="0" cy="-48" r="20" fill="url(#glow)"/><path d="M0 -62 C10 -50 8 -38 0 -34 C-8 -38 -10 -50 0 -62 Z" fill="url(#bk-flame)"/>' +
      '<rect x="-10" y="-34" width="20" height="84" rx="6" fill="#FFFFFF" stroke="#7FC8E8" stroke-width="3"/>' +
      '<g fill="#7FD8F7"><path d="M-10 -20 L10 -30 L10 -20 L-10 -10 Z"/><path d="M-10 4 L10 -6 L10 4 L-10 14 Z"/><path d="M-10 28 L10 18 L10 28 L-10 38 Z"/></g>',
    flower: [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-22" rx="16" ry="24" fill="#FFFFFF" stroke="#FF9FCB" stroke-width="3" transform="rotate(' + r + ')"/>'; }).join('') +
      [36, 108, 180, 252, 324].map(function (r) { return '<ellipse cx="0" cy="-18" rx="9" ry="14" fill="#FFC6E2" transform="rotate(' + r + ')"/>'; }).join('') +
      '<circle r="12" fill="#FFD23F" stroke="#E0A100" stroke-width="3"/>'
  };
  function topping(t) { return pic('top-' + t, 120, TOP_ART[t]); }

  /* look = { kind, flavor, shape, frosting, sprinkles: [{x,y,r,c,k}], toppings: [{t,x,y}] } */
  function treat(look, opts) {
    opts = opts || {};
    var f = flavor(look.flavor), kind = look.kind, shape = look.shape || 'circle';
    var name = 'treat-' + kind + '-' + f.id;
    var base = pic(name, 340, baseDrawn(kind, f, shape));
    if (kind === 'cookie' && has(name)) base = '<g clip-path="url(#ck-' + shape + ')">' + base + '</g><path d="' + shapePath(shape) + '" fill="none" stroke="' + f.crumb + '" stroke-width="8" stroke-linejoin="round"/>';
    var s = base;
    if (look.frosting) {
      var fn = 'frosting-' + kind;
      if (has(fn)) {
        var im = pic(fn, 340, '', ' filter="url(#' + tint(look.frosting) + ')"');
        if (kind === 'cookie') im = '<g clip-path="url(#ck-' + shape + '-in)">' + im + '</g>';
        s += im;
      } else s += frostingDrawn(kind, look.frosting, shape);
    }
    if (!opts.plain) {
      var sp = (look.sprinkles || []).map(sprinkle).join('');
      if (sp) {
        var clip = kind === 'cookie' ? 'ck-' + shape + (look.frosting ? '-in' : '') : kind === 'donut' ? (look.frosting ? 'ck-glaze' : 'ck-ring') : '';
        s += clip ? '<g clip-path="url(#' + clip + ')">' + sp + '</g>' : sp;
      }
      (look.toppings || []).forEach(function (t) {
        s += '<g transform="translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ') scale(.62)">' + topping(t.t) + '</g>';
      });
    }
    return s;
  }
  /* Stand under the treat: a cake stand for cupcakes and cakes, a round plate for cookies and donuts */
  function stand(kind) {
    if (kind === 'cookie' || kind === 'donut') {
      return pic('tool-plate', 420, '<circle cx="6" cy="14" r="200" fill="#2A1030" opacity=".1"/><circle r="200" fill="#FFFFFF" stroke="#FFB3D9" stroke-width="8"/><circle r="168" fill="#FFF4FA" stroke="#FFD6EA" stroke-width="4"/>' +
        '<circle r="200" fill="none" stroke="#FF8FC8" stroke-width="6" stroke-dasharray="2 22" stroke-linecap="round"/>');
    }
    return pic('tool-stand', 420, '<ellipse cx="0" cy="194" rx="90" ry="16" fill="#2A1030" opacity=".12"/>' +
      '<path d="M-30 150 L-40 190 L40 190 L30 150 Z" fill="url(#pearl)" stroke="#D9C8DF" stroke-width="4"/>' +
      '<ellipse cx="0" cy="190" rx="64" ry="12" fill="#FFFFFF" stroke="#D9C8DF" stroke-width="4"/>' +
      '<ellipse cx="0" cy="146" rx="200" ry="34" fill="#FFFFFF" stroke="#FFB3D9" stroke-width="6"/>' +
      '<ellipse cx="0" cy="140" rx="180" ry="24" fill="#FFF4FA"/>');
  }

  /* ---------- Rooms (stage 1000 x 800) ---------- */
  var BIG = '<rect x="-2000" y="-2000" width="5000" height="5000"';
  function kitchen() {
    if (has('room-kitchen')) return BIG + ' fill="#FFE3EE"/>' + BIG.replace('y="-2000"', 'y="600"') + ' fill="#FFF0F6"/><image href="' + path('room-kitchen') + '" x="-250" y="-100" width="1500" height="1000" preserveAspectRatio="xMidYMid slice"/>';
    var s = BIG + ' fill="url(#bk-wall)"/>' + BIG + ' fill="url(#bk-dots)"/>';
    s += '<path d="M-200 30 Q500 110 1200 30" fill="none" stroke="#C99AB5" stroke-width="4"/>';
    for (var i = 0; i < 13; i++) {
      var x = -150 + i * 100, y = 30 + 80 * (1 - Math.pow((x - 500) / 700, 2)) * 0.95;
      var cols = ['#FF6FB5', '#7FE0D6', '#FFD23F', '#B98CF2'];
      s += '<path d="M' + (x - 34) + ' ' + y.toFixed(1) + ' L' + (x + 34) + ' ' + y.toFixed(1) + ' L' + x + ' ' + (y + 58).toFixed(1) + ' Z" fill="' + cols[i % 4] + '" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>';
    }
    s += '<rect x="-60" y="240" width="250" height="14" rx="7" fill="#F0B7D2"/>' +
      '<g transform="translate(0 200) scale(.5)">' + ING.sugar + '</g><g transform="translate(70 196) scale(.55)">' + ING.flour + '</g><g transform="translate(140 204) scale(.45)">' + ING.milk + '</g>';
    s += '<rect x="810" y="240" width="250" height="14" rx="7" fill="#F0B7D2"/>' +
      '<g transform="translate(870 204) scale(.45)">' + TOOL_ART.shaker + '</g><g transform="translate(940 200) scale(.5)">' + FLAV_ART.strawberry + '</g>';
    s += BIG.replace('y="-2000"', 'y="610"') + ' fill="url(#bk-cabinet)"/>';
    for (var c = -400; c < 1400; c += 200) s += '<rect x="' + (c + 14) + '" y="660" width="172" height="300" rx="16" fill="#FFFFFF" opacity=".28"/><circle cx="' + (c + 100) + '" cy="690" r="9" fill="#FF8FC8"/>';
    s += '<rect x="-2000" y="586" width="5000" height="34" fill="url(#bk-counter)"/><rect x="-2000" y="616" width="5000" height="8" fill="#FF8FC8"/>';
    return s;
  }
  function shop() {
    if (has('room-shop')) return BIG + ' fill="#DDF8F1"/><image href="' + path('room-shop') + '" x="-250" y="-100" width="1500" height="1000" preserveAspectRatio="xMidYMid slice"/>';
    var s = BIG + ' fill="url(#bk-stripes)"/>';
    s += '<rect x="-2000" y="-2000" width="5000" height="2090" fill="url(#bk-awning)"/>';
    var sc = '';
    for (var x = -400; x < 1400; x += 60) sc += '<path d="M' + x + ' 88 Q' + (x + 30) + ' 136 ' + (x + 60) + ' 88 Z" fill="' + ((x / 60) % 2 ? '#FFFFFF' : '#FF6FB5') + '"/>';
    s += sc + '<rect x="-2000" y="84" width="5000" height="8" fill="#D9479A" opacity=".25"/>';
    s += '<rect x="-2000" y="420" width="5000" height="18" fill="#FFB3D9"/><rect x="-2000" y="434" width="5000" height="3000" fill="#FFF4FA"/>';
    s += '<rect x="-2000" y="560" width="5000" height="3000" fill="url(#bk-cabinet)"/><rect x="-2000" y="552" width="5000" height="14" fill="#FF8FC8"/>';
    for (var l = -40; l <= 1040; l += 70) s += '<circle cx="' + l + '" cy="160" r="20" fill="url(#glow)"/><circle cx="' + l + '" cy="160" r="6" fill="#FFF8D6"/>';
    s += '<path d="M-2000 152 L3000 152" stroke="#C99AB5" stroke-width="3"/>';
    return s;
  }

  /* ---------- Step buttons (120 box) ---------- */
  var STEP_ART = {
    mix: '<g transform="translate(0 10) scale(.82)">' + bowlShell() + bowlFront() + '</g><g transform="translate(18 -22) scale(.62)">' + TOOL_ART.whisk + '</g>',
    pan: '<g transform="scale(1.05)">' + panShell('cupcake') + '</g>',
    bake: '<g transform="scale(.95)">' + ovenDrawn(true) + '</g>',
    decorate: TOOL_ART.piping,
    photo: TOOL_ART.camera
  };
  function step(id) { return icon('btn-' + id, STEP_ART[id]); }

  function files() {
    var n = ['room-shop', 'room-kitchen', 'tool-bowl', 'tool-whisk', 'tool-shaker', 'tool-piping', 'tool-stand', 'tool-plate', 'oven', 'oven-on', 'icon-bake'];
    Object.keys(ING).forEach(function (k) { n.push('ing-' + k); });
    FLAVORS.forEach(function (f) { n.push('flavor-' + f.id); });
    KINDS.forEach(function (k) { n.push('pan-' + k, 'frosting-' + k); FLAVORS.forEach(function (f) { n.push('treat-' + k + '-' + f.id); }); });
    TOPPINGS.forEach(function (t) { n.push('top-' + t); });
    ['mix', 'pan', 'bake', 'decorate', 'photo'].forEach(function (b) { n.push('btn-' + b); });
    return n.map(path);
  }

  window.Bake = {
    FLAVORS: FLAVORS, FROSTINGS: FROSTINGS, SPRINKLES: SPRINKLES, TOPPINGS: TOPPINGS, SHAPES: SHAPES, TREATS: TREATS, KINDS: KINDS, SPOTS: SPOTS,
    flavor: flavor, region: region, defs: defs, files: files, has: has, path: path, pic: pic, icon: icon,
    ing: function (k) { return icon('ing-' + k, ING[k]); },
    ingArt: function (k) { return pic('ing-' + k, 120, ING[k]); },
    flavorIcon: function (k) { return icon('flavor-' + k, FLAV_ART[k]); },
    flavorArt: function (k) { return pic('flavor-' + k, 120, FLAV_ART[k]); },
    tool: function (k) { return icon('tool-' + k, TOOL_ART[k]); },
    toolArt: function (k) { return pic('tool-' + k, 120, TOOL_ART[k]); },
    plainIcon: function (k) { return '<svg viewBox="-60 -60 120 120">' + TOOL_ART[k] + '</svg>'; },
    bowl: bowl, bowlIcon: bowlIcon, pan: pan, panFill: panFill, panIcon: panIcon, oven: oven,
    treat: treat, stand: stand, topping: topping, toppingIcon: function (t) { return icon('top-' + t, TOP_ART[t]); },
    shapeIcon: function (sh) { return '<svg viewBox="-170 -170 340 340"><path d="' + shapePath(sh) + '" fill="#F7CF85" stroke="#D99A45" stroke-width="14" stroke-linejoin="round"/></svg>'; },
    shakerIcon: function (sp) {
      var dots = sp.colors.map(function (c, i) { return sprinkle({ x: -16 + (i % 3) * 16, y: 10 + Math.floor(i / 3) * 14, r: i * 50, c: c, k: sp.k }); }).join('');
      return '<svg viewBox="-60 -60 120 120"><rect x="-30" y="-14" width="60" height="62" rx="14" fill="url(#glass)" stroke="#9FCBE6" stroke-width="5"/>' +
        '<g transform="scale(.8)">' + dots + '</g><path d="M-26 -14 L-26 -30 Q0 -44 26 -30 L26 -14 Z" fill="#FF6FB5" stroke="#D9479A" stroke-width="4" stroke-linejoin="round"/></svg>';
    },
    sprinkle: sprinkle, kitchen: kitchen, shop: shop, step: step, light: light, dark: dark
  };
})();
