/* Movie Night Maker: draws a movie scene and plays a whole movie.
   Positions are stored as percents of the stage, so the same scene draws
   the same way in the studio, on a poster and on the big theater screen. */
(function () {
  'use strict';
  const SCENE_LEN = 6;     // seconds per scene
  const TITLE_LEN = 3.2;
  const END_LEN = 3;

  const MOVES = [
    { id: 'none',   icon: '🧍', say: 'Stand still' },
    { id: 'bounce', icon: '⬆️', say: 'Bounce!' },
    { id: 'dance',  icon: '💃', say: 'Dance!' },
    { id: 'spin',   icon: '🌀', say: 'Spin!' },
    { id: 'zoom',   icon: '💨', say: 'Zoom across!' },
    { id: 'flip',   icon: '🤸', say: 'Flip!' },
    { id: 'float',  icon: '🎈', say: 'Float!' },
    { id: 'wiggle', icon: '〰️', say: 'Wiggle!' }
  ];
  const EFFECTS = [
    { id: 'none', icon: '🚫', say: 'No magic' },
    { id: 'sparkles', icon: '✨', say: 'Sparkles!' },
    { id: 'snow', icon: '❄️', say: 'Snow!' },
    { id: 'rain', icon: '🌧️', say: 'Rain!' },
    { id: 'confetti', icon: '🎉', say: 'Confetti!' },
    { id: 'bubbles', icon: '🫧', say: 'Bubbles!' },
    { id: 'hearts', icon: '💖', say: 'Hearts!' },
    { id: 'fireworks', icon: '🎆', say: 'Fireworks!' }
  ];
  const MUSIC = [
    { id: 'happy', icon: '😊', say: 'Happy music', color: '#ffd23f' },
    { id: 'adventure', icon: '🗺️', say: 'Adventure music', color: '#4dabf7' },
    { id: 'silly', icon: '🤪', say: 'Silly music', color: '#ff7eb6' },
    { id: 'spooky', icon: '👻', say: 'Spooky music', color: '#9b4dd6' },
    { id: 'dreamy', icon: '🌙', say: 'Dreamy music', color: '#a8e6ff' },
    { id: 'action', icon: '⚡', say: 'Action music', color: '#ff5a36' }
  ];

  function el(tag, cls, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  function effectLayer(effect) {
    const fx = el('div', 'fx fx-' + effect);
    if (!effect || effect === 'none') return fx;
    const n = { sparkles: 26, snow: 45, rain: 60, confetti: 50, bubbles: 22, hearts: 18, fireworks: 6 }[effect] || 30;
    for (let i = 0; i < n; i++) {
      const p = el('span', 'p', fx);
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.top = effect === 'sparkles' || effect === 'fireworks' ? (5 + Math.random() * 60).toFixed(1) + '%' : '';
      p.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
      p.style.animationDuration = (effect === 'rain' ? 0.6 + Math.random() * 0.4 : effect === 'fireworks' ? 1.6 + Math.random() : 2.5 + Math.random() * 3).toFixed(2) + 's';
      if (effect === 'confetti' || effect === 'fireworks') p.style.setProperty('--c', ['#ff5fa2', '#4dabf7', '#ffd23f', '#5ed34a', '#9b4dd6', '#ff9f1c'][i % 6]);
      if (effect === 'hearts') p.textContent = '♥';
      if (effect === 'sparkles') p.textContent = '✦';
    }
    return fx;
  }

  // Builds the scene's elements inside a .stage. Returns a handle to animate it.
  function build(stage, scene, opts) {
    opts = opts || {};
    stage.innerHTML = '';
    stage.classList.add('stage');
    stage.classList.toggle('static', !!opts.static);
    const bg = Art.img('worlds/' + (scene.world || 'space'), 'stage-bg');
    stage.appendChild(bg);
    stage.appendChild(effectLayer(opts.static ? 'none' : scene.effect));
    const propsLayer = el('div', 'props-layer', stage);
    const actorsLayer = el('div', 'actors-layer', stage);
    const propEls = (scene.props || []).map((p, i) => {
      const w = el('div', 'prop', propsLayer);
      w.dataset.index = i;
      w.style.left = p.x + '%'; w.style.top = p.y + '%';
      w.style.setProperty('--s', p.s || 1);
      w.appendChild(Art.img('props/' + p.id));
      return w;
    });
    const actorEls = (scene.actors || []).map((a, i) => {
      const w = el('div', 'actor', actorsLayer);
      w.dataset.index = i;
      w.style.left = a.x + '%'; w.style.top = a.y + '%';
      const mv = el('div', 'actor-move move-' + (a.move || 'none'), w);
      const fl = el('div', 'actor-flip' + (a.flip ? ' flipped' : ''), mv);
      fl.appendChild(Art.img('stars/' + a.star));
      if (a.path && a.path.length && opts.badges) el('span', 'rec-badge', w).textContent = '●';
      return w;
    });
    // Stand actors in front of each other by how low they are on screen.
    function zsort() {
      actorEls.forEach(w => (w.style.zIndex = Math.round(parseFloat(w.style.top) * 10)));
      propEls.forEach(w => (w.style.zIndex = Math.round(parseFloat(w.style.top) * 10)));
    }
    zsort();

    function sample(path, t) {
      if (!path || !path.length) return null;
      if (t <= path[0][0]) return path[0];
      for (let i = 1; i < path.length; i++) {
        if (path[i][0] >= t) {
          const a = path[i - 1], b = path[i];
          const k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
          return [t, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        }
      }
      return path[path.length - 1];
    }
    // t = seconds into the scene. Moves recorded with "Act it out".
    function update(t) {
      (scene.actors || []).forEach((a, i) => {
        const w = actorEls[i];
        const s = sample(a.path, t);
        if (s) { w.style.left = s[1] + '%'; w.style.top = s[2] + '%'; }
        const jumping = (a.jumps || []).some(j => t >= j && t < j + 0.5);
        w.classList.toggle('jump', jumping);
      });
      zsort();
    }
    return { stage, actorEls, propEls, update, zsort };
  }

  function titleCard(stage, movie) {
    stage.innerHTML = '';
    stage.classList.add('stage');
    const c = el('div', 'title-card', stage);
    c.style.setProperty('--pc', movie.color || '#7a2f8f');
    el('div', 'title-rays', c);
    const cast = el('div', 'title-cast', c);
    const stars = Array.from(new Set((movie.scenes || []).flatMap(s => (s.actors || []).map(a => a.star))));
    stars.slice(0, 4).forEach(id => cast.appendChild(Art.img('stars/' + id)));
    el('div', 'title-text', c).textContent = movie.title || 'My Movie';
    return c;
  }
  function endCard(stage) {
    stage.innerHTML = '';
    const c = el('div', 'title-card end-card', stage);
    el('div', 'title-rays', c);
    el('div', 'title-text', c).textContent = 'The End';
    stage.appendChild(effectLayer('confetti'));
    return c;
  }

  // Plays a whole movie on a stage: title, each scene, then The End.
  function play(stage, movie, cb) {
    cb = cb || {};
    const scenes = movie.scenes || [];
    const total = TITLE_LEN + scenes.length * SCENE_LEN + END_LEN;
    let start = performance.now(), raf = 0, phase = -2, handle = null, stopped = false;
    function frame(now) {
      if (stopped) return;
      const t = (now - start) / 1000;
      let p, local;
      if (t < TITLE_LEN) { p = -1; local = t; }
      else if (t < TITLE_LEN + scenes.length * SCENE_LEN) { p = Math.floor((t - TITLE_LEN) / SCENE_LEN); local = (t - TITLE_LEN) - p * SCENE_LEN; }
      else if (t < total) { p = scenes.length; local = 0; }
      else { stopped = true; Sound.stopMusic(); cb.onEnd && cb.onEnd(); return; }
      if (p !== phase) {
        phase = p;
        if (p === -1) { titleCard(stage, movie); Sound.stopMusic(); Sound.sfx.fanfare(); cb.onTitle && cb.onTitle(); }
        else if (p === scenes.length) { endCard(stage); Sound.stopMusic(); cb.onEndCard && cb.onEndCard(); }
        else { handle = build(stage, scenes[p]); Sound.music(scenes[p].music || 'happy'); cb.onScene && cb.onScene(p, scenes[p]); }
      }
      if (p >= 0 && p < scenes.length && handle) handle.update(local);
      cb.onTick && cb.onTick(t / total);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { stopped = true; cancelAnimationFrame(raf); Sound.stopMusic(); }, total };
  }

  window.Stage = { build, play, titleCard, endCard, effectLayer, MOVES, EFFECTS, MUSIC, SCENE_LEN, el };
})();
