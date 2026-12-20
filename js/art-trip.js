/* Art for Wander Wagon (the family trip game).
   Every picture has a key. If art/trip/<key>.png exists (made in ChatGPT from the
   art brief), the game shows that PNG. If it doesn't, the game draws the placeholder
   below. So new PNGs can be dropped in one at a time with no code change. */
(function () {
  'use strict';
  var BASE = 'art/trip/';
  var have = {};
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- Small drawing helpers ---------- */
  function srand(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function cloud(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="10" rx="80" ry="26" fill="#FFFFFF"/>' +
      '<circle cx="-34" cy="-2" r="30" fill="#FFFFFF"/><circle cx="8" cy="-16" r="40" fill="#FFFFFF"/><circle cx="46" cy="2" r="26" fill="#FFFFFF"/>' +
      '<ellipse cx="0" cy="24" rx="70" ry="10" fill="#DCEFFF" opacity=".7"/></g>';
  }
  function tree(x, y, s, c) {
    c = c || '#4CC46B';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-9" y="-60" width="18" height="62" rx="6" fill="#A0673A"/>' +
      '<circle cx="0" cy="-92" r="46" fill="' + c + '"/><circle cx="-34" cy="-64" r="30" fill="' + c + '"/><circle cx="34" cy="-64" r="30" fill="' + c + '"/>' +
      '<circle cx="-14" cy="-108" r="18" fill="#FFFFFF" opacity=".22"/></g>';
  }
  function palm(x, y, s, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' +
      '<path d="M-8 0 C-2 -80 10 -160 34 -230 L50 -226 C30 -160 18 -80 14 0 Z" fill="#C98A4E"/>' +
      '<path d="M18 -40 L36 -38 M14 -90 L30 -88 M20 -140 L38 -138 M28 -190 L44 -186" stroke="#A46A36" stroke-width="5" stroke-linecap="round"/>' +
      '<g fill="#3FBF6A"><path d="M42 -232 C0 -270 -60 -260 -90 -220 C-50 -240 -10 -236 42 -232 Z"/>' +
      '<path d="M42 -232 C90 -272 150 -258 170 -214 C130 -238 90 -238 42 -232 Z"/>' +
      '<path d="M42 -232 C20 -200 -20 -170 -40 -130 C0 -170 24 -196 42 -232 Z"/>' +
      '<path d="M42 -232 C70 -200 110 -176 126 -134 C90 -170 64 -200 42 -232 Z"/>' +
      '<path d="M42 -232 C30 -280 50 -310 80 -322 C60 -290 54 -260 42 -232 Z"/></g>' +
      '<circle cx="34" cy="-226" r="10" fill="#8A5A2E"/><circle cx="50" cy="-222" r="10" fill="#8A5A2E"/></g>';
  }
  function flowers(seed, n, x0, x1, y0, y1) {
    var R = srand(seed), out = '', cols = ['#FF6FAE', '#FFD23F', '#FFFFFF', '#B98CF2', '#FF9A5C'];
    for (var i = 0; i < n; i++) {
      var x = r1(x0 + R() * (x1 - x0)), y = r1(y0 + R() * (y1 - y0)), c = cols[i % cols.length];
      out += '<g transform="translate(' + x + ' ' + y + ')"><circle cx="-5" cy="0" r="5" fill="' + c + '"/><circle cx="5" cy="0" r="5" fill="' + c + '"/><circle cx="0" cy="-5" r="5" fill="' + c + '"/><circle cx="0" cy="5" r="5" fill="' + c + '"/><circle r="3.5" fill="#FFB020"/></g>';
    }
    return out;
  }
  function star5(r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(r1(Math.cos(a) * rr) + ' ' + r1(Math.sin(a) * rr)); }
    return 'M' + p.join(' L') + ' Z';
  }
  function sky(top, bot) {
    return '<defs><linearGradient id="tp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + bot + '"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="1200" height="800" fill="url(#tp-sky)"/>';
  }
  function sun(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="90" fill="#FFF3B0" opacity=".55"/><circle cx="' + x + '" cy="' + y + '" r="58" fill="#FFD84D"/><circle cx="' + (x - 18) + '" cy="' + (y - 18) + '" r="18" fill="#FFFFFF" opacity=".45"/>';
  }

  /* Gradients the scenes share. Added once to the main stage. */
  var DEFS = '<defs>' +
    '<linearGradient id="tp-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1FA8E0"/><stop offset="1" stop-color="#7FE0F5"/></linearGradient>' +
    '<linearGradient id="tp-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBB5"/><stop offset="1" stop-color="#F5C46A"/></linearGradient>' +
    '<linearGradient id="tp-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8EA8C"/><stop offset="1" stop-color="#5FC463"/></linearGradient>' +
    '<linearGradient id="tp-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FE3F2"/><stop offset="1" stop-color="#22B3DA"/></linearGradient>' +
    '<linearGradient id="tp-jet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9FE9FF" stop-opacity=".7"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset="1" stop-color="#9FE9FF" stop-opacity=".7"/></linearGradient>' +
    '<radialGradient id="tp-bubble" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".3" stop-color="#E6F7FF" stop-opacity=".25"/><stop offset=".75" stop-color="#C9B6FF" stop-opacity=".25"/><stop offset="1" stop-color="#FF9FD0" stop-opacity=".7"/></radialGradient>' +
    '<radialGradient id="tp-flame" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#FFFBD0"/><stop offset=".4" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF6A3D"/></radialGradient>' +
    '<linearGradient id="tp-tube" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9FD0"/><stop offset="1" stop-color="#FF5FA8"/></linearGradient>' +
    '</defs>';

  /* ---------- Backgrounds (1200 x 800, the PNGs are 1536 x 1024) ---------- */
  var BG = {
    'bg-map': function () {
      return '<rect width="1200" height="800" fill="url(#tp-grass)"/>' +
        '<ellipse cx="200" cy="120" rx="320" ry="140" fill="#B8EE9C" opacity=".6"/><ellipse cx="1000" cy="720" rx="360" ry="150" fill="#4FB55A" opacity=".35"/>' +
        '<ellipse cx="1080" cy="470" rx="90" ry="48" fill="#5FD0F0"/><ellipse cx="1060" cy="460" rx="40" ry="12" fill="#FFFFFF" opacity=".5"/>' +
        tree(60, 300, .7) + tree(330, 90, .55, '#3FB45E') + tree(560, 760, .7) + tree(860, 90, .5) + tree(1150, 160, .6, '#3FB45E') + tree(770, 760, .55) + tree(40, 560, .5) +
        flowers(7, 40, 20, 1180, 40, 780);
    },
    'bg-beach': function () {
      var waves = '';
      for (var i = 0; i < 14; i++) waves += '<path d="M' + (i * 90 - 20) + ' 455 q 45 -26 90 0" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>';
      return sky('#7FD0FF', '#DDF6FF') + sun(1040, 110) + cloud(260, 120, .9) + cloud(700, 80, .7) +
        '<rect x="0" y="300" width="1200" height="170" fill="url(#tp-sea)"/>' + waves +
        '<path d="M0 470 Q 300 430 600 470 T 1200 465 V800 H0 Z" fill="url(#tp-sand)"/>' +
        '<path d="M0 470 Q 300 430 600 470 T 1200 465" stroke="#FFFFFF" stroke-width="10" fill="none" opacity=".7"/>' +
        palm(70, 560, .95) + palm(1170, 520, .7, true) +
        '<g transform="translate(560 520)"><rect x="-4" y="-150" width="8" height="160" fill="#FFFFFF"/><path d="M-110 -140 Q0 -230 110 -140 Z" fill="#FF6FAE"/><path d="M-40 -140 Q0 -230 40 -140 Z" fill="#FFFFFF"/></g>';
    },
    'bg-waterpark': function () {
      var tiles = '';
      for (var i = 0; i < 25; i++) tiles += '<rect x="' + (i * 50) + '" y="600" width="48" height="16" fill="' + (i % 2 ? '#FFFFFF' : '#8FE3F5') + '"/>';
      return sky('#86D6FF', '#E5F8FF') + sun(160, 100) + cloud(560, 110, .8) + cloud(980, 70, .6) +
        palm(1180, 560, .85, true) + palm(40, 520, .6) +
        '<rect x="0" y="520" width="1200" height="90" fill="#FFE6C2"/>' + tiles +
        '<rect x="0" y="616" width="1200" height="184" fill="url(#tp-pool)"/>' +
        '<path d="M60 680 q30 -10 60 0 M300 720 q30 -10 60 0 M540 690 q30 -10 60 0 M820 740 q30 -10 60 0 M1060 700 q30 -10 60 0" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>';
    },
    'bg-playground': function () {
      var fence = '';
      for (var i = 0; i < 24; i++) fence += '<path d="M' + (i * 52 + 6) + ' 520 v-60 l14 -14 l14 14 v60 z" fill="#FFFFFF"/>';
      return sky('#8FD8FF', '#E8F9FF') + sun(1060, 110) + cloud(300, 110, .9) + cloud(720, 70, .6) +
        '<ellipse cx="300" cy="520" rx="420" ry="90" fill="#7FD574"/><ellipse cx="950" cy="520" rx="420" ry="80" fill="#8FDD7E"/>' +
        tree(120, 470, .9) + tree(1080, 470, .85, '#3FB45E') + tree(820, 460, .6) +
        fence + '<rect x="0" y="480" width="1200" height="10" fill="#FFFFFF"/>' +
        '<rect x="0" y="520" width="1200" height="280" fill="url(#tp-grass)"/>' +
        '<ellipse cx="600" cy="690" rx="520" ry="80" fill="#F2D49A"/>' +
        flowers(3, 30, 0, 1200, 540, 790);
    },
    'bg-launchpad': function () {
      return sky('#FFB7CF', '#9FB4FF') + '<circle cx="980" cy="140" r="60" fill="#FFF3D6" opacity=".9"/>' +
        '<g fill="#FFFFFF" opacity=".8"><circle cx="160" cy="80" r="3"/><circle cx="420" cy="140" r="2.5"/><circle cx="700" cy="60" r="3"/><circle cx="1120" cy="260" r="2"/><circle cx="300" cy="250" r="2"/></g>' +
        '<path d="M0 560 Q 200 470 420 540 T 820 520 T 1200 540 V800 H0 Z" fill="#8E86D8"/>' +
        '<rect x="0" y="640" width="1200" height="160" fill="#A6D88A"/>' +
        '<rect x="560" y="660" width="440" height="40" rx="10" fill="#C9CEDA"/><rect x="560" y="660" width="440" height="12" rx="6" fill="#FFFFFF" opacity=".6"/>';
    },
    'bg-space': function () {
      var R = srand(42), st = '';
      for (var i = 0; i < 120; i++) st += '<circle cx="' + r1(R() * 1200) + '" cy="' + r1(R() * 800) + '" r="' + r1(1 + R() * 2.6) + '" fill="#FFFFFF" opacity="' + r1(.4 + R() * .6) + '"/>';
      return '<defs><linearGradient id="tp-space" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B1550"/><stop offset="1" stop-color="#3D2A8C"/></linearGradient></defs>' +
        '<rect width="1200" height="800" fill="url(#tp-space)"/>' +
        '<ellipse cx="300" cy="200" rx="300" ry="120" fill="#FF6FAE" opacity=".16"/><ellipse cx="900" cy="640" rx="360" ry="140" fill="#5FD0F0" opacity=".14"/>' + st;
    },
    'bg-themepark': function () {
      var flags = '', cols = ['#FF6FAE', '#FFD23F', '#5FD0F0', '#9BE38E', '#B98CF2'];
      for (var i = 0; i < 16; i++) flags += '<path d="M' + (i * 80) + ' ' + (40 + (i % 2) * 6) + ' l40 0 l-20 34 z" fill="' + cols[i % 5] + '"/>';
      return sky('#8ED7FF', '#FFF0F8') + cloud(220, 140, .8) + cloud(900, 120, .7) +
        '<path d="M0 40 Q 300 70 600 40 T 1200 40" stroke="#FFFFFF" stroke-width="3" fill="none"/>' + flags +
        '<g transform="translate(160 560)"><path d="M-120 0 L0 -150 L120 0 Z" fill="#FF6FAE"/><path d="M-60 0 L0 -150 L60 0 Z" fill="#FFFFFF"/><rect x="-120" y="0" width="240" height="80" fill="#FFE1F0"/></g>' +
        '<g transform="translate(1060 560)"><path d="M-110 0 L0 -140 L110 0 Z" fill="#5FD0F0"/><path d="M-50 0 L0 -140 L50 0 Z" fill="#FFFFFF"/><rect x="-110" y="0" width="220" height="80" fill="#E3F7FF"/></g>' +
        '<rect x="0" y="620" width="1200" height="180" fill="#FFE2A8"/><path d="M0 620 H1200" stroke="#F4C46A" stroke-width="6"/>';
    }
  };

  /* ---------- The family ---------- */
  var PEOPLE = {
    dad:     { s: 1.0, hr: 44, skin: '#E9B48A', hair: '#5A3A22', kind: 'dad' },
    mom:     { s: .95, hr: 44, skin: '#F3C9A4', hair: '#A8512E', kind: 'mom' },
    brother: { s: .78, hr: 50, skin: '#F2C6A0', hair: '#6B4428', kind: 'boy' },
    sister:  { s: .64, hr: 55, skin: '#F7D3B5', hair: '#F2C14E', kind: 'girl' }
  };
  /* Height on the stage in units, used to place things above heads */
  var HT = { dad: 290, mom: 274, brother: 230, sister: 196, pup: 128 };
  var OUT = {
    play: {
      dad: { top: '#2EC4B6', pants: '#C9A66B', shoe: '#5A3A22' },
      mom: { top: '#FF7A8A', pants: '#4D7BD9', shoe: '#FFFFFF' },
      brother: { top: '#4D8CFF', shorts: '#7E889C', shoe: '#FF5A5A' },
      sister: { dress: '#FF6FAE', shoe: '#B07CFF' }
    },
    swim: {
      dad: { trunks: '#FF9A3C' },
      mom: { suit: '#2BC8D8' },
      brother: { top: '#6BD46B', shorts: '#2E8B57' },
      sister: { suit: '#B07CFF', ruffle: true }
    },
    space: {
      dad: { trim: '#2EC4B6' }, mom: { trim: '#FF7A8A' }, brother: { trim: '#4D8CFF' }, sister: { trim: '#FF6FAE' }
    }
  };
  var INK = '#3A2A4A';

  function face(hr, cy, pose) {
    var ex = hr * .36, ey = cy + hr * .05, out = '';
    if (pose === 'cheer') {
      out += '<path d="M' + r1(-ex - hr * .13) + ' ' + r1(ey + 2) + ' q' + r1(hr * .13) + ' ' + r1(-hr * .2) + ' ' + r1(hr * .26) + ' 0 M' + r1(ex - hr * .13) + ' ' + r1(ey + 2) + ' q' + r1(hr * .13) + ' ' + r1(-hr * .2) + ' ' + r1(hr * .26) + ' 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    } else {
      [-ex, ex].forEach(function (x) {
        out += '<ellipse cx="' + r1(x) + '" cy="' + r1(ey) + '" rx="' + r1(hr * .13) + '" ry="' + r1(hr * .17) + '" fill="' + INK + '"/>' +
          '<circle cx="' + r1(x + hr * .04) + '" cy="' + r1(ey - hr * .06) + '" r="' + r1(hr * .05) + '" fill="#FFFFFF"/>';
      });
    }
    out += '<ellipse cx="' + r1(-hr * .58) + '" cy="' + r1(cy + hr * .32) + '" rx="' + r1(hr * .15) + '" ry="' + r1(hr * .09) + '" fill="#FF8FA3" opacity=".55"/>' +
      '<ellipse cx="' + r1(hr * .58) + '" cy="' + r1(cy + hr * .32) + '" rx="' + r1(hr * .15) + '" ry="' + r1(hr * .09) + '" fill="#FF8FA3" opacity=".55"/>';
    var my = cy + hr * .42, mw = hr * .28;
    if (pose === 'cheer') out += '<path d="M' + r1(-mw) + ' ' + r1(my - 4) + ' Q0 ' + r1(my + hr * .4) + ' ' + r1(mw) + ' ' + r1(my - 4) + ' Z" fill="#B3364F"/><ellipse cx="0" cy="' + r1(my + hr * .12) + '" rx="' + r1(mw * .5) + '" ry="' + r1(hr * .07) + '" fill="#FF8FA3"/>';
    else out += '<path d="M' + r1(-mw) + ' ' + r1(my) + ' Q0 ' + r1(my + hr * .22) + ' ' + r1(mw) + ' ' + r1(my) + '" stroke="#8A3A4A" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    return out;
  }
  function hairBack(p, cy) {
    var hr = p.hr;
    if (p.kind === 'mom') return '<path d="M' + r1(-hr * 1.15) + ' ' + r1(cy) + ' Q' + r1(-hr * 1.35) + ' ' + r1(cy + hr * 1.6) + ' ' + r1(-hr * .7) + ' ' + r1(cy + hr * 1.9) + ' L' + r1(hr * .7) + ' ' + r1(cy + hr * 1.9) + ' Q' + r1(hr * 1.35) + ' ' + r1(cy + hr * 1.6) + ' ' + r1(hr * 1.15) + ' ' + r1(cy) + ' A' + r1(hr * 1.15) + ' ' + r1(hr * 1.2) + ' 0 0 0 ' + r1(-hr * 1.15) + ' ' + r1(cy) + ' Z" fill="' + p.hair + '"/>';
    if (p.kind === 'girl') {
      var out = '';
      [-1, 1].forEach(function (d) {
        out += '<ellipse cx="' + r1(d * hr * 1.12) + '" cy="' + r1(cy + hr * .35) + '" rx="' + r1(hr * .38) + '" ry="' + r1(hr * .55) + '" fill="' + p.hair + '"/>' +
          '<g transform="translate(' + r1(d * hr * .95) + ' ' + r1(cy - hr * .2) + ')"><path d="M0 0 L-14 -10 L-14 10 Z M0 0 L14 -10 L14 10 Z" fill="#FF5FA8"/><circle r="5" fill="#FF8CC6"/></g>';
      });
      return out;
    }
    return '';
  }
  function hairFront(p, cy) {
    var hr = p.hr, top = '<path d="M' + r1(-hr - 2) + ' ' + r1(cy - 2) + ' A' + r1(hr + 2) + ' ' + r1(hr + 4) + ' 0 0 1 ' + r1(hr + 2) + ' ' + r1(cy - 2) + ' Q' + r1(hr * .6) + ' ' + r1(cy - hr * .5) + ' 0 ' + r1(cy - hr * .55) + ' Q' + r1(-hr * .6) + ' ' + r1(cy - hr * .45) + ' ' + r1(-hr - 2) + ' ' + r1(cy - 2) + ' Z" fill="' + p.hair + '"/>';
    if (p.kind === 'dad') {
      return top + '<path d="M' + r1(-hr * .9) + ' ' + r1(cy + hr * .1) + ' Q' + r1(-hr * .85) + ' ' + r1(cy + hr * 1.1) + ' 0 ' + r1(cy + hr * 1.12) + ' Q' + r1(hr * .85) + ' ' + r1(cy + hr * 1.1) + ' ' + r1(hr * .9) + ' ' + r1(cy + hr * .1) + ' Q' + r1(hr * .6) + ' ' + r1(cy + hr * .72) + ' 0 ' + r1(cy + hr * .7) + ' Q' + r1(-hr * .6) + ' ' + r1(cy + hr * .72) + ' ' + r1(-hr * .9) + ' ' + r1(cy + hr * .1) + ' Z" fill="' + p.hair + '"/>';
    }
    if (p.kind === 'boy') {
      return top + '<path d="M' + r1(-hr * .8) + ' ' + r1(cy - hr * .6) + ' l' + r1(hr * .1) + ' ' + r1(-hr * .5) + ' l' + r1(hr * .3) + ' ' + r1(hr * .3) + ' l' + r1(hr * .2) + ' ' + r1(-hr * .55) + ' l' + r1(hr * .3) + ' ' + r1(hr * .45) + ' l' + r1(hr * .35) + ' ' + r1(-hr * .4) + ' l' + r1(hr * .2) + ' ' + r1(hr * .6) + ' Z" fill="' + p.hair + '"/>';
    }
    if (p.kind === 'mom') {
      return '<path d="M' + r1(-hr - 4) + ' ' + r1(cy + 6) + ' A' + r1(hr + 4) + ' ' + r1(hr + 6) + ' 0 0 1 ' + r1(hr + 4) + ' ' + r1(cy + 6) + ' Q' + r1(hr * .2) + ' ' + r1(cy - hr * .7) + ' ' + r1(-hr * .5) + ' ' + r1(cy - hr * .2) + ' Q' + r1(-hr * .8) + ' ' + r1(cy) + ' ' + r1(-hr - 4) + ' ' + r1(cy + 6) + ' Z" fill="' + p.hair + '"/>';
    }
    return '<path d="M' + r1(-hr - 2) + ' ' + r1(cy) + ' A' + r1(hr + 2) + ' ' + r1(hr + 3) + ' 0 0 1 ' + r1(hr + 2) + ' ' + r1(cy) + ' Q' + r1(hr * .7) + ' ' + r1(cy - hr * .55) + ' ' + r1(hr * .35) + ' ' + r1(cy - hr * .35) + ' Q0 ' + r1(cy - hr * .6) + ' ' + r1(-hr * .35) + ' ' + r1(cy - hr * .35) + ' Q' + r1(-hr * .7) + ' ' + r1(cy - hr * .55) + ' ' + r1(-hr - 2) + ' ' + r1(cy) + ' Z" fill="' + p.hair + '"/>';
  }

  function drawPerson(who, outfit, pose) {
    var p = PEOPLE[who], o = OUT[outfit][who], hr = p.hr, sit = pose === 'sit';
    var dy = sit ? 100 : 0, sk = p.skin, space = outfit === 'space';
    var white = '#F4F7FB', out = '';
    var legC = space ? white : (o.pants || sk), shoe = space ? o.trim : (o.shoe || (outfit === 'swim' ? sk : '#FFFFFF'));
    // legs
    if (sit) {
      out += '<rect x="-30" y="-10" width="22" height="66" rx="10" fill="' + legC + '"/><rect x="8" y="-10" width="22" height="66" rx="10" fill="' + legC + '"/>' +
        '<ellipse cx="-20" cy="58" rx="17" ry="10" fill="' + shoe + '"/><ellipse cx="20" cy="58" rx="17" ry="10" fill="' + shoe + '"/>';
    } else {
      out += '<rect x="-30" y="-110" width="22" height="104" rx="10" fill="' + legC + '"/><rect x="8" y="-110" width="22" height="104" rx="10" fill="' + legC + '"/>' +
        '<ellipse cx="-22" cy="-6" rx="18" ry="10" fill="' + shoe + '"/><ellipse cx="22" cy="-6" rx="18" ry="10" fill="' + shoe + '"/>';
    }
    var by = -200 + dy, bb = -100 + dy;  // torso top and bottom
    out += hairBack(p, by - hr + 10);   // long hair and pigtails sit behind the body
    if (o.shorts) out += '<rect x="-36" y="' + (bb - 20) + '" width="72" height="' + (sit ? 40 : 52) + '" rx="12" fill="' + o.shorts + '"/>';
    // arms (behind torso)
    var sl = space ? white : (o.top || (o.dress) || (o.suit && outfit === 'swim' ? sk : sk));
    if (outfit === 'swim' && !o.top) sl = sk;
    if (o.dress) sl = sk;
    var hands = pose === 'cheer' ? [[-84, -282 + dy], [84, -282 + dy]] : sit ? [[-52, -238 + dy], [52, -238 + dy]] : [[-62, -112 + dy], [62, -112 + dy]];
    var shoulders = [[-40, -188 + dy], [40, -188 + dy]];
    for (var k = 0; k < 2; k++) {
      out += '<path d="M' + shoulders[k][0] + ' ' + shoulders[k][1] + ' L' + hands[k][0] + ' ' + hands[k][1] + '" stroke="' + sl + '" stroke-width="20" stroke-linecap="round"/>' +
        '<circle cx="' + hands[k][0] + '" cy="' + hands[k][1] + '" r="11" fill="' + (space ? o.trim : sk) + '"/>';
    }
    // torso
    if (o.dress) {
      out += '<path d="M-40 ' + by + ' Q0 ' + (by - 10) + ' 40 ' + by + ' L62 ' + (bb + 30) + ' Q0 ' + (bb + 46) + ' -62 ' + (bb + 30) + ' Z" fill="' + o.dress + '"/>' +
        '<path d="M-24 ' + (by + 2) + ' Q0 ' + (by + 24) + ' 24 ' + (by + 2) + '" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<g fill="#FFFFFF" opacity=".75"><circle cx="-26" cy="' + (bb - 6) + '" r="5"/><circle cx="8" cy="' + (bb + 12) + '" r="5"/><circle cx="30" cy="' + (bb - 26) + '" r="5"/><circle cx="-6" cy="' + (bb - 40) + '" r="5"/></g>';
    } else {
      var tc = space ? white : (o.top || o.suit || sk);
      out += '<rect x="-44" y="' + by + '" width="88" height="' + (bb - by + 8) + '" rx="26" fill="' + tc + '"/>';
      if (o.trunks) out += '<rect x="-40" y="' + (bb - 28) + '" width="80" height="' + (sit ? 36 : 56) + '" rx="12" fill="' + o.trunks + '"/><path d="M-30 ' + (bb - 20) + ' h60" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="10 8"/>';
      if (o.ruffle) out += '<path d="M-46 ' + (bb - 4) + ' q12 14 23 0 q12 14 23 0 q12 14 23 0 q12 14 23 0" fill="' + o.suit + '" stroke="#FFFFFF" stroke-width="3"/>';
      if (o.suit && !o.ruffle) out += '<path d="M-28 ' + (by + 30) + ' Q0 ' + (by + 50) + ' 28 ' + (by + 30) + '" stroke="#FFFFFF" stroke-width="6" fill="none" opacity=".7"/>';
      if (o.top && outfit === 'play') out += '<circle cx="0" cy="' + (by + 46) + '" r="15" fill="#FFFFFF" opacity=".85"/><path d="' + star5(10) + '" transform="translate(0 ' + (by + 46) + ')" fill="' + o.top + '"/>';
      if (space) out += '<rect x="-44" y="' + (bb - 22) + '" width="88" height="14" fill="' + o.trim + '"/><rect x="-18" y="' + (by + 26) + '" width="36" height="26" rx="6" fill="#DDE6F2"/><circle cx="-8" cy="' + (by + 39) + '" r="4" fill="#FF5A5A"/><circle cx="7" cy="' + (by + 39) + '" r="4" fill="#5FD068"/>';
    }
    // neck and head
    var cy = by - hr + 10;
    out += '<rect x="-10" y="' + (by - 14) + '" width="20" height="20" fill="' + sk + '"/>';
    out += '<circle cx="' + (-hr) + '" cy="' + r1(cy + 6) + '" r="9" fill="' + sk + '"/><circle cx="' + hr + '" cy="' + r1(cy + 6) + '" r="9" fill="' + sk + '"/>';
    out += '<circle cx="0" cy="' + cy + '" r="' + hr + '" fill="' + sk + '"/><circle cx="0" cy="' + cy + '" r="' + hr + '" fill="url(#shade-r)"/>';
    out += hairFront(p, cy) + face(hr, cy, pose);
    if (space) {
      out += '<circle cx="0" cy="' + cy + '" r="' + r1(hr * 1.32) + '" fill="#DFF3FF" fill-opacity=".28" stroke="#FFFFFF" stroke-width="5"/>' +
        '<path d="M' + r1(-hr * .9) + ' ' + r1(cy - hr * .6) + ' A' + r1(hr * 1.1) + ' ' + r1(hr * 1.1) + ' 0 0 1 ' + r1(-hr * .2) + ' ' + r1(cy - hr * 1.1) + '" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>';
    }
    return '<g transform="scale(' + p.s + ')">' + out + '</g>';
  }

  function drawPup(outfit, pose) {
    var g = '#E8B04A', dk = '#C98A2E', cr = '#FFE3B0', cheer = pose === 'cheer';
    var out = '<path d="M30 -30 C70 -40 70 -90 54 -100" stroke="' + g + '" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="-42" rx="44" ry="42" fill="' + g + '"/><ellipse cx="0" cy="-36" rx="26" ry="30" fill="' + cr + '"/>' +
      '<ellipse cx="-34" cy="-10" rx="18" ry="12" fill="' + g + '"/><ellipse cx="34" cy="-10" rx="18" ry="12" fill="' + g + '"/>' +
      '<ellipse cx="-14" cy="-6" rx="12" ry="9" fill="' + cr + '"/><ellipse cx="14" cy="-6" rx="12" ry="9" fill="' + cr + '"/>';
    if (outfit === 'swim') out += '<ellipse cx="0" cy="-40" rx="54" ry="16" fill="none" stroke="#FF5A5A" stroke-width="16"/><ellipse cx="0" cy="-40" rx="54" ry="16" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-dasharray="18 22"/>';
    else out += '<rect x="-26" y="-72" width="52" height="10" rx="5" fill="' + (outfit === 'space' ? '#5FD0F0' : '#FF5A5A') + '"/><circle cx="0" cy="-60" r="6" fill="#FFD23F"/>';
    var ea = cheer ? 55 : 18, ey = cheer ? -104 : -88;
    out += '<ellipse cx="-34" cy="' + ey + '" rx="13" ry="26" fill="' + dk + '" transform="rotate(' + ea + ' -34 ' + ey + ')"/>' +
      '<ellipse cx="34" cy="' + ey + '" rx="13" ry="26" fill="' + dk + '" transform="rotate(' + (-ea) + ' 34 ' + ey + ')"/>' +
      '<circle cx="0" cy="-92" r="36" fill="' + g + '"/><circle cx="0" cy="-92" r="36" fill="url(#shade-r)"/>' +
      '<ellipse cx="0" cy="-78" rx="18" ry="13" fill="' + cr + '"/><ellipse cx="0" cy="-85" rx="6.5" ry="4.5" fill="' + INK + '"/>';
    if (cheer) out += '<path d="M-16 -102 q6 -8 12 0 M4 -102 q6 -8 12 0" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-64" rx="7" ry="10" fill="#FF6F8F"/>';
    else out += '<circle cx="-13" cy="-98" r="5" fill="' + INK + '"/><circle cx="13" cy="-98" r="5" fill="' + INK + '"/><circle cx="-11.5" cy="-100" r="1.8" fill="#FFFFFF"/><circle cx="14.5" cy="-100" r="1.8" fill="#FFFFFF"/>';
    out += '<path d="M-8 -74 q8 6 16 0" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (outfit === 'space') out += '<circle cx="0" cy="-92" r="50" fill="#DFF3FF" fill-opacity=".28" stroke="#FFFFFF" stroke-width="5"/><path d="M-36 -116 A42 42 0 0 1 -12 -136" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>';
    return out;
  }

  /* One family member. (0, 0) is where their feet touch the ground
     (for the "sit" pose it is the seat). */
  function person(who, outfit, pose) {
    if (who === 'pup' && pose === 'sit') pose = 'stand';
    var key = 'fam-' + who + '-' + outfit + '-' + pose;
    if (have[key]) {
      if (who === 'pup') { var P = 150; return '<image href="' + BASE + key + '.png" x="' + (-P / 2) + '" y="' + (-P * .96) + '" width="' + P + '" height="' + P + '"/>'; }
      var H = HT[who] / .9, W = H * .75, top = pose === 'sit' ? -H * .62 : -H * .96;
      return '<image href="' + BASE + key + '.png" x="' + r1(-W / 2) + '" y="' + r1(top) + '" width="' + r1(W) + '" height="' + r1(H) + '"/>';
    }
    return who === 'pup' ? drawPup(outfit, pose) : drawPerson(who, outfit, pose);
  }

  /* ---------- Props: each is drawn centered on (0, 0) inside its w x h box ---------- */
  function seatFam(y, sc) {
    // little family faces for vehicles
    var cols = [['#E9B48A', '#5A3A22'], ['#F3C9A4', '#A8512E'], ['#F2C6A0', '#6B4428'], ['#F7D3B5', '#F2C14E']], out = '';
    cols.forEach(function (c, i) {
      var x = (i - 1.5) * sc;
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + (sc * .36) + '" fill="' + c[0] + '"/><path d="M' + (x - sc * .37) + ' ' + y + ' A' + (sc * .37) + ' ' + (sc * .4) + ' 0 0 1 ' + (x + sc * .37) + ' ' + y + ' Z" fill="' + c[1] + '"/>' +
        '<circle cx="' + (x - sc * .12) + '" cy="' + (y + sc * .06) + '" r="' + (sc * .05) + '" fill="' + INK + '"/><circle cx="' + (x + sc * .12) + '" cy="' + (y + sc * .06) + '" r="' + (sc * .05) + '" fill="' + INK + '"/>' +
        '<path d="M' + (x - sc * .12) + ' ' + (y + sc * .18) + ' q' + (sc * .12) + ' ' + (sc * .1) + ' ' + (sc * .24) + ' 0" stroke="#8A3A4A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    });
    return out;
  }
  var REG = {
    'van': { w: 300, h: 200, draw: function () {
      return '<ellipse cx="0" cy="88" rx="130" ry="10" fill="#000000" opacity=".12"/>' +
        '<rect x="-110" y="-40" width="40" height="12" rx="4" fill="#FFD23F" transform="rotate(-8 -90 -34)"/>' +
        '<path d="M-130 60 V-30 Q-130 -70 -90 -70 H70 Q100 -70 116 -40 L136 0 Q142 12 142 30 V60 Z" fill="#2EC4B6"/>' +
        '<path d="M-130 60 V-30 Q-130 -70 -90 -70 H70 Q100 -70 116 -40 L136 0 Q142 12 142 30 V60 Z" fill="url(#sheen-v)"/>' +
        '<rect x="-130" y="14" width="272" height="16" fill="#FFFFFF"/>' +
        '<path d="M-110 -50 H66 Q90 -50 104 -26 L116 -6 H-110 Z" fill="#BFF3FF"/>' +
        '<g clip-path="none">' + seatFam(-24, 46) + '</g>' +
        '<path d="M-110 -50 H66 Q90 -50 104 -26 L116 -6 H-110 Z" fill="none" stroke="#FFFFFF" stroke-width="5"/>' +
        '<path d="M-18 -50 V-6 M44 -50 V-6" stroke="#2EC4B6" stroke-width="7"/>' +
        '<rect x="-96" y="-86" width="170" height="10" rx="5" fill="#7A5C8E"/><rect x="-80" y="-104" width="140" height="18" rx="9" fill="#FF6FAE"/>' +
        '<circle cx="132" cy="22" r="8" fill="#FFF3A0"/>' +
        '<g><circle cx="-76" cy="62" r="30" fill="#3A2A4A"/><circle cx="-76" cy="62" r="13" fill="#C9CEDA"/><circle cx="84" cy="62" r="30" fill="#3A2A4A"/><circle cx="84" cy="62" r="13" fill="#C9CEDA"/></g>';
    } },
    'home': { w: 220, h: 220, draw: function () {
      return '<ellipse cx="0" cy="96" rx="96" ry="12" fill="#000000" opacity=".12"/>' +
        '<rect x="-76" y="-14" width="152" height="110" rx="8" fill="#FFF1D6"/>' +
        '<path d="M-100 -4 L0 -96 L100 -4 Z" fill="#FF6FAE"/><path d="M-100 -4 L0 -96 L100 -4" stroke="#E0458F" stroke-width="10" fill="none" stroke-linejoin="round"/>' +
        '<rect x="-20" y="34" width="40" height="62" rx="8" fill="#B07CFF"/><circle cx="12" cy="66" r="4" fill="#FFD23F"/>' +
        '<rect x="-64" y="16" width="34" height="30" rx="4" fill="#BFF3FF" stroke="#FFFFFF" stroke-width="4"/><rect x="30" y="16" width="34" height="30" rx="4" fill="#BFF3FF" stroke="#FFFFFF" stroke-width="4"/>' +
        '<path d="M-6 -44 a10 10 0 0 1 12 0 a10 10 0 0 1 0 14 l-6 6 l-6 -6 a10 10 0 0 1 0 -14 z" fill="#FFFFFF" opacity=".9"/>';
    } },
    'stamp': { w: 120, h: 120, draw: function () {
      return '<circle r="50" fill="url(#gold)" stroke="#FFFFFF" stroke-width="8"/><path d="' + star5(30) + '" fill="#FFFFFF"/>';
    } },
    'castle-1': { w: 360, h: 300, draw: function () { return castle(1); } },
    'castle-2': { w: 360, h: 300, draw: function () { return castle(2); } },
    'castle-3': { w: 360, h: 300, draw: function () { return castle(3); } },
    'sand-bucket': { w: 170, h: 170, draw: function () {
      return '<path d="M-56 -30 L56 -30 L44 66 L-44 66 Z" fill="#4D8CFF"/><path d="M-56 -30 L56 -30 L44 66 L-44 66 Z" fill="url(#sheen-v)"/>' +
        '<ellipse cx="0" cy="-30" rx="56" ry="16" fill="#F5C46A"/><path d="M-30 -36 q30 -26 60 0" fill="#FFE3A3"/>' +
        '<path d="M-56 -30 Q0 -110 56 -30" stroke="#FFD23F" stroke-width="7" fill="none"/><path d="' + star5(14) + '" transform="translate(0 20)" fill="#FFFFFF"/>';
    } },
    'shell-1': { w: 120, h: 120, draw: function () {
      return '<path d="M0 44 L-48 -6 Q-40 -50 0 -50 Q40 -50 48 -6 Z" fill="#FF9FC6"/><path d="M0 44 L-30 -40 M0 44 L-12 -48 M0 44 L12 -48 M0 44 L30 -40" stroke="#E0458F" stroke-width="4"/><path d="M-14 44 h28 v10 h-28 z" fill="#FF7FB2"/>';
    } },
    'shell-2': { w: 120, h: 120, draw: function () {
      return '<path d="M-40 30 Q-50 -30 10 -48 Q50 -40 44 0 Q30 40 -40 30 Z" fill="#FFC08A"/><path d="M-30 20 Q-20 -24 20 -30 M-20 26 Q0 -6 30 -8" stroke="#E08A4A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="20" cy="-30" r="7" fill="#FFE3C7"/>';
    } },
    'shell-3': { w: 120, h: 120, draw: function () {
      return '<path d="' + star5(52) + '" fill="#FF8A4D" stroke="#FFB27A" stroke-width="8" stroke-linejoin="round"/><g fill="#FFE0C7"><circle cx="0" cy="-20" r="4"/><circle cx="18" cy="-4" r="4"/><circle cx="-18" cy="-4" r="4"/><circle cx="10" cy="16" r="4"/><circle cx="-10" cy="16" r="4"/></g>';
    } },
    'beach-ball': { w: 140, h: 140, draw: function () {
      return '<circle r="60" fill="#FFFFFF"/><path d="M0 -60 Q-40 0 0 60 Q-70 40 -60 0 Q-60 -40 0 -60 Z" fill="#FF5A7A"/><path d="M0 -60 Q40 0 0 60 Q70 40 60 0 Q60 -40 0 -60 Z" fill="#4D8CFF"/><path d="M0 -60 Q-12 0 0 60 Q12 0 0 -60 Z" fill="#FFD23F"/><circle r="60" fill="url(#shade-r)"/><circle r="10" fill="#FFFFFF"/>';
    } },
    'shell-pail': { w: 170, h: 170, draw: function () {
      return '<path d="M-58 -26 L58 -26 L46 66 L-46 66 Z" fill="#FF6FAE"/><path d="M-58 -26 L58 -26 L46 66 L-46 66 Z" fill="url(#sheen-v)"/><ellipse cx="0" cy="-26" rx="58" ry="16" fill="#C2407F"/><path d="M-58 -26 Q0 -110 58 -26" stroke="#FFFFFF" stroke-width="7" fill="none"/>';
    } },
    'big-bucket': { w: 240, h: 220, draw: function () {
      return '<path d="M-100 -70 L100 -70 L78 90 L-78 90 Z" fill="#FFD23F"/><path d="M-100 -70 L100 -70 L78 90 L-78 90 Z" fill="url(#sheen-v)"/>' +
        '<ellipse cx="0" cy="-70" rx="100" ry="24" fill="#E0A100"/><ellipse cx="0" cy="-66" rx="88" ry="18" fill="#5FD0F0"/>' +
        '<path d="M-90 -6 H90 M-84 40 H84" stroke="#FF6FAE" stroke-width="12"/>';
    } },
    'swing-frame': { w: 600, h: 460, draw: function () {
      return '<path d="M-250 225 L-200 -200 M-150 225 L-200 -200 M250 225 L200 -200 M150 225 L200 -200" stroke="#FF6FAE" stroke-width="22" stroke-linecap="round"/>' +
        '<rect x="-230" y="-214" width="460" height="28" rx="14" fill="#B07CFF"/><circle cx="-200" cy="-200" r="18" fill="#FFD23F"/><circle cx="200" cy="-200" r="18" fill="#FFD23F"/>';
    } },
    'seesaw-plank': { w: 640, h: 427, draw: function () {
      return '<rect x="-310" y="-16" width="620" height="32" rx="16" fill="#FF9A3C"/><rect x="-310" y="-16" width="620" height="12" rx="6" fill="#FFFFFF" opacity=".35"/>' +
        '<path d="M-250 -16 v-24 h-16 M250 -16 v-24 h16" stroke="#7A5C8E" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    } },
    'seesaw-base': { w: 160, h: 120, draw: function () {
      return '<path d="M0 -56 L66 56 H-66 Z" fill="#5FD0F0"/><path d="M0 -56 L66 56 H-66 Z" fill="url(#sheen-d)"/><circle cx="0" cy="-48" r="14" fill="#FFD23F"/>';
    } },
    'bubble': { w: 100, h: 100, draw: function () {
      return '<circle r="44" fill="url(#tp-bubble)" stroke="#FFFFFF" stroke-width="2" stroke-opacity=".8"/><path d="M-24 -20 A30 30 0 0 1 -4 -34" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>';
    } },
    'rocket': { w: 300, h: 480, draw: function () {
      return '<path d="M-100 160 L-50 60 V170 Z M100 160 L50 60 V170 Z" fill="#FF5A7A"/>' +
        '<path d="M0 -230 Q90 -140 70 60 L60 190 H-60 L-70 60 Q-90 -140 0 -230 Z" fill="#F4F7FB"/>' +
        '<path d="M0 -230 Q90 -140 70 60 L60 190 H-60 L-70 60 Q-90 -140 0 -230 Z" fill="url(#sheen-d)"/>' +
        '<path d="M0 -230 Q40 -190 56 -140 H-56 Q-40 -190 0 -230 Z" fill="#FF5A7A"/>' +
        '<circle cx="0" cy="-50" r="56" fill="#BFF3FF" stroke="#B07CFF" stroke-width="12"/>' + '<g transform="translate(0 -40)">' + seatFam(0, 26) + '</g>' +
        '<path d="M-60 120 H60" stroke="#B07CFF" stroke-width="16"/><path d="M-36 190 L-24 222 H24 L36 190 Z" fill="#8E99A8"/>';
    } },
    'planet-1': { w: 260, h: 260, draw: function () {
      return '<circle r="100" fill="#FF9FD0"/><path d="M-96 -30 Q0 -10 96 -30 M-100 10 Q0 30 100 10 M-90 46 Q0 66 90 46" stroke="#FFFFFF" stroke-width="12" fill="none" opacity=".55"/><circle r="100" fill="url(#shade-r)"/>' +
        '<ellipse rx="128" ry="26" fill="none" stroke="#FFD23F" stroke-width="12" transform="rotate(-14)"/>';
    } },
    'planet-2': { w: 260, h: 260, draw: function () {
      return '<circle r="104" fill="#9B7BFF"/><circle cx="-36" cy="-30" r="22" fill="#7A5CE0"/><circle cx="40" cy="20" r="30" fill="#7A5CE0"/><circle cx="-20" cy="54" r="14" fill="#7A5CE0"/><circle r="104" fill="url(#shade-r)"/>';
    } },
    'planet-3': { w: 260, h: 260, draw: function () {
      return '<circle r="100" fill="#6FE38E"/><path d="M-80 -50 q30 -20 60 0 t60 0 M-90 20 q30 -20 60 0 t60 0 t40 0" stroke="#3FBF6A" stroke-width="14" fill="none" stroke-linecap="round"/><circle r="100" fill="url(#shade-r)"/>';
    } },
    'alien-1': { w: 140, h: 160, draw: function () { return alien('#7FE3A0', 1); } },
    'alien-2': { w: 140, h: 160, draw: function () { return alien('#FFB4D9', 2); } },
    'alien-3': { w: 140, h: 160, draw: function () { return alien('#8FD8FF', 3); } },
    'shooting-star': { w: 140, h: 140, draw: function () {
      return '<path d="M10 10 L70 70" stroke="#FFF3A0" stroke-width="16" stroke-linecap="round" opacity=".5"/><path d="' + star5(40) + '" fill="url(#gold)" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>';
    } },
    'coaster-car': { w: 240, h: 150, draw: function () {
      return seatFam(-34, 44) + '<path d="M-110 -20 H110 Q118 30 96 44 H-96 Q-118 30 -110 -20 Z" fill="#FF5A7A"/><path d="M-110 -20 H110 Q118 30 96 44 H-96 Q-118 30 -110 -20 Z" fill="url(#sheen-v)"/>' +
        '<path d="M-100 0 H100" stroke="#FFD23F" stroke-width="8"/><circle cx="-70" cy="52" r="16" fill="#3A2A4A"/><circle cx="70" cy="52" r="16" fill="#3A2A4A"/>';
    } },
    'ferris-wheel': { w: 520, h: 520, draw: function () {
      var sp = '', lights = '';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        sp += '<path d="M0 0 L' + r1(Math.cos(a) * 230) + ' ' + r1(Math.sin(a) * 230) + '" stroke="#FFFFFF" stroke-width="8"/>';
        lights += '<circle cx="' + r1(Math.cos(a + .26) * 230) + '" cy="' + r1(Math.sin(a + .26) * 230) + '" r="9" fill="' + ['#FFD23F', '#FF6FAE', '#5FD0F0'][i % 3] + '"/>';
      }
      return sp + '<circle r="230" fill="none" stroke="#FF6FAE" stroke-width="18"/><circle r="170" fill="none" stroke="#B07CFF" stroke-width="8"/>' + lights + '<circle r="34" fill="#FFD23F"/><circle r="14" fill="#FFFFFF"/>';
    } },
    'ferris-gondola': { w: 100, h: 100, draw: function () {
      return '<path d="M0 -46 V-24" stroke="#7A5C8E" stroke-width="6"/><path d="M-40 -24 H40 L32 36 H-32 Z" fill="#5FD0F0"/><path d="M-40 -24 H40 L32 36 H-32 Z" fill="url(#sheen-v)"/><path d="M-36 0 H36" stroke="#FFFFFF" stroke-width="6"/>';
    } },
    'ferris-stand': { w: 420, h: 360, draw: function () {
      return '<path d="M-170 180 L0 -170 L170 180" stroke="#B07CFF" stroke-width="26" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-110 60 H110" stroke="#B07CFF" stroke-width="14"/><rect x="-200" y="166" width="400" height="20" rx="10" fill="#7A5C8E"/>';
    } },
    'treat-icecream': { w: 120, h: 120, draw: function () {
      return '<path d="M-26 0 L0 56 L26 0 Z" fill="#E8B06A"/><path d="M-20 12 L12 12 M-14 26 L8 26" stroke="#C98A4E" stroke-width="4"/><circle cx="-12" cy="-12" r="22" fill="#FF9FC6"/><circle cx="12" cy="-14" r="22" fill="#FFF3D6"/><circle cx="0" cy="-34" r="20" fill="#8FE3C4"/><circle cx="2" cy="-54" r="7" fill="#FF3D6E"/>';
    } },
    'treat-cottoncandy': { w: 120, h: 120, draw: function () {
      return '<rect x="-4" y="0" width="8" height="58" rx="4" fill="#FFFFFF" stroke="#E0C8EE" stroke-width="2"/><circle cx="-16" cy="-16" r="26" fill="#FFB4D9"/><circle cx="16" cy="-20" r="28" fill="#D9B8FF"/><circle cx="0" cy="-38" r="24" fill="#FFC8E4"/><circle cx="0" cy="-6" r="20" fill="#E8C8FF"/>';
    } },
    'treat-popcorn': { w: 120, h: 120, draw: function () {
      return '<circle cx="-18" cy="-30" r="14" fill="#FFF7D6"/><circle cx="2" cy="-40" r="15" fill="#FFF0B8"/><circle cx="20" cy="-28" r="14" fill="#FFF7D6"/><circle cx="-4" cy="-22" r="13" fill="#FFFFFF"/>' +
        '<path d="M-34 -18 H34 L26 56 H-26 Z" fill="#FFFFFF"/><path d="M-22 -18 L-17 56 M0 -18 V56 M22 -18 L17 56" stroke="#FF5A7A" stroke-width="9"/>';
    } },
    'treat-pretzel': { w: 120, h: 120, draw: function () {
      return '<path d="M-40 20 Q-50 -40 0 -10 Q50 -40 40 20 Q30 50 0 20 Q-30 50 -40 20 Z M-30 10 Q0 40 30 10" stroke="#C47A34" stroke-width="16" fill="none" stroke-linejoin="round"/><g fill="#FFFFFF"><circle cx="-30" cy="-8" r="3"/><circle cx="24" cy="-12" r="3"/><circle cx="6" cy="18" r="3"/></g>';
    } },
    'treat-bone': { w: 120, h: 120, draw: function () {
      return '<g transform="rotate(-24)"><rect x="-36" y="-11" width="72" height="22" fill="#FFF1D6"/><circle cx="-38" cy="-12" r="14" fill="#FFF1D6"/><circle cx="-38" cy="12" r="14" fill="#FFF1D6"/><circle cx="38" cy="-12" r="14" fill="#FFF1D6"/><circle cx="38" cy="12" r="14" fill="#FFF1D6"/></g>';
    } },
    'treat-cart': { w: 300, h: 300, draw: function () {
      return '<path d="M-130 -110 Q0 -170 130 -110 V-90 H-130 Z" fill="#FF6FAE"/><path d="M-130 -90 q22 20 43 0 q22 20 43 0 q22 20 43 0 q22 20 43 0 q22 20 43 0 q22 20 43 0" fill="#FFFFFF"/>' +
        '<path d="M-110 -90 V0 M110 -90 V0" stroke="#7A5C8E" stroke-width="8"/>' +
        '<rect x="-130" y="0" width="260" height="100" rx="18" fill="#5FD0F0"/><rect x="-130" y="0" width="260" height="100" rx="18" fill="url(#sheen-v)"/><path d="M-130 36 H130" stroke="#FFFFFF" stroke-width="10"/>' +
        '<circle cx="-80" cy="112" r="26" fill="#3A2A4A"/><circle cx="80" cy="112" r="26" fill="#3A2A4A"/>';
    } },
    'card-trip': { w: 500, h: 500, draw: function () {
      return '<circle r="200" fill="#BFF3FF"/><g transform="translate(0 20) scale(1.3)">' + REG.van.draw() + '</g><circle cx="140" cy="-140" r="40" fill="#FFD84D"/>';
    } },
    'pin-beach': { w: 200, h: 200, draw: function () { return pin('#FFE3A3', '#FF9A3C', '<rect x="-3" y="-30" width="6" height="70" fill="#FFFFFF"/><path d="M-50 -26 Q0 -80 50 -26 Z" fill="#FF6FAE"/><path d="M-60 40 Q0 20 60 40" stroke="#1FA8E0" stroke-width="10" fill="none"/>'); } },
    'pin-waterpark': { w: 200, h: 200, draw: function () { return pin('#BFF3FF', '#1FA8E0', '<path d="M-40 -50 C30 -40 -40 10 30 20 L50 40" stroke="#FF6FAE" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-60 46 q20 -12 40 0 t40 0 t40 0" stroke="#1FA8E0" stroke-width="8" fill="none"/>'); } },
    'pin-playground': { w: 200, h: 200, draw: function () { return pin('#D6F7C8', '#4CC46B', '<path d="M-50 50 L-36 -46 H36 L50 50" stroke="#B07CFF" stroke-width="10" fill="none" stroke-linejoin="round"/><path d="M-8 -46 V24 M14 -46 V24" stroke="#7A5C8E" stroke-width="4"/><rect x="-16" y="22" width="38" height="10" rx="5" fill="#FF9A3C"/>'); } },
    'pin-space': { w: 200, h: 200, draw: function () { return pin('#3D2A8C', '#B07CFF', '<g transform="scale(.26) rotate(30)">' + REG.rocket.draw() + '</g><circle cx="-44" cy="-40" r="4" fill="#FFFFFF"/><circle cx="46" cy="30" r="3" fill="#FFFFFF"/>'); } },
    'pin-themepark': { w: 200, h: 200, draw: function () { return pin('#FFE1F0', '#FF6FAE', '<g transform="scale(.2)">' + REG['ferris-wheel'].draw() + '</g><path d="M-40 60 L0 0 L40 60" stroke="#B07CFF" stroke-width="8" fill="none"/>'); } }
  };
  function pin(bg, ring, inner) {
    return '<ellipse cx="0" cy="90" rx="50" ry="10" fill="#000000" opacity=".14"/><circle r="82" fill="' + bg + '" stroke="' + ring + '" stroke-width="14"/><circle r="82" fill="none" stroke="#FFFFFF" stroke-width="5"/>' + inner;
  }
  function castle(n) {
    var out = '<ellipse cx="0" cy="140" rx="170" ry="16" fill="#E0A852" opacity=".6"/>';
    var S = '#F5C46A', L = '#FFE3A3';
    function tower(x, y, w, h) {
      return '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + S + '"/><rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + (w * .35) + '" height="' + h + '" fill="' + L + '" opacity=".6"/>' +
        '<path d="M' + (x - w / 2) + ' ' + (y - h) + ' h' + (w / 5) + ' v-16 h' + (w / 5) + ' v16 h' + (w / 5) + ' v-16 h' + (w / 5) + ' v16 h' + (w / 5) + ' v-16" fill="' + S + '"/>';
    }
    out += tower(0, 140, 300, 70) + '<path d="M-20 140 v-40 a20 20 0 0 1 40 0 v40 z" fill="#C98A4E"/>';
    if (n >= 2) out += tower(-90, 70, 80, 90) + tower(90, 70, 80, 90) + tower(0, 70, 120, 70);
    if (n >= 3) out += tower(0, 0, 80, 90) + '<path d="M0 -106 V-150" stroke="#7A5C8E" stroke-width="5"/><path d="M0 -150 L44 -138 L0 -126 Z" fill="#FF6FAE"/>' +
      '<g transform="translate(-110 120) scale(.3)">' + REG['shell-1'].draw() + '</g><g transform="translate(110 118) scale(.3)">' + REG['shell-3'].draw() + '</g>';
    return out;
  }
  function alien(c, k) {
    var eyes = k === 1 ? '<circle cx="0" cy="-20" r="20" fill="#FFFFFF"/><circle cx="0" cy="-18" r="10" fill="' + INK + '"/>' :
      '<circle cx="-16" cy="-20" r="14" fill="#FFFFFF"/><circle cx="16" cy="-20" r="14" fill="#FFFFFF"/><circle cx="-16" cy="-18" r="7" fill="' + INK + '"/><circle cx="16" cy="-18" r="7" fill="' + INK + '"/>';
    var ant = k === 3 ? '<path d="M-20 -58 L-30 -86 M20 -58 L30 -86" stroke="' + c + '" stroke-width="6"/><circle cx="-30" cy="-88" r="9" fill="#FFD23F"/><circle cx="30" cy="-88" r="9" fill="#FFD23F"/>' :
      '<path d="M0 -62 V-90" stroke="' + c + '" stroke-width="6"/><circle cx="0" cy="-92" r="10" fill="#FF6FAE"/>';
    return ant + '<path d="M-44 70 Q-50 -10 -40 -40 Q0 -80 40 -40 Q50 -10 44 70 Z" fill="' + c + '"/><path d="M-44 70 Q-50 -10 -40 -40 Q0 -80 40 -40 Q50 -10 44 70 Z" fill="url(#shade-r)"/>' + eyes +
      '<path d="M-14 12 Q0 26 14 12" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-44 20 L-64 -8 M44 20 L64 -8" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/>';
  }

  /* ---------- Public helpers ---------- */
  function pic(key, w, h) {
    var R = REG[key];
    if (w === undefined) { w = R.w; h = R.h; }
    if (h === undefined) h = w * R.h / R.w;
    if (have[key]) return '<image href="' + BASE + key + '.png" x="' + r1(-w / 2) + '" y="' + r1(-h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" preserveAspectRatio="xMidYMid meet"/>';
    return '<g transform="scale(' + r1(w / R.w * 1000) / 1000 + ' ' + r1(h / R.h * 1000) / 1000 + ')">' + R.draw() + '</g>';
  }
  function bg(key) {
    if (have[key]) return '<image href="' + BASE + key + '.png" x="0" y="0" width="1200" height="800" preserveAspectRatio="xMidYMid slice"/>';
    return BG[key]();
  }
  /* A small standalone SVG of one prop, for things dragged by a finger */
  function ghost(key) {
    var R = REG[key];
    return '<svg viewBox="' + (-R.w / 2) + ' ' + (-R.h / 2) + ' ' + R.w + ' ' + R.h + '" xmlns="' + NS + '">' + pic(key) + '</svg>';
  }

  var KEYS = Object.keys(REG).concat(Object.keys(BG));
  ['dad', 'mom', 'brother', 'sister', 'pup'].forEach(function (w) {
    ['play', 'swim', 'space'].forEach(function (o) { ['stand', 'cheer'].forEach(function (p) { KEYS.push('fam-' + w + '-' + o + '-' + p); }); });
  });
  KEYS.push('fam-brother-play-sit', 'fam-sister-play-sit');

  /* Look for each PNG once. Missing files just use the drawn placeholder. */
  function preload(cb) {
    var left = KEYS.length, done = false;
    function fin() { if (done) return; done = true; cb(); }
    var to = setTimeout(fin, 2500);
    KEYS.forEach(function (k) {
      var im = new Image();
      im.onload = function () { have[k] = true; if (--left === 0) { clearTimeout(to); fin(); } };
      im.onerror = function () { if (--left === 0) { clearTimeout(to); fin(); } };
      im.src = BASE + k + '.png';
    });
  }

  window.TripArt = {
    DEFS: DEFS, HT: HT, KEYS: KEYS, REG: REG,
    preload: preload, pic: pic, bg: bg, ghost: ghost, person: person,
    has: function (k) { return !!have[k]; },
    star5: star5, cloud: cloud
  };
})();
