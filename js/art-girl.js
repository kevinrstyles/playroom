/* Original salon friends, drawn in code with soft shading.
   Head centre is about (0,-40). Coordinates match the game's wash spots and nail spots. */
(function () {
  'use strict';
  var CLIENTS = [
    { skin: '#F8D5BE', line: '#C98E72', eye: '#7A4E2C', hair: '#5C3420', style: 'long' },
    { skin: '#E6B08A', line: '#A8704E', eye: '#3E2A1A', hair: '#1E1518', style: 'pigtails' },
    { skin: '#9E6646', line: '#6E4128', eye: '#2E1D14', hair: '#24160F', style: 'curly' },
    { skin: '#FBE2D2', line: '#D6A890', eye: '#3D7FB8', hair: '#E8C170', style: 'bob' },
    { skin: '#F9D9C6', line: '#D3A088', eye: '#3D7FB8', hair: '#A8522A', style: 'ponytail' }
  ];
  var STYLES = ['long', 'bob', 'pigtails', 'bun', 'curly', 'ponytail'];
  var HAIR_COLORS = ['#24160F', '#5C3420', '#A8522A', '#E0892E', '#F2C95C', '#FF5FB0', '#9B6BFF', '#38B6FF'];
  var OUTFITS = [
    { c: '#FF4FA3', p: 'dots' }, { c: '#8F5CFF', p: 'stars' }, { c: '#14C4AE', p: 'stripes' },
    { c: '#FFC21A', p: 'none' }, { c: '#FF6B57', p: 'hearts' }, { c: '#3F7BFF', p: 'flowers' }
  ];
  /* spots on the towel / top of the hair, relative to the friend's anchor */
  var WASH_SPOTS = [[-140, -150], [-78, -252], [0, -205], [78, -252], [140, -150]];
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

  /* ================================================================
     Picture-based salon (Sparkle Studio). Everything above stays for
     other games and old callers; everything below draws the finished
     artwork in art/salon/. All portrait layers share one 768 square
     canvas, so they line up when drawn at the same place and size.
     ================================================================ */
  var ART = 'art/salon/';
  var PIC = 768;
  /* where the 768 portrait square sits, relative to the friend's anchor (the old girl origin) */
  var PORTRAIT = { x: -400, y: -410, size: 800 };
  /* where the 1024-unit hand square sits in the stage */
  var HAND = { x: 91, y: 4, k: 0.8 };
  /* face points in the 768 picture, measured on each friend */
  var PICS = [
    { n: 1, hand: 1, style: 'long', shade: 'brunette', eyes: [[323, 333], [452, 333]], mouth: [388, 419], cheeks: [[316, 392], [460, 392]] },
    { n: 2, hand: 2, style: 'pigtails', shade: 'black', eyes: [[323, 335], [453, 335]], mouth: [388, 421], cheeks: [[316, 394], [460, 394]] },
    { n: 3, hand: 3, style: 'curly', shade: 'black', eyes: [[324, 335], [452, 335]], mouth: [388, 423], cheeks: [[316, 395], [460, 395]] },
    { n: 4, hand: 4, style: 'ponytail', shade: 'auburn', eyes: [[323, 333], [452, 333]], mouth: [388, 421], cheeks: [[316, 392], [460, 392]] },
    { n: 5, hand: 1, style: 'bob', shade: 'blonde', eyes: [[323, 333], [452, 333]], mouth: [388, 418], cheeks: [[316, 394], [460, 394]] }
  ];
  /* hair colors: pre-colored pictures where they exist, the silver picture tinted for the rest */
  var SHADES = [
    { id: 'black', c: '#2A1B14', file: true },
    { id: 'brunette', c: '#6B3E22', file: true },
    { id: 'auburn', c: '#A8522A', file: true },
    { id: 'blonde', c: '#F2C95C', file: true },
    { id: 'silver', c: '#DCD8EA' },
    { id: 'pink', c: '#FF5FB0', tint: true },
    { id: 'purple', c: '#9B6BFF', tint: true },
    { id: 'blue', c: '#38B6FF', tint: true },
    { id: 'rainbow', c: 'linear-gradient(135deg, #FF4F9A 0%, #FFC21A 35%, #2ED39A 65%, #38B6FF 100%)', file: true }
  ];
  var LEGACY_HAIR = { '#24160F': 'black', '#1E1518': 'black', '#5C3420': 'brunette', '#A8522A': 'auburn', '#E0892E': 'auburn',
    '#F2C95C': 'blonde', '#E8C170': 'blonde', '#FF5FB0': 'pink', '#9B6BFF': 'purple', '#38B6FF': 'blue' };
  function shadeOf(v) {
    for (var i = 0; i < SHADES.length; i++) if (SHADES[i].id === v) return SHADES[i];
    var id = LEGACY_HAIR[String(v).toUpperCase()] || 'brunette';
    for (var j = 0; j < SHADES.length; j++) if (SHADES[j].id === id) return SHADES[j];
    return SHADES[1];
  }
  function hairHref(style, shade) {
    var s = shadeOf(shade);
    return s.file ? 'hair-colors/hair-' + style + '-' + s.id : 'hair-' + style;
  }
  /* accessories: x, y (centre) and width are percent of the portrait square, r is rotation */
  var BOWED = { pigtails: 1, bun: 1, ponytail: 1 }; /* hair pictures with pink bows or bands drawn in */
  var BOW_SPOT = { bun: [14, 22], pigtails: [23, 20], curly: [20, 22] };
  var ACCS = [
    { id: 'none' },
    { id: 'crown', file: 'acc-crown' },
    { id: 'headband', file: 'acc-headband' },
    { id: 'clips', file: 'acc-clips' },
    { id: 'flower', file: 'acc-flower' },
    { id: 'bow', file: 'acc-bow', bow: true },
    { id: 'daisy', file: 'bow-daisy', bow: true },
    { id: 'dots', file: 'bow-dots', bow: true },
    { id: 'pearl', file: 'bow-pearl', bow: true },
    { id: 'rainbow', file: 'bow-rainbow', bow: true },
    { id: 'ruby', file: 'bow-ruby', bow: true },
    { id: 'star', file: 'bow-star', bow: true }
  ];
  var BOWS = [
    { id: 'bow', file: 'acc-bow' }, { id: 'daisy', file: 'bow-daisy' }, { id: 'dots', file: 'bow-dots' }, { id: 'pearl', file: 'bow-pearl' },
    { id: 'rainbow', file: 'bow-rainbow' }, { id: 'ruby', file: 'bow-ruby' }, { id: 'star', file: 'bow-star' }
  ];
  var BOW_PLACES = ['left', 'right', 'centre', 'pair'];
  function bowOf(id) { for (var i = 0; i < BOWS.length; i++) if (BOWS[i].id === id) return BOWS[i]; return null; }
  function defaultBowAt(style) { return style === 'pigtails' ? 'pair' : 'right'; }
  /* bows go beside the parting; centre sits on top of the head; a pair is a little smaller */
  function bowPic(st) {
    var b = bowOf(st.bow);
    if (!b) return '';
    var style = st.style || 'towel', at = st.bowAt || defaultBowAt(style);
    var spot = style === 'towel' ? [14, 25] : (BOW_SPOT[style] || [16, 22]);
    if (blondeFive(st)) spot = BOW_SPOT.bob || [16, 22];
    if (at === 'centre') return place(b.file, [50, style === 'towel' ? 19 : 14, 22, 0]);
    if (at === 'pair') return place(b.file, [50 - spot[0], spot[1], 18, -16]) + place(b.file, [50 + spot[0], spot[1], 18, 16]);
    var sign = at === 'left' ? -1 : 1;
    return place(b.file, [50 + sign * spot[0], spot[1], 22, sign * 16]);
  }
  /* looks saved before bows had their own slot kept the bow in the accessory slot */
  function upgradeLook(st) {
    var a = accOf(st.acc);
    if (a.bow) { st.bow = a.id; st.acc = 'none'; if (!st.bowAt) st.bowAt = st.style === 'pigtails' ? 'pair' : 'right'; }
    if (st.bow === undefined) st.bow = 'none';
    return st;
  }
  var ACC_SPOT = {
    crown: { def: [50, 13, 34, 0], bun: [50, 13, 34, 0], towel: [50, 11, 34, 0] },
    headband: { def: [50, 24, 65, 0, 0.8], bun: [50, 25, 65, 0, 0.8], towel: [50, 27, 62, 0, 0.8] },
    clips: { def: [64, 22, 22, 15], towel: [66, 20, 22, 15] },
    flower: { def: [67, 20, 22, 0], towel: [68, 18, 22, 0] }
  };
  var NECKS = [{ id: 'none' }, { id: 'pearls', file: 'neck-pearls' }, { id: 'heart', file: 'neck-heart' }];
  /* x, y, width in percent; the pearl strand is built from single pearls */
  var NECK_SPOT = { heart: [50, 70.5, 27], pearls: [50, 72.5, 11] }; /* pearls: lowest point y (percent), number of pearls */
  var POLISH_NAMES = { '#FF4FA3': 'pink', '#E0115F': 'raspberry', '#9B6BFF': 'purple', '#38B6FF': 'blue', '#2ED39A': 'mint', '#FFC21A': 'yellow', glitter: 'glitter', rainbow: 'rainbow' };
  function polishName(v) { return POLISH_NAMES[String(v).toUpperCase()] || POLISH_NAMES[v] || 'pink'; }
  /* nail centres (1024 scale), thumb to pinky, per hand picture */
  var NAILS = {
    1: [[187, 532], [371, 199], [540, 123], [693, 199], [843, 326]],
    2: [[190, 550], [372, 193], [549, 125], [719, 196], [842, 340]],
    3: [[185, 539], [373, 192], [544, 122], [704, 191], [845, 338]],
    4: [[188, 550], [364, 194], [541, 121], [705, 182], [843, 326]]
  };
  var OUTFIT_FILES = { dots: 'outfit-dots', stars: 'outfit-stars', stripes: 'outfit-stripes', none: 'outfit-ruffle', hearts: 'outfit-hearts', flowers: 'outfit-flowers' };
  var SPARK = 'M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20 Z';

  function pic(name, x, y, w, h, extra) {
    return '<image href="' + ART + name + '.webp" x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" width="' + (+w).toFixed(1) + '" height="' + (+(h === undefined ? w : h)).toFixed(1) + '" preserveAspectRatio="xMidYMid meet"' + (extra || '') + '/>';
  }
  /* a tray or topbar icon: one picture in a small svg */
  function picIcon(name, pad) {
    pad = pad || 0;
    return '<svg viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (100 + pad * 2) + ' ' + (100 + pad * 2) + '">' + pic(name, 0, 0, 100, 100) + '</svg>';
  }
  function tintMatrix(hex) {
    var t = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; });
    var Lhi = 0.95, Llo = 0.61, rows = [];
    t.forEach(function (c) {
      var hi = c * 0.62 + 0.38, lo = c * 0.6, slope = (hi - lo) / (Lhi - Llo), icpt = lo - slope * Llo;
      rows.push([slope * 0.3, slope * 0.59, slope * 0.11, 0, icpt].map(function (v) { return v.toFixed(3); }).join(' '));
    });
    rows.push('0 0 0 1 0');
    return rows.join(' ');
  }
  function picDefs() {
    var s = '<defs>';
    SHADES.forEach(function (h) {
      if (h.tint) s += '<filter id="tint-' + h.id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + tintMatrix(h.c) + '"/></filter>';
    });
    /* keeps only the pink bows and bands of a silver hair picture, so they stay pink when the hair is tinted */
    s += '<filter id="keep-pink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  5 -5 0 0 -0.75" result="pink"/><feComposite in="pink" in2="SourceGraphic" operator="in"/></filter>';
    s += '<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>';
    s += '<filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>';
    /* the front of the neck, redrawn over a necklace so its back half hides behind the neck */
    s += '<clipPath id="neck-front"><path d="M338 436 L436 436 L440 470 L446 503 L328 503 L334 470 Z"/></clipPath>';
    s += '<clipPath id="neck-side"><path d="M340 428 L432 428 L437 480 L335 480 Z"/></clipPath>';
    s += '<clipPath id="pearl-one"><circle cx="256" cy="394" r="41"/></clipPath>';
    s += '<linearGradient id="vanity" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".25" stop-color="#FBEFF6"/><stop offset="1" stop-color="#F3D6E6"/></linearGradient>';
    s += '<linearGradient id="cuff-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1030" stop-opacity=".18"/><stop offset=".35" stop-color="#FFFFFF" stop-opacity=".3"/><stop offset=".7" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#2A1030" stop-opacity=".2"/></linearGradient>';
    return s + '</defs>';
  }

  function picOf(st) { return PICS[st.client] || PICS[0]; }
  /* friend 5 has her own picture with the blonde bob drawn around her glasses */
  function blondeFive(st) { return picOf(st).n === 5 && st.style === 'bob' && shadeOf(st.hair).id === 'blonde'; }
  function baseName(st) { var c = picOf(st); if (blondeFive(st)) return 'friend-5-blonde'; return (st.style ? '' : 'towels/') + 'friend-' + c.n; }
  function place(name, spot, extra) {
    var w = spot[2] * PIC / 100, cx = spot[0] * PIC / 100, cy = spot[1] * PIC / 100;
    var tr = '';
    if (spot[3]) tr += 'rotate(' + spot[3] + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') ';
    if (spot[4] && spot[4] !== 1) tr += 'translate(0 ' + (cy * (1 - spot[4])).toFixed(1) + ') scale(1 ' + spot[4] + ') ';
    tr = tr ? ' transform="' + tr + '"' : '';
    return pic(name, cx - w / 2, cy - w / 2, w, w, tr + (extra || ''));
  }
  function makeup(st, c) {
    var s = '';
    if (st.blush) c.cheeks.forEach(function (p) {
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="32" ry="19" fill="' + st.blush + '" fill-opacity=".55" filter="url(#soft)"/>';
    });
    if (st.eyes) c.eyes.forEach(function (p, i) {
      var d = i ? 1 : -1;
      s += '<path transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + d + ' 1)" d="M50 -7 C42 -38 -22 -42 -40 -15 C-22 -25 26 -28 50 -7 Z" fill="' + st.eyes + '" fill-opacity=".8" filter="url(#soft2)" style="mix-blend-mode:multiply"/>';
    });
    if (st.lips) {
      var m = c.mouth;
      var lips = 'M-37 -9 Q-20 -13 -8 -10 Q0 -13 8 -10 Q20 -13 37 -9 Q24 13 0 13 Q-24 13 -37 -9 Z';
      s += '<g transform="translate(' + m[0] + ' ' + m[1] + ')"><path d="' + lips + '" fill="' + st.lips + '" fill-opacity=".72" filter="url(#soft2)"/>' +
        '<ellipse cx="6" cy="5" rx="9" ry="3" fill="#FFFFFF" fill-opacity=".55"/></g>';
    }
    return s;
  }
  function outfitOf(st) {
    if (st.outfit === null || st.outfit === undefined || st.outfit < 0) return null;
    return OUTFITS[st.outfit] || null;
  }
  function accOf(id) { for (var i = 0; i < ACCS.length; i++) if (ACCS[i].id === id) return ACCS[i]; return ACCS[0]; }
  function accessoryPic(st) {
    var a = accOf(st.acc), style = st.style || 'towel';
    if (!a.file) return '';
    if (a.bow) {
      var b = BOW_SPOT[style] || [16, 22];
      if (style === 'pigtails') return place(a.file, [50 - b[0], b[1], 18, -16]) + place(a.file, [50 + b[0], b[1], 18, 16]);
      return place(a.file, [50 + b[0], b[1], 22, 16]);
    }
    var t = ACC_SPOT[a.id];
    return place(a.file, t[style] || t.def);
  }
  function neckPic(st) {
    var n = st.neck, spot = NECK_SPOT[n];
    if (!spot) return '';
    var s;
    if (n === 'pearls') {
      /* neck-pearls is drawn as a flat loop seen from above, so string its own pearls into a strand that
         hangs from behind the neck (one pearl cut from the picture, repeated along a curve) */
      var A = [338, 470], B = [434, 470], C = [386, 2 * (spot[1] * PIC / 100) - 470], pts = [], L = 0, prev = null;
      for (var q = 0; q <= 60; q++) {
        var t = q / 60, u = 1 - t, p = [u * u * A[0] + 2 * t * u * C[0] + t * t * B[0], u * u * A[1] + 2 * t * u * C[1] + t * t * B[1]];
        if (prev) L += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        pts.push({ p: p, l: L }); prev = p;
      }
      var n2 = spot[2], beads = [];
      for (var b = 0; b < n2; b++) {
        var want = L * b / (n2 - 1), k2 = 0;
        while (k2 < pts.length - 1 && pts[k2].l < want) k2++;
        var tt = b / (n2 - 1);
        beads.push({ x: pts[k2].p[0], y: pts[k2].p[1], r: 8.5 + 5.5 * Math.sin(Math.PI * tt), o: Math.abs(tt - 0.5) });
      }
      beads.sort(function (a2, b2) { return b2.o - a2.o; });
      s = '';
      beads.forEach(function (d) {
        s += '<svg x="' + (d.x - d.r).toFixed(1) + '" y="' + (d.y - d.r).toFixed(1) + '" width="' + (d.r * 2).toFixed(1) + '" height="' + (d.r * 2).toFixed(1) + '" viewBox="215 353 82 82"><g clip-path="url(#pearl-one)">' + pic('neck-pearls', 0, 0, 512, 512) + '</g></svg>';
      });
      return s + pic(baseName(st), 0, 0, PIC, PIC, ' clip-path="url(#neck-side)"');
    }
    s = place('neck-' + n, spot);
    return s + pic(baseName(st), 0, 0, PIC, PIC, ' clip-path="url(#neck-front)"');
  }
  function hairPic(st) {
    if (!st.style || blondeFive(st)) return '';
    var sh = shadeOf(st.hair);
    if (!sh.tint) return pic(hairHref(st.style, sh.id), 0, 0, PIC, PIC);
    var s = pic(hairHref(st.style, sh.id), 0, 0, PIC, PIC, ' filter="url(#tint-' + sh.id + ')"');
    if (BOWED[st.style]) s += pic('hair-' + st.style, 0, 0, PIC, PIC, ' filter="url(#keep-pink)"');
    return s;
  }
  /* every portrait layer, in 768 picture units */
  function layers(st, opts) {
    opts = opts || {};
    var c = picOf(st), k = PORTRAIT.size / PIC, s = '';
    s += pic(baseName(st), 0, 0, PIC, PIC);
    s += makeup(st, c);
    var o = outfitOf(st);
    if (o) s += pic(OUTFIT_FILES[o.p] || 'outfit-ruffle', 0, 0, PIC, PIC);
    s += neckPic(st);
    s += hairPic(st);
    s += accessoryPic(st);
    s += bowPic(st);
    if (!opts.noStickers) (st.stickers || []).forEach(function (t) {
      var x = (t.x - PORTRAIT.x) / k, y = (t.y - PORTRAIT.y) / k;
      s += pic('sticker-' + t.t, x - 34, y - 34, 68, 68);
    });
    return s;
  }
  function washPic(st) {
    var s = '', w = st.wash || [];
    w.forEach(function (v, i) {
      var p = WASH_SPOTS[i];
      if (!p) return;
      if (v === 0) {
        var rot = [-25, 35, -10, 50, 15][i % 5];
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + rot + ')">' + pic('messy-' + (i % 3 + 1), -44, -44, 88, 88) + '</g>';
      }
      if (v === 1) s += pic('foam', p[0] - 82, p[1] - 76, 164, 164);
      if (v === 2) s += pic('water-drops', p[0] - 50, p[1] - 44, 100, 100);
    });
    return s;
  }
  /* the friend for the studio, in the old girl-local units (anchor at 0,0) */
  function photoGirl(st, opts) {
    opts = opts || {};
    var k = PORTRAIT.size / PIC, s = '';
    s += '<g transform="translate(' + PORTRAIT.x + ' ' + PORTRAIT.y + ') scale(' + k.toFixed(5) + ')">' + layers(st) + '</g>';
    if (st.shiny && !opts.noFx) {
      [[-150, -230, 1], [168, -170, .8], [-196, -40, .7], [120, -300, .6]].forEach(function (p) {
        s += '<path transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')" d="' + SPARK + '" fill="#FFFFFF" stroke="#FFE48A" stroke-width="3"/>';
      });
    }
    if (!opts.noFx) s += washPic(st);
    return s;
  }
  /* head-and-shoulders crop of the friend as a nested svg: box is x, y, size in the parent */
  function headIcon(st, x, y, size, vb) {
    vb = vb || '138 26 500 500';
    var a = '';
    if (x !== undefined) a = ' x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '"';
    return '<svg' + a + ' viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice">' + layers(st) + '</svg>';
  }

  /* ---------- the hand for the nail station, from the pictures ---------- */
  function handN(st) { return picOf(st).hand; }
  function handNail(st, i) {
    var p = NAILS[handN(st)][i];
    return { x: HAND.x + p[0] * HAND.k, y: HAND.y + p[1] * HAND.k };
  }
  function handPic(st) {
    var n = handN(st), nails = st.nails || [], gems = st.gems || [], s = '';
    var o = outfitOf(st), cuff = o ? o.c : '#FF8FC4';
    s += '<g transform="translate(' + HAND.x + ' ' + HAND.y + ') scale(' + HAND.k + ')">';
    s += '<defs>';
    NAILS[n].forEach(function (p, i) { s += '<clipPath id="nail-clip-' + i + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="56"/></clipPath>'; });
    s += '</defs>';
    s += pic('hand-' + n, 0, 0, 1024, 1024);
    NAILS[n].forEach(function (p, i) {
      if (nails[i]) s += '<g clip-path="url(#nail-clip-' + i + ')">' + pic('nails/hand-' + n + '-' + polishName(nails[i]) + '-overlay', 0, 0, 1024, 1024) + '</g>';
    });
    NAILS[n].forEach(function (p, i) {
      if (gems[i]) s += pic('nail-gem', p[0] - 30, p[1] - 28, 60, 60);
    });
    /* sleeve: hides the cut edge of the wrist */
    s += '<rect x="360" y="900" width="364" height="1600" rx="70" fill="' + cuff + '"/>';
    if (o && o.p !== 'none') s += '<rect x="360" y="900" width="364" height="1600" rx="70" fill="url(#pat-' + o.p + ')"/>';
    s += '<rect x="360" y="900" width="364" height="1600" rx="70" fill="url(#cuff-sheen)"/>';
    s += '<rect x="350" y="884" width="384" height="52" rx="26" fill="#FFFFFF"/><rect x="350" y="884" width="384" height="52" rx="26" fill="url(#sheen-v)"/>';
    for (var i = 0; i < 7; i++) s += '<circle cx="' + (380 + i * 54) + '" cy="910" r="24" fill="#FFFFFF"/>';
    return s + '</g>';
  }

  window.Girl = {
    CLIENTS: CLIENTS, STYLES: STYLES, HAIR_COLORS: HAIR_COLORS, OUTFITS: OUTFITS, WASH_SPOTS: WASH_SPOTS,
    defs: defs, girl: girl, hand: hand, nailCenter: nailCenter, sticker: sticker, flower: flower,
    STAR: STAR, HEART: HEART, FINGERS: FINGERS,
    /* picture-based salon (Sparkle Studio) */
    ART: ART, PICS: PICS, SHADES: SHADES, ACCS: ACCS, NECKS: NECKS, PORTRAIT: PORTRAIT, HAND: HAND, NAILS: NAILS,
    pic: pic, picIcon: picIcon, picDefs: picDefs, shadeOf: shadeOf, hairHref: hairHref, layers: layers,
    photoGirl: photoGirl, headIcon: headIcon, handPic: handPic, handNail: handNail, polishName: polishName,
    BOWS: BOWS, BOW_PLACES: BOW_PLACES, defaultBowAt: defaultBowAt, upgradeLook: upgradeLook
  };
})();
