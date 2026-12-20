/* Movie Night Maker: saved movies, the snack tray, tickets and unlocks.
   Everything lives in this iPad's browser storage. Nothing leaves the device. */
(function () {
  'use strict';
  const KEY = 'mnm.save.v1';
  const localStorage = window.LS;
  const MAX_MOVIES = 30;
  const MAX_TRAY = 8;

  // One new thing opens after each show, in this order.
  const UNLOCK_ORDER = [
    { kind: 'star', id: 'boo' }, { kind: 'world', id: 'dino' }, { kind: 'star', id: 'inky' },
    { kind: 'world', id: 'city' }, { kind: 'star', id: 'fuzz' }, { kind: 'world', id: 'sky' },
    { kind: 'star', id: 'pip' }
  ];

  function blank() { return { movies: [], tray: [], tickets: 0, shows: 0, unlocked: [] }; }
  let data;
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { data = blank(); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full: keep playing */ }
  }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  window.Store = {
    get data() { return data; },
    save,
    uid,
    MAX_TRAY,
    // movies
    movies() { return data.movies.slice().sort((a, b) => b.created - a.created); },
    getMovie(id) { return data.movies.find(m => m.id === id); },
    saveMovie(m) {
      if (!m.id) m.id = uid();
      if (!m.created) m.created = Date.now();
      const i = data.movies.findIndex(x => x.id === m.id);
      if (i >= 0) data.movies[i] = m; else data.movies.push(m);
      while (data.movies.length > MAX_MOVIES) data.movies.sort((a, b) => a.created - b.created).shift();
      save();
      return m;
    },
    deleteMovie(id) { data.movies = data.movies.filter(m => m.id !== id); save(); },
    // snack tray
    tray() { return data.tray; },
    addSnack(item) { if (data.tray.length >= MAX_TRAY) return false; item.id = uid(); data.tray.push(item); save(); return true; },
    removeSnack(id) { data.tray = data.tray.filter(s => s.id !== id); save(); },
    clearTray() { data.tray = []; save(); },
    trayFull() { return data.tray.length >= MAX_TRAY; },
    // progress
    isUnlocked(kind, item) { return !item.locked || data.unlocked.includes(kind + ':' + item.id); },
    guestCount() { return Math.min(4 + data.shows * 2, 16); },
    finishShow(guests) {
      data.shows += 1;
      data.tickets += guests;
      const next = UNLOCK_ORDER.find(u => !data.unlocked.includes(u.kind + ':' + u.id));
      if (next) data.unlocked.push(next.kind + ':' + next.id);
      save();
      return next || null;
    },
    resetAll() { data = blank(); save(); }
  };
})();
