/* Movie Night Maker: the theater.
   Friends walk in and sit down with snacks, the lights go down, the curtain
   opens and your movie plays on the big screen. More friends sneak in late. */
(function () {
  'use strict';
  window.Screens = window.Screens || {};
  const el = (t, c, p) => Stage.el(t, c, p);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // A ready-made movie so the theater works before anything is made.
  const DEMO = {
    id: 'demo', title: 'Robo and Drako in Outer Space', color: '#1f6fd1',
    scenes: [
      { world: 'space', music: 'adventure', effect: 'sparkles', props: [{ id: 'rocket', x: 78, y: 70, s: 1.2 }],
        actors: [{ star: 'robo', x: 20, y: 88, move: 'none', path: [[0, 10, 88], [3, 45, 86], [6, 60, 88]], jumps: [1.5, 4] },
                 { star: 'drako', x: 70, y: 60, move: 'float', flip: true }] },
      { world: 'space', music: 'silly', effect: 'confetti', props: [{ id: 'cake', x: 50, y: 92, s: 1 }],
        actors: [{ star: 'robo', x: 30, y: 88, move: 'dance' }, { star: 'drako', x: 70, y: 88, move: 'bounce', flip: true }] },
      { world: 'sky', music: 'dreamy', effect: 'hearts', props: [{ id: 'rainbow', x: 50, y: 60, s: 1.6 }],
        actors: [{ star: 'robo', x: 40, y: 90, move: 'wiggle' }, { star: 'drako', x: 60, y: 90, move: 'spin', flip: true }] }
    ]
  };

  const REACT = {
    happy:     [['😄', 'Ha ha!', 'laugh'], ['😊', 'Yay!', 'cheer']],
    silly:     [['😂', 'Hee hee!', 'laugh'], ['🤪', 'So silly!', 'laugh']],
    adventure: [['🤩', 'Wow!', 'wow'], ['😮', 'Ooh!', 'wow']],
    action:    [['🙌', 'Go go!', 'cheer'], ['🤩', 'Whoa!', 'wow']],
    spooky:    [['😱', 'Eek!', 'eek'], ['🙈', 'Ooh!', 'eek']],
    dreamy:    [['😍', 'Aww!', 'aww'], ['💖', 'So cute!', 'aww']]
  };

  Screens.theater = function (screen, args) {
    const movies = Store.movies();
    if (!args.movieId) return choose(screen, movies);
    const movie = args.movieId === 'demo' ? DEMO : Store.getMovie(args.movieId);
    if (!movie) return choose(screen, movies);
    return show(screen, movie);
  };

  /* ---- Which movie? ---- */
  function choose(screen, movies) {
    screen.classList.add('choose');
    screen.appendChild(Art.img('theater/lobby', 'screen-bg'));
    UI.topbar(screen, { title: '🎟️' });
    const grid = el('div', 'choose-grid', screen);
    const list = movies.length ? movies : [DEMO];
    list.forEach(m => UI.poster(m, () => { Sound.sfx.select(); UI.go('theater', { movieId: m.id }); }, grid));
    if (!movies.length) {
      const make = UI.bigBtn('ui/btn-make', 'Make your own', 'small', () => UI.go('maker'), grid);
      make.classList.add('make-own');
    }
    Sound.say(movies.length ? 'Which movie do you want to watch?' : 'Watch this movie, or make your own!');
    Sound.music('happy');
    return () => Sound.stopMusic();
  }

  /* ---- The show ---- */
  function show(screen, movie) {
    screen.classList.add('show');
    let timers = [], player = null, phase = 'arriving', mood = 'happy';
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

    const room = el('div', 'th-room', screen);
    if (Art.src('theater/room').indexOf('art/') === 0) room.appendChild(Art.img('theater/room', 'room-bg'));
    UI.topbar(screen, {});

    const screenFrame = el('div', 'big-screen', room);
    const stage = el('div', 'stage', screenFrame);
    const curtL = el('div', 'curtain left', screenFrame);
    const curtR = el('div', 'curtain right', screenFrame);
    if (Art.src('theater/curtain-left').indexOf('art/') === 0) { curtL.appendChild(Art.img('theater/curtain-left')); curtR.appendChild(Art.img('theater/curtain-right')); curtL.classList.add('has-art'); curtR.classList.add('has-art'); }
    const progress = el('div', 'movie-progress', screenFrame); const pfill = el('i', '', progress);
    Stage.titleCard(stage, movie);

    const audience = el('div', 'audience', room);
    const dim = el('div', 'dim', room);
    const door = el('div', 'door', room);
    const bubbles = el('div', 'bubbles', room);
    const mine = el('div', 'my-snacks', room);
    const startBtn = UI.btn('▶<span>Start the movie!</span>', 'pill go start-movie', () => startMovie(), room);
    startBtn.disabled = true;

    // Seats: two rows, filled from the middle out. The front middle is yours.
    const seats = [];
    const order = [3, 4, 2, 5, 1, 6, 0, 7];
    [[0, 58], [1, 76]].forEach(([row, y]) => order.forEach(i => {
      if (row === 1 && (i === 3 || i === 4)) return;
      seats.push({ x: 8 + i * 12, y, row });
    }));
    seats.slice().sort((a, b) => a.row - b.row || a.x - b.x).forEach(s => {
      const seat = el('div', 'seat row' + s.row, audience);
      seat.style.left = s.x + '%'; seat.style.top = s.y + '%';
    });

    // Your snacks. With an empty tray you get a free popcorn.
    let tray = Store.tray().slice();
    const freebie = !tray.length;
    if (freebie) tray = [{ type: 'popcorn', topping: 'butter', id: 'free' }];
    const myItems = tray.map(item => {
      const it = JSON.parse(JSON.stringify(item));
      it.bites = it.type === 'popcorn' ? 6 : it.type === 'food' ? 3 : 0;
      const slot = UI.btn('', 'my-snack', () => eat(it, slot), mine);
      slot.appendChild(Snacks.render(it, 'mid'));
      slot.setAttribute('aria-label', Snacks.speakName(it));
      return { it, slot };
    });
    function eat(it, slot) {
      const snack = slot.querySelector('.snack');
      if (it.type === 'popcorn') {
        if (it.bites <= 0) { Sound.say('All gone!'); return; }
        it.bites--; Sound.sfx.crunch();
        const p = Art.img('snacks/popcorn-piece', 'bite-fly'); slot.appendChild(p); later(() => p.remove(), 700);
        if (!it.bites) { snack.src = Art.src('snacks/bucket-empty'); Sound.say('All gone! Yum!'); }
      } else if (it.type === 'drink') {
        const total = it.layers.reduce((n, l) => n + l.a, 0);
        if (total <= 0) { Sound.say('All gone!'); return; }
        let sip = 15;
        while (sip > 0 && it.layers.length) { const top = it.layers[it.layers.length - 1]; const s = Math.min(sip, top.a); top.a -= s; sip -= s; if (top.a <= 0) it.layers.pop(); }
        Sound.sfx.slurp();
        slot.replaceChild(Snacks.render(it, 'mid'), snack);
      } else if (it.type === 'candy') {
        if (!it.pieces.length) { Sound.say('All gone!'); return; }
        it.pieces.pop(); Sound.sfx.munch();
        slot.replaceChild(Snacks.render(it, 'mid'), snack);
      } else {
        if (it.bites <= 0) { Sound.say('All gone!'); return; }
        it.bites--; Sound.sfx.munch();
        snack.style.clipPath = `inset(0 ${(3 - it.bites) * 30}% 0 0)`;
        if (!it.bites) slot.classList.add('gone');
      }
      slot.classList.remove('nom'); void slot.offsetWidth; slot.classList.add('nom');
    }

    // Friends arrive. Some come early, the rest sneak in after it starts.
    const nGuests = Math.min(Store.guestCount(), seats.length);
    const guests = [];
    const early = Math.max(2, Math.ceil(nGuests * 0.5));
    let arrived = 0;
    function arrive() {
      if (arrived >= nGuests) return;
      const seat = seats[arrived];
      const type = Catalog.GUESTS[arrived % Catalog.GUESTS.length];
      const g = el('div', 'guest walking', audience);
      if (arrived >= Catalog.GUESTS.length) g.style.filter = `hue-rotate(${50 * Math.ceil(arrived / Catalog.GUESTS.length)}deg)`;
      g.style.left = '-10%'; g.style.top = seat.y + '%';
      g.style.zIndex = seat.row ? 6 : 4;
      g.appendChild(Art.img('guests/' + type, 'guest-art'));
      const held = tray.length ? pick(tray) : { type: 'popcorn', topping: 'plain' };
      const hs = Snacks.render(held, 'held');
      g.appendChild(hs);
      const guest = { g, seat, type };
      guests.push(guest);
      g.addEventListener('click', () => react(guest, true));
      Sound.sfx.tap();
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.left = seat.x + '%'; }));
      later(() => { g.classList.remove('walking'); g.classList.add('seated'); Sound.sfx.plop(); }, 1700);
      arrived++;
      if (arrived === 1) Sound.say(phase === 'arriving' ? 'Here come your friends!' : '');
      if (phase === 'arriving' && arrived < early) later(arrive, 900);
      if (phase === 'arriving' && arrived === early) later(() => { startBtn.disabled = false; startBtn.classList.add('pulse'); Sound.say('Everyone is in their seats. Press start!'); }, 1500);
      if (phase !== 'arriving' && arrived < nGuests) later(arrive, 1600 + Math.random() * 1500);
    }

    function react(guest, tapped) {
      if (!guest.g.classList.contains('seated')) return;
      const [emoji, text, snd] = phase === 'playing' ? pick(REACT[mood] || REACT.happy) : pick([['😋', 'Yum!', 'munch'], ['👋', 'Hi!', 'tap'], ['🍿', 'Crunch!', 'crunch']]);
      const b = el('div', 'bubble', bubbles);
      b.innerHTML = `<span class="e">${emoji}</span><span class="t">${text}</span>`;
      b.style.left = guest.seat.x + '%'; b.style.top = guest.seat.y - 16 + '%';
      later(() => b.remove(), 1600);
      guest.g.classList.remove('hop', 'shiver'); void guest.g.offsetWidth;
      guest.g.classList.add(mood === 'spooky' && phase === 'playing' ? 'shiver' : 'hop');
      if (tapped || Math.random() < 0.6) (Sound.sfx[snd] || Sound.sfx.tap)();
    }
    function munchLoop() {
      if (phase === 'done') return;
      const seated = guests.filter(g => g.g.classList.contains('seated'));
      if (seated.length) {
        const g = pick(seated);
        if (phase === 'playing' && Math.random() < 0.7) react(g);
        else { g.g.classList.remove('munch'); void g.g.offsetWidth; g.g.classList.add('munch'); }
      }
      later(munchLoop, phase === 'playing' ? 1100 + Math.random() * 900 : 1400);
    }

    function startMovie() {
      if (phase !== 'arriving') return;
      phase = 'starting';
      startBtn.remove();
      Sound.sfx.drumroll();
      Sound.say('Lights down! Here we go!');
      room.classList.add('lights-down');
      later(() => {
        screenFrame.classList.add('open');
        Sound.sfx.whoosh();
        phase = 'playing';
        later(arrive, 2500);
        player = Stage.play(stage, movie, {
          onScene(i, s) { mood = s.music || 'happy'; },
          onTitle() { mood = 'happy'; },
          onEndCard() { mood = 'happy'; },
          onTick(p) { pfill.style.width = p * 100 + '%'; },
          onEnd: finish
        });
      }, 1500);
    }

    function finish() {
      phase = 'done';
      player = null;
      while (arrived < nGuests) { arrive(); }
      screenFrame.classList.remove('open');
      room.classList.remove('lights-down');
      Sound.sfx.applause(3.5);
      later(() => Sound.sfx.cheer(), 400);
      audience.classList.add('clapping');
      UI.confetti(90);
      Sound.say('Hooray! Everyone loved your movie!');
      const unlock = movie.id === 'demo' && Store.data.shows > 2 ? null : Store.finishShow(nGuests);
      if (!freebie) Store.clearTray();
      later(() => results(unlock), 2600);
    }

    function results(unlock) {
      const sheet = el('div', 'results', screen);
      const card = el('div', 'results-card', sheet);
      el('div', 'results-title', card).textContent = '👏 Bravo! 👏';
      const tix = el('div', 'results-tix', card);
      tix.appendChild(Art.img('ui/ticket'));
      el('span', '', tix).textContent = '+' + nGuests;
      let speech = nGuests + ' friends came to your movie!';
      if (unlock) {
        const u = el('div', 'unlock', card);
        el('div', 'unlock-label', u).textContent = 'New!';
        u.appendChild(Art.img((unlock.kind === 'star' ? 'stars/' : 'worlds/') + unlock.id, 'unlock-art ' + unlock.kind));
        const def = (unlock.kind === 'star' ? Catalog.STARS : Catalog.WORLDS).find(x => x.id === unlock.id);
        el('div', 'unlock-name', u).textContent = def ? def.name : '';
        speech += ' You opened a new ' + (unlock.kind === 'star' ? 'movie star' : 'place') + ', ' + (def ? def.name : '') + '!';
        later(() => Sound.sfx.fanfare(), 300);
      }
      if (!freebie) { el('div', 'results-note', card).textContent = '🍿 Snacks all gone. Yum!'; speech += ' Make more snacks for next time!'; }
      if (Store.guestCount() > nGuests) speech += ' More friends will come next time!';
      const row = el('div', 'sheet-row', card);
      UI.btn('🔁<span>Again</span>', 'pill', () => UI.go('theater', { movieId: movie.id }), row);
      UI.btn('🍿<span>Snacks</span>', 'pill', () => UI.go('snacks'), row);
      UI.btn('🎬<span>New movie</span>', 'pill go', () => UI.go('maker'), row);
      Sound.say(speech);
      Sound.music('happy');
    }

    Sound.music('dreamy');
    later(arrive, 900);
    later(munchLoop, 2500);
    later(() => Sound.say(freebie ? 'Here is some free popcorn! Tap your snacks to eat them!' : 'Tap your snacks to eat them!'), 5200);
    return () => { timers.forEach(clearTimeout); if (player) player.stop(); Sound.stopMusic(); };
  }

  window.Theater = { DEMO };
})();
