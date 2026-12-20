/* Movie Night Maker: the art list and the drawn placeholder art.
   Every picture has a key like "stars/robo". The game first tries
   art/<key>.png (the ChatGPT pictures). If that file isn't there yet,
   it uses the drawing below, so the game is playable before any art exists. */
(function () {
  'use strict';

  /* ---------------- The catalog: what's in the game ---------------- */
  const WORLDS = [
    { id: 'space',  name: 'Outer Space',     say: 'Outer space!',        mood: 'adventure' },
    { id: 'ocean',  name: 'Under the Sea',   say: 'Under the sea!',      mood: 'dreamy' },
    { id: 'castle', name: 'Castle Hill',     say: 'The castle!',         mood: 'happy' },
    { id: 'jungle', name: 'Jungle',          say: 'The jungle!',         mood: 'adventure' },
    { id: 'snow',   name: 'Snowy Peaks',     say: 'Snowy mountains!',    mood: 'happy' },
    { id: 'dino',   name: 'Dino Valley',     say: 'Dino valley!',        mood: 'action',  locked: true },
    { id: 'city',   name: 'City at Night',   say: 'The city at night!',  mood: 'silly',   locked: true },
    { id: 'sky',    name: 'Cloud Kingdom',   say: 'The cloud kingdom!',  mood: 'dreamy',  locked: true }
  ];
  const STARS = [
    { id: 'robo',     name: 'Robo' },
    { id: 'drako',    name: 'Drako' },
    { id: 'whiskers', name: 'Captain Whiskers' },
    { id: 'astro',    name: 'Astro' },
    { id: 'stomp',    name: 'Stomp' },
    { id: 'sparkle',  name: 'Sparkle' },
    { id: 'boo',      name: 'Boo',  locked: true },
    { id: 'inky',     name: 'Inky', locked: true },
    { id: 'fuzz',     name: 'Fuzz', locked: true },
    { id: 'pip',      name: 'Pip',  locked: true }
  ];
  const PROPS = ['rocket', 'treasure', 'crown', 'balloons', 'rainbow', 'flower', 'tree', 'ball', 'cake', 'moon', 'car', 'ufo'];
  const GUESTS = ['bunny', 'bear', 'frog', 'owl', 'mouse', 'piggy', 'duck', 'kitty'];
  const TOPPINGS = [
    { id: 'butter',    name: 'Butter',     color: '#ffd23f' },
    { id: 'caramel',   name: 'Caramel',    color: '#c97a2b' },
    { id: 'chocolate', name: 'Chocolate',  color: '#6b3a1f' },
    { id: 'rainbow',   name: 'Rainbow',    color: '#ff5fa2' },
    { id: 'cheese',    name: 'Cheese',     color: '#ff9f1c' }
  ];
  const CANDIES = [
    { id: 'bears', name: 'Gummy bears' }, { id: 'drops', name: 'Chocolate drops' },
    { id: 'lolly', name: 'Lollipop' },    { id: 'worms', name: 'Sour worms' },
    { id: 'stars', name: 'Star candy' },  { id: 'beans', name: 'Jelly beans' }
  ];
  const FLAVORS = [
    { id: 'cherry', name: 'Cherry',     color: '#e8273f' },
    { id: 'berry',  name: 'Blue berry', color: '#2f8cff' },
    { id: 'lime',   name: 'Lime',       color: '#5ed34a' },
    { id: 'orange', name: 'Orange',     color: '#ff9a1a' },
    { id: 'grape',  name: 'Grape',      color: '#9b4dd6' },
    { id: 'cola',   name: 'Cola',       color: '#6e3b1e' }
  ];
  const FOODS = [
    { id: 'pretzel', name: 'Pretzel' }, { id: 'nachos', name: 'Nachos' },
    { id: 'hotdog', name: 'Hot dog' },  { id: 'pizza', name: 'Pizza slice' }
  ];
  const SAUCES = [
    { id: 'ketchup', color: '#d7263d' }, { id: 'mustard', color: '#f6c90e' }, { id: 'cheese', color: '#ff9f1c' }
  ];
  const FRUITS = ['orange', 'lemon', 'cherry', 'strawberry'];

  /* ---------------- Drawing helpers ---------------- */
  const S = (vb, body, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra || ''}>${body}</svg>`;
  const OLw = w => `stroke="#3a2340" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const OL = OLw(4);
  function eyes(x1, x2, y, r, iris) {
    iris = iris || '#3a2340';
    const e = x => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${OL}/><circle cx="${x + r * 0.15}" cy="${y + r * 0.1}" r="${r * 0.55}" fill="${iris}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#fff"/>`;
    return e(x1) + e(x2);
  }
  const smile = (cx, cy, w) => `<path d="M${cx - w} ${cy} Q${cx} ${cy + w * 0.9} ${cx + w} ${cy}" fill="none" ${OL}/>`;
  const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="9" ry="6" fill="#ff8fb3" opacity=".7"/><ellipse cx="${x2}" cy="${y}" rx="9" ry="6" fill="#ff8fb3" opacity=".7"/>`;
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".45"/>`;

  /* ---------------- Movie stars ---------------- */
  const STAR_SVG = {
    robo: S('0 0 200 200', `
      <line x1="100" y1="30" x2="100" y2="12" ${OL}/><circle cx="100" cy="10" r="8" fill="#ff5fa2" ${OL}/>
      <rect x="44" y="108" width="18" height="44" rx="9" fill="#7fa8d6" ${OL}/><rect x="138" y="108" width="18" height="44" rx="9" fill="#7fa8d6" ${OL}/>
      <rect x="72" y="160" width="20" height="26" rx="6" fill="#5d86b6" ${OL}/><rect x="108" y="160" width="20" height="26" rx="6" fill="#5d86b6" ${OL}/>
      <rect x="60" y="100" width="80" height="66" rx="14" fill="#9fc4e8" ${OL}/>
      <path d="M100 145 l-10 -10 a6 6 0 0 1 10 -7 a6 6 0 0 1 10 7z" fill="#ff5fa2"/>
      <rect x="46" y="28" width="108" height="76" rx="20" fill="#b8d6f2" ${OL}/>
      <rect x="58" y="40" width="84" height="52" rx="12" fill="#22324f"/>
      <circle cx="82" cy="62" r="9" fill="#5ff2ff"/><circle cx="118" cy="62" r="9" fill="#5ff2ff"/>
      <path d="M86 78 Q100 88 114 78" fill="none" stroke="#5ff2ff" stroke-width="4" stroke-linecap="round"/>
      ${shine(70, 36, 14, 5)}`),
    drako: S('0 0 200 200', `
      <path d="M60 95 L14 50 L30 100 L10 110 L52 125z" fill="#b57bff" ${OL}/><path d="M140 95 L186 50 L170 100 L190 110 L148 125z" fill="#b57bff" ${OL}/>
      <path d="M140 150 Q190 160 180 120 Q176 140 150 135z" fill="#4cc96b" ${OL}/>
      <ellipse cx="100" cy="135" rx="48" ry="45" fill="#4cc96b" ${OL}/>
      <ellipse cx="100" cy="145" rx="30" ry="30" fill="#ffe07a"/>
      <ellipse cx="78" cy="180" rx="16" ry="10" fill="#3aa956" ${OL}/><ellipse cx="122" cy="180" rx="16" ry="10" fill="#3aa956" ${OL}/>
      <path d="M68 40 L62 14 L82 34z" fill="#fff3c4" ${OL}/><path d="M132 40 L138 14 L118 34z" fill="#fff3c4" ${OL}/>
      <circle cx="100" cy="68" r="44" fill="#5ad97a" ${OL}/>
      ${eyes(82, 118, 62, 12)}
      <ellipse cx="100" cy="86" rx="20" ry="12" fill="#74e695"/><circle cx="93" cy="84" r="2.5" fill="#3a2340"/><circle cx="107" cy="84" r="2.5" fill="#3a2340"/>
      ${smile(100, 92, 12)}${cheeks(70, 130, 80)}`),
    whiskers: S('0 0 200 200', `
      <path d="M70 92 L40 182 L160 182 L130 92z" fill="#e63946" ${OL}/>
      <ellipse cx="100" cy="140" rx="36" ry="40" fill="#ffa23a" ${OL}/>
      <ellipse cx="100" cy="148" rx="20" ry="24" fill="#fff1dc"/>
      <path d="M100 122 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1z" fill="#ffd23f" ${OLw(2)}/>
      <ellipse cx="82" cy="182" rx="14" ry="9" fill="#ffa23a" ${OL}/><ellipse cx="118" cy="182" rx="14" ry="9" fill="#ffa23a" ${OL}/>
      <path d="M58 52 L56 12 L88 36z" fill="#ffa23a" ${OL}/><path d="M142 52 L144 12 L112 36z" fill="#ffa23a" ${OL}/>
      <path d="M62 44 L62 22 L80 36z" fill="#ffc3d6"/><path d="M138 44 L138 22 L120 36z" fill="#ffc3d6"/>
      <circle cx="100" cy="66" r="44" fill="#ffb14e" ${OL}/>
      <path d="M86 30 L100 46 L114 30" fill="none" stroke="#e8892a" stroke-width="5" stroke-linecap="round"/>
      ${eyes(82, 118, 62, 12, '#2f9e44')}
      <path d="M95 80 L105 80 L100 86z" fill="#ff5fa2"/>
      <path d="M90 90 Q100 98 110 90" fill="none" ${OL}/>
      <path d="M56 78 L30 72 M56 86 L30 90 M144 78 L170 72 M144 86 L170 90" ${OLw(3)}/>`),
    astro: S('0 0 200 200', `
      <rect x="40" y="96" width="120" height="60" rx="18" fill="#c7d2e3" ${OL}/>
      <rect x="62" y="100" width="76" height="72" rx="20" fill="#ffffff" ${OL}/>
      <rect x="62" y="128" width="76" height="10" fill="#ff8c42"/>
      <circle cx="100" cy="116" r="7" fill="#4dabf7" ${OLw(2)}/>
      <rect x="44" y="112" width="20" height="46" rx="10" fill="#fff" ${OL}/><rect x="136" y="112" width="20" height="46" rx="10" fill="#fff" ${OL}/>
      <rect x="70" y="166" width="24" height="24" rx="8" fill="#fff" ${OL}/><rect x="106" y="166" width="24" height="24" rx="8" fill="#fff" ${OL}/>
      <circle cx="100" cy="60" r="50" fill="#ffffff" ${OL}/>
      <circle cx="100" cy="62" r="38" fill="#bfe6ff" ${OLw(3)}/>
      <circle cx="100" cy="66" r="28" fill="#c98b5e"/>
      <path d="M74 56 Q100 30 126 56 Q112 46 100 50 Q88 46 74 56z" fill="#3a2340"/>
      ${eyes(90, 110, 66, 6)}${smile(100, 78, 8)}${cheeks(82, 118, 74)}
      ${shine(82, 40, 14, 7)}`),
    stomp: S('0 0 200 200', `
      <path d="M140 140 Q196 150 192 104 Q180 132 146 120z" fill="#9b6bff" ${OL}/>
      <path d="M58 62 l-10 -14 18 2z M54 90 l-16 -6 14 -10z M60 118 l-16 0 10 -14z" fill="#ffd23f" ${OLw(3)}/>
      <ellipse cx="100" cy="132" rx="50" ry="48" fill="#a77bff" ${OL}/>
      <ellipse cx="108" cy="140" rx="30" ry="32" fill="#e0ccff"/>
      <ellipse cx="74" cy="182" rx="20" ry="11" fill="#8b5cf6" ${OL}/><ellipse cx="128" cy="182" rx="20" ry="11" fill="#8b5cf6" ${OL}/>
      <path d="M136 118 q14 2 12 12" fill="none" ${OL}/><path d="M74 118 q-12 2 -10 12" fill="none" ${OL}/>
      <ellipse cx="108" cy="64" rx="52" ry="42" fill="#b28cff" ${OL}/>
      ${eyes(94, 128, 52, 11)}
      <path d="M78 80 Q110 104 150 76" fill="#fff" ${OL}/>
      <path d="M92 84 l4 7 4 -6 M112 88 l4 6 4 -7" fill="none" ${OLw(2)}/>
      <circle cx="150" cy="64" r="2.5" fill="#3a2340"/><circle cx="158" cy="62" r="2.5" fill="#3a2340"/>`),
    sparkle: S('0 0 200 200', `
      <path d="M132 120 Q176 110 170 160 Q160 140 146 150 Q150 130 132 132z" fill="#b57bff" ${OL}/>
      <ellipse cx="104" cy="132" rx="46" ry="34" fill="#fff7fb" ${OL}/>
      <rect x="70" y="150" width="14" height="38" rx="7" fill="#fff7fb" ${OL}/><rect x="122" y="150" width="14" height="38" rx="7" fill="#fff7fb" ${OL}/>
      <rect x="70" y="178" width="14" height="10" rx="4" fill="#ff8fc8"/><rect x="122" y="178" width="14" height="10" rx="4" fill="#ff8fc8"/>
      <path d="M86 16 L100 0 L104 30z" fill="#ffd23f" ${OL}/>
      <path d="M118 28 Q150 30 146 74 Q138 54 128 56 Q140 40 118 40z" fill="#ff5fa2" ${OLw(3)}/>
      <path d="M118 40 Q146 50 140 90 Q130 70 122 74z" fill="#4dabf7" ${OLw(3)}/>
      <ellipse cx="96" cy="68" rx="42" ry="40" fill="#fff7fb" ${OL}/>
      <ellipse cx="84" cy="90" rx="24" ry="16" fill="#ffd9ec"/>
      <circle cx="76" cy="90" r="3" fill="#3a2340"/><circle cx="92" cy="90" r="3" fill="#3a2340"/>
      ${eyes(84, 116, 60, 11, '#7b2ff7')}
      <path d="M78 102 Q86 108 94 102" fill="none" ${OLw(3)}/>${cheeks(70, 126, 76)}`),
    boo: S('0 0 200 200', `
      <path d="M40 180 L40 90 Q40 24 100 24 Q160 24 160 90 L160 180 L140 166 L120 182 L100 166 L80 182 L60 166z" fill="#fbfbff" ${OL}/>
      <path d="M40 110 Q20 100 22 120 Q30 126 42 124" fill="#fbfbff" ${OL}/><path d="M160 110 Q180 100 178 120 Q170 126 158 124" fill="#fbfbff" ${OL}/>
      <ellipse cx="82" cy="84" rx="11" ry="15" fill="#3a2340"/><ellipse cx="118" cy="84" rx="11" ry="15" fill="#3a2340"/>
      <circle cx="85" cy="79" r="4" fill="#fff"/><circle cx="121" cy="79" r="4" fill="#fff"/>
      <ellipse cx="100" cy="114" rx="10" ry="8" fill="#ff7aa8" ${OLw(3)}/>${cheeks(68, 132, 104)}
      ${shine(76, 44, 16, 7)}`),
    inky: S('0 0 200 200', `
      ${[30, 58, 86, 114, 142, 170].map((x, i) => `<path d="M${x < 100 ? x + 20 : x - 20} 120 Q${x} 160 ${x + (i % 2 ? 14 : -14)} 180 Q${x + (i % 2 ? 22 : -22)} 186 ${x + (i % 2 ? 18 : -18)} 172" fill="none" stroke="#3a2340" stroke-width="22" stroke-linecap="round"/><path d="M${x < 100 ? x + 20 : x - 20} 120 Q${x} 160 ${x + (i % 2 ? 14 : -14)} 180 Q${x + (i % 2 ? 22 : -22)} 186 ${x + (i % 2 ? 18 : -18)} 172" fill="none" stroke="#ff7eb6" stroke-width="15" stroke-linecap="round"/>`).join('')}
      <ellipse cx="100" cy="84" rx="62" ry="58" fill="#ff8cc0" ${OL}/>
      <circle cx="70" cy="56" r="8" fill="#ffb3d6"/><circle cx="132" cy="48" r="6" fill="#ffb3d6"/>
      ${eyes(80, 120, 86, 13)}${smile(100, 108, 12)}${cheeks(62, 138, 104)}
      <path d="M100 30 l-22 -14 2 26z M100 30 l22 -14 -2 26z" fill="#4dabf7" ${OLw(3)}/><circle cx="100" cy="30" r="7" fill="#4dabf7" ${OLw(3)}/>`),
    fuzz: S('0 0 200 200', `
      <path d="M100 26 ${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? 72 : 82; return `L${(100 + Math.cos(a) * r).toFixed(1)} ${(108 + Math.sin(a) * r).toFixed(1)}`; }).join(' ')}z" fill="#2ec4b6" ${OL}/>
      <path d="M100 30 L92 4 L112 26z" fill="#ffd23f" ${OL}/>
      <ellipse cx="74" cy="186" rx="16" ry="9" fill="#1fa396" ${OL}/><ellipse cx="126" cy="186" rx="16" ry="9" fill="#1fa396" ${OL}/>
      ${eyes(78, 122, 92, 15, '#7b2ff7')}
      <path d="M72 124 Q100 150 128 124z" fill="#3a2340" ${OL}/>
      <path d="M84 128 l5 9 5 -7z M106 130 l5 7 5 -9z" fill="#fff"/>
      ${cheeks(58, 142, 118)}`),
    pip: S('0 0 200 200', `
      <ellipse cx="100" cy="112" rx="58" ry="72" fill="#2c3550" ${OL}/>
      <ellipse cx="100" cy="128" rx="40" ry="52" fill="#fff"/>
      <path d="M46 100 Q24 130 40 150 Q50 130 58 120z" fill="#2c3550" ${OL}/><path d="M154 100 Q176 130 160 150 Q150 130 142 120z" fill="#2c3550" ${OL}/>
      <path d="M58 96 Q100 116 142 96 L142 110 Q100 130 58 110z" fill="#e63946" ${OL}/><path d="M126 108 L136 140 L120 140z" fill="#e63946" ${OL}/>
      ${eyes(84, 116, 64, 11)}
      <path d="M90 80 L110 80 L100 94z" fill="#ff9f1c" ${OLw(3)}/>${cheeks(70, 130, 84)}
      <ellipse cx="80" cy="184" rx="16" ry="8" fill="#ff9f1c" ${OL}/><ellipse cx="120" cy="184" rx="16" ry="8" fill="#ff9f1c" ${OL}/>`)
  };

  /* ---------------- Audience guests, seen from behind ---------------- */
  function guestBack(color, ears, extra) {
    return S('0 0 200 200', `
      <path d="M30 200 Q30 140 100 140 Q170 140 170 200z" fill="${color}" ${OL}/>
      ${ears}
      <circle cx="100" cy="94" r="56" fill="${color}" ${OL}/>
      ${extra || ''}${shine(80, 66, 18, 9)}`);
  }
  const GUEST_SVG = {
    bunny: guestBack('#f2e6ff', `<ellipse cx="76" cy="34" rx="15" ry="40" fill="#f2e6ff" ${OL}/><ellipse cx="124" cy="34" rx="15" ry="40" fill="#f2e6ff" ${OL}/>`, '<circle cx="100" cy="160" r="12" fill="#fff" stroke="#3a2340" stroke-width="3"/>'),
    bear:  guestBack('#b07a4f', `<circle cx="56" cy="50" r="20" fill="#b07a4f" ${OL}/><circle cx="144" cy="50" r="20" fill="#b07a4f" ${OL}/>`),
    frog:  guestBack('#6fd36f', `<circle cx="70" cy="46" r="22" fill="#6fd36f" ${OL}/><circle cx="130" cy="46" r="22" fill="#6fd36f" ${OL}/>`),
    owl:   guestBack('#a68a64', `<path d="M52 60 L50 20 L80 46z" fill="#a68a64" ${OL}/><path d="M148 60 L150 20 L120 46z" fill="#a68a64" ${OL}/>`, '<path d="M70 110 q10 10 20 0 q10 10 20 0 q10 10 20 0" fill="none" stroke="#7d6646" stroke-width="4"/>'),
    mouse: guestBack('#b9bccb', `<circle cx="50" cy="56" r="28" fill="#b9bccb" ${OL}/><circle cx="150" cy="56" r="28" fill="#b9bccb" ${OL}/>`),
    piggy: guestBack('#ffb6c8', `<path d="M58 64 L56 34 L84 50z" fill="#ffb6c8" ${OL}/><path d="M142 64 L144 34 L116 50z" fill="#ffb6c8" ${OL}/>`, '<path d="M100 170 q8 -10 0 -16 q-8 6 4 12" fill="none" stroke="#3a2340" stroke-width="3"/>'),
    duck:  guestBack('#ffe066', `<path d="M100 40 q-10 -26 6 -30 q-2 14 8 18" fill="#ffe066" ${OL}/>`),
    kitty: guestBack('#9aa4b8', `<path d="M56 64 L52 22 L88 46z" fill="#9aa4b8" ${OL}/><path d="M144 64 L148 22 L112 46z" fill="#9aa4b8" ${OL}/>`, '<path d="M70 70 q30 -14 60 0" fill="none" stroke="#6d7790" stroke-width="5"/>')
  };

  /* ---------------- Story props ---------------- */
  const PROP_SVG = {
    rocket: S('0 0 200 200', `<path d="M70 150 L50 182 L82 168z M130 150 L150 182 L118 168z" fill="#e63946" ${OL}/><path d="M100 14 Q140 60 130 160 L70 160 Q60 60 100 14z" fill="#f1f3f8" ${OL}/><circle cx="100" cy="90" r="16" fill="#4dabf7" ${OL}/><path d="M86 160 L100 194 L114 160z" fill="#ffd23f" ${OL}/><path d="M80 40 Q100 30 120 40" fill="none" stroke="#e63946" stroke-width="10"/>`),
    treasure: S('0 0 200 200', `<rect x="30" y="94" width="140" height="80" rx="8" fill="#b06b2b" ${OL}/><path d="M30 94 Q30 44 100 44 Q170 44 170 94z" fill="#c97a2b" ${OL}/><circle cx="70" cy="72" r="10" fill="#ffd23f"/><circle cx="96" cy="64" r="12" fill="#ffd23f"/><circle cx="126" cy="72" r="10" fill="#ffd23f"/><rect x="28" y="88" width="144" height="14" fill="#ffd23f" ${OL}/><rect x="88" y="104" width="24" height="28" rx="4" fill="#ffd23f" ${OL}/><path d="M60 50 l6 -12 6 12z" fill="#ff5fa2"/>`),
    crown: S('0 0 200 200', `<path d="M30 150 L22 60 L66 100 L100 40 L134 100 L178 60 L170 150z" fill="#ffd23f" ${OL}/><rect x="30" y="140" width="140" height="26" rx="6" fill="#ffb703" ${OL}/><circle cx="100" cy="112" r="10" fill="#e63946" ${OLw(3)}/><circle cx="62" cy="120" r="7" fill="#4dabf7"/><circle cx="138" cy="120" r="7" fill="#5ed34a"/>`),
    balloons: S('0 0 200 200', `<path d="M70 100 Q90 150 100 196 M130 96 Q110 150 100 196 M100 80 L100 196" fill="none" stroke="#3a2340" stroke-width="3"/><ellipse cx="66" cy="66" rx="34" ry="40" fill="#ff5fa2" ${OL}/><ellipse cx="134" cy="62" rx="34" ry="40" fill="#4dabf7" ${OL}/><ellipse cx="100" cy="44" rx="34" ry="40" fill="#ffd23f" ${OL}/>${shine(90, 26, 8, 12)}`),
    rainbow: S('0 0 200 200', `${['#e63946', '#ff9f1c', '#ffd23f', '#5ed34a', '#4dabf7', '#9b4dd6'].map((c, i) => `<path d="M${14 + i * 12} 150 A${86 - i * 12} ${86 - i * 12} 0 0 1 ${186 - i * 12} 150" fill="none" stroke="${c}" stroke-width="13"/>`).join('')}<ellipse cx="34" cy="154" rx="30" ry="18" fill="#fff" ${OL}/><ellipse cx="166" cy="154" rx="30" ry="18" fill="#fff" ${OL}/>`),
    flower: S('0 0 200 200', `<path d="M100 110 L100 192" stroke="#2f9e44" stroke-width="10"/><ellipse cx="76" cy="160" rx="22" ry="10" fill="#5ed34a" ${OL} transform="rotate(-30 76 160)"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="100" cy="56" rx="22" ry="34" fill="#ff7eb6" ${OL} transform="rotate(${a} 100 90)"/>`).join('')}<circle cx="100" cy="90" r="22" fill="#ffd23f" ${OL}/>`),
    tree: S('0 0 200 200', `<rect x="84" y="120" width="32" height="72" rx="8" fill="#9c6644" ${OL}/><circle cx="100" cy="80" r="62" fill="#4cc96b" ${OL}/><circle cx="70" cy="70" r="10" fill="#e63946"/><circle cx="124" cy="96" r="10" fill="#e63946"/><circle cx="112" cy="50" r="10" fill="#e63946"/>`),
    ball: S('0 0 200 200', `<circle cx="100" cy="100" r="80" fill="#fff" ${OL}/><path d="M100 20 Q60 100 100 180" fill="none" stroke="#e63946" stroke-width="22"/><path d="M100 20 Q140 100 100 180" fill="none" stroke="#4dabf7" stroke-width="22"/><path d="M22 90 Q100 120 178 90" fill="none" stroke="#ffd23f" stroke-width="22"/><circle cx="100" cy="100" r="80" fill="none" ${OL}/>`),
    cake: S('0 0 200 200', `<rect x="36" y="100" width="128" height="80" rx="12" fill="#ffc3d6" ${OL}/><path d="M36 120 q16 16 32 0 q16 16 32 0 q16 16 32 0 q16 16 32 0" fill="#fff" ${OLw(3)}/><rect x="94" y="54" width="12" height="46" fill="#4dabf7" ${OLw(3)}/><path d="M100 30 q12 14 0 24 q-12 -10 0 -24z" fill="#ffb703" ${OLw(3)}/><circle cx="64" cy="150" r="6" fill="#e63946"/><circle cx="100" cy="158" r="6" fill="#5ed34a"/><circle cx="136" cy="150" r="6" fill="#9b4dd6"/>`),
    moon: S('0 0 200 200', `<path d="M130 20 A84 84 0 1 0 170 150 A64 64 0 1 1 130 20z" fill="#ffe58a" ${OL}/><circle cx="80" cy="110" r="10" fill="#f5cf55"/><circle cx="104" cy="150" r="7" fill="#f5cf55"/>`),
    car: S('0 0 200 200', `<path d="M20 140 L20 110 Q22 96 40 94 L64 64 Q72 56 86 56 L130 56 Q144 56 152 70 L166 94 Q182 98 182 112 L182 140z" fill="#ff5fa2" ${OL}/><path d="M72 92 L86 68 L108 68 L108 92z M118 92 L118 68 L136 68 L150 92z" fill="#bfe6ff" ${OLw(3)}/><circle cx="58" cy="146" r="20" fill="#3a2340"/><circle cx="58" cy="146" r="8" fill="#ccc"/><circle cx="146" cy="146" r="20" fill="#3a2340"/><circle cx="146" cy="146" r="8" fill="#ccc"/><circle cx="176" cy="118" r="6" fill="#ffd23f"/>`),
    ufo: S('0 0 200 200', `<path d="M70 120 L40 190 L160 190 L130 120z" fill="#fff7a8" opacity=".6"/><ellipse cx="100" cy="74" rx="40" ry="34" fill="#bfe6ff" ${OL}/><ellipse cx="100" cy="104" rx="88" ry="26" fill="#a0a8c0" ${OL}/>${[40, 70, 100, 130, 160].map(x => `<circle cx="${x}" cy="106" r="6" fill="#ffd23f"/>`).join('')}<circle cx="100" cy="74" r="12" fill="#5ed34a" ${OLw(3)}/>`)
  };

  /* ---------------- Worlds (scene backdrops) ---------------- */
  const W = body => S('0 0 1600 900', body, 'preserveAspectRatio="xMidYMid slice"');
  const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  function dots(n, seed, color, w, h, rmax) {
    let s = seed, out = '';
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) out += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(1 + rnd() * rmax).toFixed(1)}" fill="${color}"/>`;
    return out;
  }
  const WORLD_SVG = {
    space: W(`${grad('g', '#0b0f3a', '#3a1c6e')}<rect width="1600" height="900" fill="url(#g)"/>${dots(140, 3, '#fff', 1600, 700, 3)}
      <circle cx="1280" cy="200" r="110" fill="#ff8c42"/><ellipse cx="1280" cy="200" rx="190" ry="36" fill="none" stroke="#ffd23f" stroke-width="16" transform="rotate(-14 1280 200)"/>
      <circle cx="260" cy="170" r="50" fill="#5ed3f3"/><circle cx="244" cy="160" r="12" fill="#3fb3d3"/>
      <path d="M0 720 Q400 640 800 700 T1600 690 L1600 900 L0 900z" fill="#a0a8c0"/><ellipse cx="420" cy="800" rx="90" ry="26" fill="#8a91a8"/><ellipse cx="1180" cy="780" rx="120" ry="30" fill="#8a91a8"/>`),
    ocean: W(`${grad('g', '#5fd3f3', '#0a5aa8')}<rect width="1600" height="900" fill="url(#g)"/>
      <path d="M300 0 L200 700 L380 700z M900 0 L820 700 L980 700z M1350 0 L1300 700 L1450 700z" fill="#fff" opacity=".12"/>
      <path d="M0 760 Q400 700 800 750 T1600 740 L1600 900 L0 900z" fill="#f4d58d"/>
      ${[120, 260, 1380, 1500].map(x => `<path d="M${x} 790 Q${x - 40} 650 ${x} 560 Q${x + 40} 650 ${x} 790" fill="none" stroke="#2f9e44" stroke-width="22" stroke-linecap="round"/>`).join('')}
      <path d="M560 790 q-30 -60 0 -100 q20 30 30 -10 q30 40 0 110z" fill="#ff7eb6"/><path d="M1080 780 q-20 -80 20 -110 q10 50 40 20 q10 60 -20 90z" fill="#ff9f1c"/>
      ${dots(40, 7, 'rgba(255,255,255,.55)', 1600, 700, 10)}`),
    castle: W(`${grad('g', '#ffd6ef', '#b8c6ff')}<rect width="1600" height="900" fill="url(#g)"/>
      <circle cx="1350" cy="150" r="70" fill="#fff6a8"/>
      <path d="M0 640 Q300 520 700 600 T1600 560 L1600 900 L0 900z" fill="#7bd389"/>
      <g transform="translate(560 170)"><rect x="80" y="140" width="320" height="300" fill="#f1e4ff" stroke="#9b7bd1" stroke-width="8"/>
      <rect x="0" y="80" width="110" height="360" fill="#e7d4ff" stroke="#9b7bd1" stroke-width="8"/><rect x="370" y="80" width="110" height="360" fill="#e7d4ff" stroke="#9b7bd1" stroke-width="8"/>
      <path d="M-10 80 L55 -20 L120 80z M360 80 L425 -20 L490 80z" fill="#ff7eb6" stroke="#9b7bd1" stroke-width="8"/>
      <path d="M190 440 L190 340 Q240 290 290 340 L290 440z" fill="#9b6b4a"/><path d="M55 -20 L55 -70 L95 -55 L55 -40" fill="#ffd23f"/><path d="M425 -20 L425 -70 L465 -55 L425 -40" fill="#ffd23f"/></g>
      <path d="M0 760 Q500 700 900 760 T1600 740 L1600 900 L0 900z" fill="#5ec26f"/>`),
    jungle: W(`${grad('g', '#bff0c6', '#3aa956')}<rect width="1600" height="900" fill="url(#g)"/>
      ${[100, 420, 1150, 1450].map(x => `<rect x="${x}" y="200" width="60" height="600" fill="#8b5a2b"/><circle cx="${x + 30}" cy="200" r="150" fill="#2f9e44"/>`).join('')}
      ${[300, 800, 1300].map(x => `<path d="M${x} 0 Q${x + 40} 200 ${x - 20} 380" fill="none" stroke="#2b8a3e" stroke-width="14"/>`).join('')}
      <path d="M0 740 Q400 680 800 740 T1600 720 L1600 900 L0 900z" fill="#6b8e23"/>
      ${[0, 1].map(i => `<path d="M${i ? 1500 : 60} 900 Q${i ? 1350 : 220} 640 ${i ? 1250 : 330} 700 Q${i ? 1380 : 200} 760 ${i ? 1460 : 120} 900z" fill="#40c057"/>`).join('')}`),
    snow: W(`${grad('g', '#cfe8ff', '#eef6ff')}<rect width="1600" height="900" fill="url(#g)"/>
      <path d="M0 520 L300 220 L560 480 L860 160 L1200 500 L1400 320 L1600 480 L1600 900 L0 900z" fill="#b6cde8"/>
      <path d="M240 280 L300 220 L360 280 L330 270 L300 290z M800 220 L860 160 L920 220 L890 210 L860 230z" fill="#fff"/>
      <path d="M0 700 Q400 620 800 690 T1600 670 L1600 900 L0 900z" fill="#ffffff"/>
      ${[150, 360, 1250, 1460].map(x => `<path d="M${x} 560 L${x - 70} 720 L${x + 70} 720z M${x} 500 L${x - 55} 640 L${x + 55} 640z" fill="#2f9e44"/>`).join('')}
      ${dots(70, 11, '#fff', 1600, 700, 6)}`),
    dino: W(`${grad('g', '#ffb36b', '#ffe8a8')}<rect width="1600" height="900" fill="url(#g)"/>
      <path d="M900 600 L1130 200 L1200 200 L1430 600z" fill="#8d5a3b"/><path d="M1130 200 Q1165 230 1200 200 L1180 260 Q1165 240 1150 260z" fill="#ff5a36"/>
      <circle cx="1170" cy="130" r="50" fill="#bbb" opacity=".7"/><circle cx="1220" cy="70" r="40" fill="#ccc" opacity=".6"/>
      <path d="M0 700 Q400 640 800 700 T1600 690 L1600 900 L0 900z" fill="#d9a066"/>
      ${[150, 520, 1500].map(x => `<rect x="${x}" y="430" width="30" height="300" fill="#8b5a2b"/>${[-60, -20, 20, 60].map(a => `<ellipse cx="${x + 15}" cy="430" rx="110" ry="24" fill="#40c057" transform="rotate(${a} ${x + 15} 430)"/>`).join('')}`).join('')}`),
    city: W(`${grad('g', '#151a4a', '#5a3f9e')}<rect width="1600" height="900" fill="url(#g)"/>${dots(60, 5, '#fff', 1600, 400, 2)}
      <circle cx="1350" cy="140" r="60" fill="#fff6c8"/>
      ${[[0, 380, 180], [170, 260, 150], [310, 420, 200], [500, 300, 160], [650, 200, 220], [860, 340, 170], [1020, 240, 190], [1200, 400, 160], [1350, 300, 250]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${900 - y}" fill="#2c2f63"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${x + 20 + (i % 3) * (w / 3.4)}" y="${y + 30 + Math.floor(i / 3) * 60}" width="24" height="30" fill="${i % 4 ? '#ffd23f' : '#4a4f8a'}"/>`).join('')}`).join('')}
      <rect x="0" y="760" width="1600" height="140" fill="#3b3b4f"/><rect x="0" y="820" width="1600" height="10" fill="#ffd23f" stroke-dasharray="60 40"/>`),
    sky: W(`${grad('g', '#ffd6f0', '#a8e6ff')}<rect width="1600" height="900" fill="url(#g)"/>
      ${['#e63946', '#ff9f1c', '#ffd23f', '#5ed34a', '#4dabf7', '#9b4dd6'].map((c, i) => `<path d="M${200 + i * 26} 700 A${600 - i * 26} ${600 - i * 26} 0 0 1 ${1400 - i * 26} 700" fill="none" stroke="${c}" stroke-width="26" opacity=".75"/>`).join('')}
      ${[[200, 300], [1300, 220], [700, 160]].map(([x, y]) => `<g fill="#fff"><circle cx="${x}" cy="${y}" r="60"/><circle cx="${x + 70}" cy="${y - 20}" r="70"/><circle cx="${x + 140}" cy="${y}" r="56"/></g>`).join('')}
      <path d="M0 740 Q120 660 260 720 Q400 640 560 720 Q720 650 880 720 Q1040 640 1200 720 Q1360 650 1600 720 L1600 900 L0 900z" fill="#ffffff"/>`)
  };

  /* ---------------- Snack stand ---------------- */
  const BUCKET_BODY = `<path d="M44 92 L64 196 L136 196 L156 92z" fill="#fff" ${OL}/>
      <path d="M58 92 L72 196 L88 196 L80 92z M104 92 L104 196 L120 196 L126 92z" fill="#e63946"/>
      <path d="M150 92 L136 196 M44 92 L64 196" fill="none" ${OL}/><rect x="38" y="84" width="124" height="14" rx="5" fill="#e63946" ${OL}/>`;
  const pile = (fill, drizzle) => {
    let s = 21, out = '';
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) {
      const x = 52 + rnd() * 96, y = 44 + rnd() * 44 + Math.abs(x - 100) * 0.35;
      out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(12 + rnd() * 6).toFixed(0)}" fill="${fill}" stroke="#d9b26a" stroke-width="2"/>`;
    }
    return out + (drizzle || '');
  };
  const drizzle = (c, sprinkles) => sprinkles
    ? Array.from({ length: 22 }, (_, i) => `<rect x="${55 + (i * 37) % 92}" y="${46 + (i * 23) % 44}" width="10" height="4" rx="2" fill="${['#ff5fa2', '#4dabf7', '#5ed34a', '#ffd23f', '#9b4dd6'][i % 5]}" transform="rotate(${(i * 47) % 180} ${60 + (i * 37) % 92} ${48 + (i * 23) % 44})"/>`).join('')
    : `<path d="M54 60 Q70 80 84 56 Q98 84 112 54 Q126 86 146 60" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M60 80 Q78 96 96 74 Q116 98 140 78" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
  const POPCORN = {
    plain: '#fff8e1', butter: '#fff1a8', caramel: '#f3c27a', chocolate: '#fff1dc', rainbow: '#fff8e1', cheese: '#ffd27a'
  };
  const SNACK_SVG = {
    'bucket-empty': S('0 0 200 200', BUCKET_BODY),
    'popcorn-plain': S('0 0 200 200', pile(POPCORN.plain) + BUCKET_BODY),
    'popcorn-butter': S('0 0 200 200', pile(POPCORN.butter, drizzle('#ffd23f')) + BUCKET_BODY),
    'popcorn-caramel': S('0 0 200 200', pile(POPCORN.caramel, drizzle('#b8651f')) + BUCKET_BODY),
    'popcorn-chocolate': S('0 0 200 200', pile(POPCORN.chocolate, drizzle('#6b3a1f')) + BUCKET_BODY),
    'popcorn-rainbow': S('0 0 200 200', pile(POPCORN.rainbow, drizzle(null, true)) + BUCKET_BODY),
    'popcorn-cheese': S('0 0 200 200', pile(POPCORN.cheese, drizzle('#ff9f1c')) + BUCKET_BODY),
    'popcorn-piece': S('0 0 100 100', `<circle cx="40" cy="45" r="22" fill="#fff8e1" stroke="#d9b26a" stroke-width="3"/><circle cx="62" cy="40" r="20" fill="#fff8e1" stroke="#d9b26a" stroke-width="3"/><circle cx="52" cy="62" r="20" fill="#fff8e1" stroke="#d9b26a" stroke-width="3"/><circle cx="52" cy="50" r="6" fill="#e0a84a"/>`),
    'popcorn-machine': S('0 0 400 600', `<rect x="40" y="50" width="320" height="340" rx="16" fill="#e63946" ${OL}/>
      <rect x="62" y="84" width="276" height="276" rx="10" fill="#fdf6e3" opacity=".9" ${OL}/>
      <path d="M40 50 L80 12 L320 12 L360 50z" fill="#ffd23f" ${OL}/><rect x="170" y="88" width="60" height="24" rx="8" fill="#9aa4b8" ${OL}/>
      <rect x="60" y="390" width="280" height="150" rx="10" fill="#c1121f" ${OL}/><rect x="90" y="420" width="220" height="80" rx="8" fill="#ffd23f" ${OL}/>
      <circle cx="100" cy="566" r="24" fill="#3a2340"/><circle cx="300" cy="566" r="24" fill="#3a2340"/>
      ${shine(110, 116, 30, 10)}`),
    'candy-box': S('0 0 200 200', `<path d="M30 70 L50 190 L150 190 L170 70z" fill="#4dabf7" ${OL}/><path d="M48 70 L62 190 M80 70 L86 190 M120 70 L114 190 M152 70 L138 190" stroke="#fff" stroke-width="10"/><path d="M30 70 L50 190 L150 190 L170 70z" fill="none" ${OL}/><rect x="24" y="62" width="152" height="14" rx="5" fill="#ffd23f" ${OL}/>`),
    'candy-jar': S('0 0 200 200', `<rect x="50" y="22" width="100" height="22" rx="8" fill="#ff5fa2" ${OL}/><path d="M56 44 Q30 60 30 110 L30 170 Q30 192 60 192 L140 192 Q170 192 170 170 L170 110 Q170 60 144 44z" fill="#e8f6ff" opacity=".75" ${OL}/>${shine(60, 90, 8, 40)}`),
    'candy-bears': S('0 0 100 100', `<circle cx="36" cy="26" r="11" fill="#ff5a5f" stroke="#a61e2b" stroke-width="3"/><circle cx="64" cy="26" r="11" fill="#ff5a5f" stroke="#a61e2b" stroke-width="3"/><circle cx="50" cy="40" r="20" fill="#ff5a5f" stroke="#a61e2b" stroke-width="3"/><ellipse cx="50" cy="72" rx="24" ry="22" fill="#ff5a5f" stroke="#a61e2b" stroke-width="3"/><circle cx="43" cy="38" r="3" fill="#a61e2b"/><circle cx="57" cy="38" r="3" fill="#a61e2b"/>${shine(40, 66, 6, 10)}`),
    'candy-drops': S('0 0 100 100', `<path d="M50 10 Q60 40 84 60 Q90 90 50 90 Q10 90 16 60 Q40 40 50 10z" fill="#6b3a1f" stroke="#3a1c0b" stroke-width="3"/><circle cx="34" cy="76" r="3" fill="#ff5fa2"/><circle cx="56" cy="80" r="3" fill="#5ed34a"/><circle cx="66" cy="66" r="3" fill="#ffd23f"/>${shine(40, 54, 6, 10)}`),
    'candy-lolly': S('0 0 100 100', `<rect x="46" y="54" width="8" height="44" rx="3" fill="#fff" stroke="#3a2340" stroke-width="3"/><circle cx="50" cy="38" r="32" fill="#ff7eb6" stroke="#3a2340" stroke-width="3"/><path d="M50 38 m0 -24 a24 24 0 1 1 -1 0 M50 38 m0 -14 a14 14 0 1 1 -1 0" fill="none" stroke="#fff" stroke-width="6"/>`),
    'candy-worms': S('0 0 100 100', `<path d="M10 70 Q30 30 50 60 Q70 90 90 40" fill="none" stroke="#3a2340" stroke-width="20" stroke-linecap="round"/><path d="M10 70 Q30 30 50 60" fill="none" stroke="#ff9f1c" stroke-width="13" stroke-linecap="round"/><path d="M50 60 Q70 90 90 40" fill="none" stroke="#5ed34a" stroke-width="13" stroke-linecap="round"/>`),
    'candy-stars': S('0 0 100 100', `<path d="M50 6 L62 36 L94 38 L70 58 L78 90 L50 72 L22 90 L30 58 L6 38 L38 36z" fill="#ffd23f" stroke="#c78a00" stroke-width="4" stroke-linejoin="round"/>${shine(42, 40, 6, 8)}`),
    'candy-beans': S('0 0 100 100', `<ellipse cx="34" cy="40" rx="20" ry="14" fill="#9b4dd6" transform="rotate(-30 34 40)" stroke="#3a2340" stroke-width="3"/><ellipse cx="66" cy="46" rx="20" ry="14" fill="#5ed34a" transform="rotate(20 66 46)" stroke="#3a2340" stroke-width="3"/><ellipse cx="48" cy="72" rx="20" ry="14" fill="#ff5fa2" transform="rotate(-10 48 72)" stroke="#3a2340" stroke-width="3"/>`),
    'cup-front': S('0 0 200 200', `<path d="M30 36 L50 190 L150 190 L170 36" fill="none" ${OLw(5)}/><ellipse cx="100" cy="36" rx="70" ry="10" fill="none" ${OLw(5)}/><path d="M50 60 L62 170" stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round"/>`),
    'straw': S('0 0 60 260', `<rect x="18" y="0" width="24" height="260" rx="10" fill="#fff" stroke="#3a2340" stroke-width="4"/>${Array.from({ length: 9 }, (_, i) => `<path d="M20 ${10 + i * 28} L40 ${24 + i * 28}" stroke="#ff5fa2" stroke-width="9"/>`).join('')}`),
    'ice': S('0 0 100 100', `<rect x="14" y="14" width="72" height="72" rx="14" fill="#e8fbff" opacity=".85" stroke="#7ec8e3" stroke-width="5"/>${shine(36, 34, 12, 6)}`),
    'fruit-orange': S('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="#ff9f1c" stroke="#c25e00" stroke-width="5"/><circle cx="50" cy="50" r="32" fill="#ffd08a"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M50 50 L50 20" stroke="#ff9f1c" stroke-width="3" transform="rotate(${a} 50 50)"/>`).join('')}`),
    'fruit-lemon': S('0 0 100 100', `<circle cx="50" cy="50" r="42" fill="#ffe94a" stroke="#c9a800" stroke-width="5"/><circle cx="50" cy="50" r="32" fill="#fff6b0"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M50 50 L50 20" stroke="#ffe94a" stroke-width="3" transform="rotate(${a} 50 50)"/>`).join('')}`),
    'fruit-cherry': S('0 0 100 100', `<path d="M50 50 Q56 20 76 8" fill="none" stroke="#2f9e44" stroke-width="5"/><circle cx="46" cy="66" r="26" fill="#d7263d" stroke="#7a0f1f" stroke-width="4"/>${shine(38, 58, 6, 8)}`),
    'fruit-strawberry': S('0 0 100 100', `<path d="M50 92 Q14 60 22 34 Q50 20 78 34 Q86 60 50 92z" fill="#e63946" stroke="#7a0f1f" stroke-width="4"/><path d="M30 30 L40 14 L50 26 L60 14 L70 30z" fill="#2f9e44"/>${dots(10, 4, '#ffe066', 60, 50, 2).replace(/cx="(\d+)" cy="(\d+)"/g, (m, x, y) => `cx="${+x + 20}" cy="${+y + 36}"`)}`),
    'foam': S('0 0 200 120', `<path d="M20 110 Q10 80 40 76 Q40 46 76 50 Q86 14 120 30 Q150 20 156 54 Q190 60 180 110z" fill="#fffdf6" ${OL}/><path d="M60 80 Q90 70 110 84 M100 50 Q120 46 132 60" fill="none" stroke="#e8dccb" stroke-width="4"/>`),
    'food-pretzel': S('0 0 200 200', `<path d="M100 150 Q30 190 30 110 Q30 50 90 60 Q130 70 100 120 Q70 70 110 60 Q170 50 170 110 Q170 190 100 150z" fill="none" stroke="#7a3e12" stroke-width="34" stroke-linecap="round"/><path d="M100 150 Q30 190 30 110 Q30 50 90 60 Q130 70 100 120 Q70 70 110 60 Q170 50 170 110 Q170 190 100 150z" fill="none" stroke="#c97a2b" stroke-width="24" stroke-linecap="round"/>${dots(18, 9, '#fff', 140, 120, 3).replace(/cx="(\d+)" cy="(\d+)"/g, (m, x, y) => `cx="${+x + 30}" cy="${+y + 50}"`)}`),
    'food-nachos': S('0 0 200 200', `<path d="M20 120 L180 120 L160 180 L40 180z" fill="#ff5fa2" ${OL}/>${[[50, 40], [80, 30], [110, 36], [140, 44], [66, 70], [120, 70]].map(([x, y]) => `<path d="M${x} ${y} L${x + 40} ${y + 80} L${x - 30} ${y + 80}z" fill="#ffcf5a" stroke="#c78a00" stroke-width="4" stroke-linejoin="round"/>`).join('')}`),
    'food-hotdog': S('0 0 200 200', `<rect x="22" y="70" width="156" height="50" rx="25" fill="#c0392b" ${OL}/><path d="M16 100 Q16 150 60 150 L140 150 Q184 150 184 100 Q160 130 100 130 Q40 130 16 100z" fill="#f2b45a" ${OL}/><path d="M16 100 Q40 76 100 76" fill="none" stroke="#f2b45a" stroke-width="0"/>`),
    'food-pizza': S('0 0 200 200', `<path d="M100 190 L20 40 Q100 10 180 40z" fill="#ffd27a" ${OL}/><path d="M20 40 Q100 10 180 40 L172 56 Q100 28 28 56z" fill="#e3a35a" ${OL}/><circle cx="90" cy="80" r="14" fill="#d7263d"/><circle cx="124" cy="70" r="12" fill="#d7263d"/><circle cx="106" cy="122" r="12" fill="#d7263d"/><circle cx="74" cy="60" r="8" fill="#d7263d"/>`),
    'oven': S('-25 0 450 300', `<rect x="20" y="20" width="360" height="250" rx="24" fill="#c7d2e3" ${OL}/><rect x="50" y="54" width="230" height="180" rx="14" fill="#3a2340"/><rect x="60" y="64" width="210" height="160" rx="10" fill="#ff9f1c" opacity=".35"/><circle cx="330" cy="90" r="20" fill="#fff" ${OL}/><circle cx="330" cy="150" r="20" fill="#fff" ${OL}/><rect x="306" y="196" width="48" height="16" rx="6" fill="#e63946"/><rect x="60" y="270" width="40" height="20" fill="#9aa4b8"/><rect x="300" y="270" width="40" height="20" fill="#9aa4b8"/>`)
  };

  /* ---------------- Main buttons and room art ---------------- */
  const UI_SVG = {
    'btn-make': S('0 0 200 200', `<rect x="30" y="80" width="140" height="96" rx="10" fill="#3a2340"/><path d="M30 60 L170 40 L170 70 L30 90z" fill="#fff" ${OL}/><path d="M52 57 L64 86 M88 52 L100 81 M124 47 L136 76" stroke="#3a2340" stroke-width="12"/><rect x="30" y="100" width="140" height="10" fill="#fff"/><circle cx="100" cy="140" r="20" fill="#ffd23f"/>`),
    'btn-snacks': S('0 0 200 200', pile('#fff8e1') + BUCKET_BODY),
    'btn-watch': S('0 0 200 200', `<path d="M24 60 L176 60 L176 90 Q160 100 176 110 L176 140 L24 140 L24 110 Q40 100 24 90z" fill="#ffd23f" ${OL} transform="rotate(-10 100 100)"/><path d="M64 70 L64 130" stroke="#3a2340" stroke-width="4" stroke-dasharray="8 6" transform="rotate(-10 100 100)"/><path d="M110 80 l8 16 18 2 -13 12 4 18 -17 -9 -17 9 4 -18 -13 -12 18 -2z" fill="#ff5fa2" transform="rotate(-10 100 100)"/>`),
    'btn-movies': S('0 0 200 200', `<circle cx="100" cy="100" r="76" fill="#3a2340"/><circle cx="100" cy="100" r="16" fill="#9aa4b8"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="100" cy="52" r="20" fill="#9aa4b8" transform="rotate(${a} 100 100)"/>`).join('')}`),
    'ticket': S('0 0 100 60', `<path d="M4 6 L96 6 L96 22 Q86 30 96 38 L96 54 L4 54 L4 38 Q14 30 4 22z" fill="#ffd23f" stroke="#3a2340" stroke-width="4"/><path d="M50 18 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#ff5fa2"/>`)
  };

  /* ---------------- Lookup and loading ---------------- */
  const DRAW = {};
  Object.entries(STAR_SVG).forEach(([k, v]) => (DRAW['stars/' + k] = v));
  Object.entries(GUEST_SVG).forEach(([k, v]) => (DRAW['guests/' + k] = v));
  Object.entries(PROP_SVG).forEach(([k, v]) => (DRAW['props/' + k] = v));
  Object.entries(WORLD_SVG).forEach(([k, v]) => (DRAW['worlds/' + k] = v));
  Object.entries(SNACK_SVG).forEach(([k, v]) => (DRAW['snacks/' + k] = v));
  Object.entries(UI_SVG).forEach(([k, v]) => (DRAW['ui/' + k] = v));
  // Pictures with no drawing: room art the code draws with CSS until the PNG exists.
  const OPTIONAL = ['ui/home-bg', 'ui/studio-bg', 'ui/logo', 'snacks/stand-bg', 'theater/room', 'theater/curtain-left', 'theater/curtain-right', 'theater/lobby'];

  const resolved = {};
  const dataUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const fallback = key => (DRAW[key] ? dataUrl(DRAW[key]) : '');

  function probe(key) {
    return new Promise(res => {
      const img = new Image();
      let done = false;
      const finish = ok => { if (done) return; done = true; resolved[key] = ok ? 'art/' + key + '.png' : fallback(key); res(); };
      img.onload = () => finish(img.naturalWidth > 0);
      img.onerror = () => finish(false);
      setTimeout(() => finish(false), 5000);
      img.src = 'art/' + key + '.png';
    });
  }

  function src(key) { return key in resolved ? resolved[key] : fallback(key); }
  function has(key) { return !!src(key); }
  function img(key, cls) {
    const el = document.createElement('img');
    el.className = 'art ' + (cls || '');
    el.draggable = false;
    el.alt = '';
    const s = src(key);
    if (s) el.src = s;
    return el;
  }
  function allKeys() { return Object.keys(DRAW).concat(OPTIONAL); }
  function preload() { return Promise.all(allKeys().map(probe)); }

  window.Catalog = { WORLDS, STARS, PROPS, GUESTS, TOPPINGS, CANDIES, FLAVORS, FOODS, SAUCES, FRUITS };
  window.Art = { src, img, has, preload, allKeys, drawnKeys: () => Object.keys(DRAW), optionalKeys: () => OPTIONAL.slice() };
})();
