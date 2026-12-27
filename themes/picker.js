/*
 * TRIG ARCADE — shared "pick one" sheet for themes
 * ---------------------------------------------------------------
 * Used by the Dress-Up Closet (six pieces of clothing to pick from) and the
 * Cake Decorating theme (three decorations). The sheet is fixed to the bottom of
 * the screen so it is always in view, even on a phone after the page has
 * scrolled down to the worked solution.
 *
 *   TrigPicker.open({ title, items: [{ name, html }], accent, seconds, onPick(i) })
 *   TrigPicker.pick(i)      pick for the student (e.g. when they press Next)
 *   TrigPicker.close(true)  remove it without picking
 *   TrigPicker.isOpen()
 *
 * Students tap a tile or press its number. If nobody picks within `seconds`, the
 * first item is picked so the quiz keeps moving (PC version only).
 */
(function (root) {
  'use strict';
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const CSS = `
  .tp-sheet { --tp: #d9577a; position: fixed; left: 50%; bottom: 12px; z-index: 60; width: min(560px, calc(100vw - 20px)); padding: 14px 14px 12px;
    transform: translate(-50%, 0); color: var(--ink); background: var(--card); border: 3px solid #fffdf8; border-radius: 28px;
    box-shadow: 0 0 0 2px var(--card-edge), 0 6px 0 1px var(--card-edge), 0 18px 40px rgba(120, 66, 60, .32); animation: tp-up .4s cubic-bezier(.3, 1.4, .5, 1); }
  .tp-sheet.closing { animation: tp-down .25s ease-in forwards; }
  @keyframes tp-up { from { transform: translate(-50%, 120%); } }
  @keyframes tp-down { to { transform: translate(-50%, 130%); } }
  body:not([data-screen="quiz"]) .tp-sheet { display: none; }
  .tp-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
  .tp-title { display: inline-block; padding: 4px 16px; border-radius: 999px; font-family: var(--display); font-weight: 900; font-size: 16px; color: #fff;
    background: var(--tp); box-shadow: 0 3px 0 rgba(90, 30, 50, .28); text-shadow: 0 1px 0 rgba(90, 30, 50, .3); }
  .tp-keys { font-size: 12px; font-weight: 700; color: var(--muted); white-space: nowrap; }
  .tp-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .tp-tile { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 6px 8px; border: 3px solid #fffdf8; border-radius: 20px; cursor: pointer;
    background: #fff6ec; color: var(--ink); box-shadow: 0 0 0 2px var(--card-edge), 0 4px 0 1px var(--card-edge);
    font: 800 13px var(--display); text-align: center; transition: transform .15s, box-shadow .15s; }
  .tp-tile svg { width: 100%; height: clamp(64px, 12vh, 110px); }
  /* six choices: one long row on a computer, two rows of three on a phone */
  .tp-sheet.many { width: min(980px, calc(100vw - 20px)); }
  .many .tp-tiles { grid-template-columns: repeat(6, 1fr); }
  .many .tp-tile { font-size: 12.5px; line-height: 1.15; }
  .many .tp-tile svg { height: clamp(84px, 15vh, 128px); }
  .is-compact .many .tp-tiles, [data-device="phone"] .many .tp-tiles { grid-template-columns: repeat(3, 1fr); gap: 9px 8px; }
  .is-compact .many .tp-tile, [data-device="phone"] .many .tp-tile { padding: 4px 3px 5px; gap: 2px; border-width: 2px; border-radius: 16px; font-size: 11px; }
  .is-compact .many .tp-tile svg, [data-device="phone"] .many .tp-tile svg { height: clamp(56px, 9.6vh, 92px); }
  .is-compact .many .tp-k, [data-device="phone"] .many .tp-k { left: 4px; top: 4px; width: 18px; height: 18px; font-size: 10.5px; }
  .is-compact .many .tp-head, [data-device="phone"] .many .tp-head { margin-bottom: 8px; }
  .tp-tile:hover, .tp-tile:focus-visible { outline: none; transform: translateY(-3px); box-shadow: 0 0 0 3px var(--tp), 0 7px 0 1px var(--tp); }
  .tp-k { position: absolute; left: 6px; top: 6px; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%; font: 900 12px var(--display); color: #fff; background: var(--tp); box-shadow: 0 2px 0 rgba(0, 0, 0, .12); }
  .tp-timer { height: 8px; margin-top: 12px; border-radius: 999px; overflow: hidden; background: #f6e3d6; }
  .tp-timer i { display: block; height: 100%; border-radius: 999px; background: var(--tp); transform-origin: 0 50%; animation: tp-timer linear forwards; }
  @keyframes tp-timer { to { transform: scaleX(0); } }
  .tp-note { margin-top: 6px; font-size: 12px; font-weight: 600; color: var(--muted); }
  .is-compact .tp-sheet { padding: 10px; border-radius: 22px; } .is-compact .tp-title { font-size: 13px; } .is-compact .tp-keys { display: none; }
  [data-device="phone"] .tp-sheet { width: min(432px, calc(100vw - 20px)); }
  `;
  function inject() {
    if (document.getElementById('tp-style')) return;
    const s = document.createElement('style');
    s.id = 'tp-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  let cur = null;
  function close(instant) {
    if (!cur) return;
    clearTimeout(cur.timer);
    document.removeEventListener('keydown', cur.key);
    const el = cur.el;
    if (cur.watch) cur.watch.disconnect();
    document.documentElement.classList.remove('sheet-open');
    cur = null;
    if (instant || reduced()) el.remove();
    else { el.classList.add('closing'); setTimeout(() => el.remove(), 260); }
  }
  function pick(i) {
    if (!cur) return;
    const fn = cur.onPick, n = cur.n;
    close(false);
    fn(Math.max(0, Math.min(n - 1, i)));
  }
  function open(o) {
    close(true);
    inject();
    // phone version: the scene fills the screen above the sheet and nothing else is waiting, so there is no countdown
    const page = document.documentElement, timed = page.dataset.device !== 'phone';
    const seconds = o.seconds || 9, n = o.items.length;
    const el = document.createElement('div');
    el.className = n > 3 ? 'tp-sheet many' : 'tp-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', o.title);
    el.dataset.themeUi = '';
    if (o.accent) el.style.setProperty('--tp', o.accent);
    el.innerHTML = `<div class="tp-head"><span class="tp-title">${o.title}</span><span class="tp-keys">Tap one, or press 1–${n}</span></div>
      <div class="tp-tiles">${o.items.map((it, i) => `<button class="tp-tile" type="button" data-i="${i}" aria-label="${i + 1}: ${it.name}"><span class="tp-k">${i + 1}</span>${it.html}<span>${it.name}</span></button>`).join('')}</div>
      ${timed ? `<div class="tp-timer"><i style="animation-duration:${seconds}s"></i></div>
      <div class="tp-note">No rush to read the solution: if you don't pick in ${seconds} seconds, the first one is used.</div>` : ''}`;
    el.querySelectorAll('.tp-tile').forEach(b => b.addEventListener('click', () => pick(Number(b.dataset.i))));
    document.body.appendChild(el);
    const key = e => { if (cur && /^[1-9]$/.test(e.key) && Number(e.key) <= n) { e.preventDefault(); pick(Number(e.key) - 1); } };
    document.addEventListener('keydown', key);
    cur = { el, onPick: o.onPick, n, key, timer: timed ? setTimeout(() => pick(0), seconds * 1000) : 0 };
    // tell the page how tall the sheet is, so the full-screen scene can end just above it
    const size = () => page.style.setProperty('--sheet-h', `${el.offsetHeight}px`);
    size();
    page.classList.add('sheet-open');
    if (root.ResizeObserver) { cur.watch = new ResizeObserver(size); cur.watch.observe(el); }
  }

  root.TrigPicker = { open, pick, close, isOpen: () => !!cur };
})(window);
