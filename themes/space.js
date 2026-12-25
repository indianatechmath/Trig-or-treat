/*
 * TRIG ARCADE — theme: Space Dogfight
 * ---------------------------------------------------------------
 * The Dread Hulk, a grumpy little saucer with 6 hull points, patrols left
 * and right across the top of the scene at a steady speed. The student's Nova
 * Wing fighter waits at the bottom. Every correct answer loads one shot;
 * the student fires it whenever they like (tap the scene, the FIRE button,
 * or press F) and has to time it so the laser meets the moving ship.
 * A shot that misses is used up. Six hits destroy the saucer.
 * Shots left over at the end of the round can still be fired on the
 * results screen.
 *
 * Everything here is original: the ships, the pilot, the names, the
 * sounds and the wording, drawn in a soft, cute pastel style. All art is inline SVG, all sound is Web Audio,
 * so the theme works offline. The theme also brings its own CSS (injected
 * once), so this one file is the whole theme.
 */
(function (root) {
  'use strict';
  const SFX = root.Sfx;
  const HP = 6;
  const VOICE = { pitch: 0.95, rate: 1.08 };
  const SPEED = 0.3;          // enemy speed, in scene widths per second
  const TAP = () => (document.documentElement.dataset.device === 'phone' ? 'tap here' : 'tap here or press F');
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ================= Artwork (cute pastel style) ================= */
  const LINE = '#4b2d6b';
  // Nova Wing: a round little rocket-jet, pointing up
  const PLAYER_SVG = `<svg viewBox="0 0 60 100" aria-hidden="true" focusable="false">
    <g class="sd-flame"><path d="M30 80 C37 86 36 95 30 100 C24 95 23 86 30 80 Z" fill="#ffb347"/><path d="M30 84 C33 88 33 93 30 96 C27 93 27 88 30 84 Z" fill="#fff3b0"/></g>
    <path d="M21 50 C9 57 4 68 5 79 C11 74 17 72 23 72 Z" fill="#8fc4ff" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M39 50 C51 57 56 68 55 79 C49 74 43 72 37 72 Z" fill="#8fc4ff" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M30 5 C40 13 43.5 31 43.5 51 C43.5 66 40.5 77 30 82 C19.5 77 16.5 66 16.5 51 C16.5 31 20 13 30 5 Z" fill="#fff" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M30 5 C35 9.5 38.4 15 40 21.5 C33.5 19.4 26.5 19.4 20 21.5 C21.6 15 25 9.5 30 5 Z" fill="#ff9fcf" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="30" cy="38" r="7.6" fill="#a9dcff" stroke="${LINE}" stroke-width="1.6"/><ellipse cx="27.5" cy="35.5" rx="2.6" ry="1.8" fill="#fff" opacity=".85"/>
    <path d="M17.2 59 C25 61 35 61 42.8 59 L42.6 64 C35 66 25 66 17.4 64 Z" fill="#ff9fcf"/>
    <path d="M25 76 L23 84 L30 81 L37 84 L35 76 Z" fill="#b79cff" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>
    <ellipse cx="22.5" cy="30" rx="1.6" ry="6" fill="#fff" opacity=".9" transform="rotate(8 22.5 30)"/>
  </svg>`;

  // The Dread Hulk: a grumpy-cute lavender saucer with horns and angry eyebrows
  const ENEMY_SVG = `<svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
    <path d="M44 17 L40 3 L52 11 Z" fill="#ff8cc6" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M76 17 L80 3 L68 11 Z" fill="#ff8cc6" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="34" y="57" width="12" height="13" rx="5" fill="#8f6fe0" stroke="${LINE}" stroke-width="1.6"/>
    <rect x="74" y="57" width="12" height="13" rx="5" fill="#8f6fe0" stroke="${LINE}" stroke-width="1.6"/>
    <ellipse cx="60" cy="31" rx="27" ry="22" fill="#d8cbff" stroke="${LINE}" stroke-width="1.8"/>
    <ellipse cx="51" cy="20" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-20 51 20)"/>
    <g class="sd-eye"><ellipse cx="50" cy="32" rx="6" ry="7" fill="#fff" stroke="${LINE}" stroke-width="1.4"/><ellipse cx="70" cy="32" rx="6" ry="7" fill="#fff" stroke="${LINE}" stroke-width="1.4"/>
      <circle cx="51.5" cy="34" r="3.4" fill="#3a2548"/><circle cx="68.5" cy="34" r="3.4" fill="#3a2548"/><circle cx="52.6" cy="32.6" r="1.1" fill="#fff"/><circle cx="69.6" cy="32.6" r="1.1" fill="#fff"/></g>
    <path d="M42 22 L56 27" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/><path d="M78 22 L64 27" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>
    <path d="M55 44 Q60 41 65 44" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="43" cy="41" rx="3.4" ry="2" fill="#ff8fb0" opacity=".6"/><ellipse cx="77" cy="41" rx="3.4" ry="2" fill="#ff8fb0" opacity=".6"/>
    <ellipse cx="60" cy="51" rx="57" ry="16" fill="#9a7bec" stroke="${LINE}" stroke-width="2"/>
    <ellipse cx="60" cy="47" rx="50" ry="8.5" fill="#b79cff"/>
    <circle cx="18" cy="52" r="3.4" fill="#ffd54a" stroke="#fff" stroke-width="1.2"/><circle cx="38" cy="58" r="3.4" fill="#8fe3c8" stroke="#fff" stroke-width="1.2"/>
    <circle cx="60" cy="60" r="3.4" fill="#ff8cc6" stroke="#fff" stroke-width="1.2"/><circle cx="82" cy="58" r="3.4" fill="#8fe3c8" stroke="#fff" stroke-width="1.2"/>
    <circle cx="102" cy="52" r="3.4" fill="#ffd54a" stroke="#fff" stroke-width="1.2"/>
  </svg>`;

  // a ringed planet, a moon and twinkling sparkles behind the action
  const SKY_DECO = (() => {
    const Art = root.Art;
    let s = '';
    [[12, 18, 5], [86, 12, 6], [70, 40, 4], [22, 58, 4], [92, 66, 5], [50, 24, 3], [8, 82, 4], [62, 78, 3]].forEach(([x, y, r], i) => {
      s += `<path class="sd-tw" style="animation-delay:${(i * 0.41).toFixed(2)}s" d="${Art.sparklePath(x, y, r)}" fill="${i % 3 ? '#fff' : '#ffe27a'}"/>`;
    });
    return `<svg class="sd-deco" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <circle cx="16" cy="30" r="9" fill="#ffb3d6" stroke="#fff" stroke-width=".8" opacity=".9"/><ellipse cx="16" cy="30" rx="15" ry="4" fill="none" stroke="#ffe27a" stroke-width="1.6" opacity=".9" transform="rotate(-18 16 30)"/>
      <circle cx="84" cy="88" r="6" fill="#d9f3ff" opacity=".85"/><circle cx="82" cy="86.5" r="1.3" fill="#b9dcf0"/><circle cx="86.5" cy="90" r="1" fill="#b9dcf0"/>
      ${s}</svg>`;
  })();

  // Wing Leader, the coach: a pilot in a blue flying cap with goggles
  const COACH_SVG = root.Art.chibi({
    skin: '#ffe0cc', hair: '#7a4a32', hairStyle: 'short', iris: '#4f7fd8', outfit: '#ffad66', collar: '#fff',
    front: `<path d="M15 25.5 C14.5 12 23 7.5 32 7.5 C41 7.5 49.5 12 49 25.5 C45 19.5 39 16.8 32 16.8 C25 16.8 19 19.5 15 25.5 Z" fill="#5a8fe8" stroke="#6b4b8f" stroke-width=".9" stroke-linejoin="round"/>
      <ellipse cx="15.6" cy="31" rx="3.2" ry="5.6" fill="#5a8fe8" stroke="#6b4b8f" stroke-width=".8"/><ellipse cx="48.4" cy="31" rx="3.2" ry="5.6" fill="#5a8fe8" stroke="#6b4b8f" stroke-width=".8"/>
      <path d="M17 17 L47 17" stroke="#6b4b8f" stroke-width="1.6"/>
      <circle cx="26" cy="16.5" r="4.6" fill="#ffe27a" stroke="#6b4b8f" stroke-width="1.4"/><circle cx="38" cy="16.5" r="4.6" fill="#ffe27a" stroke="#6b4b8f" stroke-width="1.4"/>
      <circle cx="24.8" cy="15.2" r="1.3" fill="#fff"/><circle cx="36.8" cy="15.2" r="1.3" fill="#fff"/>`,
  });

  /* ================= Styles (injected once) ================= */
  const STARS_FAR = 'radial-gradient(circle 1.2px at 12px 18px, #fff 98%, transparent), radial-gradient(circle 1px at 70px 64px, #ffe9fb 98%, transparent), radial-gradient(circle 1.2px at 104px 30px, #fff 98%, transparent), radial-gradient(circle 1px at 40px 100px, #dce9ff 98%, transparent)';
  const CSS = `
  .sd { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size; cursor: crosshair; user-select: none; -webkit-user-select: none; touch-action: manipulation;
    background: radial-gradient(ellipse at 80% 15%, rgba(255, 160, 220, .45) 0%, transparent 50%), radial-gradient(ellipse at 10% 90%, rgba(150, 200, 255, .45) 0%, transparent 55%),
      linear-gradient(180deg, #4a3a8f 0%, #7563c9 55%, #b39be8 100%); }
  .sd-preview { cursor: default; }
  .sd-stars { position: absolute; inset: 0; pointer-events: none; background-image: ${STARS_FAR}; background-size: 120px 120px; opacity: .8; animation: sd-scroll 40s linear infinite; }
  @keyframes sd-scroll { to { background-position: 0 120px; } }
  .sd-deco { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .sd-tw { transform-box: fill-box; transform-origin: center; animation: sd-twinkle 2.4s ease-in-out infinite; }
  @keyframes sd-twinkle { 0%, 100% { opacity: .35; transform: scale(.6); } 50% { opacity: 1; transform: scale(1); } }

  .sd-enemy-wrap { position: absolute; left: 0; top: 4%; z-index: 2; width: clamp(64px, min(30cqw, 44cqh), 190px);
    display: flex; flex-direction: column; align-items: center; gap: 3px; will-change: transform; }
  .sd-enemy { width: 100%; animation: sd-hover 3s ease-in-out infinite; }
  .sd-enemy svg, .sd-pship svg { display: block; width: 100%; height: auto; overflow: visible; }
  .sd-ebody { filter: drop-shadow(0 4px 6px rgba(40, 20, 80, .35)); }
  .sd-eye { transform-box: fill-box; transform-origin: center; animation: sd-blink 4s infinite; }
  @keyframes sd-blink { 0%, 92%, 100% { transform: none; } 95% { transform: scaleY(.15); } }

  .sd-hp { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; }
  .sd-hp-label { font-family: var(--display); font-weight: 800; font-size: clamp(8px, 6cqh, 12px); line-height: 1; color: #fff; text-shadow: 0 1px 2px rgba(60, 30, 100, .6); white-space: nowrap; }
  .sd-hp-bar { display: flex; gap: 3px; width: 100%; padding: 3px; border-radius: 999px; background: rgba(255, 255, 255, .9); box-shadow: 0 2px 6px rgba(40, 20, 80, .3); }
  .sd-hp-bar i { flex: 1; height: clamp(4px, 4cqh, 9px); border-radius: 999px; background: #eadff7; transition: background-color .2s; }
  .hp-high i.on { background: #6fdcaa; } .hp-mid i.on { background: #ffcf4a; } .hp-low i.on { background: #ff6f9a; }
  .sd-hp-bar i.lost { animation: sd-seg .5s ease-out; }
  @keyframes sd-seg { 0%, 60% { background: #fff; transform: scaleY(1.6); } }

  .sd-player { position: absolute; left: 50%; bottom: 5%; z-index: 2; height: clamp(34px, 32cqh, 130px); aspect-ratio: 60 / 100; transform: translateX(-50%); }
  .sd-pship { animation: sd-hover 2.6s ease-in-out infinite reverse; filter: drop-shadow(0 4px 6px rgba(40, 20, 80, .35)); }
  .sd-flame { transform-box: fill-box; transform-origin: 50% 0; animation: sd-flick .14s ease-in-out infinite alternate; }
  @keyframes sd-flick { to { transform: scaleY(.7); } }
  @keyframes sd-hover { 50% { transform: translateY(-5%); } }

  .sd-shot { position: absolute; z-index: 3; left: 0; top: 0; width: 6px; height: clamp(10px, 7cqh, 22px); margin-left: -3px; border-radius: 999px; pointer-events: none;
    background: linear-gradient(#fff, #ffb3dc 50%, rgba(255, 140, 198, 0)); box-shadow: 0 0 8px 3px rgba(255, 160, 215, .8); }
  .sd-bolt { position: absolute; z-index: 3; width: clamp(14px, 9cqw, 36px); height: 5px; margin-top: -2.5px; border-radius: 999px;
    transform-origin: 0 50%; pointer-events: none; background: linear-gradient(90deg, rgba(183, 156, 255, 0), #b79cff 45%, #fff); box-shadow: 0 0 8px 3px rgba(183, 156, 255, .8); }
  .sd-bit { position: absolute; z-index: 4; pointer-events: none; border-radius: 50%; }
  .sd-ring { position: absolute; z-index: 4; border-radius: 50%; border: 3px solid #fff; pointer-events: none; }
  .sd-pop { position: absolute; z-index: 4; pointer-events: none; font: 900 clamp(11px, 8cqh, 17px) var(--display); white-space: nowrap; -webkit-text-stroke: 3px #fff; paint-order: stroke fill; }

  .sd-enemy.sd-critical { animation: sd-hover 3s ease-in-out infinite, sd-smoke .5s steps(2) infinite; }
  @keyframes sd-smoke { 50% { filter: brightness(1.25) saturate(.6); } }
  .sd-enemy.sd-flash { animation: sd-flash .16s steps(2) 4; }
  @keyframes sd-flash { 50% { filter: brightness(2.2); } }
  .sd-gone { opacity: 0 !important; transition: opacity .12s; }
  .sd-enemy-wrap.sd-retreat .sd-enemy, .sd-enemy-wrap.sd-retreat .sd-hp { transform: translateY(-14%) scale(.8); opacity: .75; transition: transform 1.4s, opacity 1.4s; }

  /* shots counter and the fire button */
  .sd-ammo { position: absolute; left: 3%; bottom: 4%; z-index: 4; display: flex; align-items: center; gap: 5px; padding: 2px 10px; pointer-events: none; border-radius: 999px;
    font: 800 clamp(9px, 7cqh, 13px) var(--display); color: #e0559e; background: #fff; box-shadow: 0 3px 8px rgba(40, 20, 80, .3); }
  .sd-ammo b { color: #8a67e0; font-size: 1.3em; }
  .sd-ammo.pulse { animation: sd-pulse .5s ease-out; }
  @keyframes sd-pulse { 40% { transform: scale(1.22); box-shadow: 0 0 0 3px #ffd54a, 0 0 16px #ffd54a; } }
  .sd-fire { position: absolute; right: 3%; bottom: 4%; z-index: 4; padding: clamp(3px, 2.5cqh, 8px) clamp(10px, 4.5cqw, 18px); border: 3px solid #fff; border-radius: 999px; cursor: pointer;
    font: 900 clamp(10px, 8cqh, 16px) var(--display); color: #6b3b00; background: linear-gradient(180deg, #fff09a, #ffc93a); box-shadow: 0 3px 0 #d9951a, 0 6px 12px rgba(40, 20, 80, .35); }
  .sd-fire small { font-size: .7em; opacity: .65; }
  [data-device="phone"] .sd-fire small { display: none; }
  [data-device="phone"] .sd-fire { min-height: 40px; min-width: 72px; }
  .sd-fire:disabled { cursor: not-allowed; color: #9a8fb0; background: linear-gradient(180deg, #f4effa, #ddd3ec); box-shadow: 0 3px 0 #bfb2d6; }
  .sd-fire:not(:disabled) { animation: sd-ready 1.2s ease-in-out infinite; }
  @keyframes sd-ready { 50% { box-shadow: 0 3px 0 #d9951a, 0 0 0 4px rgba(255, 233, 140, .6), 0 0 18px 4px rgba(255, 213, 74, .7); } }
  .sd-fire:focus-visible { outline: 3px solid #ff8cc6; outline-offset: 2px; }
  .sd-hint { position: absolute; left: 50%; top: 50%; z-index: 4; transform: translate(-50%, -50%); width: max-content; max-width: 86%; padding: 5px 14px; pointer-events: none; border-radius: 999px;
    font: 800 clamp(9px, min(3.6cqw, 8cqh), 14px) var(--display); text-align: center; color: #4b2d6b; background: rgba(255, 255, 255, .95); box-shadow: 0 4px 12px rgba(40, 20, 80, .35);
    opacity: 0; transition: opacity .3s; }
  .sd-hint.show { opacity: 1; }

  .sd-msg { position: absolute; left: 50%; top: 50%; z-index: 5; width: max-content; max-width: 88%; padding: 7px 18px; pointer-events: none; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -50%) scale(.6); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .35s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25;
    font-size: clamp(11px, min(5cqw, 10cqh), 22px); color: #4b2d6b; background: linear-gradient(180deg, #fff, #f6eeff); box-shadow: 0 6px 18px rgba(40, 20, 80, .4); }
  .sd-msg.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  .sd-msg.win { color: #6b3b00; background: linear-gradient(180deg, #fff09a, #ffc93a); }

  /* the whole page becomes a dreamy pastel night while this theme is playing */
  body[data-theme="space"]:not([data-screen="home"]) .sky {
    background: ${STARS_FAR}, radial-gradient(ellipse at 85% 10%, rgba(255, 170, 225, .55) 0%, transparent 50%), radial-gradient(ellipse at 10% 95%, rgba(160, 205, 255, .6) 0%, transparent 55%), linear-gradient(180deg, #6e5cc0, #a993e6 60%, #d9c8f7);
    background-size: 120px 120px, 120px 120px, 120px 120px, 120px 120px, auto, auto, auto; }
  body[data-theme="space"]:not([data-screen="home"]) .waves { display: none; }
  body[data-theme="space"] .hud-mode { color: #fff; }
  `;
  function injectCSS() {
    if (document.getElementById('sd-style')) return;
    const s = document.createElement('style');
    s.id = 'sd-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function sceneHTML(preview) {
    const segs = Array.from({ length: HP }, (_, i) => `<i class="${!preview || i < 4 ? 'on' : ''}"></i>`).join('');
    return `<div class="sd${preview ? ' sd-preview' : ''}" role="img" aria-label="Space dogfight: the Dread Hulk patrols at the top; your Nova Wing fighter waits at the bottom">
      <div class="sd-stars"></div>${SKY_DECO}
      <div class="sd-enemy-wrap"${preview ? ' style="transform:translateX(52%)"' : ''}>
        <div class="sd-hp"><span class="sd-hp-label">Enemy hull</span><span class="sd-hp-bar ${preview ? 'hp-mid' : 'hp-high'}">${segs}</span></div>
        <div class="sd-enemy"><div class="sd-ebody">${ENEMY_SVG}</div></div>
      </div>
      <div class="sd-player"><div class="sd-pship">${PLAYER_SVG}</div></div>
      ${preview ? '<div class="sd-shot" style="left:50%;top:45%"></div>' : ''}
      <div class="sd-ammo" aria-live="polite">Shots <b>${preview ? 2 : 0}</b></div>
      ${preview ? '' : '<button class="sd-fire" type="button" data-theme-ui disabled aria-label="Fire (no shots loaded)">FIRE <small>F</small></button>'}
      <div class="sd-hint" aria-hidden="true"></div>
      <div class="sd-msg" aria-live="polite"></div>
    </div>`;
  }

  /* ================= Game state ================= */
  // phase: 'quiz' while questions are being answered, 'finale' on the results screen, 'over' when the round is settled
  let host = null, sd = null, hp = HP, ammo = 0, hits = 0, speed = SPEED, phase = 'quiz';
  let ex = 0, dir = 1, shots = [], raf = 0, last = 0, timers = [], hintTimer = 0, keyBound = false;
  const $ = s => sd && sd.querySelector(s);
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
  const rand = (a, b) => a + Math.random() * (b - a);

  function box(el) {
    const a = sd.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
  }
  const enemyMid = () => { const b = box($('.sd-ebody')); return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 }; };
  const playerNose = () => { const b = box($('.sd-pship')); return { x: b.x + b.w * 0.52, y: b.y + b.h * 0.02 }; };
  const playerMid = () => { const b = box($('.sd-pship')); return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 }; };

  function setHP(v, animate) {
    const before = hp;
    hp = Math.max(0, Math.min(HP, v));
    const bar = $('.sd-hp-bar');
    if (!bar) return;
    [...bar.children].forEach((seg, i) => {
      seg.classList.toggle('on', i < hp);
      if (animate && i >= hp && i < before) { seg.classList.remove('lost'); void seg.offsetWidth; seg.classList.add('lost'); }
    });
    bar.className = 'sd-hp-bar ' + (hp > 4 ? 'hp-high' : hp > 2 ? 'hp-mid' : 'hp-low');
  }
  function syncAmmo(pulse) {
    const a = $('.sd-ammo'), f = $('.sd-fire');
    if (a) {
      a.innerHTML = `Shots <b>${ammo}</b>`;
      if (pulse) { a.classList.remove('pulse'); void a.offsetWidth; a.classList.add('pulse'); }
    }
    if (f) {
      f.disabled = ammo <= 0 || hp <= 0 || phase === 'over';
      f.setAttribute('aria-label', ammo > 0 ? `Fire (${ammo} shot${ammo === 1 ? '' : 's'} loaded)` : 'Fire (no shots loaded)');
    }
  }
  function hint(text, ms) {
    const h = $('.sd-hint');
    if (!h) return;
    h.textContent = text;
    h.classList.add('show');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => h.classList.remove('show'), ms || 2200);
  }
  function message(text, win) {
    const m = $('.sd-msg');
    if (!m) return;
    m.textContent = text;
    m.classList.toggle('win', !!win);
    m.classList.add('show');
  }
  function popText(p, text, color) {
    if (reduced()) return;
    const t = document.createElement('div');
    t.className = 'sd-pop';
    t.textContent = text;
    t.style.cssText = `left:${p.x}px;top:${p.y}px;color:${color}`;
    sd.appendChild(t);
    t.animate([{ transform: 'translate(-50%, 0)', opacity: 1 }, { transform: 'translate(-50%, -24px)', opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => t.remove();
  }
  function burst(p, n, spread, colors, ms, big) {
    if (reduced()) return;
    for (let i = 0; i < n; i++) {
      const bit = document.createElement('i'), s = big ? rand(4, 11) : rand(2, 6);
      bit.className = 'sd-bit';
      bit.style.cssText = `left:${p.x}px;top:${p.y}px;width:${s}px;height:${s}px;background:${colors[i % colors.length]}`;
      sd.appendChild(bit);
      const ang = rand(0, Math.PI * 2), d = spread * rand(0.35, 1);
      bit.animate([
        { transform: 'translate(-50%, -50%)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) rotate(${rand(-200, 200)}deg)`, opacity: 0 },
      ], { duration: ms * rand(0.7, 1.2), easing: 'cubic-bezier(.2, .7, .3, 1)' }).onfinish = () => bit.remove();
    }
  }
  function ring(p, size, ms, color) {
    if (reduced()) return;
    const r = document.createElement('div');
    r.className = 'sd-ring';
    r.style.cssText = `left:${p.x}px;top:${p.y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-color:${color || '#fff'}`;
    sd.appendChild(r);
    r.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => r.remove();
  }

  /* ---------- the loop: the enemy patrols, shots fly ---------- */
  function frame(ts) {
    raf = 0;
    if (!sd || !sd.isConnected) return;                // the stage now belongs to another theme
    if (sd.offsetParent === null) { last = 0; return; } // not on screen (home or level page): pause until shown again
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts;
    const W = sd.clientWidth, H = sd.clientHeight, wrap = $('.sd-enemy-wrap');
    const ew = wrap.offsetWidth, minX = W * 0.03, maxX = Math.max(minX, W - ew - W * 0.03);
    if (hp > 0 && phase !== 'over') {
      ex += dir * speed * (reduced() ? 0.6 : 1) * W * dt;
      if (ex >= maxX) { ex = maxX; dir = -1; }
      if (ex <= minX) { ex = minX; dir = 1; }
      $('.sd-enemy').classList.toggle('flip', dir > 0);
    }
    wrap.style.transform = `translateX(${ex.toFixed(1)}px)`;

    // shots fly straight up; a hit is any overlap with the gunship (with a few pixels of forgiveness)
    const body = hp > 0 ? box($('.sd-ebody')) : null;
    const v = Math.max(260, H * 1.6), slack = Math.max(4, W * 0.012);
    const before = shots.length;
    shots = shots.filter(s => {
      s.y -= v * dt;
      s.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
      if (body && s.y <= body.y + body.h * 0.85 && s.y >= body.y - body.h * 0.3 && s.x >= body.x - slack && s.x <= body.x + body.w + slack) {
        s.el.remove(); onHit({ x: s.x, y: s.y }); return false;
      }
      if (s.y < -30) { s.el.remove(); onMiss(s.x); return false; }
      return true;
    });
    if (shots.length < before) settle();               // a shot finished: maybe the round is settled now
    raf = requestAnimationFrame(frame);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  function fire() {
    if (!sd || phase === 'over' || hp <= 0) return;
    if (ammo <= 0) {
      SFX.beep({ freq: 180, dur: 0.06, type: 'square', vol: 0.05 });
      hint(phase === 'quiz' ? 'No shots loaded. Answer a question correctly to load one!' : 'No shots left.');
      return;
    }
    ammo--;
    syncAmmo(false);
    const p = playerNose(), el = document.createElement('div');
    el.className = 'sd-shot';
    sd.appendChild(el);
    shots.push({ el, x: p.x, y: p.y });
    $('.sd-pship').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6%)' }, { transform: 'translateY(0)' }], { duration: 160 });
    SFX.beep({ freq: 1500, slideTo: 260, dur: 0.16, type: 'square', vol: 0.08 });
    startLoop();
  }
  function onHit(p) {
    hits++;
    setHP(hp - 1, true);
    burst(p, 10, 26, ['#fff', '#ffb3dc', '#ffd54a'], 380);
    ring(p, 34, 300, '#fff');
    if (!reduced()) $('.sd-ebody').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 300 });
    SFX.noise({ dur: 0.28, vol: 0.28, from: 2600, to: 300 });
    popText({ x: p.x, y: p.y - 10 }, 'Hit!', '#e0559e');
    if (hp === 2 || hp === 1) $('.sd-enemy').classList.add('sd-critical');
    if (hp === 0) explode();
  }
  function onMiss(x) {
    SFX.beep({ freq: 600, slideTo: 300, dur: 0.18, type: 'triangle', vol: 0.05 });
    popText({ x: Math.max(30, Math.min(sd.clientWidth - 30, x)), y: 8 }, 'Miss', '#8a67e0');
  }
  function explode() {
    const enemy = $('.sd-enemy');
    shots.forEach(s => s.el.remove()); shots = [];
    syncAmmo(false);
    enemy.classList.remove('sd-critical');
    enemy.classList.add('sd-flash');
    later(650, () => {
      const p = enemyMid(), w = box(enemy).w;
      ring(p, Math.max(80, w * 1.6), 650, '#ffd54a');
      burst(p, 46, Math.max(70, w * 1.1), ['#ffd54a', '#ff8cc6', '#ffffff', '#b79cff', '#8fc4ff', '#8fe3c8'], 1100, true);
      later(200, () => { burst({ x: p.x - 20, y: p.y + 10 }, 18, 60, ['#ff8cc6', '#fff'], 800, true); ring({ x: p.x - 20, y: p.y + 10 }, 60, 500, '#ff8cc6'); });
      later(400, () => burst({ x: p.x + 18, y: p.y - 8 }, 14, 50, ['#ffd54a', '#fff'], 700, true));
      enemy.classList.add('sd-gone');
      $('.sd-hp').classList.add('sd-gone');
      SFX.noise({ dur: 1.3, vol: 0.5, from: 1800, to: 50 });
      SFX.noise({ dur: 0.6, vol: 0.3, from: 2600, to: 200, delay: 0.3 });
    });
    later(1300, () => { phase = 'over'; syncAmmo(false); message('Target destroyed!', true); });
  }
  // on the results screen: once every shot is used, settle the round
  function settle() {
    if (phase !== 'finale' || hp <= 0 || ammo > 0 || shots.length) return;
    phase = 'over';
    syncAmmo(false);
    $('.sd-enemy-wrap').classList.add('sd-retreat');
    const h = hits === 0 ? 'No hits this time.' : `${hits} hit${hits === 1 ? '' : 's'}.`;
    later(reduced() ? 0 : 700, () => message(`${h} Try again to take it down!`, false));
  }

  function onKey(e) {
    if (e.key !== 'f' && e.key !== 'F') return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const scr = document.body.dataset.screen;
    if (!sd || !sd.isConnected || (scr !== 'quiz' && scr !== 'summary')) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
    fire();
  }

  /* ================= Sounds ================= */
  const FANFARE = [[67, 1], [72, 1], [76, 1], [79, 2], [76, 1], [79, 1], [84, 4]];
  const sounds = {
    correct(tries, words) {
      SFX.tune([[79, 1], [86, 2]], 0.06, 'square', 0.07);                 // "shot loaded"
      SFX.beep({ freq: 900, slideTo: 1400, dur: 0.12, type: 'triangle', vol: 0.05, delay: 0.14 });
      SFX.say(words, VOICE, 0.45);
    },
    wrong() {
      SFX.beep({ freq: 520, slideTo: 110, dur: 0.24, type: 'sawtooth', vol: 0.06 });           // enemy shot
      SFX.noise({ dur: 0.35, vol: 0.1, from: 900, to: 150, delay: 0.12 });                    // whoosh past
    },
    out() { SFX.tune([[67, 1], [63, 1], [60, 3]], 0.11, 'triangle', 0.16); },
    finale(solved, total, rankIdx, words) {
      const len = SFX.tune(rankIdx <= 1 ? FANFARE : [[67, 1], [64, 1], [67, 1], [72, 3]], 0.1, 'square', 0.09, rankIdx <= 1);
      SFX.say(words, VOICE, len * 0.9);
    },
  };

  /* ================= The theme ================= */
  (root.TrigThemes = root.TrigThemes || []).push({
    id: 'space',
    name: 'Space Dogfight',
    tagline: 'Every right answer loads a laser shot. Time your shots to hit the moving Dread Hulk. Six hits take it down!',

    preview(el) { injectCSS(); el.innerHTML = sceneHTML(true); },

    mount(el) {
      injectCSS();
      timers.forEach(clearTimeout); timers = [];
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      host = el;
      el.innerHTML = sceneHTML(false);
      sd = el.querySelector('.sd');
      hp = HP; ammo = 0; hits = 0; speed = SPEED; phase = 'quiz'; shots = []; dir = 1; ex = sd.clientWidth * 0.05;
      sd.addEventListener('click', e => { if (!e.target.closest('.sd-fire')) fire(); });
      $('.sd-fire').addEventListener('click', e => { e.stopPropagation(); fire(); });
      if (!keyBound) { document.addEventListener('keydown', onKey); keyBound = true; }
      syncAmmo(false);
      later(400, () => hint(`Answer correctly to load a shot, then ${TAP()} to fire!`, 3200));
      startLoop();
    },

    onCorrect(n, tries) {
      if (!sd || hp <= 0) return;
      ammo++;
      syncAmmo(true);
      hint(ammo === 1 ? `Shot loaded! Now ${TAP()} to fire.` : `${ammo} shots loaded! Now ${TAP()} to fire.`);
    },

    onWrong() {
      if (!sd || hp <= 0 || reduced()) return;
      const from = enemyMid(), mid = playerMid();
      const to = { x: mid.x + (mid.x - from.x) * 0.25, y: mid.y + (mid.y - from.y) * 0.25 };
      const b = document.createElement('div');
      b.className = 'sd-bolt';
      b.style.left = from.x + 'px'; b.style.top = from.y + 'px';
      sd.appendChild(b);
      const deg = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI, dist = Math.hypot(to.x - from.x, to.y - from.y);
      b.animate([{ transform: `rotate(${deg}deg) translateX(0)` }, { transform: `rotate(${deg}deg) translateX(${dist}px)` }], { duration: 520 }).onfinish = () => b.remove();
      $('.sd-pship').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-70%) rotate(-10deg)' }, { transform: 'translateX(0)' }], { duration: 600, easing: 'ease-in-out' });
    },

    onOutOfTries() {
      speed = Math.min(SPEED * 1.5, speed + 0.03);     // the enemy gets a little bolder
      hint('The enemy speeds up!', 1600);
    },

    finale(solved, total) {
      if (!sd) return;
      if (hp <= 0) { phase = 'over'; return; }
      phase = 'finale';
      syncAmmo(false);
      if (ammo > 0) {
        hint(`Round over! You still have ${ammo} shot${ammo === 1 ? '' : 's'}. Fire away!`, 4000);
        startLoop();
      } else {
        settle();
      }
    },

    coach: { name: 'Wing Leader', html: () => `<span class="coach-art">${COACH_SVG}</span>`, voice: VOICE },
    cheers: [null,
      ['Shot loaded!', 'Locked and loaded!', 'Ready to fire!', 'Nice! Fire away!'],
      ['Loaded! Take your shot!', 'Good! Shot ready!', 'Shot loaded!'],
      ['Loaded. Aim carefully!', 'Got a shot!', 'Ready to fire!'],
    ],
    idle: ['Answer right to load a shot!', 'Steady, pilot.', 'Lock on with the right answer.', 'Check every choice.', 'Take your time.'],
    hmm: ['Shields holding, try again!', 'Missed! Try again!', 'Evasive move! Try again!'],
    ranks: [
      [90, 'Ace Pilot', 'gem', "Outstanding flying! You're an Ace Pilot!"],
      [75, 'Squadron Lead', 'gold', 'Great shooting! Squadron Lead rank!'],
      [55, 'Wingmate', 'iron', 'Good job, Wingmate. Keep practicing!'],
      [35, 'Cadet', 'stone', 'Nice effort, Cadet. Back to the training deck!'],
      [0, 'Trainee', 'dirt', "Every pilot starts somewhere. Let's fly again!"],
    ],
    sounds,
  });
})(window);
