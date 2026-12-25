/*
 * TRIG ARCADE — theme: Dress-Up Closet
 * ---------------------------------------------------------------
 * Before the round the student picks a boy or a girl, one of six skin
 * tones and one of eight hair colours. The character, drawn in a cute chibi style (big head, big sparkly
 * eyes, rosy cheeks), starts in a plain white top and shorts, barefoot,
 * next to a big wardrobe. Each correct answer opens the wardrobe with three
 * choices from one category, shown on the character in the tiles:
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
    { name: 'Pastel pink', fill: '#ffaad2', line: '#d6699f', shine: '#ffe0f0', bow: ['#b79cff', '#9a7ae6'] },
    { name: 'Lavender', fill: '#bba2f2', line: '#7f63c4', shine: '#e6dbff' },
    { name: 'Sky blue', fill: '#8fc3f5', line: '#4f86c4', shine: '#dbeeff' },
  ];
  const hairOf = look => HAIRS[look.hair] || HAIRS[look.g === 'boy' ? 1 : 0];
  const L = '#6e4a6a';                                         // soft plum outline for clothes
  const S = w => `stroke="${L}" stroke-width="${w || 1.1}" stroke-linejoin="round" stroke-linecap="round"`;
  const both = s => `${s}<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;   // draw the left side, mirror it to the right
  const VIEW = '0 0 100 144';

  /* ================= The body (chibi proportions, same for both) ================= */
  function face(g) {
    const eye = (x, side) => `<g transform="translate(${x} 42.6)">
      <ellipse rx="5.4" ry="6.6" fill="#3a2236"/><ellipse cy="1" rx="4.4" ry="5.4" fill="#7a4a2e"/>
      <ellipse cy="3" rx="3.4" ry="3" fill="#c98e55" opacity=".9"/><ellipse cy=".8" rx="2.1" ry="2.6" fill="#2a1626"/>
      <circle cx="-1.9" cy="-2.3" r="2" fill="#fff"/><circle cx="2.2" cy="3.1" r=".95" fill="#fff"/>
      <path d="M-6.1 -4.2 Q0 -9.6 6.1 -4.2" fill="none" stroke="#2a1626" stroke-width="1.9" stroke-linecap="round"/>
      ${g === 'girl' ? `<path d="M${side * 5.6} -5.2 L${side * 7.9} -7 M${side * 6.2} -3.2 L${side * 8.5} -4.2" stroke="#2a1626" stroke-width="1.1" stroke-linecap="round"/>` : ''}
    </g>`;
    return `${eye(39.5, -1)}${eye(60.5, 1)}
      <ellipse cx="32.8" cy="50.4" rx="4.4" ry="2.4" fill="#ff8fb0" opacity=".5"/><ellipse cx="67.2" cy="50.4" rx="4.4" ry="2.4" fill="#ff8fb0" opacity=".5"/>
      <path d="M31 49.6 L32.4 51.2 M33.6 49.4 L35 51 M65 49.4 L66.4 51 M67.6 49.6 L69 51.2" stroke="#ff7aa2" stroke-width=".6" stroke-linecap="round" opacity=".7"/>
      <path d="M46.6 51 Q50 56 53.4 51 Q50 52.2 46.6 51 Z" fill="#e0577f" stroke="#a83358" stroke-width=".5" stroke-linejoin="round"/>
      <path d="M48.3 53.4 Q50 54.8 51.7 53.4 Q50 52.8 48.3 53.4 Z" fill="#ff9ab5"/>`;
  }
  function hairParts(g, H) {
    const bow = H.bow || ['#ff8cc6', '#ff6fb0'], hs = `fill="${H.fill}" stroke="${H.line}" stroke-width="1.2" stroke-linejoin="round"`;
    const shine = `<path d="M35 19.5 Q50 13.8 65 19.5" fill="none" stroke="${H.shine}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <path d="M39 22 Q41 20.6 43 21" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`;
    if (g === 'girl') {
      return [
        [0, `<path d="M26 36 C23 15 37 9 50 9 C63 9 77 15 74 36 C76 48 73 54 77 64 C81 74 75 82 79 92 C75 102 66 100 66 93 C64 99 58 98 59.5 90 L40.5 90 C42 98 36 99 34 93 C34 100 25 102 21 92 C25 82 19 74 23 64 C27 54 24 48 26 36 Z" ${hs}/>
          <path d="M25 66 C27 74 24 80 27 88 M75 66 C73 74 76 80 73 88 M30 58 C32 64 30 70 33 76 M70 58 C68 64 70 70 67 76" fill="none" stroke="${H.line}" stroke-width=".9" stroke-linecap="round" opacity=".55"/>`],
        [13, `<path d="M26.5 38 C24 17 37 11.5 50 11.5 C63 11.5 76 17 73.5 38 C72 31.5 69.5 27.5 65.5 25 C65 30 62 33 58 34 C59 29.5 57.5 26 55 24.5 C53 29.5 48.5 32.5 44 33 C45.5 29 44.8 26.5 43.5 25 C40.5 29.5 35.5 32.5 31 33.5 C29 35 27.6 36.4 26.5 38 Z" ${hs}/>
          ${both(`<path d="M27 32 C23.5 44 24.5 56 30 64 C30.6 56 30.6 46 33.2 37 Z" ${hs}/>`)}${shine}
          <g transform="translate(69 19.5) rotate(18)">
            <path d="M0 0 C-4 -9 -13 -6 -11 1 C-10 5 -5 4 0 0 Z" fill="${bow[0]}" ${S(1)}/><path d="M0 0 C4 -9 13 -6 11 1 C10 5 5 4 0 0 Z" fill="${bow[0]}" ${S(1)}/>
            <path d="M-1 1 L-5 10 L-2 9 L0 11 Z M1 1 L5 10 L2 9 L0 11 Z" fill="${bow[0]}" ${S(.8)}/>
            <circle r="2.8" fill="${bow[1]}" ${S(.9)}/><path d="M-7 -3 Q-6 -5.5 -3.5 -5" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/></g>`],
      ];
    }
    return [
      [0, `<path d="M27 40 C26 52 31 57 35 59 L65 59 C69 57 74 52 73 40 Z" ${hs}/>`],
      [13, `<path d="M25.5 39 C22 16 37 9.5 50 9.5 C64 9.5 78.5 16 74.5 39 C73 33.5 71 30 68 27.5 C68 32 66 35 62.5 36 C63 31.5 61.5 28.5 59 27 C57 31.5 53 34 48.5 34 C50 30 49 27.5 47 26 C44 30.5 39.5 33.5 34.5 33.5 C35.5 30.5 35.5 28.5 34.5 27 C30.5 30 28 34 25.5 39 Z" ${hs}/>
        <path d="M50 10 C47.5 3 54 .5 56.5 4 C53 3.8 51.6 6.5 51.8 10 Z" ${hs}/>${shine}`],
    ];
  }
  function bodyParts(skin, g, hair) {
    const sk = `fill="${skin}" stroke="rgba(150, 80, 80, .5)" stroke-width=".9" stroke-linejoin="round"`;
    const ARM = `<path d="M38 64 C33 65 30.6 70 30.2 77 L28.8 92.5 C29 95.5 33.6 95.5 33.8 92.5 L35.6 77.5 C35.9 73 36.6 70 38 68 Z" ${sk}/><circle cx="31.3" cy="95.3" r="3.8" ${sk}/>`;
    const LEG = `<rect x="39" y="88" width="9.6" height="47" rx="4.8" ${sk}/><ellipse cx="43.6" cy="136.4" rx="6" ry="3.4" ${sk}/>`;
    return [
      [2, `<rect x="45.5" y="54" width="9" height="12" rx="3" fill="${skin}"/>${both(LEG)}${both(ARM)}
        <path d="M37.6 63.8 Q50 60.5 62.4 63.8 L62 91 Q50 94 38 91 Z" ${sk}/>`],
      [12, (g === 'boy' ? both(`<ellipse cx="26.6" cy="41.5" rx="3.6" ry="4.6" ${sk}/><path d="M26 39.5 Q27.6 41.4 26.4 43.6" fill="none" stroke="rgba(150,80,80,.45)" stroke-width=".7"/>`) : '')
        + `<ellipse cx="50" cy="37" rx="24" ry="22.5" ${sk}/>` + face(g)],
    ].concat(hairParts(g, hair));
  }
  const BASE_TOP = `<path d="M38 64 Q41 61.4 43.6 62.2 Q50 66.6 56.4 62.2 Q59 61.4 62 64 L61.6 90.6 Q50 93.4 38.4 90.6 Z" fill="#fff" ${S(1)}/>`;
  const BASE_SHORTS = `<path d="M37.6 87.5 L62.4 87.5 L63.8 102.5 L51.6 102.5 L50 95.5 L48.4 102.5 L36.2 102.5 Z" fill="#f2ecfa" ${S(1)}/>`;

  /* ================= Clothing shapes ================= */
  const TORSO = c => `<path d="M37.4 63.6 Q50 60.2 62.6 63.6 L62.2 91.4 Q50 94.4 37.8 91.4 Z" fill="${c}" ${S()}/>`;
  const SLEEVE_LONG = (c, cuff) => both(`<path d="M38.4 63.4 C32.4 64.4 29.6 70 29.1 77 L27.7 92.4 C28.1 95.4 34.6 95.4 34.9 92.4 L36.7 77.6 C37 73.2 37.6 70.4 39.2 68.2 Z" fill="${c}" ${S()}/>${cuff ? `<rect x="27.4" y="89.4" width="7.8" height="4" rx="1.9" fill="${cuff}" ${S(.9)}/>` : ''}`);
  const SLEEVE_PUFF_LONG = (c, cuff) => both(`<path d="M39.6 63 C30.4 62 27.2 68.6 27.6 76 L27.2 92.4 C27.6 96 35.4 96 35.6 92.4 L37.3 77 C37.8 72.2 38.6 69.4 40.6 67.2 Z" fill="${c}" ${S()}/>
    <path d="M31 72 Q32.5 76 31.4 80 M33.6 70 Q34.8 74 34 79" fill="none" stroke="${L}" stroke-width=".6" opacity=".45"/>${cuff ? `<rect x="27" y="89.4" width="8.8" height="4.4" rx="2.1" fill="${cuff}" ${S(.9)}/>` : ''}`);
  const SLEEVE_PUFF = c => both(`<path d="M39.6 63.2 C32 62.2 28.2 67 28.8 73.8 C31.8 76.8 36.4 76.6 38.4 74.2 Z" fill="${c}" ${S()}/><path d="M31.4 70 Q33 71.8 35 71" fill="none" stroke="${L}" stroke-width=".6" opacity=".5"/>`);
  const SLEEVE_TEE = c => both(`<path d="M38.6 63.4 C33.6 64 31 68 30.8 73.6 C33.4 75 36.2 75 37.8 73.6 Z" fill="${c}" ${S()}/>`);
  const PANEL = (c, bottom) => both(`<path d="M37.2 63.4 Q43 61 46.2 62.6 L45.4 ${bottom} L37.6 ${bottom} Z" fill="${c}" ${S()}/>`);
  const LEG = (c, bottom) => both(`<path d="M37.6 87.4 L49.8 87.4 L49.2 ${bottom} Q44 ${bottom + 1.8} 38.6 ${bottom} Z" fill="${c}" ${S()}/>`);
  const WAIST = c => `<rect x="37.2" y="86.4" width="25.6" height="4.4" rx="1.8" fill="${c}" ${S(.9)}/>`;
  const BOW = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})"><path d="M0 0 C-3 -4 -7 -3 -6.4 .4 C-6 3.4 -3 2.6 0 0 Z M0 0 C3 -4 7 -3 6.4 .4 C6 3.4 3 2.6 0 0 Z" fill="${c}" ${S(.8)}/>
    <path d="M-.8 .6 L-3 5 L-1 4.6 L0 6 Z M.8 .6 L3 5 L1 4.6 L0 6 Z" fill="${c}" ${S(.6)}/><circle r="1.5" fill="${c}" ${S(.7)}/></g>`;
  const heart = (x, y, k, fill, stroke) => `<path d="${Art.HEART}" transform="translate(${x - 12 * k} ${y - 12 * k}) scale(${k})" fill="${fill}" stroke="${stroke || L}" stroke-width="${1.6 / k * 0.5}" stroke-linejoin="round"/>`;
  const star = (x, y, r, fill) => `<polygon points="${Art.starPts(x, y, r, 0.5)}" fill="${fill}" ${S(.7)}/>`;
  const SCALLOP = (y, x1, x2, c) => { let d = `M${x1} ${y}`; for (let x = x1; x < x2 - .1; x += 3) d += ` q1.5 2.6 3 0`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`; };

  // feet: draw the left foot, mirror for the right
  const SHOE = s => both(s);

  /* ================= The wardrobes ================= */
  const BOX = { top: '18 52 64 48', bottom: '16 60 68 58', shoes: '24 100 52 44', outer: '16 52 68 48', bag: '12 52 76 62', acc: '10 0 80 66' };
  const WARDROBE = {
    girl: [
      { key: 'top', title: 'a top', items: [
        { id: 'blouse', name: 'Frilly blouse', parts: [[6, `${TORSO('#fffaf3')}${SLEEVE_PUFF('#fffaf3')}${SCALLOP(90.2, 38.4, 61.6, '#f2c9dc')}
          <path d="M43.6 62.4 Q45.4 67.6 50 65 Q54.6 67.6 56.4 62.4 Q50 66.6 43.6 62.4 Z" fill="#fff" ${S(.8)}/>
          <path d="M42 70 L42 88 M58 70 L58 88" stroke="#f2c9dc" stroke-width=".8"/>${BOW(50, 66.6, '#ff8cc6', 1.1)}`]] },
        { id: 'sweater', name: 'Pink knit sweater', parts: [[6, `${TORSO('#ffb6d5')}${SLEEVE_PUFF_LONG('#ffb6d5', '#ff9cc6')}
          <rect x="37.6" y="87.4" width="24.8" height="4.4" rx="1.8" fill="#ff9cc6" ${S(.9)}/>
          <path d="M44 66 Q42.6 72 44 78 Q45.4 84 44 88 M56 66 Q57.4 72 56 78 Q54.6 84 56 88" fill="none" stroke="#ff8cbe" stroke-width="1"/>
          <path d="M45.6 62.6 Q50 66 54.4 62.6" fill="none" stroke="#ff8cbe" stroke-width="1.6"/>${heart(50, 77, .38, '#fff')}`]] },
        { id: 'sailor', name: 'Sailor top', parts: [[6, `${TORSO('#fdfdff')}${SLEEVE_TEE('#fdfdff')}
          ${both(`<path d="M38.4 63.4 C33.6 64 31 68 30.8 73.6 L37.8 73.6" fill="none" stroke="#4a5fb3" stroke-width="1.2"/>`)}
          <path d="M37.8 63.4 Q43 61.4 45 62.2 L50 72 L55 62.2 Q57 61.4 62.2 63.4 L62 70 L50 76.5 L38 70 Z" fill="#4a5fb3" ${S()}/>
          <path d="M39.2 66.4 L50 73.8 L60.8 66.4" fill="none" stroke="#fff" stroke-width=".9"/>${BOW(50, 75.5, '#ff5a7a', 1.2)}`]] },
      ] },
      { key: 'bottom', title: 'a skirt or dress', items: [
        { id: 'ruffle', name: 'Ruffle skirt', parts: [[4, `<path d="M33.4 103.5 L66.6 103.5 L69.6 113 Q50 116 30.4 113 Z" fill="#ff9fc6" ${S()}/>${SCALLOP(113.4, 31, 69, '#fff')}
          <path d="M35.8 95.5 L64.2 95.5 L67 105 Q50 107.5 33 105 Z" fill="#ffaccf" ${S()}/>${SCALLOP(105.4, 33.6, 66.4, '#fff')}
          <path d="M37.4 87.6 L62.6 87.6 L64.6 97 Q50 99 35.4 97 Z" fill="#ffb8d6" ${S()}/>${SCALLOP(97.4, 36, 64, '#fff')}
          ${WAIST('#ff8cbe')}${BOW(50, 88.6, '#fff', .9)}`]] },
        { id: 'plaid', name: 'Plaid skirt', parts: [[4, `<path d="M37.4 87.6 L62.6 87.6 L67.6 108 Q50 110.5 32.4 108 Z" fill="#b2a3d0" ${S()}/>
          <path d="M35.4 95.8 L64.6 95.8 M33.6 102.6 L66.4 102.6" stroke="#7f6fae" stroke-width="1.6"/><path d="M35 98 L65 98" stroke="#fff" stroke-width=".6" opacity=".8"/>
          <path d="M42 88 L39.6 108.6 M46.4 88 L45.4 109.4 M50 88 L50 109.6 M53.6 88 L54.6 109.4 M58 88 L60.4 108.6" stroke="#7f6fae" stroke-width=".9"/>
          ${WAIST('#8d7cbf')}`]] },
        { id: 'pinafore', name: 'Pinafore dress', parts: [[7, `<path d="M37 88 L63 88 L68 111 Q50 114 32 111 Z" fill="#ff8fbe" ${S()}/>${SCALLOP(111.4, 33, 67, '#fff')}
          <rect x="42" y="70" width="16" height="19.4" rx="3.4" fill="#ff8fbe" ${S()}/>
          ${both(`<path d="M43.6 71.4 L41.6 63.4" stroke="${L}" stroke-width="3.6" stroke-linecap="round"/><path d="M43.6 71.4 L41.6 63.4" stroke="#ff8fbe" stroke-width="2.2" stroke-linecap="round"/><circle cx="43.8" cy="72.4" r="1.2" fill="#fff" ${S(.6)}/>`)}
          ${heart(50, 80, .34, '#fff')}<path d="M37.4 92 Q50 94.6 62.6 92" fill="none" stroke="${L}" stroke-width=".7" opacity=".5"/>`]] },
      ] },
      { key: 'shoes', title: 'shoes', items: [
        { id: 'maryjanes', name: 'Mary Janes', parts: [[5, SHOE(`<rect x="39.2" y="123" width="8.8" height="11" rx="3.2" fill="#fff" ${S(.8)}/>
          <path d="M37.2 135 C37 130.6 41 130 43.6 130.2 C47 130.4 50.4 131.4 50.6 135.4 C50.8 138.6 46 139.6 43.4 139.4 C39.6 139.2 37.3 138 37.2 135 Z" fill="#d45a76" ${S()}/>
          <path d="M38.6 131.8 L48.6 131.4" stroke="#b8405e" stroke-width="1.6"/>${BOW(44, 130.6, '#ff9fc6', .55)}<path d="M39.4 135.4 Q41 134 42.6 134.6" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/>`)]] },
        { id: 'boots', name: 'Socks & boots', parts: [[5, SHOE(`<rect x="38.8" y="103" width="10" height="22" rx="4" fill="#fff" ${S(.8)}/>${BOW(43.8, 104, '#4b3a5a', .55)}
          <path d="M38.6 119 L48.8 119 L49.2 131.6 C51 132.6 51.6 135 51 137.6 C47 139.8 40.6 139.6 37.4 137.8 C36.8 135.6 37.4 133.4 38.6 132.4 Z" fill="#8a5a3c" ${S()}/>
          <path d="M41 123 L46.6 123 M41 126.4 L46.6 126.4 M41 129.8 L46.6 129.8" stroke="#e9cfa8" stroke-width=".9"/><path d="M37.2 137.4 Q44 139.8 51.2 137.4" stroke="#5e3a2a" stroke-width="1.6" fill="none"/>`)]] },
        { id: 'pinksneakers', name: 'Pink sneakers', parts: [[5, SHOE(`<path d="M36.8 136 C36.6 131.2 40.4 129.6 43.6 129.8 C47.6 130 50.8 132 51.2 136 L51.2 137.8 Q44 140.4 36.8 137.8 Z" fill="#ffb3d1" ${S()}/>
          <path d="M36.6 136.6 Q44 139 51.4 136.6 L51.4 138.4 Q44 141 36.6 138.4 Z" fill="#fff" ${S(.8)}/><path d="M41.4 131.6 L45 133 M42.4 130.6 L46.2 132" stroke="#fff" stroke-width=".9"/>${heart(47.6, 134.6, .14, '#fff')}`)]] },
      ] },
      { key: 'outer', title: 'a jacket', items: [
        { id: 'cardigan', name: 'Pink cardigan', parts: [[8, `${SLEEVE_PUFF_LONG('#ffc2dc', '#ffaacd')}${PANEL('#ffc2dc', 93)}
          ${both(`<path d="M45.4 62.8 L44.8 93" stroke="#ffaacd" stroke-width="1.6"/><circle cx="43.4" cy="74" r="1" fill="#fff" ${S(.5)}/><circle cx="43.3" cy="81" r="1" fill="#fff" ${S(.5)}/><circle cx="43.2" cy="88" r="1" fill="#fff" ${S(.5)}/>`)}
          ${both(`<rect x="37.4" y="90.2" width="8" height="3.4" rx="1.4" fill="#ffaacd" ${S(.7)}/>`)}`]] },
        { id: 'denimg', name: 'Denim jacket', parts: [[8, `${SLEEVE_LONG('#a9c8f0', '#8fb3e6')}${PANEL('#a9c8f0', 84)}
          ${both(`<path d="M46.2 62.6 L41.2 70.6 L38.6 63.6 Z" fill="#8fb3e6" ${S(.8)}/><rect x="38.6" y="72" width="6" height="4.4" rx="1" fill="#8fb3e6" ${S(.6)}/><path d="M37.8 81.4 L45.4 81.4" stroke="#fff" stroke-width=".6" stroke-dasharray="1 1"/>`)}`]] },
        { id: 'creamcardi', name: 'Cream cardigan', parts: [[8, `${SLEEVE_PUFF_LONG('#fff1d8', '#f3ddb8')}${PANEL('#fff1d8', 93)}
          ${both(`<path d="M45.4 62.8 L44.8 93" stroke="#f3ddb8" stroke-width="1.6"/>${heart(42.8, 74, .13, '#ff8cc6')}${heart(42.7, 81, .13, '#ff8cc6')}${heart(42.6, 88, .13, '#ff8cc6')}`)}`]] },
      ] },
      { key: 'bag', title: 'a bag', items: [
        { id: 'heartbag', name: 'Heart handbag', parts: [[11, `<path d="M65.6 98 Q68.8 87 72.2 98" fill="none" stroke="${L}" stroke-width="2.2"/><path d="M65.6 98 Q68.8 87 72.2 98" fill="none" stroke="#ffd1e6" stroke-width="1"/>
          ${heart(68.9, 104.5, .62, '#ff8cc6')}<path d="M63.8 99.6 Q65 98.4 66.6 98.8" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>${BOW(68.9, 100.6, '#fff', .55)}`]] },
        { id: 'shoulderbag', name: 'Bow shoulder bag', parts: [[11, `<path d="M40.6 63 L66.6 94" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/><path d="M40.6 63 L66.6 94" stroke="#f3e3c3" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="59.6" y="92.4" width="15.6" height="12.6" rx="3.4" fill="#fff5e6" ${S()}/><path d="M59.8 96.6 Q67.4 100.6 75 96.6" fill="none" ${S(.8)}/>${BOW(67.4, 98.6, '#ff8cc6', .8)}`]] },
        { id: 'minibackpack', name: 'Mini backpack', parts: [[1, `<rect x="29" y="66" width="42" height="27" rx="9" fill="#c9b6ff" ${S()}/>`],
          [11, `${both(`<path d="M41.4 63 L42.8 85.6" stroke="${L}" stroke-width="3.6" stroke-linecap="round"/><path d="M41.4 63 L42.8 85.6" stroke="#c9b6ff" stroke-width="2.2" stroke-linecap="round"/>`)}`]] },
      ] },
      { key: 'acc', title: 'an accessory', items: [
        { id: 'beret', name: 'Beret', parts: [[15, `<path d="M27.4 23.4 C29.6 10 46 5.4 60 8 C72.4 10.2 78.6 17 76.4 22.4 C66 26 40 26.4 27.4 23.4 Z" fill="#b8455e" ${S()}/>
          <circle cx="57" cy="7.2" r="2" fill="#b8455e" ${S(.8)}/><path d="M36 15 Q50 9.4 66 12.4" stroke="#d9677e" stroke-width="1.4" fill="none" stroke-linecap="round"/>`]] },
        { id: 'sunhat', name: 'Sun hat', parts: [[15, `<ellipse cx="50" cy="22" rx="33" ry="8.4" fill="#f6dca6" ${S()}/>
          <path d="M33 22 C33 9 41 5.4 50 5.4 C59 5.4 67 9 67 22 Z" fill="#f9e6bd" ${S()}/><path d="M33.2 17.6 Q50 21.2 66.8 17.6 L66.9 21.4 Q50 25 33.1 21.4 Z" fill="#ff8cc6" ${S(.8)}/>
          <circle cx="63" cy="18.4" r="3.2" fill="#fff" ${S(.7)}/><circle cx="63" cy="18.4" r="1.2" fill="#ffd54a"/>`]] },
        { id: 'heartglasses', name: 'Heart glasses', parts: [[14, `${heart(39.5, 43, .5, 'rgba(255,110,170,.6)', L)}${heart(60.5, 43, .5, 'rgba(255,110,170,.6)', L)}
          <path d="M46 40.4 Q50 38.6 54 40.4" fill="none" ${S(1)}/><path d="M28 39 L33.6 39.4 M72 39 L66.4 39.4" ${S(1)}/>`]] },
      ] },
    ],
    boy: [
      { key: 'top', title: 'a top', items: [
        { id: 'hoodie', name: 'Cream hoodie', parts: [[6, `<path d="M40 61.6 Q50 70 60 61.6 Q58 57 50 57.6 Q42 57 40 61.6 Z" fill="#efe2c8" ${S()}/>${TORSO('#fbf1dd')}${SLEEVE_LONG('#fbf1dd', '#efe2c8')}
          <path d="M42 81 L58 81 L60 90 L40 90 Z" fill="#f3e6cc" ${S(.9)}/><path d="M47 63.4 L46.6 72 M53 63.4 L53.4 72" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
          <circle cx="50" cy="73.2" r="3.6" fill="#c98a5a" ${S(.7)}/><circle cx="47.2" cy="70.2" r="1.4" fill="#c98a5a" ${S(.6)}/><circle cx="52.8" cy="70.2" r="1.4" fill="#c98a5a" ${S(.6)}/>
          <circle cx="48.8" cy="72.8" r=".45" fill="#3a2236"/><circle cx="51.2" cy="72.8" r=".45" fill="#3a2236"/><ellipse cx="50" cy="74.4" rx="1.3" ry=".9" fill="#f2c7a0"/>`]] },
        { id: 'plaidshirt', name: 'Plaid shirt', parts: [[6, `${TORSO('#a8c0ec')}${SLEEVE_LONG('#a8c0ec', '#8faae0')}
          <path d="M38 70 L62 70 M38 78 L62 78 M38 86 L62 86" stroke="#5f78bf" stroke-width="1.2"/><path d="M42 63 L42 92 M48 62 L48 93 M54 62 L54 93 M60 63 L60 92" stroke="#5f78bf" stroke-width="1" opacity=".8"/>
          <path d="M44 62.4 L50 68 L56 62.4 L54 60.8 L50 64 L46 60.8 Z" fill="#fff" ${S(.8)}/><path d="M50 68 L50 92" stroke="${L}" stroke-width=".7"/>
          <circle cx="50" cy="73" r=".8" fill="#fff"/><circle cx="50" cy="79" r=".8" fill="#fff"/><circle cx="50" cy="85" r=".8" fill="#fff"/>`]] },
        { id: 'startee', name: 'Star T-shirt', parts: [[6, `${TORSO('#fff')}${SLEEVE_TEE('#fff')}${star(50, 76, 6.2, '#ffd54a')}<path d="M45.6 62.6 Q50 66 54.4 62.6" fill="none" stroke="#9fb6e6" stroke-width="1.4"/>`]] },
      ] },
      { key: 'bottom', title: 'pants', items: [
        { id: 'cargo', name: 'Cargo pants', parts: [[4, `${LEG('#c9b28c', 133)}${WAIST('#b59b70')}
          ${both(`<rect x="36.6" y="103" width="6.6" height="9" rx="1.6" fill="#b89f78" ${S(.8)}/><path d="M36.8 106 L43 106" stroke="${L}" stroke-width=".6"/><rect x="38.4" y="127.6" width="11" height="4" rx="1.4" fill="#b59b70" ${S(.7)}/>`)}`]] },
        { id: 'jeans', name: 'Jeans', parts: [[4, `${LEG('#86aee6', 133)}${WAIST('#6f97d6')}
          ${both(`<path d="M44.4 92 L44.2 126" stroke="#fff" stroke-width=".6" stroke-dasharray="1.2 1.2" opacity=".8"/><rect x="38.4" y="127.4" width="11" height="4.2" rx="1.4" fill="#a9c8f0" ${S(.7)}/><path d="M39 91.6 Q41.6 94 44.4 92.6" fill="none" stroke="#5f84c8" stroke-width=".7"/>`)}`]] },
        { id: 'joggers', name: 'Joggers', parts: [[4, `${LEG('#5f5b6e', 132)}${WAIST('#4b4759')}
          ${both(`<rect x="38.6" y="127" width="10.8" height="5.4" rx="2.2" fill="#4b4759" ${S(.7)}/><path d="M37.8 94 L38.6 126" stroke="#fff" stroke-width="1" opacity=".7"/>`)}
          <path d="M48.4 90.4 L47.4 95 M51.6 90.4 L52.6 95" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>`]] },
      ] },
      { key: 'shoes', title: 'shoes', items: [
        { id: 'navysneakers', name: 'Navy sneakers', parts: [[5, SHOE(`<path d="M36.8 136 C36.6 131.2 40.4 129.6 43.6 129.8 C47.6 130 50.8 132 51.2 136 L51.2 137.8 Q44 140.4 36.8 137.8 Z" fill="#3d4f99" ${S()}/>
          <path d="M36.6 136.6 Q44 139 51.4 136.6 L51.4 138.4 Q44 141 36.6 138.4 Z" fill="#fff" ${S(.8)}/><path d="M41.4 131.6 L45 133 M42.4 130.6 L46.2 132" stroke="#fff" stroke-width=".9"/><path d="M46 134.8 Q48.4 133.6 50 134.6" fill="none" stroke="#fff" stroke-width="1"/>`)]] },
        { id: 'hightops', name: 'Red high-tops', parts: [[5, SHOE(`<path d="M38.4 124 L48.8 124 L49 132 C51 133 51.6 135 51.2 137.6 Q44 140.4 36.8 137.8 C36.4 134.6 37.4 132.6 38.4 131.6 Z" fill="#ef5b6a" ${S()}/>
          <path d="M36.6 136.4 Q44 139 51.4 136.4 L51.4 138.4 Q44 141 36.6 138.4 Z" fill="#fff" ${S(.8)}/><circle cx="43.6" cy="127.6" r="2.2" fill="#fff" ${S(.6)}/>${star(43.6, 127.6, 1.5, '#ef5b6a')}`)]] },
        { id: 'brownboots', name: 'Brown boots', parts: [[5, SHOE(`<path d="M38.6 121 L48.8 121 L49.2 131.6 C51 132.6 51.6 135 51 137.6 C47 139.8 40.6 139.6 37.4 137.8 C36.8 135.6 37.4 133.4 38.6 132.4 Z" fill="#9a6a44" ${S()}/>
          <rect x="38.4" y="120" width="10.6" height="3.6" rx="1.4" fill="#7a5032" ${S(.7)}/><path d="M37.2 137.4 Q44 139.8 51.2 137.4" stroke="#5e3a2a" stroke-width="1.6" fill="none"/>`)]] },
      ] },
      { key: 'outer', title: 'a jacket', items: [
        { id: 'varsity', name: 'Varsity jacket', parts: [[8, `${SLEEVE_LONG('#f4f4fa', null)}${both(`<rect x="27.4" y="88.6" width="7.8" height="5" rx="1.9" fill="#3d4f99" ${S(.8)}/><path d="M27.6 91 L35 91" stroke="#fff" stroke-width=".9"/>`)}
          ${PANEL('#3d4f99', 93)}${both(`<rect x="37.4" y="89.4" width="8" height="3.8" rx="1.2" fill="#3d4f99" ${S(.7)}/><path d="M37.6 91.2 L45.4 91.2" stroke="#fff" stroke-width=".9"/><circle cx="44" cy="70" r=".9" fill="#fff"/><circle cx="43.9" cy="77" r=".9" fill="#fff"/><circle cx="43.8" cy="84" r=".9" fill="#fff"/>`)}
          ${star(40.8, 72, 3.2, '#ffd54a')}`]] },
        { id: 'denimb', name: 'Denim jacket', parts: [[8, `${SLEEVE_LONG('#8fb3e6', '#789fd8')}${PANEL('#8fb3e6', 93)}
          ${both(`<path d="M46.2 62.6 L41.2 70.6 L38.6 63.6 Z" fill="#789fd8" ${S(.8)}/><rect x="38.6" y="72" width="6" height="4.4" rx="1" fill="#789fd8" ${S(.6)}/><path d="M37.8 86 L45.3 86" stroke="#fff" stroke-width=".6" stroke-dasharray="1 1"/>`)}`]] },
        { id: 'zipjacket', name: 'Black zip jacket', parts: [[8, `<path d="M39.4 61.6 Q50 70.6 60.6 61.6 Q58.4 56.4 50 57 Q41.6 56.4 39.4 61.6 Z" fill="#3a3642" ${S()}/>${SLEEVE_LONG('#3a3642', '#2b2832')}${PANEL('#3a3642', 93)}
          ${both(`<path d="M45.4 63 L44.8 93" stroke="#d9d4e4" stroke-width=".9" stroke-dasharray="1.2 .8"/>`)}<path d="M38 80 L44 79.6" stroke="#5a5566" stroke-width=".8"/>`]] },
      ] },
      { key: 'bag', title: 'a bag', items: [
        { id: 'backpack', name: 'Backpack', parts: [[1, `<rect x="28" y="65" width="44" height="30" rx="9" fill="#3d4f99" ${S()}/>`],
          [11, `${both(`<path d="M41.4 63 L42.8 86" stroke="${L}" stroke-width="3.8" stroke-linecap="round"/><path d="M41.4 63 L42.8 86" stroke="#4f63ad" stroke-width="2.4" stroke-linecap="round"/><rect x="40.6" y="77" width="3.6" height="2.6" rx=".8" fill="#ffd54a" ${S(.5)}/>`)}`]] },
        { id: 'messenger', name: 'Messenger bag', parts: [[11, `<path d="M59.4 63 L35 95" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/><path d="M59.4 63 L35 95" stroke="#b07a4c" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="24.6" y="92.6" width="17" height="13" rx="3" fill="#c98a5a" ${S()}/><path d="M24.8 97.4 L41.4 97.4" ${S(.8)}/><rect x="31.4" y="96.4" width="3.4" height="3" rx=".8" fill="#ffd54a" ${S(.5)}/>`]] },
        { id: 'sling', name: 'Sling bag', parts: [[11, `<path d="M39.6 64 L62.4 92.4" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/><path d="M39.6 64 L62.4 92.4" stroke="#55505f" stroke-width="1.6" stroke-linecap="round"/>
          <g transform="rotate(-38 51 78)"><rect x="42" y="73.6" width="18" height="9" rx="4.4" fill="#3a3642" ${S()}/><path d="M43.6 77.8 L58.4 77.8" stroke="#d9d4e4" stroke-width=".8" stroke-dasharray="1.2 .8"/></g>`]] },
      ] },
      { key: 'acc', title: 'an accessory', items: [
        { id: 'cap', name: 'Cap', parts: [[15, `<path d="M26 27 C26 11 37 6.4 50 6.4 C63 6.4 74 11 74 27 Q50 22 26 27 Z" fill="#fff" ${S()}/>
          <path d="M49 25 C60 21.6 74 21.6 82.4 26.8 C76.4 31 62 31 50 30 Z" fill="#3d4f99" ${S()}/>${star(42, 17, 3.6, '#3d4f99')}<circle cx="50" cy="7" r="1.6" fill="#3d4f99" ${S(.6)}/>`]] },
        { id: 'headphones', name: 'Headphones', parts: [[9, `<path d="M35.6 61 C37 71 63 71 64.4 61" fill="none" stroke="${L}" stroke-width="4.6" stroke-linecap="round"/><path d="M35.6 61 C37 71 63 71 64.4 61" fill="none" stroke="#e6ecfa" stroke-width="3" stroke-linecap="round"/>
          ${both(`<ellipse cx="35.4" cy="62" rx="5.2" ry="6.2" fill="#3d4f99" ${S()}/><ellipse cx="35.4" cy="62" rx="3.2" ry="4.2" fill="#a9c8f0"/>`)}${star(35.4, 62, 1.8, '#fff')}`]] },
        { id: 'shades', name: 'Sunglasses', parts: [[14, `${both(`<rect x="32.6" y="37.4" width="13.8" height="10.4" rx="4.6" fill="#2d2a3a" ${S(1)}/><path d="M35 40 L39.4 39.2" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>`)}
          <path d="M46.4 40.6 Q50 39 53.6 40.6" fill="none" ${S(1.2)}/><path d="M27 39.6 L32.8 40.2 M73 39.6 L67.2 40.2" ${S(1.1)}/>`]] },
      ] },
    ],
  };
  const catsFor = g => WARDROBE[g] || WARDROBE.girl;

  // the whole character: body + base clothes + chosen items, sorted back to front
  function kidSVG(look, outfit, viewBox, cls) {
    const cats = catsFor(look.g);
    const parts = bodyParts(SKINS[look.skin] || SKINS[2], look.g, hairOf(look));
    if (!outfit.top) parts.push([3, BASE_TOP + SLEEVE_TEE('#fff') + '<path d="M45.4 63.2 Q50 66.8 54.6 63.2" fill="none" stroke="#e6dcf2" stroke-width="1.2"/>']);
    if (!outfit.bottom) parts.push([2.5, BASE_SHORTS]);
    cats.forEach(c => { const it = outfit[c.key] && c.items.find(i => i.id === outfit[c.key]); if (it) it.parts.forEach(p => parts.push(p)); });
    const body = parts.map((p, i) => [p[0], i, p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(p => p[2]).join('');
    return `<svg class="${cls || 'cl-kid'}" viewBox="${viewBox || VIEW}" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  /* ================= Stylist Sky, the coach ================= */
  const COACH_SVG = Art.chibi({
    skin: '#f3c9a8', hair: '#b79cff', hairStyle: 'long', iris: '#7a4ad0', outfit: '#6fd9c6', collar: '#fff', lashes: true,
    front: `<polygon points="${Art.starPts(45, 15, 4.6, 0.48)}" fill="#ffd54a" stroke="#6b4b8f" stroke-width=".7" stroke-linejoin="round"/>
      <path d="${Art.HEART}" transform="translate(13.6 37) scale(.2)" fill="#ff8cc6" stroke="#6b4b8f" stroke-width="3"/><path d="${Art.HEART}" transform="translate(45.6 37) scale(.2)" fill="#ff8cc6" stroke="#6b4b8f" stroke-width="3"/>`,
  });

  /* ================= Styles (injected once) ================= */
  const CSS = `
  /* the room: pink & lavender for the girl, baby blue for the boy */
  .cl { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size;
    --wall1: #ffe3f1; --wall2: #efe5ff; --gingham: rgba(255, 170, 210, .26); --floor: #ffd6ea; --floor2: #ffe8f3;
    --wd: #f6ecff; --wd-edge: #c9a6f0; --door2: #fbf1ff; --knob: #ff8cc6; --rug: #ffb3d6; --rug2: #ffd8ea; --accent: #f06fb0;
    background: repeating-linear-gradient(0deg, var(--gingham) 0 12px, transparent 12px 24px), repeating-linear-gradient(90deg, var(--gingham) 0 12px, transparent 12px 24px),
      linear-gradient(var(--wall1), var(--wall2)); }
  .cl.boy { --wall1: #e2efff; --wall2: #eceeff; --gingham: rgba(140, 185, 255, .24); --floor: #cfe2ff; --floor2: #e3eeff;
    --wd: #eaf2ff; --wd-edge: #8fb3ea; --door2: #eef5ff; --knob: #5a8fe8; --rug: #9cc4ff; --rug2: #d3e5ff; --accent: #5a8fe8; }
  .cl-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 16%; background: repeating-linear-gradient(90deg, var(--floor) 0 30px, var(--floor2) 30px 60px); box-shadow: 0 -3px 0 #fff; }
  .cl-rug { position: absolute; left: 4%; bottom: 3%; width: 42%; height: 10%; border-radius: 50%; background: var(--rug); box-shadow: inset 0 0 0 4px var(--rug2), inset 0 0 0 6px #fff; }
  .cl-window { position: absolute; left: 44%; top: 10%; width: 16%; aspect-ratio: 4 / 5; max-height: 36%; border-radius: 50% 50% 10px 10px / 34% 34% 10px 10px;
    background: linear-gradient(#bfe3ff, #eef8ff); box-shadow: 0 0 0 4px #fff, 0 4px 12px rgba(150, 100, 200, .22); overflow: hidden; }
  .cl-window::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 4px; margin-left: -2px; background: #fff; }
  .cl-window::after { content: ""; position: absolute; left: 0; right: 0; top: 55%; height: 4px; margin-top: -2px; background: #fff; }
  .cl-deco { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .cl-tw { transform-box: fill-box; transform-origin: center; animation: cl-twinkle-s 2.6s ease-in-out infinite; }
  @keyframes cl-twinkle-s { 0%, 100% { opacity: .35; transform: scale(.6); } 50% { opacity: 1; transform: scale(1); } }

  .cl-wardrobe { position: absolute; right: 5%; bottom: 13%; height: min(70cqh, 60cqw); aspect-ratio: 62 / 100; z-index: 1;
    background: var(--wd); border: 3px solid #fff; border-radius: 18px 18px 8px 8px; box-shadow: inset 0 0 0 2px var(--wd-edge), 0 8px 16px rgba(150, 100, 200, .25); perspective: 500px; }
  .cl-wardrobe::before { content: ""; position: absolute; left: -3px; right: -3px; top: -9%; height: 10%; background: var(--wd); border: 3px solid #fff; border-bottom: 0;
    border-radius: 50% 50% 0 0 / 100% 100% 0 0; box-shadow: inset 0 2px 0 0 var(--wd-edge); }
  .cl-wardrobe::after { content: ""; position: absolute; left: 10%; right: 10%; bottom: -6%; height: 5%; border-radius: 0 0 6px 6px;
    background: linear-gradient(90deg, var(--wd-edge) 0 12%, transparent 12% 88%, var(--wd-edge) 88%); }
  .cl-inside { position: absolute; inset: 6% 6% 5%; background: #fff6fb; border-radius: 10px; overflow: hidden; }
  .cl-rail { position: absolute; left: 6%; right: 6%; top: 10%; height: 3%; border-radius: 999px; background: #d9cde8; }
  .cl-hang { position: absolute; top: 12%; width: 18%; height: 44%; border-radius: 10px 10px 4px 4px; box-shadow: inset 0 -6px 0 rgba(0, 0, 0, .07); }
  .cl-door { position: absolute; top: 6%; bottom: 5%; width: 44%; border-radius: 12px; background: linear-gradient(#fff, var(--door2));
    box-shadow: inset 0 0 0 2px var(--wd-edge), inset 0 0 0 6px #fff, inset 0 0 0 7.5px var(--wd-edge); transition: transform .7s cubic-bezier(.3, .9, .3, 1); }
  .cl-door::after { content: ""; position: absolute; top: 50%; width: 11%; aspect-ratio: 1; border-radius: 50%; background: var(--knob); box-shadow: 0 0 0 2px #fff; }
  .cl-door.l { left: 6%; transform-origin: 0 50%; } .cl-door.l::after { right: 10%; }
  .cl-door.r { right: 6%; transform-origin: 100% 50%; } .cl-door.r::after { left: 10%; }
  .cl-wardrobe.open .cl-door.l { transform: rotateY(-78deg); }
  .cl-wardrobe.open .cl-door.r { transform: rotateY(78deg); }
  .cl-wardrobe.rattle { animation: cl-rattle .45s; }
  @keyframes cl-rattle { 25% { transform: translateX(-3px) rotate(-1deg); } 50% { transform: translateX(3px) rotate(1deg); } 75% { transform: translateX(-2px); } }

  .cl-char { position: absolute; left: 5%; bottom: 4%; height: min(84cqh, 60cqw); aspect-ratio: 100 / 144; z-index: 2; transition: left 1.1s ease-in-out, transform 1.1s ease-in-out; }
  .cl-char .cl-kid { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 4px 5px rgba(150, 100, 200, .3)); }
  .cl-char.shrug .cl-kid { animation: cl-shrug .7s ease-in-out; transform-origin: 50% 100%; }
  @keyframes cl-shrug { 20%, 60% { transform: translateY(-3%) scaleX(1.04); } 40% { transform: translateY(0); } }
  .cl-q { position: absolute; left: 78%; top: -2%; font: 900 clamp(14px, 10cqh, 30px) var(--display); color: var(--accent); -webkit-text-stroke: 4px #fff; paint-order: stroke fill; opacity: 0; }
  .cl-char.shrug .cl-q { animation: cl-q .9s ease-out; }
  @keyframes cl-q { 20%, 70% { opacity: 1; transform: translateY(-6px); } 100% { opacity: 0; transform: translateY(-14px); } }
  .cl-char.newitem .cl-kid { animation: cl-new .5s cubic-bezier(.3, 1.6, .5, 1); }
  @keyframes cl-new { 40% { transform: scale(1.06); filter: brightness(1.12); } }
  .cl-tile-art { border-radius: 14px; background: repeating-linear-gradient(0deg, rgba(255, 170, 210, .18) 0 8px, transparent 8px 16px), repeating-linear-gradient(90deg, rgba(255, 170, 210, .18) 0 8px, transparent 8px 16px), #fff7fb; }
  .cl-tile-art.boy { background: repeating-linear-gradient(0deg, rgba(140, 185, 255, .2) 0 8px, transparent 8px 16px), repeating-linear-gradient(90deg, rgba(140, 185, 255, .2) 0 8px, transparent 8px 16px), #f5f9ff; }

  .cl-dim { position: absolute; inset: 0; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .8s;
    background: radial-gradient(ellipse 30% 75% at 50% 60%, transparent 55%, rgba(90, 50, 140, .5) 100%); }
  .cl-beam { position: absolute; left: 50%; top: -5%; width: 46%; height: 100%; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .8s;
    transform: translateX(-50%); background: linear-gradient(rgba(255, 250, 220, .75), rgba(255, 240, 250, .15)); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); }
  .cl.runway .cl-dim, .cl.runway .cl-beam { opacity: 1; }
  .cl.runway .cl-char { left: 50%; transform: translateX(-50%); z-index: 4; }
  .cl.spot .cl-beam { opacity: .7; }
  .cl-fx { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
  .cl-spark { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; background: #ffe27a;
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); animation: cl-twinkle 1.2s ease-in-out infinite; }
  .cl-spark:nth-child(3n) { background: #ffb3d6; } .cl-spark:nth-child(3n+1) { background: #fff; }
  @keyframes cl-twinkle { 0%, 100% { transform: scale(.3); opacity: .2; } 50% { transform: scale(1); opacity: 1; } }
  .cl-msg { position: absolute; left: 50%; top: 4%; z-index: 6; width: max-content; max-width: 92%; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -8px) scale(.7); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .3s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25; font-size: clamp(10px, min(3.8cqw, 8cqh), 18px);
    color: #4b2d6b; background: #fff; box-shadow: 0 6px 16px rgba(150, 100, 200, .35); }
  .cl-msg.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
  .cl-msg.low { top: auto; bottom: 3%; }
  .cl-msg.win { color: #fff; background: linear-gradient(180deg, #ffb0da, #f46fb4); text-shadow: 0 1px 0 rgba(150, 30, 90, .35); font-size: clamp(12px, min(5.5cqw, 10cqh), 26px); white-space: nowrap; }
  .cl.boy .cl-msg.win { background: linear-gradient(180deg, #b7d4ff, #5a8fe8); text-shadow: 0 1px 0 rgba(30, 60, 150, .35); }

  /* character setup screen */
  .cl-setup { padding: 22px 22px 24px; max-width: 760px; margin: 0 auto; }
  .cl-setup-title { margin: 0 0 16px; font-size: clamp(28px, 5vw, 40px); }
  .cl-setup-grid { display: grid; grid-template-columns: minmax(170px, 250px) 1fr; gap: 26px; align-items: center; }
  .cl-setup-preview { height: 320px; display: flex; justify-content: center; align-items: flex-end; padding: 10px; border-radius: 22px; border: 3px solid #fff;
    background: repeating-linear-gradient(0deg, rgba(255, 170, 210, .25) 0 12px, transparent 12px 24px), repeating-linear-gradient(90deg, rgba(255, 170, 210, .25) 0 12px, transparent 12px 24px), linear-gradient(#ffe3f1 0 84%, #ffd6ea 84%);
    box-shadow: inset 0 0 0 2px #f5dcef, 0 8px 18px rgba(150, 100, 200, .2); }
  .cl-setup-preview.boy { background: repeating-linear-gradient(0deg, rgba(140, 185, 255, .24) 0 12px, transparent 12px 24px), repeating-linear-gradient(90deg, rgba(140, 185, 255, .24) 0 12px, transparent 12px 24px), linear-gradient(#e2efff 0 84%, #cfe2ff 84%); }
  .cl-setup-preview svg { height: 100%; width: auto; filter: drop-shadow(0 4px 5px rgba(150, 100, 200, .3)); }
  .cl-setup-label { margin: 0 0 8px; display: inline-block; }
  .cl-setup-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
  .cl-swatches { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
  .cl-sw { width: 42px; height: 42px; border: 3px solid #fff; border-radius: 50%; background: var(--c); box-shadow: 0 3px 8px rgba(150, 100, 200, .3); cursor: pointer; transition: transform .15s; }
  .cl-sw:hover { transform: scale(1.08); }
  .cl-sw[aria-pressed="true"] { box-shadow: 0 0 0 3px #ff8cc6, 0 3px 8px rgba(150, 100, 200, .3); transform: scale(1.1); }
  .cl-sw:focus-visible { outline: 3px solid #b79cff; outline-offset: 4px; }
  .cl-setup .btn[aria-pressed="false"] { color: var(--ink); text-shadow: none; background: linear-gradient(180deg, #fff, #f4ecff); box-shadow: 0 3px 0 #d9c8f5; }
  .cl-setup .btn[data-g="boy"][aria-pressed="true"] { background: linear-gradient(180deg, #b7d4ff, #5a8fe8); box-shadow: 0 4px 0 #3c6cc4, 0 8px 16px rgba(60, 108, 196, .3); }
  .cl-setup .btn[data-g="girl"][aria-pressed="true"] { background: linear-gradient(180deg, #ffb0da, #f46fb4); box-shadow: 0 4px 0 #c94d8f, 0 8px 16px rgba(201, 77, 143, .3); }
  .cl-setup-note { color: var(--muted); font-size: 14px; font-weight: 600; margin: 0 0 16px; }
  .is-compact .cl-setup-grid { grid-template-columns: 1fr; }
  .is-compact .cl-setup-preview { height: 240px; }
  [data-device="phone"] .cl-setup { padding: 18px 16px 20px; }
  [data-device="phone"] .cl-setup-title { font-size: 28px; }

  /* the whole page becomes a pastel bedroom while this theme is playing */
  body[data-theme="closet"]:not([data-screen="home"]) .sky {
    background: repeating-linear-gradient(0deg, rgba(255, 255, 255, .4) 0 16px, transparent 16px 32px), repeating-linear-gradient(90deg, rgba(255, 255, 255, .4) 0 16px, transparent 16px 32px),
      linear-gradient(170deg, #ffdcee, #efe4ff 50%, #dfeeff); }
  body[data-theme="closet"][data-look="boy"]:not([data-screen="home"]) .sky {
    background: repeating-linear-gradient(0deg, rgba(255, 255, 255, .45) 0 16px, transparent 16px 32px), repeating-linear-gradient(90deg, rgba(255, 255, 255, .45) 0 16px, transparent 16px 32px),
      linear-gradient(170deg, #dcebff, #e8eaff 50%, #f1e6ff); }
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
  const HANG = { girl: ['#ffb6d5', '#fffaf3', '#c9b6ff', '#ff8fbe', '#a9c8f0'], boy: ['#3d4f99', '#fbf1dd', '#a8c0ec', '#c9b28c', '#3a3642'] };
  function sceneHTML(outfit, who) {
    const g = (who || look).g;
    const hangers = HANG[g].map((c, i) => `<i class="cl-hang" style="left:${6 + i * 18}%;background:${c}"></i>`).join('');
    let tw = '';
    [[10, 14, 3.4], [36, 8, 2.4], [70, 10, 3], [92, 30, 2.6], [8, 50, 2.2]].forEach(([x, y, r], i) => { tw += `<path class="cl-tw" style="animation-delay:${(i * 0.5).toFixed(1)}s" d="${Art.sparklePath(x, y, r)}" fill="#fff" stroke="#ffd1e8" stroke-width=".4"/>`; });
    return `<div class="cl ${g}" role="img" aria-label="A bedroom with a big wardrobe and your character">
      <svg class="cl-deco" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${tw}</svg>
      <div class="cl-window"></div><div class="cl-floor"></div><div class="cl-rug"></div>
      <div class="cl-wardrobe"><div class="cl-inside"><i class="cl-rail"></i>${hangers}</div><div class="cl-door l"></div><div class="cl-door r"></div></div>
      <div class="cl-beam"></div><div class="cl-dim"></div>
      <div class="cl-char">${kidSVG(who || look, outfit)}<span class="cl-q" aria-hidden="true">?</span></div>
      <div class="cl-fx"></div>
      <div class="cl-msg" aria-live="polite"></div>
    </div>`;
  }

  let host = null, outfit = {}, count = 0, timers = [];
  const PICKER = root.TrigPicker;
  const $ = s => host && host.querySelector(s);
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };

  function redraw(bump) {
    const ch = $('.cl-char');
    if (!ch) return;
    ch.querySelector('svg').outerHTML = kidSVG(look, outfit);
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

  /* ---------- the closet: three choices in the shared picker (themes/picker.js) ---------- */
  // each tile shows the student's own character wearing that option
  function openCloset(catIndex) {
    const cats = catsFor(look.g), cat = cats[catIndex];
    if (!cat) return;
    $('.cl-wardrobe').classList.add('open');
    PICKER.open({
      title: `The closet is open! Pick ${cat.title}`, accent: look.g === 'boy' ? '#5a8fe8' : '#f06fb0',
      items: cat.items.map(it => ({ name: it.name, html: kidSVG(look, Object.assign({}, outfit, { [cat.key]: it.id }), BOX[cat.key], `cl-tile-art ${look.g}`) })),
      onPick: i => choose(cat, i, catIndex === cats.length - 1),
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

    coach: { name: 'Stylist Sky', html: () => `<span class="coach-art">${COACH_SVG}</span>`, voice: VOICE },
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
