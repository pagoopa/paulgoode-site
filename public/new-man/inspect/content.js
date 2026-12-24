// Content for Inspect: what opens, what can be inside, and which thing is wrong.
// To add a round, draw any new items in ITEMS and add an entry to SCENES.

// ---------- Things that open. Each has a back, a front pocket and a flap (300 x 200). ----------
const CONTAINERS = {
  envelope: {
    name: 'envelope',
    back: c => `<rect width="300" height="200" rx="8" fill="${c.inside}"/>`,
    front: c => `<path d="M0 6 150 112 300 6V192a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="${c.paper}"/>
      <path d="M3 198 128 97 150 112 172 97 297 198Q295 200 292 200H8Q5 200 3 198Z" fill="${c.fold}"/>
      <path d="M3 198 128 97 150 112 172 97 297 198" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`,
    flap: c => `<path class="paper" d="M8 0H292Q300 0 296 8L160 122Q150 130 140 122L4 8Q0 0 8 0Z" fill="${c.flap}"/>
      <path d="M4 8 140 122Q150 130 160 122L296 8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
      <g class="seal"><path d="M150 82c9-3 14 3 19 7s9 10 7 17 0 13-7 18-12 6-19 5-14 1-20-5-6-11-6-18 1-13 8-17 11-9 18-7Z" fill="#b3203a"/>
      <circle cx="150" cy="106" r="16" fill="#cf3350"/><circle cx="148" cy="104" r="7" fill="none" stroke="#8d1229" stroke-width="3"/><path d="m153 109 7 7" stroke="#8d1229" stroke-width="4" stroke-linecap="round"/></g>`
  }
};

// ---------- Playing cards ----------
const SUITS = {
  hearts: '<path d="M0 8C-13 0-9-9-4-8.500C-1.500-8 0-6 0-4 0-6 1.500-8 4-8.500 9-9 13 0 0 8Z"/>',
  diamonds: '<path d="M0-10 7 0 0 10-7 0Z"/>',
  spades: '<path d="M0-9C-13 0-8 7-3.500 6-1.800 5.600-.8 4.500-.5 3.500L-3 9.500H3L.5 3.500C.8 4.500 1.800 5.600 3.500 6 8 7 13 0 0-9Z"/>',
  clubs: '<circle cy="-4.500" r="4.300"/><circle cx="-4.600" cy="2" r="4.300"/><circle cx="4.600" cy="2" r="4.300"/><path d="M-1-3H1L3 9.500H-3Z"/>'
};
const PIPS = {
  2: [[50, 28], [50, 72]], 3: [[50, 26], [50, 50], [50, 74]],
  4: [[39, 30], [61, 30], [39, 70], [61, 70]],
  5: [[39, 30], [61, 30], [50, 50], [39, 70], [61, 70]],
  6: [[39, 28], [61, 28], [39, 50], [61, 50], [39, 72], [61, 72]]
};
const RED = '#dc2436', BLACK = '#17141f';
const card = (n, suit, color) => `<rect x="18" y="4" width="64" height="92" rx="7" fill="#fff"/>
  <g fill="${color}" font-family="Georgia,serif" font-weight="700" font-size="13"><text x="22" y="18">${n}</text>
  <text transform="rotate(180 50 50)" x="22" y="18">${n}</text>
  ${PIPS[n].map(([x, y]) => `<g transform="translate(${x} ${y})">${SUITS[suit]}</g>`).join('')}</g>`;

const ticks = (x, y, r, color) => [...Array(12)].map((_, i) =>
  `<path d="M${x} ${y - r}v${i % 3 ? 2.5 : 5}" transform="rotate(${i * 30} ${x} ${y})" stroke="${color}" stroke-width="${i % 3 ? 1.4 : 2.4}"/>`).join('');

// ---------- Items, each drawn in a 100 x 100 box ----------
const ITEMS = {
  // Seaside
  shell: { name: 'Seashell', art: `<path d="M50 90 36 82C10 66 4 44 14 30 20 20 28 22 30 18 36 8 44 12 50 9 56 12 64 8 70 18 72 22 80 20 86 30 96 44 90 66 64 82Z" fill="#ffb59e"/>
    <path d="M50 90 64 82C90 66 96 44 86 30 80 20 72 22 70 18 66 12 61 12 57 11Z" fill="#f58f7c"/>
    <path d="M50 86V14M46 84 31 22M54 84 69 22M42 82 16 36M58 82 84 36" stroke="#d96a5f" stroke-width="3" stroke-linecap="round"/><path d="M36 82h28l-5 11H41Z" fill="#ffd2c2"/>` },
  sunglasses: { name: 'Sunglasses', art: `<path d="M10 40 20 22M90 40 80 22" stroke="#e6a800" stroke-width="6" stroke-linecap="round"/><path d="M44 44q6-6 12 0" fill="none" stroke="#ffc928" stroke-width="6"/>
    <path d="M5 38H46V50C46 66 38 72 27 72S5 66 5 50ZM54 38H95V50C95 66 87 72 73 72S54 66 54 50Z" fill="#ffc928"/>
    <path d="M11 44H40V51C40 62 34 66 26 66S11 62 11 51ZM60 44H89V51C89 62 83 66 74 66S60 62 60 51Z" fill="#1c4f6e"/><path d="M14 47h12L15 60ZM63 47h12L64 60Z" fill="#5fb3d4"/>` },
  starfish: { name: 'Starfish', art: `<path d="M50 6C57 6 60 26 65 33 72 36 93 32 95 39S78 54 75 61C75 69 84 88 78 92S57 81 50 79C43 81 28 96 22 92S25 69 25 61C22 54 3 46 5 39S28 36 35 33C40 26 43 6 50 6Z" fill="#ff8b3d"/>
    <path d="M50 6C57 6 60 26 65 33 72 36 93 32 95 39S78 54 75 61C75 69 84 88 78 92S57 81 50 79V50Z" fill="#f06d22"/>
    <g fill="#ffd9a8"><circle cx="50" cy="50" r="4"/><circle cx="50" cy="34" r="3"/><circle cx="50" cy="21" r="2.500"/><circle cx="65" cy="45" r="3"/><circle cx="79" cy="41" r="2.500"/><circle cx="35" cy="45" r="3"/><circle cx="21" cy="41" r="2.500"/><circle cx="59" cy="64" r="3"/><circle cx="68" cy="77" r="2.500"/><circle cx="41" cy="64" r="3"/><circle cx="32" cy="77" r="2.500"/></g>` },
  sailboat: { name: 'Vacation photo', art: `<rect x="10" y="6" width="80" height="88" rx="3" fill="#fff"/><rect x="17" y="13" width="66" height="60" fill="#8fd6ee"/><circle cx="70" cy="26" r="7" fill="#ffe07a"/>
    <path d="M17 54H83V73H17Z" fill="#1f86ad"/><path d="M17 66q11-5 22 0t22 0 22 0V73H17Z" fill="#f4d9a0"/><path d="M48 18V50H28Z" fill="#fff"/><path d="M52 25V50H67Z" fill="#ff6b5e"/><path d="M27 53H70L63 61H34Z" fill="#8a3b2a"/>` },
  lolly: { name: 'Ice pop', art: `<rect x="44" y="66" width="12" height="29" rx="6" fill="#e9bd83"/><path d="M50 66h6v23a6 6 0 0 1-6 6Z" fill="#c9965b"/><path d="M26 30a24 24 0 0 1 48 0V66a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5Z" fill="#ff5d7e"/>
    <path d="M26 44H74V58H26Z" fill="#ffd34d"/><path d="M26 58H74V66a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5Z" fill="#57c7d9"/><path d="M36 26V60" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>` },
  mitten: { name: 'Woolly mitten', art: `<path d="M28 70V34C28 14 38 6 50 6S70 14 70 34V42C76 32 90 34 88 45 86 55 76 62 70 70Z" fill="#3f9be0"/><path d="M58 8C66 11 70 20 70 34V42C76 32 90 34 88 45 86 55 76 62 70 70H58Z" fill="#2878ba"/>
    <path d="M28 34 35 28 42 34 49 28 56 34 63 28 70 34M28 46 35 40 42 46 49 40 56 46 63 40 70 46" fill="none" stroke="#fff" stroke-width="4"/><rect x="23" y="68" width="52" height="25" rx="7" fill="#fff"/><path d="M32 71V90M41 71V90M50 71V90M59 71V90M67 71V90" stroke="#b9d3e8" stroke-width="3"/>` },
  acorn: { name: 'Acorn', art: `<path d="M22 44H78C78 70 62 84 50 94 38 84 22 70 22 44Z" fill="#d98a3d"/><path d="M54 44H78C78 70 62 84 50 94 58 78 58 60 54 44Z" fill="#b56a26"/><path d="M50 20Q48 10 56 5" stroke="#8c5a35" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M14 44C14 26 30 18 50 18S86 26 86 44Q86 50 80 50H20Q14 50 14 44Z" fill="#a8703f"/><path d="m22 36 12 10M34 26 56 46M52 22 76 44M78 36 66 46M66 26 44 46M48 22 24 44" stroke="#7a4b26" stroke-width="2.500"/><path d="M34 56Q35 68 42 77" stroke="#f7c07f" stroke-width="5" fill="none" stroke-linecap="round"/>` },

  // Sewing
  button: { name: 'Button', art: `<circle cx="50" cy="50" r="40" fill="#22a6a1"/><path d="M50 10a40 40 0 0 1 0 80Z" fill="#17827f"/><circle cx="50" cy="50" r="29" fill="#3cc4bd"/><circle cx="50" cy="50" r="29" fill="none" stroke="#17827f" stroke-width="3"/><g fill="#0c4a4c"><circle cx="41" cy="41" r="5"/><circle cx="59" cy="41" r="5"/><circle cx="41" cy="59" r="5"/><circle cx="59" cy="59" r="5"/></g><path d="M18 38Q23 24 36 18" stroke="#b4f2ec" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  spool: { name: 'Spool of thread', art: `<path d="M74 66Q96 70 88 86T62 94" fill="none" stroke="#ff5d7e" stroke-width="2.500"/><rect x="26" y="20" width="48" height="58" fill="#ff5d7e"/><path d="M56 20H74V78H56Z" fill="#d93d62"/><path d="M26 28 74 34M26 38 74 44M26 48 74 54M26 58 74 64M26 68 74 74" stroke="#ffb1c1" stroke-width="2.500"/><rect x="18" y="8" width="64" height="14" rx="5" fill="#f0c48a"/><rect x="18" y="76" width="64" height="14" rx="5" fill="#d9a562"/>` },
  scissors: { name: 'Scissors', art: `<path d="M38 60 66 6Q72 14 68 24L48 64Z" fill="#dfe6ee"/><path d="M62 60 34 6Q28 14 32 24L52 64Z" fill="#b3bfcc"/><circle cx="50" cy="48" r="3.500" fill="#5b6878"/><circle cx="32" cy="76" r="14" fill="none" stroke="#ffc928" stroke-width="8"/><circle cx="68" cy="76" r="14" fill="none" stroke="#e6a800" stroke-width="8"/>` },
  tape: { name: 'Tape measure', art: `<path d="M50 74H96V92H50Z" fill="#ffe27a"/><path d="M58 74v8M66 74v11M74 74v8M82 74v11M90 74v8" stroke="#5c4300" stroke-width="2"/><circle cx="44" cy="52" r="40" fill="#ffd23f"/><circle cx="44" cy="52" r="31" fill="none" stroke="#d9a300" stroke-width="3"/><circle cx="44" cy="52" r="22" fill="none" stroke="#d9a300" stroke-width="3"/><circle cx="44" cy="52" r="12" fill="#a87800"/><path d="M12 42Q18 25 33 19" stroke="#fff3c2" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  safetypin: { name: 'Safety pin', art: `<path d="M24 74 74 24M34 84 82 34" stroke="#e4eaf1" stroke-width="5" stroke-linecap="round"/><path d="M24 74a10 10 0 1 0 10 10" fill="none" stroke="#b9c5d2" stroke-width="5"/><path d="M66 22Q74 6 88 12T84 40L74 36Z" fill="#c4cfdb"/><path d="M78 12Q92 10 90 26L84 40Q90 20 78 12Z" fill="#8f9dad"/>` },
  fishhook: { name: 'Fish hook', art: `<circle cx="60" cy="14" r="7" fill="none" stroke="#dfe6ee" stroke-width="5"/><path d="M60 22V64a20 20 0 0 1-40 0V50" fill="none" stroke="#dfe6ee" stroke-width="6"/><path d="M20 38 32 58 20 54Z" fill="#dfe6ee"/><path d="M60 22V64a20 20 0 0 1-20 20" fill="none" stroke="#a9b6c4" stroke-width="3"/><path d="M53 26H67M53 31H67M53 36H67" stroke="#ff5d7e" stroke-width="4"/>` },
  key: { name: 'Key', art: `<path d="M46 44 88 86 82 92 74 88 70 80 62 78 58 68 38 52Z" fill="#e6ad2e"/><circle cx="32" cy="32" r="24" fill="#ffcf57"/><path d="M49 15a24 24 0 0 1-34 34Z" fill="#e6ad2e"/><circle cx="26" cy="26" r="8" fill="#5b2a52"/>` },

  // Garden
  flower: { name: 'Pressed flower', art: `<path d="M50 52Q54 76 46 96" stroke="#5fae48" stroke-width="5" fill="none"/><path d="M51 80Q66 64 76 72 68 86 51 80Z" fill="#79c95d"/><g fill="#ff9ec4">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="20" rx="12" ry="17" transform="rotate(${a} 50 38)"/>`).join('')}</g><g stroke="#e0679a" stroke-width="2">${[0, 72, 144, 216, 288].map(a => `<path d="M50 28V14" transform="rotate(${a} 50 38)"/>`).join('')}</g><circle cx="50" cy="38" r="10" fill="#ffd23f"/>` },
  leaf: { name: 'Leaf', art: `<path d="M20 82C6 40 40 8 90 10 92 60 62 96 20 82Z" fill="#7bcb52"/><path d="M20 82C62 96 92 60 90 10Z" fill="#55a838"/><path d="M8 94 90 10M34 67 32 40M50 51 50 26M34 67 62 69M50 51 76 50" stroke="#d6f2b8" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  trowel: { name: 'Trowel', art: `<path d="M50 96C34 84 32 70 34 52H66C68 70 66 84 50 96Z" fill="#dfe6ee"/><path d="M50 96C66 84 68 70 66 52H50Z" fill="#a9b6c4"/><path d="M50 54V36" stroke="#8c99a8" stroke-width="7"/><rect x="41" y="4" width="18" height="36" rx="8" fill="#ff7a45"/><path d="M50 4h1a8 8 0 0 1 8 8V32a8 8 0 0 1-9 8Z" fill="#d95622"/>` },
  ladybird: { name: 'Ladybug', art: `<path d="M38 18 30 6M62 18 70 6M18 44 6 38M16 60 4 62M22 76 12 86M82 44 94 38M84 60 96 62M78 76 88 86" stroke="#d9c9de" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="26" r="17" fill="#231b2e"/><circle cx="43" cy="20" r="4" fill="#fff"/><circle cx="57" cy="20" r="4" fill="#fff"/><ellipse cx="50" cy="59" rx="36" ry="34" fill="#f0313f"/><path d="M50 25a36 34 0 0 1 0 68Z" fill="#c81f31"/><path d="M50 26V93" stroke="#231b2e" stroke-width="4"/><g fill="#231b2e"><circle cx="32" cy="48" r="6"/><circle cx="68" cy="48" r="6"/><circle cx="29" cy="67" r="5"/><circle cx="71" cy="67" r="5"/><circle cx="40" cy="80" r="4.500"/><circle cx="60" cy="80" r="4.500"/></g>` },
  seeds: { name: 'Seed packet', art: `<rect x="18" y="5" width="64" height="90" rx="3" fill="#fff4d6"/><path d="M18 5H82V22H18Z" fill="#55a838"/><path d="M26 13.500H74" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M50 88C40 74 34 58 39 48H61C66 58 60 74 50 88Z" fill="#ff8b3d"/><path d="M50 88C60 74 66 58 61 48H50Z" fill="#e36a1c"/><path d="M50 49Q38 42 36 30 48 34 50 46 50 32 54 26 60 34 52 47 60 34 68 34 64 46 50 49Z" fill="#6cbf4a"/><path d="M41 60h8M42 70h6" stroke="#c4560f" stroke-width="2"/>` },

  // Time
  pocketwatch: { name: 'Pocket watch', art: `<circle cx="50" cy="12" r="8" fill="none" stroke="#ffcf57" stroke-width="4"/><rect x="45" y="17" width="10" height="9" fill="#d99a1c"/><circle cx="50" cy="59" r="36" fill="#ffcf57"/><path d="M50 23a36 36 0 0 1 0 72Z" fill="#e0a52a"/><circle cx="50" cy="59" r="28" fill="#fffaf0"/>${ticks(50, 59, 25, '#3a2b45')}<path d="M50 59V42M50 59 62 66" stroke="#3a2b45" stroke-width="3.500" stroke-linecap="round"/><circle cx="50" cy="59" r="3" fill="#dc2436"/>` },
  hourglass: { name: 'Hourglass', art: `<path d="M26 14H74C74 36 56 42 56 50S74 64 74 86H26C26 64 44 58 44 50S26 36 26 14Z" fill="#cdeef7"/><path d="M33 28H67C64 38 54 43 50 50 46 43 36 38 33 28ZM30 86C31 74 44 72 50 64 56 72 69 74 70 86Z" fill="#ffb347"/><path d="M50 48V70" stroke="#ffb347" stroke-width="2.500"/><rect x="17" y="5" width="66" height="11" rx="4" fill="#d5764a"/><rect x="17" y="84" width="66" height="11" rx="4" fill="#b3552b"/><path d="M33 20Q35 32 43 39" stroke="#fff" stroke-width="3" fill="none"/>` },
  calendar: { name: 'Calendar page', art: `<rect x="12" y="14" width="76" height="80" rx="6" fill="#fff"/><path d="M12 36V20a6 6 0 0 1 6-6H82a6 6 0 0 1 6 6V36Z" fill="#ee3b4f"/><path d="M32 6V22M68 6V22" stroke="#cfd6df" stroke-width="6" stroke-linecap="round"/><g fill="#c9c3d1">${[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3, 4].map(c => `<rect x="${20 + c * 12.7}" y="${43 + r * 12}" width="9" height="8" rx="1.500"/>`)).join('')}</g><circle cx="62.600" cy="59" r="8" fill="none" stroke="#ee3b4f" stroke-width="3"/>` },
  wristwatch: { name: 'Wristwatch', art: `<path d="M36 4H64L67 34H33ZM33 66H67L64 96H36Z" fill="#b8623a"/><path d="M50 4H64L67 34H50ZM50 66H67L64 96H50Z" fill="#964a26"/><path d="M50 80v1M50 88v1" stroke="#4d220d" stroke-width="4" stroke-linecap="round"/><rect x="77" y="46" width="7" height="8" rx="2" fill="#a9b6c4"/><circle cx="50" cy="50" r="29" fill="#dfe6ee"/><circle cx="50" cy="50" r="23" fill="#28507d"/>${ticks(50, 50, 20, '#fff')}<path d="M50 50V37M50 50 41 57" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
  alarmclock: { name: 'Alarm clock', art: `<path d="M28 82 20 94M72 82 80 94" stroke="#dfe6ee" stroke-width="7" stroke-linecap="round"/><path d="M12 34A18 18 0 0 1 38 12ZM88 34A18 18 0 0 0 62 12Z" fill="#ffcf57"/><path d="M50 18V8M42 7H58" stroke="#dfe6ee" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="55" r="36" fill="#22a6a1"/><path d="M50 19a36 36 0 0 1 0 72Z" fill="#17827f"/><circle cx="50" cy="55" r="27" fill="#fffaf0"/>${ticks(50, 55, 24, '#0c4a4c')}<path d="M50 55 39 45M50 55V38" stroke="#0c4a4c" stroke-width="4" stroke-linecap="round"/>` },
  compass: { name: 'Compass', art: `<circle cx="50" cy="12" r="8" fill="none" stroke="#ffcf57" stroke-width="4"/><rect x="45" y="17" width="10" height="9" fill="#d99a1c"/><circle cx="50" cy="59" r="36" fill="#ffcf57"/><path d="M50 23a36 36 0 0 1 0 72Z" fill="#e0a52a"/><circle cx="50" cy="59" r="28" fill="#fffaf0"/><g font-family="Georgia,serif" font-weight="700" font-size="9" text-anchor="middle" fill="#3a2b45"><text x="50" y="41">N</text><text x="50" y="84">S</text><text x="73" y="62">E</text><text x="27" y="62">W</text></g><g transform="rotate(35 50 59)"><path d="M50 40 55 59H45Z" fill="#dc2436"/><path d="M50 78 55 59H45Z" fill="#3a2b45"/></g><circle cx="50" cy="59" r="2.500" fill="#ffcf57"/>` },

  // Cards
  h4: { name: 'Four of hearts', art: card(4, 'hearts', RED) },
  c2: { name: 'Two of clubs', art: card(2, 'clubs', BLACK) },
  d6: { name: 'Six of diamonds', art: card(6, 'diamonds', RED) },
  s3: { name: 'Three of spades', art: card(3, 'spades', BLACK) },
  c5: { name: 'Five of clubs', art: card(5, 'clubs', BLACK) },
  s5red: { name: 'Five of spades', art: card(5, 'spades', RED) },
  h6black: { name: 'Six of hearts', art: card(6, 'hearts', BLACK) }
};

// ---------- Rounds, easiest first. One of `odd` is picked at random each game. ----------
const SCENES = [
  { opens: 'envelope', colors: { paper: '#ffc2b3', fold: '#ffad9b', flap: '#ff9c88', inside: '#a5423c' },
    items: ['shell', 'sunglasses', 'starfish', 'sailboat', 'lolly'],
    odd: [['mitten', 'Everything else is for a day at the beach. A mitten is for the snow.'], ['acorn', 'Everything else is from the seaside. Acorns fall from oak trees.']] },
  { opens: 'envelope', colors: { paper: '#a9e0ea', fold: '#90d3e0', flap: '#74c4d5', inside: '#1f6478' },
    items: ['flower', 'leaf', 'trowel', 'ladybird', 'seeds'],
    odd: [['starfish', 'Everything else comes from a garden. A starfish lives in the sea.'], ['spool', 'Everything else comes from a garden. The thread is from a sewing box.']] },
  { opens: 'envelope', colors: { paper: '#ffe08a', fold: '#ffd569', flap: '#fcc84a', inside: '#94650c' },
    items: ['button', 'spool', 'scissors', 'tape', 'safetypin'],
    odd: [['fishhook', 'Everything else is from a sewing box. That hook is for catching fish.'], ['key', 'Everything else is from a sewing box. A key opens a lock.']] },
  { opens: 'envelope', colors: { paper: '#d9c8f5', fold: '#cab4ef', flap: '#b99fe6', inside: '#5a3f91' },
    items: ['pocketwatch', 'hourglass', 'calendar', 'wristwatch', 'alarmclock'],
    odd: [['compass', 'It looks like a watch, but a compass tells you where, not when.']] },
  { opens: 'envelope', colors: { paper: '#f7f1f4', fold: '#eadfe6', flap: '#dccdd7', inside: '#7b5a70' },
    items: ['h4', 'c2', 'd6', 's3', 'c5'],
    odd: [['s5red', 'Spades are always black. This one is red.'], ['h6black', 'Hearts are always red. This one is black.']] }
];
