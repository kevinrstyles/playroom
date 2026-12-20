/* Animal patients for the vet game, from the painted pictures in art/vet/.
   Each patient picture is a 1024-unit square (shown as 768px WebP). The animal sits
   front-on with its bottom at about (512, 963), so animal() draws the picture with
   that seat point at (0,0): put it on a couch or bench with translate() and scale(). */
(function () {
  'use strict';
  var DIR = 'art/vet/';
  var SEAT_X = 512, SEAT_Y = 963;
  var KINDS = {
    fox:      { food: 'berries' },
    puppy:    { food: 'bone' },
    kitty:    { food: 'fish' },
    blackcat: { food: 'fish' },
    bear:     { food: 'honey' }
  };
  var MOODS = { sad: 'sad', sick: 'sick', happy: 'happy', eating: 'eating', chew: 'eating' };

  function pic(kind, mood) { return DIR + kind + '-' + (MOODS[mood] || 'sad') + '.webp'; }

  /* Whole animal as one picture. Swap moods with setMood(), which changes the href. */
  function animal(kind, mood) {
    return '<image class="pet-pic" href="' + pic(kind, mood) + '" x="' + (-SEAT_X) + '" y="' + (-SEAT_Y) + '" width="1024" height="1024"/>';
  }
  function setMood(groupEl, kind, mood) {
    var im = groupEl && groupEl.querySelector('.pet-pic');
    if (im) im.setAttribute('href', pic(kind, mood));
  }

  /* A prop picture in a 120x120 box, for the tray and the drag ghost. */
  function iconSvg(name, pad) {
    var p = pad || 0, s = 120 - 2 * p;
    return '<svg viewBox="0 0 120 120"><image href="' + DIR + name + '.webp" x="' + p + '" y="' + p + '" width="' + s + '" height="' + s + '"/></svg>';
  }
  var FOOD = {
    berries: iconSvg('food-berries'),
    bone: iconSvg('food-bone'),
    fish: iconSvg('food-fish'),
    honey: iconSvg('food-honey')
  };

  /* Warm the browser cache so mood swaps never flash. */
  function preload(names) {
    if (typeof Image === 'undefined') return;
    names.forEach(function (n) { var im = new Image(); im.src = DIR + n + '.webp'; });
  }

  window.Animals = {
    KINDS: KINDS, animal: animal, setMood: setMood, pic: pic, iconSvg: iconSvg,
    FOOD: FOOD, preload: preload, DIR: DIR, SEAT_X: SEAT_X, SEAT_Y: SEAT_Y
  };
})();
