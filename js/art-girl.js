/* Original salon friends, drawn in code with soft shading.
   Head centre is about (0,-40). Coordinates match the game's wash spots and nail spots. */
(function () {
  'use strict';
  var CLIENTS = [
    { skin: '#F8D5BE', line: '#C98E72', eye: '#7A4E2C', hair: '#5C3420', style: 'long' },
    { skin: '#E6B08A', line: '#A8704E', eye: '#3E2A1A', hair: '#1E1518', style: 'pigtails' },
    { skin: '#9E6646', line: '#6E4128', eye: '#2E1D14', hair: '#24160F', style: 'curly' },
    { skin: '#FBE2D2', line: '#D6A890', eye: '#3D7FB8', hair: '#E8C170', style: 'bob' }
  ];
  var STYLES = ['long', 'bob', 'pigtails', 'bun', 'curly', 'ponytail'];
  var HAIR_COLORS = ['#24160F', '#5C3420', '#A8522A', '#E0892E', '#F2C95C', '#FF5FB0', '#9B6BFF', '#38B6FF'];
  var OUTFITS = [
    { c: '#FF4FA3', p: 'dots' }, { c: '#8F5CFF', p: 'stars' }, { c: '#14C4AE', p: 'stripes' },
    { c: '#FFC21A', p: 'none' }, { c: '#FF6B57', p: 'hearts' }, { c: '#3F7BFF', p: 'flowers' }
  ];
  var WASH_SPOTS = [[-118, -150], [0, -200], [118, -150], [-160, 10], [160, 10]];
  var STAR = 'M0 -22 L6 -7 L22 -7 L9 3 L14 20 L0 10 L-14 20 L-9 3 L-22 -7 L-6 -7 Z';
  var HEART = 'M0 16 C-30 -4 -18 -30 0 -14 C18 -30 30 -4 0 16 Z';
  var INK = '#2A1A2E';

  function flower(r, petal, mid) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = i * Math.PI * 2 / 5 - Math.PI / 2, cx = (Math.cos(a) * r).toFixed(1), cy = (Math.sin(a) * r).toFixed(1);
      s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (r * 0.72).toFixed(1) + '" ry="' + (r * 0.55).toFixed(1) + '" transform="rotate(' + (i * 72 + 90) + ' ' + cx + ' ' + cy + ')" fill="' + petal + '"/>';
    }
    return s + '<circle r="' + (r * 0.55).toFixed(1) + '" fill="' + mid + '"/><circle r="' + (r * 0.55).toFixed(1) + '" fill="url(#shade-r)"/>';
  }

  function defs() {
    var shade = (window.Play && window.Play.SHADE_DEFS) || '';
    return shade + '<defs>' +
      '<pattern id="pat-dots" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="5" fill="#FFFFFF" opacity=".8"/><circle cx="27" cy="27" r="5" fill="#FFFFFF" opacity=".8"/></pattern>' +
      '<pattern id="pat-stripes" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="12" height="34" fill="#FFFFFF" opacity=".35"/></pattern>' +
      '<pattern id="pat-stars" width="56" height="56" patternUnits="userSpaceOnUse"><path transform="translate(16 16) scale(.45)" d="' + STAR + '" fill="#FFE9A8"/><path transform="translate(44 44) scale(.32)" d="' + STAR + '" fill="#FFFFFF"/></pattern>' +
      '<pattern id="pat-hearts" width="52" height="52" patternUnits="userSpaceOnUse"><path transform="translate(14 16) scale(.5)" d="' + HEART + '" fill="#FFFFFF" opacity=".85"/><path transform="translate(40 42) scale(.42)" d="' + HEART + '" fill="#FFD3DA"/></pattern>' +
      '<pattern id="pat-flowers" width="60" height="60" patternUnits="userSpaceOnUse"><g transform="translate(18 18)">' + flower(7, '#FFFFFF', '#F6C548') + '</g><g transform="translate(46 46)">' + flower(5, '#F7B6D2', '#FFFFFF') + '</g></pattern>' +
      '<pattern id="pat-glitter" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#D85C9A"/><circle cx="5" cy="5" r="2.5" fill="#FFFFFF"/><circle cx="16" cy="12" r="1.8" fill="#FFE9A8"/><circle cx="9" cy="18" r="1.6" fill="#FFFFFF"/><circle cx="18" cy="3" r="1.2" fill="#FFE9A8"/></pattern>' +
      '<linearGradient id="grad-rainbow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E04F93"/><stop offset=".33" stop-color="#F6C548"/><stop offset=".66" stop-color="#3FA7C9"/><stop offset="1" stop-color="#7C5CD6"/></linearGradient>' +
      '<clipPath id="clip-portrait"><circle r="104"/></clipPath>' +
      '<clipPath id="clip-photo"><rect x="-54" y="-66" width="108" height="112"/></clipPath>' +
      '<clipPath id="clip-eye"><path d="M-32 4 C-22 -24 18 -30 34 -8 C22 18 -14 24 -32 4 Z"/></clipPath>' +
      '</defs>';
  }

  function sticker(type) {
    if (type === 'star') return '<path d="' + STAR + '" fill="url(#gold)" stroke="#C98A12" stroke-width="2.5" stroke-linejoin="round"/>';
    if (type === 'heart') return '<path d="' + HEART + '" fill="#E8457F" stroke="#B8285E" stroke-width="2.5"/><path d="' + HEART + '" fill="url(#sheen-d)"/>';
    return flower(11, '#B99CF2', '#F6C548');
  }

  /* Paint a shape, then lay soft shading over it */
  function shaded(d, fill, overlay) {
    return '<path d="' + d + '" fill="' + fill + '"/><path d="' + d + '" fill="url(#' + (overlay || 'sheen-v') + ')"/>';
  }

  var FACE = 'M-132 -60 C-132 -152 -72 -192 0 -192 C72 -192 132 -152 132 -60 C132 18 102 78 62 104 C36 120 -36 120 -62 104 C-102 78 -132 18 -132 -60 Z';
  var STRAND = ' fill="none" stroke="#000000" stroke-opacity=".14" stroke-width="5" stroke-linecap="round"';

  function hairBack(st, h) {
    switch (st.style) {
      case 'long': return shaded('M-158 -60 C-188 -252 188 -252 158 -60 C166 40 186 150 196 238 C150 266 108 248 64 262 C22 272 -22 272 -64 262 C-108 248 -150 266 -196 238 C-186 150 -166 40 -158 -60 Z', h) +
        '<path d="M-120 60 C-126 140 -140 200 -150 240 M120 60 C126 140 140 200 150 240 M-80 110 C-86 170 -90 220 -96 256 M80 110 C86 170 90 220 96 256"' + STRAND + '/>';
      case 'bob': return shaded('M-170 -50 C-200 -252 200 -252 170 -50 C180 30 172 84 150 108 C130 124 110 116 96 104 L-96 104 C-110 116 -130 124 -150 108 C-172 84 -180 30 -170 -50 Z', h) +
        '<path d="M-150 20 C-152 60 -146 90 -132 106 M150 20 C152 60 146 90 132 106"' + STRAND + '/>';
      case 'pigtails': return '<circle cx="0" cy="-50" r="152" fill="' + h + '"/>' +
        shaded('M-178 -70 C-250 -40 -262 90 -222 170 C-210 196 -186 200 -180 176 C-200 110 -186 30 -152 -20 Z', h) +
        shaded('M178 -70 C250 -40 262 90 222 170 C210 196 186 200 180 176 C200 110 186 30 152 -20 Z', h) +
        '<path d="M-214 0 C-226 60 -220 120 -204 160 M214 0 C226 60 220 120 204 160"' + STRAND + '/>';
      case 'bun': return shaded('M-70 -220 C-70 -300 70 -300 70 -220 C70 -170 -70 -170 -70 -220 Z', h, 'shade-r') +
        '<path d="M-44 -246 C-20 -270 30 -262 46 -232 M-50 -214 C-20 -196 26 -200 50 -222"' + STRAND + '/>' +
        '<circle cx="0" cy="-50" r="152" fill="' + h + '"/>';
      case 'ponytail': return shaded('M120 -150 C230 -150 262 10 230 140 C216 200 190 236 168 250 C186 180 196 90 160 10 C140 -40 110 -80 96 -110 Z', h) +
        '<path d="M190 -60 C214 10 214 110 190 200"' + STRAND + '/>' +
        '<circle cx="0" cy="-50" r="150" fill="' + h + '"/>';
      case 'curly': {
        var s = '<circle cx="0" cy="-40" r="168" fill="' + h + '"/>';
        var pts = [];
        for (var a = -180; a <= 0; a += 26) pts.push([Math.cos(a * Math.PI / 180) * 170, -40 + Math.sin(a * Math.PI / 180) * 170]);
        pts.push([-186, 64], [186, 64], [-176, 140], [176, 140]);
        pts.forEach(function (p) {
          s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="56" fill="' + h + '"/>' +
            '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="56" fill="url(#shade-r)"/>' +
            '<path d="M' + (p[0] - 22).toFixed(1) + ' ' + (p[1] + 4).toFixed(1) + ' q22 -26 44 0"' + STRAND + '/>';
        });
        return s;
      }
    }
    return '';
  }

  function tie(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><circle r="17" fill="#FF4FA3"/><circle r="17" fill="url(#shade-r)"/><circle cx="-5" cy="-6" r="4" fill="#FFFFFF" opacity=".7"/></g>';
  }
  function hairFront(st, h) {
    var s = '';
    if (st.style === 'curly') {
      s += shaded('M-146 -40 C-160 -170 -80 -212 0 -212 C80 -212 160 -170 146 -40 C134 -116 70 -146 0 -146 C-70 -146 -134 -116 -146 -40 Z', h);
      for (var x = -110; x <= 110; x += 44) {
        var y = -150 + Math.abs(x) * 0.25;
        s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="36" fill="' + h + '"/><circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="36" fill="url(#shade-r)"/>';
      }
    } else if (st.style === 'bob' || st.style === 'bun') {
      s += shaded('M-146 -34 C-166 -176 -76 -214 0 -214 C76 -214 166 -176 146 -34 C140 -84 128 -108 112 -118 C60 -102 -60 -102 -112 -118 C-128 -108 -140 -84 -146 -34 Z', h);
      s += '<path d="M-60 -112 L-54 -150 M0 -108 L0 -150 M60 -112 L54 -150"' + STRAND + '/>';
    } else {
      s += shaded('M-148 -22 C-170 -172 -70 -216 8 -214 C100 -212 170 -160 150 -22 C142 -92 118 -128 74 -140 C40 -116 -22 -94 -84 -108 C-114 -98 -138 -68 -148 -22 Z', h);
      s += '<path d="M-110 -120 C-70 -150 -20 -170 40 -176 M60 -150 C90 -150 120 -126 136 -90"' + STRAND + '/>';
    }
    s += '<path d="M-98 -170 C-56 -198 0 -202 40 -196" fill="none" stroke="#FFFFFF" stroke-width="' + (st.shiny ? 12 : 8) + '" stroke-linecap="round" opacity="' + (st.shiny ? '.5' : '.22') + '"/>';
    if (st.shiny) s += '<path d="M66 -188 Q96 -180 118 -160" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity=".4"/>';
    if (st.style === 'pigtails') s += tie(-166, -64) + tie(166, -64);
    if (st.style === 'bun') s += '<rect x="-54" y="-186" width="108" height="18" rx="9" fill="#FF4FA3"/><rect x="-54" y="-186" width="108" height="18" rx="9" fill="url(#sheen-v)"/>';
    if (st.style === 'ponytail') s += tie(140, -118);
    return s;
  }

  function eye(st, c, d) {
    // drawn as the right eye; the left eye is its mirror image
    var s = '<g transform="translate(' + (d * 54) + ' -42) scale(' + d + ' 1)">';
    var lid = 'M-38 4 C-26 -44 24 -48 42 -10 C22 -30 -18 -30 -38 4 Z';
    if (st.eyes) s += '<path d="' + lid + '" fill="' + st.eyes + '" opacity=".85"/><path d="' + lid + '" fill="url(#sheen-v)"/>';
    s += '<path d="M-32 4 C-22 -24 18 -30 34 -8 C22 18 -14 24 -32 4 Z" fill="#FFFFFF"/>';
    s += '<g clip-path="url(#clip-eye)"><circle cx="2" cy="-2" r="20" fill="' + c.eye + '"/><circle cx="2" cy="-2" r="20" fill="url(#iris-shade)"/>' +
      '<circle cx="2" cy="-2" r="9" fill="#140818"/><circle cx="9" cy="-9" r="6" fill="#FFFFFF"/><circle cx="-5" cy="6" r="3" fill="#FFFFFF" opacity=".9"/>' +
      '<path d="M-34 -4 C-20 -26 20 -30 36 -10 L36 -30 L-34 -30 Z" fill="#000000" opacity=".08"/></g>';
    s += '<path d="M-33 4 C-22 -25 18 -31 35 -8 L46 -16" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M24 -22 l7 -11 M32 -15 l11 -7 M14 -27 l3 -11" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<path d="M-28 -46 Q2 -62 36 -48" fill="none" stroke="' + c.line + '" stroke-width="7" stroke-linecap="round"/>';
    return s + '</g>';
  }

  function face(st, c) {
    var s = eye(st, c, -1) + eye(st, c, 1);
    s += '<path d="M-3 4 Q-12 26 -2 30 Q6 32 11 27" fill="none" stroke="' + c.line + '" stroke-width="4" stroke-linecap="round"/>';
    var bl = st.blush || '#F7A6B4', op = st.blush ? 1 : 0.6;
    [-1, 1].forEach(function (d) {
      s += '<ellipse cx="' + (d * 86) + '" cy="32" rx="32" ry="19" fill="' + bl + '" opacity="' + (0.28 * op).toFixed(2) + '"/>' +
        '<ellipse cx="' + (d * 86) + '" cy="32" rx="22" ry="12" fill="' + bl + '" opacity="' + (0.42 * op).toFixed(2) + '"/>';
    });
    var lip = st.lips || '#D9767F';
    var lips = 'M-34 62 Q-18 50 0 58 Q18 50 34 62 Q18 92 0 92 Q-18 92 -34 62 Z';
    s += '<path d="' + lips + '" fill="' + lip + '"/><path d="' + lips + '" fill="url(#sheen-v)"/>';
    s += '<path d="M-34 62 Q-16 68 0 66 Q16 68 34 62" fill="none" stroke="#000000" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<ellipse cx="8" cy="78" rx="10" ry="4" fill="#FFFFFF" opacity=".55"/>';
    return s;
  }

  function accessory(st) {
    switch (st.acc) {
      case 'crown': return '<g transform="translate(0 -14)"><path d="M-78 -186 L-90 -250 L-46 -214 L0 -268 L46 -214 L90 -250 L78 -186 Q0 -200 -78 -186 Z" fill="url(#gold)" stroke="#B9800F" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M0 -228 L12 -212 L0 -196 L-12 -212 Z" fill="#E8457F"/><circle cx="-50" cy="-200" r="8" fill="url(#gem)"/><circle cx="50" cy="-200" r="8" fill="url(#gem)"/><circle cx="-90" cy="-252" r="7" fill="url(#pearl)"/><circle cx="90" cy="-252" r="7" fill="url(#pearl)"/><circle cx="0" cy="-270" r="8" fill="url(#pearl)"/></g>';
      case 'bow': {
        var wings = 'M0 0 C-30 -46 -70 -40 -62 0 C-70 40 -30 46 0 0 Z M0 0 C30 -46 70 -40 62 0 C70 40 30 46 0 0 Z';
        return '<g transform="translate(102 -174) rotate(18)"><path d="M-6 6 L-22 50 L-6 42 Z M6 6 L22 50 L6 42 Z" fill="#C23A7A"/><path d="' + wings + '" fill="#FF4FA3"/><path d="' + wings + '" fill="url(#sheen-d)"/><ellipse rx="15" ry="18" fill="#F06AA8"/><ellipse rx="15" ry="18" fill="url(#shade-r)"/></g>';
      }
      case 'flower': return '<path d="M-150 -110 Q-120 -170 -60 -196" stroke="#4FA36B" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="translate(-112 -158)">' + flower(24, '#FFFFFF', '#F6C548') + '</g><g transform="translate(-66 -192)">' + flower(14, '#F7B6D2', '#E04F93') + '</g><g transform="translate(-144 -116)">' + flower(12, '#C9B6F7', '#FFFFFF') + '</g>';
      case 'headband': {
        var s = '<path d="M-144 -82 A150 150 0 0 1 144 -82" fill="none" stroke="#8F5CFF" stroke-width="22" stroke-linecap="round"/><path d="M-138 -90 A146 146 0 0 1 138 -90" fill="none" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>';
        for (var i = 1; i < 8; i++) { var a = Math.PI + Math.PI * i / 8, x = Math.cos(a) * 150, y = -40 + Math.sin(a) * 150; if (y < -70) s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="url(#pearl)"/>'; }
        return s;
      }
      case 'clips': return '<g transform="translate(-120 -150) rotate(-20) scale(.9)">' + sticker('star') + '</g><g transform="translate(-84 -182) rotate(10) scale(.7)">' + sticker('star') + '</g><g transform="translate(122 -150) rotate(20) scale(.9)">' + sticker('heart') + '</g>';
    }
    return '';
  }
  function necklace(st) {
    if (st.neck === 'pearls') {
      var s = '';
      for (var i = 0; i <= 12; i++) {
        var t = i / 12, x = -70 + 140 * t, y = 176 + Math.sin(t * Math.PI) * 50;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8.5" fill="url(#pearl)"/>';
      }
      return s;
    }
    if (st.neck === 'heart') return '<path d="M-66 174 Q0 236 66 174" fill="none" stroke="#D9A43A" stroke-width="4"/><path transform="translate(0 222)" d="' + HEART + '" fill="#E8457F" stroke="#B9800F" stroke-width="3"/><path transform="translate(0 222)" d="' + HEART + '" fill="url(#sheen-d)"/>';
    return '';
  }
  function body(st, c) {
    var o = OUTFITS[st.outfit] || OUTFITS[0];
    var shape = 'M-240 400 L-228 268 Q-218 196 -134 178 L-60 166 Q0 222 60 166 L134 178 Q218 196 228 268 L240 400 Z';
    var s = '<rect x="-38" y="60" width="76" height="140" rx="30" fill="' + c.skin + '"/>';
    s += '<path d="M-38 112 Q0 146 38 112 L38 136 Q0 168 -38 136 Z" fill="#000000" opacity=".08"/>';
    s += '<path d="' + shape + '" fill="' + o.c + '"/>';
    if (o.p !== 'none') s += '<path d="' + shape + '" fill="url(#pat-' + o.p + ')"/>';
    s += '<path d="' + shape + '" fill="url(#sheen-v)"/>';
    s += '<path d="M-150 182 Q-170 240 -164 300 M150 182 Q170 240 164 300" fill="none" stroke="#000000" stroke-opacity=".13" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M-60 166 Q0 222 60 166" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".7"/>';
    return s + necklace(st);
  }
  function washLayer(st) {
    var s = '';
    if (st.messy) {
      s += '<g opacity=".45"><path d="M-110 -170 q20 -30 40 0 q20 30 40 0 q20 -30 40 0" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M40 -190 q16 -24 32 0 q16 24 32 0" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M-170 0 q14 -20 28 0 q14 20 28 0" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/></g>';
      s += '<ellipse cx="70" cy="-176" rx="22" ry="10" transform="rotate(-30 70 -176)" fill="#6FB35E"/><ellipse cx="-150" cy="-60" rx="20" ry="9" transform="rotate(40 -150 -60)" fill="#D98A2B"/><ellipse cx="150" cy="40" rx="20" ry="9" transform="rotate(-50 150 40)" fill="#6FB35E"/>';
    }
    (st.wash || []).forEach(function (w, i) {
      var p = WASH_SPOTS[i];
      if (w === 1) {
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')">';
        [[0, 0, 30], [-30, 10, 20], [28, 14, 22], [6, -30, 14], [-14, -18, 10]].forEach(function (b) {
          s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#FFFFFF" stroke="#B9E2F5" stroke-width="3"/><circle cx="' + (b[0] - b[2] * 0.35).toFixed(1) + '" cy="' + (b[1] - b[2] * 0.35).toFixed(1) + '" r="' + (b[2] * 0.25).toFixed(1) + '" fill="#E3F4FC"/>';
        });
        s += '</g>';
      }
      if (w === 2) s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')" fill="#7CC3EC"><path d="M-16 -10 q-8 12 0 16 q8 -4 0 -16 Z"/><path d="M14 4 q-8 12 0 16 q8 -4 0 -16 Z"/><path d="M0 -30 q-6 9 0 12 q6 -3 0 -12 Z"/></g>';
    });
    return s;
  }

  /* opts.head: head and hair only (for icons and portraits) */
  function girl(st, opts) {
    opts = opts || {};
    var c = CLIENTS[st.client] || CLIENTS[0], h = st.hair || c.hair, s = '';
    s += hairBack(st, h);
    if (!opts.head) s += body(st, c);
    [-1, 1].forEach(function (d) {
      s += '<ellipse cx="' + (d * 128) + '" cy="-30" rx="22" ry="28" fill="' + c.skin + '"/><ellipse cx="' + (d * 128) + '" cy="-30" rx="10" ry="15" fill="#000000" opacity=".07"/>';
    });
    if (!opts.head) s += '<circle cx="-128" cy="0" r="6" fill="url(#gold)"/><circle cx="128" cy="0" r="6" fill="url(#gold)"/>';
    s += '<path d="' + FACE + '" fill="' + c.skin + '"/><path d="' + FACE + '" fill="url(#shade-r)"/>';
    s += face(st, c);
    (st.stickers || []).forEach(function (k) {
      s += '<g transform="translate(' + k.x.toFixed(1) + ' ' + k.y.toFixed(1) + ') scale(1.1)">' + sticker(k.t) + '</g>';
    });
    s += hairFront(st, h);
    s += accessory(st);
    if (!opts.head) s += washLayer(st);
    return s;
  }

  /* ---------- The hand for the nail station ---------- */
  var FINGERS = [
    { x: -112, top: -236, rot: -12, px: -112, py: 40, w: 60 },
    { x: -40, top: -292, rot: -4, px: -40, py: 40, w: 62 },
    { x: 32, top: -288, rot: 4, px: 32, py: 40, w: 62 },
    { x: 104, top: -228, rot: 12, px: 104, py: 40, w: 56 },
    { x: -150, top: -150, rot: -48, px: -150, py: 80, w: 66 }
  ];
  function rotPt(x, y, cx, cy, deg) {
    var r = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
    return { x: cx + dx * Math.cos(r) - dy * Math.sin(r), y: cy + dx * Math.sin(r) + dy * Math.cos(r) };
  }
  function nailCenter(i) { var f = FINGERS[i]; return rotPt(f.x, f.top + 38, f.px, f.py, f.rot); }
  function paint(v) {
    if (v === 'glitter') return 'url(#pat-glitter)';
    if (v === 'rainbow') return 'url(#grad-rainbow)';
    return v;
  }
  function hand(st) {
    var c = CLIENTS[st.client] || CLIENTS[0], o = OUTFITS[st.outfit] || OUTFITS[0], s = '';
    var palm = 'M-150 -20 C-150 -110 150 -110 150 -20 L140 150 C130 200 -130 200 -140 150 Z';
    s += '<rect x="-112" y="120" width="224" height="420" rx="70" fill="' + c.skin + '"/><rect x="-112" y="120" width="224" height="420" rx="70" fill="url(#sheen-v)"/>';
    s += '<rect x="-138" y="262" width="276" height="320" rx="56" fill="' + o.c + '"/>';
    if (o.p !== 'none') s += '<rect x="-138" y="262" width="276" height="320" rx="56" fill="url(#pat-' + o.p + ')"/>';
    s += '<rect x="-138" y="262" width="276" height="40" rx="20" fill="#FFFFFF" opacity=".5"/>';
    FINGERS.forEach(function (f, i) {
      var nails = st.nails || [], gems = st.gems || [], w = f.w, hw = w / 2, len = f.py + 40 - f.top;
      s += '<g transform="rotate(' + f.rot + ' ' + f.px + ' ' + f.py + ')">';
      s += '<rect x="' + (f.x - hw) + '" y="' + f.top + '" width="' + w + '" height="' + len + '" rx="' + hw + '" fill="' + c.skin + '"/>';
      s += '<rect x="' + (f.x - hw) + '" y="' + f.top + '" width="' + w + '" height="' + len + '" rx="' + hw + '" fill="url(#shade-r)"/>';
      s += '<path d="M' + (f.x - 12) + ' ' + (f.top + 110) + ' q12 6 24 0 M' + (f.x - 10) + ' ' + (f.top + 160) + ' q10 5 20 0" stroke="' + c.line + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>';
      var nw = w - 18;
      s += '<rect x="' + (f.x - nw / 2) + '" y="' + (f.top + 9) + '" width="' + nw + '" height="60" rx="' + (nw / 2 - 1) + '" fill="' + (nails[i] ? paint(nails[i]) : '#FBE9EC') + '" stroke="' + c.line + '" stroke-opacity=".6" stroke-width="2.5"/>';
      s += '<path d="M' + (f.x - 9) + ' ' + (f.top + 22) + ' q-4 14 0 30" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="' + (nails[i] ? '.6' : '.4') + '" fill="none"/>';
      if (gems[i]) s += '<g transform="translate(' + f.x + ' ' + (f.top + 42) + ') scale(.75)"><path d="M0 -16 L14 0 L0 16 L-14 0 Z" fill="url(#gem)" stroke="#5FB6E8" stroke-width="2"/><path d="M-6 -5 L0 -11" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></g>';
      s += '</g>';
    });
    s += '<path d="' + palm + '" fill="' + c.skin + '"/><path d="' + palm + '" fill="url(#shade-r)"/>';
    s += '<path d="M-90 -40 q14 8 28 0 M-20 -56 q14 8 28 0 M50 -52 q14 8 28 0" stroke="' + c.line + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/>';
    return s;
  }

  window.Girl = {
    CLIENTS: CLIENTS, STYLES: STYLES, HAIR_COLORS: HAIR_COLORS, OUTFITS: OUTFITS, WASH_SPOTS: WASH_SPOTS,
    defs: defs, girl: girl, hand: hand, nailCenter: nailCenter, sticker: sticker, flower: flower,
    STAR: STAR, HEART: HEART, FINGERS: FINGERS
  };
})();
