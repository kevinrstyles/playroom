/* Movie Night Maker: the snack stand.
   Pop popcorn, fill a candy box, pour a drink, heat up a hot snack.
   Finished snacks go on the tray and come to the theater. */
(function () {
  'use strict';
  window.Screens = window.Screens || {};
  const el = (t, c, p) => Stage.el(t, c, p);
  const flavor = id => Catalog.FLAVORS.find(f => f.id === id) || Catalog.FLAVORS[0];

  /* ---------- Drawing a finished snack (tray, theater, home) ---------- */
  function renderDrink(d, cls) {
    const w = el('div', 'drink ' + (cls || ''));
    const liquid = el('div', 'liquid', w);
    const total = (d.layers || []).reduce((n, l) => n + l.a, 0);
    (d.layers || []).forEach(l => {
      const L = el('div', 'layer', liquid);
      L.style.height = l.a + '%';
      L.style.background = flavor(l.f).color;
    });
    if (d.fizz && total > 0) { const fz = el('div', 'fizz', liquid); for (let i = 0; i < 10; i++) { const b = el('i', '', fz); b.style.left = 8 + Math.random() * 84 + '%'; b.style.animationDelay = -Math.random() * 2 + 's'; } }
    const surface = 18 + 77 * (1 - Math.min(100, total) / 100);
    for (let i = 0; i < Math.min(3, d.ice || 0); i++) {
      if (!total) break;
      const ice = Art.img('snacks/ice', 'ice');
      ice.style.left = 26 + i * 16 + '%'; ice.style.top = surface - 3 + (i % 2) * 4 + '%';
      w.appendChild(ice);
    }
    if (d.foam && total) { const f = Art.img('snacks/foam', 'foam'); f.style.top = surface - 12 + '%'; w.appendChild(f); }
    w.appendChild(Art.img('snacks/cup-front', 'cup'));
    if (d.straw) w.appendChild(Art.img('snacks/straw', 'straw'));
    if (d.fruit) w.appendChild(Art.img('snacks/fruit-' + d.fruit, 'fruit'));
    w.dataset.fill = total;
    return w;
  }
  function renderCandy(c, cls) {
    const w = el('div', 'candybox ' + (cls || ''));
    const pieces = el('div', 'pieces', w);
    (c.pieces || []).forEach((p, i) => {
      const im = Art.img('snacks/candy-' + p, 'piece');
      im.style.left = 18 + (i % 3) * 24 + '%';
      im.style.top = 4 + Math.floor(i / 3) * 14 + '%';
      im.style.transform = `rotate(${(i * 37) % 50 - 25}deg)`;
      pieces.appendChild(im);
    });
    w.appendChild(Art.img('snacks/candy-box', 'box'));
    return w;
  }
  function squiggle(color) {
    const s = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(s, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'squiggle');
    const p = document.createElementNS(s, 'path');
    p.setAttribute('d', 'M30 96 Q45 70 60 96 T90 96 T120 96 T150 96 T175 96');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', '11'); p.setAttribute('stroke-linecap', 'round');
    svg.appendChild(p);
    return svg;
  }
  function renderFood(f, cls) {
    const w = el('div', 'food ' + (cls || ''));
    w.appendChild(Art.img('snacks/food-' + f.food));
    if (f.sauce) w.appendChild(squiggle((Catalog.SAUCES.find(s => s.id === f.sauce) || {}).color || '#d7263d'));
    return w;
  }
  function render(item, cls) {
    let n;
    if (item.type === 'popcorn') n = Art.img('snacks/popcorn-' + (item.eaten ? 'plain' : (item.topping || 'plain')), 'popcorn ' + (cls || ''));
    else if (item.type === 'candy') n = renderCandy(item, cls);
    else if (item.type === 'drink') n = renderDrink(item, cls);
    else n = renderFood(item, cls);
    n.classList.add('snack');
    return n;
  }
  function speakName(item) {
    if (item.type === 'popcorn') return (item.topping ? (Catalog.TOPPINGS.find(t => t.id === item.topping) || {}).name + ' ' : '') + 'popcorn';
    if (item.type === 'candy') return 'Candy box';
    if (item.type === 'drink') return 'A yummy drink';
    return (Catalog.FOODS.find(f => f.id === item.food) || {}).name || 'Snack';
  }

  /* ---------- The stand ---------- */
  Screens.snacks = function (screen) {
    screen.appendChild(Art.img('snacks/stand-bg', 'screen-bg'));
    UI.topbar(screen, {});
    const body = el('div', 'snack-body', screen);
    const trayBar = el('div', 'snack-tray', screen);
    const trayLabel = el('div', 'tray-label', trayBar);
    const traySlots = el('div', 'tray-slots', trayBar);
    const watch = UI.btn('🎟️<span>Watch!</span>', 'pill go tray-go', () => { Sound.sfx.select(); UI.go('theater'); }, trayBar);
    let timers = [], pourInt = null;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    function drawTray() {
      traySlots.innerHTML = '';
      const tray = Store.tray();
      trayLabel.textContent = '🍽️ ' + tray.length + '/' + Store.MAX_TRAY;
      for (let i = 0; i < Store.MAX_TRAY; i++) {
        const slot = el('div', 'tray-slot', traySlots);
        const it = tray[i];
        if (!it) continue;
        slot.appendChild(render(it, 'mini'));
        const x = UI.btn('✖', 'slot-x', () => { Store.removeSnack(it.id); Sound.sfx.whoosh(); drawTray(); }, slot);
        x.setAttribute('aria-label', 'Take off the tray');
        slot.addEventListener('click', () => { Sound.say(speakName(it)); slot.classList.remove('wiggle'); void slot.offsetWidth; slot.classList.add('wiggle'); });
      }
      watch.classList.toggle('show', tray.length > 0);
    }
    function addToTray(item, fromEl) {
      if (Store.trayFull()) { Sound.say('Your tray is full! Time to watch the movie!'); return false; }
      Store.addSnack(item);
      const slots = traySlots.querySelectorAll('.tray-slot');
      const target = slots[Math.min(Store.tray().length - 1, slots.length - 1)] || traySlots;
      UI.flyTo(fromEl, target, render(item, 'mini'));
      Sound.sfx.cheer(); Sound.say('Yum! ' + speakName(item) + ' is on your tray!');
      later(drawTray, 650);
      return true;
    }
    function clear() { timers.forEach(clearTimeout); timers = []; if (pourInt) clearInterval(pourInt); pourInt = null; body.innerHTML = ''; }

    function hub() {
      clear();
      body.className = 'snack-body hub';
      Sound.music('silly');
      Sound.say(Store.trayFull() ? 'Your tray is full! Go watch your movie!' : 'What snack do you want to make?');
      const grid = el('div', 'station-grid', body);
      [['popcorn', 'snacks/popcorn-butter', 'Popcorn', popcorn], ['candy', 'snacks/candy-jar', 'Candy', candy],
        ['drink', null, 'Drinks', drink], ['food', 'snacks/food-pretzel', 'Hot snacks', food]].forEach(([id, key, label, fn]) => {
        const b = UI.btn('', 'station-btn st-' + id, () => {
          if (Store.trayFull()) { Sound.say('Your tray is full! Take something off, or go watch your movie.'); return; }
          Sound.sfx.select(); Sound.say(label); fn();
        }, grid);
        if (key) b.appendChild(Art.img(key, 'station-art'));
        else b.appendChild(renderDrink({ layers: [{ f: 'cherry', a: 40 }, { f: 'orange', a: 25 }], straw: true, fruit: 'orange', ice: 2 }, 'station-art'));
        el('span', 'station-label', b).textContent = label;
      });
    }
    function stationFrame(title) {
      clear();
      body.className = 'snack-body station';
      const back = UI.btn('◀', 'round back-btn', () => { Sound.sfx.back(); hub(); }, body);
      back.setAttribute('aria-label', 'Back to the stand');
      el('div', 'station-title', body).textContent = title;
      return el('div', 'station-area', body);
    }
    function doneBtn(parent, onDone) {
      const b = UI.btn('✔<span>On the tray!</span>', 'pill go done-btn', onDone, parent);
      b.disabled = true;
      return b;
    }

    /* ---- Popcorn ---- */
    function popcorn() {
      const area = stationFrame('🍿 Popcorn');
      area.classList.add('popcorn-area');
      Sound.music('silly');
      const machineWrap = el('div', 'machine-wrap', area);
      machineWrap.appendChild(Art.img('snacks/popcorn-machine', 'machine'));
      const glass = el('div', 'glass', machineWrap);
      const meter = el('div', 'pop-meter', machineWrap); const mfill = el('i', '', meter);
      const controls = el('div', 'pop-controls', area);
      const popBtn = UI.btn('POP!', 'pop-btn', null, controls);
      const bucketWrap = el('div', 'bucket-wrap', controls);
      let bucket = Art.img('snacks/bucket-empty', 'bucket');
      bucketWrap.appendChild(bucket);
      const toppings = el('div', 'toppings', area);
      const done = doneBtn(area, () => { if (addToTray({ type: 'popcorn', topping: state.topping }, bucket)) later(hub, 900); });
      const state = { pops: 0, filled: false, topping: null };
      const NEED = 12;
      Sound.say('Tap the pop button to pop the popcorn!');
      popBtn.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (state.filled) return;
        if (state.pops >= NEED) { Sound.say('The machine is full! Tap the bucket to fill it!'); bucketWrap.classList.add('glow'); return; }
        state.pops++;
        popBtn.classList.remove('press'); void popBtn.offsetWidth; popBtn.classList.add('press');
        machineWrap.classList.remove('shake'); void machineWrap.offsetWidth; machineWrap.classList.add('shake');
        for (let i = 0; i < 3; i++) {
          later(() => {
            Sound.sfx.pop();
            const p = Art.img('snacks/popcorn-piece', 'kernel');
            const level = state.pops / NEED;
            p.style.left = 4 + Math.random() * 84 + '%';
            p.style.setProperty('--y', (92 - level * 70 - Math.random() * 14) + '%');
            p.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg');
            glass.appendChild(p);
          }, i * 90);
        }
        mfill.style.width = (state.pops / NEED) * 100 + '%';
        if (state.pops === NEED) { later(() => { Sound.sfx.ding(); Sound.say('Full! Now tap the bucket!'); bucketWrap.classList.add('glow'); }, 400); }
      });
      bucketWrap.addEventListener('click', () => {
        if (state.filled) return;
        if (state.pops < NEED) { Sound.say('Pop more popcorn first!'); popBtn.classList.add('hint'); later(() => popBtn.classList.remove('hint'), 1200); return; }
        state.filled = true;
        bucketWrap.classList.remove('glow');
        Sound.sfx.whoosh();
        glass.querySelectorAll('.kernel').forEach((k, i) => { k.style.transitionDelay = (i % 12) * 0.03 + 's'; k.classList.add('fall'); });
        later(() => {
          glass.innerHTML = ''; mfill.style.width = '0%';
          bucket.src = Art.src('snacks/popcorn-plain');
          Sound.sfx.crunch(); Sound.say('Yum! Pick a topping, or put it on your tray!');
          done.disabled = false;
          drawToppings();
        }, 700);
      });
      function drawToppings() {
        toppings.innerHTML = '';
        Catalog.TOPPINGS.forEach(t => {
          const b = UI.btn('', 'topping' + (state.topping === t.id ? ' on' : ''), () => {
            state.topping = state.topping === t.id ? null : t.id;
            Sound.sfx.squirt(); Sound.say(state.topping ? t.name + '!' : 'Plain popcorn');
            const drip = el('div', 'drip', bucketWrap); drip.style.background = t.color; later(() => drip.remove(), 700);
            later(() => { bucket.src = Art.src('snacks/popcorn-' + (state.topping || 'plain')); }, 350);
            drawToppings();
          }, toppings);
          b.style.setProperty('--tc', t.color);
          b.setAttribute('aria-label', t.name);
          if (t.id === 'rainbow') b.classList.add('rainbow');
        });
      }
    }

    /* ---- Candy ---- */
    function candy() {
      const area = stationFrame('🍬 Candy');
      area.classList.add('candy-area');
      Sound.say('Tap the jars to fill your candy box!');
      const shelf = el('div', 'jar-shelf', area);
      const boxWrap = el('div', 'box-wrap', area);
      const pieces = [];
      let box = renderCandy({ pieces }, 'big');
      boxWrap.appendChild(box);
      const done = doneBtn(area, () => { if (addToTray({ type: 'candy', pieces: pieces.slice() }, box)) later(hub, 900); });
      Catalog.CANDIES.forEach(c => {
        const jar = UI.btn('', 'jar', () => {
          if (pieces.length >= 6) { Sound.say('Your box is full!'); boxWrap.classList.add('glow'); return; }
          pieces.push(c.id);
          UI.flyTo(jar, boxWrap, Art.img('snacks/candy-' + c.id));
          Sound.sfx.plop(); Sound.say(c.name);
          jar.classList.remove('wiggle'); void jar.offsetWidth; jar.classList.add('wiggle');
          later(() => {
            const nb = renderCandy({ pieces }, 'big'); boxWrap.replaceChild(nb, box); box = nb;
            done.disabled = false;
            if (pieces.length === 6) { Sound.sfx.ding(); Sound.say('Full box! Put it on your tray!'); }
          }, 550);
        }, shelf);
        jar.appendChild(Art.img('snacks/candy-jar', 'jar-glass'));
        const inside = el('div', 'jar-inside', jar);
        for (let i = 0; i < 5; i++) { const p = Art.img('snacks/candy-' + c.id); p.style.left = 8 + (i % 3) * 28 + '%'; p.style.top = 30 + Math.floor(i / 3) * 26 + (i % 2) * 6 + '%'; inside.appendChild(p); }
        jar.setAttribute('aria-label', c.name);
      });
    }

    /* ---- Drinks ---- */
    function drink() {
      const area = stationFrame('🥤 Drinks');
      area.classList.add('drink-area');
      Sound.say('Press and hold a color to pour your drink!');
      const d = { layers: [], ice: 0, straw: false, fruit: null, foam: false, fizz: false };
      const taps = el('div', 'taps', area);
      const cupWrap = el('div', 'cup-wrap', area);
      const stream = el('div', 'stream', cupWrap);
      let cup = renderDrink(d, 'big'); cupWrap.appendChild(cup);
      const extras = el('div', 'extras', area);
      const done = doneBtn(area, () => { if (addToTray(JSON.parse(JSON.stringify(d)), cup)) later(hub, 900); });
      const total = () => d.layers.reduce((n, l) => n + l.a, 0);
      function redraw() { const n = renderDrink(d, 'big'); cupWrap.replaceChild(n, cup); cup = n; done.disabled = total() < 25; }
      function pourStep(f, amt) {
        const t = total();
        if (t >= 100) return false;
        const add = Math.min(amt, 100 - t);
        const top = d.layers[d.layers.length - 1];
        if (top && top.f === f) top.a += add; else d.layers.push({ f, a: add });
        redraw();
        if (total() >= 100) { Sound.sfx.ding(); Sound.say('Full! Add some fun stuff!'); return false; }
        return true;
      }
      function stopPour() { if (pourInt) clearInterval(pourInt); pourInt = null; stream.classList.remove('on'); taps.querySelectorAll('.tap').forEach(t => t.classList.remove('on')); }
      Catalog.FLAVORS.forEach(f => {
        const t = UI.btn('', 'tap', null, taps);
        t.style.setProperty('--fc', f.color);
        el('i', 'nozzle', t);
        t.setAttribute('aria-label', f.name);
        t.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (total() >= 100) { Sound.say('Your cup is full!'); return; }
          stopPour();
          t.classList.add('on'); stream.style.background = f.color; stream.classList.add('on');
          Sound.say(f.name);
          Sound.sfx.pour();
          pourStep(f.id, 5);
          let n = 0;
          pourInt = setInterval(() => { n++; if (n % 6 === 0) Sound.sfx.pour(); if (!pourStep(f.id, 2)) stopPour(); }, 70);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => t.addEventListener(ev, stopPour));
      });
      const ex = [
        ['ice', 'snacks/ice', 'Ice', () => { d.ice = (d.ice + 1) % 4; Sound.sfx.clink(); }],
        ['straw', 'snacks/straw', 'Straw', () => { d.straw = !d.straw; Sound.sfx.plop(); }],
        ['fruit', 'snacks/fruit-orange', 'Fruit', () => { const all = [null].concat(Catalog.FRUITS); d.fruit = all[(all.indexOf(d.fruit) + 1) % all.length]; Sound.sfx.plop(); }],
        ['foam', 'snacks/foam', 'Whipped cream', () => { d.foam = !d.foam; Sound.sfx.squirt(); }],
        ['fizz', null, 'Fizzy bubbles', () => { d.fizz = !d.fizz; Sound.sfx.fizz(); }],
        ['empty', null, 'Start over', () => { d.layers = []; d.ice = 0; d.straw = false; d.fruit = null; d.foam = false; d.fizz = false; Sound.sfx.whoosh(); }]
      ];
      ex.forEach(([id, key, say, fn]) => {
        const b = UI.btn(key ? '' : (id === 'fizz' ? '🫧' : '↺'), 'extra ex-' + id, () => {
          if (!total() && id !== 'empty' && id !== 'straw') { Sound.say('Pour a drink first!'); return; }
          fn(); Sound.say(say); redraw();
        }, extras);
        if (key) b.appendChild(Art.img(key));
        b.setAttribute('aria-label', say);
      });
    }

    /* ---- Hot snacks ---- */
    function food() {
      const area = stationFrame('🥨 Hot snacks');
      area.classList.add('food-area');
      Sound.say('Pick a snack to heat up!');
      const ovenWrap = el('div', 'oven-wrap', area);
      ovenWrap.appendChild(Art.img('snacks/oven', 'oven'));
      const window_ = el('div', 'oven-window', ovenWrap);
      const timerBar = el('div', 'oven-timer', ovenWrap); const tfill = el('i', '', timerBar);
      const picks = el('div', 'food-picks', area);
      const plate = el('div', 'plate', area);
      const sauces = el('div', 'sauces', area);
      const done = doneBtn(area, () => { if (state.food && addToTray({ type: 'food', food: state.food, sauce: state.sauce }, plate)) later(hub, 900); });
      const state = { food: null, sauce: null, cooking: false };
      Catalog.FOODS.forEach(f => {
        const b = UI.btn('', 'food-pick', () => {
          if (state.cooking) return;
          state.cooking = true; state.food = f.id; state.sauce = null;
          plate.innerHTML = ''; sauces.innerHTML = ''; done.disabled = true;
          Sound.say(f.name + '! Into the oven!');
          window_.innerHTML = '';
          window_.appendChild(Art.img('snacks/food-' + f.id, 'raw'));
          ovenWrap.classList.add('on');
          Sound.sfx.sizzle(); later(() => Sound.sfx.sizzle(), 1100);
          tfill.style.transition = 'none'; tfill.style.width = '0%';
          requestAnimationFrame(() => { tfill.style.transition = 'width 2.2s linear'; tfill.style.width = '100%'; });
          later(() => {
            Sound.sfx.ding();
            ovenWrap.classList.remove('on');
            window_.innerHTML = '';
            plate.appendChild(renderFood({ food: f.id }, 'big'));
            state.cooking = false; done.disabled = false;
            Sound.say('Ding! It is ready! Add sauce if you like!');
            drawSauces();
          }, 2300);
        }, picks);
        b.appendChild(Art.img('snacks/food-' + f.id));
        b.setAttribute('aria-label', f.name);
      });
      function drawSauces() {
        sauces.innerHTML = '';
        Catalog.SAUCES.forEach(s => {
          const b = UI.btn('', 'sauce' + (state.sauce === s.id ? ' on' : ''), () => {
            state.sauce = state.sauce === s.id ? null : s.id;
            Sound.sfx.squirt();
            plate.innerHTML = ''; plate.appendChild(renderFood({ food: state.food, sauce: state.sauce }, 'big'));
            drawSauces();
          }, sauces);
          b.style.setProperty('--sc', s.color);
          b.setAttribute('aria-label', s.id);
        });
      }
    }

    drawTray();
    hub();
    return () => clear();
  };

  window.Snacks = { render, renderDrink, speakName };
})();
