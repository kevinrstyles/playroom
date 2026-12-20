/* Original puppy clients for the grooming salon, drawn in code with soft shading.
   Head centre is about (0,-40). Uses the shared patterns and stickers from art-girl.js. */
(function () {
  'use strict';
  var G = window.Girl;
  var INK = '#2A1A2E';
  var CLIENTS = [
    { fur: '#F6E3C0', muzzle: '#FFF6E6', chest: null, ear: null, nose: '#E87C9A', eye: '#5A3A22', style: 'neat' },
    { fur: '#F59A55', muzzle: '#FFF1E2', chest: '#FFF6EC', ear: null, nose: '#3A2430', eye: '#3A2418', style: 'fluffy-ears' },
    { fur: '#8A5A3A', muzzle: '#C29266', chest: '#FFF6EC', ear: null, nose: '#2A1A1E', eye: '#C9892A', style: 'teddy' },
    { fur: '#FFFFFF', muzzle: '#FFFFFF', chest: null, ear: '#2E2838', nose: '#2A1A1E', eye: '#2A1A1E', style: 'curly', spots: true }
  ];
  var STYLES = ['neat', 'topknot', 'fluffy-ears', 'teddy', 'lion', 'curly', 'braids'];
  var FUR_COLORS = ['#FFFFFF', '#F6E3C0', '#F59A55', '#8A5A3A', '#3A3340', '#FF8FC8', '#B48CFF', '#7FD0FF'];
  var OUTFITS = [
    { c: '#FF4FA3', p: 'dots', k: 'bandana' }, { c: '#8F5CFF', p: 'stars', k: 'sweater' }, { c: '#14C4AE', p: 'stripes', k: 'sweater' },
    { c: '#FFC21A', p: 'none', k: 'ruffle' }, { c: '#FF6B57', p: 'hearts', k: 'bandana' }, { c: '#3F7BFF', p: 'flowers', k: 'vest' }
  ];
  var WASH_SPOTS = [[-118, -140], [0, -185], [118, -140], [-160, 40], [160, 40]];

  function darken(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(v * (1 - k)))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function puff(x, y, r, c) {
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="url(#shade-r)"/>';
  }
  function ribbon(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0 C-14 -20 -32 -18 -28 0 C-32 18 -14 20 0 0 Z M0 0 C14 -20 32 -18 28 0 C32 18 14 20 0 0 Z" fill="#FF4FA3"/><circle r="8" fill="#FF8FC8"/></g>';
  }

  function furBack(st, f) {
    var s = '';
    if (st.style === 'lion') {
      for (var a = 0; a < 360; a += 24) {
        var r = a * Math.PI / 180;
        s += puff(Math.cos(r) * 162, -30 + Math.sin(r) * 150, 66, f);
      }
    }
    return s;
  }
  function furFront(st, f) {
    var s = '', i, a, r;
    switch (st.style) {
      case 'topknot':
        s += puff(-46, -186, 46, f) + puff(46, -186, 46, f) + puff(0, -226, 52, f) + puff(0, -180, 44, f);
        s += '<rect x="-48" y="-160" width="96" height="18" rx="9" fill="#FF4FA3"/><rect x="-48" y="-160" width="96" height="18" rx="9" fill="url(#sheen-v)"/>' + ribbon(0, -151);
        break;
      case 'fluffy-ears':
        [-1, 1].forEach(function (d) {
          for (i = 0; i < 5; i++) s += puff(d * (158 + i * 6), -70 + i * 58, 50 - i * 2, f);
        });
        break;
      case 'teddy':
        for (a = 200; a <= 340; a += 20) { r = a * Math.PI / 180; s += puff(Math.cos(r) * 142, -40 + Math.sin(r) * 132, 42, f); }
        s += puff(-150, 30, 40, f) + puff(150, 30, 40, f);
        break;
      case 'curly':
        for (i = -2; i <= 2; i++) s += puff(i * 44, -178 + Math.abs(i) * 12, 32, f);
        [-1, 1].forEach(function (d) { for (i = 0; i < 4; i++) s += puff(d * 160, -60 + i * 44, 30, f); });
        s += '<path d="M-70 -186 q10 -12 20 0 M-26 -196 q10 -12 20 0 M18 -196 q10 -12 20 0 M62 -186 q10 -12 20 0" fill="none" stroke="#000000" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>';
        break;
      case 'braids':
        [-1, 1].forEach(function (d) {
          for (i = 0; i < 4; i++) s += '<ellipse cx="' + (d * 160) + '" cy="' + (30 + i * 40) + '" rx="26" ry="24" fill="' + f + '"/><ellipse cx="' + (d * 160) + '" cy="' + (30 + i * 40) + '" rx="26" ry="24" fill="url(#shade-r)"/><path d="M' + (d * 160 - 18) + ' ' + (30 + i * 40 + 6) + ' q18 -12 36 0" fill="none" stroke="#000000" stroke-opacity=".15" stroke-width="4"/>';
          s += ribbon(d * 160, 6) + puff(d * 160, 196, 20, f);
        });
        break;
    }
    if (st.shiny) s += '<path d="M-80 -160 Q-30 -186 30 -180" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity=".5"/><path d="M60 -170 Q90 -160 110 -140" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".4"/>';
    return s;
  }

  function outfit(st, d) {
    if (st.outfit === null || st.outfit === undefined || st.outfit < 0) return '';
    var o = OUTFITS[st.outfit], s = '', shape;
    if (o.k === 'bandana') {
      shape = 'M-134 124 Q0 166 134 124 L0 336 Z';
      s += '<path d="' + shape + '" fill="' + o.c + '"/>' + (o.p !== 'none' ? '<path d="' + shape + '" fill="url(#pat-' + o.p + ')"/>' : '') + '<path d="' + shape + '" fill="url(#sheen-v)"/>';
      s += '<path d="M-142 112 Q0 154 142 112 L142 136 Q0 178 -142 136 Z" fill="' + darken(o.c, 0.12) + '"/>';
    } else if (o.k === 'ruffle') {
      for (var i = 0; i <= 8; i++) {
        var t = i / 8, x = -140 + 280 * t, y = 132 + Math.sin(t * Math.PI) * 44;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="34" fill="' + o.c + '"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="34" fill="url(#shade-r)"/>';
      }
    } else {
      shape = 'M-208 400 C-214 280 -172 176 -104 132 Q0 172 104 132 C172 176 214 280 208 400 Z';
      s += '<path d="' + shape + '" fill="' + o.c + '"/>' + (o.p !== 'none' ? '<path d="' + shape + '" fill="url(#pat-' + o.p + ')"/>' : '') + '<path d="' + shape + '" fill="url(#sheen-v)"/>';
      if (o.k === 'vest') s += '<path d="M0 176 L0 400" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="5"/><circle cx="-16" cy="220" r="8" fill="#FFFFFF"/><circle cx="-16" cy="280" r="8" fill="#FFFFFF"/><circle cx="-16" cy="340" r="8" fill="#FFFFFF"/>';
      s += '<path d="M-108 128 Q0 170 108 128 L108 158 Q0 200 -108 158 Z" fill="' + darken(o.c, 0.15) + '"/>';
      s += '<path d="M-80 146 l0 24 M-40 156 l0 26 M0 160 l0 26 M40 156 l0 26 M80 146 l0 24" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="4"/>';
    }
    return s;
  }
  function collar(st) {
    if (st.neck === 'pearls') {
      var s = '';
      for (var i = 0; i <= 12; i++) {
        var t = i / 12, x = -104 + 208 * t, y = 120 + Math.sin(t * Math.PI) * 40;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="url(#pearl)"/>';
      }
      return s;
    }
    if (st.neck === 'heart') {
      return '<path d="M-108 112 Q0 158 108 112 L108 132 Q0 178 -108 132 Z" fill="#FF4FA3"/><path d="M-108 112 Q0 158 108 112 L108 132 Q0 178 -108 132 Z" fill="url(#sheen-v)"/>' +
        '<circle cx="0" cy="160" r="7" fill="url(#gold)"/><path transform="translate(0 186) scale(1.1)" d="' + G.HEART + '" fill="url(#gold)" stroke="#B9800F" stroke-width="2"/>';
    }
    return '';
  }
  function accessory(st) {
    switch (st.acc) {
      case 'crown': return '<g transform="translate(0 -176) scale(.8)"><path d="M-78 10 L-90 -54 L-46 -18 L0 -72 L46 -18 L90 -54 L78 10 Q0 -4 -78 10 Z" fill="url(#gold)" stroke="#B9800F" stroke-width="4" stroke-linejoin="round"/><path d="M0 -32 L12 -16 L0 0 L-12 -16 Z" fill="#E8457F"/><circle cx="-50" cy="-4" r="8" fill="url(#gem)"/><circle cx="50" cy="-4" r="8" fill="url(#gem)"/><circle cx="0" cy="-74" r="8" fill="url(#pearl)"/></g>';
      case 'bow': return '<g transform="translate(118 -150) rotate(18) scale(.9)"><path d="M0 0 C-30 -46 -70 -40 -62 0 C-70 40 -30 46 0 0 Z M0 0 C30 -46 70 -40 62 0 C70 40 30 46 0 0 Z" fill="#FF4FA3"/><path d="M0 0 C-30 -46 -70 -40 -62 0 C-70 40 -30 46 0 0 Z M0 0 C30 -46 70 -40 62 0 C70 40 30 46 0 0 Z" fill="url(#sheen-d)"/><ellipse rx="15" ry="18" fill="#F06AA8"/></g>';
      case 'flower': return '<g transform="translate(-120 -146)">' + G.flower(24, '#FFFFFF', '#F6C548') + '</g><g transform="translate(-78 -180)">' + G.flower(14, '#F7B6D2', '#E04F93') + '</g>';
      case 'headband': {
        var s = '<path d="M-140 -90 A146 140 0 0 1 140 -90" fill="none" stroke="#8F5CFF" stroke-width="22" stroke-linecap="round"/>';
        for (var i = 1; i < 8; i++) { var a = Math.PI + Math.PI * i / 8, x = Math.cos(a) * 146, y = -40 + Math.sin(a) * 140; if (y < -80) s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="url(#pearl)"/>'; }
        return s;
      }
      case 'clips': return '<g transform="translate(-118 -146) rotate(-20) scale(.9)">' + G.sticker('star') + '</g><g transform="translate(-80 -176) rotate(10) scale(.7)">' + G.sticker('star') + '</g><g transform="translate(120 -146) rotate(20) scale(.9)">' + G.sticker('heart') + '</g>';
    }
    return '';
  }
  function face(st, d, f) {
    var s = '', happy = st.mood === 'happy';
    s += '<ellipse cx="0" cy="40" rx="82" ry="60" fill="' + d.muzzle + '"/><ellipse cx="0" cy="40" rx="82" ry="60" fill="url(#sheen-v)" opacity=".6"/>';
    [-1, 1].forEach(function (k) {
      var ex = k * 60, ey = -48;
      if (happy) {
        s += '<path d="M' + (ex - 24) + ' ' + (ey + 8) + ' Q' + ex + ' ' + (ey - 22) + ' ' + (ex + 24) + ' ' + (ey + 8) + '" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>';
      } else {
        s += '<ellipse cx="' + ex + '" cy="' + ey + '" rx="29" ry="32" fill="#FFFFFF"/>' +
          '<circle cx="' + (ex + k * 2) + '" cy="' + (ey + 4) + '" r="22" fill="' + d.eye + '"/><circle cx="' + (ex + k * 2) + '" cy="' + (ey + 4) + '" r="22" fill="url(#iris-shade)"/>' +
          '<circle cx="' + (ex + k * 2) + '" cy="' + (ey + 4) + '" r="11" fill="#140818"/><circle cx="' + (ex + k * 2 + 8) + '" cy="' + (ey - 5) + '" r="8" fill="#FFFFFF"/><circle cx="' + (ex + k * 2 - 7) + '" cy="' + (ey + 13) + '" r="3.5" fill="#FFFFFF"/>' +
          '<path d="M' + (ex - 28) + ' ' + (ey - 4) + ' Q' + ex + ' ' + (ey - 52) + ' ' + (ex + 28) + ' ' + (ey - 4) + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M' + (ex + k * 22) + ' ' + (ey - 22) + ' l' + (k * 10) + ' -9 M' + (ex + k * 28) + ' ' + (ey - 10) + ' l' + (k * 12) + ' -4" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      }
      s += '<ellipse cx="' + ex + '" cy="' + (ey - 52) + '" rx="13" ry="7" fill="' + darken(f, 0.25) + '" opacity=".7"/>';
      s += '<ellipse cx="' + (k * 104) + '" cy="16" rx="24" ry="14" fill="#FF8FB1" opacity=".55"/>';
    });
    s += '<ellipse cx="0" cy="10" rx="27" ry="19" fill="' + d.nose + '"/><ellipse cx="-8" cy="4" rx="9" ry="5" fill="#FFFFFF" opacity=".55"/>';
    if (happy) {
      s += '<path d="M0 28 L0 44" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M-36 48 Q0 108 36 48 Q0 60 -36 48 Z" fill="#7A2E3B" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><ellipse cx="0" cy="80" rx="16" ry="12" fill="#FF7A93"/>';
    } else {
      s += '<path d="M0 28 L0 46 M-32 50 Q-16 66 0 46 Q16 66 32 50" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return s;
  }
  function washLayer(st) {
    var s = '';
    if (st.messy) {
      s += '<ellipse cx="-70" cy="-150" rx="34" ry="20" fill="#8A5A2B" opacity=".55"/><ellipse cx="96" cy="-100" rx="24" ry="14" fill="#8A5A2B" opacity=".5"/><ellipse cx="-140" cy="60" rx="26" ry="16" fill="#8A5A2B" opacity=".5"/><ellipse cx="60" cy="250" rx="40" ry="22" fill="#8A5A2B" opacity=".45"/>';
      s += '<ellipse cx="70" cy="-170" rx="22" ry="10" transform="rotate(-30 70 -170)" fill="#6FB35E"/><ellipse cx="-150" cy="-50" rx="20" ry="9" transform="rotate(40 -150 -50)" fill="#D98A2B"/><ellipse cx="150" cy="60" rx="20" ry="9" transform="rotate(-50 150 60)" fill="#6FB35E"/>';
    }
    (st.wash || []).forEach(function (w, i) {
      var p = WASH_SPOTS[i];
      if (w === 1) {
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')">';
        [[0, 0, 30], [-30, 10, 20], [28, 14, 22], [6, -30, 14], [-14, -18, 10]].forEach(function (b) {
          s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#FFFFFF" stroke="#B9E2F5" stroke-width="3"/>';
        });
        s += '</g>';
      }
      if (w === 2) s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')" fill="#7CC3EC"><path d="M-16 -10 q-8 12 0 16 q8 -4 0 -16 Z"/><path d="M14 4 q-8 12 0 16 q8 -4 0 -16 Z"/><path d="M0 -30 q-6 9 0 12 q6 -3 0 -12 Z"/></g>';
    });
    return s;
  }

  /* opts.head: head only (for icons and portraits) */
  function dog(st, opts) {
    opts = opts || {};
    var d = CLIENTS[st.client] || CLIENTS[0], f = st.fur || d.fur, line = darken(f, 0.22), s = '';
    s += furBack(st, f);
    if (!opts.head) {
      var chest = 'M-210 400 C-220 260 -170 150 -90 110 L90 110 C170 150 220 260 210 400 Z';
      s += '<path d="' + chest + '" fill="' + f + '" stroke="' + line + '" stroke-width="5"/><path d="' + chest + '" fill="url(#sheen-v)"/>';
      if (d.chest && !st.fur) s += '<ellipse cx="0" cy="260" rx="92" ry="120" fill="' + d.chest + '"/>';
      if (d.spots) s += '<circle cx="-120" cy="300" r="22" fill="#2E2838"/><circle cx="110" cy="220" r="16" fill="#2E2838"/>';
      s += outfit(st, d) + collar(st);
    }
    s += '<ellipse cx="0" cy="-40" rx="152" ry="138" fill="' + f + '" stroke="' + line + '" stroke-width="5"/><ellipse cx="0" cy="-40" rx="152" ry="138" fill="url(#shade-r)"/>';
    if (d.spots) s += '<circle cx="72" cy="-120" r="24" fill="#2E2838"/><circle cx="-96" cy="20" r="14" fill="#2E2838"/>';
    [-1, 1].forEach(function (k) {
      var ec = (k === -1 && d.ear) ? d.ear : (st.fur ? f : darken(f, 0.12));
      s += '<ellipse cx="' + (k * 152) + '" cy="-50" rx="46" ry="86" transform="rotate(' + (k * 14) + ' ' + (k * 152) + ' -50)" fill="' + ec + '"/>';
      s += '<ellipse cx="' + (k * 152) + '" cy="-50" rx="46" ry="86" transform="rotate(' + (k * 14) + ' ' + (k * 152) + ' -50)" fill="url(#sheen-v)"/>';
    });
    s += face(st, d, f);
    (st.stickers || []).forEach(function (k) {
      s += '<g transform="translate(' + k.x.toFixed(1) + ' ' + k.y.toFixed(1) + ') scale(1.1)">' + G.sticker(k.t) + '</g>';
    });
    s += furFront(st, f);
    s += accessory(st);
    if (!opts.head) s += washLayer(st);
    return s;
  }

  /* ---------- The paw for the nail station ---------- */
  var TOES = [[-124, -40], [-44, -92], [44, -92], [124, -40]];
  function clawCenter(i) { var t = TOES[i]; return { x: t[0], y: t[1] - 60 }; }
  function paint(v) {
    if (v === 'glitter') return 'url(#pat-glitter)';
    if (v === 'rainbow') return 'url(#grad-rainbow)';
    return v;
  }
  function paw(st) {
    var d = CLIENTS[st.client] || CLIENTS[0], f = st.fur || d.fur, line = darken(f, 0.22), s = '';
    s += '<rect x="-112" y="100" width="224" height="460" rx="90" fill="' + f + '" stroke="' + line + '" stroke-width="5"/><rect x="-112" y="100" width="224" height="460" rx="90" fill="url(#sheen-v)"/>';
    s += '<ellipse cx="0" cy="50" rx="178" ry="128" fill="' + f + '" stroke="' + line + '" stroke-width="5"/><ellipse cx="0" cy="50" rx="178" ry="128" fill="url(#shade-r)"/>';
    if (d.spots && !st.fur) s += '<circle cx="60" cy="140" r="26" fill="#2E2838"/>';
    TOES.forEach(function (t) {
      s += '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="62" fill="' + f + '" stroke="' + line + '" stroke-width="5"/><circle cx="' + t[0] + '" cy="' + t[1] + '" r="62" fill="url(#shade-r)"/>';
      s += '<path d="M' + (t[0] - 22) + ' ' + (t[1] + 18) + ' q22 12 44 0" fill="none" stroke="' + line + '" stroke-width="3" opacity=".5" stroke-linecap="round"/>';
    });
    // claws sit in front of the toes so they read clearly
    TOES.forEach(function (t, i) {
      var nails = st.nails || [], gems = st.gems || [];
      s += '<rect x="' + (t[0] - 21) + '" y="' + (t[1] - 86) + '" width="42" height="50" rx="20" fill="' + (nails[i] ? paint(nails[i]) : '#F6E4E8') + '" stroke="' + line + '" stroke-opacity=".7" stroke-width="3"/>';
      s += '<path d="M' + (t[0] - 8) + ' ' + (t[1] - 76) + ' q-3 12 0 24" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none" opacity="' + (nails[i] ? '.6' : '.4') + '"/>';
      if (gems[i]) s += '<g transform="translate(' + t[0] + ' ' + (t[1] - 62) + ') scale(.75)"><path d="M0 -16 L14 0 L0 16 L-14 0 Z" fill="url(#gem)" stroke="#5FB6E8" stroke-width="2"/></g>';
    });
    return s;
  }

  window.Dogs = {
    CLIENTS: CLIENTS, STYLES: STYLES, FUR_COLORS: FUR_COLORS, OUTFITS: OUTFITS, WASH_SPOTS: WASH_SPOTS,
    dog: dog, paw: paw, clawCenter: clawCenter, darken: darken
  };
})();
