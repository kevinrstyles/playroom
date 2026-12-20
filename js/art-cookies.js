/* Cookie Cottage art and data: every picture is drawn here in code. Candies, pack badges,
   step icons and backgrounds are swapped for a PNG from art/cookies/ when that file exists
   (see the Cookie Cottage art brief). Cookie shapes always stay drawn in code, because the
   frosting, piping and sprinkles are clipped to them. All original art. */
(function () {
  'use strict';
  var P = window.Play;
  var DIR = 'art/cookies/';
  function path(n) { return DIR + n + '.png'; }
  function has(n) { return P.Art.has(path(n)); }
  function img(n, box) { return '<image href="' + path(n) + '" x="' + (-box / 2) + '" y="' + (-box / 2) + '" width="' + box + '" height="' + box + '" preserveAspectRatio="xMidYMid meet"/>'; }
  /* Button picture: the PNG when it exists, else the drawn version in a 100 box */
  function icon(n, drawn) {
    if (has(n)) return '<img src="' + path(n) + '" alt="" draggable="false">';
    return '<svg viewBox="-50 -50 100 100">' + drawn + '</svg>';
  }

  function hex(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mixc(a, b, k) {
    var x = hex(a), y = hex(b);
    return '#' + x.map(function (v, i) { var n = Math.round(v + (y[i] - v) * k); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  }
  function dark(c, k) { return mixc(c, '#3A1A2E', k === undefined ? 0.3 : k); }
  function light(c, k) { return mixc(c, '#FFFFFF', k === undefined ? 0.45 : k); }
  function f(n) { return Math.round(n * 10) / 10; }

  /* ---------- Path helpers ---------- */
  function circle(cx, cy, r) { return 'M' + f(cx - r) + ',' + f(cy) + ' a' + r + ',' + r + ' 0 1,0 ' + (2 * r) + ',0 a' + r + ',' + r + ' 0 1,0 ' + (-2 * r) + ',0 Z'; }
  function ellipse(cx, cy, rx, ry, rot) {
    rot = rot || 0; var a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var x1 = cx - rx * c, y1 = cy - rx * s, x2 = cx + rx * c, y2 = cy + rx * s;
    return 'M' + f(x1) + ',' + f(y1) + ' A' + rx + ',' + ry + ' ' + rot + ' 1,0 ' + f(x2) + ',' + f(y2) + ' A' + rx + ',' + ry + ' ' + rot + ' 1,0 ' + f(x1) + ',' + f(y1) + ' Z';
  }
  function rrect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return 'M' + (x + r) + ',' + y + ' H' + (x + w - r) + ' A' + r + ',' + r + ' 0 0,1 ' + (x + w) + ',' + (y + r) + ' V' + (y + h - r) +
      ' A' + r + ',' + r + ' 0 0,1 ' + (x + w - r) + ',' + (y + h) + ' H' + (x + r) + ' A' + r + ',' + r + ' 0 0,1 ' + x + ',' + (y + h - r) +
      ' V' + (y + r) + ' A' + r + ',' + r + ' 0 0,1 ' + (x + r) + ',' + y + ' Z';
  }
  function star(n, R, r, cx, cy) {
    cx = cx || 0; cy = cy || 0; var d = '';
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr) + ' ';
    }
    return d + 'Z';
  }
  function scallop(n, R, b) {
    var d = '';
    for (var i = 0; i <= n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = f(Math.cos(a) * R), y = f(Math.sin(a) * R);
      d += i === 0 ? 'M' + x + ',' + y : ' A' + b + ',' + b + ' 0 0,1 ' + x + ',' + y;
    }
    return d + ' Z';
  }
  function petals(n, dist, rx, ry) {
    var out = [];
    for (var i = 0; i < n; i++) { var deg = -90 + i * 360 / n, a = deg * Math.PI / 180; out.push(ellipse(Math.cos(a) * dist, Math.sin(a) * dist, rx, ry, deg)); }
    return out;
  }

  /* ---------- Doughs (the cookie flavor) ---------- */
  var DOUGHS = {
    gingerbread: { fill: '#B9733A', edge: '#86491E', speck: ['#9A5A28', '#D0925A'] },
    sugar: { fill: '#F3CC86', edge: '#CF9748', speck: [] },
    chocolate: { fill: '#7A4428', edge: '#4E2614', speck: ['#3A1A0C'] },
    strawberry: { fill: '#F7B6C8', edge: '#D97C97', speck: ['#E5577F'] },
    redvelvet: { fill: '#B8343F', edge: '#7E1C26', speck: [] },
    vanilla: { fill: '#F8DDA0', edge: '#D7AA5E', speck: ['#6B4A2A'] },
    mint: { fill: '#C4E8C2', edge: '#7DB487', speck: ['#4E2614'] },
    lemon: { fill: '#FBE38A', edge: '#D3AE3E', speck: ['#F2C230'] },
    blueberry: { fill: '#F1D9A6', edge: '#C9A262', speck: ['#4B5BC8', '#6A4FB8'] },
    pumpkin: { fill: '#E3913F', edge: '#A85A1C', speck: ['#B86A28'] },
    maple: { fill: '#D9A35A', edge: '#A26C2A', speck: [] },
    cinnamon: { fill: '#C98A52', edge: '#8A5226', speck: ['#7A4428'] },
    caramelapple: { fill: '#E8BD72', edge: '#B0803A', speck: ['#C0392B', '#8BBF3A'] },
    funfetti: { fill: '#F6D79A', edge: '#CFA052', speck: ['#FF4FA3', '#38B6FF', '#FFD23F', '#2ED39A', '#9B6BFF'] }
  };

  /* ---------- Cookie shapes: one or more parts (unioned), plus baked-in lines ---------- */
  var SHAPES = {
    house: {
      parts: ['M0,-240 L95,-153 L95,-212 L160,-212 L160,-94 L232,-28 L190,-28 L190,232 L-190,232 L-190,-28 L-232,-28 Z'],
      lines: 'M-190,-28 H190 M-48,232 V110 A48,48 0 0,1 48,110 V232 M-150,40 h80 v70 h-80 Z M70,40 h80 v70 h-80 Z M-110,40 v70 M110,40 v70 M-150,75 h80 M70,75 h80 M-28,-120 h56 v56 h-56 Z'
    },
    kid: {
      parts: ['M-38,-88 A76,76 0 1,1 38,-88 L150,-74 Q200,-52 182,-8 L62,-8 L122,188 Q128,236 80,236 L0,116 L-80,236 Q-128,236 -122,188 L-62,-8 L-182,-8 Q-200,-52 -150,-74 Z'],
      lines: ''
    },
    tree: {
      parts: ['M0,-240 L92,-128 L52,-128 L152,-18 L94,-18 L204,112 L42,112 L42,206 L-42,206 L-42,112 L-204,112 L-94,-18 L-152,-18 L-52,-128 L-92,-128 Z'],
      lines: 'M-42,112 H42'
    },
    star: { parts: [star(5, 245, 108)], lines: '' },
    mitten: {
      parts: ['M-120,232 L-120,10 Q-136,-206 0,-222 Q128,-230 132,-60 L132,40 Q188,-42 218,8 Q236,50 166,124 L132,160 L132,232 Z'],
      lines: 'M-120,150 H132'
    },
    heart: {
      parts: ['M0,228 C-60,168 -240,62 -240,-68 C-240,-170 -150,-230 -70,-210 C-30,-200 -10,-170 0,-140 C10,-170 30,-200 70,-210 C150,-230 240,-170 240,-68 C240,62 60,168 0,228 Z'],
      lines: ''
    },
    envelope: { parts: [rrect(-232, -152, 464, 304, 34)], lines: 'M-222,-142 L0,40 L222,-142 M-222,142 L-70,0 M222,142 L70,0' },
    bear: { parts: [circle(0, 40, 175), circle(-132, -128, 70), circle(132, -128, 70)], lines: 'M-60,90 Q0,150 60,90' },
    scallop: { parts: [scallop(16, 205, 44)], lines: '' },
    shamrock: {
      parts: [circle(0, -118, 92), circle(-104, 22, 92), circle(104, 22, 92), circle(0, -10, 70),
        'M-18,40 Q-6,160 -70,236 L-28,242 Q34,168 18,40 Z'],
      lines: ''
    },
    hat: { parts: [ellipse(0, 152, 236, 62), 'M-132,-210 L132,-210 L150,158 L-150,158 Z'], lines: 'M-140,60 L140,60 M-144,118 L144,118' },
    rainbow: { parts: ['M-244,150 A244,244 0 0,1 244,150 L126,150 A126,126 0 0,0 -126,150 Z', circle(-186, 168, 62), circle(186, 168, 62)], lines: 'M-205,150 A205,205 0 0,1 205,150 M-166,150 A166,166 0 0,1 166,150' },
    coin: { parts: [circle(0, 0, 226)], lines: 'M-180,0 a180,180 0 1,0 360,0 a180,180 0 1,0 -360,0' },
    egg: { parts: ['M0,-242 C132,-242 202,-40 202,72 C202,182 112,242 0,242 C-112,242 -202,182 -202,72 C-202,-40 -132,-242 0,-242 Z'], lines: 'M-196,10 Q0,60 196,10 M-200,110 Q0,160 200,110' },
    bunny: { parts: [circle(0, 92, 150), ellipse(-64, -120, 50, 122, -8), ellipse(64, -120, 50, 122, 8)], lines: 'M-64,-200 V-60 M64,-200 V-60' },
    chick: { parts: [circle(0, 52, 186), circle(-22, -158, 34), circle(20, -168, 30), 'M168,20 L242,50 L168,82 Z'], lines: 'M-110,40 Q-70,110 -20,70' },
    carrot: { parts: ['M-74,-118 Q0,-140 74,-118 L14,232 Q0,246 -14,232 Z', ellipse(-30, -180, 26, 70, -24), ellipse(30, -180, 26, 70, 24), ellipse(0, -196, 24, 62, 0)], lines: 'M-50,-40 h40 M20,30 h36 M-30,110 h34' },
    flower: { parts: petals(6, 140, 96, 90).concat([circle(0, 0, 118)]), lines: 'M0,-118 a118,118 0 1,0 0.1,0' },
    popsicle: { parts: ['M-140,120 L-140,-110 A140,140 0 0,1 140,-110 L140,120 Z', rrect(-36, 100, 72, 140, 34)], lines: 'M-140,120 H140' },
    sun: { parts: [star(12, 244, 168), circle(0, 0, 175)], lines: '' },
    sunflower: { parts: petals(12, 168, 44, 76).concat([circle(0, 0, 135)]), lines: '' },
    watermelon: { parts: ['M-244,-110 A244,244 0 0,0 244,-110 Z'], lines: 'M-206,-110 A206,206 0 0,0 206,-110' },
    pumpkin: { parts: [ellipse(-92, 52, 122, 168), ellipse(92, 52, 122, 168), ellipse(0, 46, 128, 180), rrect(-22, -196, 48, 76, 18)], lines: 'M-46,-110 Q-70,50 -46,210 M46,-110 Q70,50 46,210' },
    ghost: { parts: ['M-170,232 L-170,-56 C-170,-180 -90,-242 0,-242 C90,-242 170,-180 170,-56 L170,232 L113,190 L57,232 L0,190 L-57,232 L-113,190 Z'], lines: '' },
    bat: {
      parts: [ellipse(0, 20, 72, 104), 'M-60,-60 L-48,-150 L-10,-80 Z', 'M60,-60 L48,-150 L10,-80 Z',
        'M48,-30 C120,-140 204,-150 246,-88 C212,-58 222,-18 232,24 C182,4 162,24 152,56 C112,26 84,34 62,64 Z',
        'M-48,-30 C-120,-140 -204,-150 -246,-88 C-212,-58 -222,-18 -232,24 C-182,4 -162,24 -152,56 C-112,26 -84,34 -62,64 Z'],
      lines: ''
    },
    moon: { parts: ['M60,-236 C-150,-214 -246,-56 -204,84 C-162,214 0,262 128,196 C24,190 -78,110 -90,-10 C-102,-132 -40,-214 60,-236 Z'], lines: '' },
    leaf: {
      parts: ['M0,-240 L46,-138 L122,-182 L102,-68 L218,-60 L152,10 L204,70 L82,62 L30,150 L20,240 L-20,240 L-30,150 L-82,62 L-204,70 L-152,10 L-218,-60 L-102,-68 L-122,-182 L-46,-138 Z'],
      lines: 'M0,220 V-150 M0,40 L-120,-30 M0,40 L120,-30'
    },
    acorn: {
      parts: ['M-206,-56 C-206,-206 206,-206 206,-56 Z', 'M-164,-66 L164,-66 C164,84 84,200 0,242 C-84,200 -164,84 -164,-66 Z', rrect(-16, -232, 32, 70, 14)],
      lines: 'M-150,-110 L150,-110 M-110,-150 L110,-150 M-150,-110 L-110,-150 M-90,-56 L-30,-160 M30,-56 L90,-160'
    },
    apple: {
      parts: ['M0,-148 C60,-200 212,-180 212,-20 C212,132 110,232 50,232 C25,232 15,216 0,216 C-15,216 -25,232 -50,232 C-110,232 -212,132 -212,-20 C-212,-180 -60,-200 0,-148 Z',
        rrect(-12, -236, 26, 100, 12), ellipse(62, -196, 56, 26, -24)],
      lines: ''
    },
    pie: { parts: ['M-196,-140 L196,-140 L0,236 Z', rrect(-226, -214, 452, 96, 46)], lines: 'M-150,-166 h20 M-80,-170 h20 M-10,-172 h20 M60,-170 h20 M130,-166 h20' },
    balloon: { parts: [ellipse(0, -48, 178, 196), 'M-28,140 L28,140 L12,172 L-12,172 Z'], lines: '' },
    present: { parts: [rrect(-200, -86, 400, 318, 20), rrect(-228, -152, 456, 82, 20), ellipse(-62, -196, 70, 42, -20), ellipse(62, -196, 70, 42, 20)], lines: 'M-30,-152 V232 M30,-152 V232' },
    cake: { parts: [rrect(-214, -36, 428, 268, 34), rrect(-160, -166, 320, 142, 30), rrect(-16, -242, 32, 82, 12)], lines: 'M-214,80 H214 M-160,-96 H160' }
  };

  /* ---------- Sprinkles: drawn tiny, in cookie space ---------- */
  var QUIN = {
    heart: 'M0,8 C-3,5 -10,1 -10,-4 C-10,-9 -3,-10 0,-5 C3,-10 10,-9 10,-4 C10,1 3,5 0,8 Z',
    star: star(5, 11, 5),
    snow: 'M0,-11 V11 M-9.5,-5.5 L9.5,5.5 M-9.5,5.5 L9.5,-5.5 M-3,-8 L0,-5 L3,-8 M-3,8 L0,5 L3,8',
    clover: circle(0, -5, 5) + ' ' + circle(-5, 2, 5) + ' ' + circle(5, 2, 5) + ' M-1,5 Q0,10 -3,12 L-1,12 Q2,10 1,5 Z',
    flower: petals(5, 5, 4, 4).join(' ') + ' ' + circle(0, 0, 3),
    leaf: 'M0,-10 L3,-4 L9,-6 L6,0 L10,3 L3,3 L1,10 L-1,10 L-3,3 L-10,3 L-6,0 L-9,-6 L-3,-4 Z',
    disc: circle(0, 0, 7)
  };
  function sprinkle(s) {
    var t = 'translate(' + s.x + ' ' + s.y + ') rotate(' + s.r + ')';
    if (s.k === 'rod') return '<rect transform="' + t + '" x="-11" y="-3.5" width="22" height="7" rx="3.5" fill="' + s.c + '" stroke="' + dark(s.c, .25) + '" stroke-width="1"/>';
    if (s.k === 'dot') return '<circle cx="' + s.x + '" cy="' + s.y + '" r="4.6" fill="' + s.c + '" stroke="' + dark(s.c, .2) + '" stroke-width=".8"/>';
    if (s.k === 'pearl') return '<g transform="' + t + '"><circle r="8" fill="' + s.c + '" stroke="' + dark(s.c, .3) + '" stroke-width="1"/><circle cx="-2.6" cy="-2.6" r="2.6" fill="#FFFFFF" opacity=".8"/></g>';
    if (s.k === 'sugar') return '<rect transform="' + t + '" x="-2.6" y="-2.6" width="5.2" height="5.2" fill="' + s.c + '" opacity=".95"/>';
    var q = QUIN[s.k] || QUIN.disc;
    if (s.k === 'snow') return '<path transform="' + t + '" d="' + q + '" stroke="' + s.c + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>';
    return '<path transform="' + t + '" d="' + q + '" fill="' + s.c + '" stroke="' + dark(s.c, .25) + '" stroke-width="1"/>';
  }

  /* ---------- Candies and toppings (drawn in a box about 90 wide) ---------- */
  function shine(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#FFFFFF" opacity=".55"/>'; }
  var CANDY_DRAW = {
    gumdrop: function (c) {
      var d = '<path d="M-34,24 C-38,-36 38,-36 34,24 Q0,34 -34,24 Z" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="4"/>';
      [[-16, -4], [4, -14], [18, 6], [-4, 12], [-20, 14], [12, -24]].forEach(function (p) { d += '<rect x="' + p[0] + '" y="' + p[1] + '" width="4" height="4" fill="#FFFFFF" opacity=".75"/>'; });
      return d + shine(-12, -12, 7, 10);
    },
    peppermint: function () {
      var d = '<circle r="34" fill="#FFFFFF" stroke="#C9C2CF" stroke-width="3"/>';
      for (var k = 0; k < 6; k++) d += '<path transform="rotate(' + k * 60 + ')" d="M0,0 Q16,-14 18,-28 A34,34 0 0,1 33,-8 Q18,-4 0,0 Z" fill="#E8414F"/>';
      return d + '<circle r="7" fill="#FFFFFF"/>' + shine(-12, -14, 9, 5);
    },
    candycane: function () {
      var p = 'M10,40 L10,-14 A18,18 0 0,0 -26,-14';
      return '<path d="' + p + '" stroke="#B9A9BF" stroke-width="20" fill="none" stroke-linecap="round"/><path d="' + p + '" stroke="#FFFFFF" stroke-width="15" fill="none" stroke-linecap="round"/>' +
        '<path d="' + p + '" stroke="#E8414F" stroke-width="15" fill="none" stroke-dasharray="7 9"/>';
    },
    wafer: function () {
      var d = '<rect x="-24" y="-38" width="48" height="76" rx="6" fill="#F3D08A" stroke="#C4934A" stroke-width="3"/>';
      for (var i = -26; i <= 26; i += 13) d += '<path d="M-20,' + i + ' H20" stroke="#D9AE62" stroke-width="2.5"/>';
      return d + '<path d="M0,-34 V34" stroke="#D9AE62" stroke-width="2.5"/>';
    },
    marshmallow: function () { return '<rect x="-24" y="-20" width="48" height="42" rx="14" fill="#FFFFFF" stroke="#DCD2E2" stroke-width="3"/><ellipse cx="0" cy="-14" rx="20" ry="6" fill="#F4EEF6"/>'; },
    tree: function () { return '<path d="M0,-38 L24,-6 L12,-6 L30,22 L-30,22 L-12,-6 L-24,-6 Z" fill="#3FAE5C" stroke="#257A3C" stroke-width="3" stroke-linejoin="round"/><rect x="-6" y="22" width="12" height="12" fill="#8A5236"/><circle cx="-8" cy="8" r="4" fill="#E8414F"/><circle cx="10" cy="-2" r="4" fill="#FFD23F"/><circle cx="4" cy="14" r="4" fill="#38B6FF"/>'; },
    star: function (c) { return '<path d="' + star(5, 38, 17) + '" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3.5" stroke-linejoin="round"/>' + shine(-8, -10, 6, 4); },
    gumball: function (c) { return '<circle r="26" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3.5"/>' + shine(-9, -10, 9, 6); },
    heartcandy: function (c) { return '<path d="M0,30 C-12,20 -36,6 -36,-12 C-36,-30 -12,-34 0,-18 C12,-34 36,-30 36,-12 C36,6 12,20 0,30 Z" fill="' + c + '" stroke="' + dark(c, .22) + '" stroke-width="3.5"/><path d="M-12,-4 h24 M-8,6 h16" stroke="' + dark(c, .35) + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>'; },
    rose: function () { return '<ellipse cx="-22" cy="22" rx="16" ry="8" transform="rotate(-30 -22 22)" fill="#3FAE5C"/><ellipse cx="22" cy="22" rx="16" ry="8" transform="rotate(30 22 22)" fill="#3FAE5C"/><circle r="26" fill="#E8414F" stroke="#A8232F" stroke-width="3"/><path d="M0,0 m-4,0 a4,4 0 1,1 8,0 a9,9 0 1,1 -16,2 a14,14 0 1,1 26,-2" stroke="#A8232F" stroke-width="3" fill="none"/>'; },
    strawberry: function () {
      var d = '<path d="M0,36 C-28,24 -32,-14 -20,-22 Q0,-30 20,-22 C32,-14 28,24 0,36 Z" fill="#E8414F" stroke="#A8232F" stroke-width="3"/>';
      [[-10, -6], [8, -10], [-4, 8], [12, 6], [0, 20], [-14, 14]].forEach(function (p) { d += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.8" ry="3" fill="#FFE07A"/>'; });
      return d + '<path d="M-18,-24 L-6,-30 L0,-40 L6,-30 L18,-24 L6,-22 L0,-16 L-6,-22 Z" fill="#3FAE5C"/>';
    },
    chocdrop: function () { return '<path d="M0,-36 C6,-20 34,0 30,20 Q0,36 -30,20 C-34,0 -6,-20 0,-36 Z" fill="#6B3A1E" stroke="#3E1E10" stroke-width="3"/>' + shine(-10, 0, 6, 10) + '<path d="M0,-36 l4,-6" stroke="#E5DCE8" stroke-width="3"/>'; },
    coin: function () { return '<circle r="32" fill="#F6C548" stroke="#B9871A" stroke-width="4"/><circle r="22" fill="none" stroke="#D9A42A" stroke-width="3"/><path d="M-6,-12 h12 v24 h-12 Z" fill="#FFE98A" opacity=".8"/>' + shine(-12, -14, 7, 4); },
    rainbow: function () {
      var d = '', cs = ['#E8414F', '#FF9A3C', '#FFD23F', '#3FBF6A', '#38B6FF', '#9B6BFF'];
      cs.forEach(function (c, i) { var r = 36 - i * 5; d += '<path d="M' + (-r) + ',14 A' + r + ',' + r + ' 0 0,1 ' + r + ',14" stroke="' + c + '" stroke-width="5.5" fill="none"/>'; });
      return d + '<circle cx="-30" cy="16" r="10" fill="#FFFFFF"/><circle cx="-20" cy="18" r="9" fill="#FFFFFF"/><circle cx="30" cy="16" r="10" fill="#FFFFFF"/><circle cx="20" cy="18" r="9" fill="#FFFFFF"/>';
    },
    clovercandy: function () { return '<path d="M-2,12 Q0,30 -10,38" stroke="#1E8E4A" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="0" cy="-16" r="15" fill="#3FBF6A" stroke="#1E8E4A" stroke-width="3"/><circle cx="-15" cy="4" r="15" fill="#3FBF6A" stroke="#1E8E4A" stroke-width="3"/><circle cx="15" cy="4" r="15" fill="#3FBF6A" stroke="#1E8E4A" stroke-width="3"/><circle cy="-4" r="9" fill="#3FBF6A"/>'; },
    cloud: function () { return '<g fill="#FFFFFF" stroke="#D6E6F2" stroke-width="3"><circle cx="-18" cy="6" r="16"/><circle cx="18" cy="6" r="16"/><circle cx="0" cy="-8" r="20"/></g><rect x="-30" y="4" width="60" height="16" rx="8" fill="#FFFFFF"/>'; },
    jellybean: function (c) { return '<path d="M-30,6 C-34,-20 -6,-26 4,-14 C10,-8 18,-16 26,-10 C38,0 28,24 0,22 C-18,22 -28,18 -30,6 Z" fill="' + c + '" stroke="' + dark(c, .25) + '" stroke-width="3"/>' + shine(-14, -6, 8, 4); },
    sugarflower: function (c) { return petals(5, 16, 13, 13).map(function (d) { return '<path d="' + d + '" fill="' + c + '" stroke="' + dark(c, .2) + '" stroke-width="2.5"/>'; }).join('') + '<circle r="10" fill="#FFD23F" stroke="#E0A100" stroke-width="2.5"/>'; },
    minegg: function (c) { return '<path d="' + ellipse(0, 2, 24, 32) + '" fill="' + c + '" stroke="' + dark(c, .25) + '" stroke-width="3"/><path d="M-22,4 Q0,14 22,4" stroke="#FFFFFF" stroke-width="5" fill="none"/>' + shine(-8, -14, 6, 8); },
    butterfly: function (c) { return '<ellipse cx="-17" cy="-10" rx="17" ry="20" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3"/><ellipse cx="17" cy="-10" rx="17" ry="20" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3"/><ellipse cx="-13" cy="16" rx="11" ry="13" fill="' + light(c, .3) + '" stroke="' + dark(c) + '" stroke-width="3"/><ellipse cx="13" cy="16" rx="11" ry="13" fill="' + light(c, .3) + '" stroke="' + dark(c) + '" stroke-width="3"/><rect x="-4" y="-26" width="8" height="50" rx="4" fill="#5A3A6A"/><path d="M-2,-26 q-6,-10 -12,-10 M2,-26 q6,-10 12,-10" stroke="#5A3A6A" stroke-width="2.5" fill="none"/>'; },
    carrot: function () { return '<path d="M-12,-20 Q0,-26 12,-20 L2,38 Q0,40 -2,38 Z" fill="#FF8A3D" stroke="#C85A12" stroke-width="3" stroke-linejoin="round"/><path d="M0,-22 L-10,-40 M0,-22 L0,-42 M0,-22 L10,-40" stroke="#3FAE5C" stroke-width="5" stroke-linecap="round"/>'; },
    ladybug: function () { return '<circle cx="0" cy="-22" r="11" fill="#3A2A3A"/><circle r="26" cy="4" fill="#E8414F" stroke="#3A2A3A" stroke-width="3"/><path d="M0,-22 V30" stroke="#3A2A3A" stroke-width="3"/><circle cx="-12" cy="-4" r="5" fill="#3A2A3A"/><circle cx="12" cy="-4" r="5" fill="#3A2A3A"/><circle cx="-12" cy="16" r="5" fill="#3A2A3A"/><circle cx="12" cy="16" r="5" fill="#3A2A3A"/>'; },
    cherry: function () { return '<path d="M2,-12 Q6,-34 24,-40" stroke="#3F8A3C" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="8" r="24" fill="#D91E3A" stroke="#8E1022" stroke-width="3"/>' + shine(-9, -2, 7, 5); },
    sun: function () { return '<path d="' + star(10, 38, 24) + '" fill="#FFB020"/><circle r="24" fill="#FFD23F" stroke="#E0A100" stroke-width="3"/><circle cx="-8" cy="-4" r="3" fill="#5A3A1A"/><circle cx="8" cy="-4" r="3" fill="#5A3A1A"/><path d="M-9,7 Q0,15 9,7" stroke="#5A3A1A" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
    shell: function () {
      var d = '<path d="M0,30 L-34,-6 A36,36 0 0,1 34,-6 Z" fill="#FFC3D2" stroke="#E07A98" stroke-width="3" stroke-linejoin="round"/>';
      [-24, -12, 0, 12, 24].forEach(function (x) { d += '<path d="M0,28 L' + x + ',-24" stroke="#E07A98" stroke-width="2.5"/>'; });
      return d + '<rect x="-10" y="26" width="20" height="10" rx="4" fill="#FFC3D2" stroke="#E07A98" stroke-width="2.5"/>';
    },
    lemon: function () {
      var d = '<circle r="30" fill="#FFE35A" stroke="#E0B400" stroke-width="4"/><circle r="23" fill="#FFF3A8"/>';
      for (var k = 0; k < 8; k++) d += '<path transform="rotate(' + k * 45 + ')" d="M0,0 L-7,-19 Q0,-23 7,-19 Z" fill="#FFE35A"/>';
      return d;
    },
    blueberry: function () { return [[-12, 6], [12, 6], [0, -14]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="#4B5BC8" stroke="#2A3480" stroke-width="3"/><path d="M' + (p[0] - 4) + ',' + (p[1] - 8) + ' l4,3 l4,-3" stroke="#2A3480" stroke-width="2" fill="none"/>'; }).join(''); },
    candycorn: function () { return '<path d="M0,-36 L26,30 Q0,40 -26,30 Z" fill="#FFFFFF" stroke="#D9B44A" stroke-width="3" stroke-linejoin="round"/><path d="M-14,-6 L14,-6 L22,20 Q0,28 -22,20 Z" fill="#FF9A3C"/><path d="M-22,20 Q0,28 22,20 L26,30 Q0,40 -26,30 Z" fill="#FFD23F"/>'; },
    pumpkin: function () { return '<rect x="-4" y="-34" width="10" height="14" rx="4" fill="#5E8A3A"/><ellipse cx="-14" cy="6" rx="18" ry="26" fill="#FF9A3C" stroke="#C8641A" stroke-width="3"/><ellipse cx="14" cy="6" rx="18" ry="26" fill="#FF9A3C" stroke="#C8641A" stroke-width="3"/><ellipse cx="0" cy="6" rx="16" ry="27" fill="#FFAA52" stroke="#C8641A" stroke-width="3"/>'; },
    eye: function () { return '<circle r="26" fill="#FFFFFF" stroke="#4A3A5A" stroke-width="4"/><circle cx="6" cy="6" r="12" fill="#2A1A3A"/><circle cx="2" cy="1" r="4" fill="#FFFFFF"/>'; },
    bat: function () { return '<path d="M0,-6 C10,-26 30,-30 40,-16 C32,-10 34,0 38,8 C28,4 22,8 20,16 C12,8 6,12 0,18 C-6,12 -12,8 -20,16 C-22,8 -28,4 -38,8 C-34,0 -32,-10 -40,-16 C-30,-30 -10,-26 0,-6 Z" fill="#5B3A8A" stroke="#3A2160" stroke-width="3"/><circle cx="-5" cy="2" r="3" fill="#FFE07A"/><circle cx="5" cy="2" r="3" fill="#FFE07A"/>'; },
    moon: function () { return '<path d="M8,-34 C-22,-30 -36,-8 -30,12 C-24,30 0,38 18,28 C4,27 -10,16 -12,-2 C-14,-18 -6,-30 8,-34 Z" fill="#FFE07A" stroke="#D9AE2A" stroke-width="3"/>'; },
    ghostmallow: function () { return '<path d="M-24,32 L-24,-6 C-24,-26 -12,-36 0,-36 C12,-36 24,-26 24,-6 L24,32 L16,26 L8,32 L0,26 L-8,32 L-16,26 Z" fill="#FFFFFF" stroke="#C9C2D6" stroke-width="3" stroke-linejoin="round"/><circle cx="-8" cy="-8" r="4" fill="#3A2A4A"/><circle cx="8" cy="-8" r="4" fill="#3A2A4A"/><ellipse cx="0" cy="6" rx="5" ry="6" fill="#3A2A4A"/>'; },
    leaf: function (c) { return '<path d="M0,-38 L8,-22 L20,-28 L16,-10 L34,-10 L24,2 L32,12 L13,10 L5,24 L3,38 L-3,38 L-5,24 L-13,10 L-32,12 L-24,2 L-34,-10 L-16,-10 L-20,-28 L-8,-22 Z" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3" stroke-linejoin="round"/><path d="M0,34 V-26" stroke="' + dark(c) + '" stroke-width="2.5"/>'; },
    acorn: function () { return '<path d="M-22,-6 L22,-6 C22,16 10,30 0,36 C-10,30 -22,16 -22,-6 Z" fill="#C98A52" stroke="#8A5226" stroke-width="3"/><path d="M-28,-6 C-28,-28 28,-28 28,-6 Z" fill="#8A5A2E" stroke="#5E3A1A" stroke-width="3"/><rect x="-3" y="-34" width="6" height="12" rx="3" fill="#5E3A1A"/>' + shine(-8, 8, 4, 8); },
    apple: function () { return '<rect x="-2" y="-38" width="5" height="16" rx="2" fill="#6B4A2A"/><ellipse cx="12" cy="-30" rx="11" ry="5" transform="rotate(-24 12 -30)" fill="#5EAA3A"/><path d="M0,-20 C10,-28 32,-24 32,-2 C32,22 16,34 8,34 C4,34 2,32 0,32 C-2,32 -4,34 -8,34 C-16,34 -32,22 -32,-2 C-32,-24 -10,-28 0,-20 Z" fill="#D94A3A" stroke="#962820" stroke-width="3"/>' + shine(-14, -8, 6, 9); },
    pecan: function () { return '<ellipse rx="20" ry="34" fill="#9A5A2E" stroke="#5E3416" stroke-width="3"/><path d="M0,-32 V32 M-14,-18 q8,6 0,12 q-8,6 0,12 q8,6 0,12 M14,-18 q-8,6 0,12 q8,6 0,12 q-8,6 0,12" stroke="#5E3416" stroke-width="2.5" fill="none"/>'; },
    sunflower: function () { return petals(10, 22, 7, 13).map(function (d) { return '<path d="' + d + '" fill="#FFD23F" stroke="#E0A100" stroke-width="2"/>'; }).join('') + '<circle r="15" fill="#6B3A1E" stroke="#3E1E10" stroke-width="2.5"/>'; },
    caramel: function () { return '<rect x="-24" y="-24" width="48" height="48" rx="12" fill="#D99A45" stroke="#9A6420" stroke-width="3"/><rect x="-16" y="-16" width="32" height="32" rx="8" fill="#E8B560"/>' + shine(-8, -10, 8, 4); },
    candle: function (c) { return '<path d="M0,-44 C8,-34 6,-26 0,-24 C-6,-26 -8,-34 0,-44 Z" fill="#FFB020" stroke="#E07A12" stroke-width="2"/><rect x="-8" y="-22" width="16" height="60" rx="4" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="2.5"/><path d="M-8,-8 L8,-16 M-8,8 L8,0 M-8,24 L8,16" stroke="#FFFFFF" stroke-width="4"/>'; },
    present: function (c) { return '<rect x="-26" y="-14" width="52" height="44" rx="5" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3"/><rect x="-30" y="-24" width="60" height="14" rx="4" fill="' + light(c, .2) + '" stroke="' + dark(c) + '" stroke-width="3"/><rect x="-5" y="-24" width="10" height="54" fill="#FFD23F"/><ellipse cx="-11" cy="-30" rx="11" ry="7" fill="none" stroke="#FFD23F" stroke-width="5"/><ellipse cx="11" cy="-30" rx="11" ry="7" fill="none" stroke="#FFD23F" stroke-width="5"/>'; },
    balloon: function (c) { return '<path d="M0,22 Q-6,32 2,42" stroke="#9A8AAA" stroke-width="2.5" fill="none"/><ellipse cy="-8" rx="24" ry="29" fill="' + c + '" stroke="' + dark(c) + '" stroke-width="3"/><path d="M-5,24 L5,24 L0,18 Z" fill="' + dark(c) + '"/>' + shine(-9, -18, 6, 9); }
  };
  /* Every candy a pack can use, by id, with its picture name in art/cookies/ */
  var CANDIES = {
    'gumdrop-red': ['gumdrop', '#E8414F'], 'gumdrop-green': ['gumdrop', '#3FAE5C'], 'peppermint': ['peppermint'], 'candycane': ['candycane'],
    'wafer': ['wafer'], 'marshmallow': ['marshmallow'], 'tree': ['tree'], 'star-gold': ['star', '#FFD23F'], 'gumball-blue': ['gumball', '#38B6FF'],
    'heart-pink': ['heartcandy', '#FFC2DD'], 'heart-mint': ['heartcandy', '#C7F0D8'], 'heart-lemon': ['heartcandy', '#FFF0A8'], 'rose': ['rose'],
    'strawberry': ['strawberry'], 'chocdrop': ['chocdrop'], 'gumball-pink': ['gumball', '#FF6FAE'], 'cherry': ['cherry'],
    'coin': ['coin'], 'rainbow': ['rainbow'], 'clover': ['clovercandy'], 'cloud': ['cloud'],
    'jellybean-pink': ['jellybean', '#FF8FC8'], 'jellybean-purple': ['jellybean', '#B98CF2'], 'jellybean-yellow': ['jellybean', '#FFE35A'],
    'flower-pink': ['sugarflower', '#FFB3D9'], 'flower-white': ['sugarflower', '#FFFFFF'], 'egg-blue': ['minegg', '#9FD8FF'], 'butterfly': ['butterfly', '#C7A6FF'],
    'carrot': ['carrot'], 'ladybug': ['ladybug'],
    'star-red': ['star', '#E8414F'], 'star-blue': ['star', '#2F6FE0'], 'sun': ['sun'], 'shell': ['shell'], 'lemon': ['lemon'], 'blueberry': ['blueberry'],
    'candycorn': ['candycorn'], 'pumpkin': ['pumpkin'], 'eye': ['eye'], 'bat': ['bat'], 'moon': ['moon'], 'ghost': ['ghostmallow'],
    'leaf-red': ['leaf', '#D94A3A'], 'leaf-orange': ['leaf', '#F59A3E'], 'acorn': ['acorn'], 'apple': ['apple'], 'pecan': ['pecan'], 'sunflower': ['sunflower'], 'caramel': ['caramel'],
    'candle-pink': ['candle', '#FF8FC8'], 'candle-blue': ['candle', '#7FD3FF'], 'gumball-yellow': ['gumball', '#FFD23F'], 'present': ['present', '#B98CF2'], 'balloon': ['balloon', '#E8414F']
  };
  function candyDrawn(id) { var c = CANDIES[id] || CANDIES['star-gold']; return CANDY_DRAW[c[0]](c[1]); }
  function candy(id, box) { return has('candy-' + id) ? img('candy-' + id, box || 90) : candyDrawn(id); }

  /* ---------- Packs (season sets). All are free and open. ---------- */
  var RAINBOW = ['#FF4FA3', '#FFD23F', '#38B6FF', '#2ED39A', '#9B6BFF', '#FF8A3D'];
  var PACKS = [
    { id: 'winter', months: [12, 1], bg: '#FFE6E6', ring: '#E8414F',
      shapes: ['house', 'kid', 'tree', 'star', 'mitten'], doughs: ['gingerbread', 'sugar', 'chocolate'],
      frostings: ['#FFFFFF', '#E8414F', '#3FAE5C', '#BFE8FF', '#FFD23F', '#8A5236'],
      sprinkles: [{ k: 'dot', colors: ['#FFFFFF', '#F2F7FF'] }, { k: 'rod', colors: ['#E8414F', '#3FAE5C', '#FFFFFF'] }, { k: 'snow', colors: ['#FFFFFF', '#BFE8FF'] }, { k: 'pearl', colors: ['#F6C548', '#E3E7EE'] }],
      candies: ['gumdrop-red', 'gumdrop-green', 'peppermint', 'candycane', 'wafer', 'marshmallow', 'tree', 'star-gold', 'gumball-blue'] },
    { id: 'hearts', months: [2], bg: '#FFE3F1', ring: '#FF4FA3',
      shapes: ['heart', 'envelope', 'bear', 'scallop'], doughs: ['strawberry', 'redvelvet', 'vanilla'],
      frostings: ['#FF8FC8', '#E8414F', '#FFFFFF', '#C7A6FF', '#FF4FA3', '#FFC3A6'],
      sprinkles: [{ k: 'heart', colors: ['#E8414F', '#FF8FC8', '#FFFFFF'] }, { k: 'rod', colors: ['#FF4FA3', '#E8414F', '#FFFFFF', '#FFB3D9'] }, { k: 'pearl', colors: ['#FFFFFF', '#FFD1E8'] }, { k: 'sugar', colors: ['#FF8FC8', '#FFFFFF', '#FF4FA3'] }],
      candies: ['heart-pink', 'heart-mint', 'heart-lemon', 'rose', 'strawberry', 'chocdrop', 'gumball-pink', 'cherry'] },
    { id: 'lucky', months: [3], bg: '#E3F8E6', ring: '#3FBF6A',
      shapes: ['shamrock', 'hat', 'rainbow', 'coin'], doughs: ['mint', 'vanilla', 'chocolate'],
      frostings: ['#3FBF6A', '#9BE8B8', '#FFFFFF', '#FFD23F', '#7FD3FF', '#B8F08A'],
      sprinkles: [{ k: 'clover', colors: ['#3FBF6A', '#9BE8B8', '#1E8E4A'] }, { k: 'rod', colors: RAINBOW }, { k: 'pearl', colors: ['#F6C548', '#FFE07A'] }, { k: 'sugar', colors: ['#3FBF6A', '#B8F08A', '#FFFFFF'] }],
      candies: ['coin', 'rainbow', 'clover', 'cloud', 'gumdrop-green', 'star-gold'] },
    { id: 'spring', months: [4, 5], bg: '#FFF6DA', ring: '#FFB020',
      shapes: ['egg', 'bunny', 'chick', 'carrot', 'flower'], doughs: ['lemon', 'vanilla', 'strawberry'],
      frostings: ['#FFC2DD', '#FFE680', '#A8F0C8', '#D6C2FF', '#BFE3FF', '#FFFFFF'],
      sprinkles: [{ k: 'dot', colors: ['#FFC2DD', '#FFE680', '#A8F0C8', '#D6C2FF', '#BFE3FF'] }, { k: 'flower', colors: ['#FFFFFF', '#FFC2DD', '#FFE680'] }, { k: 'rod', colors: ['#FFC2DD', '#D6C2FF', '#BFE3FF', '#FFFFFF'] }, { k: 'sugar', colors: ['#FFE35A', '#FFFFFF'] }],
      candies: ['jellybean-pink', 'jellybean-purple', 'jellybean-yellow', 'flower-pink', 'flower-white', 'egg-blue', 'butterfly', 'carrot', 'ladybug'] },
    { id: 'summer', months: [6, 7, 8], bg: '#E2F2FF', ring: '#2F6FE0',
      shapes: ['star', 'popsicle', 'sun', 'sunflower', 'watermelon'], doughs: ['lemon', 'blueberry', 'sugar'],
      frostings: ['#E8414F', '#FFFFFF', '#2F6FE0', '#FF6F8E', '#A6E35A', '#FFD23F'],
      sprinkles: [{ k: 'star', colors: ['#E8414F', '#FFFFFF', '#2F6FE0'] }, { k: 'rod', colors: ['#E8414F', '#FFFFFF', '#2F6FE0'] }, { k: 'dot', colors: RAINBOW }, { k: 'sugar', colors: ['#7FD3FF', '#FFFFFF'] }],
      candies: ['cherry', 'star-red', 'star-blue', 'sun', 'shell', 'lemon', 'blueberry'] },
    { id: 'spooky', months: [10], bg: '#F1E6FF', ring: '#9B6BFF',
      shapes: ['pumpkin', 'ghost', 'bat', 'moon'], doughs: ['pumpkin', 'chocolate', 'sugar'],
      frostings: ['#FF9A3C', '#9B6BFF', '#9BE04A', '#FFFFFF', '#4A3A5A', '#FFE07A'],
      sprinkles: [{ k: 'rod', colors: ['#FF9A3C', '#9B6BFF', '#4A3A5A', '#9BE04A'] }, { k: 'dot', colors: ['#9B6BFF', '#9BE04A'] }, { k: 'sugar', colors: ['#FF9A3C', '#FFD23F'] }, { k: 'star', colors: ['#FFD23F', '#FFE98A'] }],
      candies: ['candycorn', 'pumpkin', 'eye', 'bat', 'moon', 'ghost'] },
    { id: 'harvest', months: [9, 11], bg: '#FFEBD9', ring: '#F59A3E',
      shapes: ['leaf', 'acorn', 'apple', 'pie'], doughs: ['maple', 'cinnamon', 'caramelapple'],
      frostings: ['#F59A3E', '#D9A055', '#FFF1D6', '#D94A3A', '#FFD23F', '#7A4428'],
      sprinkles: [{ k: 'leaf', colors: ['#D94A3A', '#F59A3E', '#FFD23F'] }, { k: 'sugar', colors: ['#B5732E', '#E8C28A'] }, { k: 'dot', colors: ['#D94A3A', '#F59A3E', '#FFD23F', '#8DB84A'] }, { k: 'rod', colors: ['#5A2F1B', '#7A4428', '#3E1E10'] }],
      candies: ['leaf-red', 'leaf-orange', 'acorn', 'apple', 'pecan', 'sunflower', 'caramel'] },
    { id: 'party', months: [], bg: '#FFF0FA', ring: '#B98CF2',
      shapes: ['balloon', 'present', 'cake', 'scallop'], doughs: ['funfetti', 'chocolate', 'strawberry'],
      frostings: ['#FF8FC8', '#7FD3FF', '#FFE07A', '#C7A6FF', '#9BE8B8', '#FFFFFF'],
      sprinkles: [{ k: 'rod', colors: RAINBOW }, { k: 'disc', colors: RAINBOW }, { k: 'star', colors: ['#FFD23F', '#FFE98A', '#F6B71C'] }, { k: 'dot', colors: RAINBOW }],
      candies: ['candle-pink', 'candle-blue', 'gumball-yellow', 'present', 'balloon', 'cherry', 'star-gold'] }
  ];
  function pack(id) { for (var i = 0; i < PACKS.length; i++) if (PACKS[i].id === id) return PACKS[i]; return PACKS[0]; }
  function packForMonth(m) { for (var i = 0; i < PACKS.length; i++) if (PACKS[i].months.indexOf(m) >= 0) return PACKS[i].id; return 'winter'; }

  /* ---------- Seeded random, so a cookie always draws the same way ---------- */
  function rng(seed) { var s = 0; for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) % 233280; s = s || 7; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  /* ---------- The cookie ----------
     look = { pack, shape, dough, spread: [{c, p:[x,y,...]} or {c, f:1}], pipes: [{c, w, p:[...]}],
              sprinkles: [{x, y, r, c, k}], candies: [{t, x, y, r}] }
     Cookie space is centred on 0,0 and about 500 wide. uid keeps clip ids unique on a page. */
  function pts(p) { var d = ''; for (var i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + p[i] + ',' + p[i + 1] + ' '; return d; }
  function spreadEl(s) {
    if (s.f) return '<rect x="-260" y="-260" width="520" height="520" fill="' + s.c + '"/><ellipse cx="-70" cy="-90" rx="150" ry="90" fill="#FFFFFF" opacity=".18"/>';
    var d = pts(s.p), w = s.w || 110;
    if (s.p.length === 2) return '<circle cx="' + s.p[0] + '" cy="' + s.p[1] + '" r="' + w / 2 + '" fill="' + s.c + '"/><circle cx="' + (s.p[0] - 12) + '" cy="' + (s.p[1] - 14) + '" r="' + w / 5 + '" fill="#FFFFFF" opacity=".2"/>';
    return '<path d="' + d + '" stroke="' + s.c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path transform="translate(-10 -12)" d="' + d + '" stroke="#FFFFFF" stroke-opacity=".2" stroke-width="' + (w * .3) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  }
  function pipeEl(s) {
    var w = s.w || 14;
    if (s.p.length === 2) return '<circle cx="' + s.p[0] + '" cy="' + s.p[1] + '" r="' + w * .75 + '" fill="' + s.c + '" stroke="' + dark(s.c, .18) + '" stroke-width="1.5"/><circle cx="' + (s.p[0] - w * .25) + '" cy="' + (s.p[1] - w * .25) + '" r="' + w * .25 + '" fill="#FFFFFF" opacity=".55"/>';
    var d = pts(s.p);
    return '<path d="' + d + '" stroke="' + dark(s.c, .22) + '" stroke-width="' + (w + 3) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="' + d + '" stroke="' + s.c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path transform="translate(' + (-w * .18) + ' ' + (-w * .2) + ')" d="' + d + '" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="' + Math.max(2, w * .28) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  }
  function candyEl(c) { return '<g transform="translate(' + c.x + ' ' + c.y + ') rotate(' + (c.r || 0) + ') scale(' + (c.s || 1) + ')">' + candy(c.t) + '</g>'; }
  function cookie(look, uid) {
    var sh = SHAPES[look.shape] || SHAPES.star, dg = DOUGHS[look.dough] || DOUGHS.sugar;
    var parts = sh.parts, ck = 'ck-' + uid, fr = 'fr-' + uid;
    var o = '<defs><clipPath id="' + ck + '">' + parts.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</clipPath>' +
      '<clipPath id="' + fr + '">' + parts.map(function (d) { return '<path transform="scale(.91)" d="' + d + '"/>'; }).join('') + '</clipPath>' +
      '<radialGradient id="dsh-' + uid + '" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".28"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#3A1A0A" stop-opacity=".22"/></radialGradient></defs>';
    o += '<g transform="translate(8 16)" fill="#5A2A3A" opacity=".16">' + parts.map(function (d) { return '<path d="' + d + '" stroke="#5A2A3A" stroke-width="20" stroke-linejoin="round"/>'; }).join('') + '</g>';
    o += '<g>' + parts.map(function (d) { return '<path d="' + d + '" fill="' + dg.edge + '" stroke="' + dg.edge + '" stroke-width="20" stroke-linejoin="round"/>'; }).join('') + '</g>';
    o += '<g>' + parts.map(function (d) { return '<path d="' + d + '" fill="' + dg.fill + '"/>'; }).join('') + '</g>';
    var tex = '', r = rng(look.shape + look.dough);
    for (var i = 0; i < 70; i++) {
      var x = f(r() * 480 - 240), y = f(r() * 480 - 240);
      if (dg.speck.length) tex += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f(3 + r() * 4) + '" ry="' + f(2 + r() * 3) + '" fill="' + dg.speck[i % dg.speck.length] + '" opacity=".85"/>';
      else if (i % 2) tex += '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="' + dg.edge + '" opacity=".35"/>';
    }
    tex += '<rect x="-260" y="-260" width="520" height="520" fill="url(#dsh-' + uid + ')"/>';
    if (sh.lines) tex += '<path d="' + sh.lines + '" stroke="' + dg.edge + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".7"/>';
    o += '<g clip-path="url(#' + ck + ')">' + tex + '</g>';
    o += '<g clip-path="url(#' + fr + ')" id="sp-' + uid + '">' + (look.spread || []).map(spreadEl).join('') + '</g>';
    o += '<g clip-path="url(#' + ck + ')" id="pi-' + uid + '">' + (look.pipes || []).map(pipeEl).join('') + '</g>';
    o += '<g clip-path="url(#' + ck + ')" id="sk-' + uid + '">' + (look.sprinkles || []).map(sprinkle).join('') + '</g>';
    o += '<g id="ca-' + uid + '">' + (look.candies || []).map(candyEl).join('') + '</g>';
    o += '<g id="hit-' + uid + '" fill="#000000" opacity="0" pointer-events="none">' + parts.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>';
    return o;
  }

  /* A ready-made decorated sample for menus, so every pack shows what it can be */
  function sample(packId, shape) {
    var pk = pack(packId), r = rng(packId + (shape || ''));
    var look = { pack: packId, shape: shape || pk.shapes[0], dough: pk.doughs[0], spread: [{ c: pk.frostings[0], f: 1 }], pipes: [], sprinkles: [], candies: [] };
    if (look.shape === 'house') look.spread = [{ c: '#FFFFFF', w: 80, p: [-200, -30, 0, -226, 220, -30] }];
    var set = pk.sprinkles[0];
    for (var i = 0; i < 36; i++) {
      var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 150;
      look.sprinkles.push({ x: f(Math.cos(a) * d), y: f(Math.sin(a) * d), r: Math.round(r() * 180), c: set.colors[i % set.colors.length], k: set.k });
    }
    look.pipes.push({ c: pk.frostings[1], w: 14, p: [-150, 150, -75, 120, 0, 150, 75, 120, 150, 150] });
    look.candies.push({ t: pk.candies[0], x: 0, y: -10, r: 0, s: 1.2 });
    return look;
  }

  /* ---------- Buttons and icons ---------- */
  function swatchFrost(c) { return '<circle r="38" fill="' + c + '" stroke="' + dark(c, .2) + '" stroke-width="4"/><path d="M-30,-6 Q-14,-26 0,-10 Q14,-30 30,-8" stroke="#FFFFFF" stroke-width="6" stroke-opacity=".55" fill="none" stroke-linecap="round"/>'; }
  function swatchDough(id) { var d = DOUGHS[id]; return '<path d="' + scallop(10, 32, 10) + '" fill="' + d.fill + '" stroke="' + d.edge + '" stroke-width="5" stroke-linejoin="round"/>' + (d.speck.length ? [[-12, -8], [10, -12], [0, 12], [14, 10], [-14, 12]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + d.speck[i % d.speck.length] + '"/>'; }).join('') : ''); }
  function shaker(set) {
    var o = '<rect x="-26" y="-24" width="52" height="64" rx="12" fill="#FFFFFF" stroke="#C9B8D6" stroke-width="4"/><rect x="-28" y="-40" width="56" height="20" rx="8" fill="#FF9FCF" stroke="#D978B4" stroke-width="4"/>';
    o += '<circle cx="-10" cy="-30" r="3" fill="#FFFFFF"/><circle cx="0" cy="-30" r="3" fill="#FFFFFF"/><circle cx="10" cy="-30" r="3" fill="#FFFFFF"/>';
    var r = rng(set.k + set.colors.join(''));
    var inner = '';
    for (var i = 0; i < 16; i++) inner += sprinkle({ x: f(r() * 26 - 13), y: f(r() * 40 - 8), r: Math.round(r() * 180), c: set.colors[i % set.colors.length], k: set.k });
    return o + '<g transform="scale(.9)">' + inner + '</g>';
  }
  function tip(w) { return '<path d="M-30,-34 L30,-34 L8,22 L-8,22 Z" fill="#FFFFFF" stroke="#C9B8D6" stroke-width="4" stroke-linejoin="round"/><path d="M-6,22 L6,22 L3,34 L-3,34 Z" fill="#B9C2CF"/><circle cy="' + (36 + w / 2) + '" r="' + (w / 2 + 1) + '" fill="#FF8FC8"/>'; }
  var STEP_DRAW = {
    dough: '<rect x="-40" y="-12" width="80" height="24" rx="12" fill="#E8B878" stroke="#B5803E" stroke-width="4"/><rect x="-50" y="-6" width="14" height="12" rx="5" fill="#C98A52"/><rect x="36" y="-6" width="14" height="12" rx="5" fill="#C98A52"/><path d="M-26,-12 V12 M0,-12 V12 M26,-12 V12" stroke="#D9A055" stroke-width="2"/>',
    spread: '<path d="M-36,30 L4,-10" stroke="#8A5A2E" stroke-width="12" stroke-linecap="round"/><path d="M0,-6 L28,-36 Q40,-44 40,-30 L12,4 Z" fill="#D7DEE8" stroke="#8E99A8" stroke-width="3"/><path d="M-40,40 Q-20,26 0,40 Q20,26 40,40" stroke="#FF8FC8" stroke-width="10" fill="none" stroke-linecap="round"/>',
    pipe: '<path d="M-30,-40 L30,-40 L8,24 L-8,24 Z" fill="#FFB3D9" stroke="#D978B4" stroke-width="4" stroke-linejoin="round"/><path d="M-6,24 L6,24 L2,36 L-2,36 Z" fill="#B9C2CF"/><path d="M-20,-40 Q0,-50 20,-40" stroke="#FFFFFF" stroke-width="5" fill="none"/><path d="M-34,44 Q-17,34 0,44 Q17,54 34,44" stroke="#FF6FAE" stroke-width="5" fill="none" stroke-linecap="round"/>',
    sprinkle: shaker({ k: 'rod', colors: RAINBOW }),
    candy: '<path d="M-36,-6 L36,-6 L30,40 L-30,40 Z" fill="#E6F6FF" stroke="#8FBCD9" stroke-width="4" stroke-linejoin="round"/><g transform="translate(-14 4) scale(.4)">' + CANDY_DRAW.gumdrop('#E8414F') + '</g><g transform="translate(14 8) scale(.4)">' + CANDY_DRAW.peppermint() + '</g><g transform="translate(0 26) scale(.4)">' + CANDY_DRAW.gumball('#FFD23F') + '</g><g transform="translate(4 -22) scale(.5)">' + CANDY_DRAW.star('#FFD23F') + '</g>',
    shelf: '<rect x="-44" y="4" width="88" height="10" rx="4" fill="#C98A52" stroke="#8A5226" stroke-width="3"/><circle cx="-22" cy="-12" r="16" fill="#F3CC86" stroke="#CF9748" stroke-width="3"/><circle cx="-22" cy="-12" r="9" fill="#FF8FC8"/><circle cx="18" cy="-14" r="18" fill="#B9733A" stroke="#86491E" stroke-width="3"/><circle cx="18" cy="-14" r="10" fill="#FFFFFF"/><path d="M-34,14 V36 M34,14 V36" stroke="#8A5226" stroke-width="6" stroke-linecap="round"/>',
    undo: '<path d="M-24,-8 A28,28 0 1,1 -10,26" stroke="#7A5C8E" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-40,-20 L-22,-4 L-8,-26 Z" fill="#7A5C8E" stroke="#7A5C8E" stroke-width="4" stroke-linejoin="round"/>',
    sponge: '<rect x="-36" y="-24" width="72" height="48" rx="14" fill="#FFE07A" stroke="#E0A100" stroke-width="4"/><circle cx="-14" cy="-6" r="5" fill="#E0B400"/><circle cx="10" cy="8" r="6" fill="#E0B400"/><circle cx="18" cy="-10" r="4" fill="#E0B400"/><circle cx="-30" cy="-30" r="8" fill="#BFE8FF" stroke="#8FC7E8" stroke-width="2"/><circle cx="30" cy="-34" r="6" fill="#BFE8FF" stroke="#8FC7E8" stroke-width="2"/>'
  };
  function step(id) { return icon('step-' + id, STEP_DRAW[id]); }
  function badge(pk) {
    if (has('pack-' + pk.id)) return img('pack-' + pk.id, 230);
    return '<circle r="108" fill="' + pk.bg + '" stroke="#FFFFFF" stroke-width="10"/><circle r="108" fill="none" stroke="' + pk.ring + '" stroke-width="5" stroke-dasharray="14 10"/>' +
      '<g transform="scale(.34)">' + cookie(sample(pk.id), 'badge-' + pk.id) + '</g>';
  }

  /* ---------- Backgrounds (stage is 1000 x 800) ---------- */
  function bg(name, drawn) { return has(name) ? '<image href="' + path(name) + '" x="0" y="0" width="1000" height="800" preserveAspectRatio="xMidYMid slice"/>' : drawn; }
  function shop() {
    var o = '<rect x="0" y="0" width="1000" height="800" fill="#FFF1E2"/>';
    for (var x = 0; x < 1000; x += 80) o += '<rect x="' + x + '" y="0" width="40" height="800" fill="#FFE6D2"/>';
    o += '<path d="M0,0 H1000 V70 Q975,100 950,70 Q925,100 900,70 Q875,100 850,70 Q825,100 800,70 Q775,100 750,70 Q725,100 700,70 Q675,100 650,70 Q625,100 600,70 Q575,100 550,70 Q525,100 500,70 Q475,100 450,70 Q425,100 400,70 Q375,100 350,70 Q325,100 300,70 Q275,100 250,70 Q225,100 200,70 Q175,100 150,70 Q125,100 100,70 Q75,100 50,70 Q25,100 0,70 Z" fill="#FF8FC8"/>';
    o += '<rect x="20" y="372" width="960" height="22" rx="10" fill="#C98A52"/><rect x="20" y="710" width="960" height="22" rx="10" fill="#C98A52"/>';
    return bg('bg-packs', o);
  }
  function table() {
    var o = '<rect x="0" y="0" width="1000" height="800" fill="#FFF4E8"/>';
    for (var y = 0; y < 800; y += 100) for (var x = 0; x < 1000; x += 100) if ((x + y) / 100 % 2 === 0) o += '<rect x="' + x + '" y="' + y + '" width="100" height="100" fill="#FFE3EE"/>';
    o += '<ellipse cx="500" cy="420" rx="380" ry="345" fill="#FFFFFF" stroke="#E9DDF2" stroke-width="8"/><ellipse cx="500" cy="420" rx="340" ry="305" fill="none" stroke="#F3EAF8" stroke-width="6"/>';
    return bg('bg-table', o);
  }
  function sheet() {
    var o = '<rect x="0" y="0" width="1000" height="800" fill="#FFF4E8"/>';
    for (var y = 0; y < 800; y += 100) for (var x = 0; x < 1000; x += 100) if ((x + y) / 100 % 2 === 0) o += '<rect x="' + x + '" y="' + y + '" width="100" height="100" fill="#FFE3EE"/>';
    o += '<rect x="40" y="110" width="920" height="620" rx="36" fill="#C8CFD9" stroke="#9AA4B3" stroke-width="8"/><rect x="64" y="134" width="872" height="572" rx="24" fill="#DCE2EA"/>';
    return bg('bg-sheet', o);
  }
  function shelf() {
    var o = '<rect x="0" y="0" width="1000" height="800" fill="#FFF1E2"/><rect x="30" y="20" width="940" height="760" rx="30" fill="#E8B878" stroke="#B5803E" stroke-width="10"/>' +
      '<rect x="56" y="44" width="888" height="712" rx="18" fill="#FFE9CC"/>';
    [262, 500, 738].forEach(function (y) { o += '<rect x="44" y="' + y + '" width="912" height="22" rx="8" fill="#C98A52" stroke="#8A5226" stroke-width="4"/>'; });
    o += '<path d="M60,48 H940 V96 Q917,120 894,96 Q871,120 848,96 Q825,120 802,96 Q779,120 756,96 Q733,120 710,96 Q687,120 664,96 Q641,120 618,96 Q595,120 572,96 Q549,120 526,96 Q503,120 480,96 Q457,120 434,96 Q411,120 388,96 Q365,120 342,96 Q319,120 296,96 Q273,120 250,96 Q227,120 204,96 Q181,120 158,96 Q135,120 112,96 Q89,120 60,96 Z" fill="#9BE8B8" opacity=".9"/>';
    return bg('bg-shelf', o);
  }

  /* Every PNG the game will use when it is there */
  function files() {
    var out = ['bg-packs', 'bg-table', 'bg-sheet', 'bg-shelf', 'card-cookies'];
    Object.keys(STEP_DRAW).forEach(function (k) { out.push('step-' + k); });
    PACKS.forEach(function (p) { out.push('pack-' + p.id); });
    Object.keys(CANDIES).forEach(function (k) { out.push('candy-' + k); });
    return out.map(path);
  }

  window.Cookies = {
    DOUGHS: DOUGHS, SHAPES: SHAPES, PACKS: PACKS, CANDIES: CANDIES, pack: pack, packForMonth: packForMonth,
    cookie: cookie, sample: sample, sprinkle: sprinkle, spreadEl: spreadEl, pipeEl: pipeEl, candyEl: candyEl, candy: candy, candyDrawn: candyDrawn,
    swatchFrost: swatchFrost, swatchDough: swatchDough, shaker: shaker, tip: tip, step: step, badge: badge, icon: icon,
    shop: shop, table: table, sheet: sheet, shelf: shelf, files: files, path: path, has: has, dark: dark, light: light
  };
})();
