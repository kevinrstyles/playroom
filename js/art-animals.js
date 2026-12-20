/* Original animal characters for the vet game, drawn in code.
   Each animal is drawn around (0,0): head centre at (0,-90), body centre at (0,90). */
(function () {
  'use strict';
  var INK = '#2E2440';
  var KINDS = {
    fox:   { iris: '#7A4618', fur: '#FF9A3C', dark: '#D9692A', belly: '#FFF3E3', ears: 'pointy', earIn: '#FFF3E3', muzzle: '#FFF3E3', nose: INK, tail: 'bushy', food: 'berries' },
    puppy: { iris: '#5A3620', fur: '#F7D08E', dark: '#B5793E', belly: '#FFF8EC', ears: 'floppy', earIn: '#B9814C', muzzle: '#FFF8EC', nose: INK, tail: 'wag', food: 'bone', patch: true },
    kitty: { iris: '#3F8A63', lashes: true, fur: '#C9B8FF', dark: '#8E7AE0', belly: '#F4F2FF', ears: 'cat', earIn: '#FFC6DA', muzzle: '#F4F2FF', nose: '#FF8FB1', tail: 'cat', food: 'fish', stripes: true, whiskers: true },
    blackcat: { iris: '#E8C82E', lashes: true, line: '#E9DDF7', whisker: '#E9DDF7', fur: '#2F2A3A', dark: '#16121E', belly: '#4A4358', ears: 'cat', earIn: '#FF9EC0', muzzle: '#4E465E', nose: '#FF8FB1', tail: 'cat', food: 'fish', whiskers: true },
    bear:  { iris: '#3A2618', fur: '#BD7A3C', dark: '#8A5426', belly: '#EBCFA8', ears: 'round', earIn: '#EBCFA8', muzzle: '#EBCFA8', nose: INK, tail: 'stub', food: 'honey' }
  };

  function ears(k, front) {
    var s = '';
    if (k.ears === 'pointy' && !front) {
      [-1, 1].forEach(function (d) {
        s += '<path d="M' + (d * 38) + ' -192 L' + (d * 118) + ' -250 L' + (d * 108) + ' -140 Z" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="6" stroke-linejoin="round"/>';
        s += '<path d="M' + (d * 58) + ' -190 L' + (d * 108) + ' -228 L' + (d * 100) + ' -160 Z" fill="' + k.earIn + '"/>';
      });
    } else if (k.ears === 'cat' && !front) {
      [-1, 1].forEach(function (d) {
        s += '<path d="M' + (d * 30) + ' -196 L' + (d * 100) + ' -238 L' + (d * 108) + ' -150 Z" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="6" stroke-linejoin="round"/>';
        s += '<path d="M' + (d * 50) + ' -194 L' + (d * 96) + ' -220 L' + (d * 100) + ' -166 Z" fill="' + k.earIn + '"/>';
      });
    } else if (k.ears === 'round' && !front) {
      [-1, 1].forEach(function (d) {
        s += '<circle cx="' + (d * 88) + '" cy="-180" r="42" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="6"/>';
        s += '<circle cx="' + (d * 88) + '" cy="-180" r="22" fill="' + k.earIn + '"/><circle cx="' + (d * 88) + '" cy="-180" r="42" fill="url(#shade-r)"/>';
      });
    } else if (k.ears === 'floppy' && front) {
      [-1, 1].forEach(function (d) {
        s += '<ellipse cx="' + (d * 112) + '" cy="-92" rx="38" ry="78" transform="rotate(' + (d * 18) + ' ' + (d * 112) + ' -92)" fill="' + k.dark + '"/>';
        s += '<ellipse cx="' + (d * 112) + '" cy="-92" rx="38" ry="78" transform="rotate(' + (d * 18) + ' ' + (d * 112) + ' -92)" fill="url(#sheen-v)"/>';
      });
    }
    return s;
  }

  function tail(k) {
    if (k.tail === 'bushy') {
      return '<ellipse cx="180" cy="80" rx="48" ry="100" transform="rotate(38 180 80)" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="6"/>' +
        '<ellipse cx="232" cy="12" rx="30" ry="36" transform="rotate(38 232 12)" fill="#FFFFFF"/>' +
        '<ellipse cx="180" cy="80" rx="48" ry="100" transform="rotate(38 180 80)" fill="url(#shade-r)"/>';
    }
    if (k.tail === 'wag') {
      return '<g class="wag" style="transform-origin:95px 150px"><path d="M95 150 Q170 140 175 70" fill="none" stroke="' + k.fur + '" stroke-width="28" stroke-linecap="round"/></g>';
    }
    if (k.tail === 'cat') {
      return '<path d="M95 170 Q230 180 205 50 Q200 20 225 10" fill="none" stroke="' + k.dark + '" stroke-width="30" stroke-linecap="round"/>' +
        '<path d="M95 170 Q230 180 205 50 Q200 20 225 10" fill="none" stroke="' + k.fur + '" stroke-width="20" stroke-linecap="round"/>';
    }
    return '<circle cx="108" cy="150" r="26" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="6"/>';
  }

  function face(kind, mood) {
    var k = KINDS[kind], s = '', L = k.line || INK;
    s += '<ellipse cx="0" cy="-38" rx="54" ry="40" fill="' + k.muzzle + '"/><ellipse cx="0" cy="-38" rx="54" ry="40" fill="url(#sheen-v)" opacity=".6"/>';
    [-1, 1].forEach(function (d) {
      var ex = d * 44, ey = -100;
      if (mood === 'happy') {
        s += '<path d="M' + (ex - 22) + ' ' + (ey + 8) + ' Q' + ex + ' ' + (ey - 24) + ' ' + (ex + 22) + ' ' + (ey + 8) + '" fill="none" stroke="' + L + '" stroke-width="10" stroke-linecap="round"/>';
      } else {
        var ix = ex + d * 2, iy = ey + 4;
        s += '<ellipse cx="' + ex + '" cy="' + ey + '" rx="26" ry="30" fill="#FFFFFF"/>' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="19" fill="' + (k.iris || INK) + '"/>' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="19" fill="url(#iris-shade)"/>' +
          '<circle cx="' + ix + '" cy="' + iy + '" r="9" fill="#140818"/>' +
          '<circle cx="' + (ix + 7) + '" cy="' + (iy - 8) + '" r="7" fill="#FFFFFF"/>' +
          '<circle cx="' + (ix - 6) + '" cy="' + (iy + 8) + '" r="3" fill="#FFFFFF"/>' +
          '<path d="M' + (ex - 26) + ' ' + (ey - 4) + ' Q' + ex + ' ' + (ey - 56) + ' ' + (ex + 26) + ' ' + (ey - 4) + '" fill="none" stroke="' + L + '" stroke-width="5" stroke-linecap="round"/>';
        if (k.lashes) s += '<path d="M' + (ex + d * 22) + ' ' + (ey - 18) + ' l' + (d * 10) + ' -8 M' + (ex + d * 26) + ' ' + (ey - 8) + ' l' + (d * 11) + ' -3" stroke="' + L + '" stroke-width="4" stroke-linecap="round"/>';
        var inner = ex - d * 22, outer = ex + d * 20;
        s += '<path d="M' + inner + ' ' + (ey - 50) + ' L' + outer + ' ' + (ey - 38) + '" stroke="' + L + '" stroke-width="7" stroke-linecap="round"/>';
      }
    });
    if (mood === 'happy') {
      s += '<ellipse cx="-80" cy="-52" rx="22" ry="14" fill="#FF8FB1" opacity=".65"/><ellipse cx="80" cy="-52" rx="22" ry="14" fill="#FF8FB1" opacity=".65"/>';
    }
    if (mood === 'sick') {
      s += '<ellipse cx="-80" cy="-52" rx="26" ry="17" fill="#FF4F4F" opacity=".5"/><ellipse cx="80" cy="-52" rx="26" ry="17" fill="#FF4F4F" opacity=".5"/>';
    }
    s += '<ellipse cx="0" cy="-56" rx="16" ry="11" fill="' + k.nose + '"/><ellipse cx="-5" cy="-60" rx="5" ry="3" fill="#FFFFFF" opacity=".6"/><path d="M0 -46 L0 -34" stroke="' + L + '" stroke-width="5" stroke-linecap="round"/>';
    if (mood === 'happy') {
      s += '<path d="M-28 -32 Q0 14 28 -32 Z" fill="#7A2E3B" stroke="' + L + '" stroke-width="4" stroke-linejoin="round"/><ellipse cx="0" cy="-15" rx="12" ry="7" fill="#FF7A93"/>';
    } else if (mood === 'chew') {
      s += '<ellipse cx="0" cy="-20" rx="14" ry="12" fill="#7A2E3B"/>';
    } else if (mood === 'sick') {
      s += '<path d="M-24 -18 q6 -8 12 0 q6 8 12 0 q6 -8 12 0 q6 8 12 0" fill="none" stroke="' + L + '" stroke-width="5" stroke-linecap="round"/>';
    } else {
      s += '<path d="M-22 -14 Q0 -32 22 -14" fill="none" stroke="' + L + '" stroke-width="6" stroke-linecap="round"/>';
      s += '<path d="M-74 -78 q-9 14 0 20 q9 -6 0 -20 Z" fill="#7FC8F8"/>';
    }
    if (k.whiskers) {
      [-1, 1].forEach(function (d) {
        s += '<path d="M' + (d * 46) + ' -42 L' + (d * 116) + ' -58 M' + (d * 46) + ' -32 L' + (d * 118) + ' -30" stroke="' + (k.whisker || k.dark) + '" stroke-width="4" stroke-linecap="round"/>';
      });
    }
    return s;
  }

  /* Whole animal. The face goes into <g class="face"> so it can be redrawn. */
  function animal(kind, mood) {
    var k = KINDS[kind], s = '';
    s += '<g class="a-tail">' + tail(k) + '</g>';
    s += ears(k, false);
    s += '<ellipse cx="0" cy="92" rx="114" ry="102" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="5"/>';
    s += '<ellipse cx="0" cy="108" rx="70" ry="68" fill="' + k.belly + '"/>';
    s += '<ellipse cx="0" cy="92" rx="114" ry="102" fill="url(#shade-r)"/>';
    [-1, 1].forEach(function (d) {
      s += '<ellipse cx="' + (d * 100) + '" cy="176" rx="46" ry="30" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="5"/>';
      s += '<ellipse cx="' + (d * 100) + '" cy="176" rx="46" ry="30" fill="url(#shade-r)"/>';
      s += '<ellipse cx="' + (d * 100) + '" cy="184" rx="12" ry="9" fill="#F4A7BC"/>';
    });
    [-1, 1].forEach(function (d) {
      s += '<ellipse cx="' + (d * 45) + '" cy="182" rx="32" ry="26" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="5"/>';
      s += '<ellipse cx="' + (d * 45) + '" cy="182" rx="32" ry="26" fill="url(#shade-r)"/>';
      s += '<path d="M' + (d * 45 - 10) + ' 196 l0 10 M' + (d * 45 + 10) + ' 196 l0 10" stroke="' + k.dark + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
    });
    s += '<circle cx="0" cy="-90" r="116" fill="' + k.fur + '" stroke="' + k.dark + '" stroke-width="5"/>';
    if (kind === 'fox') s += '<path d="M-112 -60 L-140 -30 L-104 -24 L-118 0 L-76 -14 Z M112 -60 L140 -30 L104 -24 L118 0 L76 -14 Z" fill="' + k.belly + '"/>';
    s += '<circle cx="0" cy="-90" r="116" fill="url(#shade-r)"/>';
    if (k.stripes) {
      [-28, 0, 28].forEach(function (x) { s += '<path d="M' + x + ' -203 L' + x + ' -172" stroke="' + k.dark + '" stroke-width="10" stroke-linecap="round"/>'; });
    }
    if (k.patch) s += '<ellipse cx="46" cy="-102" rx="42" ry="40" fill="' + k.dark + '" opacity=".55"/>';
    s += ears(k, true);
    s += '<g class="face">' + face(kind, mood || 'sad') + '</g>';
    return s;
  }

  /* Food for each animal, drawn in a 120x120 box. */
  var FOOD = {
    berries: '<svg viewBox="0 0 120 120"><path d="M60 22 q10 -16 26 -12 q-6 14 -26 12" fill="#5BBF6A"/><circle cx="44" cy="58" r="22" fill="#E0356B"/><circle cx="76" cy="58" r="22" fill="#B5308F"/><circle cx="60" cy="86" r="22" fill="#E0356B"/><circle cx="38" cy="50" r="6" fill="#FFFFFF" opacity=".7"/><circle cx="70" cy="50" r="6" fill="#FFFFFF" opacity=".7"/><circle cx="54" cy="78" r="6" fill="#FFFFFF" opacity=".7"/></svg>',
    bone: '<svg viewBox="0 0 120 120"><g transform="rotate(-30 60 60)"><rect x="26" y="48" width="68" height="24" rx="10" fill="#FFF8EC" stroke="#C9B69A" stroke-width="5"/><circle cx="24" cy="46" r="16" fill="#FFF8EC" stroke="#C9B69A" stroke-width="5"/><circle cx="24" cy="74" r="16" fill="#FFF8EC" stroke="#C9B69A" stroke-width="5"/><circle cx="96" cy="46" r="16" fill="#FFF8EC" stroke="#C9B69A" stroke-width="5"/><circle cx="96" cy="74" r="16" fill="#FFF8EC" stroke="#C9B69A" stroke-width="5"/><rect x="24" y="51" width="72" height="18" fill="#FFF8EC"/></g></svg>',
    fish: '<svg viewBox="0 0 120 120"><path d="M14 60 Q44 24 84 60 Q44 96 14 60 Z" fill="#6EC1FF" stroke="#3E8FD1" stroke-width="5"/><path d="M82 60 L112 36 L106 60 L112 84 Z" fill="#6EC1FF" stroke="#3E8FD1" stroke-width="5" stroke-linejoin="round"/><circle cx="34" cy="56" r="6" fill="#2E2440"/><path d="M50 46 q8 14 0 28" fill="none" stroke="#3E8FD1" stroke-width="4"/></svg>',
    honey: '<svg viewBox="0 0 120 120"><path d="M28 44 Q22 104 60 106 Q98 104 92 44 Z" fill="#F5B83D" stroke="#C98A1A" stroke-width="5"/><rect x="24" y="30" width="72" height="18" rx="9" fill="#E59C2A" stroke="#C98A1A" stroke-width="5"/><path d="M40 48 q0 20 8 20 q8 0 8 -20" fill="#FFD66B"/><path d="M60 64 l14 -6 l0 14 z" fill="#FFF1C7" opacity=".7"/></svg>'
  };

  window.Animals = { KINDS: KINDS, animal: animal, face: face, FOOD: FOOD, INK: INK };
})();
