// Round 4 of Inspect: a phone full of unsent messages. They all sound kind.
// The player shines a light on the motive under each one, sees where gossip goes,
// repents, and turns the words into prayer and real kindness. The words live in DISGUISE.

const GLASSES = '<g><path d="M8 40Q22 30 40 38L38 44Q24 38 11 46ZM92 40Q78 30 60 38L62 44Q76 38 89 46Z" fill="#2b1a2e"/><circle cx="27" cy="55" r="15" fill="#fff" fill-opacity=".55" stroke="#2b1a2e" stroke-width="6"/><circle cx="73" cy="55" r="15" fill="#fff" fill-opacity=".55" stroke="#2b1a2e" stroke-width="6"/><path d="M42 54Q50 48 58 54" fill="none" stroke="#2b1a2e" stroke-width="6"/><path d="M44 56Q36 76 50 77T56 56Z" fill="#f0a98c"/><path d="M50 78Q38 72 24 86 38 92 50 85 62 92 76 86 62 72 50 78Z" fill="#2b1a2e"/></g>';
const FLAME = '<path d="M50 96C24 96 14 76 24 56 30 44 40 40 40 22 40 14 38 8 36 4 58 12 66 30 64 44 70 42 72 36 72 30 86 46 90 62 82 78 76 90 64 96 50 96Z" fill="#ff7a2e"/><path d="M50 96C36 96 30 84 36 72 40 64 48 60 49 48 62 58 68 70 64 82 62 92 56 96 50 96Z" fill="#ffd23f"/>';

const DISGUISE = {
  // `mask` marks the three that are gossip, and says what each one is dressed up as.
  drafts: [
    { to: 'Group chat', color: '#e2475a', text: 'Please pray for Josh. He might not graduate.', under: 'I wanted to be the first one to tell it.',
      mask: 'prayer', why: 'It sounds like prayer. But it was news, and it wasn’t yours to share.' },
    { to: 'Emma', color: '#e08a2e', text: 'I’m just worried about Josh. Did you hear what happened?', under: 'I like how close we feel when we talk about him.',
      mask: 'concern', why: 'Real concern goes to Josh. This one used him to feel close to someone else.' },
    { to: 'Emma', color: '#e08a2e', text: 'I love Josh, but honestly, he did this to himself.', under: 'Next to him, I look pretty good.',
      mask: 'honesty', why: 'It calls itself honesty. Underneath, it needs him to look bad.' },
    { to: 'Josh', color: '#2f8fcb', text: 'Thanks for trusting me. How are you doing today?', under: 'I don’t want him to go through this alone.',
      why: 'You’re talking to him, not about him.' },
    { to: 'Coach Reed', color: '#3c9a6a', text: 'Josh said something that scared me. Can we check on him today?', under: 'I’m afraid he could get hurt.',
      why: 'If someone could get hurt, telling a trusted adult isn’t gossip. It’s love.' },
    { to: 'Group chat', color: '#e2475a', text: 'You’d have to ask Josh about that. How was the game?', under: 'It’s his story, so it’s his to tell.',
      why: 'You kept his trust, and you didn’t make a scene doing it.' }
  ],
  spread: [
    { who: 'You', color: '#8a5cc4', text: 'Please pray for Josh. He might not graduate.', say: 'It’s one message, to people you trust.' },
    { who: 'Emma', color: '#e08a2e', text: 'Josh is failing everything.', say: 'It got shorter, and it got worse.' },
    { who: 'Someone you don’t know', color: '#6f7a8c', text: 'Josh got kicked out for cheating.', say: 'Now it isn’t even true, and you can’t take it back.' },
    { who: 'Josh', color: '#2f8fcb', text: 'I only told you.', say: 'Sooner or later, it gets back to them.' }
  ],
  prayer: 'Please help Josh. Give him courage, and show me how to be a real friend.',
  replies: [
    { text: 'I’m with you. Want to study together Thursday?', good: true },
    { text: 'Everybody’s asking about you.', hint: 'That puts more weight on him. What would lift some off?' },
    { text: 'You should have studied more.', hint: 'It might be true, but it won’t build him up right now.' }
  ],
  answer: 'Thank you. I really needed that.'
};

function startDisguise({ stage, say, wait, svg, shuffle, count, go, menu }) {
  const $ = s => stage.querySelector(s);
  const focus = el => el?.focus({ preventScroll: true });
  const firstButton = () => focus(document.querySelector('#acts button'));
  let phase = 'closed', alive = true, held = null;

  const face = m => `<b class="face" style="background:${m.color}" aria-hidden="true">${(m.to || m.who)[0]}</b>`;
  const note = (m, extra = '') => `${face(m)}<span class="words"><small>${m.to ? 'To: ' + m.to : m.who}</small><span>${m.text}</span></span>${extra}`;

  stage.className = 'heart phone';
  stage.innerHTML = `<div id="locket" class="handset"><div class="hollow">${svg('<rect width="200" height="360" rx="30" fill="#1b1426"/><rect x="10" y="12" width="180" height="336" rx="20" fill="#eef0ff"/><g fill="#c9cdf2"><rect x="24" y="44" width="110" height="40" rx="14"/><rect x="24" y="96" width="140" height="40" rx="14"/><rect x="24" y="148" width="92" height="40" rx="14"/></g><g fill="#8a94e6"><rect x="66" y="204" width="110" height="40" rx="14"/><rect x="46" y="256" width="130" height="40" rx="14"/></g>', '0 0 200 360')}</div>
    <div class="shutter">${svg(`<rect x="10" y="12" width="180" height="336" rx="20" fill="#7a86d8"/><path d="M10 210Q60 150 110 200T190 180V328a20 20 0 0 1-20 20H30a20 20 0 0 1-20-20Z" fill="#6370c6"/><path d="M10 270Q70 220 120 262T190 250V328a20 20 0 0 1-20 20H30a20 20 0 0 1-20-20Z" fill="#4f5cb0"/>
      <path d="M40 92H160a18 18 0 0 1 18 18V196a18 18 0 0 1-18 18H92L66 238V214H40a18 18 0 0 1-18-18V110a18 18 0 0 1 18-18Z" fill="#fff"/><path d="M100 92H160a18 18 0 0 1 18 18V196a18 18 0 0 1-18 18H100Z" fill="#ece8f5"/>
      <g transform="translate(40 88) scale(1.2)">${GLASSES}</g><rect x="70" y="330" width="60" height="5" rx="2.500" fill="#fff"/><rect x="76" y="22" width="48" height="12" rx="6" fill="#1b1426"/>`, '0 0 200 360')}</div>
    <button id="unlock" aria-label="Unlock the phone"></button></div><div id="drafts"></div><div id="veil"></div><div id="card"></div><p id="thought" role="status"></p>`;
  count('Round 4: The disguise');

  const bubble = text => { const t = $('#thought'); t.textContent = text ? `“${text}”` : ''; t.classList.toggle('on', !!text); };

  // ---------- Look at each draft ----------
  const drafts = shuffle(DISGUISE.drafts).map(m => {
    const el = document.createElement('button');
    el.className = 'draft'; el.innerHTML = note(m, '<i class="mark" aria-hidden="true"></i>');
    const it = { m, el, done: false };
    el.onclick = () => pick(it);
    $('#drafts').append(el);
    return it;
  });
  const left = () => drafts.filter(d => !d.done).length;

  $('#unlock').onclick = async () => {
    if (phase !== 'closed') return;
    phase = 'opening'; stage.classList.add('unlocked'); say('', 'You’ve got six messages ready to send.');
    await wait(800); if (!alive) return;
    stage.classList.add('inside');
    await wait(350); if (!alive) return;
    phase = 'look'; stage.classList.add('listed'); ask(); focus(drafts[0].el);
  };
  const ask = () => say('They all sound kind', left() === 6 ? 'Josh told you something in private. Open each message and look underneath.' : `${left()} left to check.`);

  function pick(it) {
    if (phase !== 'look' || held || it.done) return;
    held = it;
    $('#card').innerHTML = `<div class="draft big">${note(it.m)}</div><div class="under"><p>${it.m.under}</p><span class="lamp" aria-hidden="true">${svg('<circle cx="50" cy="50" r="46" fill="#ffd23f"/><circle cx="50" cy="50" r="30" fill="#fff6c9"/>')}</span></div>`;
    stage.classList.add('reading');
    lamp();
    say('', 'It sounds fine. What’s underneath it?', [['Put it back', back], ['Shine the light', reveal, true]]);
    firstButton();
  }
  // Slide the light across to uncover the motive. The button does the same thing.
  let shown = false;
  function lamp() {
    const u = $('.under');
    let on = false;
    shown = false;
    const to = e => { const b = u.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; if (x > (+u.dataset.x || 0)) { u.dataset.x = x; u.style.setProperty('--seen', Math.min(1, x)); } if (x > .82) reveal(); };
    u.addEventListener('pointerdown', e => { on = true; u.setPointerCapture(e.pointerId); u.classList.add('sliding'); to(e); });
    u.addEventListener('pointermove', e => on && !shown && to(e));
    for (const end of ['pointerup', 'pointercancel']) u.addEventListener(end, () => { on = false; u.classList.remove('sliding'); });
  }
  function reveal() {
    if (shown || !held) return;
    shown = true;
    const u = $('.under'); u.classList.remove('sliding'); u.classList.add('lit-up'); u.style.setProperty('--seen', 1);
    choose('Now that you can see why, would you send it?');
  }
  function choose(text) {
    say('', text, [['Send it', () => decide(true)], ['Don’t send it', () => decide(false)]]);
    firstButton();
  }
  function decide(send) {
    const { m } = held;
    if (send && m.mask) return choose('The words are kind. Read what’s underneath once more.');
    held.done = true; held.el.disabled = true; held.el.classList.add(m.mask ? 'stopped' : 'sent');
    say(m.mask ? 'It was wearing a disguise' : send ? 'Good to send' : 'This one was okay to send', m.why, [[left() ? 'Next message' : 'What if you’d sent it?', left() ? back : spread, true]]);
    firstButton();
  }
  function back() {
    const it = held;
    if (!it) return;
    held = null; stage.classList.remove('reading'); ask();
    const nextUp = it.done ? drafts.find(d => !d.done) : it;
    nextUp.el.scrollIntoView({ block: 'nearest' }); focus(nextUp.el);
  }
  $('#veil').onclick = () => phase === 'look' && held && !held.done && back();

  // ---------- Where gossip goes ----------
  function spread() {
    phase = 'spread'; held = null;
    stage.classList.remove('reading', 'listed'); stage.classList.add('chain');
    $('#card').innerHTML = '';
    let n = 0;
    const step = () => {
      const s = DISGUISE.spread[n++], last = n === DISGUISE.spread.length;
      $('#card').insertAdjacentHTML('beforeend', `<div class="draft hop${last ? ' home' : ''}">${note(s, last ? '' : `<i class="fire" style="--f:${16 + n * 10}px" aria-hidden="true">${svg(FLAME)}</i>`)}</div>`);
      stage.style.setProperty('--heat', n / 4);
      say(['You send it', 'An hour later', 'By lunch', 'That night'][n - 1], s.say, [[last ? 'Stop it here' : 'Keep following it', last ? sorry : step, true]]);
      firstButton();
    };
    step();
  }

  // ---------- Repent, and ask for a guard ----------
  function sorry() {
    phase = 'sorry'; stage.classList.remove('chain'); stage.classList.add('naming');
    const masked = DISGUISE.drafts.filter(d => d.mask);
    $('#card').innerHTML = masked.map(m => `<button class="draft masked" aria-label="Delete: ${m.text}">${note(m, `<i class="mask" aria-hidden="true">${svg(GLASSES)}</i>`)}<em>Dressed up as ${m.mask}</em></button>`).join('');
    say('This is gossip', '“Where no wood is, there the fire goeth out.” Proverbs 26:20. You can stop it before it starts.', [['Jesus, I’m sorry', () => {
      phase = 'delete'; stage.classList.add('deleting');
      say('Repent', 'You don’t need these anymore. Swipe or tap each one to delete it.');
      focus($('.masked'));
    }, true]]);
    firstButton();
    $('#card').querySelectorAll('.masked').forEach(el => {
      let x0 = null, dx = 0;
      const slide = x => { dx = x; el.style.transform = x ? `translateX(${x}px)` : ''; };
      el.addEventListener('pointerdown', e => { if (phase === 'delete') { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('sliding'); } });
      el.addEventListener('pointermove', e => x0 !== null && slide(e.clientX - x0));
      el.addEventListener('pointercancel', () => { x0 = null; el.classList.remove('sliding'); slide(0); });
      el.addEventListener('pointerup', () => {
        if (x0 === null) return;
        x0 = null; el.classList.remove('sliding');
        if (Math.abs(dx) > 50) remove(el, Math.sign(dx)); else if (Math.abs(dx) >= 6) slide(0);
      });
      el.addEventListener('click', () => phase === 'delete' && Math.abs(dx) < 6 && remove(el, 1));
    });
  }
  async function remove(el, way) {
    if (el.disabled) return;
    el.disabled = true; el.style.transform = `translateX(${way * 120}%)`; el.style.opacity = 0;
    const next = $('.masked:not(:disabled)');
    if (next) return focus(next);
    phase = 'guard'; say('Deleted', 'If we confess, He is faithful to forgive. 1 John 1:9');
    await wait(1900); if (!alive) return;
    $('#card').innerHTML = ''; bubble('Set a watch, O Lord, before my mouth; keep the door of my lips.');
    say('Ask Him to guard your words', 'That’s David’s prayer in Psalm 141:3. You can pray it before you hit send.', [['Guard my words, Lord', pray, true]]);
    firstButton();
  }

  // ---------- Turn it into the real thing ----------
  const compose = (to, color, text) => { $('#card').innerHTML = `<div class="draft big compose">${note({ to, color, text })}</div>`; };
  function pray() {
    phase = 'pray'; bubble(''); compose('…', '#8a5cc4', 'Please pray for Josh.');
    const put = text => { say('Now make it real', text, [['Group chat', () => put('That’s the disguise again. Who can actually help him?')], ['Jesus', () => {
      compose('Jesus', '#e0a52a', DISGUISE.prayer); stage.classList.add('prayed');
      say('Pray it', 'This time it really is a prayer. It went to the One who can help.', [['Amen', write, true]]); firstButton();
    }]]); firstButton(); };
    put('You said to pray for Josh. So who should this go to?');
  }
  function write() {
    phase = 'write'; compose('Josh', '#2f8fcb', '…');
    const options = shuffle(DISGUISE.replies);
    const put = text => { say('', text, options.map(o => [o.text, () => o.good ? sent(o.text) : put(o.hint)]), true); firstButton(); };
    put('Now talk to Josh, not about him.');
  }
  async function sent(text) {
    compose('Josh', '#2f8fcb', text); say('', 'Sent.');
    await wait(1300); if (!alive) return;
    $('#card').insertAdjacentHTML('beforeend', `<div class="draft big reply">${note({ who: 'Josh', color: '#2f8fcb', text: DISGUISE.answer })}</div>`);
    say('Words that give grace', 'Ephesians 4:29 says to speak what builds people up. That’s kindness, goodness and faithfulness.', [['One last thing', quiet, true]]);
    firstButton();
  }
  function quiet() {
    say('Who do you talk about?', 'Ask Jesus if there’s a story you told that wasn’t yours, and how to make it right. Nothing here is saved.', [['All rounds', menu], ['Open it again', () => go('disguise'), true]]);
    window.dispatchEvent(new CustomEvent('inspect:disguise-complete'));
  }

  say('Round 4', 'Some things don’t look wrong at all. They’re wearing a disguise. Tap to unlock the phone.');
  return () => { alive = false; stage.style.removeProperty('--heat'); };
}
