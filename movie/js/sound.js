/* Movie Night Maker: sounds, music and spoken prompts.
   Everything is made with the Web Audio API, so the game needs no sound files
   and works offline. */
(function () {
  'use strict';

  // Safe storage: Safari private browsing and some setups block localStorage.
  // The game still plays there; it just forgets between visits.
  window.LS = (function () {
    try { const t = window.localStorage; t.setItem('mnm.t', '1'); t.removeItem('mnm.t'); return t; } catch (e) {
      const m = {};
      return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
    }
  })();
  const localStorage = window.LS;

  let ctx = null, master, musicBus, sfxBus;
  let muted = localStorage.getItem('mnm.muted') === '1';
  let voiceOn = localStorage.getItem('mnm.voice') !== '0';
  let noiseBuf = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.32;
      musicBus.connect(master);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.8;
      sfxBus.connect(master);
      const len = ctx.sampleRate * 2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // iPad Safari only starts audio after a touch.
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev =>
    window.addEventListener(ev, ensure, { passive: true }));

  function tone(freq, dur, o) {
    o = o || {};
    if (!ensure()) return;
    const t = ctx.currentTime + (o.when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
    const vol = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.lowpass) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.lowpass;
      osc.connect(f); node = f;
    }
    node.connect(g);
    g.connect(o.dest || sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, o) {
    o = o || {};
    if (!ensure()) return;
    const t = ctx.currentTime + (o.when || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1500, t);
    if (o.slideTo) f.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
    f.Q.value = o.q || 1;
    const g = ctx.createGain();
    const vol = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  const sfx = {
    tap() { tone(660, 0.08, { type: 'triangle', vol: 0.18 }); },
    select() { tone(523, 0.07, { type: 'triangle', vol: 0.18 }); tone(784, 0.1, { type: 'triangle', vol: 0.18, when: 0.06 }); },
    back() { tone(500, 0.1, { type: 'triangle', vol: 0.15, slideTo: 300 }); },
    pop() { noise(0.05, { freq: 2200, q: 2, vol: 0.35 }); tone(900 + Math.random() * 500, 0.06, { type: 'square', vol: 0.06, slideTo: 300 }); },
    crunch() { for (let i = 0; i < 4; i++) noise(0.05, { freq: 1200 + Math.random() * 1800, q: 1.5, vol: 0.3, when: i * 0.06 }); },
    munch() { for (let i = 0; i < 3; i++) noise(0.07, { freq: 600 + Math.random() * 500, q: 2, vol: 0.25, when: i * 0.1 }); },
    slurp() { noise(0.45, { freq: 500, slideTo: 1800, q: 6, vol: 0.25 }); },
    pour() { noise(0.35, { filter: 'lowpass', freq: 900, q: 1, vol: 0.22 }); tone(300 + Math.random() * 200, 0.3, { vol: 0.05, slideTo: 600 }); },
    fizz() { for (let i = 0; i < 6; i++) noise(0.04, { freq: 5000 + Math.random() * 3000, q: 3, vol: 0.12, when: i * 0.05 }); },
    sizzle() { noise(1.2, { filter: 'highpass', freq: 3500, q: 0.5, vol: 0.12, attack: 0.1 }); },
    ding() { tone(1318, 0.6, { type: 'sine', vol: 0.22 }); tone(1975, 0.5, { type: 'sine', vol: 0.1, when: 0.01 }); },
    plop() { tone(400, 0.12, { type: 'sine', vol: 0.25, slideTo: 900 }); },
    clink() { tone(2400, 0.15, { type: 'sine', vol: 0.12 }); tone(3100, 0.12, { type: 'sine', vol: 0.08, when: 0.03 }); },
    squirt() { noise(0.25, { freq: 700, slideTo: 300, q: 4, vol: 0.25 }); },
    whoosh() { noise(0.4, { freq: 400, slideTo: 3000, q: 1, vol: 0.2 }); },
    boing() { tone(220, 0.3, { type: 'sine', vol: 0.25, slideTo: 660 }); },
    sparkle() { [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.18, { type: 'triangle', vol: 0.08, when: i * 0.05 })); },
    beep() { tone(880, 0.15, { type: 'square', vol: 0.08 }); },
    go() { tone(1320, 0.3, { type: 'square', vol: 0.09 }); },
    cheer() { noise(1.0, { freq: 1200, q: 0.7, vol: 0.18, attack: 0.15 }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.12, when: i * 0.08 })); },
    laugh() { const b = 500 + Math.random() * 300; for (let i = 0; i < 4; i++) tone(b - i * 20, 0.09, { type: 'triangle', vol: 0.12, when: i * 0.13 }); },
    eek() { tone(900, 0.35, { type: 'sine', vol: 0.12, slideTo: 1500 }); },
    wow() { tone(300, 0.45, { type: 'triangle', vol: 0.12, slideTo: 520 }); },
    aww() { tone(600, 0.5, { type: 'sine', vol: 0.1, slideTo: 400 }); },
    applause(dur) {
      dur = dur || 2.5;
      for (let i = 0; i < dur * 28; i++) noise(0.03, { freq: 1500 + Math.random() * 2500, q: 2, vol: 0.12 + Math.random() * 0.1, when: Math.random() * dur });
    },
    drumroll() { for (let i = 0; i < 24; i++) noise(0.05, { freq: 300, q: 1, vol: 0.06 + i * 0.008, when: i * 0.05 }); tone(220, 0.5, { type: 'triangle', vol: 0.15, when: 1.2 }); noise(0.4, { freq: 6000, q: 0.5, vol: 0.15, when: 1.2 }); },
    fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.5 : 0.16, { type: 'square', vol: 0.07, lowpass: 2500, when: i * 0.12 })); },
    camera() { noise(0.06, { freq: 3000, q: 1, vol: 0.3 }); noise(0.08, { freq: 1500, q: 1, vol: 0.25, when: 0.09 }); }
  };

  /* ---------- Music: a tiny step sequencer with six moods ---------- */
  const N = (st) => 261.63 * Math.pow(2, st / 12); // semitones from middle C
  const MOODS = {
    happy:     { bpm: 118, lead: 'triangle', bass: 'triangle', root: 0,  scale: [0, 2, 4, 5, 7, 9, 11],
      mel: [0,_,2,_,4,_,2,_, 4,_,5,_,7,_,_,_, 7,_,5,_,4,_,2,_, 4,_,2,_,0,_,_,_],
      bas: [0,_,_,_,4,_,_,_, 3,_,_,_,4,_,_,_, 0,_,_,_,4,_,_,_, 3,_,_,_,4,_,_,_], drum: 'bouncy' },
    adventure: { bpm: 132, lead: 'square', bass: 'sawtooth', root: 2, scale: [0, 2, 3, 5, 7, 8, 10],
      mel: [0,_,0,4,_,4,7,_, 6,_,4,_,5,_,4,_, 3,_,3,5,_,5,6,_, 7,_,6,_,4,_,_,_],
      bas: [0,_,0,_,0,_,0,_, 5,_,5,_,5,_,5,_, 3,_,3,_,3,_,3,_, 4,_,4,_,4,_,4,_], drum: 'march' },
    spooky:    { bpm: 92, lead: 'sine', bass: 'triangle', root: -3, scale: [0, 2, 3, 5, 7, 8, 11],
      mel: [4,_,_,3,_,_,2,_, 1,_,_,_,_,_,_,_, 4,_,_,5,_,_,6,_, 4,_,_,_,_,_,_,_],
      bas: [0,_,_,_,_,_,0,_, 0,_,_,_,_,_,6,_, 0,_,_,_,_,_,0,_, 4,_,_,_,6,_,_,_], drum: 'tiptoe' },
    silly:     { bpm: 144, lead: 'square', bass: 'square', root: 5, scale: [0, 2, 4, 5, 7, 9, 11],
      mel: [4,_,4,_,7,_,_,4, 9,_,7,_,4,_,_,_, 2,_,2,_,5,_,_,2, 7,_,5,_,2,_,_,_],
      bas: [0,_,_,_,4,_,_,_, 0,_,_,_,4,_,_,_, 1,_,_,_,4,_,_,_, 1,_,_,_,4,_,_,_], drum: 'bouncy' },
    dreamy:    { bpm: 80, lead: 'sine', bass: 'sine', root: 3, scale: [0, 2, 4, 5, 7, 9, 11],
      mel: [0,2,4,7, 9,7,4,2, 0,2,4,7, 9,7,4,2, 3,5,7,9, 10,9,7,5, 2,4,6,8, 9,8,6,4],
      bas: [0,_,_,_,_,_,_,_, 0,_,_,_,_,_,_,_, 3,_,_,_,_,_,_,_, 4,_,_,_,_,_,_,_], drum: 'none' },
    action:    { bpm: 152, lead: 'sawtooth', bass: 'sawtooth', root: 4, scale: [0, 2, 3, 5, 7, 8, 10],
      mel: [0,_,0,_,3,_,0,_, 5,_,4,_,3,_,_,_, 0,_,0,_,3,_,0,_, 6,_,7,_,7,_,_,_],
      bas: [0,0,_,0,0,_,0,_, 0,0,_,0,0,_,0,_, 5,5,_,5,5,_,5,_, 4,4,_,4,4,_,4,_], drum: 'rock' }
  };
  function _() { return null; }
  // replace the placeholder function with null rests
  Object.values(MOODS).forEach(m => { m.mel = m.mel.map(v => (v === _ ? null : v)); m.bas = m.bas.map(v => (v === _ ? null : v)); });

  function deg(m, d, oct) {
    const s = m.scale;
    const o = Math.floor(d / s.length);
    const i = ((d % s.length) + s.length) % s.length;
    return N(m.root + s[i] + 12 * (o + (oct || 0)));
  }

  let current = null, step = 0, nextTime = 0, timer = null;

  function scheduleStep(m, t) {
    const i = step % 32;
    const len = 60 / m.bpm / 2; // eighth-ish steps
    const md = m.mel[i], bd = m.bas[i];
    if (md != null) tone(deg(m, md, 1), len * (m.drum === 'none' ? 1.8 : 0.9), { type: m.lead, vol: m.lead === 'sine' ? 0.32 : 0.16, lowpass: 3000, when: t - ctx.currentTime, dest: musicBus });
    if (bd != null) tone(deg(m, bd, -1), len * 1.6, { type: m.bass, vol: 0.24, lowpass: 700, when: t - ctx.currentTime, dest: musicBus });
    const w = t - ctx.currentTime;
    if (m.drum === 'bouncy') { if (i % 4 === 0) tone(110, 0.12, { vol: 0.5, slideTo: 50, when: w, dest: musicBus }); if (i % 4 === 2) noise(0.05, { freq: 7000, q: 1, vol: 0.12, when: w, dest: musicBus }); }
    if (m.drum === 'march') { if (i % 4 === 0) tone(100, 0.15, { vol: 0.55, slideTo: 45, when: w, dest: musicBus }); if (i % 8 === 4) noise(0.1, { freq: 1800, q: 0.8, vol: 0.25, when: w, dest: musicBus }); }
    if (m.drum === 'rock') { if (i % 8 === 0 || i % 8 === 3) tone(100, 0.15, { vol: 0.55, slideTo: 45, when: w, dest: musicBus }); if (i % 8 === 4) noise(0.12, { freq: 1800, q: 0.8, vol: 0.3, when: w, dest: musicBus }); if (i % 2 === 1) noise(0.03, { freq: 8000, q: 1, vol: 0.08, when: w, dest: musicBus }); }
    if (m.drum === 'tiptoe') { if (i % 4 === 0) noise(0.04, { freq: 3000, q: 4, vol: 0.12, when: w, dest: musicBus }); }
    step++;
    return len;
  }

  function music(mood) {
    if (mood === current) return;
    stopMusic();
    if (!mood || !MOODS[mood] || !ensure()) return;
    current = mood;
    const m = MOODS[mood];
    step = 0;
    nextTime = ctx.currentTime + 0.08;
    timer = setInterval(() => {
      if (!ctx) return;
      while (nextTime < ctx.currentTime + 0.15) nextTime += scheduleStep(m, nextTime);
    }, 30);
  }
  function stopMusic() {
    if (timer) clearInterval(timer);
    timer = null; current = null;
  }

  function setMuted(v) {
    muted = !!v;
    localStorage.setItem('mnm.muted', muted ? '1' : '0');
    if (master) master.gain.value = muted ? 0 : 0.9;
    if (muted && window.speechSynthesis) speechSynthesis.cancel();
  }

  /* ---------- Spoken prompts for kids who can't read yet ---------- */
  let lastSay = '', lastSayAt = 0;
  function say(text) {
    if (!voiceOn || muted || !window.speechSynthesis || !text) return;
    const now = Date.now();
    if (text === lastSay && now - lastSayAt < 2500) return;
    lastSay = text; lastSayAt = now;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.0; u.pitch = 1.15; u.volume = 1;
      const voices = speechSynthesis.getVoices();
      const pick = voices.find(v => /en[-_]US/i.test(v.lang) && /Samantha|Karen|Moira|Tessa|Female/i.test(v.name)) ||
                   voices.find(v => /^en/i.test(v.lang));
      if (pick) u.voice = pick;
      speechSynthesis.speak(u);
    } catch (e) { /* speech is optional */ }
  }
  function setVoice(v) { voiceOn = !!v; localStorage.setItem('mnm.voice', voiceOn ? '1' : '0'); if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel(); }

  window.Sound = {
    sfx, music, stopMusic, say,
    moods: Object.keys(MOODS),
    get muted() { return muted; }, setMuted,
    get voice() { return voiceOn; }, setVoice,
    get currentMood() { return current; }
  };
})();
