// Round 3 of Inspect: a closet. Ephesians 4:22-24 in three steps:
// put off the old man, be renewed in the mind, put on the new man.
// Words and pictures live in CLOSET. Uses liftable() from heart.js.

const HANGER = '<path d="M50 13V9a5 5 0 1 1 5-5" fill="none" stroke="#dfe6ee" stroke-width="3" stroke-linecap="round"/><path d="M50 13 24 30M50 13 76 30" stroke="#dfe6ee" stroke-width="4" stroke-linecap="round"/>';
const TOP = 'M38 24 14 34 5 67 20 71 26 54V95H74V54L80 71 95 67 86 34 62 24Q50 34 38 24Z';
const TOP_SHADE = 'M62 24 86 34 95 67 80 71 74 54V95H50V30Q57 29 62 24Z';
const garment = (fill, shade, extra) => `${HANGER}<path d="${TOP}" fill="${fill}"/><path d="${TOP_SHADE}" fill="${shade}"/>${extra}`;

const CLOSET = {
  clothes: [
    { name: 'Hoodie', old: 'lust', tag: 'I’m just looking. It’s not hurting anybody.',
      why: 'It turns a person into something to use. That’s lust, and it was never made to fit you.',
      art: garment('#5668a8', '#445389', '<path d="M33 27Q35 13 50 13T67 27Q60 41 50 41T33 27Z" fill="#35426f"/><path d="M40 27Q42 20 50 20T60 27Q56 34 50 34T40 27Z" fill="#222b4d"/><path d="M44 38V54M56 38V54" stroke="#e8ebf7" stroke-width="2.500" stroke-linecap="round"/><path d="M35 68H65L70 85H30Z" fill="#35426f"/>') },
    { name: 'Gold jacket', old: 'greed', tag: 'One more thing, and then I’ll finally be enough.',
      why: 'There’s always one more. Greed keeps moving the finish line.',
      art: garment('#ffcf3f', '#e6ad1f', '<path d="M26 58H74M26 71H74M26 84H74M12 46 28 51M88 46 72 51" stroke="#b98108" stroke-width="2.500"/><path d="M36 25Q50 14 64 25L58 37H42Z" fill="#fff3c2"/><path d="M50 34V95" stroke="#8a5e00" stroke-width="3"/><path d="M40 37Q50 58 60 37" fill="none" stroke="#fffbe8" stroke-width="3.500" stroke-dasharray="4 2.500"/><path d="m50 48 6 6-6 8-6-8Z" fill="#7fe0ee"/>') },
    { name: 'Patched coat', old: 'lie', tag: 'This is just who I am. I’ll never change.',
      why: 'That’s the old man talking. It’s a lie that keeps all the other clothes on.',
      art: garment('#b08a72', '#93705b', '<path d="M38 24 50 48 62 24 70 28 54 58H46L30 28Z" fill="#7a5a48"/><path d="M50 58V95" stroke="#5f4436" stroke-width="2"/><circle cx="55" cy="68" r="2.500" fill="#4a3328"/><circle cx="55" cy="82" r="2.500" fill="#4a3328"/><path d="m29 66 13-2 2 13-13 2Z" fill="#c46a5a"/><path d="m62 72 10 1-1 11-10-1Z" fill="#6f8a9a"/><path d="M27 68l4-1M28 74l4-1M41 66l4-1M42 73l4-1M60 76l4 0M69 78l4 0" stroke="#fff" stroke-width="1.800"/>') },
    { name: 'Denim jacket', tag: 'I noticed someone attractive, and I went on with my day.',
      stay: 'Noticing isn’t the sin. You saw a person and let them stay a person.',
      art: garment('#5fa3d9', '#4788bd', '<path d="M38 24 50 40 62 24 69 28 56 46 50 41 44 46 31 28Z" fill="#8cc4ee"/><path d="M50 41V95" stroke="#2c638f" stroke-width="2"/><path d="M30 54H44V64L37 68 30 64ZM56 54H70V64L63 68 56 64Z" fill="none" stroke="#ffd08a" stroke-width="1.800"/><path d="M26 89H74" stroke="#ffd08a" stroke-width="1.800"/><g fill="#ffe7a8"><circle cx="53.500" cy="56" r="1.800"/><circle cx="53.500" cy="68" r="1.800"/><circle cx="53.500" cy="80" r="1.800"/></g>') },
    { name: 'Work apron', tag: 'I’m working weekends to save up for a car.',
      stay: 'Wanting something and working for it isn’t greed.',
      art: `${HANGER}<path d="M36 40 30 27M64 40 70 27" stroke="#f0c48a" stroke-width="4"/><path d="M34 38H66V54Q80 58 80 66V95H20V66Q20 58 34 54Z" fill="#ef7a4d"/><path d="M50 38H66V54Q80 58 80 66V95H50Z" fill="#d6622f"/><path d="M32 68H68V84H32Z" fill="#b84c1e"/><path d="M50 68V84" stroke="#ef7a4d" stroke-width="2"/><rect x="39" y="43" width="18" height="8" rx="2" fill="#fff"/><path d="M42 47H53" stroke="#8a7d96" stroke-width="2"/>` },
    { name: 'Team jersey', tag: 'I messed up. I told God, and I told someone I trust.',
      stay: 'Honesty belongs. Bringing it into the light is how people get free.',
      art: garment('#fff', '#ebe4ee', '<path d="M38 24Q50 34 62 24L59 32Q50 39 41 32Z" fill="#d63a4a"/><path d="M9 53 24 58M91 53 76 58" stroke="#d63a4a" stroke-width="6"/><path d="M26 87H74" stroke="#d63a4a" stroke-width="5"/><path d="M40 49H61L50 78" fill="none" stroke="#d63a4a" stroke-width="7" stroke-linejoin="round"/>') }
  ],
  // The son's welcome in Luke 15:22. Each gift answers one lie. Dressed in this order.
  gifts: [
    { answers: 'lust', id: 'shoes', title: 'Shoes for your feet', truth: 'I walk in the Spirit. People aren’t mine to use.',
      why: 'Galatians 5:16: walk in the Spirit, and you won’t carry out the lust of the flesh.' },
    { answers: 'greed', id: 'ring', title: 'A ring for your hand', truth: 'I’m my Father’s child. I have enough to share.',
      why: 'Hebrews 13:5: be content with what you have, because He will never leave you.' },
    { answers: 'lie', id: 'robe', title: 'The best robe', truth: 'I’m a new creation. The old has passed away.',
      why: '2 Corinthians 5:17. The robe covers everything the old coat said about you.' }
  ]
};

function startCloset({ stage, say, wait, svg, shuffle, count, go }) {
  const $ = s => stage.querySelector(s);
  const focus = el => el?.focus({ preventScroll: true });
  const firstButton = () => focus(document.querySelector('#acts button'));
  const olds = CLOSET.clothes.filter(c => c.old);
  let held = null, phase = 'closed', alive = true, off = 0;

  const wood = (a, b) => `<rect x="8" y="14" width="284" height="336" rx="8" fill="${a}"/><path d="M28 36H138V182H28ZM28 200H138V330H28ZM162 36H272V182H162ZM162 200H272V330H162Z" fill="${b}"/><path d="M28 36H138M162 36H272M28 200H138M162 200H272" stroke="#4b2417" stroke-opacity=".5" stroke-width="5"/>`;
  const door = side => `<div class="door ${side}">${svg(wood(side === 'l' ? '#d98d5b' : '#c97a48', side === 'l' ? '#c67a49' : '#b56a3a') + `<rect x="${side === 'l' ? 141 : 153}" y="170" width="6" height="34" rx="3" fill="#ffd98a"/>`, '0 0 300 360')}</div>`;
  stage.className = 'heart closet';
  stage.innerHTML = `<div id="locket" class="wardrobe"><div class="hollow">${svg(`<path d="M22 346h26v14H22ZM252 346h26v14h-26Z" fill="#7a3f22"/><rect x="0" y="4" width="300" height="346" rx="10" fill="#8f4d2a"/><rect x="16" y="22" width="268" height="318" fill="#0f3a44"/><path d="M16 56H284" stroke="#dfe6ee" stroke-width="6"/>${['#5668a8', '#ffcf3f', '#fff', '#b08a72', '#5fa3d9'].map((c, i) => `<path d="M${46 + i * 46} 58l22 26v150h-40V84Z" fill="${c}"/>`).join('')}`, '0 0 300 360')}</div>${door('l')}${door('r')}
    <button id="unlock" aria-label="Open the closet"></button></div><div id="veil"></div><p id="thought" role="status"></p>`;
  count('Round 3: The closet');

  // ---------- Put off: find the old man's clothes ----------
  const clothes = shuffle(CLOSET.clothes).map((c, i) => {
    const el = document.createElement('button');
    el.className = 'moment'; el.setAttribute('aria-label', c.name); el.innerHTML = svg(c.art);
    const it = { c, el, r: (i % 2 ? 1 : -1) * (1 + Math.random() * 3) };
    el.onclick = () => pick(it);
    stage.append(el);
    return it;
  });

  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight, area = Math.min(W, 820);
    const cols = area > H * 1.15 ? 3 : 2, cw = area / cols, ch = H / (6 / cols), s = Math.min(cw * .76, ch * .84, 200);
    stage.style.setProperty('--s', s + 'px');
    // A rail behind each row, level with the hooks.
    stage.style.setProperty('--rail', ch + 'px'); stage.style.setProperty('--rail-y', (ch - s) / 2 + s * .015 + 'px');
    clothes.forEach((it, i) => {
      let x = (W - area) / 2 + (i % cols + .5) * cw - s / 2, y = ((i / cols | 0) + .5) * ch - s / 2, k = 1, r = it.r;
      if (phase === 'closed') { x = (W - s) / 2; y = (H - s) / 2; k = .2; }
      if (it.gone) { y = H + s; r = 25; }
      if (it === held) { k = Math.min(W * .62, H * .56, 330) / s; x = (W - s) / 2; y = H * .65 - s / 2; r = 0; }
      for (const [p, v] of [['--x', x + 'px'], ['--y', y + 'px'], ['--k', k], ['--r', r + 'deg']]) it.el.style.setProperty(p, v);
    });
  }
  const sizer = new ResizeObserver(layout);
  sizer.observe(stage);

  $('#unlock').onclick = async () => {
    if (phase !== 'closed') return;
    phase = 'opening'; stage.classList.add('unlocked'); say('', 'Everything in here is something you could wear.');
    await wait(900); if (!alive) return;
    stage.classList.add('inside');
    await wait(350); if (!alive) return;
    phase = 'look'; stage.classList.add('spread'); layout(); ask(); focus(clothes[0].el);
  };
  $('#veil').onclick = () => phase === 'look' && held && back();

  const bubble = text => { const t = $('#thought'); t.textContent = text ? `“${text}”` : ''; t.classList.toggle('on', !!text); };
  const ask = () => say('Put off the old man', off ? `${olds.length - off > 1 ? 'Two more belong' : 'One more belongs'} to the old you. Keep reading the tags.` : 'Three of these belong to the old you. Pick something up and read its tag.');

  function pick(it) {
    if (phase !== 'look' || held || it.gone) return;
    held = it; it.el.classList.add('held'); stage.classList.add('listening'); layout(); bubble(it.c.tag);
    say('', 'Is this still yours to wear?', [['Leave it', back], ['Take it off', judge, true]]);
    firstButton();
  }
  function back() {
    const it = held;
    if (!it) return;
    held = null; stage.classList.remove('listening'); bubble(''); layout(); ask();
    focus(it.gone ? clothes.find(o => !o.gone).el : it.el);
    wait(400).then(() => held !== it && it.el.classList.remove('held'));
  }
  function judge() {
    if (!held) return;
    if (!held.c.old) {
      held.el.classList.add('stays');
      say('This one can stay', held.c.stay, [['Keep looking', back, true]]);
    } else {
      held.gone = true; off++;
      const done = off === olds.length;
      say('Take it off', held.c.why, [[done ? 'That’s all of it' : 'Drop it', done ? pile : () => { held.el.disabled = true; back(); }, true]]);
    }
    firstButton();
  }

  // ---------- Give the old clothes to Jesus ----------
  function pile() {
    held = null; phase = 'pile'; bubble('');
    clothes.forEach(it => it.el.remove()); clothes.length = 0;
    stage.classList.remove('listening', 'spread'); stage.classList.add('healing');
    const heap = [[70, 230, -58], [178, 176, 64], [96, 262, 14]];
    stage.insertAdjacentHTML('beforeend', `<div id="scene"><svg viewBox="0 0 360 520">
      <defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff8dc"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></linearGradient></defs>
      <path id="light" d="M110-400H250L350 480H10Z" fill="url(#ray)"/>
      <ellipse cx="180" cy="438" rx="150" ry="20" fill="#06222a" opacity=".6"/>
      <g id="thing" role="button" tabindex="0" aria-label="The old clothes"><g class="lift">${olds.map((c, i) => `<g transform="translate(${heap[i][0]} ${heap[i][1]}) rotate(${heap[i][2]} 80 80) scale(1.65)">${c.art}</g>`).join('')}</g></g></svg></div>`);
    say('Don’t leave them on the floor', 'You’d only pick them up again. Tell Jesus you don’t want them, and lift them into the light.');
    wait(50).then(() => alive && stage.classList.add('lit', 'grab'));
    liftable($('#thing'), $('.lift'), $('#scene svg'), () => phase === 'pile', given);
    $('#thing').addEventListener('keydown', e => { if (phase === 'pile' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); given(); } });
    focus($('#thing'));
  }
  async function given() {
    phase = 'given'; stage.classList.remove('grab'); $('#thing').classList.add('gone'); $('#thing').blur();
    say('He takes them', '“Our old man is crucified with him.” Romans 6:6');
    await wait(3600); if (!alive) return;
    say('Be renewed', 'Those clothes came with lies you believed. If the lies stay, you’ll go looking for the clothes again.', [['Answer the lies', dress, true]]);
    firstButton();
  }

  // ---------- Be renewed and put on: answer each lie, and be dressed ----------
  function dress() {
    phase = 'dress'; stage.classList.add('mirror');
    $('#scene').innerHTML = `<svg viewBox="0 0 360 520">
      <path d="M96 470 70 516M264 470 290 516" stroke="#b98108" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="180" cy="252" rx="164" ry="246" fill="#e6ad2e"/><path d="M180 6a164 246 0 0 1 0 492Z" fill="#c98d12"/>
      <ellipse cx="180" cy="252" rx="147" ry="229" fill="#bfeaf0"/><path d="M56 160Q80 76 134 46L74 330Q40 250 56 160Z" fill="#fff" opacity=".35"/>
      <g id="glow"><ellipse cx="180" cy="252" rx="147" ry="229" fill="#fff3bf"/></g>
      <path d="M146 300H214L210 440H186L180 340 174 440H150Z" fill="#5d6b7c"/>
      <path d="M152 442h22v10h-26ZM186 442h22l4 10h-26Z" fill="#c98a62"/>
      <g class="gift" id="shoes"><path d="M150 434H175V454H137Q137 445 150 442ZM185 434H210V442Q223 445 223 454H185Z" fill="#fff"/><path d="M136 453H176V460H136ZM184 453H224V460H184Z" fill="#e2475a"/><path d="M152 445l8-3M200 442l8 3" stroke="#c3bacb" stroke-width="2.500"/></g>
      <path d="M152 180Q180 168 208 180L232 206 246 296 228 299 212 236V316H148V236L132 299 114 296 128 206Z" fill="#9aa8b8"/>
      <circle cx="122" cy="306" r="11" fill="#c98a62"/><circle cx="238" cy="306" r="11" fill="#c98a62"/>
      <path d="M168 150H192V178Q180 188 168 178Z" fill="#b07450"/><ellipse cx="180" cy="126" rx="31" ry="37" fill="#c98a62"/><path d="M146 126Q138 78 180 78T214 126Q208 104 196 100 174 108 160 101 150 108 146 126Z" fill="#33211c"/>
      <path d="M170 141q10 8 20 0" fill="none" stroke="#7d4a30" stroke-width="3" stroke-linecap="round"/><circle cx="169" cy="126" r="2.800" fill="#33211c"/><circle cx="191" cy="126" r="2.800" fill="#33211c"/>
      <g class="gift" id="robe"><path d="M150 176Q180 196 210 176L240 202 258 298 224 302 220 270 228 430H132L140 270 136 302 102 298 120 202Z" fill="#d63a4a"/><path d="M210 176 240 202 258 298 224 302 220 270 228 430H184V196Q198 190 210 176Z" fill="#b82c3d"/><path d="M150 176Q164 230 174 430M210 176Q196 230 186 430" fill="none" stroke="#ffd98a" stroke-width="8"/><path d="M103 294 136 298M257 294 224 298M133 425H227" stroke="#ffd98a" stroke-width="8"/><path d="M139 282H221" stroke="#ffd98a" stroke-width="10"/></g>
      <g class="gift" id="ring"><path d="M230 309H247" stroke="#ffcf3f" stroke-width="6"/><circle cx="239" cy="311" r="9" fill="#ffcf3f"/><circle cx="239" cy="311" r="5" fill="#2d62b3"/><path d="M252 296l6-5M254 308h8M250 320l6 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
    </svg>`;
    answer(0);
  }
  function answer(n) {
    const g = CLOSET.gifts[n], lie = olds.find(c => c.old === g.answers);
    const left = shuffle(CLOSET.gifts.slice(n));
    bubble(lie.tag);
    const put = text => { say('', text, left.map(o => [o.truth, () => o === g ? right() : put('That’s true, but it answers a different lie. Read it again.')]), true); firstButton(); };
    const right = () => {
      bubble(g.truth); $('#' + g.id).classList.add('on');
      const last = n === CLOSET.gifts.length - 1;
      say(g.title, g.why, [[last ? 'Look in the mirror' : 'Next lie', last ? seen : () => answer(n + 1), true]]);
      firstButton();
    };
    put(n ? 'What’s true instead?' : 'Here’s the lie. What’s true instead?');
  }
  function seen() {
    stage.classList.add('clothed'); bubble('Bring forth the best robe, and put it on him.');
    say('Put on the new man', 'You didn’t earn these clothes. The Father put them on you, like the son in Luke 15.', [['One last thing', quiet, true]]);
    firstButton();
  }
  function quiet() {
    bubble('');
    say('Which tag have you been wearing?', 'Tell Jesus. If it has a grip on you, tell someone you trust too. Nothing here is saved.', [['Open it again', () => go('closet')], ['Round 4', () => go('disguise'), true]]);
    window.dispatchEvent(new CustomEvent('inspect:closet-complete'));
  }

  layout();
  say('Round 3', 'You’re a new creation, but some old clothes may still be hanging here. Tap to open the closet.');
  return () => { alive = false; sizer.disconnect(); };
}
