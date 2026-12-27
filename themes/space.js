/*
 * TRIG ARCADE — theme: Space Dogfight
 * ---------------------------------------------------------------
 * The Dread Hulk, a grumpy little monster in a saucer with 6 hull points, patrols left
 * and right across the top of the scene at a steady speed. The student's Nova
 * Wing fighter waits at the bottom. Every correct answer loads one shot;
 * the student fires it whenever they like (tap the scene, the FIRE button,
 * or press F) and has to time it so the laser meets the moving ship.
 * A shot that misses is used up. Six hits destroy the saucer.
 * Shots left over at the end of the round can still be fired on the
 * results screen.
 *
 * Everything here is original: the ships, the pilot, the names, the
 * sounds and the wording, drawn in the storybook style of art.js. All art is inline SVG, all sound is Web Audio,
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

  /* ================= Artwork (a storybook night sky) ================= */
  const { cel, oval, box, mirror, lineOf, starPts, heartAt } = root.Art;
  const INK = '#4a2637';
  const ln = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 1}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
  const two = (s, w) => `${s}<g transform="matrix(-1 0 0 1 ${w} 0)">${s}</g>`;
  // Nova Wing: a round toy rocket, pointing up, with a kitten at the window
  const PLAYER_SVG = `<svg viewBox="0 0 60 100" aria-hidden="true" focusable="false">
    <g class="sd-flame"><path d="M30 78 C41 85 38 95 30 101 C22 95 19 85 30 78 Z" fill="#f59a4a"/><path d="M30 80 C37 86 35 92 30 96.500 C25 92 23 86 30 80 Z" fill="#ffcf5c"/><path d="M30 82 C33 86 32.500 90 30 92 C27.500 90 27 86 30 82 Z" fill="#fff6d2"/></g>
    ${two(cel('M17 48 C5 54 0 67 2 82 C8 75 15 73 21 74 Z', '#ee7f98') + ln('M6.500 71 C8 64 11 59 15 56', '#fbc0cb', 1.600), 60)}
    ${cel('M22 76 H38 L41 84 Q30 88.500 19 84 Z', '#9d8fd0', { k: 0.6 })}
    ${cel('M30 2 C43 12 48 32 47 52 C46 67 41 77 30 80 C19 77 14 67 13 52 C12 32 17 12 30 2 Z', '#fffaf0', { k: 1.3, in: '<path d="M10 0 H50 V20.500 Q30 14 10 20.500 Z" fill="#ee7f98"/><path d="M10 20.500 Q30 14 50 20.500 V23.500 Q30 17 10 23.500 Z" fill="#ffcf5c"/><path d="M10 61 Q30 68 50 61 V65 Q30 72 10 65 Z" fill="#8fcbb0"/>', over: '<path d="M18.500 46 C18.500 34 20 26 23 19" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".85"/>' })}
    ${cel(oval(30, 41, 13, 13), '#ffcf5c', { k: 0.6 })}
    ${cel(oval(30, 41, 10.2, 10.2), '#a9dbe6', { k: 0.6, dx: 1.4, dy: 1.6, hi: 0, in: `${two(cel('M22.500 42 L21.500 32.500 L28 36.500 Z', '#f5c07f', { k: 0.4, w: 0.9 }), 60)}${cel('M20.500 45 C20.500 38 25 35.500 30 35.500 C35 35.500 39.500 38 39.500 45 C39.500 51 35 53 30 53 C25 53 20.500 51 20.500 45 Z', '#f5c07f', { k: 0.5, w: 0.9 })}
      ${ln('M27.800 36 V38.800 M30 35.600 V39 M32.200 36 V38.800', '#c98545', 1.100)}<g class="ar-blink"><ellipse cx="26" cy="44" rx="1.500" ry="1.900" fill="${INK}"/><ellipse cx="34" cy="44" rx="1.500" ry="1.900" fill="${INK}"/><circle cx="25.500" cy="43.300" r=".6" fill="#fff"/><circle cx="33.500" cy="43.300" r=".6" fill="#fff"/></g><ellipse cx="23.500" cy="46.800" rx="2.400" ry="1.600" fill="url(#ar-blush)"/><ellipse cx="36.500" cy="46.800" rx="2.400" ry="1.600" fill="url(#ar-blush)"/>${ln('M28.300 46.500 Q29.200 47.700 30 46.600 Q30.800 47.700 31.700 46.500', INK, 0.8)}`, over: '<path d="M22.500 39 C23.500 36 25.500 34 28 33.300" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".9"/>' })}
    <polygon points="${starPts(30, 73, 4.4, 0.52)}" fill="#ffcf5c" stroke="#b9802f" stroke-width=".9" stroke-linejoin="round"/>
  </svg>`;

  // The Dread Hulk: a very grumpy little monster in a very small saucer
  const ENEMY_SVG = `<svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
    ${two(cel('M30 60 L24 74 Q28 79 33 75 L38 62 Z', '#7d6cb8', { k: 0.5 }), 120)}
    ${ln('M60 -4 V-11', '#c3b6e8', 1.800)}<circle cx="60" cy="-13" r="3.400" fill="#ff9a8c" stroke="#b34f5a" stroke-width="1.100"/><circle cx="59" cy="-14" r="1" fill="#fff"/>
    ${two(cel('M43 18 C35 14 32 6 35 -1 C39 4 46 6 51 11 Z', '#fff1d2', { k: 0.5, in: ln('M35 8 L42 4 M38 13 L47 7', '#e5bf8d', 1.500) }), 120)}
    ${cel('M33 46 C29 22 42 7 60 7 C78 7 91 22 87 46 Q60 56 33 46 Z', '#8fcbb0', { k: 1.3 })}<ellipse cx="60" cy="41" rx="15" ry="9.500" fill="#c9ead2" opacity=".85"/>
    ${[[42, 21], [79, 24], [72, 14.5]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2.4 - i * 0.4}" fill="#6fb394" opacity=".6"/>`).join('')}
    <g class="sd-eye">${[49, 71].map((x, i) => `<ellipse cx="${x}" cy="30" rx="7.200" ry="7.600" fill="#fffdf6" stroke="#4d7f6a" stroke-width="1.100"/><ellipse cx="${x + (i ? -1.2 : 1.2)}" cy="32" rx="4.300" ry="5" fill="#7a4a86"/><ellipse cx="${x + (i ? -1.2 : 1.2)}" cy="32.500" rx="2.300" ry="3" fill="${INK}"/><circle cx="${x - 1}" cy="30.300" r="1.600" fill="#fff"/><circle cx="${x + 1.6}" cy="34.500" r=".8" fill="#fff"/>`).join('')}</g>
    ${two('<path d="M40.500 28 C41 21 49 20 57 28 L58 24 C50 15.500 41 18 38.500 25 Z" fill="#6fb394" stroke="#4d7f6a" stroke-width="1.100" stroke-linejoin="round"/>', 120)}${two(ln('M41 18 L54 23.500', '#3f6b59', 3.200), 120)}
    <ellipse cx="41" cy="39" rx="5" ry="3.200" fill="url(#ar-blush)"/><ellipse cx="79" cy="39" rx="5" ry="3.200" fill="url(#ar-blush)"/>${ln('M54 42.500 Q60 38.500 66 42.500', INK, 1.700)}<path d="M55.500 41.600 l1.400 3.600 l1.800 -4.500 Z" fill="#fffdf6" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M27 50 C23 14 40 -3 60 -3 C80 -3 97 14 93 50 Z" fill="#dff3f6" fill-opacity=".2" stroke="#cfe6f0" stroke-width="1.700"/><path d="M33 28 C35 15 43 6 53 3" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" opacity=".8"/><path d="M31.500 38 v-3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    ${cel('M2 55 C6 44 32 42 60 42 C88 42 114 44 118 55 C114 68 88 72 60 72 C32 72 6 68 2 55 Z', '#a895dc', { k: 1.6, in: '<path d="M8 50 C28 59 92 59 112 50 V38 H8 Z" fill="#c4b5ec"/>' })}${ln('M8 51.500 C30 59.500 90 59.500 112 51.500', '#8473c0', 1.400)}
    ${[[17, 59, '#ffcf5c'], [37, 64.5, '#8fcbb0'], [60, 66, '#ee7f98'], [83, 64.5, '#8fcbb0'], [103, 59, '#ffcf5c']].map(([x, y, c], i) => `<g class="sd-lamp" style="animation-delay:${i * 0.25}s"><circle cx="${x}" cy="${y}" r="6" fill="${c}" opacity=".3"/>${cel(oval(x, y, 3.8, 3.4), c, { k: 0.4, w: 1 })}</g>`).join('')}
  </svg>`;

  /* the sky: a sleepy moon, planets, stars on strings and a sea of clouds */
  const pic = (cls, vb, inner, extra) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false" ${extra || ''}>${inner}</svg>`;
  const MOON = pic('sd-moon', '0 0 100 100', `<circle cx="50" cy="50" r="50" fill="url(#ar-warm)" opacity=".5"/>${cel('M62 14 C38 10 16 28 16 51 C16 74 38 92 62 86 C46 80 38 66 38 50 C38 34 46 20 62 14 Z', '#ffe08f', { k: 1.4, line: '#c99242' })}
    ${ln('M22.500 48 Q26 51 29.500 48.500', INK, 1.600)}<ellipse cx="25" cy="56" rx="5" ry="3.200" fill="url(#ar-blush)"/>${ln('M31.500 57.500 Q34 60 36.500 57.500', INK, 1.300)}<circle cx="44" cy="22" r="3" fill="#f3c56a" opacity=".7"/><circle cx="33" cy="75" r="4" fill="#f3c56a" opacity=".7"/>
    <g transform="translate(47 11) rotate(24)">${cel('M-14 4 C-12 -10 6 -16 22 -9 C16 -7 14 -3 15 4 Z', '#8fb4e2', { k: 0.6, in: ln('M-6 5 L-2 -12 M3 5 L6 -14', '#fff7ee', 2) })}${cel(box(-16, 1.500, 33, 6, 3), '#fffaf2', { k: 0.4 })}${cel(oval(23, -8, 4.2, 4.2), '#fffaf2', { k: 0.4 })}</g>`);
  const PLANET = pic('sd-planet', '0 0 130 90', `${ln('M22 58 C6 64 6 74 24 72 C52 70 98 44 112 28 C122 16 112 12 98 18', '#c98a3c', 8)}${ln('M22 58 C6 64 6 74 24 72 C52 70 98 44 112 28 C122 16 112 12 98 18', '#ffd98a', 5.500)}
    ${cel(oval(62, 44, 30, 30), '#f5a08c', { k: 1.8, in: '<path d="M28 34 Q62 46 96 30 V42 Q62 56 28 46 Z" fill="#fbc4ae"/><path d="M28 60 Q62 72 96 58 V64 Q62 78 28 66 Z" fill="#fbc4ae"/>' })}<circle cx="52" cy="43" r="2.600" fill="${INK}"/><circle cx="72" cy="43" r="2.600" fill="${INK}"/><circle cx="51.200" cy="42" r="1" fill="#fff"/><circle cx="71.200" cy="42" r="1" fill="#fff"/><ellipse cx="46" cy="49" rx="5" ry="3.200" fill="url(#ar-blush)"/><ellipse cx="78" cy="49" rx="5" ry="3.200" fill="url(#ar-blush)"/>${ln('M59 48.500 Q62 51.500 65 48.500', INK, 1.500)}
    ${ln('M33 70.500 C58 66 97 45 110.500 29.500', '#c98a3c', 8, 'stroke-linecap="butt"')}${ln('M31 71 C58 66 97 45 111 29', '#ffd98a', 5.500)}${ln('M40 67.500 C62 61 92 46 106 31', '#fff1c8', 1.500)}`);
  const MINI = pic('sd-mini', '0 0 60 60', `${cel(oval(30, 32, 19, 19), '#8fcbd0', { k: 1.2, in: '<path d="M14 24 C20 18 26 26 34 22 C40 20 44 26 40 30 C34 34 28 30 22 32 C16 33 12 28 14 24 Z" fill="#a9d9ae"/><path d="M30 42 C36 38 46 40 46 46 C42 50 32 50 30 42 Z" fill="#a9d9ae"/>' })}<g transform="translate(34 13)">${ln('M0 2 V-7', '#8a5f48', 1.500)}${cel('M0 -8 L9 -5 L0 -2 Z', '#ee7f98', { k: 0.3, w: 0.9 })}</g><circle cx="24" cy="34" r="1.600" fill="${INK}"/><circle cx="35" cy="34" r="1.600" fill="${INK}"/>${ln('M28 37 Q29.500 38.500 31 37', INK, 1)}`);
  const CHARMS = pic('sd-charms', '0 0 300 120', [[18, 46, 7, 0], [52, 22, 5, 1], [92, 62, 6, 0], [212, 30, 5, 0], [246, 70, 7, 1], [284, 40, 6, 0]].map(([x, y, r, h], i) => `<g class="sd-sway" style="animation-delay:${-i * 0.9}s">${ln(`M${x} -4 V${y - r}`, '#e8dcf5', 0.8, 'opacity=".6"')}${h ? heartAt(x, y, r / 9, '#f5a3b4', 1) : `<polygon points="${starPts(x, y, r * 1.35, 0.55)}" fill="#ffdf8f" stroke="#c99242" stroke-width="1" stroke-linejoin="round"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.25}" r="${r * 0.18}" fill="#fff"/>`}</g>`).join(''), 'preserveAspectRatio="xMidYMin slice"');
  const puff = (y, r, c, seed) => { let s = '', x = -20, k = seed; while (x < 420) { const q = r * (0.7 + ((k = k * 16807 % 2147483647) % 100) / 160); s += `M${(x - q).toFixed(1)} ${y} a${q.toFixed(1)} ${q.toFixed(1)} 0 1 1 ${(2 * q).toFixed(1)} 0 `; x += q * 1.25; } return `<path d="${s}" fill="${c}"/><rect x="-10" y="${y - 2}" width="420" height="80" fill="${c}"/>`; };
  const PUFFS = [puff(52, 26, '#a58fc9', 11), puff(66, 24, '#d3a9c9', 29), puff(82, 22, '#f6c9c4', 47), puff(96, 18, '#fde4d2', 71)], CLOUDS_IN = PUFFS.join('');
  const CLOUDS = pic('sd-clouds', '0 0 400 110', CLOUDS_IN, 'preserveAspectRatio="xMidYMax slice"');
  const TWINKLES = pic('sd-deco', '0 0 100 100', [[14, 22, 2.2], [84, 34, 2.8], [66, 52, 1.8], [24, 60, 2], [92, 62, 1.8], [44, 34, 1.5], [8, 42, 1.4]].map(([x, y, r], i) => `<path class="sd-tw" style="animation-delay:${(i * 0.41).toFixed(2)}s" d="${root.Art.sparklePath(x, y, r)}" fill="#fff3cf"/>`).join('') + `<g class="sd-comet">${ln('M78 8 L64 15', '#fff3cf', 0.9, 'opacity=".55"')}${ln('M80 10 L70 15.500', '#ffdf8f', 0.7, 'opacity=".5"')}<polygon points="${starPts(62, 16.5, 2.6, 0.5)}" fill="#ffdf8f"/></g>`, 'preserveAspectRatio="xMidYMid slice"');
  const SKY_DECO = `${TWINKLES}${CHARMS}${MOON}${PLANET}${MINI}${CLOUDS}`;

  // Wing Leader, the coach: a freckled pilot in a fleece-lined cap, with goggles and a scarf
  const COACH_SVG = root.Art.coach({
    skin: '#ffe2cd', style: 'mop', mouth: 'grin', iris: '#4f8fc4', freckles: true, hair: { fill: '#b9743f', line: '#7a4526', shine: '#eab27c' },
    body: `${cel('M30 96 C30 82 42 76 60 76 C78 76 90 82 90 96 Z', '#e88b5a')}${cel('M42 78 C48 72 72 72 78 78 C80 84 76 88 71 87 C66 84 54 84 49 87 C44 88 40 84 42 78 Z', '#fff4e2')}
      ${cel('M46 75 C52 80 68 80 74 75 C76.500 79 75 83 71 84 C64 86 56 86 49 84 C45 83 43.500 79 46 75 Z', '#7fc4c0')}${cel('M66 82 L75 95 L67 96 L61 84 Z', '#7fc4c0')}`,
    over: `${mirror(cel('M29.500 40 C23 44 22 60 28 67 C34 68 36.500 60 35.500 50 Z', '#8a5f48') + cel('M27.500 55 C22 58 23.500 69 30 70.500 C36 69 37 60 34 56 Z', '#fff4e2'))}
      ${cel('M28 39 C25 14 42 2 60 2 C78 2 95 14 92 39 C84 28 73 24 60 24 C47 24 36 28 28 39 Z', '#8a5f48')}
      ${cel('M28 40 C25.500 35 27 30 31 29 C31 24 37 21 41 23 C43 18.500 50 17.500 53 20.500 C56 17 64 17 67 20.500 C70 17.500 77 18.500 79 23 C83 21 89 24 89 29 C93 30 94.500 35 92 40 C84 30 73 27 60 27 C47 27 36 30 28 40 Z', '#fff4e2')}
      <path d="M29 26 C38 13 82 13 91 26" fill="none" stroke="#5e3d30" stroke-width="4.400"/>
      ${[46.5, 73.5].map(x => cel(oval(x, 14.5, 11.5, 9.4), '#f0c25c') + cel(oval(x, 14.5, 8.4, 6.6), '#a9dfe8', { hi: 0.6 }) + `<path d="M${x - 5} 15.500 L${x} 10 M${x - 1.500} 17.500 L${x + 4} 11.500" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".85"/>`).join('')}`,
  });

  /* ================= Styles (injected once) ================= */
  const dot = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6df" opacity="${o}"/>`;
  const STARS_FAR = root.Art.tile(150, 150, [[12, 18, 1.2, .9], [70, 64, .9, .7], [104, 30, 1.3, .9], [40, 100, .8, .7], [128, 92, 1, .8], [88, 128, 1.2, .8], [22, 138, .8, .6], [56, 34, .7, .6], [140, 12, .8, .7], [10, 74, .8, .6], [116, 144, .7, .6]].map(a => dot(...a)).join('') + `<path d="${root.Art.sparklePath(74, 100, 3.4)}" fill="#fff3cf" opacity=".8"/>`);
  const CLOUD_SEA = root.Art.tile(800, 110, PUFFS.map(p => `${p}<g transform="matrix(-1 0 0 1 800 0)">${p}</g>`).join(''));   // mirrored, so it repeats without a seam
  const CSS = `
  .sd { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size; cursor: crosshair; user-select: none; -webkit-user-select: none; touch-action: manipulation;
    background: radial-gradient(ellipse 70% 34% at 74% 40%, rgba(236, 164, 190, .42), transparent 70%), radial-gradient(ellipse 60% 26% at 16% 58%, rgba(143, 203, 208, .3), transparent 70%),
      linear-gradient(180deg, #353a72 0%, #57518f 36%, #8f73ad 66%, #dc9fae 100%); }
  .sd-preview { cursor: default; }
  .sd-stars { position: absolute; inset: 0; pointer-events: none; background-image: ${STARS_FAR}; background-size: 150px 150px; animation: sd-scroll 60s linear infinite; }
  @keyframes sd-scroll { to { background-position: 0 150px; } }
  .sd > svg { position: absolute; pointer-events: none; overflow: visible; }
  .sd > .sd-deco { inset: 0; width: 100%; height: 100%; }
  .sd > .sd-charms { left: 0; top: 0; width: 100%; height: min(40cqw, 46cqh); }
  .sd > .sd-moon { right: 3%; top: 30%; width: min(24cqw, 40cqh); animation: sd-hover 7s ease-in-out infinite; }
  .sd > .sd-planet { left: 3%; top: 38%; width: min(27cqw, 46cqh); animation: sd-hover 9s ease-in-out infinite reverse; }
  .sd > .sd-mini { right: 27%; top: 36%; width: min(11cqw, 18cqh); animation: sd-hover 6s ease-in-out -2s infinite; }
  .sd > .sd-clouds { left: 0; bottom: 0; width: 100%; height: max(28cqh, 24cqw); overflow: hidden; }
  .sd-tw { transform-box: fill-box; transform-origin: center; animation: sd-twinkle 2.8s ease-in-out infinite; }
  @keyframes sd-twinkle { 0%, 100% { opacity: .35; transform: scale(.6); } 50% { opacity: 1; transform: scale(1); } }
  .sd-sway { transform-box: fill-box; transform-origin: 50% 0; animation: sd-sway 5s ease-in-out infinite alternate; }
  @keyframes sd-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
  .sd-comet { animation: sd-comet 9s ease-in infinite; }
  @keyframes sd-comet { 0%, 78% { transform: translate(24px, -12px); opacity: 0; } 82% { opacity: 1; } 94% { opacity: .9; } 100% { transform: translate(-46px, 23px); opacity: 0; } }
  .sd-lamp { animation: sd-lamp 1.3s ease-in-out infinite alternate; }
  @keyframes sd-lamp { to { opacity: .55; } }

  .sd-enemy-wrap { position: absolute; left: 0; top: 4%; z-index: 2; width: clamp(64px, min(30cqw, 44cqh), 190px);
    display: flex; flex-direction: column; align-items: center; gap: 3px; will-change: transform; }
  .sd-enemy { width: 100%; animation: sd-hover 3s ease-in-out infinite; }
  .sd-enemy svg, .sd-pship svg { display: block; width: 100%; height: auto; overflow: visible; }
  .sd-ebody { margin-top: 14%; filter: drop-shadow(0 5px 5px rgba(45, 25, 70, .38)); }
  .sd-eye { transform-box: fill-box; transform-origin: center; animation: sd-blink 4s infinite; }
  @keyframes sd-blink { 0%, 92%, 100% { transform: none; } 95% { transform: scaleY(.15); } }

  .sd-hp { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; }
  .sd-hp-label { font-family: var(--display); font-weight: 800; font-size: clamp(8px, 6cqh, 12px); line-height: 1; color: #fff; text-shadow: 0 1px 2px rgba(60, 30, 100, .6); white-space: nowrap; }
  .sd-hp-bar { display: flex; gap: 3px; width: 100%; padding: 3px; border-radius: 999px; background: #fffaf2; box-shadow: 0 0 0 1.5px #6b5a94, 0 3px 0 1px #6b5a94; }
  .sd-hp-bar i { flex: 1; height: clamp(4px, 4cqh, 9px); border-radius: 999px; background: #e6dcec; transition: background-color .2s; }
  .hp-high i.on { background: #6fbf98; } .hp-mid i.on { background: #ffc648; } .hp-low i.on { background: #ee6480; }
  .sd-hp-bar i.lost { animation: sd-seg .5s ease-out; }
  @keyframes sd-seg { 0%, 60% { background: #fff; transform: scaleY(1.6); } }

  .sd-player { position: absolute; left: 50%; bottom: 5%; z-index: 2; height: clamp(34px, 32cqh, 130px); aspect-ratio: 60 / 100; transform: translateX(-50%); }
  .sd-pship { animation: sd-hover 2.6s ease-in-out infinite reverse; filter: drop-shadow(0 5px 5px rgba(45, 25, 70, .38)); }
  .sd-flame { transform-box: fill-box; transform-origin: 50% 0; animation: sd-flick .14s ease-in-out infinite alternate; }
  @keyframes sd-flick { to { transform: scaleY(.7); } }
  @keyframes sd-hover { 50% { transform: translateY(-5%); } }

  .sd-shot { position: absolute; z-index: 3; left: 0; top: 0; width: 6px; height: clamp(10px, 7cqh, 22px); margin-left: -3px; border-radius: 999px; pointer-events: none;
    background: linear-gradient(#fffdf2, #ffdf8f 50%, rgba(255, 190, 90, 0)); box-shadow: 0 0 9px 3px rgba(255, 214, 120, .8); }
  .sd-bolt { position: absolute; z-index: 3; width: clamp(14px, 9cqw, 36px); height: 5px; margin-top: -2.5px; border-radius: 999px;
    transform-origin: 0 50%; pointer-events: none; background: linear-gradient(90deg, rgba(143, 203, 176, 0), #8fcbb0 45%, #f4fff4); box-shadow: 0 0 9px 3px rgba(143, 203, 176, .8); }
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
    font: 800 clamp(9px, 7cqh, 13px) var(--display); color: var(--ink); background: #fffaf2; box-shadow: 0 0 0 1.5px #6b5a94, 0 3px 0 1px #6b5a94; }
  .sd-ammo b { color: #c74467; font-size: 1.3em; }
  .sd-ammo.pulse { animation: sd-pulse .5s ease-out; }
  @keyframes sd-pulse { 40% { transform: scale(1.22); box-shadow: 0 0 0 3px #ffd54a, 0 0 16px #ffd54a; } }
  .sd-fire { position: absolute; right: 3%; bottom: 4%; z-index: 4; padding: clamp(3px, 2.5cqh, 8px) clamp(10px, 4.5cqw, 18px); border: 3px solid #fffaf2; border-radius: 999px; cursor: pointer;
    font: 900 clamp(10px, 8cqh, 16px) var(--display); color: #5f3a12; background: linear-gradient(rgba(255, 255, 255, .3) 46%, transparent 46%), #ffcf5c; box-shadow: 0 0 0 1.5px #b9802f, 0 5px 0 1px #b9802f; }
  .sd-fire small { font-size: .7em; opacity: .65; }
  [data-device="phone"] .sd-fire small { display: none; }
  [data-device="phone"] .sd-fire { min-height: 40px; min-width: 72px; }
  .sd-fire:disabled { cursor: not-allowed; color: #8d8099; background: #ece4ee; box-shadow: 0 0 0 1.5px #a99bb8, 0 4px 0 1px #a99bb8; }
  .sd-fire:not(:disabled) { animation: sd-ready 1.2s ease-in-out infinite; }
  @keyframes sd-ready { 50% { box-shadow: 0 0 0 1.5px #b9802f, 0 5px 0 1px #b9802f, 0 0 20px 7px rgba(255, 223, 143, .75); } }
  .sd-fire:focus-visible { outline: 3px solid #ee7f98; outline-offset: 2px; }
  .sd-hint { position: absolute; left: 50%; top: 50%; z-index: 4; transform: translate(-50%, -50%); width: max-content; max-width: 86%; padding: 5px 14px; pointer-events: none; border-radius: 999px;
    font: 800 clamp(9px, min(3.6cqw, 8cqh), 14px) var(--display); text-align: center; color: var(--ink); background: #fffaf2; box-shadow: 0 4px 12px rgba(40, 20, 80, .35);
    opacity: 0; transition: opacity .3s; }
  .sd-hint.show { opacity: 1; }

  .sd-msg { position: absolute; left: 50%; top: 50%; z-index: 5; width: max-content; max-width: 88%; padding: 7px 18px; pointer-events: none; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -50%) scale(.6); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .35s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25;
    font-size: clamp(11px, min(5cqw, 10cqh), 22px); color: var(--ink); background: #fffaf2; box-shadow: 0 6px 18px rgba(40, 20, 80, .4); }
  .sd-msg.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  .sd-msg.win { color: #5f3a12; background: #ffcf5c; }

  /* a tall scene (phone version): room for bigger ships and planets */
  @container stage (max-aspect-ratio: 9/10) {
    .sd-enemy-wrap { width: min(38cqw, 170px); top: 5%; }
    .sd-player { height: min(27cqh, 170px); bottom: 9%; }
    .sd > .sd-moon { width: 30cqw; top: 29%; right: 4%; } .sd > .sd-planet { width: 36cqw; top: 45%; left: 2%; } .sd > .sd-mini { width: 15cqw; top: 60%; right: 8%; }
  }

  /* the whole page becomes the same evening sky while this theme is playing */
  body[data-theme="space"]:not([data-screen="home"]) .sky {
    background: ${STARS_FAR} 0 0 / 190px 190px, radial-gradient(ellipse 60% 40% at 82% 22%, rgba(236, 164, 190, .4), transparent 70%), linear-gradient(180deg, #3b4079, #655c9d 45%, #a583b3 78%, #dc9fae); }
  body[data-theme="space"]:not([data-screen="home"]) .sky::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 200px; background: ${CLOUD_SEA} 50% 100% / 1600px 220px repeat-x; }
  body[data-theme="space"] #tries i.used { filter: grayscale(1) brightness(1.7); opacity: .45; }
  body[data-theme="space"]:not([data-screen="home"]) .hud-mode, body[data-theme="space"]:not([data-screen="home"]) .hud-count { color: #fff; text-shadow: 0 1px 3px rgba(40, 25, 70, .6); }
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
    return root.Art.fresh(`<div class="sd${preview ? ' sd-preview' : ''}" role="img" aria-label="Space dogfight: the Dread Hulk patrols at the top; your Nova Wing fighter waits at the bottom">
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
    </div>`);
  }

  /* ================= Game state ================= */
  // phase: 'quiz' while questions are being answered, 'finale' on the results screen, 'over' when the round is settled
  let host = null, sd = null, hp = HP, ammo = 0, hits = 0, speed = SPEED, phase = 'quiz';
  let ex = 0, dir = 1, shots = [], raf = 0, last = 0, timers = [], hintTimer = 0, keyBound = false;
  const $ = s => sd && sd.querySelector(s);
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
  const rand = (a, b) => a + Math.random() * (b - a);

  function rectOf(el) {
    const a = sd.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
  }
  const enemyMid = () => { const b = rectOf($('.sd-ebody')); return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 }; };
  const playerNose = () => { const b = rectOf($('.sd-pship')); return { x: b.x + b.w * 0.52, y: b.y + b.h * 0.02 }; };
  const playerMid = () => { const b = rectOf($('.sd-pship')); return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 }; };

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
    const body = hp > 0 ? rectOf($('.sd-ebody')) : null;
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
    burst(p, 10, 26, ['#fffaf2', '#f5a3b4', '#ffcf5c'], 380);
    ring(p, 34, 300, '#fff');
    if (!reduced()) $('.sd-ebody').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 300 });
    SFX.noise({ dur: 0.28, vol: 0.28, from: 2600, to: 300 });
    popText({ x: p.x, y: p.y - 10 }, 'Hit!', '#c74467');
    if (hp === 2 || hp === 1) $('.sd-enemy').classList.add('sd-critical');
    if (hp === 0) explode();
  }
  function onMiss(x) {
    SFX.beep({ freq: 600, slideTo: 300, dur: 0.18, type: 'triangle', vol: 0.05 });
    popText({ x: Math.max(30, Math.min(sd.clientWidth - 30, x)), y: 8 }, 'Miss', '#7560b0');
  }
  function explode() {
    const enemy = $('.sd-enemy');
    shots.forEach(s => s.el.remove()); shots = [];
    syncAmmo(false);
    enemy.classList.remove('sd-critical');
    enemy.classList.add('sd-flash');
    later(650, () => {
      const p = enemyMid(), w = rectOf(enemy).w;
      ring(p, Math.max(80, w * 1.6), 650, '#ffcf5c');
      burst(p, 46, Math.max(70, w * 1.1), ['#ffcf5c', '#ee7f98', '#fffaf2', '#b9a5dc', '#8fb4e2', '#8fcbb0'], 1100, true);
      later(200, () => { burst({ x: p.x - 20, y: p.y + 10 }, 18, 60, ['#ee7f98', '#fff'], 800, true); ring({ x: p.x - 20, y: p.y + 10 }, 60, 500, '#ee7f98'); });
      later(400, () => burst({ x: p.x + 18, y: p.y - 8 }, 14, 50, ['#ffcf5c', '#fff'], 700, true));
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

    coach: { name: 'Wing Leader', html: () => `<span class="coach-art">${root.Art.fresh(COACH_SVG)}</span>`, voice: VOICE },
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
