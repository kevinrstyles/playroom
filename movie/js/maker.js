/* Movie Night Maker: the movie studio.
   1 pick a place, 2 pick the stars, 3 make the scenes, 4 name it and save. */
(function () {
  'use strict';
  window.Screens = window.Screens || {};
  const MAX_SCENES = 5, MAX_ACTORS = 4, MAX_PROPS = 6;
  const PROP_NAMES = { rocket: 'Rocket', treasure: 'Treasure', crown: 'Crown', balloons: 'Balloons', rainbow: 'Rainbow', flower: 'Flower', tree: 'Tree', ball: 'Ball', cake: 'Cake', moon: 'Moon', car: 'Car', ufo: 'Flying Saucer' };
  const COLORS = ['#7a2f8f', '#e63946', '#1f6fd1', '#2f9e44', '#ff7a1a', '#d6338c'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clone = o => JSON.parse(JSON.stringify(o));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const starName = id => (Catalog.STARS.find(s => s.id === id) || {}).name || id;
  const worldOf = id => Catalog.WORLDS.find(w => w.id === id) || Catalog.WORLDS[0];

  function newScene(world, actors) {
    return { world, actors: actors || [], props: [], music: worldOf(world).mood || 'happy', effect: 'none' };
  }
  function spread(ids) {
    const xs = { 1: [50], 2: [34, 66], 3: [24, 50, 76], 4: [18, 40, 62, 84] }[ids.length] || [50];
    return ids.map((id, i) => ({ star: id, x: xs[i], y: 88, move: 'none', flip: xs[i] > 55 }));
  }
  function makeTitle(movie) {
    const stars = Array.from(new Set(movie.scenes.flatMap(s => s.actors.map(a => a.star))));
    const A = starName(stars[0] || 'robo'), B = stars[1] ? starName(stars[1]) : null;
    const W = worldOf(movie.scenes[0].world).name;
    const props = movie.scenes.flatMap(s => s.props.map(p => p.id));
    const opts = [`${A} in ${W}`, `The Great ${W} Adventure`, `${A} Saves the Day`, `${A}'s Big Surprise`, `Mystery in ${W}`, `Party in ${W}`];
    if (B) opts.push(`${A} and ${B}`, `${A} and ${B} Go to ${W}`);
    if (props.length) opts.push(`${A} and the Magic ${PROP_NAMES[pick(props)]}`);
    let t;
    do { t = pick(opts); } while (opts.length > 1 && t === movie.title);
    return t;
  }

  Screens.maker = function (screen, args) {
    let movie;
    const editing = args.movieId && Store.getMovie(args.movieId);
    if (editing) movie = clone(editing);
    else movie = { title: '', color: pick(COLORS), cast: [], scenes: [] };
    let step = editing ? 3 : 1;
    let sceneIdx = 0;
    let sel = null;        // { kind: 'actor'|'prop', i }
    let tab = 'stars';
    let playing = null;    // a running preview or recording
    let timers = [];

    screen.appendChild(Art.img('ui/studio-bg', 'screen-bg'));
    const tb = UI.topbar(screen, { onBack: () => leave() });
    const steps = UI.el('div', 'steps', tb.mid);
    const body = UI.el('div', 'maker-body', screen);

    function leave() {
      const dirty = movie.scenes.length && (!editing || JSON.stringify(movie) !== JSON.stringify(editing));
      if (dirty && step >= 3) UI.confirm('Leave without saving your movie?', 'Leave', () => UI.go('home'));
      else UI.go('home');
    }
    function drawSteps() {
      steps.innerHTML = '';
      [['🌍', 1], ['⭐', 2], ['🎬', 3], ['🏷️', 4]].forEach(([icon, n]) => {
        const d = UI.btn(icon, 'step-dot' + (n === step ? ' on' : '') + (n < step ? ' done' : ''), () => {
          if (n < step || (n === 3 && movie.scenes.length) || (n === 4 && movie.scenes.length)) { Sound.sfx.tap(); goStep(n); }
        }, steps);
        d.setAttribute('aria-label', 'Step ' + n);
      });
    }
    function goStep(n) {
      stopPlaying();
      step = n; sel = null;
      drawSteps();
      body.innerHTML = '';
      body.className = 'maker-body step-' + n;
      ({ 1: stepWorld, 2: stepCast, 3: stepScenes, 4: stepTitle })[n]();
    }

    /* ---- Step 1: where does the movie happen? ---- */
    function stepWorld() {
      Sound.say('Where does your movie happen?');
      Sound.music('dreamy');
      const grid = UI.el('div', 'pick-grid worlds', body);
      Catalog.WORLDS.forEach(w => {
        const open = Store.isUnlocked('world', w);
        const b = UI.btn('', 'pick-card world-card' + (open ? '' : ' locked'), () => {
          if (!open) { Sound.sfx.back(); Sound.say('Watch a movie with friends to open this one!'); return; }
          Sound.sfx.select(); Sound.say(w.say);
          b.classList.add('chosen');
          movie.world = w.id;
          setTimeout(() => goStep(2), 450);
        }, grid);
        b.appendChild(Art.img('worlds/' + w.id));
        UI.el('span', 'card-label', b).textContent = open ? w.name : '🔒';
      });
    }

    /* ---- Step 2: who is in it? ---- */
    function stepCast() {
      Sound.say('Pick up to three movie stars!');
      Sound.music('happy');
      const grid = UI.el('div', 'pick-grid stars', body);
      const chosen = new Set(movie.cast);
      Catalog.STARS.forEach(s => {
        const open = Store.isUnlocked('star', s);
        const b = UI.btn('', 'pick-card star-card' + (open ? '' : ' locked') + (chosen.has(s.id) ? ' chosen' : ''), () => {
          if (!open) { Sound.sfx.back(); Sound.say('Watch a movie with friends to open this one!'); return; }
          if (chosen.has(s.id)) { chosen.delete(s.id); Sound.sfx.back(); }
          else if (chosen.size < 3) { chosen.add(s.id); Sound.sfx.boing(); Sound.say(s.name + '!'); }
          else { Sound.say('Three stars is the most!'); return; }
          b.classList.toggle('chosen', chosen.has(s.id));
          go.disabled = !chosen.size;
        }, grid);
        b.appendChild(Art.img('stars/' + s.id));
        UI.el('span', 'card-label', b).textContent = open ? s.name : '🔒';
      });
      const go = UI.btn('Next ▶', 'pill go next-btn', () => {
        movie.cast = Catalog.STARS.filter(s => chosen.has(s.id)).map(s => s.id);
        if (!movie.scenes.length) movie.scenes.push(newScene(movie.world || 'space', spread(movie.cast)));
        Sound.sfx.select();
        goStep(3);
      }, body);
      go.disabled = !chosen.size;
    }

    /* ---- Step 3: make the scenes ---- */
    let stageEl, handle, strip, trayTabs, trayItems, selTools;
    function scene() { return movie.scenes[sceneIdx]; }

    function stepScenes() {
      if (!movie.scenes.length) movie.scenes.push(newScene(movie.world || 'space', spread(movie.cast)));
      sceneIdx = clamp(sceneIdx, 0, movie.scenes.length - 1);
      strip = UI.el('div', 'scene-strip', body);
      const mid = UI.el('div', 'stage-wrap', body);
      stageEl = UI.el('div', 'stage editing', mid);
      selTools = UI.el('div', 'sel-tools', mid);
      const side = UI.el('div', 'stage-side', body);
      UI.btn('▶<span>Play</span>', 'side-btn play', () => playScene(), side);
      UI.btn('<i class="rec-dot"></i><span>Act it out</span>', 'side-btn rec', () => record(), side);
      UI.btn('✔<span>Done</span>', 'side-btn done', () => { Sound.sfx.select(); goStep(4); }, side);
      const tray = UI.el('div', 'tray', body);
      trayTabs = UI.el('div', 'tray-tabs', tray);
      trayItems = UI.el('div', 'tray-items', tray);
      [['stars', '⭐', 'Stars'], ['props', '🎁', 'Things'], ['moves', '🕺', 'Moves'], ['music', '🎵', 'Music'], ['magic', '✨', 'Magic'], ['place', '🌍', 'Places']].forEach(([id, icon, say]) => {
        const b = UI.btn(icon, 'tab tab-' + id, () => { Sound.sfx.tap(); Sound.say(say); setTab(id); }, trayTabs);
        b.dataset.tab = id;
        b.setAttribute('aria-label', say);
      });
      stageEl.addEventListener('pointerdown', e => { if (e.target === stageEl || e.target.classList.contains('stage-bg')) { sel = null; showSel(); } });
      drawStrip(); drawStage(); setTab(tab);
      Sound.say(movie.scenes.length === 1 && !editing ? 'Drag your stars around. Then press Act it out to make them move!' : 'Make your scene!');
    }

    function drawStrip() {
      strip.innerHTML = '';
      movie.scenes.forEach((s, i) => {
        const b = UI.btn('', 'scene-thumb' + (i === sceneIdx ? ' on' : ''), () => {
          if (i === sceneIdx) return;
          stopPlaying(); Sound.sfx.tap(); sceneIdx = i; sel = null; drawStrip(); drawStage(); setTab(tab);
          Sound.say('Scene ' + (i + 1));
        }, strip);
        const st = UI.el('div', 'thumb-stage', b);
        Stage.build(st, s, { static: true });
        UI.el('span', 'thumb-num', b).textContent = i + 1;
        if (i === sceneIdx && movie.scenes.length > 1) {
          const x = UI.btn('✖', 'thumb-x', () => {
            UI.confirm('Throw away scene ' + (i + 1) + '?', 'Throw away', () => {
              movie.scenes.splice(i, 1); sceneIdx = Math.max(0, i - 1); Sound.sfx.whoosh(); drawStrip(); drawStage(); setTab(tab);
            });
          }, b);
          x.setAttribute('aria-label', 'Throw away scene');
        }
      });
      if (movie.scenes.length < MAX_SCENES) {
        const add = UI.btn('＋', 'scene-thumb add', () => {
          stopPlaying();
          const cur = scene();
          const next = newScene(cur.world, cur.actors.map(a => ({ star: a.star, x: a.x, y: a.y, move: 'none', flip: a.flip })));
          next.music = cur.music;
          movie.scenes.push(next);
          sceneIdx = movie.scenes.length - 1; sel = null;
          Sound.sfx.camera(); Sound.say('New scene!');
          drawStrip(); drawStage(); setTab(tab);
        }, strip);
        add.setAttribute('aria-label', 'Add a scene');
      }
    }

    function drawStage() {
      handle = Stage.build(stageEl, scene(), { badges: true });
      stageEl.classList.add('editing');
      handle.actorEls.forEach((w, i) => hookItem(w, 'actor', i));
      handle.propEls.forEach((w, i) => hookItem(w, 'prop', i));
      showSel();
    }
    function refreshThumb() {
      const t = strip.querySelectorAll('.thumb-stage')[sceneIdx];
      if (t) Stage.build(t, scene(), { static: true });
    }

    function hookItem(w, kind, i) {
      UI.drag(w, stageEl, {
        onStart() { if (playing && playing.recording) playing.grab(kind, i); },
        onMove(x, y) {
          if (playing && !playing.recording) return;
          const item = kind === 'actor' ? scene().actors[i] : scene().props[i];
          item.x = clamp(x, 4, 96);
          item.y = clamp(y + (kind === 'actor' ? 14 : 7), kind === 'actor' ? 30 : 16, 99);
          w.style.left = item.x + '%'; w.style.top = item.y + '%';
          handle.zsort();
          if (playing && playing.recording) playing.moved(kind, i, item.x, item.y);
          if (!playing) { sel = { kind, i }; showSel(); }
        },
        onEnd() { if (playing && playing.recording) playing.release(kind, i); else refreshThumb(); },
        onTap() {
          if (playing && playing.recording) { playing.tapped(kind, i); return; }
          if (playing) return;
          sel = { kind, i }; showSel();
          if (kind === 'actor') { Sound.sfx.boing(); w.classList.add('jump'); setTimeout(() => w.classList.remove('jump'), 500); Sound.say(starName(scene().actors[i].star) + '! Pick a move.'); setTab('moves'); }
          else Sound.sfx.tap();
        }
      });
    }

    function showSel() {
      selTools.innerHTML = '';
      if (!handle) return;
      handle.actorEls.concat(handle.propEls).forEach(w => w.classList.remove('selected'));
      if (!sel || playing) return;
      const list = sel.kind === 'actor' ? scene().actors : scene().props;
      const item = list[sel.i];
      if (!item) { sel = null; return; }
      const w = (sel.kind === 'actor' ? handle.actorEls : handle.propEls)[sel.i];
      w.classList.add('selected');
      selTools.style.left = item.x + '%';
      selTools.style.top = clamp(item.y - (sel.kind === 'actor' ? 40 : 22), 0, 80) + '%';
      if (sel.kind === 'actor') {
        UI.btn('↔️', 'tool', () => { item.flip = !item.flip; Sound.sfx.whoosh(); drawStage(); refreshThumb(); }, selTools).setAttribute('aria-label', 'Turn around');
        if (item.path) UI.btn('↺', 'tool', () => { item.path = null; item.jumps = null; Sound.sfx.back(); Sound.say('Acting cleared'); drawStage(); refreshThumb(); }, selTools).setAttribute('aria-label', 'Clear acting');
      } else {
        UI.btn('➕', 'tool', () => { item.s = clamp((item.s || 1) + 0.25, 0.5, 2); Sound.sfx.plop(); drawStage(); refreshThumb(); }, selTools).setAttribute('aria-label', 'Bigger');
        UI.btn('➖', 'tool', () => { item.s = clamp((item.s || 1) - 0.25, 0.5, 2); Sound.sfx.plop(); drawStage(); refreshThumb(); }, selTools).setAttribute('aria-label', 'Smaller');
      }
      UI.btn('🗑️', 'tool danger', () => {
        list.splice(sel.i, 1); sel = null; Sound.sfx.whoosh(); drawStage(); refreshThumb(); setTab(tab);
      }, selTools).setAttribute('aria-label', 'Take off');
    }

    function setTab(id) {
      tab = id;
      trayTabs.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === id));
      trayItems.innerHTML = '';
      trayItems.className = 'tray-items items-' + id;
      const s = scene();
      if (id === 'stars') {
        const order = movie.cast.concat(Catalog.STARS.map(x => x.id).filter(x => !movie.cast.includes(x)));
        order.forEach(sid => {
          const def = Catalog.STARS.find(x => x.id === sid);
          if (!Store.isUnlocked('star', def)) return;
          const inScene = s.actors.some(a => a.star === sid);
          const b = UI.btn('', 'item-card' + (inScene ? ' in' : ''), () => {
            const idx = s.actors.findIndex(a => a.star === sid);
            if (idx >= 0) { sel = { kind: 'actor', i: idx }; showSel(); Sound.sfx.boing(); return; }
            if (s.actors.length >= MAX_ACTORS) { Sound.say('Four stars is the most in one scene!'); return; }
            s.actors.push({ star: sid, x: 20 + Math.random() * 60, y: 86, move: 'none', flip: false });
            sel = { kind: 'actor', i: s.actors.length - 1 };
            Sound.sfx.boing(); Sound.say(def.name + '!');
            drawStage(); refreshThumb(); setTab('stars');
          }, trayItems);
          b.appendChild(Art.img('stars/' + sid));
        });
      } else if (id === 'props') {
        Catalog.PROPS.forEach(pid => {
          const b = UI.btn('', 'item-card', () => {
            if (s.props.length >= MAX_PROPS) { Sound.say('That is a lot of things! Take one off first.'); return; }
            s.props.push({ id: pid, x: 15 + Math.random() * 70, y: 55 + Math.random() * 30, s: 1 });
            sel = { kind: 'prop', i: s.props.length - 1 };
            Sound.sfx.plop(); Sound.say(PROP_NAMES[pid]);
            drawStage(); refreshThumb();
          }, trayItems);
          b.appendChild(Art.img('props/' + pid));
        });
      } else if (id === 'moves') {
        const target = sel && sel.kind === 'actor' ? sel.i : (s.actors.length === 1 ? 0 : -1);
        if (target < 0) { UI.el('div', 'tray-hint', trayItems).textContent = s.actors.length ? '👆 Tap a star first' : '⭐ Add a star first'; return; }
        const a = s.actors[target];
        const who = UI.el('div', 'item-card who', trayItems);
        who.appendChild(Art.img('stars/' + a.star));
        Stage.MOVES.forEach(m => {
          const b = UI.btn('', 'item-card move-card' + (a.move === m.id ? ' on' : ''), () => {
            a.move = m.id; Sound.sfx.select(); Sound.say(m.say);
            drawStage();
            const w = handle.actorEls[target];
            w.classList.add('preview');
            timers.push(setTimeout(() => w.classList.remove('preview'), 2400));
            setTab('moves');
          }, trayItems);
          const ic = UI.el('span', 'move-icon move-' + m.id, b);
          ic.textContent = m.icon;
        });
      } else if (id === 'music') {
        Stage.MUSIC.forEach(m => {
          const b = UI.btn(`<span class="emoji">${m.icon}</span>`, 'item-card music-card' + (s.music === m.id ? ' on' : ''), () => {
            s.music = m.id; Sound.say(m.say); Sound.music(m.id);
            timers.push(setTimeout(() => { if (!playing) Sound.stopMusic(); }, 3500));
            setTab('music');
          }, trayItems);
          b.style.setProperty('--mc', m.color);
        });
      } else if (id === 'magic') {
        Stage.EFFECTS.forEach(fx => {
          UI.btn(`<span class="emoji">${fx.icon}</span>`, 'item-card' + ((s.effect || 'none') === fx.id ? ' on' : ''), () => {
            s.effect = fx.id; Sound.sfx.sparkle(); Sound.say(fx.say);
            drawStage(); setTab('magic');
          }, trayItems);
        });
      } else if (id === 'place') {
        Catalog.WORLDS.filter(w => Store.isUnlocked('world', w)).forEach(w => {
          const b = UI.btn('', 'item-card world-mini' + (s.world === w.id ? ' on' : ''), () => {
            s.world = w.id; Sound.sfx.whoosh(); Sound.say(w.say);
            drawStage(); refreshThumb(); setTab('place');
          }, trayItems);
          b.appendChild(Art.img('worlds/' + w.id));
        });
      }
    }

    function stopPlaying() {
      timers.forEach(clearTimeout); timers = [];
      if (playing) { playing.stop(); playing = null; }
      if (screen.querySelector('.rec-overlay')) screen.querySelector('.rec-overlay').remove();
      body.classList.remove('is-playing', 'is-recording');
      Sound.stopMusic();
    }

    function playScene() {
      if (playing) { stopPlaying(); drawStage(); return; }
      Sound.sfx.select();
      const s = scene();
      sel = null; showSel();
      handle = Stage.build(stageEl, s);
      body.classList.add('is-playing');
      Sound.music(s.music || 'happy');
      const t0 = performance.now();
      let raf = 0;
      const tick = now => {
        const t = (now - t0) / 1000;
        if (t >= Stage.SCENE_LEN) { stopPlaying(); drawStage(); return; }
        handle.update(t);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      playing = { recording: false, stop() { cancelAnimationFrame(raf); } };
    }

    // "Act it out": drag the stars while the music plays and the moves are saved.
    function record() {
      stopPlaying();
      const s = scene();
      if (!s.actors.length) { Sound.say('Add a star first!'); setTab('stars'); return; }
      sel = null; showSel();
      body.classList.add('is-recording');
      const ov = UI.el('div', 'rec-overlay', stageEl.parentNode);
      const big = UI.el('div', 'countdown', ov);
      const bar = UI.el('div', 'rec-bar', ov); const fill = UI.el('i', '', bar);
      Sound.say('Get ready to act! Drag your stars. Tap them to jump!');
      let n = 3;
      const fresh = {};   // index -> { path, jumps } recorded this time
      const held = {};
      let t0 = 0, raf = 0, live = false;
      const now = () => (performance.now() - t0) / 1000;
      playing = {
        recording: true,
        grab(kind, i) {
          if (kind !== 'actor' || !live) return;
          held[i] = true;
          const a = s.actors[i];
          if (!fresh[i]) fresh[i] = { path: [[0, a.x, a.y]], jumps: [] };
          fresh[i].path.push([now(), a.x, a.y]);
        },
        moved(kind, i, x, y) { if (kind === 'actor' && live && fresh[i]) fresh[i].path.push([now(), x, y]); },
        release(kind, i) { if (kind === 'actor') delete held[i]; },
        tapped(kind, i) {
          if (kind !== 'actor' || !live) return;
          const a = s.actors[i];
          if (!fresh[i]) fresh[i] = { path: [[0, a.x, a.y]], jumps: [] };
          fresh[i].jumps.push(now());
          delete held[i];
          Sound.sfx.boing();
        },
        stop() { cancelAnimationFrame(raf); live = false; }
      };
      const count = () => {
        if (!playing || !playing.recording) return;
        if (n > 0) { big.textContent = n; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); Sound.sfx.beep(); n--; timers.push(setTimeout(count, 800)); return; }
        big.textContent = 'Action!'; big.classList.add('pop', 'action'); Sound.sfx.go();
        timers.push(setTimeout(() => big.remove(), 700));
        live = true; t0 = performance.now();
        Sound.music(s.music || 'happy');
        const tick = () => {
          const t = now();
          fill.style.width = Math.min(100, (t / Stage.SCENE_LEN) * 100) + '%';
          // Stars not being dragged keep doing what they did before.
          s.actors.forEach((a, i) => {
            if (held[i] || fresh[i]) return;
            if (a.path) {
              const w = handle.actorEls[i];
              let p = a.path[a.path.length - 1];
              for (let k = 1; k < a.path.length; k++) if (a.path[k][0] >= t) { p = a.path[k]; break; }
              w.style.left = p[1] + '%'; w.style.top = p[2] + '%';
            }
          });
          // A star held still keeps adding its spot so the pause is saved too.
          Object.keys(held).forEach(i => { const a = s.actors[i]; const f = fresh[i]; if (f && t - f.path[f.path.length - 1][0] > 0.1) f.path.push([t, a.x, a.y]); });
          if (t >= Stage.SCENE_LEN) { finish(); return; }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      function finish() {
        live = false;
        Object.keys(fresh).forEach(i => {
          const a = s.actors[i], f = fresh[i];
          f.path.push([Stage.SCENE_LEN, a.x, a.y]);
          a.path = f.path.map(p => [+p[0].toFixed(2), +p[1].toFixed(1), +p[2].toFixed(1)]);
          a.jumps = f.jumps.map(j => +j.toFixed(2));
          a.x = a.path[0][1]; a.y = a.path[0][2];
        });
        playing = null;
        ov.remove();
        body.classList.remove('is-recording');
        Sound.stopMusic();
        Sound.sfx.cheer();
        Sound.say(Object.keys(fresh).length ? 'Cut! Great acting! Watch it back.' : 'Cut! Drag a star while the music plays.');
        drawStage(); refreshThumb();
        if (Object.keys(fresh).length) timers.push(setTimeout(() => playScene(), 1200));
      }
      timers.push(setTimeout(count, 1400));
    }

    /* ---- Step 4: name it and save ---- */
    function stepTitle() {
      Sound.music('happy');
      if (!movie.title) movie.title = makeTitle(movie);
      const wrap = UI.el('div', 'title-wrap', body);
      const posterBox = UI.el('div', 'poster-big', wrap);
      const tools = UI.el('div', 'title-tools', wrap);
      function drawPoster() {
        posterBox.innerHTML = '';
        UI.poster(movie, () => { Sound.say(movie.title); }, posterBox);
      }
      drawPoster();
      Sound.say('Your movie is called ' + movie.title + '!');
      const r1 = UI.el('div', 'tool-row', tools);
      UI.btn('🎲<span>New name</span>', 'pill', () => { movie.title = makeTitle(movie); Sound.sfx.sparkle(); Sound.say(movie.title); drawPoster(); }, r1);
      UI.btn('✏️<span>Type a name</span>', 'pill', () => typeTitle(), r1);
      const r2 = UI.el('div', 'tool-row swatches', tools);
      COLORS.forEach(c => {
        const b = UI.btn('', 'swatch' + (movie.color === c ? ' on' : ''), () => {
          movie.color = c; Sound.sfx.tap(); drawPoster();
          r2.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === b));
        }, r2);
        b.style.background = c;
        b.setAttribute('aria-label', 'Poster color');
      });
      UI.btn('⭐<span>Save my movie</span>', 'pill go save-btn', () => saveIt(), tools);

      function typeTitle() {
        UI.sheet((box, close) => {
          const inp = document.createElement('input');
          inp.type = 'text'; inp.maxLength = 40; inp.value = movie.title; inp.className = 'title-input';
          inp.setAttribute('autocomplete', 'off');
          box.appendChild(inp);
          const row = UI.el('div', 'sheet-row', box);
          UI.btn('OK', 'pill go', () => { const v = inp.value.trim(); if (v) movie.title = v; close(); drawPoster(); Sound.say(movie.title); }, row);
          setTimeout(() => inp.focus(), 50);
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = inp.value.trim(); if (v) movie.title = v; close(); drawPoster(); } });
        });
      }
      function saveIt() {
        movie.cast = Array.from(new Set(movie.scenes.flatMap(s => s.actors.map(a => a.star))));
        const saved = Store.saveMovie(movie);
        movie = clone(saved);
        Sound.stopMusic(); Sound.sfx.fanfare(); UI.confetti();
        Sound.say('Your movie is ready! Make some snacks, then watch it with your friends!');
        tools.innerHTML = '';
        UI.el('div', 'saved-note', tools).textContent = '⭐ Saved! ⭐';
        const r = UI.el('div', 'tool-row', tools);
        UI.bigBtn('ui/btn-snacks', 'Snacks', 'small', () => UI.go('snacks'), r);
        UI.bigBtn('ui/btn-watch', 'Watch it!', 'small', () => UI.go('theater', { movieId: saved.id }), r);
      }
    }

    drawSteps();
    goStep(step);
    return () => stopPlaying();
  };
})();
