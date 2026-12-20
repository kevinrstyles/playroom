/* Headless play-through of Movie Night Maker (jsdom).
   Run:  cd <folder with jsdom installed> && node /path/to/movie-game/tests/smoke-test.js /path/to/movie-game
   It plays every part of the game the way a child would tap it and fails on any script error. */
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
const results = [];
const check = (name, ok, extra) => { results.push([ok ? 'PASS' : 'FAIL', name, extra || '']); };

(async () => {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.stack || e.message)));
  vc.on('error', e => errors.push('console.error: ' + e));
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    url: 'file://' + path.join(root, 'index.html'),
    beforeParse(win) {
      // Browser features jsdom lacks: stub them so the game logic runs.
      const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), type: '' });
      function param() { return { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }; }
      win.AudioContext = function () { return { state: 'running', currentTime: 0, sampleRate: 44100, destination: {}, resume() {}, createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node, createBuffer: () => ({ getChannelData: () => new Float32Array(10) }) }; };
      win.speechSynthesis = { speak(u) { win.__said = (win.__said || []).concat(u.text); }, cancel() {}, getVoices: () => [] };
      win.SpeechSynthesisUtterance = function (t) { this.text = t; };
      win.HTMLElement.prototype.setPointerCapture = function () {};
      win.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: 1000, height: 562, right: 1000, bottom: 562, x: 0, y: 0 }; };
      // Pictures: report every PNG as missing so the drawn art is used, like a fresh install.
      Object.defineProperty(win.HTMLImageElement.prototype, 'src', {
        set(v) { this.setAttribute('src', v); if (/\.png$/.test(v)) setTimeout(() => this.onerror && this.onerror(), 5); },
        get() { return this.getAttribute('src') || ''; }
      });
      win.addEventListener('error', e => errors.push('window error: ' + (e.error && e.error.stack || e.message)));
    }
  });
  const w = dom.window, d = w.document;
  const $ = s => d.querySelector(s);
  const $$ = s => Array.from(d.querySelectorAll(s));
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const ptr = (el, type, x, y) => el.dispatchEvent(new w.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));

  // Start
  for (let i = 0; i < 80 && !$('.splash.ready'); i++) await sleep(100);
  if (!$('.splash.ready')) { console.log(errors.join('\n')); }
  check('splash shows the start button', !!$('.splash.ready .start-btn'));
  click($('.start-btn')); await sleep(200);
  check('home screen opens', !!$('.screen-home') && $$('.big-btn').length === 3);
  check('every drawn picture resolves', w.Art.drawnKeys().every(k => w.Art.src(k).startsWith('data:image/svg')));
  const badSvg = w.Art.drawnKeys().filter(k => {
    const xml = decodeURIComponent(w.Art.src(k).split(',')[1]);
    return new w.DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length > 0;
  });
  check('every drawing is valid SVG (iPad would show a blank otherwise)', !badSvg.length, badSvg.join(', '));

  // Studio
  click($('.b-make')); await sleep(200);
  check('studio step 1 lists 8 places', $$('.world-card').length === 8, $$('.world-card.locked').length + ' locked');
  click($$('.world-card.locked')[0]); await sleep(100);
  check('a locked place stays on step 1', !!$('.world-card'));
  click($('.world-card')); await sleep(700);
  check('step 2 lists the stars', $$('.star-card').length === 10);
  click($$('.star-card')[0]); click($$('.star-card')[1]); await sleep(100);
  check('two stars chosen', $$('.star-card.chosen').length === 2);
  click($('.next-btn')); await sleep(200);
  check('scene editor opens with both stars', $$('.stage.editing .actor').length === 2);

  // Things, moves, music, magic, places
  click($('.tab-props')); await sleep(50);
  click($$('.items-props .item-card')[0]); await sleep(50);
  check('a prop is added', $$('.stage.editing .prop').length === 1);
  const actor = $$('.stage.editing .actor')[0];
  ptr(actor, 'pointerdown', 200, 300); ptr(actor, 'pointerup', 200, 300); await sleep(50);
  check('tapping a star opens Moves', $('.tab-moves.on') && $$('.move-card').length === 8);
  click($$('.move-card')[1]); await sleep(50);
  const m0 = w.Store; // not saved yet; check via DOM
  check('the move is applied', !!$('.stage.editing .actor .move-bounce'));
  click($('.tab-music')); await sleep(50); click($$('.music-card')[3]); await sleep(50);
  click($('.tab-magic')); await sleep(50); click($$('.items-magic .item-card')[2]); await sleep(50);
  check('magic snow shows', !!$('.stage.editing .fx-snow .p'));
  click($('.tab-place')); await sleep(50); click($$('.items-place .item-card')[1]); await sleep(50);
  // Drag a star in edit mode
  const a2 = $$('.stage.editing .actor')[1];
  ptr(a2, 'pointerdown', 600, 400); ptr(a2, 'pointermove', 700, 380); ptr(a2, 'pointermove', 800, 360); ptr(a2, 'pointerup', 800, 360); await sleep(50);
  const left = parseFloat($$('.stage.editing .actor')[1].style.left);
  check('dragging moves a star', Math.abs(left - 80) < 1, 'left=' + left);

  // Act it out
  click($('.side-btn.rec')); await sleep(1400 + 4 * 800 + 300);
  const ra = $$('.stage.editing .actor')[0];
  ptr(ra, 'pointerdown', 200, 300);
  for (let i = 1; i <= 10; i++) { ptr(ra, 'pointermove', 200 + i * 50, 300 - i * 10); await sleep(150); }
  ptr(ra, 'pointerup', 700, 200);
  await sleep(300);
  const r2 = $$('.stage.editing .actor')[1];
  ptr(r2, 'pointerdown', 800, 360); ptr(r2, 'pointerup', 800, 360);
  await sleep(7400);
  check('the scene plays back after acting', !!$('.is-playing'));
  await sleep(6500);
  check('acting was recorded (red dot on the star)', !!$('.stage.editing .rec-badge'));

  // Second scene, then name and save
  click($('.scene-thumb.add')); await sleep(100);
  check('a second scene is added', $$('.scene-thumb:not(.add)').length === 2);
  click($('.side-btn.done')); await sleep(200);
  check('title step shows a poster', !!$('.poster-big .poster') && $('.poster-title').textContent.length > 3, $('.poster-title') && $('.poster-title').textContent);
  click($$('.title-tools .pill')[0]); await sleep(50);
  click($('.save-btn')); await sleep(200);
  const movies = w.Store.movies();
  check('the movie is saved', movies.length === 1 && movies[0].scenes.length === 2);
  const mv = movies[0];
  check('saved movie keeps the acting path', !!(mv.scenes[0].actors[0].path && mv.scenes[0].actors[0].path.length > 5), mv.scenes[0].actors[0].path && mv.scenes[0].actors[0].path.length + ' points');
  check('saved movie keeps the jump', !!(mv.scenes[0].actors[1].jumps && mv.scenes[0].actors[1].jumps.length));

  // Snack stand
  w.UI.go('snacks'); await sleep(200);
  check('snack stand has 4 stations', $$('.station-btn').length === 4);
  click($('.st-popcorn')); await sleep(100);
  click($('.bucket-wrap')); await sleep(50);
  const pop = $('.pop-btn');
  for (let i = 0; i < 12; i++) { ptr(pop, 'pointerdown', 0, 0); await sleep(60); }
  await sleep(600);
  check('popping fills the machine', $$('.glass .kernel').length >= 30, $$('.glass .kernel').length + ' kernels');
  click($('.bucket-wrap')); await sleep(900);
  check('bucket fills', !$('.done-btn').disabled);
  click($$('.topping')[1]); await sleep(400);
  click($('.done-btn')); await sleep(1200);
  check('popcorn is on the tray', w.Store.tray().length === 1 && w.Store.tray()[0].topping === 'caramel');

  click($('.st-candy')); await sleep(100);
  for (let i = 0; i < 7; i++) { click($$('.jar')[i % 6]); await sleep(80); }
  await sleep(700);
  check('candy box holds six', $$('.box-wrap .piece').length === 6);
  click($('.done-btn')); await sleep(1200);

  click($('.st-drink')); await sleep(100);
  const tap0 = $$('.tap')[0], tap1 = $$('.tap')[1];
  ptr(tap0, 'pointerdown', 0, 0); await sleep(700); ptr(tap0, 'pointerup', 0, 0);
  ptr(tap1, 'pointerdown', 0, 0); await sleep(500); ptr(tap1, 'pointerup', 0, 0);
  await sleep(100);
  const fill = +$('.cup-wrap .drink').dataset.fill;
  check('holding a tap pours a drink', fill > 25 && $$('.cup-wrap .layer').length === 2, 'fill=' + fill);
  click($('.ex-ice')); click($('.ex-straw')); click($('.ex-fruit')); click($('.ex-foam')); click($('.ex-fizz')); await sleep(50);
  check('drink extras show', !!$('.cup-wrap .straw') && !!$('.cup-wrap .ice') && !!$('.cup-wrap .fruit') && !!$('.cup-wrap .foam'));
  click($('.done-btn')); await sleep(1200);

  click($('.st-food')); await sleep(100);
  click($$('.food-pick')[2]); await sleep(2600);
  check('the oven cooks a hot dog', !!$('.plate .food'));
  click($$('.sauce')[1]); await sleep(50);
  click($('.done-btn')); await sleep(1200);
  check('four snacks on the tray', w.Store.tray().length === 4);

  // Theater
  const ticketsBefore = w.Store.data.tickets;
  w.UI.go('theater', { movieId: mv.id }); await sleep(200);
  check('theater shows my snacks', $$('.my-snack').length === 4);
  await sleep(4500);
  check('friends walk in and sit', $$('.guest.seated').length >= 2, $$('.guest').length + ' guests');
  check('start button is ready', !$('.start-movie').disabled);
  click($$('.my-snack')[0]); click($$('.my-snack')[2]);
  let bubbleCount = 0;
  new w.MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('bubble')) bubbleCount++; }))).observe($('.bubbles'), { childList: true });
  click($('.start-movie')); await sleep(2500);
  check('lights go down and curtain opens', !!$('.lights-down') && !!$('.big-screen.open'));
  await sleep(4000);
  check('the movie plays on the big screen', !!$('.big-screen .stage .actor'));
  await sleep(7000);
  check('friends react during the movie', bubbleCount >= 3, bubbleCount + ' reactions so far');
  await sleep(10000);
  check('results show at the end', !!$('.results-card'));
  check('tickets are earned', w.Store.data.tickets > ticketsBefore, ticketsBefore + ' -> ' + w.Store.data.tickets);
  check('a new star opens after the show', w.Store.data.unlocked.length === 1, w.Store.data.unlocked.join(','));
  check('the tray is eaten', w.Store.tray().length === 0);

  // Demo theater with an empty tray, then home shelf
  w.UI.go('theater'); await sleep(100);
  check('theater asks which movie', $$('.choose-grid .poster').length === 1);
  w.UI.go('theater', { movieId: 'demo' }); await sleep(300);
  check('empty tray gets free popcorn', $$('.my-snack').length === 1);
  w.UI.go('home'); await sleep(200);
  check('home shelf shows the movie', $$('.shelf-list .poster').length === 1);
  click($('.shelf-list .poster')); await sleep(100);
  check('poster opens watch, change and delete', $$('.movie-sheet .pill').length === 3);
  check('the game talks to the child', (w.__said || []).length > 10, (w.__said || []).length + ' spoken lines');

  results.forEach(r => console.log(r.join('  ')));
  if (errors.length) { console.log('\nERRORS:'); errors.forEach(e => console.log(e)); }
  const fails = results.filter(r => r[0] === 'FAIL').length;
  console.log(`\n${results.length - fails}/${results.length} checks passed, ${errors.length} script errors`);
  w.close();
  process.exit(fails || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
