/* Shared helpers for Santa's Big Night.
   No network calls, no tracking, no ads. Everything runs on the device.
   The drag, sound and parent-corner engine is the same one Audrey's Playroom uses. */
(function () {
  'use strict';

  /* ---------- Stop iPad zoom, long-press menus and rubber-band scrolling ---------- */
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  var lastTouchEnd = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouchEnd < 300) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });

  /* ---------- Small storage helper (local only) ---------- */
  var Store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('santa.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem('santa.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  /* ---------- Sound: simple synth effects, no audio files, no voices ---------- */
  var Sound = {
    ctx: null,
    on: Store.get('sound', true),
    unlock: function () {
      if (!Sound.on && !(typeof Music !== 'undefined' && Music.on)) return;
      try {
        if (!Sound.ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          Sound.ctx = new AC();
        }
        if (Sound.ctx.state === 'suspended') Sound.ctx.resume();
      } catch (e) { Sound.ctx = null; }
      if (typeof Music !== 'undefined') Music.start();
    },
    tone: function (freq, dur, type, vol, delay, slideTo) {
      if (!Sound.on || !Sound.ctx) return;
      try {
        var c = Sound.ctx, t = c.currentTime + (delay || 0);
        var o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { /* ignore */ }
    },
    noise: function (dur, vol, freq, delay, q, type) {
      if (!Sound.on || !Sound.ctx) return;
      try {
        var c = Sound.ctx, t = c.currentTime + (delay || 0);
        var len = Math.max(1, Math.floor(c.sampleRate * dur));
        var buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        var s = c.createBufferSource(); s.buffer = buf;
        var f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1500; f.Q.value = q || 1;
        var g = c.createGain();
        g.gain.setValueAtTime(vol || 0.15, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(c.destination);
        s.start(t); s.stop(t + dur + 0.05);
      } catch (e) { /* ignore */ }
    }
  };

  /* ---------- Music: an original wintry tune, composed here in code.
     Layers join in as the child finishes steps (setLevel 0 to 3): soft chords,
     a plucked pattern, the melody, then sleigh-bell shakes and a high chime.
     celebrate() plays a short fanfare at the end.
     setMood('quiet') makes a hushed lullaby version for the sneaking scene. ---------- */
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  //                 F             C             Dm            Bb            F             Gm            C             C
  var CHORDS = [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53], [53, 57, 60], [43, 46, 50], [48, 52, 55], [48, 52, 55]];
  var MELODY = [72, null, 69, 70, 72, null, 65, null,
                67, null, 69, 67, 64, null, null, null,
                69, null, 70, 72, 74, null, 72, 70,
                70, 69, 67, null, 65, null, null, null,
                72, null, 69, 70, 72, null, 77, null,
                74, null, 72, 70, 69, null, 70, null,
                72, null, 70, 69, 67, 69, 70, null,
                72, null, 67, null, 65, null, null, null];
  var CHIME  = [null, null, null, null, null, null, 84, null,
                null, null, null, null, null, 79, null, null,
                null, null, null, null, null, null, 86, null,
                null, null, null, 81, null, null, null, null,
                null, null, null, null, null, null, 89, null,
                null, null, null, null, 86, null, null, null,
                null, null, null, null, null, 84, null, null,
                null, null, 84, null, 89, null, null, null];
  var Music = {
    on: Store.get('music', true), wanted: false, playing: false, level: 0, mood: 'merry',
    step: 0, next: 0, timer: null, out: null, busyUntil: 0,
    want: function () { Music.wanted = true; Music.start(); },
    start: function () {
      if (!Music.on || !Music.wanted || Music.playing || !Sound.ctx) return;
      var c = Sound.ctx;
      if (!Music.out) { Music.out = c.createGain(); Music.out.connect(c.destination); }
      Music.out.gain.cancelScheduledValues(c.currentTime);
      Music.out.gain.setValueAtTime(0.0001, c.currentTime);
      Music.out.gain.exponentialRampToValueAtTime(Music.mood === 'quiet' ? 0.55 : 0.9, c.currentTime + 1.2);
      Music.playing = true; Music.step = 0; Music.next = c.currentTime + 0.12;
      Music.timer = setInterval(Music.tick, 30);
    },
    stop: function () {
      Music.playing = false; clearInterval(Music.timer); Music.timer = null;
      if (Music.out && Sound.ctx) {
        var t = Sound.ctx.currentTime;
        Music.out.gain.cancelScheduledValues(t);
        Music.out.gain.setValueAtTime(Music.out.gain.value || 0.5, t);
        Music.out.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      }
    },
    setLevel: function (n) { Music.level = Math.max(0, Math.min(3, n)); },
    setMood: function (m) { Music.mood = m; },
    note: function (freq, t, dur, type, vol) {
      try {
        var c = Sound.ctx, o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(Music.out);
        o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { /* ignore */ }
    },
    tick: function () {
      if (!Music.playing || !Sound.ctx) return;
      var c = Sound.ctx;
      while (Music.next < c.currentTime + 0.15) {
        var bpm = Music.mood === 'quiet' ? 72 : (112 + Music.level * 5);
        var eighth = 60 / bpm / 2;
        if (Music.next >= Music.busyUntil) Music.play(Music.step % 64, Music.next, eighth);
        Music.next += eighth; Music.step++;
      }
    },
    play: function (i, t, e) {
      var bar = Math.floor(i / 8), pos = i % 8, ch = CHORDS[bar], L = Music.level, q = Music.mood === 'quiet';
      if (pos === 0) ch.forEach(function (n) { Music.note(midi(n + 12), t, e * 7.5, 'sine', q ? 0.025 : 0.035); });
      if (pos === 0 || pos === 4) Music.note(midi(ch[0] - 12), t, e * 3, 'triangle', q ? 0.05 : 0.09);
      if (q) {
        if (pos % 2 === 0) Music.note(midi(ch[(pos / 2) % 3] + 24), t, e * 2.5, 'sine', 0.022);
        if (L >= 2 && MELODY[i] !== null && pos % 2 === 0) Music.note(midi(MELODY[i]), t, e * 2.5, 'sine', 0.04);
        return;
      }
      if (L >= 1) Music.note(midi(ch[pos % 3] + 24), t, e * 0.9, 'triangle', 0.028);
      if (L >= 2 && MELODY[i] !== null) Music.note(midi(MELODY[i]), t, e * 1.8, 'sine', 0.075);
      if (L >= 3) {
        if (CHIME[i] !== null) Music.note(midi(CHIME[i]), t, e * 3, 'sine', 0.03);
        if (pos % 2 === 1) Music.bells(t, 0.05);
      }
    },
    bells: function (t, vol) {
      try {
        var c = Sound.ctx, len = Math.floor(c.sampleRate * 0.09);
        var b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
        for (var k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 2);
        var src = c.createBufferSource(); src.buffer = b;
        var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 6800; f.Q.value = 3;
        var g = c.createGain(); g.gain.value = vol;
        src.connect(f); f.connect(g); g.connect(Music.out); src.start(t);
      } catch (e) { /* ignore */ }
    },
    celebrate: function () {
      if (!Music.on || !Sound.ctx || !Music.out) return;
      var c = Sound.ctx, t = c.currentTime + 0.05;
      Music.busyUntil = t + 2.6;
      [65, 69, 72, 77, 81, 84].forEach(function (n, k) { Music.note(midi(n), t + k * 0.11, 0.4, 'triangle', 0.09); });
      [77, 81, 84, 89].forEach(function (n) { Music.note(midi(n), t + 0.8, 1.6, 'sine', 0.06); });
      [53, 60].forEach(function (n) { Music.note(midi(n), t + 0.8, 1.6, 'triangle', 0.08); });
      for (var k = 0; k < 8; k++) Music.bells(t + 0.8 + k * 0.12, 0.06);
    }
  };
  document.addEventListener('visibilitychange', function () {
    if (!Sound.ctx) return;
    if (document.hidden) Sound.ctx.suspend && Sound.ctx.suspend();
    else Sound.ctx.resume && Sound.ctx.resume();
  });

  var lastScrub = 0;
  var sfx = {
    tap: function () { Sound.tone(740, 0.09, 'sine', 0.18); },
    pick: function () { Sound.tone(520, 0.08, 'triangle', 0.2); Sound.tone(780, 0.1, 'triangle', 0.15, 0.05); },
    drop: function () { Sound.tone(500, 0.12, 'sine', 0.15, 0, 300); },
    pop: function () { Sound.tone(380, 0.12, 'sine', 0.3, 0, 950); },
    sparkle: function () {
      [1319, 1568, 2093, 2637].forEach(function (f, i) { Sound.tone(f, 0.18, 'triangle', 0.12, i * 0.06); });
    },
    yay: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { Sound.tone(f, 0.35, 'triangle', 0.16, i * 0.09); });
      [1047, 1319, 1568].forEach(function (f) { Sound.tone(f, 0.6, 'sine', 0.08, 0.45); });
    },
    boing: function () { Sound.tone(180, 0.35, 'sine', 0.3, 0, 520); },
    jingle: function () { for (var k = 0; k < 5; k++) Sound.noise(0.08, 0.14, 6500 + Math.random() * 1500, k * 0.06, 4); },
    scrub: function () {
      var n = Date.now(); if (n - lastScrub < 90) return; lastScrub = n;
      Sound.noise(0.09, 0.12, 2600 + Math.random() * 1200, 0, 2);
    },
    brush: function () {
      var n = Date.now(); if (n - lastScrub < 110) return; lastScrub = n;
      Sound.noise(0.12, 0.08, 1800 + Math.random() * 600, 0, 1.2);
    },
    whoosh: function () { Sound.noise(0.4, 0.14, 900, 0, 0.6); },
    munch: function () { Sound.noise(0.07, 0.25, 500, 0, 1); Sound.noise(0.07, 0.25, 420, 0.12, 1); },
    snap: function () { Sound.noise(0.05, 0.3, 3000, 0, 3); Sound.tone(1200, 0.05, 'square', 0.05); },
    hammer: function () { Sound.noise(0.06, 0.35, 1400, 0, 2); Sound.tone(220, 0.12, 'square', 0.06); },
    splat: function () { Sound.noise(0.12, 0.2, 700, 0, 1); Sound.tone(300, 0.1, 'sine', 0.12, 0, 150); },
    wrap: function () { Sound.noise(0.25, 0.12, 3200, 0, 0.8); Sound.noise(0.2, 0.1, 2400, 0.15, 0.8); },
    creak: function () { Sound.tone(140, 0.35, 'sawtooth', 0.05, 0, 95); Sound.tone(210, 0.25, 'sawtooth', 0.03, 0.08, 160); },
    squeak: function () { Sound.tone(1300, 0.18, 'square', 0.06, 0, 1900); },
    tiptoe: function () { Sound.tone(330, 0.04, 'sine', 0.05); },
    shh: function () { Sound.noise(0.5, 0.08, 5000, 0, 0.5, 'highpass'); },
    stir: function () { Sound.tone(300, 0.3, 'sine', 0.1, 0, 220); Sound.tone(260, 0.4, 'sine', 0.08, 0.3, 200); },
    star: function () { Sound.tone(1568, 0.12, 'triangle', 0.12); Sound.tone(2093, 0.18, 'triangle', 0.1, 0.07); },
    thud: function () { Sound.tone(120, 0.18, 'sine', 0.25, 0, 70); },
    chimney: function () { Sound.tone(900, 0.5, 'sine', 0.12, 0, 250); Sound.noise(0.4, 0.08, 1200, 0.1, 0.7); },
    beep: function () { Sound.tone(1400, 0.12, 'square', 0.06); Sound.tone(1400, 0.12, 'square', 0.06, 0.2); }
  };
  window.addEventListener('pointerdown', Sound.unlock, true);
  window.addEventListener('touchstart', Sound.unlock, { capture: true, passive: true });
  window.addEventListener('touchend', Sound.unlock, { capture: true, passive: true });
  window.addEventListener('click', Sound.unlock, true);

  /* ---------- Effects layer: confetti and sparkle bursts ---------- */
  var fx = document.createElement('div');
  fx.className = 'fx-layer';
  function ensureFx() { if (!fx.parentNode && document.body) document.body.appendChild(fx); }
  var PARTY = ['#E8384F', '#FFD23F', '#2DB36F', '#FFFFFF', '#7FD8F7', '#FF9A5C'];
  function confetti(n) {
    ensureFx();
    n = n || 70;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('div');
      p.className = 'confetti';
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = PARTY[i % PARTY.length];
      p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
      p.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
      p.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * 0.4) + 's';
      if (i % 3 === 0) p.style.borderRadius = '50%';
      fx.appendChild(p);
      (function (el) { setTimeout(function () { el.remove(); }, 4200); })(p);
    }
  }
  var STAR_PATH = 'M15 1 L19 11 L29 11 L21 18 L24 29 L15 22 L6 29 L9 18 L1 11 L11 11 Z';
  function burst(x, y, n, colors) {
    ensureFx();
    n = n || 10; colors = colors || PARTY;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('div');
      s.className = 'spark';
      s.style.left = x + 'px'; s.style.top = y + 'px';
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.4, r = 60 + Math.random() * 60;
      s.style.setProperty('--dx', Math.cos(a) * r + 'px');
      s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      s.innerHTML = '<svg viewBox="0 0 30 30"><path d="' + STAR_PATH + '" fill="' + colors[i % colors.length] + '"/></svg>';
      fx.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 800); })(s);
    }
  }
  function flash() {
    ensureFx();
    var f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 700);
  }

  /* ---------- Coordinates ---------- */
  function svgPoint(svg, cx, cy) {
    var m = svg.getScreenCTM && svg.getScreenCTM();
    if (!m) return { x: cx, y: cy };
    var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    return pt.matrixTransform(m.inverse());
  }
  function clientPoint(svg, x, y) {
    var m = svg.getScreenCTM && svg.getScreenCTM();
    if (!m) return { x: x, y: y };
    var pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
    return pt.matrixTransform(m);
  }

  /* ---------- Drag engine ----------
     makeDraggable(el, function () { return {
        html: '<svg ...>',       // what follows the finger
        size: 130,               // ghost size in px
        lift: 50,                // how far above the finger the item floats
        onStart(), onMove(x, y), onEnd(x, y, moved), onTap()
     }; })
     x, y are client coordinates of the item's hotspot (its centre). */
  var activeDrag = null;
  function makeDraggable(el, getOpts) {
    el.addEventListener('pointerdown', function (e) {
      if (activeDrag) return;
      e.preventDefault();
      var o = getOpts();
      if (!o) return;
      var size = o.size || 130, lift = o.lift === undefined ? 55 : o.lift;
      var ghost = document.createElement('div');
      ghost.className = 'ghost';
      ghost.style.width = size + 'px'; ghost.style.height = size + 'px';
      ghost.innerHTML = o.html || el.innerHTML;
      var sx = e.clientX, sy = e.clientY, moved = false;
      function place(x, y) {
        ghost.style.transform = 'translate(' + (x - size / 2) + 'px,' + (y - lift - size / 2) + 'px) scale(1.15)';
      }
      place(sx, sy);
      document.body.appendChild(ghost);
      el.classList.add('lifted');
      sfx.pick();
      activeDrag = { id: e.pointerId };
      if (o.onStart) o.onStart();
      function move(ev) {
        if (ev.pointerId !== activeDrag.id) return;
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 12) moved = true;
        place(ev.clientX, ev.clientY);
        if (o.onMove) o.onMove(ev.clientX, ev.clientY - lift);
      }
      function end(ev) {
        if (ev.pointerId !== activeDrag.id) return;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        activeDrag = null;
        var keep = false;
        if (!moved && o.onTap) { o.onTap(); }
        else if (o.onEnd) keep = o.onEnd(ev.clientX, ev.clientY - lift, moved) === 'consume';
        el.classList.remove('lifted');
        if (keep || !moved) { ghost.remove(); return; }
        var r = el.getBoundingClientRect();
        ghost.classList.add('returning');
        ghost.style.transform = 'translate(' + (r.left + r.width / 2 - size / 2) + 'px,' + (r.top + r.height / 2 - size / 2) + 'px) scale(.8)';
        setTimeout(function () { ghost.remove(); }, 260);
      }
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
  }

  /* Tap helper for big buttons: fires on pointerup, with a small press animation */
  function onTap(el, fn) {
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.classList.add('pressed'); });
    el.addEventListener('pointerup', function (e) {
      if (!el.classList.contains('pressed')) return;
      el.classList.remove('pressed');
      fn(e);
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('pressed'); });
    el.addEventListener('pointercancel', function () { el.classList.remove('pressed'); });
  }

  /* ---------- Hint hand: shows a drag path after the child waits a while ---------- */
  var HAND_SVG = '<svg viewBox="0 0 100 100"><path d="M38 92 C26 80 18 66 16 56 C14 48 22 45 28 52 L34 60 L34 18 C34 10 46 10 46 18 L46 44 L48 14 C48 6 60 6 60 14 L60 44 L62 20 C62 12 74 12 74 20 L74 48 L76 30 C76 22 88 22 88 30 L88 62 C88 78 80 88 70 94 Z" fill="#FFFFFF" stroke="#3B3B6E" stroke-width="5" stroke-linejoin="round"/></svg>';
  var hand = null, handTimer = null, handAnim = null;
  function hint(fromEl, toFn, delay) {
    clearHint();
    handTimer = setTimeout(function run() {
      if (!document.body.contains(fromEl)) return;
      var to = toFn(); if (!to) return;
      if (!hand) { hand = document.createElement('div'); hand.className = 'hint-hand'; hand.innerHTML = HAND_SVG; document.body.appendChild(hand); }
      var r = fromEl.getBoundingClientRect();
      var x0 = r.left + r.width / 2 - 25, y0 = r.top + r.height / 2 - 10;
      var t0 = performance.now(), dur = 1500;
      hand.classList.add('show');
      cancelAnimationFrame(handAnim);
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        hand.style.transform = 'translate(' + (x0 + (to.x - 25 - x0) * e) + 'px,' + (y0 + (to.y - 10 - y0) * e) + 'px)';
        if (k < 1) handAnim = requestAnimationFrame(step);
        else {
          setTimeout(function () { if (hand) hand.classList.remove('show'); }, 300);
          handTimer = setTimeout(run, 3500);
        }
      })(t0);
    }, delay || 5000);
  }
  function clearHint() {
    clearTimeout(handTimer); cancelAnimationFrame(handAnim);
    if (hand) hand.classList.remove('show');
  }

  /* ---------- Parent corner: hold for 2 seconds to open ---------- */
  var GEAR = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7" fill="none" stroke="#7C8DB0" stroke-width="4"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M8 32l4-4M28 12l4-4" stroke="#7C8DB0" stroke-width="4" stroke-linecap="round"/></svg>';
  var panel = null, panelExtra = [];
  function parentCorner(container, extra) {
    panelExtra = extra || [];
    var btn = document.createElement('button');
    btn.className = 'parent-btn'; btn.setAttribute('aria-label', 'Grown-ups: hold for 2 seconds');
    btn.innerHTML = GEAR + '<span class="hold"></span>';
    container.appendChild(btn);
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'parent-panel';
      document.body.appendChild(panel);
      panel.addEventListener('click', function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (e.target === panel || a === 'close') panel.classList.remove('open');
        else if (a === 'sound') { Sound.on = !Sound.on; Store.set('sound', Sound.on); label(); if (Sound.on) { Sound.unlock(); sfx.tap(); } }
        else if (a === 'music') { Music.on = !Music.on; Store.set('music', Music.on); label(); if (Music.on) { Sound.unlock(); Music.start(); } else Music.stop(); }
        else if (a === 'hub') location.href = 'index.html';
        else if (a && a.charAt(0) === 'x') { panel.classList.remove('open'); panelExtra[+a.slice(1)].fn(); }
      });
    }
    function label() {
      var b = panel.querySelector('[data-a="sound"]'); if (b) b.textContent = Sound.on ? 'Sound effects are on (tap to turn off)' : 'Sound effects are off (tap to turn on)';
      var m = panel.querySelector('[data-a="music"]'); if (m) m.textContent = Music.on ? 'Music is on (tap to turn off)' : 'Music is off (tap to turn on)';
    }
    function build() {
      panel.innerHTML = '<div class="parent-card"><h2>Grown-ups</h2><p>Sound, music, menu and reset.</p>' +
        '<button data-a="sound"></button><button data-a="music"></button>' +
        panelExtra.map(function (x, i) { return '<button data-a="x' + i + '">' + x.label + '</button>'; }).join('') +
        '<button data-a="hub">Back to the game menu</button>' +
        '<button data-a="close">Close</button></div>';
      label();
    }
    var t = null;
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault(); btn.classList.add('holding');
      t = setTimeout(function () { btn.classList.remove('holding'); build(); panel.classList.add('open'); }, 2000);
    });
    function cancel() { clearTimeout(t); btn.classList.remove('holding'); }
    btn.addEventListener('pointerup', cancel); btn.addEventListener('pointerleave', cancel); btn.addEventListener('pointercancel', cancel);
  }

  /* ---------- Offline support ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  function rand(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

  var HOME = '<svg viewBox="0 0 60 60"><path d="M8 30 L30 10 L52 30" fill="none" stroke="#C81D3A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 28 V50 H46 V28" fill="#FFF1D6" stroke="#C81D3A" stroke-width="5" stroke-linejoin="round"/><rect x="25" y="34" width="10" height="16" rx="3" fill="#1E9E5A"/><rect x="38" y="12" width="7" height="12" fill="#C81D3A"/></svg>';
  var REPLAY = '<svg viewBox="0 0 60 60"><path d="M46 30 A16 16 0 1 1 38 16" fill="none" stroke="#1E9E5A" stroke-width="7" stroke-linecap="round"/><path d="M30 8 L42 15 L32 25 Z" fill="#1E9E5A"/></svg>';
  function starSvg(on) {
    return '<svg viewBox="0 0 30 30"><path d="' + STAR_PATH + '" fill="' + (on ? '#FFD23F' : '#FFFFFF') + '" fill-opacity="' + (on ? 1 : .35) + '" stroke="' + (on ? '#E09B00' : '#FFFFFF') + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }

  /* ---------- Top bar: home button, gold stars, grown-up corner ---------- */
  function topbar(nStars, extra) {
    var bar = document.getElementById('topbar');
    bar.innerHTML = '';
    var home = el('button', 'icon-btn', HOME); home.setAttribute('aria-label', 'Menu');
    onTap(home, function () { sfx.tap(); setTimeout(function () { location.href = 'index.html'; }, 150); });
    bar.appendChild(home);
    bar.appendChild(el('div', 'spacer'));
    var stars = el('div', 'stars');
    for (var i = 0; i < nStars; i++) stars.insertAdjacentHTML('beforeend', starSvg(false));
    bar.appendChild(stars);
    bar.appendChild(el('div', 'spacer'));
    var corner = el('div'); bar.appendChild(corner);
    parentCorner(corner, extra);
    var api = {
      count: 0,
      set: function (n) {
        api.count = n;
        var list = stars.querySelectorAll('svg');
        for (var k = 0; k < list.length; k++) {
          var on = k < n, was = list[k].getAttribute('data-on') === '1';
          if (on !== was) { list[k].outerHTML = starSvg(on).replace('<svg', '<svg data-on="' + (on ? 1 : 0) + '"' + (on ? ' class="got"' : '')); }
        }
      },
      add: function () {
        api.set(api.count + 1);
        var list = stars.querySelectorAll('svg'), s = list[Math.min(api.count, list.length) - 1];
        if (s) { var r = s.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 8, ['#FFD23F', '#FFFFFF']); }
        sfx.star();
      }
    };
    return api;
  }

  /* Mark a scene as finished tonight: the menu shows a gold star on its card */
  function markDone(scene) { var d = Store.get('done', {}); d[scene] = (d[scene] || 0) + 1; Store.set('done', d); }

  /* Run a list of timed steps: [[ms, fn], ...] */
  function seq(steps) {
    var t = 0;
    steps.forEach(function (s) { t += s[0]; setTimeout(s[1], t); });
    return t;
  }

  window.Play = {
    Store: Store, Sound: Sound, Music: Music, sfx: sfx, confetti: confetti, burst: burst, flash: flash,
    svgPoint: svgPoint, clientPoint: clientPoint, makeDraggable: makeDraggable, onTap: onTap,
    hint: hint, clearHint: clearHint, parentCorner: parentCorner, rand: rand, shuffle: shuffle, el: el,
    topbar: topbar, markDone: markDone, seq: seq,
    STAR_PATH: STAR_PATH, HOME: HOME, REPLAY: REPLAY, PARTY: PARTY
  };
})();
