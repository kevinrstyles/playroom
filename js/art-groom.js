/* Pup Spa pictures. Every pup layer shares one square canvas, so all layers are drawn
   in one local frame: 1024 units square, centre at (0,0), x and y from -512 to 512.
   Layer order: dog, outfit, fur, collar, bows, accessories, stickers (then wash bits). */
(function () {
  'use strict';
  var A = 'art/groom/';
  var R = 512;   // half the canvas

  // Claw centres per paw in the 1024 source canvas (left to right).
  var CLIENTS = [
    { n: 1, tone: 'cream', style: 'neat', claws: [[212, 267], [403, 189], [625, 189], [816, 267]] },
    { n: 2, tone: 'apricot', style: 'fluffy-ears', claws: [[213, 268], [404, 190], [625, 190], [816, 268]] },
    { n: 3, tone: 'chocolate', style: 'teddy', claws: [[214, 271], [403, 192], [624, 192], [815, 271]] },
    { n: 4, tone: 'white', style: 'curly', claws: [[212, 272], [403, 193], [622, 193], [813, 272]] }
  ];
  var STYLES = ['neat', 'topknot', 'fluffy-ears', 'teddy', 'lion', 'curly', 'braids'];

  // Fur colours: grey tone tables (dark to light), applied after desaturating the silver fur.
  var TONES = {
    cream: ['311b13', '653217', 'a45f34', 'd99158', 'f4bb82', 'ffdfbb', 'fff8ef'],
    apricot: ['220f08', '49200f', '813418', 'b54815', 'e96929', 'ff9e59', 'ffddb0'],
    chocolate: ['15080b', '2c110e', '441a12', '612719', '80381e', 'ab5632', 'efab80'],
    white: ['221d29', '554969', '867895', 'a49cb4', 'd2ccda', 'eeeaf6', 'ffffff'],
    pink: ['2e0a1d', '5e1640', '99286a', 'cf4a93', 'f07bb6', 'ffb3d8', 'fff0f8'],
    purple: ['1b0f30', '3a2163', '5c379a', '8159cc', 'a787ea', 'cdb9fa', 'f5f0ff'],
    blue: ['091a30', '13355c', '1f578c', '347fbf', '5ea8e3', '9fd0f7', 'eaf7ff']
  };
  var FUR_COLORS = ['white', 'cream', 'apricot', 'chocolate', 'silver', 'pink', 'purple', 'blue', 'rainbow'];
  var RAINBOW = ['#FA469C', '#FF9246', '#FFD840', '#43DDC2', '#348DFF', '#A84EE9'];
  var FUR_SWATCH = {
    white: '#FFFFFF', cream: '#FFDDB4', apricot: '#F7914A', chocolate: '#9A4A26', silver: '#C9CAD8',
    pink: '#F58CC0', purple: '#B595F0', blue: '#78BDEB',
    rainbow: 'linear-gradient(135deg, ' + RAINBOW.join(', ') + ')'
  };
  // colours saved by the older code-drawn version
  var OLD_FUR = { '#FFFFFF': 'white', '#EDE6F2': 'white', '#F6E3C0': 'cream', '#F59A55': 'apricot', '#8A5A3A': 'chocolate', '#3A3340': 'silver', '#FF8FC8': 'pink', '#B48CFF': 'purple', '#7FD0FF': 'blue' };

  var OUTFITS = ['dots', 'flowers', 'hearts', 'ruffle', 'stars', 'stripes'];
  var COLLARS = ['bow', 'daisy', 'heart', 'ruffle', 'shell', 'star', 'pearls', 'tag'];
  var BOWS = ['satin', 'dots', 'pearl', 'star', 'daisy', 'ruby', 'rainbow'];
  var ACCS = ['crown', 'headband', 'clips', 'flower'];

  // Bow pair placement, percent of the square: [offset from centre, centre y]
  var BOW_AT = { neat: [28, 27], topknot: [25, 28], braids: [29, 31], curly: [29, 25] };
  var BOW_DEFAULT = [30, 24];

  // Wash spots in the local frame: left ear, top of head, right ear, left and right shoulder
  var WASH_SPOTS = [[-300, -190], [0, -310], [300, -190], [-235, 250], [235, 250]];

  function pc(v) { return v * 10.24 - R; }
  function img(name, x, y, w, h, extra) {
    return '<image href="' + A + name + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (extra || '') + '/>';
  }
  function full(name, extra) { return img(name, -R, -R, 1024, 1024, extra); }
  function centred(name, cx, cy, w, rot, extra) {
    return '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">' + img(name, -w / 2, -w / 2, w, w, extra) + '</g>';
  }

  /* ---------- Shared defs: fur tint filters, rainbow mask, claw clips ---------- */
  function table(hexes, i) { return hexes.map(function (h) { return (parseInt(h.slice(i * 2, i * 2 + 2), 16) / 255).toFixed(3); }).join(' '); }
  var BOW_MASK = '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 -5 0 0 -0.38" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="bow"/>';
  function defs() {
    var s = '<defs>';
    Object.keys(TONES).forEach(function (t) {
      var p = TONES[t];
      s += '<filter id="gt-' + t + '" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">' +
        '<feColorMatrix in="SourceGraphic" type="saturate" values="0" result="g"/>' +
        '<feComponentTransfer in="g" result="t"><feFuncR type="table" tableValues="' + table(p, 0) + '"/><feFuncG type="table" tableValues="' + table(p, 1) + '"/><feFuncB type="table" tableValues="' + table(p, 2) + '"/></feComponentTransfer>' +
        BOW_MASK + '<feMerge><feMergeNode in="t"/><feMergeNode in="bow"/></feMerge></filter>';
    });
    s += '<filter id="gt-bow" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">' + BOW_MASK + '</filter>';
    s += '<filter id="gt-alpha" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>';
    s += '<linearGradient id="gt-rainbow" gradientUnits="userSpaceOnUse" x1="-512" y1="-512" x2="512" y2="-192">' +
      RAINBOW.map(function (c, i) { return '<stop offset="' + (i / 5).toFixed(2) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>';
    STYLES.forEach(function (k) {
      if (k === 'neat') return;
      s += '<mask id="gm-' + k + '" maskUnits="userSpaceOnUse" x="-512" y="-512" width="1024" height="1024">' + full('fur-' + k, ' filter="url(#gt-alpha)"') + '</mask>';
    });
    CLIENTS.forEach(function (c, ci) {
      c.claws.forEach(function (p, i) {
        s += '<clipPath id="gc-' + ci + '-' + i + '"><circle cx="' + (p[0] - R) + '" cy="' + (p[1] - R) + '" r="77"/></clipPath>';
      });
    });
    return s + '</defs>';
  }

  /* ---------- State helpers ---------- */
  function toneOf(st) {
    var f = st.fur;
    if (f && OLD_FUR[f]) f = OLD_FUR[f];
    if (!f || FUR_COLORS.indexOf(f) < 0) f = (CLIENTS[st.client] || CLIENTS[0]).tone;
    return f;
  }
  // bring an older saved look up to date
  function normalize(st) {
    if (st.fur && OLD_FUR[st.fur]) st.fur = OLD_FUR[st.fur];
    if (st.fur && FUR_COLORS.indexOf(st.fur) < 0) st.fur = null;
    if (STYLES.indexOf(st.style) < 0) st.style = 'neat';
    if (st.acc === 'bow') { st.acc = 'none'; st.bow = 'satin'; }
    if (!st.acc || (st.acc !== 'none' && ACCS.indexOf(st.acc) < 0)) st.acc = 'none';
    if (!st.bow || (st.bow !== 'none' && BOWS.indexOf(st.bow) < 0)) st.bow = 'none';
    if (BOW_PLACES.indexOf(st.bowAt) < 0) st.bowAt = 'pair';
    if (!st.neck || (st.neck !== 'none' && COLLARS.indexOf(st.neck) < 0)) st.neck = 'none';
    if (typeof st.outfit !== 'number' || st.outfit >= OUTFITS.length) st.outfit = -1;
    st.stickers = (st.stickers || []).filter(function (k) { return k && k.u === 1; });
    return st;
  }

  /* ---------- Layers ---------- */
  function fur(style, tone) {
    if (!style || style === 'neat') return '';
    var name = 'fur-' + style;
    if (tone === 'silver') return full(name);
    if (tone === 'rainbow') {
      return full(name) + '<rect x="-512" y="-512" width="1024" height="1024" fill="url(#gt-rainbow)" fill-opacity=".68" mask="url(#gm-' + style + ')"/>' +
        full(name, ' filter="url(#gt-bow)"');
    }
    return full(name, ' filter="url(#gt-' + tone + ')"');
  }
  var BOW_PLACES = ['left', 'right', 'centre', 'pair'];
  /* one bow on the left or right ear, one on top of the head, or a pair (a little smaller) */
  function bows(st) {
    if (!st.bow || st.bow === 'none') return '';
    var at = BOW_AT[st.style] || BOW_DEFAULT, name = st.bow === 'satin' ? 'acc-bow' : 'bow-' + st.bow, s = '';
    var where = st.bowAt || 'pair', styled = st.style && st.style !== 'neat';
    if (where === 'centre') return centred(name, 0, pc(styled ? 14 : 20), 29 * 10.24, 0);
    if (where === 'left' || where === 'right') { var k = where === 'left' ? -1 : 1; return centred(name, k * at[0] * 10.24, pc(at[1]), 29 * 10.24, k * 16); }
    [-1, 1].forEach(function (k) { s += centred(name, k * at[0] * 10.24, pc(at[1]), 24 * 10.24, k * 16); });
    return s;
  }
  function accessory(st) {
    var styled = st.style && st.style !== 'neat';
    switch (st.acc) {
      case 'crown': return centred('acc-crown', 0, pc(styled ? 11 : 15), 37 * 10.24, 0);
      // the hoop is drawn wide and a little flattened so its ends sit over the ears
      case 'headband': return img('acc-headband', -R, pc(styled ? 3 : 6) - 55, 1024, 560, '');
      case 'clips': return centred('acc-clips', pc(30), pc(styled ? 30 : 31), 30 * 10.24, -12);
      case 'flower': return centred('acc-flower', pc(styled ? 76 : 77), pc(styled ? 24 : 26), 30 * 10.24, 12);
    }
    return '';
  }
  var STICKER = 150;
  function stickers(st) {
    return (st.stickers || []).map(function (k) { return centred('sticker-' + k.t, k.x, k.y, STICKER, k.r || 0); }).join('');
  }
  var MUD = [[0, -14, 200], [16, 22, 190], [-8, -30, 200], [24, 10, 210], [-20, 30, 200]];
  function washLayer(st) {
    var s = '';
    (st.wash || []).forEach(function (w, i) {
      var p = WASH_SPOTS[i], m = MUD[i];
      if (w === 0) s += centred('messy-bits', p[0] + m[0], p[1] + m[1], m[2], i * 47 % 90 - 30);
      if (w === 1) s += centred('foam', p[0], p[1], 250, i * 31 % 40 - 20);
      if (w === 2) s += centred('water-drops', p[0], p[1] + 10, 150, 0);
    });
    return s;
  }

  /* The whole pup in the local frame. opts.noWash leaves the wash bits off. */
  function dog(st, opts) {
    opts = opts || {};
    var c = CLIENTS[st.client] || CLIENTS[0], s = '';
    s += full('dog-' + c.n + (st.mood === 'happy' ? '-happy' : ''));
    if (typeof st.outfit === 'number' && st.outfit >= 0 && OUTFITS[st.outfit]) s += full('outfit-' + OUTFITS[st.outfit]);
    s += fur(st.style, toneOf(st));
    if (st.neck && st.neck !== 'none') s += full('collar-' + st.neck);
    s += bows(st) + accessory(st) + stickers(st);
    if (!opts.noWash) s += washLayer(st);
    return s;
  }

  /* ---------- The paw for the nail station (same local frame) ---------- */
  var POLISH = ['pink', 'raspberry', 'purple', 'blue', 'mint', 'yellow', 'glitter', 'rainbow'];
  var OLD_POLISH = { '#FF4FA3': 'pink', '#E0115F': 'raspberry', '#9B6BFF': 'purple', '#38B6FF': 'blue', '#2ED39A': 'mint', '#FFC21A': 'yellow' };
  function polishName(v) { return OLD_POLISH[v] || (POLISH.indexOf(v) >= 0 ? v : null); }
  function clawCenter(client, i) { var p = (CLIENTS[client] || CLIENTS[0]).claws[i]; return { x: p[0] - R, y: p[1] - R }; }
  function paw(st) {
    var ci = CLIENTS[st.client] ? st.client : 0, c = CLIENTS[ci], s = full('paw-' + c.n);
    var nails = st.nails || [], gems = st.gems || [];
    c.claws.forEach(function (p, i) {
      var v = polishName(nails[i]);
      if (v) s += '<g clip-path="url(#gc-' + ci + '-' + i + ')">' + full('nails/paw-' + c.n + '-' + v + '-overlay') + '</g>';
    });
    c.claws.forEach(function (p, i) {
      if (gems[i]) s += centred('nail-gem', p[0] - R, p[1] - R + 4, 78, 0);
    });
    return s;
  }

  window.Dogs = {
    CLIENTS: CLIENTS, STYLES: STYLES, FUR_COLORS: FUR_COLORS, FUR_SWATCH: FUR_SWATCH, OUTFITS: OUTFITS, COLLARS: COLLARS,
    BOWS: BOWS, BOW_PLACES: BOW_PLACES, ACCS: ACCS, POLISH: POLISH, WASH_SPOTS: WASH_SPOTS, STICKER: STICKER,
    defs: defs, dog: dog, paw: paw, fur: fur, clawCenter: clawCenter, normalize: normalize, toneOf: toneOf, img: img
  };
})();
