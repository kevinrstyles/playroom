/* Movie Night Maker: screens, shared buttons and the home screen. */
(function () {
  'use strict';
  const root = document.getElementById('app');
  const fxLayer = document.getElementById('fx-layer');
  window.Screens = window.Screens || {};
  let cleanup = null;

  const UI = {
    el: Stage.el,
    go(name, args) {
      if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
      cleanup = null;
      Sound.stopMusic();
      if (window.speechSynthesis) speechSynthesis.cancel();
      root.innerHTML = '';
      const screen = UI.el('div', 'screen screen-' + name, root);
      const fn = Screens[name];
      cleanup = fn ? fn(screen, args || {}) : null;
      UI.current = name;
    },
    topbar(screen, opts) {
      opts = opts || {};
      const bar = UI.el('div', 'topbar', screen);
      const home = UI.btn('🏠', 'round home-btn', () => { Sound.sfx.back(); (opts.onBack || (() => UI.go('home')))(); }, bar);
      home.setAttribute('aria-label', 'Home');
      const mid = UI.el('div', 'topbar-mid', bar);
      if (opts.title) UI.el('div', 'topbar-title', mid).textContent = opts.title;
      const right = UI.el('div', 'topbar-right', bar);
      UI.ticketBadge(right);
      UI.soundToggle(right);
      return { bar, mid, right };
    },
    btn(label, cls, onClick, parent) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (cls || '');
      if (label instanceof Node) b.appendChild(label); else b.innerHTML = label;
      b.addEventListener('click', e => { e.stopPropagation(); onClick && onClick(e); });
      if (parent) parent.appendChild(b);
      return b;
    },
    // A big picture button with a word under it.
    bigBtn(artKey, label, cls, onClick, parent) {
      const b = UI.btn('', 'big-btn ' + (cls || ''), onClick, parent);
      b.appendChild(Art.img(artKey, 'big-btn-art'));
      UI.el('span', 'big-btn-label', b).textContent = label;
      return b;
    },
    ticketBadge(parent) {
      const t = UI.el('div', 'ticket-badge', parent);
      t.appendChild(Art.img('ui/ticket'));
      UI.el('span', '', t).textContent = Store.data.tickets;
      return t;
    },
    soundToggle(parent) {
      const b = UI.btn(Sound.muted ? '🔇' : '🔊', 'round small', () => {
        Sound.setMuted(!Sound.muted);
        b.innerHTML = Sound.muted ? '🔇' : '🔊';
        if (!Sound.muted) Sound.sfx.select();
      }, parent);
      b.setAttribute('aria-label', 'Sound on or off');
      return b;
    },
    toast(text, ms) {
      const t = UI.el('div', 'toast', fxLayer);
      t.textContent = text;
      setTimeout(() => t.classList.add('out'), ms || 1800);
      setTimeout(() => t.remove(), (ms || 1800) + 500);
    },
    confetti(n) {
      const wrap = UI.el('div', 'confetti-burst', fxLayer);
      for (let i = 0; i < (n || 70); i++) {
        const p = UI.el('span', '', wrap);
        p.style.left = Math.random() * 100 + '%';
        p.style.background = ['#ff5fa2', '#4dabf7', '#ffd23f', '#5ed34a', '#9b4dd6', '#ff9f1c'][i % 6];
        p.style.animationDelay = Math.random() * 0.6 + 's';
        p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
        p.style.transform = `rotate(${Math.random() * 360}deg)`;
      }
      setTimeout(() => wrap.remove(), 3600);
    },
    // A grown-up check before something can't be undone.
    confirm(text, yesLabel, onYes) {
      const sheet = UI.el('div', 'sheet-backdrop', fxLayer);
      const box = UI.el('div', 'sheet', sheet);
      UI.el('div', 'sheet-text', box).textContent = text;
      const row = UI.el('div', 'sheet-row', box);
      UI.btn('Keep it', 'pill', () => { Sound.sfx.back(); sheet.remove(); }, row);
      UI.btn(yesLabel, 'pill danger', () => { sheet.remove(); onYes(); }, row);
      sheet.addEventListener('click', e => { if (e.target === sheet) sheet.remove(); });
    },
    sheet(build) {
      const sheet = UI.el('div', 'sheet-backdrop', fxLayer);
      const box = UI.el('div', 'sheet', sheet);
      const close = () => sheet.remove();
      build(box, close);
      sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
      return close;
    },
    // Drag inside a container. Reports positions in percent of the container.
    drag(target, container, h) {
      target.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        const rect = container.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY;
        let moved = false;
        target.setPointerCapture && target.setPointerCapture(e.pointerId);
        h.onStart && h.onStart(e);
        const move = ev => {
          if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          moved = true;
          const x = ((ev.clientX - rect.left) / rect.width) * 100;
          const y = ((ev.clientY - rect.top) / rect.height) * 100;
          h.onMove && h.onMove(x, y, ev);
        };
        const up = ev => {
          target.removeEventListener('pointermove', move);
          target.removeEventListener('pointerup', up);
          target.removeEventListener('pointercancel', up);
          if (moved) h.onEnd && h.onEnd(ev); else h.onTap && h.onTap(ev);
        };
        target.addEventListener('pointermove', move);
        target.addEventListener('pointerup', up);
        target.addEventListener('pointercancel', up);
      });
    },
    poster(movie, onClick, parent) {
      const b = UI.btn('', 'poster', onClick, parent);
      b.style.setProperty('--pc', movie.color || '#7a2f8f');
      const st = UI.el('div', 'poster-stage', b);
      if (movie.scenes && movie.scenes[0]) Stage.build(st, movie.scenes[0], { static: true });
      UI.el('div', 'poster-title', b).textContent = movie.title || 'My Movie';
      return b;
    },
    flyTo(fromEl, toEl, node) {
      const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
      const f = UI.el('div', 'flyer', fxLayer);
      f.appendChild(node);
      f.style.left = a.left + a.width / 2 + 'px'; f.style.top = a.top + a.height / 2 + 'px';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.45)`;
        f.style.opacity = '.3';
      }));
      setTimeout(() => f.remove(), 750);
    }
  };
  window.UI = UI;

  /* ---------------- Home ---------------- */
  Screens.home = function (screen) {
    screen.appendChild(Art.img('ui/home-bg', 'screen-bg'));
    const top = UI.el('div', 'home-top', screen);
    if (window.MNM_HUB) {
      const hub = UI.btn('🏠', 'round small hub-btn', () => { Sound.sfx.back(); location.href = window.MNM_HUB; }, top);
      hub.setAttribute('aria-label', 'Back to the game menu');
    }
    UI.ticketBadge(top);
    UI.soundToggle(top);
    const voice = UI.btn(Sound.voice ? '🗣️' : '🤐', 'round small', () => {
      Sound.setVoice(!Sound.voice); voice.innerHTML = Sound.voice ? '🗣️' : '🤐';
      if (Sound.voice) Sound.say('I will talk!');
    }, top);
    voice.setAttribute('aria-label', 'Talking on or off');

    const marquee = UI.el('div', 'marquee', screen);
    for (let i = 0; i < 18; i++) UI.el('span', 'bulb', marquee).style.setProperty('--i', i);
    if (Art.src('ui/logo').indexOf('art/') === 0) marquee.appendChild(Art.img('ui/logo', 'marquee-logo'));
    UI.el('div', 'marquee-text', marquee).textContent = 'Movie Night Maker';

    const row = UI.el('div', 'home-buttons', screen);
    UI.bigBtn('ui/btn-make', 'Make a Movie', 'b-make', () => { Sound.sfx.select(); UI.go('maker'); }, row);
    UI.bigBtn('ui/btn-snacks', 'Snack Stand', 'b-snacks', () => { Sound.sfx.select(); UI.go('snacks'); }, row);
    UI.bigBtn('ui/btn-watch', 'Watch It!', 'b-watch', () => { Sound.sfx.select(); UI.go('theater'); }, row);

    const shelf = UI.el('div', 'shelf', screen);
    const movies = Store.movies();
    const shelfHead = UI.el('div', 'shelf-head', shelf);
    shelfHead.appendChild(Art.img('ui/btn-movies'));
    UI.el('span', '', shelfHead).textContent = movies.length ? 'My Movies' : 'Your movies will show up here';
    const list = UI.el('div', 'shelf-list', shelf);
    movies.forEach(m => UI.poster(m, () => { Sound.sfx.tap(); movieSheet(m); }, list));

    const tray = Store.tray();
    if (tray.length) {
      const t = UI.btn('', 'home-tray', () => UI.go('snacks'), screen);
      tray.slice(0, 8).forEach(s => t.appendChild(Snacks.render(s, 'mini')));
    }

    setTimeout(() => Sound.say(movies.length ? 'Make a movie, make snacks, then watch it with your friends!' : "Let's make a movie!"), 400);
    Sound.music('happy');
    return () => Sound.stopMusic();
  };

  function movieSheet(m) {
    UI.sheet((box, close) => {
      box.classList.add('movie-sheet');
      UI.poster(m, null, box).disabled = true;
      const row = UI.el('div', 'sheet-row', box);
      UI.btn('▶<span>Watch</span>', 'pill go', () => { close(); UI.go('theater', { movieId: m.id }); }, row);
      UI.btn('✏️<span>Change</span>', 'pill', () => { close(); UI.go('maker', { movieId: m.id }); }, row);
      UI.btn('🗑️', 'pill danger small', () => {
        close();
        UI.confirm('Throw away "' + m.title + '"?', 'Throw away', () => { Store.deleteMovie(m.id); Sound.sfx.whoosh(); UI.go('home'); });
      }, row);
      Sound.say(m.title);
    });
  }

  /* ---------------- Start up ---------------- */
  function start() {
    const splash = document.getElementById('splash');
    const go = UI.btn('▶', 'start-btn', () => {
      Sound.sfx.fanfare();
      Sound.say("Welcome to Movie Night!");
      UI.go('home');
    }, splash);
    go.setAttribute('aria-label', 'Start');
    splash.classList.add('ready');
  }

  const timeout = new Promise(res => setTimeout(res, 6000));
  Promise.race([Art.preload(), timeout]).then(start, start);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register(window.MNM_HUB ? '../sw.js' : 'sw.js').catch(() => {}));
  }
  // Stop iPad pinch-zoom while playing. Double-tap zoom is off in the CSS
  // (touch-action: manipulation), so fast taps on buttons still count.
  document.addEventListener('gesturestart', e => e.preventDefault());
})();
