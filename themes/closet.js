/*
 * TRIG ARCADE — theme: Dress-Up Closet
 * ---------------------------------------------------------------
 * Before the round the student picks a boy or a girl, one of six skin
 * tones and one of eight hair colours. The character has a big storybook head on a
 * natural body (tapered arms, hands with fingers, knees, feet with toes) and starts in a
 * plain white top and shorts, barefoot, next to a big wardrobe. Each correct answer opens
 * the wardrobe with six choices from one category, shown on the character in the tiles:
 *   1 top · 2 bottoms · 3 shoes · 4 jacket · 5 bag · 6 accessory → runway
 * The girl and the boy each have their own wardrobe (blouses, skirts and a
 * pinafore dress; hoodies, cargo pants and a varsity jacket; and so on).
 * If nobody picks within a few seconds (or the student presses Next), the
 * first choice is used so the quiz keeps moving.
 *
 * The character is a layered "paper doll" drawn in inline SVG; every item is
 * drawn on the same body so it fits. All art is original, all sound is Web
 * Audio, and the theme injects its own CSS, so this one file is the whole theme.
 */
(function (root) {
  'use strict';
  const SFX = root.Sfx, Art = root.Art;
  const VOICE = { pitch: 1.2, rate: 1.05 };
  const STORE = 'trigPractice.closet';
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SKINS = ['#ffe8d9', '#fcd5bb', '#efbf98', '#d69f75', '#a8714a', '#74482e'];
  // hair colours (the girl starts with chestnut, the boy with dark brown); bow = the girl's hair bow, swapped where pink would vanish
  const HAIRS = [
    { name: 'Chestnut', fill: '#8b5a3c', line: '#5e3a2a', shine: '#c08a5e' },
    { name: 'Dark brown', fill: '#6e4632', line: '#462a1d', shine: '#a37352' },
    { name: 'Black', fill: '#3a2f40', line: '#1e1724', shine: '#6d5e78' },
    { name: 'Golden blonde', fill: '#f3c862', line: '#b8862e', shine: '#fff0b8' },
    { name: 'Ginger', fill: '#e0803e', line: '#a3501f', shine: '#ffbb7f' },
    { name: 'Pastel pink', fill: '#ffaad2', line: '#d6699f', shine: '#ffe0f0', bow: ['#b9a5dc', '#8a74bd'] },
    { name: 'Lavender', fill: '#bba2f2', line: '#7f63c4', shine: '#e6dbff' },
    { name: 'Sky blue', fill: '#8fc3f5', line: '#4f86c4', shine: '#dbeeff' },
  ];
  const hairOf = look => HAIRS[look.hair] || HAIRS[look.g === 'boy' ? 1 : 0];
  const { oval, box, flower, heartAt, mirror, mix, lineOf } = Art;
  const both = mirror;                                         // draw the left side, mirror it to the right
  const VIEW = '0 -8 120 154';
  const line = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 1}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
  const star = (x, y, r, c) => `<polygon points="${Art.starPts(x, y, r, 0.52)}" fill="${c}" stroke="${lineOf(c)}" stroke-width=".8" stroke-linejoin="round"/>`;
  const button = (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="${r || 1.15}" fill="${c}" stroke="${lineOf(c)}" stroke-width=".6"/><circle cx="${x - 0.3}" cy="${y - 0.35}" r=".35" fill="#fff" opacity=".9"/>`;
  const stitch = (d, c) => line(d, c || '#fff', 0.7, 'stroke-dasharray="1.6 1.4" opacity=".85"');
  // lace: a row of little scallops along a curve y(x)
  function lace(x1, x2, y, sag, c, r) {
    let s = ''; const n = Math.round((x2 - x1) / (r * 1.7)), st = (x2 - x1) / n;
    for (let i = 0; i <= n; i++) { const x = x1 + i * st, u = (x - (x1 + x2) / 2) / ((x2 - x1) / 2); s += `<circle cx="${x.toFixed(1)}" cy="${(y + sag * (1 - u * u)).toFixed(1)}" r="${r}"/>`; }
    return `<g fill="${c}" stroke="${lineOf(c)}" stroke-width="1.4">${s}</g><g fill="${c}">${s}</g>`;
  }

  /* ================= Paint for skin and cloth ================= */
  // no white rims: a soft light-to-dark wash over each shape, a thin line, and creases where the cloth bends
  Art.defs('<linearGradient id="cl-sh" x1=".1" y1="0" x2=".95" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#5a2a4a" stop-opacity="0"/><stop offset="1" stop-color="#5a2a4a" stop-opacity=".26"/></linearGradient>'
    + '<linearGradient id="cl-limb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#b03a4e" stop-opacity=".2"/></linearGradient>');
  const seam = c => mix(c, '#4a2538', 0.46);
  const cel = (d, c, o) => { o = o || {}; return Art.cel(d, c, Object.assign({ hi: 0, w: 0.8, op: 0.2, line: seam(c) }, o, { over: `<path d="${d}" fill="url(#cl-sh)"/>${o.over || ''}` })); };
  const bow = (x, y, c, k, rot) => Art.bow(x, y, c, k, rot, true);
  const crease = (d, c, w) => line(d, '#fff', (w || 0.9) * 0.9, 'opacity=".34" transform="translate(.7 .5)"') + line(d, seam(c), w || 0.9, 'opacity=".42"');
  const skinCel = (d, skin, o) => Art.cel(d, skin, Object.assign({ hi: 0, w: 0.8, op: 0.2, line: Art.skinLine(skin), shade: mix(skin, '#d2485e', 0.5) }, o, { over: `<path d="${d}" fill="url(#cl-limb)"/>${(o && o.over) || ''}` }));

  /* ================= The body (the same for both) ================= */
  const ARM_D = 'M49.600 75.600 C46.200 76.200 44.600 79 43.700 82.600 C42.900 86 41.900 88.200 40.600 90.700 C39.100 93.400 37.700 96 36.800 99 L40.600 100.600 C42 98 44 95.700 45.600 93 C47.500 89.800 49.600 87 51.600 84.600 Z';
  const LEG_D = 'M47.200 99 C46.800 104 47.500 109.500 48.500 113.300 C48.800 115 48 117.300 48.100 119.800 C48.300 123.800 50.100 126.600 50.400 130.500 L55.800 130.500 C55.900 126.600 57.700 123.600 57.900 119.800 C58 117.400 57.200 115.200 57.500 113.300 C58.400 109.500 59.900 105 60 100 Z';
  const FOOT_D = 'M50.500 128.500 C50.300 131.400 48.300 133.200 47 135.400 C45.900 137.200 45.900 138.900 47 139.500 C49 140.500 53.600 140.700 55.200 139.900 C56.700 139 56.300 134.600 55.700 128.500 Z';
  // a real hand: palm, four fingers and a thumb. The wrist is at 0,0 and the fingers point down
  function handSVG(skin, hold) {
    const ln = Art.skinLine(skin), sh = mix(skin, '#d2485e', 0.24);
    const finger = (d, w) => line(d, ln, w + 1.1) + line(d, skin, w);
    if (hold) return `<path d="M-1.900 -1.200 C-2.700 .8 -3.100 2.600 -2.800 4.600 C-2.500 6.700 -1 7.300 .6 7 C2.400 6.700 3.100 5.200 2.900 3.400 C2.800 1.600 2.200 .4 1.900 -1.200 Z" fill="${skin}"/>${line('M-1.900 -1 C-2.700 .8 -3.100 2.600 -2.800 4.600 C-2.500 6.700 -1 7.300 .6 7 C2.400 6.700 3.100 5.200 2.900 3.400 C2.800 1.600 2.200 .4 1.900 -1', ln, 0.75)}
      ${line('M-2.300 5.900 C-1.300 4.900 -.9 4.300 -.9 3.200 M-.9 6.900 C.1 5.900 .5 5 .4 3.800', ln, 0.6)}${finger('M1.700 1.300 Q2.500 3.200 .9 4.700', 1.500)}`;
    return `${finger('M-1.700 3.500 Q-2.500 5.300 -2.100 6.900', 1.350)}${finger('M-.7 3.900 Q-1.200 6.200 -.8 8.100', 1.450)}${finger('M.4 3.900 Q.1 6.400 .5 8.600', 1.500)}${finger('M1.500 3.500 Q1.700 5.800 1.600 7.700', 1.450)}
      <path d="M-1.900 -1.200 C-2.200 .8 -2.700 2 -2.500 4.300 Q0 5.300 2.300 4.300 C2.500 2.400 2.100 .8 1.900 -1.200 Z" fill="${skin}"/>${line('M-1.900 -1 C-2.200 .8 -2.700 2 -2.450 4 M1.900 -1 C2 .2 2.300 1 2.350 1.600', ln, 0.7)}
      ${finger('M1.700 1.500 Q3.200 2.600 3.100 4.900', 1.450)}<path d="M.6 .6 L2 .8 L2.300 2 L1.500 3 Z" fill="${skin}"/>${line('M-1.400 3.700 q.4 .5 .9 .2 M-.2 4 q.4 .5 .9 .1', sh, 0.6)}`;
  }
  const HAND_AT = 'translate(38.600 99.800) rotate(20)';
  function footSVG(skin) {
    const ln = Art.skinLine(skin), nail = mix(skin, '#ffd9dc', 0.6);
    const toe = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.08}" fill="${skin}" stroke="${ln}" stroke-width=".55"/><ellipse cx="${x}" cy="${y + r * 0.25}" rx="${r * 0.5}" ry="${r * 0.42}" fill="${nail}"/>`;
    return skinCel(FOOT_D, skin) + toe(47, 138.100, 0.85) + toe(48.300, 138.800, 0.95) + toe(49.900, 139.200, 1.050) + toe(51.700, 139.400, 1.150) + toe(54, 139.100, 1.650)
      + `<path d="M47 137 C49 136 53 136 55.700 137.200 L55.500 138 C53 137.200 49 137.300 46.800 137.900 Z" fill="${skin}"/>` + line('M49.600 133.600 Q50.600 132.600 51.200 131', ln, 0.5, 'opacity=".5"');
  }
  function bodyParts(skin, g, hair, hat, hold) {
    const ln = Art.skinLine(skin);
    const c = Art.child({ skin, hair, style: g === 'girl' ? 'wavy' : 'mop', lashes: g === 'girl', ears: g === 'boy', mouth: g === 'girl' ? 'smile' : 'grin', iris: g === 'girl' ? '#a5673f' : '#8a6238' });
    const arm = `<g transform="${HAND_AT}">${handSVG(skin)}</g>` + skinCel(ARM_D, skin, { w: 0 }) + line('M36.800 99 C37.700 96 39.100 93.400 40.600 90.700 C41.900 88.200 42.900 86 43.700 82.600 C44.600 79 46.200 76.200 49.600 75.600 M40.600 100.600 C42 98 44 95.700 45.600 93 C47.500 89.800 49.600 87 51.600 84.600', ln, 0.8) + line('M43.600 91.800 q1.200 -.2 1.800 -1', ln, 0.55, 'opacity=".6"');
    const leg = footSVG(skin) + skinCel(LEG_D, skin, { w: 0 }) + line('M47.200 99 C46.800 104 47.500 109.500 48.500 113.300 C48.800 115 48 117.300 48.100 119.800 C48.300 123.800 50.100 126.600 50.400 130 M55.800 130 C55.900 126.600 57.700 123.600 57.900 119.800 C58 117.400 57.200 115.200 57.500 113.300 C58.400 109.500 59.900 105 60 100', ln, 0.8)
      + `<ellipse cx="53" cy="113.400" rx="3" ry="2.100" fill="#f0607a" opacity=".16"/>` + line('M50.700 115.400 Q53 116.900 55.200 115.200 M51 111.800 q.8 -.8 1.800 -.8', ln, 0.6, 'opacity=".6"');
    const mirrored = s => `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
    const holdArm = `<g transform="${HAND_AT}">${handSVG(skin, true)}</g>`;
    const armOnly = arm.slice(arm.indexOf('</g>') + 4);
    const parts = [
      [0, c.back],
      [2, both(leg) + arm + mirrored(hold ? armOnly : arm)
        + skinCel('M55.700 65 C55.700 70.500 55.300 72.800 53 74 C50.600 75.200 48.700 76 47.800 78.400 C48.600 83 50.400 86 50.600 90 C50.800 93.500 48.200 97 47.200 102 Q60 106 72.800 102 C71.800 97 69.200 93.500 69.400 90 C69.600 86 71.400 83 72.200 78.400 C71.300 76 69.400 75.200 67 74 C64.700 72.800 64.300 70.500 64.300 65 Z', skin)
        + `<path d="M55.700 68 H64.300 C64.300 72 62.600 74.200 60 74.200 C57.400 74.200 55.700 72 55.700 68 Z" fill="${mix(skin, '#b8404f', 0.5)}" opacity=".34"/>` + line('M52.500 77.300 Q55.500 78.600 58 77.900 M67.500 77.300 Q64.500 78.600 62 77.900', ln, 0.6, 'opacity=".55"')],
      [12, c.head], [13, c.front],
    ];
    if (hold) parts.push([11.5, mirrored(holdArm)]);
    if (g === 'girl' && !hat) parts.push([13.5, bow(85, 21, (hair.bow || ['#f58fa8'])[0], 1.02, 16)]);
    return parts;
  }

  /* ================= Clothing shapes ================= */
  const NECKLINE = 'C49.200 75 52.400 74 55.400 73.200 Q60 78 64.600 73.200 C67.600 74 70.800 75 72.600 77.600';
  const FIT_D = `M47.400 77.600 ${NECKLINE} C72.400 83 71 87 70.900 91 C71.200 95 72.800 98.500 73.800 102.500 Q60 106.500 46.200 102.500 C47.200 98.500 48.800 95 49.100 91 C49 87 47.600 83 47.400 77.600 Z`;
  const TUCK_D = `M47.400 77.600 ${NECKLINE} C72.400 83 71 87 70.900 91 C71 94 71 97 71.400 99.500 Q60 102.500 48.600 99.500 C49 97 49 94 49.100 91 C49 87 47.600 83 47.400 77.600 Z`;
  const LOOSE_D = `M47 77.800 ${NECKLINE.replace('72.600 77.600', '73 77.800')} C73.600 86 73.800 94 74.400 102 Q60 106.500 45.600 102 C46.200 94 46.400 86 47 77.800 Z`;
  const BODY_FOLDS = 'M50.500 94.500 Q53.500 97.500 57.500 97.800 M69.800 92.800 Q66.800 96 63 96.600 M48.900 83.500 Q50.500 86 53 86.800 M71.200 83.500 Q69.500 86 67 86.800';
  const FIT = (c, pattern) => cel(FIT_D, c, { in: pattern, over: crease(BODY_FOLDS, c) });
  const TUCK = (c, pattern) => cel(TUCK_D, c, { in: pattern, over: crease('M48.900 83.500 Q50.500 86 53 86.800 M71.200 83.500 Q69.500 86 67 86.800 M52 98 Q52.500 95 54.500 93 M68 98 Q67.500 95 65.500 93 M57 99 Q57 97 58 95.500', c) });
  const LOOSE = (c, pattern) => cel(LOOSE_D, c, { in: pattern, over: crease(BODY_FOLDS + ' M47.500 99 Q50 100.500 53 100', c) });
  const RIBS = (d, c) => line(d, seam(c), 0.55, 'opacity=".45"');
  const HEM = c => cel('M45.500 100.800 Q60 105.200 74.500 100.800 L73.800 104.800 Q60 109.200 46.200 104.800 Z', c, { k: 0.5, over: RIBS('M48 101 v5 M50.500 101.500 v5 M53 102 v5 M55.500 102.500 v5 M58 102.800 v5 M60.500 102.800 v5 M63 102.600 v5 M65.500 102.200 v5 M68 101.700 v5 M70.500 101.200 v5 M72.800 100.500 v5', c) });
  const NECK = (c, w) => line('M55 73.400 Q60 78.600 65 73.400', seam(c), (w || 1.900) + 1.200) + line('M55 73.400 Q60 78.600 65 73.400', c, w || 1.900);
  const CUFF = c => cel('M35.700 96 L42.900 99.200 L41.400 102.200 Q37.700 101.600 34.500 99.200 Z', c, { k: 0.4, over: RIBS('M37.200 96.500 l-1.300 4 M38.900 97.200 l-1.300 4 M40.600 98 l-1.300 4', c) });
  const ELBOW = 'M46.800 90 C44.600 89 42.600 89.200 41 90.200 M46.200 92.600 C43.800 91.800 41.600 92.400 39.800 93.800 M50.200 79.600 C49 82.200 49.200 84 50.200 86 M42.500 96.600 C40.800 95.600 39 95.600 37.400 96.200';
  const SLIM_D = 'M50.400 75 C46 75.400 43.400 78.600 42.200 82.800 C41.200 86.600 39.600 90 37.600 93.400 C36.300 95.700 35.500 97.400 35.100 99.200 L41.700 102 C43.200 99 45.200 96.600 47 93.800 C48.800 90.800 50.600 88.200 52.200 86 Z';
  const WIDE_D = 'M50.600 74.400 C45.200 74.600 42 78.200 40.700 82.600 C39.700 86.200 37.900 89.600 35.900 93 C34.600 95.300 33.900 97.200 33.500 99 L42.400 102.600 C44 99.400 46.200 96.800 48 94 C50 90.800 51.600 88.400 53 86 Z';
  const SLEEVE = (c, cuff, wide, pattern) => both(cel(wide ? WIDE_D : SLIM_D, c, { in: pattern, over: crease(ELBOW, c) }) + (cuff ? CUFF(cuff) : ''));
  const SLEEVE_PUFF = (c, band, pattern) => both(cel('M51 74.400 C45.200 73 40 76.800 39.300 82.400 C39 85.800 40 88.600 41.700 90.200 Q45.600 93 49.600 91.800 C51.200 89.800 52.200 87.600 52.800 85.600 Z', c, { in: pattern, over: crease('M46.500 75.500 Q44 79 44 83 M49.500 75.800 Q48 79 48.300 82.500 M42.800 89.500 Q42.800 86.500 44 84.500 M45.800 91 Q45.600 88 46.500 86', c, 0.8) }) + cel('M41.300 88.800 Q45.600 92 50.200 90.600 L49.500 93 Q45 94 40.700 91.200 Z', band || c, { k: 0.4 }));
  const SLEEVE_TEE = (c, band, pattern) => both(cel('M50.600 74.800 C46.400 75.200 43.400 78 42.100 81.800 C41.400 84 40.700 86.200 39.900 88.200 Q44.200 92 49.400 92 C50.200 89.800 51.200 88 52.400 86 Z', c, { in: pattern, over: crease('M49.800 79.500 C48.600 82 48.600 84 49.600 86.500 M44.500 90 Q45.500 87.500 47.500 86', c) + (band ? line('M40.300 86.900 Q44.400 90.500 49.900 90.600', band, 1.500) : '') }));
  const PANEL_D = b => `M46.200 78 C48.200 74.600 52.200 73.400 55.600 72.600 C55.500 82 54.800 92 54.200 ${b} Q49.600 ${b + 0.8} ${b > 108 ? 42.800 : 44.800} ${b - 1.6} C45.400 94 45.700 86 46.200 78 Z`;
  const PANEL = (c, b, pattern) => both(cel(PANEL_D(b), c, { in: pattern, over: crease(`M48.500 84 Q49.500 87 52 88 M46.500 95 Q49.500 97.500 53 97 ${b > 108 ? 'M47.500 101 L45.800 113 M51 101 L50 114' : ''}`, c) }));
  const EDGE = (c, b, w) => line(`M55.500 73 C55.300 83 54.700 93 54.100 ${b}`, seam(c), w + 0.9) + line(`M55.500 73 C55.300 83 54.700 93 54.100 ${b}`, c, w);
  const COLLAR = (c, k) => both(cel('M55.800 72.400 L50.600 73.600 L47 78.200 L51.600 85.500 L55.500 79.500 Z', c, { k: k || 0.5 }));
  const WAIST = (c, extra) => cel('M49.300 95 Q60 98 70.700 95 L71.500 99.200 Q60 102.400 48.500 99.200 Z', c, { k: 0.4, over: extra });
  const LOOPS = c => line('M52.500 95.800 v4.200 M60 96.800 v4.200 M67.500 95.800 v4.200', seam(c), 1.200) + line('M52.500 95.800 v4.200 M60 96.800 v4.200 M67.500 95.800 v4.200', c, 0.6);
  const legs = (d, folds) => (c, pattern, over) => both(cel(d, c, { in: pattern, over: crease(folds, c) + (over || ''), dx: -1.6 }));
  const KNEES = 'M59.500 103.500 Q56.500 106 53.500 106.500 M59.300 106.500 Q57 109 54.500 109.800 M48.600 114 Q51.500 116 55 115.200 M57.800 118 Q55 119.600 51.500 119';
  const PANTS = legs('M48.600 98 C46.400 101.500 45.700 106.500 45.900 112 C46.100 119 46.700 126 47 132.800 Q53 135.400 58.900 133 C59.300 124 60 116 60.200 107 L60.600 100 Z', KNEES + ' M47.500 128 Q50.500 130.400 54.500 129.600 M58.500 130.600 Q55.500 132 52 131.600');
  const FLARES = legs('M48.600 98 C46.400 101.500 46 106.500 46.100 111.500 C45.900 119 44.500 127 43.600 134.200 Q51.500 137.600 59.400 134.600 C59.300 126 60 116 60.200 107 L60.600 100 Z', KNEES + ' M46.500 122 L45.300 132 M52 121 L51.500 134 M57.200 121 L57 133');
  const SHORTS = b => legs(`M48.600 98 C46.400 101 45.400 105.500 44.800 ${b} Q52 ${b + 3} 60 ${b + 0.6} L60.600 100 Z`, 'M59.500 103.500 Q56.500 106 53.500 106.500 M47 104 Q47.500 107.500 46.800 110.500');
  const SKIRT_D = 'M48.500 98.800 Q60 102 71.500 98.800 C74.500 105 77.500 111 80 117.500 Q60 124.500 40 117.500 C42.500 111 45.500 105 48.500 98.800 Z';
  const PLEATS = 'M51.500 100 L45.800 119 M55 100.800 L52.200 120.800 M58.300 101 L57.200 121.500 M61.700 101 L62.800 121.500 M65 100.800 L67.800 120.800 M68.500 100 L74.200 119';
  // shoes: a toe cap, a vamp and an ankle opening, seen from the front with the toes turned out a little
  const SHOE_D = 'M50 128.500 C49.400 131.600 46.900 133 45.500 135.400 C44.300 137.600 44.700 140 47.200 140.500 C50.400 141.200 54.600 141.200 56.400 140.200 C57.900 139 57.300 134 56.600 128.500 Q53.300 130.400 50 128.500 Z';
  const FLAT_D = 'M48.300 133.200 C46.800 134.200 45.300 135.800 45 137.400 C44.700 139.400 45.500 140.300 47.200 140.600 C50.400 141.200 54.600 141.200 56.400 140.200 C57.500 139.300 57.400 136 56.700 132.800 C56.500 135.400 55 136.700 52.600 136.700 C50.200 136.700 48.500 135.400 48.300 133.200 Z';
  const BOOT_D = y => `M48 ${y} Q53.200 ${y + 1.6} 58.600 ${y} L57 130 C58 133.500 58.200 138.600 56.600 140 C54.600 141.200 50.200 141.200 47.200 140.500 C44.600 140 44.300 137.600 45.500 135.400 C46.900 133 49.200 131.800 49.300 129 Z`;
  const SOLE = (c, h) => cel(`M44.500 ${139.2 - (h || 0)} Q50.500 ${140.8 - (h || 0)} 57.700 ${139 - (h || 0)} L57.300 141.200 Q50.500 142.800 45.200 141.300 Z`, c, { k: 0.3, w: 0.7 });
  const SOCK = (c, y, over) => cel(`M${y < 118 ? 48.300 : 49} ${y} Q53.200 ${y + 1.3} ${y < 118 ? 57.900 : 57.300} ${y} C57.600 123 56.200 127 56.400 134 H49.900 C50 127 48.300 123 ${y < 118 ? 48.300 : 49} ${y} Z`, c, { k: 0.6, over: (over || '') + RIBS(`M50.600 ${y} v3 M52.400 ${y + 0.4} v3 M54.200 ${y + 0.4} v3 M56 ${y} v3`, c) });
  const LACES = (y, c) => line(`M50.500 ${y} L55.600 ${y + 1.4} M55.900 ${y} L50.200 ${y + 1.4} M49.800 ${y + 2.4} L55.700 ${y + 3.8} M56.100 ${y + 2.4} L49.400 ${y + 3.8}`, c, 0.8);
  // cloth: knitted stitches with two cables, brushed knit, corduroy, denim weave, checks, sprigs, stripes
  const KNIT = c => { let s = '', b = ''; for (let x = 42; x < 80; x += 2.6) for (let y = 73; y < 108; y += 2.2) s += `M${x.toFixed(1)} ${y.toFixed(1)} l1.300 1.300 l1.300 -1.300 `; [52, 68].forEach(x => { for (let y = 76; y < 104; y += 4.4) b += `M${x - 2} ${y} q4 .8 4 4.400 M${x + 2} ${y} q-4 .8 -4 4.400 `; }); return line(s, c, 0.5, 'opacity=".6"') + line(b, c, 1.100, 'opacity=".8"'); };
  const FUZZ = c => { let s = '', r = 11; const n = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) s += `M${(33 + n() * 54).toFixed(1)} ${(72 + n() * 34).toFixed(1)} q${(n() * 2 - 1).toFixed(1)} .9 ${(n() * 2.4 - 1.2).toFixed(1)} 1.300 `; return line(s, c, 0.6, 'opacity=".5"'); };
  const WEAVE = (c, y0, y1) => { let s = ''; for (let x = 0; x < 120; x += 1.5) s += `M${x} ${y0} l${(y1 - y0) * 0.5} ${y1 - y0} `; return line(s, c, 0.35, 'opacity=".4"'); };
  const CORD = (c, y0, y1) => { let s = ''; for (let x = 40; x < 80; x += 1.7) s += `M${x.toFixed(1)} ${y0} V${y1} `; return line(s, c, 0.5, 'opacity=".45"'); };
  const FADE = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".2"/>`;
  const CHECKS = (c1, c2, x0, x1, y0, y1, gap) => { let v = '', h = ''; for (let x = x0; x <= x1; x += gap) v += `M${x} ${y0} V${y1} `; for (let y = y0; y <= y1; y += gap) h += `M${x0} ${y} H${x1} `; return `<path d="${v}" stroke="${c1}" stroke-width="${gap * 0.4}" opacity=".42" fill="none"/><path d="${h}" stroke="${c1}" stroke-width="${gap * 0.4}" opacity=".42" fill="none"/><path d="${v}${h}" transform="translate(${gap * 0.45} ${gap * 0.45})" stroke="${c2}" stroke-width=".55" opacity=".85" fill="none"/>`; };
  const STRIPES = (c, y0, y1, gap, w) => { let s = ''; for (let y = y0; y < y1; y += gap) s += `M36 ${y} Q60 ${y + 4} 84 ${y} `; return line(s, c, w || 1.300); };
  const SPRIGS = (c, y0, y1, leaf, k) => { let s = ''; let row = 0; for (let y = y0; y < y1; y += 5.4, row++) for (let x = 38 + (row % 2) * 3.3; x < 84; x += 6.6) s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(x * 37 + y * 11) % 90 | 0}) scale(${k || 1})"><path d="M0 .8 q1.500 .4 1.900 1.700" stroke="${leaf}" stroke-width=".6" fill="none"/><circle cx="-.8" r=".85"/><circle cx=".8" r=".85"/><circle cy="-.8" r=".85"/><circle cy=".8" r=".85"/><circle r=".5" fill="#fff3c0"/></g>`; return `<g fill="${c}">${s}</g>`; };
  const BASE_TOP = SLEEVE_TEE('#fbf6ef') + FIT('#fbf6ef') + NECK('#f0e4da', 1.400);
  const BASE_SHORTS = SHORTS(109)('#e9dfe2') + WAIST('#f3ebeb');

  /* ================= The wardrobes: six choices in each of six categories ================= */
  // an item's parts are [layer, drawing]; long: trousers that fall over the shoes; 'sleeve': puffy, so left out under a jacket; hat: no hair bow under it; hold: the right hand closes round a handle; box: its own close-up in the tile
  const BOX = { top: '30 66 60 44', bottom: '30 90 60 52', shoes: '40 112 40 32', outer: '29 68 62 46', bag: '26 72 76 58', acc: '16 -10 88 86' };
  const NECK_BOX = '24 34 72 56';
  const strap = (d, c, w) => line(d, seam(c), (w || 2.2) + 1.1) + line(d, c, w || 2.2) + line(d, '#fff', 0.4, 'opacity=".35" transform="translate(-.4 -.3)"');
  const buckle = (x, y, r) => `<rect x="${x - 1.7}" y="${y - 1.4}" width="3.400" height="2.800" rx=".7" fill="#f3d592" stroke="#94682f" stroke-width=".6" transform="rotate(${r || 0} ${x} ${y})"/>`;
  const pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf4ee" stroke="#b79a94" stroke-width=".45"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
  const pocket = (x, y, w, h, c, flap) => cel(box(x, y, w, h, 1), c, { k: 0.4, w: 0.7 }) + stitch(`M${x + 0.9} ${y + 1} V${y + h - 1} H${x + w - 0.9} V${y + 1}`, mix(c, '#fff', 0.5)) + (flap ? cel(`M${x - 0.3} ${y - 0.6} H${x + w + 0.3} V${y + 1.8} L${x + w / 2} ${y + 3.2} L${x - 0.3} ${y + 1.8} Z`, c, { k: 0.3, w: 0.7 }) : '');
  const leaf = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k || 1})"><path d="M0 0 C1.600 -2.200 4.400 -2.200 6 0 C4.400 1.800 1.600 1.800 0 0 Z" fill="#93b98a" stroke="#5a8560" stroke-width=".5"/><path d="M.6 0 H5" stroke="#5a8560" stroke-width=".4"/></g>`;
  // a small rose or daisy with real petals
  const bloom = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0 0 C-3.200 -1.600 -3 -5.600 0 -5.800 C3 -5.600 3.200 -1.600 0 0 Z" fill="${c}" stroke="${seam(c)}" stroke-width=".5" transform="rotate(${a})"/>`).join('')}${[30, 150, 270].map(a => `<path d="M0 0 C-2 -1 -1.900 -3.600 0 -3.800 C1.900 -3.600 2 -1 0 0 Z" fill="${mix(c, '#fff', 0.25)}" stroke="${seam(c)}" stroke-width=".35" transform="rotate(${a})"/>`).join('')}<circle r="1.200" fill="#f4cf74" stroke="#b98a3a" stroke-width=".4"/></g>`;
  const handle = (x, y, w, h, c) => strap(`M${x - w} ${y} C${x - w} ${y - h} ${x + w} ${y - h} ${x + w} ${y}`, c, 1.500);

  const WARDROBE = {
    girl: [
      { key: 'top', title: 'a top', items: [
        { id: 'blouse', name: 'Frilly blouse', parts: [[3.4, SLEEVE_PUFF('#fbf5ec', '#f3e4da'), 'sleeve'], [3.5, `${TUCK('#fbf5ec', line('M53 79 V100 M55 79 V100 M65 79 V100 M67 79 V100', '#dcc9c0', 0.5))}
          ${cel('M54.800 72.600 C50.500 73.600 47.600 76.600 47.200 81 C49.200 79.800 50.400 81.800 52 83.400 C53.200 81.800 54.600 82.200 56 84.600 C57 82.600 58.600 82.400 60 84.200 C61.400 82.400 63 82.600 64 84.600 C65.400 82.200 66.800 81.800 68 83.400 C69.600 81.800 70.800 79.800 72.800 81 C72.400 76.600 69.500 73.600 65.200 72.600 Q60 78 54.800 72.600 Z', '#fffaf3', { k: 0.5, over: crease('M51.500 76.500 L50 81 M55 77.500 L54 82.500 M60 79 V83.500 M65 77.500 L66 82.500 M68.500 76.500 L70 81', '#fbf5ec', 0.7) })}
          ${button(60, 88, '#f3e9df', 0.9)}${button(60, 92, '#f3e9df', 0.9)}${bow(60, 79.500, '#e9899c', 0.5)}`]] },
        { id: 'sweater', name: 'Pink knit sweater', parts: [[6, `${SLEEVE('#efb3bf', '#e59dac', true, KNIT('#c97d8e'))}${LOOSE('#efb3bf', KNIT('#c97d8e'))}${HEM('#e59dac')}${NECK('#e59dac', 2.800)}`]] },
        { id: 'sailor', name: 'Sailor top', parts: [[3.5, `${SLEEVE_TEE('#fbf7f0', '#51689f')}${TUCK('#fbf7f0')}
          ${cel('M47.200 77.200 C49.600 74.600 52.600 73.600 55.400 72.800 L60 85 L64.600 72.800 C67.400 73.600 70.400 74.600 72.800 77.200 L73 84 L61.200 91 L58.800 91 L47 84 Z', '#5b73ad', { k: 0.6, over: line('M48.600 82.800 L59.600 89.200 L60.400 89.200 L71.400 82.800 M48.600 84.600 L59.300 90.800', '#f7f1e8', 0.7) })}
          ${bow(60, 89.500, '#cf5b69', 0.66)}`]] },
        { id: 'floral', name: 'Floral puff top', parts: [[3.4, SLEEVE_PUFF('#dfe6f2', '#cfd8ea', SPRIGS('#d98a9a', 75, 94, '#7fa07c', 0.8)), 'sleeve'], [3.5, `${TUCK('#dfe6f2', SPRIGS('#d98a9a', 76, 104, '#7fa07c', 0.8))}
          ${cel('M55.200 72.900 Q51 74 50.200 76.600 L52.400 82.400 Q60 85.600 67.600 82.400 L69.800 76.600 Q69 74 64.800 72.900 Q60 78 55.200 72.900 Z', '#f6efe6', { k: 0.4 })}${lace(51.500, 68.500, 82.600, 2.400, '#fffaf3', 0.9)}${line('M58.800 80 L57.200 87 M61.200 80 L62.800 87', '#d98a9a', 0.8)}${button(60, 88.500, '#fffaf3', 0.8)}`]] },
        { id: 'striped', name: 'Striped tee', parts: [[6, `${SLEEVE('#f8f2e8', null, false, STRIPES('#55698f', 71, 108, 3.300, 1.050))}${FIT('#f8f2e8', STRIPES('#55698f', 71, 108, 3.300, 1.050))}${NECK('#f8f2e8', 1.600)}${heartAt(66.500, 84, 0.16, '#cf5b69', 0.5)}`]] },
        { id: 'bunnyhood', name: 'Bunny hoodie', parts: [[1.5, both(cel('M50 72 C44 70 38.500 74 37.500 82 C37 86 40.500 87.500 42.500 84.500 C44.500 81 47 78 51 77 Z', '#cdbfe0')), 'sleeve'], [6, `${SLEEVE('#cdbfe0', '#bcacd4', true)}${LOOSE('#cdbfe0')}${HEM('#bcacd4')}
          ${cel('M44.800 77.500 C45.500 71.500 52 69.500 56 70 Q54 74 60 79.500 Q66 74 64 70 C68 69.500 74.500 71.500 75.200 77.500 C70.500 81.500 64.500 82.500 60 82.500 C55.500 82.500 49.500 81.500 44.800 77.500 Z', '#c3b4d8', { k: 0.6, over: crease('M48 75 Q52 79 58 80.500 M72 75 Q68 79 62 80.500', '#c3b4d8') })}${line('M57 81.500 L56.300 89 M63 81.500 L63.700 89', '#f7f0ea', 1)}${pearl(56.200, 89.600, 0.9)}${pearl(63.800, 89.600, 0.9)}
          ${cel('M51.500 92.500 H68.500 L71.500 101 Q60 104 48.500 101 Z', '#c8b9dd', { k: 0.5 })}`]] },
      ] },
      { key: 'bottom', title: 'a skirt, pants or dress', items: [
        { id: 'ruffle', name: 'Ruffle skirt', parts: [[4, `${cel('M43.500 110 Q60 116 76.500 110 C78.500 113.500 80.500 117 81.500 120 C79 122.400 77 120.800 74.500 122.600 C72 124.400 70 122.400 67 124.200 C64.500 125.600 62.500 123.600 60 124.800 C57.500 123.600 55.500 125.600 53 124.200 C50 122.400 48 124.400 45.500 122.600 C43 120.800 41 122.400 38.500 120 C39.500 117 41.500 113.500 43.500 110 Z', '#e79aa9', { over: crease('M46.500 113.500 L43.500 121.500 M51 115 L49.500 123 M56 116 L55.500 124 M64 116 L64.500 124 M69 115 L70.500 123 M73.500 113.500 L76.500 121.500', '#e79aa9') })}
          ${cel('M46 103.500 Q60 108.500 74 103.500 C76.500 107.500 78 110.500 79 113 C76.500 115 74.500 113.600 72 115.200 C69.500 116.800 67.500 115 65 116.400 C63 117.400 61.500 116 60 117 C58.500 116 57 117.400 55 116.400 C52.500 115 50.500 116.800 48 115.200 C45.500 113.600 43.500 115 41 113 C42 110.500 43.500 107.500 46 103.500 Z', '#edabb8', { over: crease('M48.500 106.500 L46 114 M53 107.800 L51.500 115.500 M58 108.500 L57.500 116 M62.500 108.500 L63 116 M67 107.800 L68.500 115.500 M71.500 106.500 L74 114', '#edabb8') })}
          ${cel('M48.500 98.500 Q60 101.700 71.500 98.500 C73.500 101.500 75 104 76 106 C73.500 108 71.500 106.600 69 108.200 C66.500 109.600 63.500 108 60 109.400 C56.500 108 53.500 109.600 51 108.200 C48.500 106.600 46.500 108 44 106 C45 104 46.500 101.500 48.500 98.500 Z', '#f3bcc6', { over: crease('M51 101 L49.500 107 M56 102 L55 108 M60 102.300 V108.500 M64 102 L65 108 M69 101 L70.500 107', '#f3bcc6') })}${WAIST('#dd8797')}`]] },
        { id: 'plaid', name: 'Plaid skirt', parts: [[4, `${cel(SKIRT_D, '#a99bc9', { in: CHECKS('#6c5c9c', '#f4ead0', 38, 84, 96, 126, 6), over: crease(PLEATS, '#8d7db5', 1.100) })}${WAIST('#8c7cb4', CHECKS('#5c4d8a', '#f4ead0', 46, 76, 94, 104, 6))}${button(51.500, 97.700, '#e8c67a', 0.9)}${button(54.800, 98.500, '#e8c67a', 0.9)}`]] },
        { id: 'pinafore', name: 'Pinafore dress', parts: [[7, `${cel('M48.500 98 Q60 101 71.500 98 C75 104.500 79 111.500 81.500 119 Q60 126.500 38.500 119 C41 111.500 45 104.500 48.500 98 Z', '#c9707f', { in: CORD('#8f3f50', 96, 127), over: crease('M51.500 100.500 L46.500 121 M56 101.500 L54 123 M64 101.500 L66 123 M68.500 100.500 L73.500 121', '#c9707f', 1.100) })}
          ${both(strap('M53 85 C52.200 80.500 51.200 77 50.600 74.600', '#c9707f', 3.200))}${cel('M51.500 83 Q60 85.500 68.500 83 L70.600 97 Q60 100 49.400 97 Z', '#c9707f', { in: CORD('#8f3f50', 82, 100) })}${WAIST('#b95f6f')}${both(button(53, 85, '#e8c67a', 1.250))}${pocket(56, 88, 8, 6.500, '#c06677')}`]] },
        { id: 'widejeans', name: 'Wide-leg jeans', long: true, parts: [[4, `${FLARES('#8faac9', WEAVE('#4f6d92', 96, 140) + FADE(52, 110, 4, 9) + FADE(51, 128, 4, 7), stitch('M58.800 104 L57.800 136', '#e6d3a3') + line('M48.500 101.500 Q50 106 56 105', '#4f6d92', 0.8) + stitch('M44.300 132.400 Q51.500 135.600 59 132.800', '#e6d3a3'))}${WAIST('#7f9bbd', WEAVE('#4f6d92', 94, 104) + LOOPS('#7f9bbd'))}${button(60, 98.500, '#d9b56e', 1.100)}${line('M60 100.500 V106 Q59.500 108 57.500 108.500', '#4f6d92', 0.7)}`]] },
        { id: 'denimshorts', name: 'Denim shorts', parts: [[4, `${SHORTS(110)('#7f9dc0', WEAVE('#46648a', 96, 114) + FADE(51, 106, 4, 4), line('M44.800 109.600 Q52 112.800 60 110.300', '#f2ece2', 1.700, 'stroke-dasharray=".7 .5"') + stitch('M45.500 107.600 Q52 110.600 59.800 108.200', '#e6d3a3') + line('M48.500 101.500 Q50 105 56 104.300', '#46648a', 0.8))}${WAIST('#7190b5', LOOPS('#7190b5'))}${button(60, 98.500, '#d9b56e', 1.100)}`]] },
        { id: 'blackdress', name: 'Black ruffle dress', parts: [[7, `${cel('M48.500 98 Q60 101 71.500 98 C76 104.500 80 111 82.500 118 C79.500 121 77 119 74 121 C71 123 68.500 120.800 65.500 122.400 C63 123.600 61.500 122 60 123 C58.500 122 57 123.600 54.500 122.400 C51.500 120.800 49 123 46 121 C43 119 40.500 121 37.500 118 C40 111 44 104.500 48.500 98 Z', '#4a4453', { over: crease('M51.500 100.500 L46 119 M56 101.500 L53.500 121 M60 102 V121 M64 101.500 L66.500 121 M68.500 100.500 L74 119', '#5d5668', 1.100) })}
          ${line('M43 109.500 C47 112 49 110.500 52 112.500 C55 114 57.500 112.500 60 113.500 C62.500 112.500 65 114 68 112.500 C71 110.500 73 112 77 109.500', '#7a7188', 1)}${both(strap('M53.500 84 C52.500 80 51.500 77 51 74.600', '#4a4453', 1.800))}${cel('M50.500 82.500 C53.500 81 56.500 81.500 60 84 C63.500 81.500 66.500 81 69.500 82.500 L70.600 98.500 Q60 101.500 49.400 98.500 Z', '#4a4453', { over: crease('M55 85 L54.500 98 M65 85 L65.500 98', '#5d5668') })}${lace(51, 69, 83, 0.6, '#efe6e6', 0.8)}${WAIST('#3b3644')}${bow(60, 98.500, '#d9899a', 0.42)}`]] },
      ] },
      { key: 'shoes', title: 'shoes', items: [
        { id: 'maryjanes', name: 'Mary Janes', parts: [[5, both(`${SOCK('#fbf5ec', 121)}${lace(49.300, 57, 121.300, 0.6, '#fffaf3', 0.8)}${cel(FLAT_D, '#a8404f', { k: 0.5, over: '<path d="M46.500 138 C47 136.600 48.500 136 49.500 136.800 C49 138.200 47.500 139 46.500 138 Z" fill="#fff" opacity=".5"/>' })}${strap('M47.600 133.800 Q52.800 131.200 57 133.200', '#a8404f', 1.300)}${buckle(55.800, 132.800, 8)}${SOLE('#5e3038')}`)]] },
        { id: 'boots', name: 'Lace-up boots', parts: [[5, both(`${SOCK('#f6ede0', 114)}${cel(BOOT_D(118), '#a5734f', { over: crease('M49 126 Q52 127.800 56.800 126.800 M49 129 Q52 131 57 129.800', '#a5734f') })}${cel('M47.700 117.200 Q53.200 119 58.900 117.200 L58.500 120.200 Q53.200 121.800 48.100 120.200 Z', '#f1e3cc', { k: 0.3 })}${LACES(122.500, '#f3e3c4')}${LACES(127.500, '#f3e3c4')}${SOLE('#5a3b2a', 0.8)}`)]] },
        { id: 'pinksneakers', name: 'Pink sneakers', parts: [[5, both(`${SOCK('#fbf5ec', 123)}${cel(SHOE_D, '#e9a6b4', { k: 0.6, over: line('M46.800 134.300 Q51.500 134.600 57.200 134', seam('#e9a6b4'), 0.6) })}${cel('M44.800 137 Q50 134.200 57.500 136.600 L57.300 140 Q50.500 141.600 45.200 140 Z', '#f8f1e8', { k: 0.4 })}${LACES(129.600, '#fffaf3')}${SOLE('#f3eae0')}`)]] },
        { id: 'ballet', name: 'Ballet flats', parts: [[5, both(`${line('M49.200 121 Q53.500 124 57 121.500 M56.800 124.500 Q53 127.800 50.200 125.500 M50.400 129 Q53.500 131.500 56 129', '#d98fa0', 1.300)}${line('M49 122.500 Q53 124.500 57 128 M57.200 122 Q53 126 50.300 129.500', '#e7a9b6', 1.300)}${cel(FLAT_D, '#eab3bf', { k: 0.5, over: '<path d="M46.200 138.200 C47 136.800 48.500 136.400 49.300 137 C48.800 138.400 47.300 139.200 46.200 138.200 Z" fill="#fff" opacity=".55"/>' })}${bow(52.300, 137.200, '#d98fa0', 0.24)}${line('M45.300 140 Q51 141.800 57 140.200', '#b57583', 0.9)}`)]] },
        { id: 'sandals', name: 'Strappy sandals', parts: [[5, both(`${cel('M45.300 139.800 Q50.500 141.200 57 139.700 L57.200 141.600 Q50.500 143 45.300 141.600 Z', '#caa06f', { k: 0.3 })}${strap('M46.500 136.600 Q51.500 134.200 56.600 136.400', '#f0e2cf', 1.600)}${strap('M49 133.300 Q53 131.600 56.200 133', '#f0e2cf', 1.300)}${strap('M50.300 129.600 Q53.200 131.200 56 129.600', '#f0e2cf', 1.300)}${bloom(51.300, 135.300, 0.36, '#f3c3cb')}`)]] },
        { id: 'rainboots', name: 'Rain boots', parts: [[5, both(`${SOCK('#d9e6ee', 113)}${cel(BOOT_D(117), '#e8c25a', { over: '<path d="M50 120.500 C49.800 124 50.200 127 50.300 129" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".6" fill="none"/><path d="M46.500 137.500 Q47.500 135.500 49.500 135" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity=".6" fill="none"/>' + crease('M50 130.500 Q53 132 57 130.800', '#e8c25a') })}${cel('M47.700 116.200 Q53.200 118 58.900 116.200 L58.600 119 Q53.200 120.700 48 119 Z', '#d4a93f', { k: 0.3 })}${SOLE('#c0953a', 0.6)}`)]] },
      ] },
      { key: 'outer', title: 'a jacket', items: [
        { id: 'cardigan', name: 'Pink cardigan', parts: [[8, `${SLEEVE('#ecb9c3', '#dfa0ad', true, KNIT('#c8808f'))}${PANEL('#ecb9c3', 105, KNIT('#c8808f'))}${both(EDGE('#dfa0ad', 105, 2) + [82, 89, 96].map(y => button(54.300, y, '#fbf5ec', 0.95)).join('') + pocket(46.800, 95.500, 5.600, 6, '#e4a9b5'))}`]] },
        { id: 'denimg', name: 'Denim jacket', parts: [[8, `${SLEEVE('#9db7d3', '#86a3c3', false, WEAVE('#54739a', 72, 106))}${PANEL('#9db7d3', 98, WEAVE('#54739a', 72, 104) + FADE(50, 90, 3, 7))}${both(line('M46.300 85.500 H55', '#5f7fa6', 0.7) + stitch('M46.300 86.500 H55', '#ead9ad') + cel('M44.900 95 Q49.500 96.800 54.300 96.300 L54.100 99 Q49.500 99.600 44.700 97.800 Z', '#86a3c3', { k: 0.3 }))}${both(pocket(47.800, 82.500, 5, 4.800, '#91adcb', true))}${COLLAR('#b1c7de')}${both(button(54.500, 90, '#d9b56e', 0.8) + button(54.300, 94, '#d9b56e', 0.8))}`]] },
        { id: 'creamcardi', name: 'Cream cardigan', parts: [[8, `${SLEEVE('#f3e6cd', '#e6d3b0', true, KNIT('#c5a877'))}${PANEL('#f3e6cd', 106, KNIT('#c5a877'))}${both(EDGE('#e6d3b0', 106, 2) + [82, 89, 96].map(y => button(54.300, y, '#a5734f', 0.95)).join(''))}${both(bloom(49.800, 83, 0.42, '#e9a6b4') + leaf(51, 85, 50, 0.45) + bloom(48.800, 99.500, 0.36, '#e9a6b4'))}`]] },
        { id: 'trench', name: 'Trench coat', parts: [[8, `${SLEEVE('#d6b98f', null, true)}${both(strap('M36 96.500 L43 99.600', '#c4a476', 1.500))}${PANEL('#d6b98f', 117)}${both(strap('M46 95.500 Q50 97 54.400 96.600', '#c4a476', 2.200) + button(52, 87.500, '#6b4a34', 0.9) + button(52, 92, '#6b4a34', 0.9) + button(51.500, 101.500, '#6b4a34', 0.9) + line('M46.300 106 L50.500 107', seam('#d6b98f'), 0.8))}${COLLAR('#cbab7d')}${buckle(54.500, 96.600)}`]] },
        { id: 'teddyjkt', name: 'Teddy jacket', parts: [[8, `${SLEEVE('#efe0cb', null, true, FUZZ('#c9ab86'))}${PANEL('#efe0cb', 101, FUZZ('#c9ab86'))}${both(line('M55.500 73 C55.300 83 54.700 93 54.200 101', '#a98662', 1.100))}${both(cel('M56 72 C51 71.600 46.800 74.500 46.400 79 C47.500 82.500 51 85 54.200 85.500 C55.600 81.500 55.800 76 56 72 Z', '#f6ebda', { in: FUZZ('#d3b896'), k: 0.5 }))}${button(55, 90, '#a5734f', 1.100)}`]] },
        { id: 'bomber', name: 'Lilac bomber', parts: [[8, `${SLEEVE('#b9acd2', '#8f80b0', true)}${PANEL('#b9acd2', 101)}${both(cel('M44.700 97.500 Q49.500 99.600 54.500 99 L54.200 103.200 Q49.500 104 45 102 Z', '#8f80b0', { k: 0.3, over: RIBS('M46.500 97.500 v5 M48.300 98 v5 M50.100 98.500 v5 M51.900 98.500 v5', '#8f80b0') }) + strap('M55.700 72.600 C52.500 73.400 50 74.200 48.200 75.600', '#8f80b0', 2.400) + line('M55.500 74 C55.300 83 54.800 93 54.300 102', '#f0e6d0', 0.9, 'stroke-dasharray="1 .6"') + line('M47.500 90 L51 94', seam('#b9acd2'), 0.9))}${bloom(68.500, 84, 0.5, '#f0c5cd')}${leaf(66, 87, 160, 0.5)}`]] },
      ] },
      { key: 'bag', title: 'a bag', items: [
        { id: 'heartbag', name: 'Heart handbag', hold: true, parts: [[11, `${handle(84.200, 112, 5, 10, '#b84f62')}<g transform="translate(84.200 117)">${cel('M0 9.800 C-9 4 -12.500 -.5 -11.500 -5 C-10.500 -9.500 -3.500 -10.500 0 -5.500 C3.500 -10.500 10.500 -9.500 11.500 -5 C12.500 -.5 9 4 0 9.800 Z', '#cf6477', { over: '<path d="M-8.500 -3.500 Q-8 -7 -4.500 -7.200" stroke="#fff" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".5"/>' })}${stitch('M-9.800 -3.500 C-9.500 1.500 -4.500 5.500 0 8.200 C4.500 5.500 9.500 1.500 9.800 -3.500', '#f2c3ca')}${buckle(0, -3.500)}</g>`]] },
        { id: 'shoulderbag', name: 'Bow shoulder bag', parts: [[11, `${strap('M50 75 C55 86 65 97 76.500 105', '#c99a68', 1.700)}${cel(box(69.500, 103, 19, 14.500, 4), '#eadbc4')}${cel('M69.500 106.500 Q69.500 103 73.500 103 H84.500 Q88.500 103 88.500 106.500 V108 Q79 114.500 69.500 108 Z', '#d9b88c', { k: 0.5, over: stitch('M70.600 108 Q79 113.400 87.400 108', '#f6ead6') })}${bow(79, 111, '#cf6d7f', 0.48)}`]] },
        { id: 'minibackpack', name: 'Mini backpack', parts: [[1, cel('M41 82 C41 73 79 73 79 82 V99 Q79 105 73 105 H47 Q41 105 41 99 Z', '#b7a8d0')],
          [11, both(strap('M51.800 74.600 C50.200 82 49.600 90 50.600 98', '#b7a8d0', 2.900) + stitch('M50.900 76.500 C49.400 83 48.900 90 49.800 97', '#e9e1f4') + buckle(50, 89, 4))]] },
        { id: 'whitebag', name: 'Pearl handbag', hold: true, parts: [[11, `${[...Array(11)].map((_, i) => { const a = Math.PI * i / 10; return pearl((84.200 - 6.200 * Math.cos(a)).toFixed(2), (112.500 - 9 * Math.sin(a)).toFixed(2), 0.95); }).join('')}${cel('M75.500 112 H93 Q94.200 112 94.500 113.500 L95.800 123 Q96 125.500 93.500 125.500 H75 Q72.500 125.500 72.700 123 L74 113.500 Q74.300 112 75.500 112 Z', '#f6f0e8')}${cel('M74.600 112 H93.900 L94.300 114.500 L85 119.500 H83.500 L74.200 114.500 Z', '#efe6db', { k: 0.4 })}${stitch('M75.500 115.600 L83.700 120 L84.800 120 L93 115.600', '#cbb9a8')}<circle cx="84.200" cy="118.800" r="1.600" fill="#ecc981" stroke="#94682f" stroke-width=".6"/>`]] },
        { id: 'basket', name: 'Flower basket', hold: true, parts: [[10.5, `${bloom(78.500, 112, 0.75, '#f0b7c1')}${bloom(90, 112, 0.75, '#f6e3b8')}${bloom(84.300, 110.500, 0.8, '#d6c6ea')}${leaf(74.500, 112, 200, 0.8)}${leaf(93, 111.500, -30, 0.8)}`], [11, `${handle(84.200, 115, 8.500, 14.500, '#c39a63')}${cel('M73.500 113.500 H95 L92.500 124.500 Q84 127.500 76 124.500 Z', '#d6b27c', { in: line('M74 116 H95 M74 118.500 H95 M75 121 H94 M75 123.500 H94', '#9c7440', 0.7) + line('M77 113 L78.500 126 M80.500 113 L81.300 127 M84.200 113 V127 M88 113 L87.200 127 M91.500 113 L90 126', '#9c7440', 0.9, 'stroke-dasharray="2.500 2.500"') })}${strap('M73.300 114 H95.200', '#c39a63', 1.500)}`]] },
        { id: 'strawberry', name: 'Strawberry purse', parts: [[11, `${strap('M70 75 C64 86 53 97 43.500 104.500', '#7f9f76', 1.300)}<g transform="translate(41.500 111)">${cel('M0 10.500 C-6 8.500 -10 1.500 -9.300 -3 C-8.500 -7.300 -3 -7.300 0 -5.500 C3 -7.300 8.500 -7.300 9.300 -3 C10 1.500 6 8.500 0 10.500 Z', '#cc4b55')}${[[-5.5, -1.5], [0, -1], [5.5, -1.5], [-3, 2.5], [3, 2.5], [0, 6]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx=".6" ry=".95" fill="#f6dfa0"/>`).join('')}${cel('M0 -4 C-3 -1.800 -7 -2.500 -8.800 -5 C-6 -7.500 -2.500 -7.800 0 -6.500 C2.500 -7.800 6 -7.500 8.800 -5 C7 -2.500 3 -1.800 0 -4 Z', '#86a878', { k: 0.4 })}</g>`]] },
      ] },
      { key: 'acc', title: 'an accessory', items: [
        { id: 'beret', name: 'Beret', hat: true, parts: [[15, `${cel('M29 25 C27 7 47 -5 70 -2.500 C89 0 97.500 12 91 22.500 C74 17 47 18 29 25 Z', '#b04a5c', { in: line('M60 -4 C52 4 47 12 46 22 M62 -4 C62 6 63 12 64 20 M66 -4 C76 2 82 10 83 20', '#7f2f40', 0.6, 'opacity=".5"'), over: crease('M34 20 Q38 9 50 4 M88 17 Q86 8 76 3', '#b04a5c') })}${strap('M60.500 -2.500 Q61 -6 63 -7.500', '#8f3848', 1.700)}${cel('M28.500 26 C46 18.500 76 18 91.500 23 C91.500 26 91 27 90 28 C74 23 48 23 30 31 C28.500 30 28 28 28.500 26 Z', '#8f3848', { k: 0.4 })}`]] },
        { id: 'sunhat', name: 'Sun hat', hat: true, parts: [[15, `${cel('M13 28 C20 14 100 14 107 28 C108 35 98 38 89 35.500 C78 32.500 70 32 60 32 C50 32 42 32.500 31 35.500 C22 38 12 35 13 28 Z', '#ead1a0', { in: line('M17 29 C34 18 86 18 103 29 M20 33 C36 22 84 22 100 33 M28 35 C42 27 78 27 92 35', '#b8935a', 0.6) + line('M30 18 L22 37 M42 16 L37 36 M54 15 L52 34 M66 15 L68 34 M78 16 L83 36 M90 18 L98 37', '#b8935a', 0.6, 'stroke-dasharray="1.600 1.600"') })}
          ${cel('M35 26 C33 4 46 -5 60 -5 C74 -5 87 4 85 26 Q60 19.500 35 26 Z', '#f1dcb0', { in: line('M35 18 Q60 11 85 18 M36 13 Q60 6 84 13 M37 8 Q60 1 83 8 M41 3 Q60 -3 79 3', '#b8935a', 0.6) + line('M44 0 L41 24 M52 -4 L51 22 M60 -5 V22 M68 -4 L69 22 M76 0 L79 24', '#b8935a', 0.6, 'stroke-dasharray="1.600 1.600"') })}${cel('M34.800 17.500 Q60 11 85.200 17.500 L85.300 26 Q60 19.500 34.700 26 Z', '#c9707f', { k: 0.5, over: crease('M42 18.500 L41 23 M80 19 L79 23', '#c9707f') })}
          ${leaf(69, 23, 170, 1.200)}${leaf(88, 20, -20, 1.100)}${bloom(77, 20.500, 1.250, '#fbf3e8')}${bloom(86.500, 23.500, 0.85, '#f0b7c1')}`]] },
        { id: 'heartglasses', name: 'Heart glasses', parts: [[14, `${both(`<g transform="translate(46.600 53)"><path d="M0 9.500 C-9 3.500 -12 -1 -11 -5.500 C-10 -10 -3.500 -10.500 0 -5.500 C3.500 -10.500 10 -10 11 -5.500 C12 -1 9 3.500 0 9.500 Z" fill="#d9607e" fill-opacity=".36" stroke="#b8405c" stroke-width="1.800" stroke-linejoin="round"/><path d="M-7.500 -4 L-3 -7.300 M-6.500 -.5 L1.500 -6" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".75"/></g>`)}
          ${line('M56.800 49 Q60 46.800 63.200 49', '#b8405c', 1.700)}${both(line('M35.700 48.500 L30.600 46.500', '#b8405c', 1.700))}`]] },
        { id: 'bigbow', name: 'Velvet bow', hat: true, parts: [[15, `<g transform="translate(60 11)">${[1, -1].map(s => `<g transform="scale(${s} 1)">${cel('M1 2 C5 8 10 14 12.500 21 L17.500 17 L20.500 21.500 C19 13 10 5 3 0 Z', '#7e4a66', { k: 0.6, over: crease('M5 5 Q11 11 15 17.500', '#7e4a66') })}${cel('M0 0 C4 -11 18 -17 25 -11 C29 -5 28 5 23 7.500 C15 9.500 5 6 0 0 Z', '#93587a', { k: 0.8, over: crease('M3 -.5 Q11 -6 18 -6.500 M3.500 1 Q12 1 19 2.500', '#93587a', 1.200) })}</g>`).join('')}${cel(box(-4, -4.500, 8, 9.500, 3), '#7e4a66', { k: 0.5, over: crease('M-2 -3 Q-1 0 -2 3.500 M1.500 -3 Q1 0 2 3.500', '#7e4a66') })}</g>`]] },
        { id: 'flowercrown', name: 'Flower crown', hat: true, parts: [[15, `${line('M30 31 C40 20 80 20 90 31', '#7f9f76', 2)}${[[33, 29, 200], [41, 22.500, 210], [50, 19.500, 160], [60, 24, 90], [69, 19.500, 20], [78, 22.500, -30], [86, 29, -10]].map(l => leaf(l[0], l[1], l[2], 1.100)).join('')}${[[33.500, 29.500, 0.9, '#f6e3b8'], [41.500, 25, 1.150, '#f0b7c1'], [50.500, 21.800, 1, '#fbf3e8'], [60, 20.500, 1.350, '#e795a5'], [69.500, 21.800, 1, '#d6c6ea'], [78.500, 25, 1.150, '#fbf3e8'], [86.500, 29.500, 0.9, '#f0b7c1']].map(b => bloom(...b)).join('')}`]] },
        { id: 'necklace', name: 'Pearl necklace', box: NECK_BOX, parts: [[10, `${[...Array(13)].map((_, i) => { const u = i / 6 - 1; return pearl((60 + u * 8.600).toFixed(2), (82.300 - 8.600 * u * u - Math.abs(u) * 0.6).toFixed(2), i === 6 ? 0.1 : 0.95); }).join('')}${heartAt(60, 84, 0.23, '#cf6477', 0.6)}`], [14, both(`${pearl(31.500, 63.500, 1.500)}${heartAt(31.500, 68, 0.24, '#cf6477', 0.6)}`)]] },
      ] },
    ],
    boy: [
      { key: 'top', title: 'a top', items: [
        { id: 'hoodie', name: 'Cream hoodie', parts: [[6, `${SLEEVE('#eee0c5', '#dcc9a4', true)}${LOOSE('#eee0c5')}${HEM('#dcc9a4')}${cel('M44.800 77.500 C45.500 71.500 52 69.500 56 70 Q54 74 60 79.500 Q66 74 64 70 C68 69.500 74.500 71.500 75.200 77.500 C70.500 81.500 64.500 82.500 60 82.500 C55.500 82.500 49.500 81.500 44.800 77.500 Z', '#e4d3b3', { k: 0.6, over: crease('M48 75 Q52 79 58 80.500 M72 75 Q68 79 62 80.500', '#e4d3b3') })}${line('M57 81.500 L56.300 89.500 M63 81.500 L63.700 89.500', '#fbf6ec', 1.100)}${line('M56.300 88.300 L56.200 90 M63.700 88.300 L63.800 90', '#94682f', 1.200)}
          ${cel('M51.500 92 H68.500 L71.500 101 Q60 104 48.500 101 Z', '#e8d8b9', { k: 0.5, over: stitch('M52.300 93.200 H67.700', '#a98b5c') })}`]] },
        { id: 'plaidshirt', name: 'Plaid shirt', parts: [[6, `${SLEEVE('#b9574f', '#a44a44', false, CHECKS('#5e2a35', '#f0d9a8', 34, 54, 72, 104, 5.500))}${FIT('#b9574f', CHECKS('#5e2a35', '#f0d9a8', 44, 78, 72, 108, 5.500))}${line('M61.200 78 V105', seam('#b9574f'), 0.8)}${[82.500, 88, 93.500, 99].map(y => button(59.800, y, '#f4eadb', 0.85)).join('')}${pocket(64.500, 84, 5.500, 5.500, '#ad5049')}
          ${both(cel('M55.300 72.200 L50.500 74.500 L53 80.800 L59.800 77.500 Z', '#b9574f', { in: CHECKS('#5e2a35', '#f0d9a8', 44, 78, 70, 84, 4), k: 0.4 }))}`]] },
        { id: 'startee', name: 'Star T-shirt', parts: [[6, `${SLEEVE_TEE('#f6f0e6', '#5d7ba6')}${FIT('#f6f0e6')}${NECK('#5d7ba6', 1.600)}<polygon points="${Art.starPts(60, 88.500, 7, 0.45)}" fill="#e3b04f" stroke="#a8782d" stroke-width=".7" stroke-linejoin="round"/>${stitch(`M${Art.starPts(60, 88.500, 5.200, 0.45).replace(/ /g, ' L')} Z`, '#fbefd0')}`]] },
        { id: 'jersey', name: 'Number jersey', parts: [[3.4, SLEEVE_TEE('#f6f0e6')], [6, `${cel(LOOSE_D.replace('M47 77.800 C49.200 75', 'M49 77 C50 75').replace('73 77.800 C73.600 86', '71 77 C71.500 86').replace(/47 77\.800 Z/, '49 77 Z'), '#4f7f86', { in: line('M46 100 Q60 104 74 100', '#f1e7d4', 1.500), over: crease(BODY_FOLDS, '#4f7f86') })}${NECK('#f1e7d4', 1.700)}${line('M48.600 78.500 C48.900 82 48.500 85 47.500 88 M71.400 78.500 C71.100 82 71.500 85 72.500 88', '#f1e7d4', 1.300)}<text x="60" y="95.500" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="12" fill="#f1e7d4" stroke="#2d5359" stroke-width=".7" paint-order="stroke">07</text>`]] },
        { id: 'polo', name: 'Striped polo', parts: [[6, `${SLEEVE_TEE('#f3eadb', '#6f8f6d', STRIPES('#6f8f6d', 72, 94, 4.600, 1.800))}${FIT('#f3eadb', STRIPES('#6f8f6d', 72, 106, 4.600, 1.800))}${cel('M57.800 76 H62.200 V86.500 H57.800 Z', '#f3eadb', { k: 0.3 })}${button(60, 80, '#a98b5c', 0.75)}${button(60, 84, '#a98b5c', 0.75)}${both(cel('M55.300 72.200 L50.500 74.500 L53.400 80.300 L59.800 77.300 Z', '#6f8f6d', { k: 0.4 }))}`]] },
        { id: 'knitvest', name: 'Knit vest & shirt', parts: [[6, `${SLEEVE('#f7f2ea', '#ebe3d8', false)}${FIT('#f7f2ea')}${cel('M49.600 76.200 C51 75 53 74 55 73.200 L60 86.500 L65 73.200 C67 74 69 75 70.400 76.200 C71 84 72.500 94 73.800 101.500 Q60 106 46.200 101.500 C47.500 94 49 84 49.600 76.200 Z', '#7a8fb0', { in: KNIT('#4c6288') })}${both(line('M55 73.600 L60 86.500', seam('#7a8fb0'), 2.400) + line('M55 73.600 L60 86.500', '#f0e4c9', 1.300))}${HEM('#677d9f')}${both(cel('M55.300 71.900 L51.800 74.200 L55 80.500 L59.800 77 Z', '#fbf7f0', { k: 0.4 }))}${cel('M58.600 77.200 H61.400 L62 84 L60 87 L58 84 Z', '#9c4a4e', { k: 0.3 })}`]] },
      ] },
      { key: 'bottom', title: 'pants', items: [
        { id: 'cargo', name: 'Cargo pants', long: true, parts: [[4, `${PANTS('#b7a47c', CORD('#8f7c55', 0, 0), stitch('M58.900 104 L58 131', '#dccfae'))}${WAIST('#a8946b', LOOPS('#a8946b'))}${both(pocket(45.800, 110.500, 7, 8.500, '#ad9970', true) + cel('M46.700 129.500 Q53 132 59.200 129.800 L58.900 133.200 Q53 135.600 47 133 Z', '#a8946b', { k: 0.3 }))}${button(60, 98.500, '#6b553a', 1)}`]] },
        { id: 'jeans', name: 'Jeans', long: true, parts: [[4, `${PANTS('#6f8fb8', WEAVE('#3b5780', 96, 137) + FADE(52.500, 109, 3.600, 8) + FADE(52.500, 123, 3.200, 5), stitch('M58.900 104 L58 131', '#e6cf98') + line('M48.500 101.500 Q50 106 56 105', '#3b5780', 0.8))}${WAIST('#6283ac', LOOPS('#6283ac'))}${both(cel('M46.600 128.500 Q53 131 59.300 128.800 L58.900 133.600 Q53 136 46.900 133.400 Z', '#a9c0da', { k: 0.3, over: stitch('M47 131.800 Q53 134.200 59 132', '#fff') }))}${button(60, 98.500, '#d9b56e', 1.100)}${line('M60 100.500 V106 Q59.500 108 57.500 108.500', '#3b5780', 0.7)}`]] },
        { id: 'joggers', name: 'Joggers', long: true, parts: [[4, `${PANTS('#7d7c86', '', line('M47.300 103 C46.600 112 47.300 122 48.200 130', '#e9e4da', 1.300))}${WAIST('#6d6c77', RIBS('M51 95 v6 M53 95.500 v6 M55 96 v6 M57 96 v6 M63 96 v6 M65 96 v6 M67 95.500 v6 M69 95 v6', '#6d6c77'))}${both(cel('M47 129 Q53 131.400 59.100 129.200 L57.800 134 Q53 135.600 48.600 133.800 Z', '#6d6c77', { k: 0.3, over: RIBS('M49.500 129.500 v6 M51.500 130 v6 M53.500 130 v6 M55.500 130 v6', '#6d6c77') }))}${line('M58.800 100 Q57.500 104 57.800 107.500 M61.200 100 Q62.500 104 62 106.500', '#fbf6ec', 1)}`]] },
        { id: 'cargoshorts', name: 'Cargo shorts', parts: [[4, `${SHORTS(115)('#8b9a78', '', stitch('M45.200 113.300 Q52 116.300 60 114', '#cdd6bb'))}${WAIST('#7c8b69', LOOPS('#7c8b69'))}${both(pocket(45.800, 105.500, 6.600, 7, '#7f8e6c', true))}${button(60, 98.500, '#55613f', 1)}`]] },
        { id: 'rippedjeans', name: 'Black ripped jeans', long: true, parts: [[4, `${PANTS('#55525f', WEAVE('#2f2c38', 96, 137) + FADE(52.500, 108, 3.200, 6), stitch('M58.900 104 L58 131', '#8d8998') + `<path d="M49.500 112.500 Q52.500 111.300 56 112.600 L55.600 115.600 Q52.500 116.600 49.900 115.300 Z" fill="#f1cdb6"/>` + line('M49.300 113.300 H56.200 M49.500 114.500 H56 M49.500 112.300 L48.900 111.500 M52 111.800 L51.800 110.800 M54.500 112 L54.700 111 M50.500 115.700 L50.200 116.600 M53.500 116 L53.600 117', '#dcd8e2', 0.55))}${WAIST('#484552', LOOPS('#484552'))}${button(60, 98.500, '#c9c4d0', 1.100)}${line('M50 100.500 Q46 106 51 108.500 Q55 109.500 56.500 103', '#c9c4d0', 0.9, 'stroke-dasharray="1.300 .7"')}`]] },
        { id: 'plaidpants', name: 'Plaid trousers', long: true, parts: [[4, `${PANTS('#a3917c', CHECKS('#5f4d3e', '#efe2c4', 44, 78, 96, 138, 5.500), line('M53 101 L53.200 132', seam('#a3917c'), 0.7, 'opacity=".6"'))}${WAIST('#5b4334')}${buckle(60, 98.500)}`]] },
      ] },
      { key: 'shoes', title: 'shoes', items: [
        { id: 'navysneakers', name: 'Navy sneakers', parts: [[5, both(`${SOCK('#f4eee4', 124)}${cel(SHOE_D, '#4b5f8c', { k: 0.6, over: line('M46.800 134.300 Q51.500 134.600 57.200 134', '#8d9ec4', 0.7) })}${cel('M44.800 137.400 Q50 134.800 57.500 137 L57.300 140 Q50.500 141.600 45.200 140 Z', '#f4eee4', { k: 0.4 })}${LACES(129.600, '#fbf6ec')}${SOLE('#efe7db')}`)]] },
        { id: 'hightops', name: 'Red high-tops', parts: [[5, both(`${cel(BOOT_D(122), '#b94a4c', { over: crease('M49.500 129 Q53 131 56.800 129.600', '#b94a4c') })}${cel('M44.600 137.600 Q48.500 133.400 53.500 134.800 Q57 135.600 57.600 137.600 L57.300 140 Q50.500 141.600 45 140 Z', '#f4eee4', { k: 0.4 })}${LACES(124.500, '#fbf6ec')}${LACES(129.300, '#fbf6ec')}${SOLE('#f4eee4')}${line('M45 140.400 Q51 141.900 57.400 140.200', '#b94a4c', 0.6)}`)]] },
        { id: 'brownboots', name: 'Brown boots', parts: [[5, both(`${cel(BOOT_D(119.500), '#8f6442', { over: crease('M49 127.500 Q52 129.500 57 128.300 M46.800 134.300 Q51.500 135.400 57.300 134', '#8f6442') })}${cel('M47.700 118.600 Q53.200 120.400 58.900 118.600 L58.500 121.400 Q53.200 123 48.100 121.400 Z', '#6e4a30', { k: 0.3 })}${LACES(123.500, '#e6c98e')}${LACES(128.600, '#e6c98e')}${SOLE('#4b3324', 1)}`)]] },
        { id: 'slides', name: 'Summer sandals', parts: [[5, both(`${cel('M45 139.600 Q50.500 141.200 57.200 139.600 L57.400 142 Q50.500 143.400 45 142 Z', '#6d5a48', { k: 0.3 })}${cel('M46 136.600 Q48 132.800 52.500 132.400 Q56 132.300 56.700 134 L56.800 137 Q51 135.600 46 138.400 Z', '#a9764b', { k: 0.4, over: stitch('M47 136.300 Q50 133.900 55.800 134', '#ecd3a8') })}${strap('M50.200 129.800 Q53.300 131.600 56.100 129.800', '#a9764b', 1.500)}${buckle(54.900, 130.300, -14)}`)]] },
        { id: 'loafers', name: 'Loafers', parts: [[5, both(`${SOCK('#d8d2c4', 122)}${cel(FLAT_D, '#6e3b34', { k: 0.5, over: '<path d="M46.300 138 C47 136.600 48.500 136 49.500 136.700 C49 138.200 47.500 139 46.300 138 Z" fill="#fff" opacity=".4"/>' })}${cel('M48.200 133.200 Q52.800 131.600 56.900 133 L57 136 Q52.800 134.800 47.800 136.200 Z', '#7f473e', { k: 0.3 })}${line('M50.800 134.600 H54', '#3f1f1b', 0.9)}${SOLE('#3f2a24', 0.3)}`)]] },
        { id: 'runners', name: 'White runners', parts: [[5, both(`${SOCK('#f4eee4', 124)}${cel(SHOE_D, '#f3eee7', { k: 0.6, over: line('M46.300 136.400 Q49.500 135.600 50.500 132.300 M57.300 136 Q56.600 134 56.800 132', '#6fa3a0', 1.300) + line('M46.800 134.500 Q51.500 134.800 57.200 134.300', '#c9bfb4', 0.6) })}${LACES(129.600, '#6fa3a0')}${cel('M44.300 138 Q50.500 140 57.800 137.800 L57.600 141.200 Q50.500 143.200 44.800 141.500 Z', '#fbf8f3', { k: 0.3 })}${line('M45 140.200 Q51 141.900 57.500 140', '#e2a25c', 0.8)}`)]] },
      ] },
      { key: 'outer', title: 'a jacket', items: [
        { id: 'varsity', name: 'Varsity jacket', parts: [[8, `${SLEEVE('#efe4cf', '#4b5f8c', true)}${PANEL('#4b5f8c', 101, FUZZ('#37496f'))}${both(cel('M44.700 97.500 Q49.500 99.600 54.500 99 L54.200 103.400 Q49.500 104.200 45 102.200 Z', '#4b5f8c', { k: 0.3, over: line('M44.800 99.300 Q49.500 101.200 54.400 100.700 M44.900 101 Q49.500 102.800 54.300 102.300', '#efe4cf', 0.7) }) + strap('M55.700 72.600 C52.500 73.400 50 74.200 48.200 75.600', '#4b5f8c', 2.400) + [80, 86, 92].map(y => button(54, y, '#efe4cf', 0.9)).join('') + line('M47.300 91 L50.500 94.500', '#efe4cf', 1))}<text x="68.300" y="88.500" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="8" fill="#e3b04f" stroke="#2f3f63" stroke-width=".5" paint-order="stroke">T</text>`]] },
        { id: 'denimb', name: 'Denim jacket', parts: [[8, `${SLEEVE('#7b9ac0', '#6785ac', false, WEAVE('#3f5d86', 72, 106))}${PANEL('#7b9ac0', 102, WEAVE('#3f5d86', 72, 106) + FADE(50, 92, 3, 7))}${both(line('M46.200 85.500 H55', '#3f5d86', 0.7) + stitch('M46.200 86.500 H55', '#ead9ad') + pocket(47.800, 83, 5.200, 5, '#7090b7', true) + cel('M44.800 98.600 Q49.500 100.400 54.300 99.900 L54.200 102.800 Q49.500 103.400 44.800 101.600 Z', '#6785ac', { k: 0.3 }) + button(54.500, 91, '#d9b56e', 0.8) + button(54.200, 96, '#d9b56e', 0.8))}${both(cel('M56 72 L50.400 73.200 L46.600 78 L51.600 85.500 L55.600 79.500 Z', '#efe4cf', { k: 0.5, in: `<g transform="translate(0 -2)">${FUZZ('#c9ab86')}</g>` }))}`]] },
        { id: 'zipjacket', name: 'Black zip jacket', parts: [[8, `${SLEEVE('#4d4a57', '#3b3844', true)}${PANEL('#4d4a57', 103)}${both(cel('M56 71.600 C52 71.800 48.500 73.500 47.600 76.500 L51.500 81.500 L55.600 78 Z', '#5a5665', { k: 0.4 }) + line('M55.500 74 C55.300 84 54.800 95 54.200 103', '#d9d4de', 1, 'stroke-dasharray="1 .6"') + line('M47.500 91.500 L51 95.500', '#d9d4de', 0.9))}${line('M65 82 L70.500 80.500', '#d9d4de', 0.9)}`]] },
        { id: 'puffer', name: 'Puffer jacket', parts: [[8, `${both(cel(WIDE_D, '#cf8a4a', { over: crease('M41.500 81 Q46 84 52 83.500 M39.800 86.500 Q44.500 89.800 50 89.500 M37 91.800 Q42 95 47 95.200', '#cf8a4a', 1.300) }) + CUFF('#a86a34'))}${PANEL('#cf8a4a', 104)}${both(crease('M46 82.500 Q50.500 85 55 83.500 M45.800 88.500 Q50.500 91 54.900 89.500 M45.300 94.500 Q50 97 54.600 95.500 M44.900 100 Q50 102 54.300 101', '#cf8a4a', 1.400) + cel('M56 70.800 C51 70.600 47.600 72.800 47.200 76.600 Q50.500 80.500 55.400 80 Z', '#c07c3e', { k: 0.4 }) + line('M55.400 74 C55.300 84 54.800 95 54.200 104', '#f0e2c6', 1, 'stroke-dasharray="1 .6"'))}`]] },
        { id: 'duffle', name: 'Duffle coat', parts: [[8, `${SLEEVE('#5f7466', null, true)}${both(strap('M36 96.500 L43 99.600', '#4e6155', 1.500))}${PANEL('#5f7466', 117, FUZZ('#46584c'))}${both(cel('M56 71 C50.500 70.200 45.600 72.800 45 77.500 C48 81.500 52 83 55.400 82.500 Z', '#556a5c', { k: 0.5 }) + pocket(45.600, 104, 6.600, 7, '#566a5d', true))}${[86, 92.500, 99].map(y => line(`M52.500 ${y} H67.500`, '#c9a877', 1) + cel(box(57, y - 1.1, 6, 2.200, 1), '#b98c56', { k: 0.2, w: 0.6 })).join('')}`]] },
        { id: 'raincoat', name: 'Yellow raincoat', parts: [[8, `${SLEEVE('#dfb546', null, true)}${PANEL('#dfb546', 112)}${both(cel('M56 71 C50.500 70.200 45.600 72.800 45 77.500 C48 81.500 52 83 55.400 82.500 Z', '#d3a838', { k: 0.5 }) + EDGE('#cfa335', 112, 1.400) + [86, 93, 100, 107].map(y => button(54.700, y, '#f6eccf', 0.85)).join('') + cel('M45.800 99 L52.500 100 L52.300 102.300 L45.500 101.300 Z', '#cfa335', { k: 0.3 }))}${both('<path d="M44.500 80 Q42.500 84 41.500 87.500 M49 87 Q48.500 92 48 96" stroke="#fff" stroke-width="1.100" stroke-linecap="round" fill="none" opacity=".5"/>')}`]] },
      ] },
      { key: 'bag', title: 'a bag', items: [
        { id: 'backpack', name: 'Backpack', parts: [[1, cel('M39 82 C39 72 81 72 81 82 V100 Q81 106 75 106 H45 Q39 106 39 100 Z', '#567a72')],
          [11, both(strap('M51.800 74.600 C50 82 49.400 91 50.400 99', '#66897f', 3.200) + stitch('M50.700 76.500 C49 83.500 48.500 91 49.400 98', '#bcd0c8') + buckle(49.800, 89.500, 4))]] },
        { id: 'messenger', name: 'Messenger bag', parts: [[11, `${strap('M70 75 C64 86 54 97 43 105', '#8f6442', 2.200)}${cel(box(30, 104, 21, 15.500, 2.500), '#a9764b')}${cel('M29.700 106 Q29.700 103.500 32 103.500 H49 Q51.300 103.500 51.300 106 V113 Q40.500 116 29.700 113 Z', '#b9865a', { k: 0.5, over: stitch('M30.900 105 V112.200 Q40.500 114.800 50.100 112.200 V105', '#ecd3a8') })}${strap('M35.500 109.500 V116.500', '#8f6442', 1.400)}${strap('M45.500 109.500 V116.500', '#8f6442', 1.400)}${buckle(35.500, 114.500)}${buckle(45.500, 114.500)}`]] },
        { id: 'sling', name: 'Sling bag', parts: [[11, `${strap('M50 75 L73 102', '#4d4a57', 2)}<g transform="translate(61.500 88.500) rotate(49.500)">${cel(box(-11.500, -5.500, 23, 11.500, 5), '#5a5665', { over: crease('M-8 3 Q0 5 8 3', '#5a5665') })}${line('M-8 -1.500 H8', '#c9c4d0', 0.9, 'stroke-dasharray="1 .5"')}${line('M8 -1.500 l2 1.800', '#e3b04f', 1)}</g>`]] },
        { id: 'duffel', name: 'Gym bag', hold: true, parts: [[10.8, `${handle(84.500, 114, 6.500, 13, '#e9dfcd')}${cel('M72 113 C72 109.500 75 109 77 109 H94 C97 109 100 109.500 100 113 V122 Q100 126 96 126 H76 Q72 126 72 122 Z', '#4f7f86')}${cel('M72 113 C72 109.500 74.500 109 76.500 109.200 V126 Q72 126 72 122 Z', '#3f6a71', { k: 0.3 })}${line('M78 111.800 H98', '#e9dfcd', 0.9, 'stroke-dasharray="1 .5"')}${strap('M79.500 110 V126', '#e9dfcd', 1.700)}${strap('M93 110 V126', '#e9dfcd', 1.700)}<polygon points="${Art.starPts(86.300, 119, 3.400, 0.45)}" fill="#e3b04f" stroke="#8a6226" stroke-width=".5"/>`]] },
        { id: 'tote', name: 'Canvas tote', hold: true, parts: [[10.8, `${handle(84, 112, 5, 11, '#8f6442')}${cel('M74 111.500 H94.500 L95.500 126 Q84.500 128.500 73 126 Z', '#eee3cd', { in: WEAVE('#c3ad84', 108, 132), over: crease('M77 113 Q78 119 76 125 M92 113 Q91 119 93 125', '#eee3cd') })}${line('M74.300 113.500 H94.500', '#a98b5c', 0.6, 'stroke-dasharray="1.200 .8"')}${line('M77.500 121 C79 115.500 81 115.500 82.500 120 C84 124.500 86 124.500 87.500 120 C88.500 117 90 116 91.500 118', '#4b5f8c', 1.300)}`]] },
        { id: 'camera', name: 'Camera', parts: [[11, `${strap('M54.500 73.500 C53.500 82 55 88 58 91 M65.500 73.500 C66.500 82 65 88 62 91', '#6e4a30', 1.300)}${cel('M52 91.500 Q52 90 53.500 90 H56 L57 88.300 H63 L64 90 H66.500 Q68 90 68 91.500 V100 Q68 101.500 66.500 101.500 H53.500 Q52 101.500 52 100 Z', '#4a4650')}${cel('M52 91.500 Q52 90 53.500 90 H56 L57 88.300 H63 L64 90 H66.500 Q68 90 68 91.500 V92.500 H52 Z', '#cfc8c2', { k: 0.3 })}<circle cx="60" cy="96.600" r="4.300" fill="#cfc8c2" stroke="#3b3642" stroke-width=".7"/><circle cx="60" cy="96.600" r="3.100" fill="#26222e"/><circle cx="60" cy="96.600" r="1.800" fill="#46577c"/><circle cx="59" cy="95.500" r=".8" fill="#fff" opacity=".85"/><circle cx="65.600" cy="94.300" r=".8" fill="#b94a4c"/>`]] },
      ] },
      { key: 'acc', title: 'an accessory', items: [
        { id: 'cap', name: 'Cap', hat: true, parts: [[15, `${cel('M28 32 C25 9 42 -1 60 -1 C78 -1 95 9 92 32 Q60 21 28 32 Z', '#efe6d8', { in: line('M60 -1 V26 M46 1 C41 9 40 18 41 28 M74 1 C79 9 80 18 79 28', '#b7a48f', 0.7) + stitch('M61.300 0 V25 M47.300 1.500 C42.300 9 41.300 18 42.300 27 M75.300 1.500 C80.300 9 81.300 18 80.300 27', '#c9b8a4'), over: crease('M33 26 Q35 14 44 7', '#efe6d8') })}
          ${cel('M30 30 C40 21.500 80 21.500 90 30 C97 37 94 41 87 38.500 C74 33 46 33 33 38.500 C26 41 23 37 30 30 Z', '#4b5f8c', { over: stitch('M30.500 33.500 C42 25.500 78 25.500 89.500 33.500 M29.500 36 C43 28.500 77 28.500 90.500 36', '#93a4cb') })}<circle cx="60" cy="-1.200" r="1.900" fill="#4b5f8c" stroke="#2c3a5c" stroke-width=".6"/><text x="60" y="20" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="14" fill="#4b5f8c" stroke="#fff" stroke-width=".8" paint-order="stroke">T</text>`]] },
        { id: 'headphones', name: 'Headphones', parts: [[15, `${line('M28 48 C24 -9 96 -9 92 48', seam('#d9d2c8'), 5.800)}${line('M28 48 C24 -9 96 -9 92 48', '#e6dfd4', 4.400)}${line('M31.500 34 C36 6 60 2 74 6', '#fff', 1, 'opacity=".7"')}${line('M44 6.500 C54 1.800 66 1.800 76 6.500', '#7a6a5c', 3)}
          ${both(cel('M31 40 C36 40 37.500 45 37.500 51 C37.500 57 36 62 31 62 Z', '#6a5a50', { k: 0.4 }) + cel(oval(27.500, 51, 6.600, 10.500), '#e6dfd4') + cel(oval(26, 51, 4, 7), '#c9bfb2', { k: 0.4 }))}`]] },
        { id: 'shades', name: 'Sunglasses', parts: [[14, `${both(cel('M35.500 45.500 Q46.500 42.500 57.500 45.500 C58.500 54 55 60.500 47 60.500 C38.500 60.500 34.500 54 35.500 45.500 Z', '#3f3a48', { w: 1.300, over: '<path d="M39 54.500 L47.500 46 M42.500 57.500 L52.500 47.500" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".32"/>' }))}${line('M57 47.500 Q60 45.500 63 47.500', '#2f2a38', 1.900)}${both(line('M35.600 47 L30.600 45.600', '#2f2a38', 2))}`]] },
        { id: 'beanie', name: 'Knit beanie', hat: true, parts: [[15, `${cel('M28.500 28 C25 6 42 -5 60 -5 C78 -5 95 6 91.500 28 Q60 18 28.500 28 Z', '#7a8f6f', { in: line([...Array(15)].map((_, i) => { const u = (i - 7) / 7; return `M${60 + u * 10} -5 Q${60 + u * 34} 4 ${60 + u * 32} 30`; }).join(' '), '#4d6145', 1.100, 'opacity=".55"') })}${cel('M27 27 C40 17.500 80 17.500 93 27 C94.500 31 94.500 35 93 38 C80 28.500 40 28.500 27 38 C25.500 35 25.500 31 27 27 Z', '#8ca080', { k: 0.6, over: RIBS([...Array(21)].map((_, i) => { const x = 28 + i * 3.2, u = (x - 60) / 33; return `M${x.toFixed(1)} ${(19.500 + 8 * u * u).toFixed(1)} v12`; }).join(' '), '#8ca080') })}${cel(box(72, 26, 7, 5, 0.8), '#b98c56', { k: 0.2, w: 0.6 })}`]] },
        { id: 'roundglasses', name: 'Round glasses', parts: [[14, `${both(`<circle cx="46.800" cy="52" r="9.800" fill="#dff0f4" fill-opacity=".22" stroke="#5d4334" stroke-width="1.500"/><path d="M41 49.500 L46.500 44.500 M42 54 L51 45.500" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".6"/>`)}${line('M56.500 50.500 Q60 47.800 63.500 50.500', '#5d4334', 1.500)}${both(line('M37.200 49.500 L30.800 47.500', '#5d4334', 1.500))}`]] },
        { id: 'scarf', name: 'Cozy scarf', box: '20 26 80 74', parts: [[10, `${cel('M64 78 C68 84 69.500 92 69 101 L77 100.500 C78 91 75.500 82 71 76 Z', '#a5525a', { in: CHECKS('#6b2c38', '#f0dcb4', 60, 82, 74, 104, 5), over: crease('M68 82 Q71 90 71.500 99', '#a5525a') })}${line('M69.300 101 l-.2 2.600 M71 101 v2.600 M72.700 101 v2.600 M74.400 100.800 l.1 2.600 M76.200 100.700 l.3 2.500', '#f0dcb4', 0.8)}${cel('M45 71 C43 77 46 82.500 53 84 C60 85.500 69 84.500 74 80.500 C77.500 77 77 73 75 70.500 C70 75.500 50 75.500 45 71 Z', '#b45e65', { in: CHECKS('#6b2c38', '#f0dcb4', 40, 80, 66, 88, 5), over: crease('M47 76 Q56 81 70 79 M50 81 Q60 84 72 79.500', '#b45e65', 1.100) })}${cel('M66 75 C70 74 74 76 74 80 C73 84 68 85 65.500 82.500 C64 80 64.500 76.500 66 75 Z', '#a5525a', { k: 0.4 })}`]] },
      ] },
    ],
  };
  const catsFor = g => WARDROBE[g] || WARDROBE.girl;

  // the whole character: body + base clothes + chosen items, sorted back to front
  function kidSVG(look, outfit, viewBox, cls) {
    const cats = catsFor(look.g);
    const chosen = cats.map(c => outfit[c.key] && c.items.find(i => i.id === outfit[c.key])).filter(Boolean);
    const parts = bodyParts(SKINS[look.skin] || SKINS[2], look.g, hairOf(look), chosen.some(i => i.hat), chosen.some(i => i.hold));
    if (!outfit.top) parts.push([3, BASE_TOP]);
    if (!outfit.bottom) parts.push([2.5, BASE_SHORTS]);
    const long = chosen.some(i => i.long);
    chosen.forEach(it => it.parts.forEach(p => { if (!(p[2] === 'sleeve' && outfit.outer)) parts.push(long && p[0] === 5 ? [3, p[1]] : it.long ? [p[0], `<g transform="translate(0 11.800) scale(1 .88)">${p[1]}</g>`] : p); }));   // cropped at the ankle, so the shoes show
    const body = parts.map((p, i) => [p[0], i, p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(p => p[2]).join('');
    return Art.fresh(`<svg class="${cls || 'cl-kid'}" viewBox="${viewBox || VIEW}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"><g class="ar-breathe">${body}</g></svg>`);
  }

  /* ================= The room ================= */
  // two rooms from the same furniture: a blush one with sprigs on the wallpaper, and a sea-blue one with stars
  const ROOMS = {
    girl: { wall: '#fde6dd', wood: '#fff4e4', panel: '#fbd5d3', trim: '#f2a3b1', inside: '#d99a97', curtain: '#f7b3bf', rug: ['#f6a9b8', '#fff4e6', '#fbd0d3'], knob: '#ffcf5c', pouf: '#b9a5dc', flags: ['#f28ba2', '#ffd36b', '#a3d1ba', '#c3b2e6'], hang: ['#f7aabf', '#fff4e0', '#b9a5dc', '#ef7f97', '#9dbfe4'] },
    boy: { wall: '#d9eaea', wood: '#fdf3e0', panel: '#bcd9dd', trim: '#6fa8b4', inside: '#7fa3ad', curtain: '#8fbfc8', rug: ['#7fb4bf', '#fdf3e0', '#b9dadd'], knob: '#ffcf5c', pouf: '#f0a878', flags: ['#6fa8b4', '#ffd36b', '#ee8d72', '#a3d1ba'], hang: ['#5b74b8', '#fdf0d6', '#86abdc', '#cfb78a', '#6d6a86'] },
  };
  const SPRIG = (x, y, r, c, leaf) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 2 Q1 8 -1 13" fill="none" stroke="${leaf}" stroke-width="1.300" stroke-linecap="round"/><path d="M0 8 q5 -3 6 1 q-4 2 -6 -1 Z M0 10 q-5 -2 -6 2 q4 1 6 -2 Z" fill="${leaf}"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-3" rx="2.300" ry="2.900" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="1.700" fill="#ffe2a0"/></g>`;
  const PAPER = {
    girl: Art.tile(64, 64, `${SPRIG(16, 14, -12, '#f5b8bb', '#bcd2ab')}${SPRIG(48, 46, 14, '#f8c6b4', '#bcd2ab')}<circle cx="46" cy="14" r="1.500" fill="#f5c7bd"/><circle cx="14" cy="48" r="1.500" fill="#f5c7bd"/>`),
    boy: Art.tile(64, 64, `<g fill="#fdf3dc" stroke="#a5cad0" stroke-width="1.200" stroke-linejoin="round"><polygon points="${Art.starPts(16, 16, 6.5, 0.55)}"/><polygon points="${Art.starPts(48, 48, 5, 0.55)}"/></g><g fill="none" stroke="#a5cad0" stroke-width="1.600" stroke-linecap="round"><path d="M42 16 q4 -5 8 0 q4 5 8 0 M8 48 q4 -5 8 0 q4 5 8 0"/></g>`),
  };
  const svg = (cls, vb, inner, extra) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false" ${extra || ''}>${inner}</svg>`;
  const flip = (s, w) => `${s}<g transform="matrix(-1 0 0 1 ${w} 0)">${s}</g>`;

  const FLOOR = (() => {
    const cols = ['#eac79b', '#e4bd8e', '#eecfa7', '#e7c294']; let s = '';
    for (let i = -6; i < 16; i++) s += `<path d="M${i * 10 * 0.62 + 19} 0 L${(i + 1) * 10 * 0.62 + 19} 0 L${(i + 1) * 13 - 15} 100 L${i * 13 - 15} 100 Z" fill="${cols[(i + 8) % 4]}"/><path d="M${i * 10 * 0.62 + 19} 0 L${i * 13 - 15} 100" stroke="#c99b6c" stroke-width=".35"/>`;
    return svg('cl-floor', '0 0 100 100', s + '<rect width="100" height="14" fill="#a9744c" opacity=".16"/>', 'preserveAspectRatio="none"');
  })();
  function windowSVG(R) {
    const view = `<rect x="10" y="10" width="90" height="110" fill="#bfe2ee"/><rect x="10" y="60" width="90" height="60" fill="#f7efd6"/><circle cx="72" cy="52" r="9" fill="#ffe08a"/><circle cx="72" cy="52" r="15" fill="#ffe9a8" opacity=".5"/>
      ${Art.cloud(38, 46, 0.36)}${Art.cloud(84, 72, 0.24)}<path d="M10 92 C28 76 44 78 58 90 C72 78 90 80 104 92 V122 H10 Z" fill="#a9d3b4"/><path d="M10 104 C30 92 60 94 104 108 V122 H10 Z" fill="#88c09a"/>
      ${cel(oval(34, 90, 7, 8.500), '#7ab58c', { w: 0.7 })}<path d="M34 96 V105" stroke="#8a5f48" stroke-width="2"/>`;
    return svg('cl-window', '-8 0 126 134', `${cel('M10 122 V56 C10 14 100 14 100 56 V122 Z', R.wood)}${cel('M18 117 V57 C18 24 92 24 92 57 V117 Z', '#bfe2ee', { in: view, dx: 2, dy: 2.500, op: 0.3, hi: 0 })}
      ${line('M55 32 V117 M18 78 H92', lineOf(R.wood), 5)}${line('M55 32 V117 M18 78 H92', R.wood, 3.200)}<path d="M26 72 L42 40 M33 74 L46 48" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
      ${flip(cel('M4 14 C18 18 30 17 41 14 C42 48 34 72 17 84 C15 100 17 112 18 126 L-3 126 C-2 88 0 50 4 14 Z', R.curtain) + line('M14 18 C14 46 10 66 9 82 M25 18 C26 44 20 64 13 80 M4 92 C3 104 3 114 3 124 M11 92 C11 104 12 114 12 124', lineOf(R.curtain), 0.9, 'opacity=".45"') + bow(9, 85, R.trim, 0.72), 110)}
      ${cel(box(-6, 8, 122, 6, 3), '#d9a56f')}${cel(oval(-5, 11, 4, 4), '#ffcf5c')}${cel(oval(115, 11, 4, 4), '#ffcf5c')}${cel(box(4, 118, 102, 9, 3), R.wood)}
      <g transform="translate(70 118)">${line('M-5 -10 C-7 -16 -9 -18 -10 -20 M0 -10 V-23 M5 -10 C7 -15 8 -17 10 -18', '#7ab58c', 1.600)}${flower(-10, -21, 0.85, '#fff7ee')}${flower(0, -25, 0.95, R.trim)}${flower(10, -19, 0.8, '#ffe2a0', '#ee8d72')}${cel('M-9 -11 H9 L6.500 0 H-6.500 Z', '#e59a74')}${cel(box(-10, -13, 20, 4, 1.500), '#eeab86')}</g>`);
  }
  // little clothes on hangers
  const HANGERS = (() => {
    const hook = `${line('M0 -9 C4 -9 4 -5 0 -4 L-9 1 M0 -4 L9 1', '#a9744c', 1.300)}`;
    const T = (c, extra) => cel('M-9 0 C-5 -2.500 -3 -3 -2 -3 Q0 0 2 -3 C3 -3 5 -2.500 9 0 L11.500 10 L7.500 11 L8 27 H-8 L-7.500 11 L-11.500 10 Z', c, { w: 0.9, in: extra });
    const D = (c, extra) => cel('M-5 -2.500 Q0 2 5 -2.500 L5.500 12 L12 42 Q0 47 -12 42 L-5.500 12 Z', c, { w: 0.9, in: extra });
    const C = (c, extra) => cel('M-9 0 C-5 -2.500 -3 -3 0 -3 C3 -3 5 -2.500 9 0 L12 20 L8 21 L9 44 H-9 L-8 21 L-12 20 Z', c, { w: 0.9, in: extra });
    return { hook, T, D, C };
  })();
  function wardrobeSVG(R, g) {
    const h = HANGERS, H = R.hang, dots = c => `<g fill="${c}">${[[-4, 18], [3, 24], [-6, 32], [5, 36], [0, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300"/>`).join('')}</g>`;
    const row = g === 'girl' ? [h.D(H[0], dots('#fff7ee')), h.T(H[1], line('M-9 9 H9 M-9 15 H9 M-9 21 H9', '#f2a3b1', 1.500)), h.D(H[2]), h.C(H[3], line('M0 -3 V46', '#fff4e0', 1.500)), h.D(H[4], dots('#fff7ee'))]
      : [h.C(H[0], line('M0 -3 V46', '#ffcf5c', 1.500)), h.T(H[1], line('M-9 9 H9 M-9 15 H9 M-9 21 H9', '#6fa8b4', 1.500)), h.C(H[2], line('M0 -3 V46', '#fdf0d6', 1.200)), h.T(H[3]), h.C(H[4], line('M0 -3 V46', '#ffcf5c', 1.200))];
    const emblem = g === 'girl' ? heartAt(62, 0, 0.62, R.trim, 1) : star(62, 0, 8, '#ffcf5c');
    const inside = `<rect x="9" y="20" width="106" height="20" fill="#5a2d3c" opacity=".16"/>${line('M9 34 H115', '#8a5f48', 3.600)}${line('M9 33.200 H115', '#e0b184', 1.800)}
      ${row.map((s, i) => `<g transform="translate(${20 + i * 21} 43) rotate(${[-2, 1, -1, 2, 0][i]})">${h.hook}${s}</g>`).join('')}
      <rect x="9" y="104" width="106" height="8" fill="#5a2d3c" opacity=".16"/>${cel(box(8, 100, 108, 5, 1), R.wood, { k: 0.4 })}
      ${cel(box(15, 116, 30, 17, 2), '#ffe2a0', { w: 0.9 })}${cel(box(13.500, 113, 33, 6, 1.500), R.trim, { w: 0.9 })}${bow(30, 116, '#fff7ee', 0.5)}
      ${cel(box(17, 136, 28, 5.500, 2.500), R.hang[2], { w: 0.9 })}${cel(box(16, 141.500, 30, 5.500, 2.500), R.hang[1], { w: 0.9 })}${cel(box(15, 147, 31, 6, 2.500), R.hang[0], { w: 0.9 })}
      ${cel(oval(84, 126, 20, 6.500), '#f5d898', { w: 0.9 })}${cel('M71 125 C71 112 97 112 97 125 Q84 130 71 125 Z', '#fae3ad', { w: 0.9 })}${line('M71.500 122.500 Q84 127 96.500 122.500', R.trim, 2.600)}
      ${flip(cel('M66 150 C66 144 71 143.500 74 146 C78 147 82 148 82 152 C76 154 68 154 66 150 Z', R.trim, { w: 0.9, k: 0.5 }), 168)}`;
    return svg('cl-ward-art', '0 0 124 200', `<ellipse cx="62" cy="199" rx="66" ry="5" fill="#7a4a35" opacity=".22"/>${flip(cel(box(8, 188, 14, 11, 4), '#d9a56f'), 124)}
      ${cel(box(1, 10, 122, 183, 8), R.wood)}${cel(box(9, 20, 106, 135, 5), R.inside, { in: inside, dx: 3, dy: 4, op: 0.35, hi: 0 })}
      ${cel('M-4 16 C6 12 16 -2 34 -5 C42 -18 82 -18 90 -5 C108 -2 118 12 128 16 Q128 23 122 23 H2 Q-4 23 -4 16 Z', R.wood)}${line('M14 14 C24 4 32 1 40 0 C48 -10 76 -10 84 0 C92 1 100 4 110 14', R.trim, 1.600)}${emblem}
      ${flip(cel(box(9, 161, 51, 25, 4), R.panel) + cel(oval(34.500, 173.500, 3, 3), R.knob, { k: 0.4 }), 124)}`);
  }
  const doorSVG = (R, g) => svg('', '0 0 53 135', `${cel(box(0.6, 0.6, 51.800, 133.800, 4), R.wood)}${cel('M8 62 V24 C8 6 45 6 45 24 V62 Q45 66 41 66 H12 Q8 66 8 62 Z', R.panel, { dx: 1.600, dy: 1.800 })}${cel(box(8, 74, 37, 52, 4), R.panel, { dx: 1.600, dy: 1.800 })}
      ${g === 'girl' ? `<path d="M26 58 C24 46 28 40 26 30 M26 48 q8 -2 9 -8 M26 44 q-8 -2 -9 -8" fill="none" stroke="#9cc0a0" stroke-width="1.500" stroke-linecap="round"/>${flower(26, 27, 1.200, '#fff7ee')}${flower(36, 38, 0.85, R.trim)}${flower(16.500, 34, 0.85, '#ffe2a0', '#ee8d72')}` : `${star(26.500, 36, 9, '#ffe2a0')}${star(16, 54, 3, '#fff7ee')}${star(37, 54, 3, '#fff7ee')}`}
      ${line('M14 84 H39 M14 116 H39', R.trim, 1.200, 'opacity=".7"')}`);
  const TEDDY = R => svg('cl-teddy', '0 0 90 104', `<ellipse cx="45" cy="99" rx="40" ry="5" fill="#7a4a35" opacity=".22"/>${cel('M7 78 C4 62 86 62 83 78 L81 92 C78 101 12 101 9 92 Z', R.pouf, { in: line('M20 68 C18 80 19 90 22 98 M36 66 C35 80 35 90 37 100 M54 66 C55 80 55 90 53 100 M70 68 C72 80 71 90 68 98', lineOf(R.pouf), 1, 'opacity=".45"') })}
      ${flip(cel(oval(29, 71, 7.500, 8), '#cf9668') + cel(oval(29, 71.500, 4.200, 4.600), '#f3d3b0', { w: 0.7, k: 0.4 }), 90)}${cel(oval(45, 58, 15, 16), '#cf9668')}${cel(oval(45, 61, 9, 10), '#f3d3b0', { w: 0 })}
      ${flip(cel('M33 48 C24 50 22 60 27 65 C33 65 37 58 37 51 Z', '#cf9668'), 90)}${flip(cel(oval(30, 17, 7.500, 7.500), '#cf9668') + `<circle cx="30.500" cy="17.500" r="4" fill="#f3b7a6"/>`, 90)}
      ${cel('M22 31 C22 18 33 12 45 12 C57 12 68 18 68 31 C68 43 58 48 45 48 C32 48 22 43 22 31 Z', '#cf9668')}${cel(oval(45, 37.500, 9.500, 7), '#f8e2c8', { w: 0.8, k: 0.5 })}
      <ellipse cx="34.500" cy="30.500" rx="2.500" ry="3.100" fill="#4a2637"/><ellipse cx="55.500" cy="30.500" rx="2.500" ry="3.100" fill="#4a2637"/><circle cx="33.700" cy="29.300" r="1" fill="#fff"/><circle cx="54.700" cy="29.300" r="1" fill="#fff"/>
      <ellipse cx="28.500" cy="37" rx="4.500" ry="3" fill="url(#ar-blush)"/><ellipse cx="61.500" cy="37" rx="4.500" ry="3" fill="url(#ar-blush)"/><ellipse cx="45" cy="34.600" rx="2.600" ry="1.800" fill="#4a2637"/>${line('M42 39 Q43.500 41 45 39 Q46.500 41 48 39', '#4a2637', 1.100)}${bow(45, 49.500, R.trim, 0.85)}`);
  const PLANT = svg('cl-plant', '0 0 80 120', `<ellipse cx="40" cy="115" rx="26" ry="4.500" fill="#7a4a35" opacity=".22"/>${line('M40 84 C38 60 30 40 20 26 M40 84 C40 56 42 34 44 14 M40 84 C44 62 54 48 64 36 M40 84 C34 72 24 64 12 60 M40 84 C48 74 58 70 68 68', '#5f9873', 2)}
      ${[[20, 26, -28, 1], [44, 14, 6, 1.100], [64, 36, 42, 0.95], [12, 60, -66, 0.8], [68, 68, 74, 0.8], [32, 46, -14, 0.8]].map(([x, y, r, k]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${cel('M0 14 C-13 8 -13 -8 0 -16 C13 -8 13 8 0 14 Z', '#8cc49a')}${line('M0 12 V-11 M0 4 L-6 -1 M0 4 L6 -1 M0 -3 L-5 -8 M0 -3 L5 -8', '#5f9873', 0.9)}</g>`).join('')}
      ${cel('M22 86 H58 L54 112 Q40 117 26 112 Z', '#e8a07a', { in: line('M20 98 q4.500 -5 9 0 q4.500 5 9 0 q4.500 -5 9 0 q4.500 5 9 0 q4.500 -5 9 0', '#fff2dc', 2) })}${cel(box(19, 82, 42, 7, 2.500), '#f0b08c')}`);
  const FRAME = R => svg('cl-frame', '0 0 96 60', `${line('M24 10 L30 2 L36 10 M66 16 L71 8 L76 16', '#a9744c', 1)}${cel(box(8, 10, 44, 44, 4), '#d9a56f')}${cel(box(13, 15, 34, 34, 2), '#fff4e2', { dx: 1.500, dy: 1.500, hi: 0 })}
      <g transform="translate(30 36)">${flip(cel('M-10 -7 L-11 -17 L-2 -11 Z', '#f0c08a', { w: 0.9, k: 0.5 }), 0)}${cel(oval(0, -2, 11.500, 9.500), '#f0c08a', { w: 0.9, k: 0.7 })}<ellipse cx="-4.500" cy="-2.500" rx="1.300" ry="1.800" fill="#4a2637"/><ellipse cx="4.500" cy="-2.500" rx="1.300" ry="1.800" fill="#4a2637"/>${line('M-1.800 .6 Q-.9 2 0 .8 Q.9 2 1.800 .6', '#4a2637', 0.9)}${line('M-3 -11 V-8 M0 -11.500 V-8 M3 -11 V-8', '#c98a50', 1.300)}</g>
      ${cel(oval(71, 32, 16, 18), R.trim)}${cel(oval(71, 32, 11.500, 13.500), '#fff4e2', { dx: 1.500, dy: 1.500, hi: 0 })}<g transform="translate(71 33)">${line('M0 2 V10 M0 7 q4 -3 5 0', '#7ab58c', 1.300)}${flower(0, -2, 1.150, R.curtain)}</g>`);
  // a string of little flags across the ceiling
  const FLAGS = R => { let s = line('M-4 4 Q50 26 100 10 Q150 -4 200 12 Q250 28 304 6', '#a9744c', 1.200); const y = x => { const q = (p0, p1, p2, t) => (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2; return x < 100 ? q(4, 26, 10, (x + 4) / 104) : x < 200 ? q(10, -4, 12, (x - 100) / 100) : q(12, 28, 6, (x - 200) / 104); };
    for (let i = 0; i < 15; i++) { const x = 10 + i * 20; s += `<g transform="translate(${x} ${y(x).toFixed(1)})">${cel('M-7.500 0 Q0 2 7.500 0 L.8 14.500 Q0 15.500 -.8 14.500 Z', R.flags[i % 4], { w: 0.9, k: 0.6, in: i % 2 ? '<circle cx="0" cy="5" r="1.600" fill="#fff7ee"/>' : line('M-7 3.500 H7 M-6 7 H6', '#fff7ee', 1.100) })}</g>`; }
    return svg('cl-flags', '0 0 300 38', s, 'preserveAspectRatio="xMidYMin slice"'); };
  const RUG = R => { let f = ''; for (let k = 0; k < 46; k++) { const a = k * Math.PI * 2 / 46; f += `M${(100 + Math.cos(a) * 94).toFixed(1)} ${(26 + Math.sin(a) * 21).toFixed(1)} L${(100 + Math.cos(a) * 99).toFixed(1)} ${(26 + Math.sin(a) * 25).toFixed(1)} `; }
    return svg('cl-rug', '0 0 200 52', `${line(f, R.rug[0], 2.600)}<ellipse cx="100" cy="27.500" rx="95" ry="21.500" fill="${lineOf(R.rug[0])}" opacity=".5"/><ellipse cx="100" cy="26" rx="95" ry="21" fill="${R.rug[0]}"/><ellipse cx="100" cy="26" rx="82" ry="17.500" fill="${R.rug[1]}"/><ellipse cx="100" cy="26" rx="68" ry="14" fill="${R.rug[2]}"/><ellipse cx="100" cy="26" rx="50" ry="10" fill="none" stroke="${R.rug[1]}" stroke-width="1.600" stroke-dasharray="5 4"/>`, 'preserveAspectRatio="none"'); };

  /* ================= Stylist Sky, the coach ================= */
  const COACH_SVG = Art.coach({
    skin: '#f6d0b0', style: 'bob', lashes: true, iris: '#7a63c0', mouth: 'cat', hair: { fill: '#b9a5e8', line: '#7a62b4', shine: '#ebe1ff' },
    body: `${Art.cel('M30 96 C30 82 42 76 60 76 C78 76 90 82 90 96 Z', '#8fcdb6', { in: '<path d="M36 80 V96 M42 78 V96 M48 77 V96 M54 76 V96 M60 76 V96 M66 76 V96 M72 77 V96 M78 78 V96 M84 80 V96" stroke="#74b59d" stroke-width="1.200"/>' })}
      ${Art.cel('M48 76 C52 82 68 82 72 76 L75 80 C68 88 52 88 45 80 Z', '#fffaf2')}
      <path d="M46 78 C42 84 42 90 43 97 M74 78 C78 84 78 90 77 97" fill="none" stroke="#a8772c" stroke-width="6"/><path d="M46 78 C42 84 42 90 43 97 M74 78 C78 84 78 90 77 97" fill="none" stroke="#ffd36b" stroke-width="4"/>
      <path d="M41 84 h3 M41 88 h2 M41 92 h3 M79 84 h-3 M79 88 h-2 M79 92 h-3" stroke="#a8772c" stroke-width=".8"/>`,
    over: `${Art.cel('M31 24 C32 6 50 -5 70 -2 C88 1 95 12 90 21 C74 17 48 17 31 24 Z', '#f08ba4')}${Art.cel('M60 -2 C59 -8 65 -8 64.500 -2 Z', '#f08ba4', { k: 0.4 })}${Art.cel('M30.500 25.500 C46 17.500 76 17 90.500 22 C90.500 25 90 26 89 27 C74 22 48 22 32 30 C30.500 29 30 27 30.500 25.500 Z', '#dd6f8e')}
      <g transform="translate(43 30) rotate(-14)"><polygon points="${Art.starPts(0, 0, 6.6, 0.52)}" fill="#ffd36b" stroke="#b5823a" stroke-width="1.100" stroke-linejoin="round"/><circle cx="-1.600" cy="-1.600" r="1" fill="#fff" opacity=".9"/></g>`,
  });

  /* ================= Styles (injected once) ================= */
  const CSS = `
  /* the room, painted in layers: wallpaper, wood panelling, floor, then the furniture */
  .cl { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size; --accent: #d9577a; background-color: #fde6dd; background-image: ${PAPER.girl}; background-size: 56px 56px; }
  .cl.boy { --accent: #3f7f8f; background-color: #d9eaea; background-image: ${PAPER.boy}; }
  .cl > svg { position: absolute; overflow: visible; }
  .cl-panel { position: absolute; left: 0; right: 0; bottom: 15%; height: 24%; border-top: 4px solid #fffaf0; box-shadow: 0 -1px 0 #dcae98;
    background: linear-gradient(rgba(140, 80, 60, .13), transparent 14%), linear-gradient(#0000 86%, #fffaf0 86% 98%, #dcae98 98%), repeating-linear-gradient(90deg, #fff4e6 0 30px, #f2d9c6 30px 31.5px, #fffaf1 31.5px 33px); }
  .cl.boy .cl-panel { box-shadow: 0 -1px 0 #a9c3bf; }
  .cl > .cl-floor { left: 0; bottom: 0; width: 100%; height: 15.5%; overflow: hidden; }
  .cl-sun { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(118deg, transparent 22%, rgba(255, 236, 180, .5) 30% 38%, transparent 40% 43%, rgba(255, 236, 180, .4) 45% 53%, transparent 62%); mix-blend-mode: soft-light; }
  .cl > .cl-flags { left: 0; top: 0; width: 100%; height: min(17cqw, 24cqh); overflow: hidden; }
  .cl > .cl-rug { left: 2%; bottom: 1%; width: min(52cqw, 92cqh); height: 13%; }
  .cl > .cl-window { left: 37%; top: 13%; width: min(25cqw, 50cqh); }
  .cl > .cl-frame { display: none; }
  .cl > .cl-plant { display: none; }
  .cl > .cl-teddy { right: calc(6% + min(47cqh, 40cqw)); bottom: 5%; width: min(12cqw, 22cqh); z-index: 1; }

  .cl-wardrobe { position: absolute; right: 5%; bottom: 7%; height: min(74cqh, 62cqw); aspect-ratio: 124 / 200; z-index: 1; perspective: 700px; }
  .cl-ward-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .cl-door { position: absolute; top: 10%; height: 67.5%; width: 42.8%; transition: transform .7s cubic-bezier(.3, .9, .3, 1); }
  .cl-door svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .cl-door::after { content: ""; position: absolute; top: 48%; width: 12%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff3c4, #ffcf5c 45%, #d99b34); box-shadow: 0 0 0 1px #a9743a, 0 2px 2px rgba(110, 60, 40, .35); }
  .cl-door.l { left: 7.2%; transform-origin: 0 50%; } .cl-door.l::after { right: 4%; }
  .cl-door.r { right: 7.2%; transform-origin: 100% 50%; } .cl-door.r svg { transform: scaleX(-1); } .cl-door.r::after { left: 4%; }
  .cl-wardrobe.open .cl-door.l { transform: rotateY(-104deg); }
  .cl-wardrobe.open .cl-door.r { transform: rotateY(104deg); }
  .cl-wardrobe.rattle { animation: cl-rattle .45s; }
  @keyframes cl-rattle { 25% { transform: translateX(-3px) rotate(-1deg); } 50% { transform: translateX(3px) rotate(1deg); } 75% { transform: translateX(-2px); } }

  .cl-char { position: absolute; left: 4%; bottom: 3.500%; height: min(88cqh, 62cqw); aspect-ratio: 120 / 154; z-index: 2; transition: left 1.1s ease-in-out, transform 1.1s ease-in-out; }
  .cl-char::before { content: ""; position: absolute; left: 22%; right: 22%; bottom: -1.500%; height: 6%; border-radius: 50%; background: rgba(110, 50, 50, .26); filter: blur(3px); }
  .cl-char .cl-kid { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
  .cl-char.shrug .cl-kid { animation: cl-shrug .7s ease-in-out; transform-origin: 50% 100%; }
  @keyframes cl-shrug { 20%, 60% { transform: translateY(-3%) scaleX(1.04); } 40% { transform: translateY(0); } }
  .cl-q { position: absolute; left: 78%; top: -2%; font: 900 clamp(14px, 10cqh, 30px) var(--display); color: var(--accent); -webkit-text-stroke: 4px #fff; paint-order: stroke fill; opacity: 0; }
  .cl-char.shrug .cl-q { animation: cl-q .9s ease-out; }
  @keyframes cl-q { 20%, 70% { opacity: 1; transform: translateY(-6px); } 100% { opacity: 0; transform: translateY(-14px); } }
  .cl-char.newitem .cl-kid { animation: cl-new .5s cubic-bezier(.3, 1.6, .5, 1); }
  @keyframes cl-new { 40% { transform: scale(1.06); filter: brightness(1.12); } }
  .cl-tile-art { border-radius: 12px; background: #fdeae2; }
  .cl-tile-art.boy { background: #dfeeee; }
  .cl-tile-art .ar-breathe, .cl-tile-art .ar-blink { animation: none; }

  .cl-dim { position: absolute; inset: 0; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .8s;
    background: radial-gradient(ellipse 34% 80% at 50% 60%, transparent 55%, rgba(74, 34, 66, .58) 100%); }
  .cl-beam { position: absolute; left: 50%; top: -5%; width: 46%; height: 100%; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .8s;
    transform: translateX(-50%); background: linear-gradient(rgba(255, 246, 205, .8), rgba(255, 236, 190, .16)); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); }
  .cl.runway .cl-dim, .cl.runway .cl-beam { opacity: 1; }
  .cl.runway .cl-char { left: 50%; transform: translateX(-50%); z-index: 4; }
  .cl.spot .cl-beam { opacity: .7; }
  .cl-fx { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
  .cl-spark { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; background: #ffdf85;
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); animation: cl-twinkle 1.2s ease-in-out infinite; }
  .cl-spark:nth-child(3n) { background: #ffb3d6; } .cl-spark:nth-child(3n+1) { background: #fff; }
  @keyframes cl-twinkle { 0%, 100% { transform: scale(.3); opacity: .2; } 50% { transform: scale(1); opacity: 1; } }
  .cl-msg { position: absolute; left: 50%; top: 4%; z-index: 6; width: max-content; max-width: 92%; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -8px) scale(.7); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .3s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25; font-size: clamp(10px, min(3.8cqw, 8cqh), 18px);
    color: var(--ink); background: #fffdf8; box-shadow: 0 6px 16px rgba(120, 60, 60, .3); }
  .cl-msg.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
  .cl-msg.low { top: auto; bottom: 3%; }
  .cl-msg.win { top: 1.500%; padding: 2px 16px; color: #fff; background: #e9668a; text-shadow: 0 1px 0 rgba(120, 30, 60, .4); font-size: clamp(12px, min(5.5cqw, 10cqh), 26px); white-space: nowrap; }
  .cl.boy .cl-msg.win { background: #4f96a6; text-shadow: 0 1px 0 rgba(20, 60, 80, .4); }

  /* character setup screen */
  .cl-setup { padding: 22px 22px 24px; max-width: 760px; margin: 0 auto; }
  .cl-setup-title { margin: 0 0 16px; font-size: clamp(28px, 5vw, 40px); }
  .cl-setup-grid { display: grid; grid-template-columns: minmax(170px, 250px) 1fr; gap: 26px; align-items: center; }
  .cl-setup-preview { height: 330px; display: flex; justify-content: center; align-items: flex-end; padding: 10px 10px 16px; border-radius: 22px; border: 3px solid #fffdf8;
    background: linear-gradient(transparent 80%, #dcae98 80% 80.500%, #eac79b 80.500%), ${PAPER.girl} 0 0 / 56px 56px, #fde6dd; box-shadow: 0 0 0 2px var(--card-edge), 0 5px 0 2px var(--card-edge); }
  .cl-setup-preview.boy { background: linear-gradient(transparent 80%, #a9c3bf 80% 80.500%, #eac79b 80.500%), ${PAPER.boy} 0 0 / 56px 56px, #d9eaea; }
  .cl-setup-preview svg { height: 100%; width: auto; overflow: visible; }
  .cl-setup-label { margin: 0 0 8px; display: inline-block; }
  .cl-setup-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
  .cl-swatches { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
  .cl-sw { width: 42px; height: 42px; border: 3px solid #fffdf8; border-radius: 50%; background: radial-gradient(circle at 34% 28%, rgba(255, 255, 255, .55), transparent 42%), var(--c); box-shadow: 0 0 0 2px var(--card-edge), 0 4px 0 1px var(--card-edge); cursor: pointer; transition: transform .15s; }
  .cl-sw:hover { transform: translateY(-2px); }
  .cl-sw[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--pink), 0 5px 0 2px var(--pink-d); transform: scale(1.08); }
  .cl-sw:focus-visible { outline: 3px solid var(--lav); outline-offset: 5px; }
  .cl-setup .btn[aria-pressed="false"] { color: var(--ink); text-shadow: none; background: #fffdf8; box-shadow: 0 0 0 2px var(--card-edge), 0 5px 0 1px var(--card-edge); }
  .cl-setup .btn[data-g="boy"][aria-pressed="true"] { background: #5fa3b2; box-shadow: 0 0 0 2px #3f7f8f, 0 5px 0 1px #3f7f8f; }
  .cl-setup .btn[data-g="girl"][aria-pressed="true"] { background: #ee7391; box-shadow: 0 0 0 2px #b8476a, 0 5px 0 1px #b8476a; }
  .cl-setup-note { color: var(--muted); font-size: 14px; font-weight: 600; margin: 0 0 16px; }
  .is-compact .cl-setup-grid { grid-template-columns: 1fr; }
  .is-compact .cl-setup-preview { height: 240px; }
  [data-device="phone"] .cl-setup { padding: 18px 16px 20px; }
  [data-device="phone"] .cl-setup-title { font-size: 28px; }
  [data-device="phone"] .cl-swatches { gap: 8px; }

  /* a tall scene (phone version): the character stands big in front, the wardrobe opens behind */
  @container stage (max-aspect-ratio: 1/1) {
    .cl-char { left: 37%; bottom: 4%; height: min(74cqh, 112cqw); transform: translateX(-50%); }
    .cl.spot .cl-beam { left: 37%; width: 86%; z-index: 1; }
    .cl-wardrobe { right: -9%; bottom: 13%; height: min(64cqh, 92cqw); }
    .cl > .cl-floor { height: 19%; }
    .cl-panel { bottom: 18.500%; height: 21%; }
    .cl > .cl-rug { left: 3%; bottom: 1.500%; width: 76%; height: 11%; }
    .cl > .cl-window { left: 4%; top: 11%; width: min(36cqw, 27cqh); }
    .cl > .cl-frame { display: block; left: 45%; top: 12%; width: min(27cqw, 20cqh); }
    .cl > .cl-plant { display: block; left: -4%; bottom: 14%; width: min(24cqw, 18cqh); }
    .cl > .cl-teddy { right: 2%; bottom: 2%; width: min(27cqw, 20cqh); z-index: 3; }
    .cl-msg { font-size: 15px; }
    .cl-msg.win { top: 4%; padding: 6px 18px; }
  }

  @container stage (max-aspect-ratio: 1/1) and (min-aspect-ratio: 13/20) { .cl > .cl-frame { display: none; } }

  /* the whole page is papered like the room while this theme is playing */
  body[data-theme="closet"]:not([data-screen="home"]) .sky { background: ${PAPER.girl} 0 0 / 76px 76px, linear-gradient(#fdeae1, #fbded8); }
  body[data-theme="closet"][data-look="boy"]:not([data-screen="home"]) .sky { background: ${PAPER.boy} 0 0 / 76px 76px, linear-gradient(#e0eeed, #cfe5e6); }
  `;
  function injectCSS() {
    if (document.getElementById('cl-style')) return;
    const s = document.createElement('style');
    s.id = 'cl-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ================= Saved character ================= */
  function loadLook() {
    try { const v = JSON.parse(localStorage.getItem(STORE)); if (v && (v.g === 'boy' || v.g === 'girl') && v.skin >= 0 && v.skin < SKINS.length) {
      if (!(v.hair >= 0 && v.hair < HAIRS.length)) delete v.hair;   // older saves have no hair colour
      return v;
    } } catch (e) { /* ignore */ }
    return { g: 'girl', skin: 1 };
  }
  function saveLook(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  let look = loadLook();

  /* ================= Scene ================= */
  function sceneHTML(outfit, who) {
    const g = (who || look).g, R = ROOMS[g] || ROOMS.girl;
    return Art.fresh(`<div class="cl ${g}" role="img" aria-label="A cosy bedroom with a big wardrobe and your character">
      <div class="cl-panel"></div>${FLOOR}${windowSVG(R)}${FRAME(R)}<div class="cl-sun"></div>${FLAGS(R)}${PLANT}${RUG(R)}
      <div class="cl-wardrobe">${wardrobeSVG(R, g)}<div class="cl-door l">${doorSVG(R, g)}</div><div class="cl-door r">${doorSVG(R, g)}</div></div>${TEDDY(R)}
      <div class="cl-beam"></div><div class="cl-dim"></div>
      <div class="cl-char">${kidSVG(who || look, outfit)}<span class="cl-q" aria-hidden="true">?</span></div>
      <div class="cl-fx"></div>
      <div class="cl-msg" aria-live="polite"></div>
    </div>`);
  }

  let host = null, outfit = {}, count = 0, timers = [];
  const PICKER = root.TrigPicker;
  const $ = s => host && host.querySelector(s);
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };

  function redraw(bump) {
    const ch = $('.cl-char');
    if (!ch) return;
    ch.querySelector('.cl-kid').outerHTML = kidSVG(look, outfit);
    if (bump && !reduced()) { ch.classList.remove('newitem'); void ch.offsetWidth; ch.classList.add('newitem'); }
  }
  function sparkles(n, keep) {
    const fx = $('.cl-fx'), ch = $('.cl-char');
    if (!fx || !ch || reduced()) return;
    const a = fx.getBoundingClientRect(), b = ch.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'cl-spark';
      s.style.left = (b.left - a.left + Math.random() * b.width * 1.3 - b.width * 0.15) + 'px';
      s.style.top = (b.top - a.top + Math.random() * b.height) + 'px';
      s.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
      fx.appendChild(s);
      if (!keep) setTimeout(() => s.remove(), 1400);
    }
  }
  function message(text, kind) {
    const m = $('.cl-msg');
    if (!m) return;
    m.textContent = text;
    m.classList.toggle('win', kind === 'win');
    m.classList.toggle('low', kind === 'low');
    m.classList.remove('show'); void m.offsetWidth; m.classList.add('show');
  }

  /* ---------- the closet: six choices in the shared picker (themes/picker.js) ---------- */
  // each tile shows the student's own character wearing that option
  function openCloset(catIndex) {
    const cats = catsFor(look.g), cat = cats[catIndex];
    if (!cat) return;
    $('.cl-wardrobe').classList.add('open');
    const bare = cats.some(c => c.items.some(i => i.long && i.id === outfit[c.key]));   // shoes are shown without the long trousers in front
    PICKER.open({
      title: `The closet is open! Pick ${cat.title}`, accent: look.g === 'boy' ? '#3f7f8f' : '#d9577a',
      items: cat.items.map(it => ({ name: it.name, html: kidSVG(look, Object.assign({}, outfit, { [cat.key]: it.id }, cat.key === 'shoes' && bare ? { bottom: null } : {}), it.box || BOX[cat.key], `cl-tile-art ${look.g}`) })),
      seconds: 15, onPick: i => choose(cat, i, catIndex === cats.length - 1),
    });
  }
  function choose(cat, i, last) {
    outfit[cat.key] = cat.items[i].id;
    const w = $('.cl-wardrobe');
    if (w) later(200, () => w.classList.remove('open'));
    redraw(true);
    sparkles(6, false);
    SFX.tune([[91, 1], [96, 2]], 0.07, 'sine', 0.13);
    if (last) later(700, () => { const c = $('.cl'); if (c) c.classList.add('spot'); sparkles(10, false); message('Runway time!', 'win'); });
  }

  /* ================= Sounds ================= */
  const RUNWAY = [[67, 1], [71, 1], [74, 1], [79, 2], [74, 1], [79, 1], [83, 4]];
  function applause(seconds) {
    for (let i = 0; i < seconds * 14; i++) SFX.noise({ dur: 0.04 + Math.random() * 0.03, vol: 0.08 + Math.random() * 0.14, from: 4200, to: 1400, delay: Math.random() * seconds });
  }
  const sounds = {
    correct(tries, words) {
      SFX.beep({ freq: 170, slideTo: 330, dur: 0.35, type: 'triangle', vol: 0.06 });   // doors creak open
      SFX.tune([[84, 1], [88, 1], [91, 2]], 0.06, 'sine', 0.12);
      SFX.say(words, VOICE, 0.45);
    },
    wrong() {   // a shrug: "hmm?"
      SFX.beep({ freq: 330, slideTo: 300, dur: 0.14, type: 'triangle', vol: 0.12 });
      SFX.beep({ freq: 300, slideTo: 420, dur: 0.2, type: 'triangle', vol: 0.12, delay: 0.16 });
    },
    out() {     // the closet rattles but stays shut
      SFX.noise({ dur: 0.08, vol: 0.2, from: 900, to: 300 });
      SFX.noise({ dur: 0.08, vol: 0.2, from: 900, to: 300, delay: 0.14 });
      SFX.tune([[67, 1], [64, 3]], 0.12, 'triangle', 0.12);
    },
    finale(solved, total, rankIdx, words) {
      if (solved === total) { applause(2.4); const len = SFX.tune(RUNWAY, 0.1, 'square', 0.08, true); SFX.say(words, VOICE, len + 0.4); }
      else { const len = SFX.tune([[72, 1], [76, 1], [79, 3]], 0.1, 'sine', 0.15); SFX.say(words, VOICE, len); }
    },
  };

  /* ================= Character setup screen ================= */
  function setupUI(el, done) {
    injectCSS();
    const pick = Object.assign({}, look);
    el.innerHTML = `<div class="card cl-setup" data-theme-ui>
      <h2 class="cl-setup-title"><span class="bubbly">Choose your character</span></h2>
      <div class="cl-setup-grid">
        <div class="cl-setup-preview" id="cl-preview"></div>
        <div>
          <div class="cl-setup-label pill-label" id="cl-g-label">Character</div>
          <div class="cl-setup-row" role="group" aria-labelledby="cl-g-label">
            <button class="btn" type="button" data-g="boy">Boy</button><button class="btn" type="button" data-g="girl">Girl</button>
          </div>
          <div class="cl-setup-label pill-label" id="cl-s-label">Skin tone</div>
          <div class="cl-swatches" role="group" aria-labelledby="cl-s-label">
            ${SKINS.map((c, i) => `<button class="cl-sw" type="button" data-s="${i}" style="--c:${c}" aria-label="Skin tone ${i + 1} of ${SKINS.length}${i === 0 ? ' (lightest)' : i === SKINS.length - 1 ? ' (deepest)' : ''}"></button>`).join('')}
          </div>
          <div class="cl-setup-label pill-label" id="cl-h-label">Hair color</div>
          <div class="cl-swatches" role="group" aria-labelledby="cl-h-label">
            ${HAIRS.map((h, i) => `<button class="cl-sw" type="button" data-h="${i}" style="--c:${h.fill}" aria-label="${h.name} hair" title="${h.name}"></button>`).join('')}
          </div>
          <p class="cl-setup-note">You start in a plain white top and shorts. Every right answer opens the closet so you can add something new. Get all 6 to walk the runway!</p>
          <button class="btn primary cl-start" type="button">Start round →</button>
        </div>
      </div>
    </div>`;
    const sync = () => {
      const pv = el.querySelector('#cl-preview');
      pv.innerHTML = kidSVG(pick, {});
      pv.classList.toggle('boy', pick.g === 'boy');
      document.body.dataset.look = pick.g;
      el.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === pick.g)));
      el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.s) === pick.skin)));
      el.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', String(HAIRS[Number(b.dataset.h)] === hairOf(pick))));
    };
    el.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { pick.g = b.dataset.g; sync(); }));
    el.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { pick.skin = Number(b.dataset.s); sync(); }));
    el.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => { pick.hair = Number(b.dataset.h); sync(); }));
    el.querySelector('.cl-start').addEventListener('click', () => { look = pick; saveLook(look); done(); });
    sync();
    el.querySelector('.cl-start').focus({ preventScroll: true });
  }

  /* ================= The theme ================= */
  (root.TrigThemes = root.TrigThemes || []).push({
    id: 'closet',
    name: 'Dress-Up Closet',
    tagline: 'Every right answer opens the closet. Six answers and you hit the runway!',

    preview(el) {
      injectCSS();
      el.innerHTML = sceneHTML({ top: 'blouse', bottom: 'ruffle', shoes: 'boots', acc: 'beret' }, { g: 'girl', skin: 1 });
      const w = el.querySelector('.cl-wardrobe');
      if (w) w.classList.add('open');
    },

    setup: setupUI,

    mount(el) {
      injectCSS();
      timers.forEach(clearTimeout); timers = [];
      PICKER.close(true);
      host = el; outfit = {}; count = 0;
      document.body.dataset.look = look.g;
      el.innerHTML = sceneHTML(outfit);
    },

    onCorrect(n) {
      if (!host) return;
      count = n;
      if (n <= catsFor(look.g).length) openCloset(n - 1);
    },

    onWrong() {
      const ch = $('.cl-char');
      if (!ch || reduced()) return;
      ch.classList.remove('shrug'); void ch.offsetWidth; ch.classList.add('shrug');
    },

    onOutOfTries() {
      const w = $('.cl-wardrobe');
      if (!w || reduced()) return;
      w.classList.remove('rattle'); void w.offsetWidth; w.classList.add('rattle');
    },

    onNext() { if (PICKER.isOpen()) PICKER.pick(0); },

    finale(solved, total) {
      if (!host) return;
      if (PICKER.isOpen()) PICKER.pick(0);
      const scene = $('.cl'), n = catsFor(look.g).length;
      if (solved === total) {
        scene.classList.remove('spot');
        later(150, () => scene.classList.add('runway'));
        later(1300, () => { sparkles(16, true); message('Outfit complete!', 'win'); });
      } else {
        const items = Math.min(solved, n);
        later(150, () => message(items === 0 ? 'Still in the white top! Play again to fill your closet.' : `${items}/${n} items. Play again to finish your look!`, 'low'));
      }
    },

    coach: { name: 'Stylist Sky', html: () => `<span class="coach-art">${Art.fresh(COACH_SVG)}</span>`, voice: VOICE },
    cheers: [null,
      ['Looking sharp!', "That's a great pick!", 'Stylish!', 'Fabulous!'],
      ['Nice!', 'Great look!', 'Love it!'],
      ['You got it!', 'Still stylish!', 'Nice save!'],
    ],
    idle: ['Take your time.', 'Check every choice.', 'You can do this!', 'Style takes thinking!'],
    hmm: ['Not quite. Try again!', 'Hmm, not that one. Try again!', 'Close! Try again!'],
    ranks: [
      [90, 'Style Icon', 'gem', "Amazing! You're a Style Icon!"],
      [75, 'Trendsetter', 'gold', 'Great work, Trendsetter!'],
      [55, 'Fashionista', 'iron', 'Good job! Keep going, Fashionista!'],
      [35, 'Stylist', 'dirt', 'Nice effort! Keep practicing!'],
      [0, 'Newcomer', 'stone', "Every stylist starts somewhere. Let's try again!"],
    ],
    sounds,
  });
})(window);
