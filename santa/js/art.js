/* Santa's Big Night: drawn art and the PNG swap-in.
   Every picture has a file name under art/santa/. When that PNG is present, the
   game shows it. Until then it shows the drawing below, made in the same frame
   (1024x1024 for characters and items, 1536x1024 for rooms), so a PNG drops in
   at the same size and place. All drawings are original. */
(function () {
  'use strict';

  var have = {};
  var DIR = 'art/santa/';

  /* Try to load each PNG once. cb runs when all have answered (or after 2.5 s). */
  var wanted = {};
  function load(names, cb) {
    names.forEach(function (n) { wanted[n] = true; });
    var left = names.length, done = false;
    function fin() { if (!done) { done = true; cb(); } }
    if (!left) return fin();
    names.forEach(function (n) {
      if (have[n] !== undefined) { if (--left === 0) fin(); return; }
      var img = new Image();
      img.onload = function () { have[n] = true; if (--left === 0) fin(); };
      img.onerror = function () { have[n] = false; if (--left === 0) fin(); };
      img.src = DIR + n + '.png';
    });
    setTimeout(fin, 2500);
  }

  /* One picture in a box. Draw functions work in a 1024 (or 1536 x 1024) frame. */
  function pic(name, x, y, w, h, draw, cls) {
    var c = cls ? ' class="' + cls + '"' : '';
    if (have[name]) {
      return '<g' + c + '><image href="' + DIR + name + '.png" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid meet"/></g>';
    }
    var fw = w >= h * 1.3 ? 1536 : 1024, fh = h > w * 1.3 ? 1536 : 1024;
    var s = Math.min(w / fw, h / fh);
    var ox = x + (w - fw * s) / 2, oy = y + (h - fh * s) / 2;
    return '<g' + c + '><g transform="translate(' + ox + ' ' + oy + ') scale(' + s + ')">' + draw() + '</g></g>';
  }
  /* Same picture as a small square SVG for buttons in the tray. */
  function icon(name, draw) {
    if (have[name]) return '<svg viewBox="0 0 1024 1024"><image href="' + DIR + name + '.png" x="0" y="0" width="1024" height="1024"/></svg>';
    return '<svg viewBox="0 0 1024 1024">' + DEFS + draw() + '</svg>';
  }

  var DEFS = '<defs>' +
    '<radialGradient id="a-shade" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".4"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#1A1030" stop-opacity=".22"/></radialGradient>' +
    '<linearGradient id="a-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset=".4" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#1A1030" stop-opacity=".22"/></linearGradient>' +
    '<linearGradient id="a-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset=".45" stop-color="#F6C548"/><stop offset="1" stop-color="#C98A12"/></linearGradient>' +
    '<linearGradient id="a-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98B55"/><stop offset="1" stop-color="#9A6236"/></linearGradient>' +
    '<radialGradient id="a-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C9" stop-opacity="1"/><stop offset=".5" stop-color="#FFD86B" stop-opacity=".55"/><stop offset="1" stop-color="#FFD86B" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="a-fire" cx=".5" cy=".8" r=".7"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FFB13B"/><stop offset="1" stop-color="#E8462B"/></radialGradient>' +
    '<linearGradient id="a-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1640"/><stop offset=".6" stop-color="#2A2F78"/><stop offset="1" stop-color="#4B3E8E"/></linearGradient>' +
    '<linearGradient id="a-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D6E6F7"/></linearGradient>' +
    '</defs>';

  function shadow(cx, cy, rx) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (rx * 0.12) + '" fill="#000000" opacity=".16"/>'; }
  function star(cx, cy, r, fill, stroke) {
    var p = '', k;
    for (k = 0; k < 10; k++) {
      var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
      p += (k ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return '<path d="' + p + 'Z" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (r * 0.12) + '" stroke-linejoin="round"' : '') + '/>';
  }
  function fluff(circles, fill, edge) {
    var a = '', b = '';
    circles.forEach(function (c) {
      a += '<circle cx="' + c[0] + '" cy="' + (c[1] + 8) + '" r="' + c[2] + '" fill="' + (edge || '#C9D6E6') + '"/>';
      b += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + fill + '"/>';
    });
    return a + b;
  }

  /* ================= SANTA =================
     stage 0 long johns, 1 pants, 2 coat, 3 belt, 4 boots, 5 gloves, 6 hat.
     pose: 'stand' | 'wave' | 'tiptoe' | 'freeze' | 'munch' */
  var RED = '#D62839', RED_D = '#A81A2C', CREAM = '#F6EEDD', CREAM_D = '#D8C8AA', SKIN = '#FFD9C4', SKIN_D = '#F2B89E';
  function santa(stage, pose) {
    pose = pose || 'stand';
    var s = '';
    var coat = stage >= 2, pants = stage >= 1, belt = stage >= 3, boots = stage >= 4, gloves = stage >= 5, hat = stage >= 6;
    s += shadow(512, 968, 230);
    // sack behind (tiptoe / freeze carry it)
    if (pose === 'tiptoe' || pose === 'freeze') {
      s += '<g transform="rotate(14 760 380)"><ellipse cx="770" cy="420" rx="190" ry="210" fill="#B7834F"/><ellipse cx="770" cy="420" rx="190" ry="210" fill="url(#a-shade)"/>' +
        '<path d="M690 240 Q770 200 850 240 L820 270 Q770 250 720 270 Z" fill="#8E5E33"/><path d="M700 300 Q770 330 850 300" stroke="#8E5E33" stroke-width="14" fill="none" stroke-linecap="round"/>' +
        '<rect x="690" y="170" width="70" height="70" rx="8" fill="#2DB36F"/><rect x="718" y="170" width="14" height="70" fill="#FFD23F"/>' +
        '<rect x="770" y="160" width="80" height="80" rx="8" fill="#3E8EF0"/><rect x="802" y="160" width="14" height="80" fill="#FFFFFF"/></g>';
    }
    // legs
    var legC = pants ? RED : CREAM, legE = pants ? RED_D : CREAM_D;
    var lx = pose === 'tiptoe' ? [380, 560] : [392, 532];
    var lift = pose === 'tiptoe' ? [-30, 0] : [0, 0];
    [0, 1].forEach(function (i) {
      var x = lx[i], dy = lift[i];
      s += '<rect x="' + x + '" y="' + (700 + dy) + '" width="100" height="' + (225) + '" rx="44" fill="' + legC + '" stroke="' + legE + '" stroke-width="8"/>';
      if (pants && !boots) s += fluff([[x + 25, 890 + dy, 30], [x + 75, 890 + dy, 30], [x + 50, 885 + dy, 30]], '#FFFFFF');
      if (boots) {
        var toe = i === 0 ? -50 : 50;
        s += '<path d="M' + (x - 2) + ' ' + (840 + dy) + ' L' + (x + 102) + ' ' + (840 + dy) + ' L' + (x + 102 + Math.max(0, toe)) + ' ' + (950 + dy) + ' Q' + (x + 50 + toe) + ' ' + (985 + dy) + ' ' + (x - 2 + Math.min(0, toe)) + ' ' + (950 + dy) + ' Z" fill="#26212E"/>' +
          '<path d="M' + (x + 10) + ' ' + (860 + dy) + ' L' + (x + 40) + ' ' + (860 + dy) + ' L' + (x + 34) + ' ' + (930 + dy) + ' Z" fill="#FFFFFF" opacity=".18"/>';
        s += fluff([[x + 15, 835 + dy, 28], [x + 50, 830 + dy, 30], [x + 87, 835 + dy, 28]], '#FFFFFF');
      } else {
        s += '<ellipse cx="' + (x + 50 + (i ? 18 : -18)) + '" cy="' + (935 + dy) + '" rx="66" ry="34" fill="' + (pants ? CREAM : CREAM) + '" stroke="' + CREAM_D + '" stroke-width="8"/>';
      }
    });
    // arms behind body for some poses are drawn after torso; compute hands
    var hands;
    if (pose === 'wave') hands = [[290, 720], [830, 250]];
    else if (pose === 'tiptoe') hands = [[500, 420], [700, 430]];
    else if (pose === 'freeze') hands = [[330, 330], [694, 330]];
    else if (pose === 'munch') hands = [[290, 720], [600, 470]];
    else hands = [[290, 720], [734, 720]];
    // torso
    var bodyC = coat ? RED : CREAM, bodyE = coat ? RED_D : CREAM_D;
    s += '<path d="M330 470 Q300 520 300 610 Q300 760 330 790 L694 790 Q724 760 724 610 Q724 520 694 470 Q600 410 512 410 Q424 410 330 470 Z" fill="' + bodyC + '" stroke="' + bodyE + '" stroke-width="10"/>';
    s += '<path d="M330 470 Q300 520 300 610 Q300 760 330 790 L694 790 Q724 760 724 610 Q724 520 694 470 Q600 410 512 410 Q424 410 330 470 Z" fill="url(#a-shade)"/>';
    if (!coat) {
      [530, 590, 650, 710].forEach(function (y) { s += '<circle cx="512" cy="' + y + '" r="13" fill="#E2CFA8" stroke="#B9A27A" stroke-width="4"/>'; });
      s += '<path d="M330 790 L694 790" stroke="' + CREAM_D + '" stroke-width="10"/>';
    } else {
      s += '<rect x="487" y="440" width="50" height="350" rx="20" fill="#FFFFFF"/>';
      s += fluff([[350, 790, 34], [410, 796, 36], [470, 798, 36], [530, 798, 36], [590, 796, 36], [650, 792, 36], [700, 786, 32]], '#FFFFFF');
      s += fluff([[500, 470, 22], [524, 520, 22], [500, 570, 22], [524, 620, 22], [500, 670, 22], [524, 720, 22]], '#FFFFFF', '#E3ECF5');
    }
    if (belt) {
      s += '<rect x="302" y="612" width="420" height="58" rx="18" fill="#26212E"/>';
      s += '<rect x="466" y="598" width="92" height="86" rx="14" fill="url(#a-gold)" stroke="#B07A0C" stroke-width="6"/><rect x="490" y="622" width="44" height="38" rx="6" fill="#26212E"/>';
    }
    // arms
    function arm(sx, sy, hx, hy) {
      var col = coat ? RED : CREAM, edge = coat ? RED_D : CREAM_D;
      var a = '<path d="M' + sx + ' ' + sy + ' L' + hx + ' ' + hy + '" stroke="' + edge + '" stroke-width="100" stroke-linecap="round"/>' +
        '<path d="M' + sx + ' ' + sy + ' L' + hx + ' ' + hy + '" stroke="' + col + '" stroke-width="84" stroke-linecap="round"/>';
      var dx = hx - sx, dy = hy - sy, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      var cx = hx - ux * 34, cy = hy - uy * 34;
      if (coat) a += fluff([[cx - uy * 30, cy + ux * 30, 26], [cx, cy, 28], [cx + uy * 30, cy - ux * 30, 26]], '#FFFFFF');
      a += '<circle cx="' + (hx + ux * 18) + '" cy="' + (hy + uy * 18) + '" r="46" fill="' + (gloves ? '#FFFFFF' : SKIN) + '" stroke="' + (gloves ? '#C9D6E6' : SKIN_D) + '" stroke-width="8"/>';
      if (gloves) a += '<path d="M' + (hx + ux * 18 - 20) + ' ' + (hy + uy * 18 - 8) + ' q20 -14 40 0" stroke="#C9D6E6" stroke-width="6" fill="none"/>';
      return a;
    }
    // head
    var head = '';
    var hy = 290;
    head += fluff([[356, 262, 58], [668, 262, 58], [372, 335, 50], [652, 335, 50]], '#FFFFFF');
    head += '<circle cx="512" cy="' + hy + '" r="150" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="8"/>';
    head += '<circle cx="512" cy="' + hy + '" r="150" fill="url(#a-shade)" opacity=".6"/>';
    if (!hat) head += '<ellipse cx="470" cy="175" rx="50" ry="22" fill="#FFFFFF" opacity=".45"/>';
    // beard
    head += fluff([[380, 352, 60], [644, 352, 60], [420, 418, 84], [604, 418, 84], [468, 492, 92], [556, 492, 92], [512, 556, 82], [512, 440, 90]], '#FFFFFF');
    // face
    var eyes;
    if (pose === 'freeze') eyes = '<circle cx="455" cy="270" r="26" fill="#FFFFFF" stroke="#2B2340" stroke-width="5"/><circle cx="569" cy="270" r="26" fill="#FFFFFF" stroke="#2B2340" stroke-width="5"/><circle cx="455" cy="272" r="11" fill="#2B2340"/><circle cx="569" cy="272" r="11" fill="#2B2340"/>';
    else if (pose === 'wave' || pose === 'munch') eyes = '<path d="M432 278 Q455 252 478 278" stroke="#2B2340" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M546 278 Q569 252 592 278" stroke="#2B2340" stroke-width="10" fill="none" stroke-linecap="round"/>';
    else eyes = '<ellipse cx="455" cy="275" rx="16" ry="22" fill="#2B2340"/><ellipse cx="569" cy="275" rx="16" ry="22" fill="#2B2340"/><circle cx="461" cy="266" r="6" fill="#FFFFFF"/><circle cx="575" cy="266" r="6" fill="#FFFFFF"/>';
    head += eyes;
    head += '<circle cx="455" cy="275" r="40" fill="none" stroke="#C99A2E" stroke-width="7"/><circle cx="569" cy="275" r="40" fill="none" stroke="#C99A2E" stroke-width="7"/><path d="M495 275 Q512 262 529 275" stroke="#C99A2E" stroke-width="7" fill="none"/>';
    head += '<ellipse cx="455" cy="222" rx="42" ry="17" fill="#FFFFFF"/><ellipse cx="569" cy="222" rx="42" ry="17" fill="#FFFFFF"/>';
    head += '<circle cx="410" cy="325" r="32" fill="#FF8FA3" opacity=".6"/><circle cx="614" cy="325" r="32" fill="#FF8FA3" opacity=".6"/>';
    head += '<circle cx="512" cy="322" r="30" fill="#FFA48F" stroke="#E98B74" stroke-width="5"/><circle cx="502" cy="312" r="8" fill="#FFFFFF" opacity=".7"/>';
    if (pose === 'freeze') head += '<ellipse cx="512" cy="410" rx="22" ry="26" fill="#8A2236"/>';
    else if (pose === 'munch') head += '<ellipse cx="512" cy="408" rx="40" ry="26" fill="#8A2236"/><circle cx="560" cy="440" r="10" fill="#C98B55"/><circle cx="470" cy="450" r="7" fill="#C98B55"/>';
    else head += '<path d="M470 398 Q512 440 554 398 Z" fill="#8A2236"/>';
    head += fluff([[455, 368, 40], [420, 378, 32], [569, 368, 40], [604, 378, 32]], '#FFFFFF', '#D5E0EC');
    if (hat) {
      head += '<path d="M362 200 Q380 70 560 58 Q700 54 790 150 Q760 180 720 150 Q680 110 640 120 Q680 160 662 200 Z" fill="' + RED + '" stroke="' + RED_D + '" stroke-width="10" stroke-linejoin="round"/>';
      head += '<path d="M362 200 Q380 70 560 58 Q700 54 790 150 Q760 180 720 150 Q680 110 640 120 Q680 160 662 200 Z" fill="url(#a-sheen)"/>';
      head += fluff([[372, 196, 40], [430, 202, 42], [490, 204, 42], [550, 204, 42], [610, 202, 42], [660, 196, 40]], '#FFFFFF');
      head += fluff([[795, 160, 52]], '#FFFFFF');
    }
    // assemble: back arm, torso already, head, front arms
    s += arm(338, 480, hands[0][0], hands[0][1]);
    s += arm(686, 480, hands[1][0], hands[1][1]);
    if (pose === 'munch') s += '<g transform="translate(600 470)"><circle r="48" fill="#E3B074" stroke="#B9824A" stroke-width="6"/><circle cx="-14" cy="-10" r="8" fill="#5B3420"/><circle cx="16" cy="8" r="8" fill="#5B3420"/><circle cx="-4" cy="18" r="7" fill="#5B3420"/></g>';
    s += head;
    if (pose === 'tiptoe') s += '<rect x="488" y="350" width="34" height="110" rx="17" fill="' + (gloves ? '#FFFFFF' : SKIN) + '" stroke="#C9D6E6" stroke-width="6"/>';
    return s;
  }

  /* ================= REINDEER =================
     kinds: maple (caramel, cream spots), frost (silver), juniper (chocolate, green collar and bell), pepper (gray, striped scarf).
     Every nose is dark brown. mood: sick | eating | happy */
  var DEER = {
    maple:   { fur: '#B5713E', edge: '#8B5229', light: '#F3DDBF', ear: '#F7B9AE' },
    frost:   { fur: '#D8DEE6', edge: '#A7B1BE', light: '#FFFFFF', ear: '#F7C4CF' },
    juniper: { fur: '#6E4529', edge: '#4B2C18', light: '#D4AE84', ear: '#E6A398' },
    pepper:  { fur: '#8E8B96', edge: '#625F6B', light: '#DEDBE4', ear: '#F2B7C2' }
  };
  function antler(side) {
    var m = side < 0 ? '' : ' transform="translate(1024 0) scale(-1 1)"';
    var d = 'M430 250 Q400 170 330 120 M392 185 Q330 190 300 160 M352 140 Q350 80 380 40 M330 120 Q280 95 268 50';
    return '<g' + m + '><path d="' + d + '" stroke="#9E7448" stroke-width="40" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#D9B07E" stroke-width="26" fill="none" stroke-linecap="round"/></g>';
  }
  function reindeer(kind, mood) {
    var c = DEER[kind] || DEER.maple, s = '';
    s += shadow(512, 968, 260);
    s += antler(-1) + antler(1);
    // hind legs and body
    s += '<ellipse cx="320" cy="870" rx="120" ry="78" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/><ellipse cx="704" cy="870" rx="120" ry="78" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/>';
    s += '<ellipse cx="236" cy="925" rx="50" ry="30" fill="#4A3426"/><ellipse cx="788" cy="925" rx="50" ry="30" fill="#4A3426"/>';
    s += '<ellipse cx="512" cy="720" rx="235" ry="225" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="10"/>';
    s += '<ellipse cx="512" cy="720" rx="235" ry="225" fill="url(#a-shade)"/>';
    s += '<ellipse cx="512" cy="760" rx="140" ry="170" fill="' + c.light + '"/>';
    if (kind === 'maple') [[350, 640, 18], [380, 700, 14], [670, 650, 18], [645, 712, 13], [340, 760, 12]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#F3DDBF" opacity=".9"/>'; });
    // front legs
    [440, 584].forEach(function (x) {
      s += '<rect x="' + (x - 38) + '" y="740" width="76" height="190" rx="36" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/>';
      s += '<path d="M' + (x - 46) + ' 920 L' + (x + 46) + ' 920 L' + (x + 40) + ' 958 Q' + x + ' 970 ' + (x - 40) + ' 958 Z" fill="#4A3426"/><path d="M' + x + ' 925 L' + x + ' 962" stroke="' + c.fur + '" stroke-width="6"/>';
    });
    // neck and head
    s += '<rect x="430" y="440" width="164" height="190" rx="60" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/>';
    if (kind === 'frost') s += '<path d="M400 560 Q512 620 624 560 L630 610 Q512 670 394 610 Z" fill="#7FC8F8" stroke="#4E9FD6" stroke-width="6"/><path d="M590 600 L620 720 L580 715 Z" fill="#7FC8F8" stroke="#4E9FD6" stroke-width="6"/>';
    if (kind === 'juniper') s += '<path d="M410 575 Q512 625 614 575" stroke="#1E9E5A" stroke-width="34" fill="none" stroke-linecap="round"/><circle cx="512" cy="640" r="34" fill="url(#a-gold)" stroke="#B07A0C" stroke-width="5"/><path d="M500 650 L524 650" stroke="#8A5A00" stroke-width="6" stroke-linecap="round"/>';
    if (kind === 'pepper') s += '<path d="M400 560 Q512 620 624 560 L630 610 Q512 670 394 610 Z" fill="#FFFFFF" stroke="#C81D3A" stroke-width="6"/><path d="M430 575 L440 625 M480 590 L486 640 M530 592 L534 642 M580 580 L586 630" stroke="#E8384F" stroke-width="16"/>';
    // ears
    s += '<g transform="rotate(-30 330 340)"><ellipse cx="330" cy="340" rx="80" ry="40" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/><ellipse cx="335" cy="340" rx="52" ry="22" fill="' + c.ear + '"/></g>';
    s += '<g transform="rotate(30 694 340)"><ellipse cx="694" cy="340" rx="80" ry="40" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="8"/><ellipse cx="689" cy="340" rx="52" ry="22" fill="' + c.ear + '"/></g>';
    s += '<ellipse cx="512" cy="380" rx="155" ry="140" fill="' + c.fur + '" stroke="' + c.edge + '" stroke-width="10"/>';
    s += '<ellipse cx="512" cy="380" rx="155" ry="140" fill="url(#a-shade)" opacity=".7"/>';
    s += '<ellipse cx="512" cy="465" rx="100" ry="72" fill="' + c.light + '"/>';
    s += '<ellipse cx="512" cy="432" rx="42" ry="29" fill="#3A2A2A"/><ellipse cx="500" cy="422" rx="12" ry="7" fill="#FFFFFF" opacity=".6"/>';
    // face by mood
    if (mood === 'sick') {
      s += '<path d="M430 345 Q455 336 482 345" stroke="#2B2340" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M542 345 Q569 336 594 345" stroke="#2B2340" stroke-width="9" fill="none" stroke-linecap="round"/>';
      s += '<path d="M428 358 Q455 382 482 358 Z" fill="#2B2340"/><path d="M542 358 Q569 382 596 358 Z" fill="#2B2340"/>';
      s += '<path d="M420 316 L480 300" stroke="' + c.edge + '" stroke-width="10" stroke-linecap="round"/><path d="M604 316 L544 300" stroke="' + c.edge + '" stroke-width="10" stroke-linecap="round"/>';
      s += '<ellipse cx="420" cy="410" rx="34" ry="20" fill="#FF6B7D" opacity=".55"/><ellipse cx="604" cy="410" rx="34" ry="20" fill="#FF6B7D" opacity=".55"/>';
      s += '<path d="M480 498 Q496 488 512 498 Q528 508 544 498" stroke="#5B2F2F" stroke-width="8" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'eating') {
      s += '<path d="M430 360 Q455 340 480 360" stroke="#2B2340" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M544 360 Q569 340 594 360" stroke="#2B2340" stroke-width="10" fill="none" stroke-linecap="round"/>';
      s += '<circle cx="430" cy="470" r="44" fill="' + c.light + '"/><circle cx="594" cy="470" r="44" fill="' + c.light + '"/>';
      s += '<ellipse cx="512" cy="500" rx="30" ry="18" fill="#7A2E3A"/>';
    } else {
      s += '<path d="M428 362 Q455 330 482 362" stroke="#2B2340" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M542 362 Q569 330 596 362" stroke="#2B2340" stroke-width="11" fill="none" stroke-linecap="round"/>';
      s += '<ellipse cx="420" cy="412" rx="30" ry="18" fill="#FF8FA3" opacity=".7"/><ellipse cx="604" cy="412" rx="30" ry="18" fill="#FF8FA3" opacity=".7"/>';
      s += '<path d="M470 488 Q512 540 554 488 Z" fill="#7A2E3A"/><path d="M490 510 Q512 530 534 510 Q512 500 490 510 Z" fill="#FF8FA3"/>';
    }
    return s;
  }

  /* ================= ELVES ================= */
  function elf(kind, cheer) {
    var b = kind === 'b';
    var skin = b ? '#B9784F' : '#FFDCC5', skinD = b ? '#8E5636' : '#F0B99C';
    var hatC = b ? '#D62839' : '#1E9E5A', hatD = b ? '#A81A2C' : '#167A45', tunic = b ? '#2DB36F' : '#D62839', tunicD = b ? '#1E8A52' : '#A81A2C';
    var s = shadow(512, 968, 180);
    // legs with stripes
    [450, 574].forEach(function (x) {
      s += '<rect x="' + (x - 30) + '" y="700" width="60" height="210" rx="26" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="6"/>';
      for (var y = 720; y < 900; y += 46) s += '<rect x="' + (x - 30) + '" y="' + y + '" width="60" height="22" fill="' + hatC + '"/>';
      var dir = x < 512 ? -1 : 1;
      s += '<path d="M' + (x - 40) + ' 900 Q' + x + ' 870 ' + (x + 40) + ' 900 L' + (x + 40 * dir + (dir > 0 ? 50 : -50)) + ' 930 Q' + (x + dir * 110) + ' 880 ' + (x + dir * 100) + ' 940 Q' + x + ' 980 ' + (x - 40) + ' 940 Z" fill="' + (b ? '#7A4A2A' : '#5B3A78') + '"/>';
    });
    // tunic
    s += '<path d="M380 470 Q512 430 644 470 L700 740 Q512 790 324 740 Z" fill="' + tunic + '" stroke="' + tunicD + '" stroke-width="10" stroke-linejoin="round"/>';
    s += '<path d="M380 470 Q512 430 644 470 L700 740 Q512 790 324 740 Z" fill="url(#a-sheen)"/>';
    s += '<path d="M324 740 L360 700 L400 745 L440 705 L480 750 L512 710 L544 750 L584 705 L624 745 L664 700 L700 740" fill="none" stroke="#FFD23F" stroke-width="12" stroke-linejoin="round"/>';
    s += '<rect x="360" y="610" width="304" height="40" rx="16" fill="#3A2A2A"/><rect x="482" y="600" width="60" height="60" rx="10" fill="url(#a-gold)"/>';
    s += '<path d="M400 470 L512 520 L624 470 L600 440 L512 470 L424 440 Z" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="6"/>';
    // arms
    var hands = cheer ? [[300, 300], [724, 300]] : [[330, 680], [694, 680]];
    [[400, 490, hands[0]], [624, 490, hands[1]]].forEach(function (a) {
      s += '<path d="M' + a[0] + ' ' + a[1] + ' L' + a[2][0] + ' ' + a[2][1] + '" stroke="' + tunicD + '" stroke-width="72" stroke-linecap="round"/><path d="M' + a[0] + ' ' + a[1] + ' L' + a[2][0] + ' ' + a[2][1] + '" stroke="' + tunic + '" stroke-width="58" stroke-linecap="round"/>';
      s += '<circle cx="' + a[2][0] + '" cy="' + a[2][1] + '" r="36" fill="' + skin + '" stroke="' + skinD + '" stroke-width="6"/>';
    });
    // head
    s += '<path d="M372 300 L300 250 L368 340 Z" fill="' + skin + '" stroke="' + skinD + '" stroke-width="6" stroke-linejoin="round"/><path d="M652 300 L724 250 L656 340 Z" fill="' + skin + '" stroke="' + skinD + '" stroke-width="6" stroke-linejoin="round"/>';
    if (b) s += '<path d="M380 300 Q360 420 400 470 L430 330 Z" fill="#3A2416"/><path d="M644 300 Q664 420 624 470 L594 330 Z" fill="#3A2416"/>';
    else s += fluff([[390, 300, 40], [634, 300, 40]], '#E2873F', '#B9652A');
    s += '<circle cx="512" cy="330" r="135" fill="' + skin + '" stroke="' + skinD + '" stroke-width="8"/>';
    s += '<circle cx="512" cy="330" r="135" fill="url(#a-shade)" opacity=".5"/>';
    s += '<ellipse cx="462" cy="330" rx="15" ry="20" fill="#2B2340"/><ellipse cx="562" cy="330" rx="15" ry="20" fill="#2B2340"/><circle cx="467" cy="322" r="5" fill="#FFFFFF"/><circle cx="567" cy="322" r="5" fill="#FFFFFF"/>';
    s += '<circle cx="430" cy="372" r="24" fill="#FF8FA3" opacity=".55"/><circle cx="594" cy="372" r="24" fill="#FF8FA3" opacity=".55"/>';
    s += '<circle cx="512" cy="362" r="14" fill="' + skinD + '"/>';
    s += cheer ? '<path d="M466 398 Q512 452 558 398 Z" fill="#7A2E3A"/>' : '<path d="M472 402 Q512 432 552 402" stroke="#7A2E3A" stroke-width="9" fill="none" stroke-linecap="round"/>';
    // hat
    s += '<path d="M372 250 Q420 100 560 80 Q690 70 780 170 L740 200 Q690 150 640 160 Q660 210 652 250 Z" fill="' + hatC + '" stroke="' + hatD + '" stroke-width="10" stroke-linejoin="round"/>';
    s += '<rect x="360" y="226" width="304" height="52" rx="26" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="6"/>';
    s += '<circle cx="770" cy="200" r="40" fill="#FFD23F" stroke="#D99A00" stroke-width="6"/>';
    return s;
  }

  /* ================= TOYS =================
     Each toy is built in 3 parts. stage 1..3 is plain; color 0..2 is painted. */
  var TOYS = {
    train: { plain: '#E2BE8A', edge: '#A8804C', colors: [['#E8384F', '#FFD23F'], ['#3E8EF0', '#FFFFFF'], ['#2DB36F', '#FFD23F']] },
    teddy: { plain: '#EADBC3', edge: '#B8A383', colors: [['#B5713E', '#F3DDBF'], ['#FF8FC2', '#FFE3F0'], ['#7FC8F8', '#E3F4FF']] },
    robot: { plain: '#D3D9E2', edge: '#97A1B0', colors: [['#3E8EF0', '#FFD23F'], ['#E8384F', '#7FE0D0'], ['#9B6CF0', '#FFD23F']] },
    boat:  { plain: '#E2BE8A', edge: '#A8804C', colors: [['#E8384F', '#FFFFFF'], ['#3E8EF0', '#FFD23F'], ['#FFB13B', '#7FC8F8']] }
  };
  function toyPart(kind, part, a, b, e) {
    var s = '';
    if (kind === 'train') {
      if (part === 1) {
        s += '<rect x="200" y="640" width="640" height="90" rx="20" fill="' + a + '" stroke="' + e + '" stroke-width="10"/>';
        [290, 440, 600, 750].forEach(function (x, i) { var r = i === 0 ? 70 : 62; s += '<circle cx="' + x + '" cy="770" r="' + r + '" fill="#3A3346" stroke="#1F1A28" stroke-width="8"/><circle cx="' + x + '" cy="770" r="' + (r * .45) + '" fill="' + b + '"/>'; });
      } else if (part === 2) {
        s += '<rect x="210" y="430" width="380" height="210" rx="90" fill="' + a + '" stroke="' + e + '" stroke-width="10"/>';
        s += '<rect x="590" y="330" width="230" height="310" rx="24" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><rect x="630" y="380" width="150" height="110" rx="18" fill="#BFE6FF" stroke="' + e + '" stroke-width="8"/>';
        s += '<rect x="570" y="300" width="270" height="50" rx="16" fill="' + b + '" stroke="' + e + '" stroke-width="8"/>';
        [300, 400, 500].forEach(function (x) { s += '<rect x="' + (x - 10) + '" y="440" width="20" height="190" fill="' + b + '" opacity=".8"/>'; });
      } else {
        s += '<path d="M250 430 L230 300 L330 300 L310 430 Z" fill="' + b + '" stroke="' + e + '" stroke-width="10" stroke-linejoin="round"/><rect x="210" y="270" width="140" height="44" rx="16" fill="' + a + '" stroke="' + e + '" stroke-width="8"/>';
        s += '<path d="M200 730 L120 790 L200 790 Z" fill="' + b + '" stroke="' + e + '" stroke-width="8" stroke-linejoin="round"/><circle cx="210" cy="530" r="34" fill="#FFF3B0" stroke="' + e + '" stroke-width="8"/>';
      }
    } else if (kind === 'teddy') {
      if (part === 1) {
        s += '<ellipse cx="512" cy="660" rx="190" ry="200" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><ellipse cx="512" cy="690" rx="110" ry="130" fill="' + b + '"/>';
        s += '<ellipse cx="380" cy="840" rx="90" ry="70" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><ellipse cx="644" cy="840" rx="90" ry="70" fill="' + a + '" stroke="' + e + '" stroke-width="10"/>';
        s += '<ellipse cx="370" cy="850" rx="46" ry="38" fill="' + b + '"/><ellipse cx="654" cy="850" rx="46" ry="38" fill="' + b + '"/>';
      } else if (part === 2) {
        s += '<circle cx="380" cy="230" r="70" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><circle cx="644" cy="230" r="70" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><circle cx="380" cy="230" r="36" fill="' + b + '"/><circle cx="644" cy="230" r="36" fill="' + b + '"/>';
        s += '<circle cx="512" cy="340" r="170" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><ellipse cx="512" cy="400" rx="80" ry="62" fill="' + b + '"/>';
        s += '<ellipse cx="512" cy="378" rx="30" ry="22" fill="#3A2A2A"/><circle cx="452" cy="310" r="18" fill="#2B2340"/><circle cx="572" cy="310" r="18" fill="#2B2340"/><path d="M480 420 Q512 446 544 420" stroke="#3A2A2A" stroke-width="8" fill="none" stroke-linecap="round"/>';
      } else {
        s += '<ellipse cx="320" cy="600" rx="70" ry="110" transform="rotate(30 320 600)" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><ellipse cx="704" cy="600" rx="70" ry="110" transform="rotate(-30 704 600)" fill="' + a + '" stroke="' + e + '" stroke-width="10"/>';
        s += '<path d="M440 500 L512 530 L584 500 L584 560 L512 530 L440 560 Z" fill="#E8384F" stroke="#A81A2C" stroke-width="8" stroke-linejoin="round"/><circle cx="512" cy="530" r="20" fill="#E8384F" stroke="#A81A2C" stroke-width="6"/>';
      }
    } else if (kind === 'robot') {
      if (part === 1) {
        s += '<rect x="400" y="760" width="90" height="150" rx="20" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><rect x="534" y="760" width="90" height="150" rx="20" fill="' + a + '" stroke="' + e + '" stroke-width="10"/>';
        s += '<rect x="370" y="880" width="140" height="60" rx="24" fill="' + b + '" stroke="' + e + '" stroke-width="8"/><rect x="514" y="880" width="140" height="60" rx="24" fill="' + b + '" stroke="' + e + '" stroke-width="8"/>';
        s += '<rect x="330" y="470" width="364" height="310" rx="40" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><rect x="400" y="530" width="224" height="150" rx="20" fill="#2B2F45"/>';
        s += '<circle cx="450" cy="600" r="24" fill="' + b + '"/><circle cx="512" cy="600" r="24" fill="#7FE0D0"/><circle cx="574" cy="600" r="24" fill="#FF8FC2"/>';
      } else if (part === 2) {
        s += '<rect x="380" y="200" width="264" height="230" rx="44" fill="' + a + '" stroke="' + e + '" stroke-width="10"/><rect x="470" y="420" width="84" height="60" fill="' + a + '" stroke="' + e + '" stroke-width="8"/>';
        s += '<circle cx="460" cy="300" r="40" fill="#FFFFFF" stroke="' + e + '" stroke-width="8"/><circle cx="564" cy="300" r="40" fill="#FFFFFF" stroke="' + e + '" stroke-width="8"/><circle cx="460" cy="300" r="18" fill="#2B2F45"/><circle cx="564" cy="300" r="18" fill="#2B2F45"/>';
        s += '<rect x="450" y="370" width="124" height="26" rx="13" fill="' + b + '"/>';
      } else {
        s += '<path d="M330 520 Q250 560 240 680" stroke="' + e + '" stroke-width="70" fill="none" stroke-linecap="round"/><path d="M330 520 Q250 560 240 680" stroke="' + a + '" stroke-width="54" fill="none" stroke-linecap="round"/>';
        s += '<path d="M694 520 Q774 560 784 680" stroke="' + e + '" stroke-width="70" fill="none" stroke-linecap="round"/><path d="M694 520 Q774 560 784 680" stroke="' + a + '" stroke-width="54" fill="none" stroke-linecap="round"/>';
        s += '<circle cx="240" cy="700" r="40" fill="' + b + '" stroke="' + e + '" stroke-width="8"/><circle cx="784" cy="700" r="40" fill="' + b + '" stroke="' + e + '" stroke-width="8"/>';
        s += '<path d="M512 200 L512 120" stroke="' + e + '" stroke-width="14"/><circle cx="512" cy="105" r="30" fill="' + b + '" stroke="' + e + '" stroke-width="8"/>';
      }
    } else { // boat
      if (part === 1) {
        s += '<path d="M180 640 L844 640 Q800 830 640 840 L380 840 Q230 830 180 640 Z" fill="' + a + '" stroke="' + e + '" stroke-width="10" stroke-linejoin="round"/>';
        s += '<rect x="180" y="630" width="664" height="40" rx="14" fill="' + b + '" stroke="' + e + '" stroke-width="8"/>';
        [400, 512, 624].forEach(function (x) { s += '<circle cx="' + x + '" cy="730" r="26" fill="#BFE6FF" stroke="' + e + '" stroke-width="8"/>'; });
      } else if (part === 2) {
        s += '<rect x="496" y="160" width="32" height="480" rx="12" fill="#9A6236" stroke="#6B3F1E" stroke-width="8"/><rect x="420" y="540" width="200" height="22" rx="10" fill="#9A6236"/>';
      } else {
        s += '<path d="M540 190 L540 600 L800 600 Z" fill="' + b + '" stroke="' + e + '" stroke-width="10" stroke-linejoin="round"/><path d="M484 230 L484 600 L280 600 Z" fill="' + b + '" stroke="' + e + '" stroke-width="10" stroke-linejoin="round"/>';
        s += '<path d="M528 160 L620 130 L528 100 Z" fill="' + a + '" stroke="' + e + '" stroke-width="8" stroke-linejoin="round"/>';
      }
    }
    return s;
  }
  function toy(kind, stage, color) {
    var t = TOYS[kind], s = shadow(512, 960, 300);
    var a = t.plain, b = t.plain, e = t.edge;
    if (color !== undefined && color !== null) { a = t.colors[color][0]; b = t.colors[color][1]; e = '#3A2A4A'; stage = 3; }
    var order = kind === 'teddy' ? [3, 1, 2] : [1, 2, 3];
    if (kind === 'boat') order = [2, 1, 3];
    order.forEach(function (p) { if (p <= stage) s += toyPart(kind, p, a, b, e); });
    if (color !== undefined && color !== null) s += '<rect x="0" y="0" width="1024" height="1024" fill="url(#a-shade)" opacity="0"/>';
    return s;
  }
  function toyPartIcon(kind, part) { var t = TOYS[kind]; return toyPart(kind, part, t.plain, t.plain, t.edge); }

  /* ================= PRESENTS ================= */
  var GIFTS = [
    ['#E8384F', '#FFD23F', 'dots'], ['#2DB36F', '#FFFFFF', 'stripes'], ['#3E8EF0', '#FFD23F', 'stars'],
    ['#9B6CF0', '#FFB8DC', 'dots'], ['#FFD23F', '#E8384F', 'stripes'], ['#FFFFFF', '#2DB36F', 'stars']
  ];
  function present(i, tall) {
    var g = GIFTS[i % GIFTS.length], s = shadow(512, 930, 320);
    var y0 = tall ? 330 : 430, h = 930 - y0;
    s += '<rect x="212" y="' + y0 + '" width="600" height="' + h + '" rx="36" fill="' + g[0] + '" stroke="#3A2A4A" stroke-opacity=".25" stroke-width="10"/>';
    if (g[2] === 'dots') for (var x = 270; x < 800; x += 90) for (var y = y0 + 60; y < 900; y += 90) s += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + g[1] + '" opacity=".6"/>';
    if (g[2] === 'stripes') for (var xs = 190; xs < 800; xs += 90) s += '<path d="M' + xs + ' ' + (y0) + ' L' + (xs + 120) + ' 930" stroke="' + g[1] + '" stroke-width="26" opacity=".55"/>';
    if (g[2] === 'stars') for (var k = 0; k < 6; k++) s += star(280 + (k % 3) * 230, y0 + 110 + Math.floor(k / 3) * 230, 34, g[1]);
    s += '<rect x="212" y="' + y0 + '" width="600" height="' + h + '" rx="36" fill="url(#a-sheen)"/>';
    s += '<rect x="472" y="' + y0 + '" width="80" height="' + h + '" fill="' + g[1] + '"/>';
    s += '<rect x="190" y="' + (y0 - 20) + '" width="644" height="110" rx="28" fill="' + g[0] + '" stroke="#3A2A4A" stroke-opacity=".25" stroke-width="10"/><rect x="472" y="' + (y0 - 20) + '" width="80" height="110" fill="' + g[1] + '"/>';
    var by = y0 - 30;
    s += '<path d="M512 ' + by + ' Q380 ' + (by - 170) + ' 330 ' + (by - 60) + ' Q330 ' + (by + 10) + ' 512 ' + by + ' Z" fill="' + g[1] + '" stroke="#3A2A4A" stroke-opacity=".3" stroke-width="8"/>';
    s += '<path d="M512 ' + by + ' Q644 ' + (by - 170) + ' 694 ' + (by - 60) + ' Q694 ' + (by + 10) + ' 512 ' + by + ' Z" fill="' + g[1] + '" stroke="#3A2A4A" stroke-opacity=".3" stroke-width="8"/>';
    s += '<circle cx="512" cy="' + by + '" r="40" fill="' + g[1] + '" stroke="#3A2A4A" stroke-opacity=".3" stroke-width="8"/>';
    return s;
  }

  /* ================= ITEMS: clothes, tools, food, props ================= */
  var ITEMS = {
    'item-pants': function () { return '<path d="M300 220 L724 220 L760 860 L560 860 L512 420 L464 860 L264 860 Z" fill="' + RED + '" stroke="' + RED_D + '" stroke-width="12" stroke-linejoin="round"/>' + fluff([[300, 860, 40], [360, 866, 40], [420, 862, 40], [604, 862, 40], [664, 866, 40], [724, 860, 40]], '#FFFFFF') + '<rect x="290" y="200" width="444" height="60" rx="20" fill="' + RED_D + '"/>'; },
    'item-coat': function () { return '<path d="M330 200 Q512 140 694 200 L860 420 L770 500 L720 440 L740 860 L284 860 L304 440 L254 500 L164 420 Z" fill="' + RED + '" stroke="' + RED_D + '" stroke-width="12" stroke-linejoin="round"/><path d="M330 200 Q512 140 694 200 L860 420 L770 500 L720 440 L740 860 L284 860 L304 440 L254 500 L164 420 Z" fill="url(#a-sheen)"/>' + fluff([[300, 860, 36], [370, 866, 38], [440, 868, 38], [512, 868, 38], [584, 868, 38], [654, 866, 38], [724, 860, 36]], '#FFFFFF') + '<rect x="487" y="200" width="50" height="660" rx="20" fill="#FFFFFF"/>' + fluff([[180, 440, 34], [214, 474, 34], [844, 440, 34], [810, 474, 34], [430, 196, 34], [512, 180, 36], [594, 196, 34]], '#FFFFFF'); },
    'item-belt': function () { return '<path d="M120 440 Q512 380 904 440 L904 584 Q512 524 120 584 Z" fill="#26212E"/><rect x="392" y="370" width="240" height="220" rx="32" fill="url(#a-gold)" stroke="#B07A0C" stroke-width="12"/><rect x="452" y="430" width="120" height="100" rx="14" fill="#26212E"/>'; },
    'item-boots': function () { return [[230, -1], [560, 1]].map(function (b) { var x = b[0]; return '<path d="M' + x + ' 240 L' + (x + 220) + ' 240 L' + (x + 230) + ' 760 Q' + (x + 380) + ' 790 ' + (x + 360) + ' 880 L' + (x - 10) + ' 880 Q' + (x - 20) + ' 800 ' + x + ' 760 Z" fill="#26212E" stroke="#120E18" stroke-width="10" stroke-linejoin="round"/>' + fluff([[x + 20, 240, 44], [x + 110, 230, 48], [x + 200, 240, 44]], '#FFFFFF'); }).join(''); },
    'item-gloves': function () { return [[330, -1], [694, 1]].map(function (g) { var x = g[0]; return '<g transform="rotate(' + (g[1] * 12) + ' ' + x + ' 560)"><rect x="' + (x - 120) + '" y="380" width="240" height="330" rx="110" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="12"/><ellipse cx="' + (x + g[1] * 120) + '" cy="520" rx="56" ry="90" transform="rotate(' + (g[1] * 30) + ' ' + (x + g[1] * 120) + ' 520)" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="12"/><rect x="' + (x - 110) + '" y="700" width="220" height="90" rx="30" fill="#E3ECF5"/></g>'; }).join(''); },
    'item-hat': function () { return '<path d="M200 700 Q230 300 520 250 Q760 220 880 420 Q830 470 770 420 Q720 360 670 380 Q720 560 700 700 Z" fill="' + RED + '" stroke="' + RED_D + '" stroke-width="12" stroke-linejoin="round"/>' + fluff([[220, 700, 56], [300, 714, 58], [380, 720, 58], [460, 722, 58], [540, 720, 58], [620, 714, 58], [690, 700, 56]], '#FFFFFF') + fluff([[880, 440, 80]], '#FFFFFF'); },
    'tool-brush': function () { return '<g transform="rotate(-25 512 512)"><rect x="452" y="420" width="120" height="460" rx="50" fill="url(#a-wood)" stroke="#6B3F1E" stroke-width="10"/><rect x="292" y="180" width="440" height="260" rx="60" fill="#FF8FC2" stroke="#C9578E" stroke-width="10"/>' + (function () { var b = ''; for (var x = 320; x <= 700; x += 38) b += '<rect x="' + x + '" y="120" width="20" height="90" rx="8" fill="#F6EEDD"/>'; return b; })() + '</g>'; },
    'tool-blanket': function () { var s = '<path d="M160 300 Q512 220 864 300 L840 800 Q512 860 184 800 Z" fill="#2DB36F" stroke="#167A45" stroke-width="12" stroke-linejoin="round"/>'; for (var x = 250; x < 820; x += 120) s += '<path d="M' + x + ' 270 L' + (x - 20) + ' 820" stroke="#FFFFFF" stroke-width="22" opacity=".6"/>'; for (var y = 380; y < 800; y += 130) s += '<path d="M170 ' + y + ' Q512 ' + (y - 60) + ' 856 ' + y + '" stroke="#E8384F" stroke-width="22" fill="none" opacity=".7"/>'; return s; },
    'tool-tissue': function () { return '<rect x="232" y="480" width="560" height="360" rx="40" fill="#7FC8F8" stroke="#4E9FD6" stroke-width="12"/><rect x="382" y="470" width="260" height="40" rx="20" fill="#2B5E8A"/><path d="M420 490 Q380 300 470 220 Q520 320 560 210 Q660 300 610 490 Z" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="10" stroke-linejoin="round"/>' + star(512, 660, 70, '#FFFFFF'); },
    'tool-medicine': function () { return '<rect x="352" y="300" width="320" height="520" rx="70" fill="#FF8FC2" stroke="#C9578E" stroke-width="12"/><rect x="412" y="200" width="200" height="120" rx="24" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="10"/><rect x="392" y="460" width="240" height="200" rx="30" fill="#FFFFFF"/><path d="M512 610 C470 580 440 550 460 520 C480 495 505 505 512 525 C519 505 544 495 564 520 C584 550 554 580 512 610 Z" fill="#E8384F"/>'; },
    'tool-pick': function () { return '<g transform="rotate(35 512 512)"><rect x="472" y="150" width="80" height="460" rx="36" fill="#7FC8F8" stroke="#4E9FD6" stroke-width="10"/><path d="M490 600 L534 600 L530 860 Q512 900 494 860 Z" fill="#DCE3EA" stroke="#8E99A8" stroke-width="10"/><path d="M500 610 L506 840" stroke="#FFFFFF" stroke-width="10" opacity=".7"/></g>'; },
    'tool-bandage': function () { return '<g transform="rotate(-30 512 512)"><rect x="152" y="392" width="720" height="240" rx="120" fill="#FFB38A" stroke="#D9875E" stroke-width="12"/><rect x="392" y="402" width="240" height="220" rx="20" fill="#FFFFFF" opacity=".9"/>' + (function () { var b = ''; for (var x = 230; x < 380; x += 40) b += '<circle cx="' + x + '" cy="512" r="8" fill="#D9875E"/>'; for (var x2 = 670; x2 < 820; x2 += 40) b += '<circle cx="' + x2 + '" cy="512" r="8" fill="#D9875E"/>'; return b; })() + '</g>'; },
    'tool-polish': function () { return '<path d="M220 640 Q260 300 512 280 Q780 300 812 640 Q700 820 512 820 Q330 820 220 640 Z" fill="#B98CF2" stroke="#7E55C9" stroke-width="12"/><path d="M300 520 Q512 420 720 520" stroke="#FFFFFF" stroke-width="24" fill="none" opacity=".6"/>' + star(760, 260, 80, '#FFD23F', '#D99A00') + star(280, 220, 50, '#FFFFFF'); },
    'food-carrot': function () { return '<g transform="rotate(30 512 512)"><path d="M420 300 Q512 260 604 300 L530 880 Q512 920 494 880 Z" fill="#FF8A2B" stroke="#C95F12" stroke-width="12" stroke-linejoin="round"/><path d="M450 420 L500 430 M470 560 L520 565 M480 700 L515 705" stroke="#C95F12" stroke-width="10" stroke-linecap="round"/><path d="M512 290 Q440 160 460 100 Q512 200 512 290 Q560 140 640 120 Q580 220 512 290 Q600 230 660 250" fill="#2DB36F" stroke="#167A45" stroke-width="12" stroke-linejoin="round"/></g>'; },
    'food-apple': function () { return '<path d="M512 330 Q700 230 800 420 Q860 640 700 820 Q600 900 512 850 Q424 900 324 820 Q164 640 224 420 Q324 230 512 330 Z" fill="#E8384F" stroke="#A81A2C" stroke-width="12"/><ellipse cx="380" cy="460" rx="50" ry="90" fill="#FFFFFF" opacity=".35" transform="rotate(25 380 460)"/><path d="M512 330 Q500 240 540 170" stroke="#6B3F1E" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M550 240 Q650 140 740 200 Q650 300 550 240 Z" fill="#2DB36F" stroke="#167A45" stroke-width="10"/>'; },
    'food-oats': function () { var s = '<path d="M180 480 L844 480 Q820 800 512 840 Q204 800 180 480 Z" fill="#7FC8F8" stroke="#4E9FD6" stroke-width="12"/><ellipse cx="512" cy="480" rx="332" ry="70" fill="#E9CF97" stroke="#4E9FD6" stroke-width="12"/>'; for (var k = 0; k < 26; k++) s += '<ellipse cx="' + (260 + (k * 97) % 520) + '" cy="' + (450 + (k * 37) % 70) + '" rx="22" ry="12" fill="#C9A35E" transform="rotate(' + (k * 40) + ' ' + (260 + (k * 97) % 520) + ' ' + (450 + (k * 37) % 70) + ')"/>'; return s + star(512, 680, 60, '#FFFFFF'); },
    'food-hay': function () { var s = '<rect x="182" y="360" width="660" height="420" rx="60" fill="#F2C94C" stroke="#C99A1E" stroke-width="12"/>'; for (var x = 210; x < 830; x += 34) s += '<path d="M' + x + ' 370 L' + (x + 14) + ' 770" stroke="#D9A82A" stroke-width="8"/>'; return s + '<rect x="182" y="470" width="660" height="40" fill="#E8384F"/><rect x="182" y="640" width="660" height="40" fill="#E8384F"/>'; },
    'mud': function () { return '<path d="M300 520 Q260 380 400 360 Q460 250 580 330 Q720 300 720 440 Q820 520 720 620 Q700 740 560 700 Q440 780 360 680 Q220 660 300 520 Z" fill="#7A5232"/><circle cx="420" cy="460" r="30" fill="#9B6E47"/><circle cx="600" cy="560" r="22" fill="#9B6E47"/><circle cx="800" cy="700" r="40" fill="#7A5232"/><circle cx="230" cy="780" r="28" fill="#7A5232"/>'; },
    'frost': function () { var s = ''; [[512, 512, 300]].forEach(function (f) { for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; s += '<path d="M512 512 L' + (512 + Math.cos(a) * 300) + ' ' + (512 + Math.sin(a) * 300) + '" stroke="#BFE6FF" stroke-width="40" stroke-linecap="round"/>'; s += '<path d="M' + (512 + Math.cos(a) * 180) + ' ' + (512 + Math.sin(a) * 180) + ' l' + (Math.cos(a + .7) * 90) + ' ' + (Math.sin(a + .7) * 90) + ' M' + (512 + Math.cos(a) * 180) + ' ' + (512 + Math.sin(a) * 180) + ' l' + (Math.cos(a - .7) * 90) + ' ' + (Math.sin(a - .7) * 90) + '" stroke="#BFE6FF" stroke-width="30" stroke-linecap="round"/>'; } }); return s + '<circle cx="512" cy="512" r="60" fill="#FFFFFF"/>'; },
    'drip': function () { return '<path d="M512 160 Q700 520 640 680 Q580 840 512 840 Q444 840 384 680 Q324 520 512 160 Z" fill="#9FDDFF" stroke="#4E9FD6" stroke-width="16"/><ellipse cx="460" cy="600" rx="30" ry="70" fill="#FFFFFF" opacity=".7"/>'; },
    'stone': function () { return '<path d="M260 600 Q240 380 440 330 Q640 280 760 420 Q840 560 740 700 Q560 820 380 760 Q270 720 260 600 Z" fill="#9AA0AA" stroke="#5F6570" stroke-width="16"/><ellipse cx="420" cy="460" rx="70" ry="40" fill="#FFFFFF" opacity=".35"/>'; },
    'dull': function () { return '<circle cx="512" cy="512" r="300" fill="#8B7A66" opacity=".55"/><circle cx="420" cy="440" r="90" fill="#6E5F4E" opacity=".6"/><circle cx="620" cy="600" r="70" fill="#6E5F4E" opacity=".6"/>'; },
    'blanket-on': function () { var s = '<path d="M140 240 Q512 120 884 240 L940 760 Q512 900 84 760 Z" fill="#2DB36F" stroke="#167A45" stroke-width="16" stroke-linejoin="round"/>'; for (var x = 220; x < 860; x += 120) s += '<path d="M' + x + ' 200 L' + (x - 30) + ' 800" stroke="#FFFFFF" stroke-width="26" opacity=".55"/>'; s += '<path d="M120 420 Q512 340 904 420" stroke="#E8384F" stroke-width="30" fill="none" opacity=".75"/><path d="M110 620 Q512 540 914 620" stroke="#E8384F" stroke-width="30" fill="none" opacity=".75"/>'; return s + '<circle cx="512" cy="190" r="56" fill="url(#a-gold)" stroke="#B07A0C" stroke-width="10"/>'; },
    'bandage-on': function () { return '<rect x="152" y="392" width="720" height="240" rx="120" fill="#FFB38A" stroke="#D9875E" stroke-width="16"/><rect x="392" y="402" width="240" height="220" rx="20" fill="#FFFFFF" opacity=".9"/><path d="M512 560 C470 530 440 500 460 470 C480 445 505 455 512 475 C519 455 544 445 564 470 C584 500 554 530 512 560 Z" fill="#FF8FC2"/>'; },
    'toy-duck': function () { return '<ellipse cx="512" cy="700" rx="300" ry="180" fill="#FFD23F" stroke="#D99A00" stroke-width="14"/><circle cx="380" cy="420" r="160" fill="#FFD23F" stroke="#D99A00" stroke-width="14"/><path d="M220 430 L120 460 L220 500 Z" fill="#FF8A2B" stroke="#C95F12" stroke-width="10" stroke-linejoin="round"/><circle cx="350" cy="390" r="24" fill="#2B2340"/><path d="M560 640 Q680 560 760 660" stroke="#D99A00" stroke-width="14" fill="none" stroke-linecap="round"/>'; },
    'toy-blocks': function () { return '<rect x="160" y="560" width="300" height="300" rx="30" fill="#3E8EF0" stroke="#2A63AE" stroke-width="12"/><rect x="560" y="560" width="300" height="300" rx="30" fill="#2DB36F" stroke="#167A45" stroke-width="12"/><rect x="360" y="260" width="300" height="300" rx="30" fill="#E8384F" stroke="#A81A2C" stroke-width="12"/>' + star(310, 710, 80, '#FFFFFF') + '<circle cx="710" cy="710" r="70" fill="#FFFFFF"/><path d="M440 480 L510 330 L580 480 Z" fill="#FFFFFF"/>'; },
    'toy-ball': function () { return '<circle cx="512" cy="580" r="300" fill="#E8384F" stroke="#A81A2C" stroke-width="14"/><path d="M220 520 Q512 640 804 520" stroke="#FFFFFF" stroke-width="60" fill="none"/><path d="M512 280 Q420 580 512 880" stroke="#FFD23F" stroke-width="50" fill="none"/><ellipse cx="400" cy="420" rx="70" ry="40" fill="#FFFFFF" opacity=".4" transform="rotate(-30 400 420)"/>'; },
    'cookies': function () { var s = '<ellipse cx="400" cy="720" rx="330" ry="120" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="14"/><ellipse cx="400" cy="700" rx="250" ry="80" fill="#EAF4FF"/>'; [[300, 640], [450, 620], [380, 560]].forEach(function (c) { s += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="110" ry="60" fill="#E3B074" stroke="#B9824A" stroke-width="10"/><circle cx="' + (c[0] - 30) + '" cy="' + (c[1] - 10) + '" r="12" fill="#5B3420"/><circle cx="' + (c[0] + 30) + '" cy="' + (c[1] + 6) + '" r="12" fill="#5B3420"/>'; }); return s + '<rect x="650" y="300" width="200" height="450" rx="40" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="14"/><rect x="664" y="420" width="172" height="316" rx="30" fill="#F4F8FF"/><path d="M850 420 Q930 460 920 560 Q910 620 850 620" stroke="#C9D6E6" stroke-width="24" fill="none"/>'; },
    'crumbs': function () { var s = '<ellipse cx="400" cy="720" rx="330" ry="120" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="14"/><ellipse cx="400" cy="700" rx="250" ry="80" fill="#EAF4FF"/>'; [[300, 690], [360, 720], [460, 700], [420, 670], [520, 730]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="14" fill="#C98B55"/>'; }); return s + '<rect x="650" y="300" width="200" height="450" rx="40" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="14" opacity=".85"/><path d="M850 420 Q930 460 920 560 Q910 620 850 620" stroke="#C9D6E6" stroke-width="24" fill="none"/>' + '<rect x="200" y="200" width="420" height="200" rx="30" fill="#FFF7D6" stroke="#E0B84A" stroke-width="10" transform="rotate(-8 410 300)"/><path d="M250 260 Q300 230 350 260 T450 260 T550 260 M250 330 Q300 300 350 330 T450 330" stroke="#C99A1E" stroke-width="10" fill="none" transform="rotate(-8 410 300)"/>'; },
    'hammer': function () { return '<g transform="rotate(-35 512 512)"><rect x="472" y="380" width="80" height="520" rx="34" fill="url(#a-wood)" stroke="#6B3F1E" stroke-width="10"/><rect x="292" y="200" width="440" height="200" rx="40" fill="#8E99A8" stroke="#5F6570" stroke-width="12"/><rect x="292" y="200" width="440" height="80" rx="40" fill="#FFFFFF" opacity=".3"/></g>'; },
    'paint-brush': function () { return '<g transform="rotate(35 512 512)"><rect x="472" y="420" width="80" height="480" rx="34" fill="#E8384F" stroke="#A81A2C" stroke-width="10"/><rect x="462" y="340" width="100" height="100" fill="#DCE3EA" stroke="#8E99A8" stroke-width="10"/><path d="M462 340 Q470 160 512 110 Q554 160 562 340 Z" fill="#F6EEDD" stroke="#C9B9A0" stroke-width="10"/></g>'; },
    'sack': function () { return '<ellipse cx="512" cy="620" rx="330" ry="300" fill="#B7834F" stroke="#8E5E33" stroke-width="14"/><ellipse cx="512" cy="620" rx="330" ry="300" fill="url(#a-shade)"/><path d="M380 340 Q512 280 644 340 L610 390 Q512 360 414 390 Z" fill="#8E5E33"/><path d="M400 420 Q512 450 624 420" stroke="#E8384F" stroke-width="26" fill="none" stroke-linecap="round"/>'; }
  };
  function item(name) { return ITEMS[name] ? ITEMS[name]() : ''; }

  /* ================= SLEIGH (1536 x 1024, flying team) ================= */
  function sideDeer(x, y, fur, edge, phase) {
    var leg = phase ? 30 : -30;
    var s = '<g transform="translate(' + x + ' ' + y + ')">';
    s += '<path d="M-60 40 L' + (-110 + leg) + ' 150 M-30 50 L' + (-70 - leg) + ' 160 M90 40 L' + (140 + leg) + ' 140 M110 30 L' + (170 - leg) + ' 130" stroke="' + edge + '" stroke-width="30" stroke-linecap="round"/>';
    s += '<ellipse cx="20" cy="0" rx="150" ry="80" fill="' + fur + '" stroke="' + edge + '" stroke-width="8"/>';
    s += '<ellipse cx="30" cy="30" rx="90" ry="40" fill="#F3DDBF" opacity=".8"/>';
    s += '<path d="M-110 -30 L-170 -110" stroke="' + fur + '" stroke-width="70" stroke-linecap="round"/>';
    s += '<ellipse cx="-200" cy="-140" rx="80" ry="55" fill="' + fur + '" stroke="' + edge + '" stroke-width="8"/>';
    s += '<ellipse cx="-262" cy="-122" rx="22" ry="17" fill="#3A2A2A"/><path d="M-210 -160 Q-200 -175 -190 -160" stroke="#2B2340" stroke-width="8" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="-160" cy="-180" rx="40" ry="18" fill="' + fur + '" stroke="' + edge + '" stroke-width="6" transform="rotate(-30 -160 -180)"/>';
    s += '<path d="M-190 -190 Q-200 -260 -160 -300 M-185 -240 Q-230 -250 -250 -280 M-170 -280 Q-140 -310 -120 -300" stroke="#C89B6D" stroke-width="16" fill="none" stroke-linecap="round"/>';
    s += '<path d="M-150 -110 Q-110 -60 -60 -50" stroke="#E8384F" stroke-width="20" fill="none"/><circle cx="-120" cy="-70" r="16" fill="url(#a-gold)"/>';
    s += '<path d="M170 -10 Q200 -40 220 -10" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round"/>';
    return s + '</g>';
  }
  function sleigh(phase) {
    var s = '';
    s += '<path d="M330 560 Q540 600 760 620" stroke="#8E5E33" stroke-width="12" fill="none"/>';
    s += sideDeer(360, 520, '#B5713E', '#8B5229', phase) + sideDeer(640, 600, '#8E8B96', '#625F6B', !phase);
    // sleigh
    s += '<path d="M800 860 Q760 860 760 820 M760 880 L1380 880 Q1460 880 1460 800" stroke="url(#a-gold)" stroke-width="26" fill="none" stroke-linecap="round"/>';
    s += '<path d="M820 600 Q860 840 960 840 L1300 840 Q1420 840 1440 600 Q1460 470 1380 440 L1360 600 L980 600 Q900 600 880 560 Z" fill="#D62839" stroke="#A81A2C" stroke-width="12" stroke-linejoin="round"/>';
    s += '<path d="M820 600 Q860 840 960 840 L1300 840 Q1420 840 1440 600 Q1460 470 1380 440 L1360 600 L980 600 Q900 600 880 560 Z" fill="url(#a-sheen)"/>';
    s += '<path d="M880 640 Q1100 700 1400 640" stroke="url(#a-gold)" stroke-width="20" fill="none"/>' + star(1130, 750, 44, '#FFD23F');
    // sack and santa
    s += '<ellipse cx="1320" cy="470" rx="130" ry="150" fill="#B7834F" stroke="#8E5E33" stroke-width="10"/>';
    s += '<rect x="1240" y="300" width="80" height="80" rx="10" fill="#2DB36F"/><rect x="1300" y="280" width="90" height="90" rx="10" fill="#3E8EF0"/><rect x="1336" y="280" width="16" height="90" fill="#FFFFFF"/>';
    s += '<g transform="translate(870 140) scale(.48)">' + santa(6, 'wave') + '</g>';
    s += '<path d="M940 600 L1360 600" stroke="#A81A2C" stroke-width="12"/>';
    // flip so the team flies to the right; the sack ends up at the back, near the left edge
    return '<g transform="translate(1536 0) scale(-1 1)">' + s + '</g>';
  }

  /* ================= HOUSES (1024 square, chimney centered, top of chimney at y 200) ================= */
  var HOUSE_C = [['#F2A65A', '#D9822B', '#5B7FD1'], ['#7FC8F8', '#4E9FD6', '#E8384F'], ['#B98CF2', '#7E55C9', '#2DB36F']];
  function house(i) {
    var c = HOUSE_C[i % 3], s = '';
    s += '<rect x="452" y="200" width="120" height="220" fill="#B0533C" stroke="#7C3626" stroke-width="10"/><rect x="436" y="190" width="152" height="40" rx="10" fill="#C96A52" stroke="#7C3626" stroke-width="10"/>';
    s += fluff([[460, 192, 22], [500, 186, 24], [540, 186, 24], [578, 192, 22]], '#FFFFFF');
    s += '<rect x="200" y="520" width="624" height="440" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="12"/>';
    s += '<path d="M150 540 L512 300 L874 540 Z" fill="' + c[2] + '" stroke="#2B2340" stroke-opacity=".3" stroke-width="12" stroke-linejoin="round"/>';
    s += '<path d="M150 540 L512 300 L874 540 Q840 580 780 560 Q720 590 660 560 Q600 590 540 560 Q480 590 420 560 Q360 590 300 560 Q240 590 180 560 Z" fill="#FFFFFF" opacity=".95"/>';
    s += '<rect x="440" y="760" width="144" height="200" rx="60" fill="#7A4A2A" stroke="#4A2C18" stroke-width="10"/><circle cx="560" cy="860" r="10" fill="#FFD23F"/>';
    [[260, 620], [640, 620]].forEach(function (w) { s += '<rect x="' + w[0] + '" y="' + w[1] + '" width="124" height="110" rx="14" fill="#FFE9A8" stroke="#2B2340" stroke-opacity=".4" stroke-width="10"/><path d="M' + (w[0] + 62) + ' ' + w[1] + ' V' + (w[1] + 110) + ' M' + w[0] + ' ' + (w[1] + 55) + ' H' + (w[0] + 124) + '" stroke="#2B2340" stroke-opacity=".35" stroke-width="8"/>'; });
    s += '<circle cx="512" cy="720" r="40" fill="none" stroke="#2DB36F" stroke-width="16"/><circle cx="512" cy="760" r="10" fill="#E8384F"/>';
    s += '<path d="M180 960 Q512 920 844 960" stroke="#FFFFFF" stroke-width="30" fill="none"/>';
    return s;
  }

  /* ================= KIDS IN BED (1024 square, seen through the bedroom door) ================= */
  function kids(stir) {
    var s = '<rect x="0" y="0" width="1024" height="1024" rx="40" fill="#2C2F6B"/>';
    s += '<rect x="680" y="120" width="220" height="220" rx="20" fill="#1A1D4A" stroke="#E8D8B0" stroke-width="12"/>' + star(740, 190, 18, '#FFF3B0') + star(840, 260, 12, '#FFF3B0') + '<circle cx="830" cy="170" r="30" fill="#FFF3B0"/>';
    s += '<circle cx="180" cy="200" r="60" fill="url(#a-glow)" opacity=".8"/><rect x="160" y="200" width="40" height="80" rx="10" fill="#FFD23F"/>';
    // bed
    s += '<rect x="90" y="520" width="844" height="380" rx="40" fill="#8E5E33"/><rect x="70" y="420" width="70" height="520" rx="30" fill="#A8743F"/><rect x="884" y="480" width="70" height="460" rx="30" fill="#A8743F"/>';
    s += '<path d="M120 640 Q512 560 904 640 L904 880 L120 880 Z" fill="#5B7FD1"/>';
    for (var x = 160; x < 900; x += 120) s += star(x, 760 + (x % 240 ? 30 : -10), 26, '#FFFFFF');
    s += '<ellipse cx="300" cy="560" rx="150" ry="60" fill="#FFFFFF"/><ellipse cx="660" cy="560" rx="150" ry="60" fill="#FFFFFF"/>';
    // kid 1 (girl, brown hair) and kid 2 (boy, dark hair)
    function kidHead(cx, cy, hair, awake, longHair) {
      var k = '';
      if (longHair) k += '<ellipse cx="' + cx + '" cy="' + (cy + 20) + '" rx="115" ry="95" fill="' + hair + '"/>';
      k += '<circle cx="' + cx + '" cy="' + cy + '" r="90" fill="#FFD9C4" stroke="#F0B99C" stroke-width="6"/>';
      k += '<path d="M' + (cx - 92) + ' ' + (cy - 10) + ' Q' + cx + ' ' + (cy - 140) + ' ' + (cx + 92) + ' ' + (cy - 10) + ' Q' + (cx + 40) + ' ' + (cy - 60) + ' ' + (cx - 92) + ' ' + (cy - 10) + ' Z" fill="' + hair + '"/>';
      if (awake) k += '<circle cx="' + (cx - 30) + '" cy="' + (cy + 5) + '" r="11" fill="#2B2340"/><path d="M' + (cx + 15) + ' ' + (cy + 5) + ' Q' + (cx + 30) + ' ' + (cy - 5) + ' ' + (cx + 45) + ' ' + (cy + 5) + '" stroke="#2B2340" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="' + cx + '" cy="' + (cy + 45) + '" rx="16" ry="12" fill="#8A2236"/>';
      else k += '<path d="M' + (cx - 45) + ' ' + (cy + 5) + ' Q' + (cx - 30) + ' ' + (cy + 18) + ' ' + (cx - 15) + ' ' + (cy + 5) + ' M' + (cx + 15) + ' ' + (cy + 5) + ' Q' + (cx + 30) + ' ' + (cy + 18) + ' ' + (cx + 45) + ' ' + (cy + 5) + '" stroke="#2B2340" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M' + (cx - 12) + ' ' + (cy + 45) + ' Q' + cx + ' ' + (cy + 53) + ' ' + (cx + 12) + ' ' + (cy + 45) + '" stroke="#C0607A" stroke-width="6" fill="none" stroke-linecap="round"/>';
      k += '<circle cx="' + (cx - 50) + '" cy="' + (cy + 30) + '" r="16" fill="#FF8FA3" opacity=".5"/><circle cx="' + (cx + 50) + '" cy="' + (cy + 30) + '" r="16" fill="#FF8FA3" opacity=".5"/>';
      return k;
    }
    if (stir) s += '<g transform="rotate(-10 300 520)">' + kidHead(300, 470, '#8B5A2B', true, true) + '<path d="M210 600 Q300 560 390 600 L400 680 L200 680 Z" fill="#FF8FC2"/><circle cx="400" cy="520" r="34" fill="#FFD9C4" stroke="#F0B99C" stroke-width="6"/></g>';
    else s += kidHead(300, 540, '#8B5A2B', false, true);
    s += kidHead(660, 540, '#3A2416', false, false);
    s += '<path d="M110 600 Q512 540 914 600 L914 690 Q512 640 110 690 Z" fill="#7FA0E6"/>';
    return s;
  }

  /* ================= ROOMS (1536 x 1024) ================= */
  function snowflakes(n, w, h, seed) {
    var s = '', r = seed || 1;
    function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    for (var k = 0; k < n; k++) s += '<circle cx="' + (rnd() * w).toFixed(0) + '" cy="' + (rnd() * h).toFixed(0) + '" r="' + (3 + rnd() * 6).toFixed(1) + '" fill="#FFFFFF" opacity="' + (0.5 + rnd() * 0.5).toFixed(2) + '"/>';
    return s;
  }
  function window_(x, y, w, h) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="20" fill="url(#a-night)" stroke="#F6EEDD" stroke-width="18"/>' +
      '<path d="M' + (x + w / 2) + ' ' + y + ' V' + (y + h) + ' M' + x + ' ' + (y + h / 2) + ' H' + (x + w) + '" stroke="#F6EEDD" stroke-width="12"/>' +
      '<path d="M' + x + ' ' + (y + h - 30) + ' Q' + (x + w / 2) + ' ' + (y + h - 70) + ' ' + (x + w) + ' ' + (y + h - 30) + ' V' + (y + h) + ' H' + x + ' Z" fill="#FFFFFF"/>' +
      snowflakes(14, w, h - 30, x + y).replace(/cx="(\d+)" cy="(\d+)"/g, function (m, a, b) { return 'cx="' + (x + +a) + '" cy="' + (y + +b) + '"'; });
  }
  function tree(x, y, sc, lit) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">';
    s += '<rect x="-40" y="380" width="80" height="90" fill="#7A4A2A"/>';
    [[-300, 400, 300, 160], [-250, 250, 250, 40], [-190, 110, 190, -80], [-120, -20, 120, -190]].forEach(function (t) {
      s += '<path d="M' + t[0] + ' ' + t[1] + ' Q0 ' + (t[1] + 40) + ' ' + t[2] + ' ' + t[1] + ' L0 ' + t[3] + ' Z" fill="#1E8A52" stroke="#146B3E" stroke-width="10" stroke-linejoin="round"/>';
    });
    var balls = [[-180, 360, '#E8384F'], [120, 370, '#FFD23F'], [-60, 300, '#3E8EF0'], [190, 290, '#E8384F'], [-150, 210, '#FFD23F'], [60, 200, '#9B6CF0'], [-80, 80, '#E8384F'], [90, 60, '#3E8EF0'], [0, -40, '#FFD23F']];
    balls.forEach(function (b) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="22" fill="' + b[2] + '"/><circle cx="' + (b[0] - 7) + '" cy="' + (b[1] - 7) + '" r="7" fill="#FFFFFF" opacity=".7"/>'; });
    if (lit) s += '<path d="M-230 320 Q0 380 230 300 M-170 180 Q0 230 170 160 M-110 40 Q0 80 110 20" stroke="#FFF3B0" stroke-width="8" fill="none" stroke-dasharray="4 30" stroke-linecap="round" class="glow-soft"/>';
    s += star(0, -210, 70, '#FFD23F', '#D99A00');
    return s + '</g>';
  }
  var ROOMS = {
    'bg-dressing': function () {
      var s = '<rect width="1536" height="1024" fill="#B7834F"/>';
      for (var x = 0; x < 1536; x += 96) s += '<rect x="' + x + '" y="0" width="92" height="760" fill="' + (x % 192 ? '#C99566' : '#BF8A5A') + '"/>';
      s += '<rect y="0" width="1536" height="60" fill="#8E5E33"/><path d="M0 60 Q192 140 384 60 Q576 140 768 60 Q960 140 1152 60 Q1344 140 1536 60" stroke="#2DB36F" stroke-width="30" fill="none"/>';
      for (var b = 192; b < 1536; b += 384) s += '<circle cx="' + b + '" cy="100" r="20" fill="#E8384F"/>';
      s += '<rect y="740" width="1536" height="284" fill="#8E5E33"/><ellipse cx="768" cy="900" rx="560" ry="100" fill="#D62839"/><ellipse cx="768" cy="900" rx="480" ry="76" fill="none" stroke="#FFD23F" stroke-width="14" stroke-dasharray="30 20"/>';
      s += '<rect x="60" y="220" width="300" height="560" rx="24" fill="#7A4A2A" stroke="#4A2C18" stroke-width="12"/><path d="M210 220 V780" stroke="#4A2C18" stroke-width="10"/><circle cx="190" cy="500" r="14" fill="#FFD23F"/><circle cx="230" cy="500" r="14" fill="#FFD23F"/>';
      s += '<rect x="1150" y="200" width="300" height="440" rx="150" fill="url(#a-gold)"/><rect x="1172" y="222" width="256" height="396" rx="128" fill="#DCEFFA"/><path d="M1220 300 L1300 240 M1220 380 L1360 270" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" opacity=".8"/>';
      s += window_(560, 150, 420, 300);
      return s;
    },
    'bg-workshop': function () {
      var s = '<rect width="1536" height="1024" fill="#E9C996"/>';
      for (var y = 0; y < 700; y += 70) s += '<rect x="0" y="' + y + '" width="1536" height="66" fill="' + (y % 140 ? '#E3BF89' : '#DDB57C') + '"/>';
      s += window_(80, 120, 340, 280) + window_(1116, 120, 340, 280);
      [[520, 180], [520, 380]].forEach(function (sh) { s += '<rect x="' + sh[0] + '" y="' + sh[1] + '" width="500" height="26" rx="8" fill="#8E5E33"/>'; });
      s += '<rect x="560" y="120" width="70" height="60" rx="10" fill="#E8384F"/><circle cx="690" cy="150" r="30" fill="#3E8EF0"/><rect x="760" y="110" width="50" height="70" rx="10" fill="#2DB36F"/><path d="M850 180 L890 110 L930 180 Z" fill="#FFD23F"/><circle cx="980" cy="150" r="28" fill="#FF8FC2"/>';
      s += '<rect x="560" y="320" width="80" height="60" rx="10" fill="#9B6CF0"/><circle cx="700" cy="350" r="30" fill="#FFB13B"/><rect x="770" y="300" width="60" height="80" rx="10" fill="#7FC8F8"/><rect x="860" y="330" width="120" height="50" rx="20" fill="#E8384F"/>';
      s += '<path d="M0 30 Q256 110 512 30 Q768 110 1024 30 Q1280 110 1536 30" stroke="#E8384F" stroke-width="16" fill="none"/>';
      for (var k = 1; k < 12; k++) s += '<circle cx="' + (k * 128) + '" cy="' + (58 + (k % 2) * 14) + '" r="16" fill="' + ['#FFD23F', '#2DB36F', '#3E8EF0'][k % 3] + '"/>';
      s += '<rect y="700" width="1536" height="324" fill="#A8743F"/><rect y="700" width="1536" height="40" fill="#8E5E33"/>';
      s += '<rect x="180" y="760" width="1176" height="60" rx="16" fill="#C98B55" stroke="#8E5E33" stroke-width="10"/><rect x="230" y="820" width="60" height="200" fill="#8E5E33"/><rect x="1246" y="820" width="60" height="200" fill="#8E5E33"/>';
      return s;
    },
    'bg-stable': function () {
      var s = '<rect width="1536" height="1024" fill="#9A6236"/>';
      for (var x = 0; x < 1536; x += 80) s += '<rect x="' + x + '" y="0" width="76" height="760" fill="' + (x % 160 ? '#A86C3C' : '#9E6537') + '"/>';
      s += '<rect y="0" width="1536" height="50" fill="#6B3F1E"/><rect y="360" width="1536" height="30" fill="#6B3F1E"/>';
      [200, 1336].forEach(function (lx) { s += '<circle cx="' + lx + '" cy="230" r="90" fill="url(#a-glow)"/><rect x="' + (lx - 30) + '" y="190" width="60" height="80" rx="14" fill="#FFE48A" stroke="#6B3F1E" stroke-width="8"/>'; });
      s += window_(618, 90, 300, 230);
      s += '<rect y="720" width="1536" height="304" fill="#E2B85C"/>';
      for (var h = 0; h < 60; h++) s += '<path d="M' + ((h * 157) % 1536) + ' ' + (740 + (h * 53) % 260) + ' l' + (20 + h % 30) + ' -12" stroke="#C9973A" stroke-width="6" stroke-linecap="round"/>';
      s += '<rect x="40" y="620" width="220" height="140" rx="20" fill="#F2C94C" stroke="#C99A1E" stroke-width="10"/><rect x="1276" y="620" width="220" height="140" rx="20" fill="#F2C94C" stroke="#C99A1E" stroke-width="10"/>';
      return s;
    },
    'bg-sky': function () {
      var s = '<rect width="1536" height="1024" fill="url(#a-night)"/>';
      s += snowflakes(70, 1536, 800, 7).replace(/r="([\d.]+)"/g, function (m, r) { return 'r="' + (r * 0.5) + '"'; });
      s += '<circle cx="1240" cy="200" r="120" fill="#FFF6D6"/><circle cx="1240" cy="200" r="220" fill="url(#a-glow)" opacity=".35"/><circle cx="1200" cy="170" r="22" fill="#F0E2B0"/><circle cx="1270" cy="240" r="14" fill="#F0E2B0"/>';
      s += '<path d="M0 820 Q300 700 620 800 Q900 690 1200 790 Q1400 730 1536 780 L1536 1024 L0 1024 Z" fill="#3B4590" opacity=".7"/>';
      return s;
    },
    'bg-livingroom': function () {
      var s = '<rect width="1536" height="1024" fill="#3D3A7A"/>';
      for (var x = 0; x < 1536; x += 110) s += '<rect x="' + x + '" y="0" width="55" height="740" fill="#46438A"/>';
      s += '<rect y="700" width="1536" height="324" fill="#7A4A2A"/>';
      for (var f = 0; f < 1536; f += 192) s += '<rect x="' + f + '" y="700" width="4" height="324" fill="#5E3820"/>';
      s += '<ellipse cx="768" cy="900" rx="520" ry="90" fill="#8E3A5A"/><ellipse cx="768" cy="900" rx="440" ry="66" fill="none" stroke="#E8B84A" stroke-width="12" stroke-dasharray="26 18"/>';
      // fireplace left
      s += '<rect x="60" y="360" width="400" height="380" fill="#B0533C" stroke="#7C3626" stroke-width="12"/><rect x="30" y="330" width="460" height="50" rx="10" fill="#8E5E33"/>';
      s += '<path d="M140 740 L140 520 Q260 430 380 520 L380 740 Z" fill="#1E1A28"/><path d="M190 730 Q200 600 260 560 Q250 640 300 620 Q330 680 320 730 Z" fill="url(#a-fire)" class="glow-soft"/>';
      ['#E8384F', '#2DB36F', '#3E8EF0'].forEach(function (c, i) { var sx = 110 + i * 130; s += '<path d="M' + sx + ' 380 h56 v90 q0 30 30 40 l30 10 q10 30 -20 30 l-60 -6 q-36 -6 -36 -40 Z" fill="' + c + '"/><rect x="' + (sx - 4) + '" y="370" width="64" height="26" rx="10" fill="#FFFFFF"/>'; });
      // bedroom doorway (kids picture goes inside it)
      s += '<rect x="620" y="110" width="300" height="420" rx="16" fill="#1E1A3A" stroke="#E8D8B0" stroke-width="16"/>';
      s += tree(1240, 300, 0.95, true);
      s += window_(1000, 130, 150, 220);
      return s;
    },
    'bg-menu': function () {
      var s = '<rect width="1536" height="1024" fill="url(#a-night)"/>' + snowflakes(90, 1536, 1024, 3);
      s += '<path d="M0 760 Q400 640 800 740 Q1180 640 1536 730 L1536 1024 L0 1024 Z" fill="url(#a-snow)"/>';
      s += tree(160, 640, 0.45, true) + tree(1390, 660, 0.4, true);
      return s;
    }
  };
  function room(name) { return ROOMS[name] ? ROOMS[name]() : ''; }

  window.Art = {
    load: load, pic: pic, icon: icon, DEFS: DEFS, have: have, wanted: wanted,
    santa: santa, reindeer: reindeer, elf: elf, toy: toy, toyPartIcon: toyPartIcon, TOYS: TOYS,
    present: present, item: item, sleigh: sleigh, house: house, kids: kids, room: room, tree: tree, star: star, snowflakes: snowflakes
  };
})();
