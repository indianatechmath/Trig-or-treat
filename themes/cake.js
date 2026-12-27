/*
 * TRIG ARCADE — theme: Cake Decorating
 * ---------------------------------------------------------------
 * A plain sponge cake sits on a white cake stand in a pastel bakery. Each
 * correct answer opens a choice of three versions of the next decoration,
 * each shown on a preview of the cake (picker sheet: themes/picker.js):
 *   1 frosting & cream trim · 2 a drip · 3 fruit · 4 toppings
 *   5 a cute friend on top · 6 candles — then confetti and "Congratulations!"
 * A missed question skips nothing: the next correct answer offers the next
 * decoration, so the cake always matches the number of correct answers.
 *
 * The cake and everything on it are pictures (themes/cake/*.webp): sponge, cream,
 * glaze, fruit, sweets and marzipan animals, modelled and ray-traced for this game,
 * one see-through layer for each choice, so every combination can be stacked. The
 * bakery behind is inline SVG in the storybook style of art.js. All artwork is
 * original and all sound is Web Audio.
 */
(function (root) {
  'use strict';
  const SFX = root.Sfx, Art = root.Art;
  const VOICE = { pitch: 1.35, rate: 1.0 };
  const STEPS_N = 6;
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ================= The bakery ================= */
  const { cel, oval, box, limb, bow, flower, heartAt, mix, lineOf } = Art;
  const stroke = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 1}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
  const put = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k || 1})">${inner}</g>`;   // props stand on (0, 0)
  const PROP = {
    jar: (sweets, lid) => cel('M-13 -30 C-17 -26 -17 -20 -17 -14 V-6 Q-17 0 -11 0 H11 Q17 0 17 -6 V-14 C17 -20 17 -26 13 -30 Z', '#f4faf6', { k: 0.8, in: `<g stroke-width=".8">${[[-11, -4], [-4, -4], [3, -4], [10, -4], [-8, -10], [0, -10], [7, -10], [-12, -15], [-4, -16], [4, -16], [12, -14]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="${sweets[i % sweets.length]}" stroke="${lineOf(sweets[i % sweets.length])}"/>`).join('')}</g>`, over: '<path d="M-12.500 -24 V-8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>' })
      + cel('M-15 -29 Q0 -26 15 -29 L13 -38 Q0 -41 -13 -38 Z', lid, { k: 0.6, in: '<path d="M-9 -42 V-26 M-2 -42 V-26 M5 -42 V-26 M12 -42 V-26 M-16 -34 H16" stroke="#fff" stroke-width="2.200" opacity=".55"/>' }) + bow(0, -28, lid, 0.42),
    cupcake: (frost, cup) => cel('M-11 -13 H11 L8 0 H-8 Z', cup, { k: 0.6, in: '<path d="M-7 -13 L-5.500 0 M-2.500 -13 L-2 0 M2.500 -13 L2 0 M7 -13 L5.500 0" stroke="#fff" stroke-width="1.300" opacity=".6"/>' })
      + cel('M-12.500 -12 C-16 -19 -8 -21 -8 -21 C-8 -27 -1 -26 0 -31 C3 -28 9 -27 8 -21 C15 -20 15 -13 12.500 -12 Q0 -8.500 -12.500 -12 Z', frost, { k: 0.8 }) + stroke('M-8 -20.500 Q0 -17 8 -20.500', lineOf(frost), 0.9, 'opacity=".5"') + cel(oval(0.5, -32.5, 3.4, 3.4), '#e4566c', { k: 0.4, w: 0.9 }) + stroke('M1 -35.500 q1 -4 4 -4.500', '#5f9873', 1),
    basket: () => [[-13, -20, -24], [-4, -27, -8], [6, -26, 9], [14, -19, 24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${cel('M-5.500 14 V-12 Q-5.500 -20 0 -20 Q5.500 -20 5.500 -12 V14 Z', '#e8b06e', { k: 0.7 })}${stroke('M-3 -10 L3 -13 M-3.500 -4 L3.500 -7 M-3.500 2 L3.500 -1', '#fbe3b8', 1.900)}</g>`).join('')
      + cel('M-24 -15 H24 L19 0 H-19 Z', '#d9a56f', { in: '<path d="M-24 -10 H24 M-24 -5 H24 M-18 -15 V0 M-10 -15 V0 M-2 -15 V0 M6 -15 V0 M14 -15 V0" stroke="#a9744c" stroke-width="1" opacity=".7"/>' }) + cel(box(-26, -18, 52, 5, 2.5), '#e8bb88', { k: 0.4 }),
    dome: () => cel('M-22 -4 H22 L19 0 H-19 Z', '#fffaf2', { k: 0.5 }) + cel(box(-14, -21, 28, 17, 3), '#fff1dc', { k: 0.7, in: '<path d="M-14 -12 H14" stroke="#f28ba2" stroke-width="3"/>' }) + cel('M-15 -20 C-10 -27 10 -27 15 -20 V-16 q-3.700 5 -7.500 0 q-3.700 5 -7.500 0 q-3.700 5 -7.500 0 q-3.700 5 -7.500 0 Z', '#f7aabf', { k: 0.6 })
      + `<path d="M-20 -4 V-20 C-20 -44 20 -44 20 -20 V-4 Z" fill="#eef8f6" fill-opacity=".45" stroke="#8fb3b3" stroke-width="1.200"/><path d="M-15 -10 V-20 C-15 -28 -11 -33 -7 -35" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".9"/>` + cel(oval(0, -40, 3.4, 3.4), '#ffcf5c', { k: 0.4 }),
    macarons: () => ['#f7aabf', '#ffe2a0', '#b9dcc4', '#c9b7ec'].map((c, i) => put(i % 2 ? 1.5 : -1, -i * 8.2, 1, cel('M-12 -5 C-12 -10 12 -10 12 -5 Z', c, { k: 0.5, w: 1 }) + `<rect x="-11" y="-5.200" width="22" height="2.600" rx="1.300" fill="#fff7ea" stroke="${lineOf(c)}" stroke-width=".7"/>` + cel('M-12 -3 H12 C12 1 -12 1 -12 -3 Z', c, { k: 0.4, w: 1 }))).join(''),
    teapot: () => stroke('M16 -20 C27 -23 27 -6 15 -8', lineOf('#f28ba2'), 5) + stroke('M16 -20 C27 -23 27 -6 15 -8', '#f28ba2', 2.800) + cel('M-14 -14 C-22 -14 -21 -23 -28 -25 L-26 -28 C-18 -27 -16 -22 -13 -21 Z', '#f28ba2', { k: 0.5 }) + cel('M-17 -13 C-17 -28 17 -28 17 -13 C17 -4 12 0 0 0 C-12 0 -17 -4 -17 -13 Z', '#f28ba2', { over: '<g fill="#fff7ee"><circle cx="-8" cy="-9" r="2"/><circle cx="1" cy="-6" r="2"/><circle cx="9" cy="-10" r="2"/><circle cx="-2" cy="-14" r="2"/><circle cx="-11" cy="-17" r="2"/><circle cx="6" cy="-18" r="2"/></g>' }) + cel('M-9 -23.500 C-9 -29 9 -29 9 -23.500 Q0 -21 -9 -23.500 Z', '#f7aabf', { k: 0.5 }) + cel(oval(0, -30, 2.6, 2.6), '#ffcf5c', { k: 0.3 }),
    bearjar: () => [-1, 1].map(s => cel(oval(s * 12, -31, 5.5, 5.5), '#d49a6a', { k: 0.5 }) + `<circle cx="${s * 12}" cy="-30.500" r="2.800" fill="#f3b7a6"/>`).join('') + cel('M-17 -15 C-17 -40 17 -40 17 -15 V-6 Q17 0 11 0 H-11 Q-17 0 -17 -6 Z', '#d49a6a') + cel(oval(0, -13, 7.5, 5.5), '#f8e2c8', { w: 0.8, k: 0.4 }) + '<circle cx="-7.500" cy="-19" r="1.800" fill="#4a2637"/><circle cx="7.500" cy="-19" r="1.800" fill="#4a2637"/><ellipse cy="-15" rx="2" ry="1.400" fill="#4a2637"/>' + stroke('M-2 -11.500 Q-1 -10 0 -11.300 Q1 -10 2 -11.500', '#4a2637', 0.9) + stroke('M-17 -25 Q0 -21.500 17 -25', lineOf('#d49a6a'), 1.100) + '<ellipse cx="-12" cy="-13.500" rx="3.500" ry="2.200" fill="url(#ar-blush)"/><ellipse cx="12" cy="-13.500" rx="3.500" ry="2.200" fill="url(#ar-blush)"/>',
    bowls: () => cel('M-15 -8 H15 C14 -2 9 0 0 0 C-9 0 -14 -2 -15 -8 Z', '#8fb4e2', { k: 0.6 }) + cel('M-13.500 -15 H13.500 C12.500 -9 8 -7.500 0 -7.500 C-8 -7.500 -12.500 -9 -13.500 -15 Z', '#fff3df', { k: 0.6 }) + cel('M-12 -22 H12 C11 -16 7 -14.500 0 -14.500 C-7 -14.500 -11 -16 -12 -22 Z', '#f28ba2', { k: 0.6 }),
    plant: () => stroke('M0 -14 C-3 -22 -8 -26 -12 -28 M0 -14 V-34 M0 -14 C3 -22 8 -25 12 -26', '#6fa67f', 1.500) + [[-12, -29, -40], [0, -35, 0], [12, -27, 40], [-6, -22, -60], [7, -20, 60]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${cel('M0 6 C-6 2 -5 -6 0 -9 C5 -6 6 2 0 6 Z', '#9ccfa6', { k: 0.5, w: 1 })}</g>`).join('') + cel('M-9 -14 H9 L7 0 H-7 Z', '#fff3df', { k: 0.6 }) + heartAt(0, -7, 0.28, '#f28ba2', 0.7),
  };
  const shelf = (x, y, w) => cel(`M${x + 14} ${y + 7} h5 v9 q-5 -1 -5 -9 Z`, '#c98f63', { k: 0.4 }) + cel(`M${x + w - 14} ${y + 7} h-5 v9 q5 -1 5 -9 Z`, '#c98f63', { k: 0.4 }) + `<rect x="${x + 2}" y="${y + 8}" width="${w - 4}" height="5" fill="#6e4a35" opacity=".14"/>` + cel(box(x, y, w, 8, 3), '#e2ae7c', { k: 0.6 });
  const lamp = (x, y, k, c) => put(x, y, k, `<circle cx="0" cy="6" r="58" fill="url(#ar-warm)" opacity=".75"/>${stroke('M0 -140 V-26', '#8a5f48', 1.600)}${cel('M-5 -28 H5 V-20 H-5 Z', '#ffcf5c', { k: 0.4 })}${cel(oval(0, 1.5, 8, 7), '#fff3c4', { w: 0.8, k: 0.3 })}${cel('M-25 0 C-25 -26 25 -26 25 0 Q0 5.500 -25 0 Z', c, { over: '<path d="M-17 -5 C-15 -13 -9 -17 -5 -18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>' })}`);
  const SW1 = ['#f28ba2', '#ffcf5c', '#8fcbb0', '#fff3df'], SW2 = ['#c9b7ec', '#8fb4e2', '#fff3df'], SW3 = ['#e4566c', '#f7aabf'];
  const BACK_TALL = `<svg class="ck-back tall" viewBox="0 0 300 330" aria-hidden="true" focusable="false">
    ${shelf(10, 134, 280)}${put(36, 134, 1, PROP.jar(SW1, '#f28ba2'))}${put(78, 134, 1, PROP.bearjar())}${put(120, 134, 1, PROP.macarons())}${put(166, 134, 1, PROP.dome())}${put(214, 134, 1, PROP.jar(SW2, '#8fb4e2'))}${put(258, 134, 1, PROP.basket())}
    ${shelf(10, 214, 280)}${put(38, 214, 1, PROP.basket())}${put(80, 214, 1, PROP.plant())}${put(122, 214, 0.9, PROP.cupcake('#f7aabf', '#8fcbb0'))}${put(152, 214, 0.9, PROP.cupcake('#fff1dc', '#f28ba2'))}${put(182, 214, 0.9, PROP.cupcake('#c9b7ec', '#ffcf5c'))}${put(224, 214, 1, PROP.teapot())}${put(268, 214, 1, PROP.jar(SW3, '#8fcbb0'))}
    ${lamp(76, 66, 0.9, '#ee7f98')}${lamp(224, 66, 0.9, '#7fc4b0')}</svg>`;
  const BACK_WIDE = `<svg class="ck-back wide" viewBox="0 0 400 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
    ${shelf(2, 74, 122)}${put(26, 74, 0.85, PROP.jar(SW1, '#f28ba2'))}${put(62, 74, 0.85, PROP.bearjar())}${put(98, 74, 0.85, PROP.macarons())}
    ${shelf(2, 134, 122)}${put(28, 134, 0.85, PROP.basket())}${put(66, 134, 0.85, PROP.plant())}${put(100, 134, 0.85, PROP.cupcake('#f7aabf', '#8fcbb0'))}
    ${shelf(276, 74, 122)}${put(302, 74, 0.85, PROP.dome())}${put(340, 74, 0.85, PROP.jar(SW2, '#8fb4e2'))}${put(376, 74, 0.85, PROP.bowls())}
    ${shelf(276, 134, 122)}${put(300, 134, 0.85, PROP.cupcake('#c9b7ec', '#ffcf5c'))}${put(338, 134, 0.85, PROP.teapot())}${put(376, 134, 0.85, PROP.jar(SW3, '#8fcbb0'))}
    ${lamp(154, 44, 0.7, '#ee7f98')}${lamp(246, 44, 0.7, '#7fc4b0')}</svg>`;
  /* ================= The cake: a stack of see-through pictures ================= */
  // where each picture sits in the 172 x 184 frame whose corner is (14, 26): x, y, width, height
  const DIR = 'themes/cake/';
  const PICS = {
    'cake': [17.93, 74.40, 166.35, 133.64], 'frosting-1': [31.94, 59.66, 148.90, 130.69], 'drip-1': [37.34, 65.80, 143.50, 97.28],
    'fruit-1': [58.47, 65.55, 87.97, 39.80], 'fruitring-1': [31.69, 137.53, 135.39, 52.82], 'side-1': [40.54, 72.18, 131.46, 93.84],
    'friend-1': [69.78, 31.65, 70.03, 61.42], 'candles-1': [57.98, 45.90, 88.21, 41.03], 'frosting-2': [23.09, 59.66, 158.24, 130.94],
    'drip-2': [37.34, 65.55, 143.74, 97.53], 'fruit-2': [55.28, 56.22, 94.60, 49.38], 'fruitring-2': [25.55, 132.86, 152.34, 57.73],
    'side-2': [38.57, 97.49, 135.14, 65.10], 'friend-2': [67.32, 33.12, 73.71, 59.94], 'candles-2': [57.98, 45.90, 88.21, 40.78],
    'frosting-3': [23.09, 59.66, 158.49, 130.94], 'drip-3': [37.34, 65.55, 143.74, 97.53], 'fruit-3': [53.31, 63.09, 99.76, 40.29],
    'fruitring-3': [30.22, 133.60, 140.30, 56.75], 'side-3': [38.33, 106.33, 137.11, 54.54], 'friend-3': [69.78, 45.41, 70.27, 47.66],
    'candles-3': [57.74, 45.90, 88.46, 41.03], 'tall-2': [119.66, 37.79, 25.80, 48.15], 'sweets-2': [45.94, 58.67, 112.29, 34.39],
    'tall-3': [107.62, 36.32, 42.02, 56.99], 'sweets-3': [43.24, 61.87, 115.49, 32.67],
  };
  const pic = (id, cls, i) => { const [x, y, w, h] = PICS[id]; return `<image class="${cls || ''}" style="--i:${i || 0}" href="${DIR}${id}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; };
  // the flames are drawn, so they can flicker: one over each wick
  Art.defs(`<radialGradient id="ck-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset=".4" stop-color="#ffb95a" stop-opacity=".28"/><stop offset="1" stop-color="#ffb95a" stop-opacity="0"/></radialGradient>
    <radialGradient id="ck-fire" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#fffdf0"/><stop offset=".35" stop-color="#ffe894"/><stop offset=".7" stop-color="#ffb43c"/><stop offset="1" stop-color="#f27a1e" stop-opacity=".85"/></radialGradient>`);
  const WICKS = [[82.4, 47.4], [117.6, 47.4], [66.2, 51.6], [133.8, 51.6]];
  const FLAMES = WICKS.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="ck-flame" style="--i:${i}"><circle cy="-3" r="11" fill="url(#ck-glow)"/><path d="M0 1 C-2.500 .6 -2.600 -2.600 -1.500 -4.800 C-.8 -6.200 -.1 -7.600 .2 -9.200 C1.200 -7.200 2.700 -5 2.500 -2.200 C2.400 .2 1.300 1 0 1 Z" fill="url(#ck-fire)"/><path d="M-1.300 .2 Q0 1.500 1.400 .1 Q.9 -1.200 0 -1.200 Q-.9 -1.200 -1.300 .2 Z" fill="#7fa6e8" opacity=".55"/></g></g>`).join('');

  /* ================= The six decorations, three versions each ================= */
  // a, b, c are the pictures of one version, put in at different depths (see ORDER)
  const STEPS = [
    null,
    { title: 'a frosting', cls: 'ck-frost', opts: ['Vanilla cream', 'Strawberry', 'Chocolate'].map((name, i) => ({ name, a: () => pic(`frosting-${i + 1}`) })) },
    { title: 'a drip', cls: 'ck-drip', opts: ['Pink glaze', 'Chocolate', 'Blueberry'].map((name, i) => ({ name, a: () => pic(`drip-${i + 1}`) })) },
    { title: 'the fruit', opts: ['Strawberries', 'Berry mix', 'Kiwi & orange'].map((name, i) => ({ name, a: () => pic(`fruit-${i + 1}`, 'ck-drop'), b: () => pic(`fruitring-${i + 1}`, 'ck-pop') })) },
    { title: 'the toppings', opts: [
      { name: 'Rainbow sprinkles', a: () => pic('side-1', 'ck-pop') },
      { name: 'Hearts & stars', a: () => pic('side-2', 'ck-pop'), b: () => pic('tall-2', 'ck-drop', 1), c: () => pic('sweets-2', 'ck-drop', 2) },
      { name: 'Macarons & wafers', a: () => pic('side-3', 'ck-pop'), b: () => pic('tall-3', 'ck-drop', 1), c: () => pic('sweets-3', 'ck-drop', 2) }] },
    { title: 'a cute friend', opts: ['Bunny', 'Bear', 'Chick'].map((name, i) => ({ name, a: () => pic(`friend-${i + 1}`, 'ck-drop') })) },
    { title: 'the candles', opts: ['Pastel', 'Gold', 'Candy stripe'].map((name, i) => ({ name, a: () => pic(`candles-${i + 1}`, 'ck-drop') + FLAMES })) },
  ];
  // stacking order, back to front: [step, part]
  const ORDER = [[1, 'a'], [2, 'a'], [4, 'a'], [3, 'b'], [6, 'a'], [4, 'b'], [5, 'a'], [4, 'c'], [3, 'a']];
  const partSVG = (k, c, p) => { const f = STEPS[k].opts[c][p]; return f ? f() : ''; };

  // a striped bakery awning across the top
  const AWNING = (() => {
    let s = '';
    for (let k = 0; k < 10; k++) { const x = k * 30, c = k % 2 ? '#fffaf2' : '#ee7f98'; s += `<path d="M${x} -2 H${x + 30} V20 A15 12 0 0 1 ${x} 20 Z" fill="${c}" stroke="${lineOf(k % 2 ? '#f0cdb8' : c)}" stroke-width="1.200"/><path d="M${x + 1} 20 A14 11 0 0 0 ${x + 29} 20 V17 A15 12 0 0 1 ${x + 1} 17 Z" fill="#8a3a55" opacity=".18"/><path d="M${x + 5} 2 V17" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".4"/>`; }
    return `<svg class="ck-awning" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><rect y="0" width="300" height="5" fill="#8a3a55" opacity=".25"/>${s}</svg>`;
  })();

  // the cake on its stand; choices[step] = the version that was picked (undefined = not yet)
  function cakeSVG(choices, viewBox, cls) {
    const layers = ORDER.map(([k, p]) => {
      const c = choices[k], St = STEPS[k];
      return `<g class="ck-l ${p === 'a' ? St.cls || '' : ''}${c === undefined ? '' : ' on'}" data-l="${k}" data-p="${p}">${c === undefined ? '' : partSVG(k, c, p)}</g>`;
    }).join('');
    return Art.fresh(`<svg class="${cls || 'ck-art'}" viewBox="${viewBox || '14 26 172 184'}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
        <g class="ck-cake">${pic('cake')}${layers}</g></svg>`);
  }
  function sceneHTML(choices) {
    return Art.fresh(`<div class="ck" role="img" aria-label="A cake on a stand in a cosy bakery, ready to decorate">
      ${BACK_TALL}${BACK_WIDE}${AWNING}
      <div class="ck-counter"></div><img class="ck-bowl" src="${DIR}bowl.webp" alt=""><img class="ck-berries" src="${DIR}berries.webp" alt="">
      ${cakeSVG(choices)}
      <div class="ck-fx"></div>
      <div class="ck-msg" aria-live="polite"></div>
    </div>`);
  }

  /* ================= Chef Sprinkle, the coach ================= */
  const COACH_SVG = Art.coach({
    skin: '#ffe6d6', style: 'curls', lashes: true, iris: '#a8643c', hair: { fill: '#c98b5e', line: '#8a5234', shine: '#f3c79c' },
    body: `${Art.cel('M30 96 C30 82 42 76 60 76 C78 76 90 82 90 96 Z', '#fffaf2')}
      ${[84, 91].map(y => [53, 67].map(x => `<circle cx="${x}" cy="${y + 4}" r="1.700" fill="#f28ba6" stroke="#b34f6d" stroke-width=".7"/>`).join('')).join('')}
      ${Art.cel('M45 75 C52 80 68 80 75 75 C77 79 74 83 69 83.500 L60 90 L51 83.500 C46 83 43 79 45 75 Z', '#f58fa8', { in: '<g fill="#fff"><circle cx="50" cy="79" r="1"/><circle cx="56" cy="82" r="1"/><circle cx="64" cy="82" r="1"/><circle cx="70" cy="79" r="1"/><circle cx="60" cy="86" r="1"/></g>' })}`,
    over: `${Art.mirror(Art.bow(29, 55, '#f58fa8', 0.62, -14))}
      ${Art.cel('M36 21 C22 19 21 2 36 1 C38 -11 54 -14 60 -7 C66 -14 82 -11 84 1 C99 2 98 19 84 21 Z', '#fffaf2', { shade: '#d9b8d6', dy: -4 })}
      <path d="M46 -2 C45 6 46 12 48 17 M60 -5 C59 4 60 11 60 16 M74 -2 C75 6 74 12 72 17" fill="none" stroke="#d6bcc9" stroke-width="1.200" stroke-linecap="round"/>
      ${Art.cel('M35 17 Q60 9 85 17 L84 27 Q60 18.500 36 27 Z', '#f9b9c8')}
      <g transform="translate(74 18) rotate(10)">${Art.cel('M0 -5 C6 -6.500 8 0 0 7.500 C-8 0 -6 -6.500 0 -5 Z', '#ee4f66', { k: 0.6 })}<g fill="#ffe9a8"><circle cx="-2" cy="-1.500" r=".6"/><circle cx="2" cy="-1.500" r=".6"/><circle cx="0" cy="2" r=".6"/></g><path d="M-4.500 -5 L-1.500 -3.600 L0 -6.600 L1.500 -3.600 L4.500 -5 L2 -2.200 L-2 -2.200 Z" fill="#74bf7a" stroke="#4a8a54" stroke-width=".6" stroke-linejoin="round"/></g>`,
  });

  /* ================= Styles (injected once) ================= */
  const CLOTH = Art.tile(28, 28, '<rect width="28" height="28" fill="#fff7ee"/><path d="M0 0H14V28H0Z" fill="#f28ba2" opacity=".42"/><path d="M0 0H28V14H0Z" fill="#f28ba2" opacity=".42"/>');
  const LACE = Art.tile(14, 9, '<path d="M0 0H14V2A7 7 0 0 1 0 2Z" fill="#fffaf2" stroke="#d9a08e" stroke-width=".9"/><circle cx="7" cy="4" r="1.400" fill="#f0c3bd"/>');
  const PAPER = Art.tile(92, 92, '<g opacity=".5">' + [[22, 24, -14], [68, 70, 12]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -8 C10 -11 13 0 0 13 C-13 0 -10 -11 0 -8 Z" fill="#f4a9ae"/><g fill="#fff1dc"><circle cx="-4" cy="-2" r="1"/><circle cx="4" cy="-2" r="1"/><circle cx="0" cy="2" r="1"/><circle cx="0" cy="8" r=".9"/></g><path d="M-8 -9 L-3 -7 L0 -13 L3 -7 L8 -9 L4 -4 L-4 -4 Z" fill="#b5d3a8"/></g>`).join('') + '<g fill="#fffaf2" stroke="#f0c9ae" stroke-width="1"><circle cx="66" cy="20" r="3.400"/><circle cx="72" cy="24" r="3.400"/><circle cx="70" cy="31" r="3.400"/><circle cx="62" cy="31" r="3.400"/><circle cx="60" cy="24" r="3.400"/></g><circle cx="66" cy="26" r="3" fill="#ffd98a"/><g fill="none" stroke="#c9dcb8" stroke-width="1.600" stroke-linecap="round"><path d="M20 62 q6 4 6 12 M23 66 q-6 0 -8 5 M26 72 q5 -3 9 0"/></g></g>');
  const CSS = `
  .ck { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size;
    background: linear-gradient(rgba(255, 244, 214, .55), transparent 45%), repeating-linear-gradient(90deg, #cfe3d4 0 1.5px, #e2efe2 1.5px 3px, #dbebdd 3px 24px); }
  .ck-back { position: absolute; left: 0; top: 0; width: 100%; opacity: .92; filter: blur(1.6px); }   /* a little out of focus, so the cake stands out */
  .ck-back.wide { height: 100%; }
  .ck-back.tall { display: none; }
  .ck-bowl, .ck-berries { position: absolute; bottom: 2%; overflow: visible; }
  .ck-bowl { left: 3%; width: min(17cqw, 34cqh); } .ck-berries { right: 4%; width: min(14cqw, 28cqh); }
  .ck-awning { position: absolute; left: 0; top: 0; width: 100%; height: clamp(12px, 11cqh, 40px); filter: drop-shadow(0 3px 2px rgba(110, 60, 60, .22)); }
  .ck-counter { position: absolute; left: 0; right: 0; bottom: 0; height: 20%; border-top: 4px solid #fffaf2; background: ${CLOTH} 50% 0 / 28px 28px; box-shadow: 0 -2px 0 #d9a08e, inset 0 9px 12px -8px rgba(120, 50, 60, .35); }
  .ck-counter::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 9px; background: ${LACE} 50% 0 / 14px 9px repeat-x; }
  .ck-art { position: absolute; left: 0; bottom: 3%; width: 100%; height: 88%; overflow: visible; }
  .ck-tile-art { background: linear-gradient(#e2efe2 0 82%, #f9cfd3 82%); border-radius: 14px; }
  .ck-tile-art .ar-blink { animation: none; }
  .ck-l:not(.on) { display: none; }
  .ck-cake { transform-box: fill-box; transform-origin: 50% 100%; }
  .ck-cake.wobble { animation: ck-wobble .5s ease-in-out; }
  @keyframes ck-wobble { 20% { transform: rotate(-3deg); } 45% { transform: rotate(2.5deg); } 70% { transform: rotate(-1.5deg); } }
  .ck-pop, .ck-drop { transform-box: fill-box; transform-origin: 50% 50%; }
  .ck-l.new .ck-pop { animation: ck-pop .45s cubic-bezier(.3, 1.6, .5, 1) both; animation-delay: calc(var(--i, 0) * 35ms); }
  .ck-l.new .ck-drop { animation: ck-drop .55s cubic-bezier(.3, 1.4, .5, 1) both; animation-delay: calc(var(--i, 0) * 110ms); }
  .ck-l.new.ck-frost image { animation: ck-down .9s ease-out both; }
  .ck-l.new.ck-drip image { animation: ck-down 1.1s ease-out both; }
  @keyframes ck-pop { from { transform: scale(1.06); opacity: 0; } }
  @keyframes ck-drop { from { transform: translateY(-40px); opacity: 0; } }
  @keyframes ck-down { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 0 0); } }
  .ck-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: ck-flicker .35s ease-in-out infinite alternate; }
  .ck-l.new .ck-flame { animation: ck-light .3s calc(.7s + var(--i) * .45s) both, ck-flicker .35s ease-in-out infinite alternate; }
  @keyframes ck-flicker { to { transform: scale(.88, 1.08) skewX(4deg); } }
  @keyframes ck-light { from { opacity: 0; } }

  .ck-fx { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
  .ck-conf { position: absolute; top: 0; left: 0; pointer-events: none; }
  .ck-msg { position: absolute; left: 50%; top: 13%; z-index: 4; width: max-content; max-width: 90%; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -8px) scale(.7); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .3s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25; font-size: clamp(11px, min(4.6cqw, 10cqh), 21px);
    color: #a83a59; background: #fffdf8; box-shadow: 0 6px 16px rgba(120, 60, 60, .3); }
  .ck-msg.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
  .ck-msg.win { top: 2%; padding: 3px 16px; color: #fff; background: #e4607f; text-shadow: 0 1px 0 rgba(120, 30, 60, .4); font-size: clamp(12px, min(5.5cqw, 10cqh), 26px); white-space: nowrap; }
  .ck-msg.low { top: auto; bottom: 3%; font-size: clamp(10px, min(3.6cqw, 7cqh), 16px); max-width: 94%; }

  /* a tall scene (phone version): a deeper counter, with the cake standing on it */
  @container stage (max-aspect-ratio: 9/10) {
    .ck-counter { height: 27%; }
    .ck-back.wide { display: none; } .ck-back.tall { display: block; top: 3%; }
    .ck-art { bottom: 9%; height: 80%; }
    .ck-awning { height: 40px; }
    .ck-bowl { bottom: 1%; left: -1%; width: 27cqw; } .ck-berries { bottom: 2%; right: 1%; width: 24cqw; }
    .ck-msg.win { top: 1.2%; padding: 6px 18px; }
    .ck-msg.low { bottom: 2%; font-size: 14px; }
  }

  /* the whole page is papered with little strawberries while this theme is playing */
  body[data-theme="cake"]:not([data-screen="home"]) .sky { background: ${PAPER} 0 0 / 124px 124px, linear-gradient(#fdf1de, #fbe2d6); }
  `;
  // fetch every picture early, so a new decoration never appears late
  let loaded = false;
  function preload() { if (loaded) return; loaded = true; Object.keys(PICS).forEach(id => { new Image().src = `${DIR}${id}.webp`; }); }
  function injectCSS() {
    if (document.getElementById('ck-style')) return;
    const s = document.createElement('style');
    s.id = 'ck-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ================= Scene state & effects ================= */
  let host = null, count = 0, timers = [], choices = [], celebrated = false;
  const PICKER = root.TrigPicker;
  const $ = s => host && host.querySelector(s);
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
  const rand = (a, b) => a + Math.random() * (b - a);

  // put the picked version of decoration k on the cake
  function apply(k, i, animate) {
    choices[k] = i;
    if (!host) return;
    host.querySelectorAll(`.ck-l[data-l="${k}"]`).forEach(g => {
      g.innerHTML = partSVG(k, i, g.dataset.p);
      g.classList.add('on');
      if (animate) { g.classList.remove('new'); void g.getBoundingClientRect(); g.classList.add('new'); }
    });
  }
  // the decoration choices: each tile shows the cake as it would look with that version (close up for what goes on top)
  function offer(k) {
    const St = STEPS[k];
    if (!St) return;
    PICKER.open({
      title: `Decorate! Pick ${St.title}`, accent: '#d9577a',
      items: St.opts.map((o, i) => ({ name: o.name, html: cakeSVG(Object.assign([], choices, { [k]: i }), k > 4 ? '42 30 116 92' : '14 34 172 170', 'ck-tile-art') })),
      seconds: 9, onPick: i => {
        apply(k, i, !reduced());
        SFX.tune([[91, 1], [96, 2]], 0.07, 'sine', 0.12);
        if (k === STEPS_N) later(reduced() ? 0 : 1600, celebrate);   // the last decoration finishes the cake
      },
    });
  }
  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    confetti();
    message('Congratulations!', true);
    SFX.tune(PARTY, 0.09, 'square', 0.08, true);
  }

  function wobble() {
    const c = $('.ck-cake');
    if (!c) return;
    c.classList.remove('wobble'); void c.getBoundingClientRect(); c.classList.add('wobble');
  }

  function message(text, win) {
    const m = $('.ck-msg');
    if (!m) return;
    m.textContent = text;
    m.classList.toggle('win', !!win);
    m.classList.toggle('low', !win);
    m.classList.remove('show'); void m.offsetWidth; m.classList.add('show');
  }

  const CONF = ['#ee7f98', '#ffcf5c', '#b9a5dc', '#8fb4e2', '#8fcbb0', '#fbc0cb', '#fffaf2'];
  function confetti() {
    if (reduced()) return;
    const fx = $('.ck-fx');
    if (!fx) return;
    const W = fx.clientWidth, H = fx.clientHeight;
    const piece = () => {
      const p = document.createElement('i'), w = rand(4, 8), h = w * rand(1.2, 2);
      p.className = 'ck-conf';
      p.style.cssText = `width:${w}px;height:${h}px;background:${CONF[Math.floor(Math.random() * CONF.length)]};border-radius:${Math.random() < .5 ? '50%' : '2px'}`;
      fx.appendChild(p);
      return p;
    };
    // two poppers fire up from the counter, then everything rains down
    [[0.08, 1], [0.92, -1]].forEach(([sx, dir]) => {
      for (let i = 0; i < 26; i++) {
        const p = piece(), x0 = W * sx, y0 = H * 0.9, vx = dir * rand(0.12, 0.42) * W, up = rand(0.45, 0.85) * H;
        p.animate([
          { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x0 + vx * 0.7}px, ${y0 - up}px) rotate(${rand(180, 540)}deg)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${x0 + vx}px, ${H + 20}px) rotate(${rand(540, 900)}deg)`, opacity: 0.9 },
        ], { duration: rand(1600, 2600), easing: 'cubic-bezier(.2,.6,.4,1)', delay: rand(0, 200) }).onfinish = () => p.remove();
      }
    });
    for (let i = 0; i < 40; i++) {
      const p = piece(), x = rand(0, W), drift = rand(-40, 40);
      p.animate([
        { transform: `translate(${x}px, -20px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x + drift}px, ${H + 20}px) rotate(${rand(360, 1080)}deg)`, opacity: 0.9 },
      ], { duration: rand(1800, 3200), delay: rand(300, 1400), easing: 'linear', fill: 'backwards' }).onfinish = () => p.remove();
    }
  }

  /* ================= Sounds ================= */
  const PARTY = [[72, 1], [76, 1], [79, 1], [84, 2], [79, 1], [84, 1], [88, 4]];
  const ding = () => { SFX.tune([[88, 1], [95, 3]], 0.06, 'sine', 0.16); SFX.beep({ freq: 2637, dur: 0.45, type: 'sine', vol: 0.035, delay: 0.07 }); };
  const sounds = {
    correct(tries, words) { ding(); SFX.say(words, VOICE, 0.45); },
    wrong() {   // a soft "oops"
      SFX.beep({ freq: 540, slideTo: 340, dur: 0.17, type: 'triangle', vol: 0.12 });
      SFX.beep({ freq: 430, slideTo: 250, dur: 0.22, type: 'triangle', vol: 0.1, delay: 0.15 });
    },
    out() { SFX.tune([[72, 1], [69, 1], [65, 3]], 0.12, 'sine', 0.15); },
    finale(solved, total, rankIdx, words) {
      if (solved === total) { const len = SFX.tune(PARTY, 0.09, 'square', 0.08, true); SFX.say(words, VOICE, len * 0.9); }
      else { const len = SFX.tune([[72, 1], [76, 1], [79, 3]], 0.1, 'sine', 0.15); SFX.say(words, VOICE, len); }
    },
  };

  /* ================= The theme ================= */
  (root.TrigThemes = root.TrigThemes || []).push({
    id: 'cake',
    name: 'Cake Decorating',
    tagline: 'Every right answer lets you pick the next decoration. Six finish the cake!',

    preview(el) { injectCSS(); el.innerHTML = sceneHTML([undefined, 1, 0, 0, 0, 0]); },

    mount(el) {
      injectCSS();
      timers.forEach(clearTimeout); timers = [];
      PICKER.close(true);
      host = el; count = 0; choices = []; celebrated = false;
      el.innerHTML = sceneHTML(choices);
      preload();
    },

    onCorrect(n) {
      if (!host) return;
      count = n;
      if (n <= STEPS_N) offer(n);
    },

    onWrong() { if (host && !reduced()) wobble(); },
    onOutOfTries() { if (host && !reduced()) wobble(); },
    onNext() { if (PICKER.isOpen()) PICKER.pick(0); },

    finale(solved, total) {
      if (!host) return;
      if (PICKER.isOpen()) PICKER.pick(0);
      if (solved === total) {
        later(150, () => { confetti(); message('Congratulations!', true); celebrated = true; });
      } else {
        later(150, () => message(solved === 0
          ? 'Still a plain cake. Play again to decorate it!'
          : `Your cake is ${solved}/${STEPS_N} decorated. Play again to finish it!`, false));
      }
    },

    coach: { name: 'Chef Sprinkle', html: () => `<span class="coach-art">${Art.fresh(COACH_SVG)}</span>`, voice: VOICE },
    cheers: [null,
      ['Sweet!', 'Perfectly baked!', 'Delicious!', 'Yum, perfect!'],
      ['Nicely done!', 'Tasty!', 'Sweet work!'],
      ['You got it!', 'Still sweet!', 'Saved the cake!'],
    ],
    idle: ['Take your time, baker.', 'Measure twice!', 'Check every choice.', 'You can do this!', 'Mix it carefully.'],
    hmm: ['Hmm, needs a little more mixing. Try again!', 'Oops! Try again!', 'Not quite baked. Try again!'],
    ranks: [
      [90, 'Master Baker', 'gold', "Spectacular! You're a Master Baker!"],
      [75, 'Head Chef', 'gem', 'Wonderful! You reached Head Chef!'],
      [55, 'Pastry Chef', 'iron', 'Good job, Pastry Chef. Keep baking!'],
      [35, 'Baker', 'dirt', 'Nice effort! Keep practicing!'],
      [0, 'Kitchen Helper', 'stone', "Every baker starts somewhere. Let's bake again!"],
    ],
    sounds,
  });
})(window);
