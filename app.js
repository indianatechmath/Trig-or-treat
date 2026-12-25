/*
 * TRIG ARCADE — app logic (no dependencies, works from file://)
 * ---------------------------------------------------------------
 * Flow: Home (pick a theme) → Levels → [theme setup] → Quiz (6 questions) → Results.
 * Everything a theme shows or plays goes through the theme interface below;
 * this file has no theme-specific code.
 *
 * THE THEME INTERFACE
 * A theme file does  (window.TrigThemes = window.TrigThemes || []).push({ ... })
 * with these fields (everything except id and name is optional):
 *   id, name, tagline         identity, shown on the home screen
 *   preview(el)               draw a small picture for the home-screen card
 *   setup(el, done)           a step before the round (e.g. pick a character); call done() to start
 *   mount(el)                 draw the starting scene in the stage element
 *   onCorrect(n, tries)       n = correct answers so far this round (1–6), tries = 1, 2 or 3
 *   onWrong(triesLeft)        a wrong answer that still has tries left
 *   onOutOfTries()            the question was missed
 *   onNext()                  the student pressed Next (finish anything still waiting, e.g. a pick)
 *   finale(solved, total)     end of round (the stage is now on the results screen)
 *   coach                     { name, html(), voice } : the theme's coach; voice = { pitch, rate }
 *   cheers                    [null, [try-1 lines], [try-2 lines], [try-3 lines]]
 *   idle, hmm                 lines while waiting, lines after a wrong answer
 *   ranks                     [[min %, rank name, pixel-text style, spoken line], ...]
 *   sounds                    { correct(tries, words), wrong(), out(), finale(solved, total, rankIndex, words) }
 * A theme may put its own controls on the page (e.g. a picker). Mark them with
 * data-theme-ui so the Enter key works on them instead of jumping to the next question.
 * The stage is a CSS size container named "stage", so a scene can use cqw/cqh units.
 */
(function () {
  'use strict';

  const BANK = window.TrigBank;
  const PX = window.Art;
  const SFX = window.Sfx;
  const THEMES = window.TrigThemes || [];
  const $ = s => document.querySelector(s);
  const STORE_KEY = 'trigPractice.v2';   // v2: rounds became 6 questions, so older best scores aren't comparable
  const MODE = 'trig';
  const ROUND = 6;
  const MAX_TRIES = 3;
  const POINTS = [0, 3, 2, 1]; // points for a correct answer on try 1, 2, 3
  const ACCENTS = [['#7fdcb4', '#2f9f73'], ['#9cc4ff', '#4f7fd8'], ['#ffc85a', '#d98a12'], ['#ff9fd0', '#d84f98']];
  const LEVEL_ICON = ['θ', '∿', '≡', '△'];   // angles · waves · identities · triangles

  /* ---------- what a theme can override ---------- */
  const DEFAULTS = {
    coach: { name: 'Coach', html: () => '', voice: { pitch: 1.2, rate: 1.05 } },
    cheers: [null,
      ['Excellent!', 'Amazing!', 'Perfect!', 'Brilliant!'], // first try
      ['Good job!', 'Nice work!', 'Well done!'],            // second try
      ['You got it!', 'Good job!', 'Way to go!'],           // third try
    ],
    idle: ['You can do this!', 'Take your time.', 'Think it through.', 'Check every choice.'],
    hmm: ['Hmm, try again!', 'Not quite. Try again!', 'Close! Try again!'],
    ranks: [ // [min %, name, pixel-text style, spoken line]
      [90, 'Trig Master', 'gem', "Incredible! You're a Trig Master!"],
      [75, 'Gold', 'gold', 'Excellent work! You reached Gold!'],
      [55, 'Silver', 'iron', 'Good job! Silver rank. Keep going!'],
      [35, 'Bronze', 'dirt', 'Nice effort! Keep practicing!'],
      [0, 'Rookie', 'stone', "Everyone starts somewhere. Let's go again!"],
    ],
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- persistent progress (safe if storage is blocked) ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable — ignore */ }
  }
  const saved = load();
  saved.best = saved.best || {};
  saved.totals = saved.totals || { answered: 0, correct: 0 };

  /* ---------- the current theme ---------- */
  let theme = THEMES.find(t => t.id === saved.theme) || THEMES[0];
  const T = key => (theme && theme[key]) || DEFAULTS[key];
  // call a theme hook without letting a theme bug break the quiz
  function hook(name, ...args) {
    if (!theme || typeof theme[name] !== 'function') return undefined;
    try { return theme[name](...args); } catch (e) { console.error(`theme ${theme.id}.${name}:`, e); return undefined; }
  }
  function sound(kind, ...args) {
    const s = theme && theme.sounds && theme.sounds[kind];
    if (s) { try { s(...args); } catch (e) { console.error(e); } return; }
    const voice = T('coach').voice;
    if (kind === 'correct') SFX.correct(args[0], args[1], voice);
    else if (kind === 'wrong') SFX.wrong();
    else if (kind === 'out') SFX.out();
    else if (kind === 'finale') SFX.victory(args[2], args[3], voice);
  }
  function setTheme(t) {
    theme = t;
    saved.theme = t.id;
    save(saved);
    document.body.dataset.theme = t.id;
    document.querySelectorAll('.theme-card').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.theme === t.id)));
  }

  /* ---------- state ---------- */
  const S = { level: 1, queue: [], idx: 0, tries: 0, done: false, opts: [], tally: [0, 0, 0, 0], points: 0, solved: 0, solvedNow: false };
  const stage = $('#stage');

  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== 'screen-' + id; });
    document.body.dataset.screen = id;
    if (id !== 'quiz') closeShow();
    window.scrollTo(0, 0);
  }

  // play a reaction animation on a character element
  function react(charEl, cls) {
    if (!charEl) return;
    charEl.classList.remove('jump', 'shake', 'sad');
    void charEl.offsetWidth; // restart the animation
    if (cls) charEl.classList.add(cls);
  }
  const coachChar = () => $('#coach').firstElementChild;

  /* ---------- PC or phone version ----------
   * The version is detected: a phone gets the phone version (one tall column), a tablet goes by how it
   * is held, and a computer gets the PC version (wide) unless its window is very narrow.
   * The switch button on the home page overrides that until the tab is closed.
   * The CSS reads the result from <html>. */
  const PHONE_WIDTH = 460, PC_WIDTH = 1100;
  const root = document.documentElement;
  const viewport = $('meta[name="viewport"]');
  const VIEWPORT = viewport.content;
  const SWITCH_KEY = 'trigPractice.version';
  let device = null;
  let chosen = null;   // 'pc' or 'phone' once the player has used the switch button
  try { chosen = sessionStorage.getItem(SWITCH_KEY); } catch (e) { /* storage unavailable: just detect */ }
  if (chosen !== 'pc' && chosen !== 'phone') chosen = null;
  const isPhoneScreen = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  function detect() {
    if (isPhoneScreen()) return 'phone';
    if (matchMedia('(pointer: coarse)').matches && matchMedia('(orientation: portrait)').matches) return 'phone'; // a tablet held upright
    return window.innerWidth <= 640 ? 'phone' : 'pc';
  }
  function layout() {
    const w = device === 'phone' ? Math.min(root.clientWidth, PHONE_WIDTH) : root.clientWidth;
    root.classList.toggle('is-wide', device !== 'phone' && w >= 960);
    root.classList.toggle('is-mid', w <= 760);
    root.classList.toggle('is-compact', w <= 640);
    root.classList.toggle('is-tiny', w <= 400);
  }
  function setDevice(d) {
    device = d;
    root.dataset.device = d;
    if (d !== 'phone' && root.classList.contains('show-open')) closeShow();   // the full-screen scene is phone only
    // the PC version on a phone: lay the page out as wide as a computer screen (computers ignore this tag)
    viewport.content = d === 'pc' && isPhoneScreen() ? `width=${PC_WIDTH}` : VIEWPORT;
    $('#device-switch').textContent = d === 'phone' ? '🖥️ Switch to PC version' : '📱 Switch to phone version';
    layout();
  }
  function autoDevice() {
    const d = chosen || detect();
    if (d !== device) setDevice(d); else layout();
  }
  window.addEventListener('resize', () => { autoDevice(); fitExpr(); fitSteps(); });
  $('#device-switch').addEventListener('click', () => {
    chosen = device === 'phone' ? 'pc' : 'phone';
    try { sessionStorage.setItem(SWITCH_KEY, chosen); } catch (e) { /* storage unavailable */ }
    setDevice(chosen);
    window.scrollTo(0, 0);
  });

  /* ---------- home: theme picker ---------- */
  function buildThemeCards() {
    const box = $('#themes');
    box.innerHTML = '';
    THEMES.forEach(t => {
      const b = document.createElement('button');
      b.className = 'theme-card';
      b.dataset.theme = t.id;
      b.setAttribute('aria-pressed', String(saved.theme === t.id));
      const coach = t.coach || DEFAULTS.coach;
      b.innerHTML = `<span class="theme-preview" aria-hidden="true"></span>
        <span class="theme-coach" aria-hidden="true">${coach.html ? coach.html() : ''}</span>
        <span class="theme-name">${t.name}</span>
        <span class="theme-tag">${t.tagline || ''} Coach: ${coach.name}.</span>
        <span class="theme-last">★ Last played</span>
        <span class="btn primary small theme-play" aria-hidden="true">${PX.icon('play')} Play</span>`;
      try { if (t.preview) t.preview(b.querySelector('.theme-preview')); } catch (e) { console.error(e); }
      b.addEventListener('click', () => { setTheme(t); openLevels(); });
      box.appendChild(b);
    });
  }

  /* ---------- level select ---------- */
  function openLevels() {
    PX.setText($('#level-title'), theme.name, 'title');
    const coach = T('coach');
    $('#guide-char').innerHTML = coach.html ? coach.html() : '';
    $('#guide-char').title = `Tap ${coach.name} to say hi`;
    $('#guide-say').innerHTML = `<b>${coach.name}:</b> Pick a level! Every round has <b>${ROUND} questions</b>, and you get three tries on each.`;
    const box = $('#levels');
    box.innerHTML = '';
    BANK.LEVELS[MODE].forEach((L, i) => {
      const best = saved.best[`${theme.id}-${L.level}`];
      let stars = '';
      for (let k = 1; k <= 4; k++) stars += PX.icon(k <= L.level ? 'star' : 'starOff');
      const b = document.createElement('button');
      b.className = 'level-card';
      b.style.setProperty('--accent', ACCENTS[i][0]);
      b.style.setProperty('--accent-d', ACCENTS[i][1]);
      b.innerHTML = `<span class="lv-badge" aria-hidden="true">${LEVEL_ICON[i]}</span>
        <div class="lv-num">Level ${L.level}<span class="lv-stars" aria-label="Difficulty ${L.level} of 4">${stars}</span></div>
        <div class="lv-name">${L.name}</div>
        <div class="lv-topics">${L.topics}</div>
        <div class="lv-best">${best ? `Best round: <b>${best.pct}%</b> · ${best.solved}/${ROUND} solved · ${best.rank}` : `${BANK.problems[MODE][L.level].length} questions · not played yet`}</div>`;
      b.addEventListener('click', () => startRound(L.level));
      box.appendChild(b);
    });
    show('level');
  }

  /* ---------- quiz ---------- */
  function startRound(level) {
    S.level = level;
    if (typeof theme.setup === 'function') {
      $('#setup-area').innerHTML = '';
      show('setup');
      hook('setup', $('#setup-area'), () => beginRound(level));
    } else {
      beginRound(level);
    }
  }

  function beginRound(level) {
    S.level = level;
    S.queue = shuffle(BANK.problems[MODE][level]).slice(0, ROUND);
    S.idx = 0; S.tally = [0, 0, 0, 0]; S.points = 0; S.solved = 0;
    const L = BANK.LEVELS[MODE][level - 1];
    $('#hud-mode').innerHTML = `L${level}<span class="hud-lvname"> · ${L.name}</span>`;
    const coach = T('coach');
    $('#coach').innerHTML = coach.html ? coach.html() : '';
    $('#coach-name').textContent = coach.name;
    $('#quiz-stage-slot').appendChild(stage);
    stage.innerHTML = '';
    stage.className = 'stage';
    show('quiz');
    hook('mount', stage);
    renderQuestion();
  }

  function renderQuestion() {
    const p = S.queue[S.idx];
    S.tries = 0; S.done = false;
    $('#hud-count').textContent = `Question ${S.idx + 1} of ${S.queue.length}`;
    $('#hud-score').textContent = `${S.points} pts`;
    $('#bar').style.width = `${(S.idx / S.queue.length) * 100}%`;
    $('#q-topic').textContent = p.topic;
    $('#q-prompt').innerHTML = p.prompt;
    $('#q-expr').innerHTML = p.expr;
    fitExpr();
    updateTries();

    S.opts = shuffle([{ html: p.answer, ok: true }, ...p.wrongs.map(h => ({ html: h, ok: false }))]);
    const box = $('#options');
    box.innerHTML = '';
    S.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = `<span class="key">${i + 1}</span>${o.html}`;
      b.setAttribute('aria-label', `Choice ${i + 1}`);
      b.addEventListener('click', () => choose(i));
      box.appendChild(b);
      o.el = b;
    });
    const fb = $('#feedback');
    fb.className = 'bubble feedback idle';
    fb.innerHTML = `${pick(T('idle'))}<small>Pick one of the ${S.opts.length} choices.</small>`;
    react(coachChar(), null);
    $('#solution').hidden = true;
    $('#next').hidden = true;
  }

  // shrink a long expression just enough to fit a narrow screen (below 15px it scrolls sideways instead)
  function fitExpr() {
    const el = $('#q-expr');
    el.style.fontSize = '';
    if (!el.clientWidth || el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = `${Math.max(15, Math.floor(size * (el.clientWidth - 6) / el.scrollWidth * 10) / 10)}px`;
  }

  // the same for the worked solution: shrink only the pieces of math that are wider than their step
  // (math that would get too small to read wraps onto a second line instead)
  function fitSteps() {
    document.querySelectorAll('#steps li').forEach(li => {
      const cs = getComputedStyle(li), room = li.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      li.querySelectorAll('.m').forEach(m => {
        m.style.fontSize = m.style.whiteSpace = '';
        // square roots and fractions don't shrink perfectly evenly, so measure again after each step
        for (let k = 0; k < 5; k++) {
          const w = Math.max(m.getBoundingClientRect().width, m.scrollWidth);
          if (room <= 0 || w <= room) return;
          const size = parseFloat(getComputedStyle(m).fontSize), fit = Math.min(size - 0.3, size * (room - 2) / w);
          if (fit < 12) { m.style.fontSize = ''; m.style.whiteSpace = 'normal'; return; }
          m.style.fontSize = `${fit.toFixed(1)}px`;
        }
      });
    });
  }

  function updateTries() {
    document.querySelectorAll('#tries i').forEach((dot, i) => dot.classList.toggle('used', i < S.tries));
    $('#tries').setAttribute('aria-label', `${MAX_TRIES - S.tries} tries left`);
  }

  function choose(i) {
    if (S.done) return;
    const o = S.opts[i];
    if (!o || o.el.disabled) return;
    const fb = $('#feedback');
    S.solvedNow = o.ok;
    S.tries++;
    if (o.ok) {
      S.tally[S.tries - 1]++;
      S.points += POINTS[S.tries];
      S.solved++;
      const cheer = pick(T('cheers')[S.tries] || DEFAULTS.cheers[S.tries]);
      fb.className = 'bubble feedback good';
      fb.innerHTML = `${cheer}<small>Correct on try ${S.tries} · +${POINTS[S.tries]} pts · ${S.solved} of ${ROUND} solved</small>`;
      react(coachChar(), 'jump');
      if (device === 'phone') queueShow(cheer); else hook('onCorrect', S.solved, S.tries);
      sound('correct', S.tries, cheer);
      finish();
      return;
    }
    o.el.classList.add('wrong');
    o.el.disabled = true;
    updateTries();
    if (S.tries >= MAX_TRIES) {
      S.tally[3]++;
      fb.className = 'bubble feedback over';
      fb.innerHTML = "Let's look at the solution together.<small>Out of tries. Here is the correct answer and how to get it.</small>";
      react(coachChar(), 'sad');
      hook('onOutOfTries');
      sound('out');
      finish();
    } else {
      const left = MAX_TRIES - S.tries;
      fb.className = 'bubble feedback';
      void fb.offsetWidth;
      fb.className = 'bubble feedback bad';
      fb.innerHTML = `${pick(T('hmm'))}<small>${left} ${left === 1 ? 'try' : 'tries'} left</small>`;
      react(coachChar(), 'shake');
      hook('onWrong', left);
      sound('wrong');
    }
  }

  function finish() {
    S.done = true;
    updateTries();
    S.opts.forEach(o => {
      o.el.disabled = true;
      if (o.ok) o.el.classList.add('correct');
      else if (!o.el.classList.contains('wrong')) o.el.classList.add('dim');
    });
    const p = S.queue[S.idx];
    $('#steps').innerHTML = p.steps.map(s => `<li>${s}</li>`).join('');
    $('#solution').hidden = false;
    fitSteps();
    $('#hud-score').textContent = `${S.points} pts`;
    const next = $('#next');
    next.textContent = S.idx + 1 < S.queue.length ? 'Next →' : 'See results →';
    next.hidden = false;
    next.focus({ preventScroll: true });
    // phone version: a right answer opens the full-screen scene instead (see queueShow)
    if (!reward) requestAnimationFrame(() => $('#solution').scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    saved.totals.answered++;
    if (S.solvedNow) saved.totals.correct++;
    save(saved);
  }

  /* ---------- phone version: the full-screen reward ----------
   * A right answer turns green for a moment, then the theme's scene fills the tall screen, so the
   * student can see the cake, the outfit or the space battle clearly. Next goes on; See solution
   * drops back to the question page. */
  const SHOW_DELAY = 700;
  let reward = null;   // a right answer whose reward hasn't started yet: { timer, run }
  function queueShow(cheer) {
    const solved = S.solved, tries = S.tries;
    const run = () => { reward = null; openShow(cheer, tries); hook('onCorrect', solved, tries); };
    reward = { run, timer: setTimeout(run, SHOW_DELAY) };
  }
  function flushReward() {   // the student pressed Next before the scene opened
    if (reward) { clearTimeout(reward.timer); reward.run(); }
  }
  function openShow(cheer, tries) {
    if (device !== 'phone') return;   // switched to the PC version in the meantime
    const slot = $('#quiz-stage-slot');
    slot.style.height = `${slot.offsetHeight}px`;   // keep the page from jumping while the scene is lifted out
    $('#show-say').innerHTML = `<b>${cheer}</b> +${POINTS[tries]} pts · ${S.solved} of ${ROUND} solved`;
    $('#show-next').textContent = $('#next').textContent;
    $('#show-bar').hidden = false;
    stage.classList.add('show');
    root.classList.add('show-open');
  }
  function closeShow() {
    if (reward) { clearTimeout(reward.timer); reward = null; }
    $('#show-bar').hidden = true;
    stage.classList.remove('show');
    root.classList.remove('show-open');
    $('#quiz-stage-slot').style.height = '';
  }
  $('#show-next').addEventListener('click', next);
  $('#show-solution').addEventListener('click', () => {
    closeShow();
    $('#solution').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#next').focus({ preventScroll: true });
  });

  function next() {
    if (!S.done) return;
    flushReward();
    hook('onNext');
    closeShow();
    if (S.idx + 1 < S.queue.length) { S.idx++; renderQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else summary();
  }

  /* ---------- summary ---------- */
  function summary() {
    const n = S.queue.length;
    const pct = Math.round((S.points / (3 * n)) * 100);
    const ranks = T('ranks');
    const ri = Math.max(0, ranks.findIndex(r => pct >= r[0]));
    const [, rank, rankStyle, line] = ranks[ri];
    PX.setText($('#rank'), rank, rankStyle);
    $('#sum-say').innerHTML = `<b>${T('coach').name}:</b> ${line}`;
    $('#sum-score').innerHTML = `<b>${S.points}</b> / ${3 * n} pts &nbsp;·&nbsp; ${S.solved} of ${n} solved &nbsp;·&nbsp; ${pct}%`;
    $('#stats').innerHTML = [
      ['s1', S.tally[0], '1st try'], ['s2', S.tally[1], '2nd try'], ['s3', S.tally[2], '3rd try'], ['s0', S.tally[3], 'Missed'],
    ].map(([c, v, l]) => `<div class="stat ${c}"><b>${v}</b><span>${l}</span></div>`).join('');
    const key = `${theme.id}-${S.level}`;
    const prev = saved.best[key];
    const where = `${theme.name}, Level ${S.level}`;
    let bestMsg;
    if (!prev || pct > prev.pct) {
      saved.best[key] = { pct, rank, solved: S.solved, date: new Date().toISOString().slice(0, 10) };
      bestMsg = prev ? `New personal best for ${where}! (was ${prev.pct}%)` : `First round on ${where} saved.`;
    } else {
      bestMsg = `Personal best for ${where}: ${prev.pct}% (${prev.rank})`;
    }
    $('#sum-best').textContent = bestMsg;
    save(saved);
    $('#bar').style.width = '100%';
    $('#sum-stage').appendChild(stage);
    show('summary');
    hook('finale', S.solved, n);
    sound('finale', S.solved, n, ri, line);
  }

  /* ---------- sound toggle ---------- */
  const soundBtn = $('#sound-toggle');
  function syncSound() {
    const on = !SFX.isMuted();
    soundBtn.textContent = on ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.title = on ? 'Sound is on (click to mute)' : 'Sound is off (click to turn on)';
  }
  soundBtn.addEventListener('click', () => { SFX.setMuted(!SFX.isMuted()); syncSound(); SFX.blip(); });
  syncSound();

  /* ---------- the coach on the level screen says hi when tapped ---------- */
  $('#guide-char').addEventListener('click', () => {
    const coach = T('coach');
    react($('#guide-char').firstElementChild, 'jump');
    SFX.hello(`Hi, I'm ${coach.name}! Pick a level and let's go!`, coach.voice);
  });

  // the offline copy has no zip next to it, so hide the download button there
  if (location.protocol === 'file:') $('#download-row').hidden = true;

  /* ---------- wiring ---------- */
  document.querySelectorAll('#tries i').forEach(i => { i.innerHTML = PX.icon('heart'); });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.go === 'level') openLevels(); else show(b.dataset.go);
  }));
  $('#next').addEventListener('click', next);
  $('#again').addEventListener('click', () => startRound(S.level));
  $('#quit').addEventListener('click', () => openLevels());

  document.addEventListener('keydown', e => {
    if ($('#screen-quiz').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); choose(Number(e.key) - 1); }
    // Enter goes to the next question, unless focus is on a theme's own controls ([data-theme-ui]) or another button
    else if ((e.key === 'Enter' || e.key === 'ArrowRight') && S.done && document.activeElement !== $('#quit') && document.activeElement !== soundBtn &&
      !(document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-theme-ui], #stage'))) { e.preventDefault(); next(); }
  });

  if (theme) document.body.dataset.theme = theme.id;
  autoDevice();
  buildThemeCards();
  show('home');
})();
