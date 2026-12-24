// Round 2 of Inspect: open a heart, find the thought that doesn't belong, and give it to Jesus.
// Words and pictures for each heart live in HEARTS. The steps that follow are the same for every heart.

const HEARTS = [{
  moments: [
    { name: 'Empty chair', thought: 'Grandpa’s chair is still empty. I miss him.',
      stay: 'Grief is love for someone who’s gone. Jesus wept too.',
      art: `<path d="M22 50V24Q22 8 38 8H62Q78 8 78 24V50Z" fill="#4f9aa8"/><path d="M50 8H62Q78 8 78 24V50H50Z" fill="#3a7f8d"/><rect x="24" y="50" width="52" height="24" fill="#7cc0cb"/><path d="M10 46a9 9 0 0 1 18 0V80H10ZM72 46a9 9 0 0 1 18 0V80H72Z" fill="#2f6b78"/><path d="M24 72H76V82H24Z" fill="#3a7f8d"/><path d="M18 80v13M82 80v13" stroke="#f0c48a" stroke-width="7" stroke-linecap="round"/><path d="M33 56q3-17 17-17t17 17Z" fill="#e9d3b0"/><path d="M27 55q23-7 46 0 4 5-4 5H31q-8 0-4-5Z" fill="#c9a878"/>` },
    { name: 'Phone', thought: 'They posted a video to humiliate him. It made me angry.',
      stay: 'Cruelty should bother you. Ephesians 4:26 says you can be angry and not sin.',
      art: `<rect x="24" y="3" width="52" height="94" rx="10" fill="#211a2b"/><rect x="29" y="11" width="42" height="76" rx="4" fill="#fff"/><path d="M29 15a4 4 0 0 1 4-4H67a4 4 0 0 1 4 4V52H29Z" fill="#7a86d8"/><circle cx="50" cy="28" r="8" fill="#ffd9b8"/><path d="M35 52q2-15 15-15t15 15Z" fill="#434f9e"/><path d="M33 59H61M33 67H67M33 75H54" stroke="#cfc8d6" stroke-width="4.500" stroke-linecap="round"/><circle cx="50" cy="92" r="2.500" fill="#766a86"/><circle cx="74" cy="18" r="13" fill="#ffd23f"/><path d="M69 16h.1M79 16h.1" stroke="#5c4300" stroke-width="4" stroke-linecap="round"/><path d="M67 21q7 7 14 0Z" fill="#5c4300"/>` },
    { name: 'Acceptance letter', odd: true, thought: 'Annie got into her first choice. I hit like. I hope it falls through.',
      art: `<rect x="17" y="5" width="66" height="90" rx="3" fill="#fff"/><path d="M50 5H80a3 3 0 0 1 3 3V92a3 3 0 0 1-3 3H50Z" fill="#f1eaf3"/><path d="M39 13H61V26Q61 34 50 39 39 34 39 26Z" fill="#2d62b3"/><path d="M50 13H61V26Q61 34 50 39Z" fill="#214a8a"/><path d="m50 18 2.300 4.700 5 .7-3.600 3.500.9 5-4.600-2.400-4.600 2.400.9-5-3.600-3.500 5-.7Z" fill="#ffd23f"/><path d="M28 49H72" stroke="#2d62b3" stroke-width="6" stroke-linecap="round"/><path d="M28 60H72M28 68H72M28 76H50" stroke="#c3bacb" stroke-width="3.500" stroke-linecap="round"/><path d="m62 82-4 14 9-4 9 4-4-14Z" fill="#c98d12"/><circle cx="67" cy="79" r="10" fill="#ffcf57"/><circle cx="67" cy="79" r="6" fill="#e0a52a"/>` },
    { name: 'Graduation cap', thought: 'I don’t know what I’m doing after graduation, and it scares me.',
      stay: 'Not knowing is part of being human. You can bring fear to God without being ashamed of it.',
      art: `<path d="M25 48V70Q50 86 75 70V48Z" fill="#3b3560"/><path d="M50 48H75V70Q63 78 50 78Z" fill="#2a2548"/><path d="M50 18 97 41 50 64 3 41Z" fill="#5a5290"/><path d="M50 18 97 41 50 64Z" fill="#4a4279"/><path d="M50 41 84 47V70" fill="none" stroke="#ffcf57" stroke-width="3.500"/><circle cx="50" cy="41" r="4" fill="#ffcf57"/><path d="M79 68H89L91 88H77Z" fill="#e6ad2e"/>` },
    { name: 'Guitar', thought: 'Leo plays so much better than me. I asked him to show me how.',
      stay: 'You can admire what someone has and still be glad they have it.',
      art: `<g transform="rotate(32 50 50)"><rect x="45" y="-4" width="10" height="56" fill="#7a4524"/><path d="M42-14H58L56 0H44Z" fill="#4d2a14"/><path d="M50 40C66 38 70 48 65 57 62 63 77 68 76 82 75 98 62 102 50 102S25 98 24 82C23 68 38 63 35 57 30 48 34 38 50 40Z" fill="#f2a03d"/><path d="M50 40C66 38 70 48 65 57 62 63 77 68 76 82 75 98 62 102 50 102Z" fill="#d9822a"/><circle cx="50" cy="66" r="9" fill="#4d2a14"/><rect x="39" y="86" width="22" height="5" rx="2" fill="#4d2a14"/><path d="M47-6V87M50-6V87M53-6V87" stroke="#fff3dc" stroke-width="1"/></g>` },
    { name: 'Car', thought: 'We drove around singing way too loud. Best night in months.',
      stay: 'Joy belongs here. Enjoy it.',
      art: `<path d="M20 48 30 27Q32 23 37 23H63Q69 23 72 27L83 48Z" fill="#8fd6ee"/><path d="M20 48 30 27Q32 23 37 23H63Q69 23 72 27L83 48H76L66 30H53V48H47V30H37L28 48Z" fill="#1f9a93"/><path d="M5 56Q5 47 14 47H86Q95 47 95 58V70Q95 74 91 74H9Q5 74 5 70Z" fill="#33bdb3"/><path d="M5 63H95V70Q95 74 91 74H9Q5 74 5 70Z" fill="#1f9a93"/><circle cx="27" cy="74" r="12" fill="#211a2b"/><circle cx="27" cy="74" r="5" fill="#dfe6ee"/><circle cx="73" cy="74" r="12" fill="#211a2b"/><circle cx="73" cy="74" r="5" fill="#dfe6ee"/><path d="M87 53h6v6h-6Z" fill="#ffe27a"/><path d="M43 16V4L54 1V13" fill="none" stroke="#ffd23f" stroke-width="3"/><circle cx="40" cy="16" r="4" fill="#ffd23f"/><circle cx="51" cy="13" r="4" fill="#ffd23f"/>` }
  ],
  found: 'Wanting to get in was fine. Hoping she loses it is what doesn’t belong.',
  roots: [
    { fed: 'I kept checking her page, just to compare.', cut: 'No more feeding on comparison.', icon: '<rect x="-7" y="-11" width="14" height="22" rx="3" fill="#fff"/><circle cy="-2" r="4" fill="#7a86d8"/><path d="M-4 6H4" stroke="#b5abc0" stroke-width="2"/>' },
    { fed: 'I told people she only got in because of her parents.', cut: 'No more tearing her down.', icon: '<path d="M-11-9H11V5H0L-6 11V5H-11Z" fill="#fff"/><path d="M-6-4H6M-6 0H3" stroke="#8a7d96" stroke-width="2"/>' },
    { fed: 'Every time she won, I counted what I didn’t have.', cut: 'No more keeping score.', icon: '<path d="M-8-8V8M-3-8V8M2-8V8M7-8V8M-11 5 10-5" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>' }
  ],
  names: [['Ambition', 'Wanting something good isn’t the problem. Look at what it wishes for her.'], ['Envy'], ['Sadness', 'There may be sadness under it. But this wants someone else to lose.']],
  repent: 'Look at it from behind. It promised you something, and there’s nothing there.',
  filled: 'Love grows where envy was, and joy when someone else wins.',
  renewed: 'Annie got in. I told her congratulations, and I meant it.'
}];

// Lets the player drag something in an SVG up into the light, or just tap it. Shared by the rounds.
function liftable(thing, lift, art, ready, done) {
  let from = null, dy = 0;
  const move = y => { dy = y; lift.style.transform = y ? `translateY(${y}px)` : ''; };
  const end = finished => {
    if (from === null) return;
    from = null; lift.classList.remove('dragging');
    const given = finished && (dy < -50 || dy > -6);   // a real lift, or a plain tap
    move(0);
    if (given) done();
  };
  thing.addEventListener('pointerdown', e => { if (ready()) { from = e.clientY; thing.setPointerCapture(e.pointerId); lift.classList.add('dragging'); } });
  thing.addEventListener('pointermove', e => { if (from !== null) move(Math.min(0, (e.clientY - from) / art.getScreenCTM().a)); });
  thing.addEventListener('pointerup', () => end(true));
  thing.addEventListener('pointercancel', () => end(false));
}

function startHeart({ stage, say, wait, svg, shuffle, count, go }) {
  const heart = HEARTS[0], odd = heart.moments.find(m => m.odd), name = heart.names.find(n => !n[1])[0].toLowerCase();
  const $ = s => stage.querySelector(s);
  const focus = el => el?.focus({ preventScroll: true });
  const firstButton = () => focus(document.querySelector('#acts button'));
  const SHAPE = 'M150 262C60 196 8 146 8 84 8 36 42 8 80 8 112 8 138 26 150 54 162 26 188 8 220 8 258 8 292 36 292 84 292 146 240 196 150 262Z';
  let held = null, phase = 'closed', alive = true;

  const door = (side, fill) => `<div class="door ${side}">${svg(`<path d="${SHAPE}" fill="${fill}"/><path d="M34 84C34 54 54 34 80 34" fill="none" stroke="#ff9a96" stroke-width="9" stroke-linecap="round"/><path d="M150 262C60 196 8 146 8 84M292 84C292 146 240 196 150 262" fill="none" stroke="#8e1f38" stroke-width="5"/>`, '0 0 300 270')}</div>`;
  stage.className = 'heart';
  stage.innerHTML = `<div id="locket"><div class="hollow">${svg(`<path d="${SHAPE}" fill="#4a1230"/><path d="${SHAPE}" transform="translate(27 24) scale(.82)" fill="#ffb27a"/>`, '0 0 300 270')}</div>
    ${door('l', '#e2475a')}${door('r', '#cc3550')}
    <div class="clasp">${svg('<rect x="22" y="30" width="56" height="40" rx="9" fill="#ffcf57"/><path d="M50 30H69a9 9 0 0 1 9 9V61a9 9 0 0 1-9 9H50Z" fill="#e0a52a"/><circle cx="50" cy="46" r="6" fill="#6b4300"/><path d="M47 48H53L55 61H45Z" fill="#6b4300"/>')}</div>
    <button id="unlock" aria-label="Open the heart"></button></div><div id="veil"></div><p id="thought" role="status"></p>`;
  count('Round 2: The heart');

  // ---------- Looking through the moments ----------
  const moments = shuffle(heart.moments).map((m, i) => {
    const el = document.createElement('button');
    el.className = 'moment'; el.setAttribute('aria-label', m.name); el.innerHTML = svg(m.art);
    const it = { m, el, r: (i % 2 ? 1 : -1) * (3 + Math.random() * 7) };
    el.onclick = () => pick(it);
    stage.append(el);
    return it;
  });

  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight, area = Math.min(W, 820);
    const cols = area > H * 1.15 ? 3 : 2, rows = moments.length / cols, cw = area / cols, ch = H / rows;
    const s = Math.min(cw * .74, ch * .78, 200);
    stage.style.setProperty('--s', s + 'px');
    moments.forEach((it, i) => {
      let x = (W - area) / 2 + (i % cols + .5) * cw - s / 2, y = ((i / cols | 0) + .5) * ch - s / 2, k = 1, r = it.r;
      if (phase === 'closed') { x = (W - s) / 2; y = (H - s) / 2; k = .2; }
      if (it === held) { k = Math.min(W * .6, H * .52, 320) / s; x = (W - s) / 2; y = H * .66 - s / 2; r = 0; }
      for (const [p, v] of [['--x', x + 'px'], ['--y', y + 'px'], ['--k', k], ['--r', r + 'deg']]) it.el.style.setProperty(p, v);
    });
  }
  const sizer = new ResizeObserver(layout);
  sizer.observe(stage);

  $('#unlock').onclick = async () => {
    if (phase !== 'closed') return;
    phase = 'opening'; stage.classList.add('unlocked'); say('', 'Ask the Holy Spirit to show you what’s here.');
    await wait(900); if (!alive) return;
    stage.classList.add('inside');
    await wait(350); if (!alive) return;
    phase = 'look'; stage.classList.add('spread'); layout(); ask();
    focus(moments[0].el);
  };
  $('#veil').onclick = () => phase === 'look' && held && back();

  const ask = () => say('What doesn’t belong here?', 'Pick up a moment and listen to the thought behind it.');
  const bubble = text => { const t = $('#thought'); t.textContent = text ? `“${text}”` : ''; t.classList.toggle('on', !!text); };

  function pick(it) {
    if (phase !== 'look' || held) return;
    held = it; it.el.classList.add('held'); stage.classList.add('listening'); layout(); bubble(it.m.thought);
    say('', 'Does this belong?', [['Put it back', back], ['Doesn’t belong', judge, true]]);
    firstButton();
  }
  function back() {
    const it = held;
    if (!it) return;
    held = null; stage.classList.remove('listening'); bubble(''); layout(); ask(); focus(it.el);
    wait(400).then(() => held !== it && it.el.classList.remove('held'));
  }
  function judge() {
    if (!held) return;
    if (!held.m.odd) {
      held.el.classList.add('stays');
      say('This one can stay', held.m.stay, [['Keep listening', back, true]]);
    } else {
      phase = 'found';
      say('You found it', heart.found, [['See what fed it', showRoots, true]]);
    }
    firstButton();
  }

  // ---------- Healing: roots, name, repent, renounce, give, fill ----------
  const ENDS = [[62, 440], [180, 470], [298, 440]];
  const PATHS = ['M168 232C150 300 70 320 62 440', 'M180 236C196 310 164 380 180 470', 'M192 232C214 300 296 320 298 440'];
  const seen = new Set(), cut = new Set();
  let step = '';

  function showRoots() {
    bubble(''); held = null; moments.forEach(it => it.el.remove()); moments.length = 0;
    stage.classList.remove('listening'); stage.classList.add('healing');
    stage.insertAdjacentHTML('beforeend', `<div id="scene"><svg viewBox="0 0 360 520">
      <defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff8dc"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></linearGradient></defs>
      <path id="light" d="M110-400H250L350 480H10Z" fill="url(#ray)"/>
      <g id="place"><ellipse cx="180" cy="236" rx="62" ry="17" fill="#2a0a1e"/><ellipse cx="180" cy="233" rx="50" ry="11" fill="#16040f"/></g>
      ${heart.roots.map((r, i) => `<g class="root" data-i="${i}" role="button" tabindex="0" aria-label="Root ${i + 1}"><path d="${PATHS[i]}" fill="none" stroke="#1d0715" stroke-width="13" stroke-linecap="round"/><path d="${PATHS[i]}" fill="none" stroke="#6b3a5c" stroke-width="4" stroke-linecap="round"/><path class="hit" d="${PATHS[i]}"/><circle class="knot" cx="${ENDS[i][0]}" cy="${ENDS[i][1]}" r="31"/><g transform="translate(${ENDS[i]}) scale(1.6)">${r.icon}</g></g>`).join('')}
      <g id="tree"><path d="M172 238Q178 180 168 130L180 90 192 130Q182 180 190 238Z" fill="#8a5a34"/><g fill="#4f9d3c"><circle cx="118" cy="120" r="50"/><circle cx="242" cy="120" r="50"/><circle cx="180" cy="72" r="62"/></g><g fill="#74c152"><circle cx="112" cy="108" r="36"/><circle cx="232" cy="106" r="36"/><circle cx="172" cy="58" r="46"/></g>
      ${[[180, 32], [140, 62], [220, 62], [180, 88], [92, 98], [268, 98], [120, 140], [240, 140], [180, 132]].map(([x, y], i) => `<g class="fruit" style="--d:${.7 + i * .12}s"><circle cx="${x}" cy="${y}" r="14" fill="#ff7043"/><path d="M${x} ${y - 14}a14 14 0 0 1 0 28Z" fill="#e2502a"/><path d="M${x} ${y - 13}q2-8 9-8-1 8-9 8Z" fill="#cdeb9a"/></g>`).join('')}</g>
      <g id="thing" role="button" tabindex="-1" aria-label="${odd.name}"><g class="lift"><g class="flip"><g class="front" transform="translate(88 42) scale(1.84)">${odd.art}</g>
      <g class="behind" transform="translate(88 42) scale(1.84)"><rect x="17" y="5" width="66" height="90" rx="3" fill="#8b7b90"/><rect x="24" y="12" width="52" height="76" rx="2" fill="#3a2540"/><path d="M24 12H76L68 21H33V80L24 88Z" fill="#24142a"/></g></g></g></g></svg></div>`);
    const scene = $('#scene');
    scene.addEventListener('click', e => tapRoot(e.target.closest('.root')));
    scene.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.target.closest('.root')) tapRoot(e.target.closest('.root'));
      else if (e.target.closest('#thing')) tapThing();
    });
    // A swipe across a root cuts it, one root per swipe so each is renounced on its own.
    let swiped = false;
    scene.addEventListener('pointerdown', () => swiped = false);
    scene.addEventListener('pointermove', e => {
      if (step !== 'renounce' || !e.buttons || swiped) return;
      const root = document.elementFromPoint(e.clientX, e.clientY)?.closest('.root');
      if (root) { swiped = true; tapRoot(root); }
    });
    dragThing();
    step = 'feed';
    say('It has roots', 'Tap each one to see what kept it alive.');
  }

  async function tapRoot(el) {
    if (!el) return;
    const i = +el.dataset.i, r = heart.roots[i];
    if (step === 'feed') {
      seen.add(i); el.classList.add('seen'); bubble(r.fed);
      const left = heart.roots.length - seen.size;
      say('This fed it', left ? `${left} more to look at.` : 'That’s how it stayed alive.', left ? [] : [['Name it', nameIt, true]]);
    } else if (step === 'renounce' && !cut.has(i)) {
      cut.add(i); el.classList.add('cut'); el.setAttribute('tabindex', '-1');
      bubble(r.cut);
      const left = heart.roots.length - cut.size;
      say('Renounce it', left ? 'It doesn’t get that power anymore. Cut the next one.' : 'Nothing is holding it in place now.');
      if (!left) { step = ''; await wait(1700); if (alive) give(); }
    }
  }

  function nameIt() {
    step = 'name'; bubble(odd.thought);
    const ask = text => say('What is this?', text, heart.names.map(([label, hint]) => [label, () => hint ? ask(hint) : named()]));
    ask('Call it what it is.');
    firstButton();
  }
  function named() {
    bubble('');
    say(`This is ${name}`, 'It isn’t who you are. In Christ you’re a new creation, and this belongs to the old man.', [['I don’t want it', repent, true]]);
    firstButton();
  }
  function repent() {
    step = 'repent'; $('#thing').setAttribute('tabindex', '0'); stage.classList.add('grab');
    say('Repent', 'That means change your mind about it. Tap the letter to turn it over.');
    focus($('#thing'));
  }
  async function turned() {
    step = ''; $('.flip').classList.add('edge');
    await wait(230); if (!alive) return;
    $('#thing').classList.add('turned'); $('.flip').classList.remove('edge'); stage.classList.remove('grab');
    say('Repent', heart.repent, [['Jesus, I was wrong about this', () => {
      step = 'renounce'; stage.classList.add('cutting');
      say('Renounce it', 'Take back the power you gave it. Swipe or tap each root to cut it.');
      focus($('.root'));
    }, true]]);
    firstButton();
  }
  function give() {
    step = 'give'; bubble(''); stage.classList.remove('cutting'); stage.classList.add('lit', 'grab');
    say('Give it to Jesus', 'Ask Him to take it and set you free. Lift it up into the light.');
    focus($('#thing'));
  }
  async function given() {
    step = ''; stage.classList.remove('grab'); $('#thing').classList.add('gone'); $('#thing').setAttribute('tabindex', '-1');
    say('He takes it', '“If we confess our sins, he is faithful and just to forgive us our sins.” 1 John 1:9');
    $('#thing').blur(); await wait(3800); if (!alive) return;
    say('Don’t leave it empty', 'Ask the Holy Spirit to cleanse this place and fill it with His peace.', [['Holy Spirit, fill me', fill, true]]);
    firstButton();
  }
  async function fill() {
    stage.classList.add('filled'); say('', 'Come, Holy Spirit.');
    await wait(2300); if (!alive) return;
    say('The fruit of the Spirit', 'Love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control.', [['See what changed', () => {
      bubble(heart.renewed); say('A renewed mind', heart.filled, [['One last thing', quiet, true]]); firstButton();
    }, true]]);
    firstButton();
  }
  function quiet() {
    bubble('Search me, O God, and know my heart.');
    say('Now your own heart', 'Take a minute with Psalm 139:23. Is there anything He wants to show you? Nothing here is saved.',
      [['Open it again', () => go('heart')], ['Round 3', () => go('closet'), true]]);
    window.dispatchEvent(new CustomEvent('inspect:heart-complete', { detail: { heart: name } }));
  }

  // The thing can be tapped, or dragged up into the light.
  function tapThing() { if (step === 'repent') turned(); else if (step === 'give') given(); }
  function dragThing() {
    liftable($('#thing'), $('.lift'), $('#scene svg'), () => step === 'give', given);
    $('#thing').addEventListener('click', () => step === 'repent' && turned());
  }

  layout();
  say('Round 2', 'Now look inside a heart. Something in here should never have been there. Tap to open it.');
  return () => { alive = false; sizer.disconnect(); };
}
