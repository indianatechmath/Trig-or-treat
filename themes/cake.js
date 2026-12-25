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
 * Drawn in a soft, cute pastel style. All artwork is original inline SVG,
 * all sound is Web Audio, and the theme injects its own CSS, so this one
 * file is the whole theme.
 */
(function (root) {
  'use strict';
  const SFX = root.Sfx, Art = root.Art;
  const VOICE = { pitch: 1.35, rate: 1.0 };
  const STEPS_N = 6;
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ================= Geometry helpers ================= */
  // the cake is an upright cylinder: top ellipse centre (100, 90), bottom (100, 166), radii 50 × 12
  const CX = 100, TY = 90, BY = 166, RX = 50, RY = 12;
  const f1 = v => (+v).toFixed(1);
  const front = (cy, x, rx = RX, ry = RY) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - CX) / rx) ** 2));
  const back = (cy, x, rx = RX, ry = RY) => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - CX) / rx) ** 2));
  const at = (x, y, inner, cls, i, s) => `<g transform="translate(${f1(x)} ${f1(y)})${s ? ` scale(${s})` : ''}"><g class="${cls}" style="--i:${i}">${inner}</g></g>`;
  const LINE = '#c2718f';                    // soft outline colour for the cake
  const OL = (w = 1.3, c = LINE) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // one clean outline round a group of overlapping shapes: stroke them all, then fill them again on top
  const OUT = (shapes, fill, w = 2.6, c = LINE) => `<g fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
  // a strip down the front of the cake between x1 and x2, from the top rim (ty) to the bottom rim (by)
  function band(x1, x2, ty, by, rx = RX, ry = RY) {
    const pts = [];
    for (let k = 0; k <= 10; k++) { const x = x1 + (x2 - x1) * k / 10; pts.push(`${f1(x)} ${f1(front(ty, x, rx, ry))}`); }
    for (let k = 10; k >= 0; k--) { const x = x1 + (x2 - x1) * k / 10; pts.push(`${f1(x)} ${f1(front(by, x, rx, ry))}`); }
    return `M${pts.join(' L')} Z`;
  }
  const side = (rx, ry, ty, by) => `M${CX - rx} ${ty} L${CX - rx} ${by} A${rx} ${ry} 0 0 0 ${CX + rx} ${by} L${CX + rx} ${ty} Z`;

  /* ================= The cake and its stand ================= */
  const BOW = `<g transform="translate(100 189)">
    <path d="M-2 1 L-7.5 11 L-3.6 10 L-2 13.4 Z M2 1 L7.5 11 L3.6 10 L2 13.4 Z" fill="#ff9fcf" ${OL(1)}/>
    <path d="M0 0 C-6 -8.5 -15.5 -6.5 -14.5 0 C-13.5 6 -6 6 0 0 Z M0 0 C6 -8.5 15.5 -6.5 14.5 0 C13.5 6 6 6 0 0 Z" fill="#ffb8dc" ${OL(1.1)}/>
    <path d="M-3.4 -1.2 C-7 -4.4 -10.4 -3.4 -11.4 -1 M3.4 -1.2 C7 -4.4 10.4 -3.4 11.4 -1" fill="none" stroke="#ff8cc6" stroke-width=".9" stroke-linecap="round"/>
    <ellipse rx="3.6" ry="3.2" fill="#ff8cc6" ${OL(1)}/><ellipse cx="-1" cy="-1.1" rx="1.1" ry=".7" fill="#fff" opacity=".85"/></g>`;
  const STAND = (() => {
    let sc = '';
    for (let x = 30; x <= 170.1; x += 7.8) sc += `<circle cx="${f1(x)}" cy="${f1(front(171, x, 73, 12.5))}" r="3.4"/>`;
    return `
    <ellipse cx="100" cy="204" rx="30" ry="6.2" fill="#fff" ${OL()}/>
    <path d="M91 178 L109 178 C108 189 105 195 114 201.5 L86 201.5 C95 195 92 189 91 178 Z" fill="#fff" ${OL()}/>
    <path d="M104.5 182 C104 190 102.5 195 108 200" fill="none" stroke="#f3dbe8" stroke-width="2" stroke-linecap="round"/>
    ${OUT(sc, '#fff', 2.4)}
    <ellipse cx="100" cy="171" rx="74" ry="12.5" fill="#fbe9f3" ${OL()}/>
    <ellipse cx="100" cy="168" rx="74" ry="11.5" fill="#fff" ${OL()}/>
    <ellipse cx="72" cy="163.5" rx="20" ry="2.4" fill="#ffe3f0"/>
    ${BOW}`;
  })();
  const SPONGE = `
    <path d="${side(RX, RY, TY, BY)}" fill="#f8dba4"/>
    <path d="${band(50, 150, 114, 119)}" fill="#fff6e6"/>
    <path d="${band(50, 150, 136, 142)}" fill="#ff9fc4"/>
    <path d="${band(133, 150, TY, BY)}" fill="#e9bf7c" opacity=".5"/>
    <path d="${band(55, 60, TY + 3, BY - 3)}" fill="#fff" opacity=".35"/>
    <path d="${side(RX, RY, TY, BY)}" fill="none" ${OL()}/>
    <ellipse cx="100" cy="${TY}" rx="${RX}" ry="${RY}" fill="#f2c47f" ${OL()}/>
    <ellipse cx="88" cy="${TY - 3}" rx="22" ry="3.4" fill="#fff" opacity=".35"/>`;

  // 1 — frosting, with soft-serve cream swirls round the top rim and the bottom
  const frostingSVG = (sideC, shade, top) => `
    <path d="${side(51.5, 12.6, TY, BY + .5)}" fill="${sideC}"/>
    <path d="${band(132, 151.5, TY, BY + .5, 51.5, 12.6)}" fill="${shade}"/>
    <path d="${band(56, 62, TY + 5, BY - 4, 51.5, 12.6)}" fill="#fff" opacity=".5"/>
    <path d="${side(51.5, 12.6, TY, BY + .5)}" fill="none" ${OL()}/>
    <ellipse cx="100" cy="${TY}" rx="51.5" ry="12.6" fill="${top}" ${OL()}/>
    <ellipse cx="86" cy="${TY - 3.5}" rx="22" ry="3.4" fill="#fff" opacity=".55"/>`;
  function dollop(fill, swirl) {
    const sh = `<ellipse cy="-1.2" rx="7" ry="3.6"/><ellipse cy="-4.8" rx="5.6" ry="3.1"/><ellipse cy="-7.8" rx="3.9" ry="2.5"/><path d="M-2.4 -9 C-1.6 -12 .2 -13.6 1.6 -13.2 C.6 -12 1.6 -10.6 2.4 -9 Z"/>`;
    return `${OUT(sh, fill, 2.2)}
      <path d="M-5.4 -2.6 Q0 .4 5.4 -2.6 M-3.9 -6.2 Q0 -3.9 3.9 -6.2 M-2.4 -9.2 Q0 -7.8 2.2 -9.2" fill="none" stroke="${swirl}" stroke-width="1" stroke-linecap="round"/>
      <ellipse cx="-3.4" cy="-5.6" rx="1.3" ry=".8" fill="#fff"/><circle cx="-4.4" cy="-2" r=".75" fill="#fff"/>`;
  }
  // which = 'back' (back of the rim + the bottom row) or 'front' (front of the rim, drawn later)
  function creamTrim(fill, swirl, which) {
    let s = '', i = which === 'front' ? 14 : 0;
    const rim = [];
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6 + Math.PI / 12; rim.push([CX + Math.cos(t) * 45, TY + 1 + Math.sin(t) * 9.6, Math.sin(t) > 0]); }
    rim.filter(r => r[2] === (which === 'front')).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { s += at(x, y, dollop(fill, swirl), 'ck-pop', i++, 0.95); });
    if (which === 'back') for (let x = 53; x <= 147.1; x += 7.8) s += at(x, front(BY, x) + 2.2, dollop(fill, swirl), 'ck-pop', i++, 0.62);
    return s;
  }
  const frosting = (name, sideC, shade, top, cream, swirl) => ({ name,
    a: () => frostingSVG(sideC, shade, top), b: () => creamTrim(cream, swirl, 'back'), c: () => creamTrim(cream, swirl, 'front') });

  // 2 — a glossy drip over the top and down the sides
  function dripSVG(c, hi) {
    const rx = 52.5, ry = 13.2, L = [9, 16, 7, 21, 11, 6, 18, 9, 24, 8, 14, 6, 19, 10];
    let sh = `<ellipse cx="100" cy="${TY}" rx="${rx}" ry="${ry}"/><path d="${band(CX - rx, CX + rx, TY, TY + 6, rx, ry)}"/>`, shine = '', k = 0;
    for (let x = 53.5; x <= 146.6; x += 7.15, k++) {
      const y = front(TY, x, rx, ry) + 4, len = L[k % L.length] * (1 - 0.55 * ((x - CX) / rx) ** 4), w = 2.7;
      sh += `<rect x="${f1(x - w)}" y="${f1(y - 2)}" width="${2 * w}" height="${f1(len)}"/><circle cx="${f1(x)}" cy="${f1(y + len - 2)}" r="${w + 0.5}"/>`;
      if (k % 3 === 1 && len > 8) shine += `<path d="M${f1(x - 1.1)} ${f1(y + 1)} L${f1(x - 1.1)} ${f1(y + len - 4)}" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`;
    }
    return `${OUT(sh, c, 2.6)}${shine}<ellipse cx="84" cy="${TY - 4}" rx="24" ry="3.8" fill="${hi}"/><ellipse cx="68" cy="${TY - 2.5}" rx="3" ry="1.3" fill="#fff" opacity=".85"/>`;
  }

  // 3 — fruit: a pile on top (a) and a row round the bottom of the cake (b)
  const STRAWBERRY = `<path d="M0 -6 C6.6 -7 8.4 .5 0 8.4 C-8.4 .5 -6.6 -7 0 -6 Z" fill="#ff4d6d" ${OL(1, '#c2344f')}/>
    ${[[-3, -2], [0, -3.2], [3, -2], [-1.6, 1], [1.6, 1], [0, 4], [-4, 1.4], [4, 1.4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".5" ry=".75" fill="#ffe680"/>`).join('')}
    <path d="M-5.6 -5.6 L-2.2 -5.4 L-1.2 -8.6 L.6 -6 L3.6 -8 L3.2 -5.2 L6 -5 L1.6 -3.4 L0 -4.2 L-1.8 -3.4 Z" fill="#5cc96b" ${OL(.7, '#3b9a4c')}/>
    <ellipse cx="-3" cy="-1.4" rx="1.7" ry=".9" fill="#fff" opacity=".8" transform="rotate(-35 -3 -1.4)"/>`;
  const HALF = `<path d="M0 -9 C-8.5 1 -7 9.5 0 9 C7 9.5 8.5 1 0 -9 Z" fill="#ff4d6d" ${OL(1, '#c2344f')}/>
    <path d="M0 -5.4 C-5 1.4 -4.4 6.4 0 6.2 C4.4 6.4 5 1.4 0 -5.4 Z" fill="#ffd3dc"/>
    <path d="M0 -3 L0 4.4" stroke="#ff8aa2" stroke-width="1.1" stroke-linecap="round"/>
    <ellipse cx="-4.2" cy="2" rx=".9" ry="1.8" fill="#fff" opacity=".6"/>`;
  const BLUEBERRY = `<circle r="3.8" fill="#5b6ee6" ${OL(.9, '#36409a')}/><path d="M-1.3 -1.8 L0 -1 L1.3 -1.8 L1 -.3 L0 .2 L-1 -.3 Z" fill="#2f3a8f"/><circle cx="-1.7" cy="1" r=".9" fill="#c4ccff"/>`;
  const RASPBERRY = (() => {
    const pts = [[0, -4.6], [-3, -2.6], [3, -2.6], [-4, .9], [0, -.6], [4, .9], [-2, 3.8], [2, 3.8]];
    return OUT(pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join(''), '#ff4f86', 1.8, '#c23463')
      + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="none" stroke="#e8366f" stroke-width=".5"/><circle cx="${x - 0.8}" cy="${y - 0.8}" r=".55" fill="#fff" opacity=".8"/>`).join('');
  })();
  const CHERRY = `<path d="M0 -3 Q1.5 -9 5 -11" stroke="#4fae5c" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle r="4" fill="#e8304e" ${OL(.9, '#a8233a')}/><circle cx="-1.3" cy="-1.4" r="1.2" fill="#ffb0bc"/>`;
  const KIWI = `<circle r="6.6" fill="#9a7444" ${OL(.9, '#6f5230')}/><circle r="5.6" fill="#86cc45"/><circle r="4.2" fill="#b4e46a"/><ellipse rx="1.9" ry="1.6" fill="#f6fde0"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const a = k * 36; return `<ellipse cx="${f1(Math.cos(a * Math.PI / 180) * 2.9)}" cy="${f1(Math.sin(a * Math.PI / 180) * 2.9)}" rx=".7" ry=".38" transform="rotate(${a} ${f1(Math.cos(a * Math.PI / 180) * 2.9)} ${f1(Math.sin(a * Math.PI / 180) * 2.9)})" fill="#2d3a1a"/>`; }).join('')}
    <ellipse cx="-2.6" cy="-3.2" rx="1.6" ry=".8" fill="#fff" opacity=".55" transform="rotate(-30 -2.6 -3.2)"/>`;
  const ORANGE = `<path d="M-6.6 0 A6.6 6.6 0 0 1 6.6 0 Z" fill="#ff9a1f" ${OL(.9, '#d9761a')}/><path d="M-5.3 0 A5.3 5.3 0 0 1 5.3 0 Z" fill="#ffd27a"/>
    <path d="M0 0 L0 -5 M0 0 L-3.7 -3.7 M0 0 L3.7 -3.7" stroke="#ffad3b" stroke-width=".9" stroke-linecap="round"/><ellipse cx="-3" cy="-4.4" rx="1.2" ry=".6" fill="#fff" opacity=".7"/>`;
  const fruitSVG = list => list.map(([x, y, s, k], i) => at(x, y, s, 'ck-drop', i, k)).join('');
  // a row of fruit standing round the front of the cake (narrower towards the edges, for depth)
  function ring(items, cy, s) {
    let out = '', i = 0;
    for (let x = 57; x <= 143.1; x += 10.75, i++) {
      const u = (x - CX) / RX, sx = 0.45 + 0.55 * Math.sqrt(1 - u * u);
      out += at(x, front(cy, x), `<g transform="scale(${f1(sx * s)} ${s})">${items[i % items.length]}</g>`, 'ck-pop', i);
    }
    return out;
  }

  // 4 — toppings: on the sides (a), on top behind the friend (b), on the front of the top (c)
  const RAINBOW = ['#ff5a6e', '#ffb020', '#ffe14d', '#5fd36a', '#4fb3ff', '#a77bff', '#ff7fd0'];
  const CANDY = ['#ffd54a', '#ff8cc6', '#b79cff', '#8fe3c8'];
  function scatter(colors, shape, where) {
    let s = '', seed = where === 'top' ? 29 : 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = where === 'top' ? 26 : shape === 'candy' ? 18 : 44;
    for (let i = 0; i < n; i++) {
      let x, y;
      if (where === 'top') { const t = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.8; x = CX + Math.cos(t) * 42 * r; y = TY + Math.sin(t) * 9 * r; }
      else { x = 57 + rnd() * 86; const top = front(TY, x) + 16, bot = front(BY, x) - 12; y = top + rnd() * (bot - top); }
      const c = colors[i % colors.length], a = Math.round(rnd() * 180);
      let bit;
      if (shape === 'candy') bit = i % 2 ? `<polygon points="${Art.starPts(0, 0, 2.8, 0.5)}" fill="${c}" stroke="#fff" stroke-width=".6" stroke-linejoin="round"/>`
        : `<path d="${Art.HEART}" transform="translate(-2.6 -2.6) scale(.22)" fill="${c}" stroke="#fff" stroke-width="2.6"/>`;
      else bit = `<rect x="-2.3" y="-.8" width="4.6" height="1.6" rx=".8" fill="${c}" transform="rotate(${a})"/>`;
      s += `<g transform="translate(${f1(x)} ${f1(y)})"><g class="ck-pop" style="--i:${i % 14}">${bit}</g></g>`;
    }
    return s;
  }
  const PEARLS = () => { let s = '', i = 0; for (let x = 56; x <= 144.1; x += 5.5, i++) s += at(x, front(126, x), `<circle r="1.9" fill="#fff" ${OL(.7)}/><circle cx="-.6" cy="-.6" r=".6" fill="#ffd1e8"/>`, 'ck-pop', i % 14); return s; };
  const MACARON = c => OUT(`<ellipse cy="2.6" rx="7.6" ry="3"/><ellipse cy="-2.2" rx="7.6" ry="3.6"/>`, c, 2.2)
    + `<rect x="-6.8" y="-.9" width="13.6" height="2.8" rx="1.4" fill="#fff8ee" ${OL(.8)}/><ellipse cx="-2.6" cy="-3.6" rx="2.6" ry="1" fill="#fff" opacity=".75"/>`;
  const WAFER = `<rect x="-2.4" y="-34" width="4.8" height="34" rx="2.4" fill="#b06e3e" ${OL(.9, '#7a4626')}/>
    ${[0, 1, 2, 3, 4, 5, 6].map(k => `<path d="M-1.8 ${-29 + k * 4} L1.8 ${-32 + k * 4}" stroke="#f0c98e" stroke-width="1.2" stroke-linecap="round"/>`).join('')}`;
  const LOLLI = `<rect x="-1.1" y="-26" width="2.2" height="26" rx="1.1" fill="#fff" ${OL(.8)}/>
    <circle cy="-32" r="8" fill="#ffb3d9" ${OL(1.2)}/>
    <path d="M-.8 -32 a.8 .8 0 0 1 1.6 0 a1.6 1.6 0 0 1 -3.2 0 a2.4 2.4 0 0 1 4.8 0 a3.2 3.2 0 0 1 -6.4 0 a4 4 0 0 1 8 0 a4.8 4.8 0 0 1 -9.6 0 a5.6 5.6 0 0 1 11.2 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="-3.6" cy="-36" rx="1.8" ry="1" fill="#fff" opacity=".8" transform="rotate(-30 -3.6 -36)"/>`;
  const HEART_CANDY = `<path d="${Art.HEART}" transform="translate(-6 -6) scale(.5)" fill="#ff8cc6" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="-2.6" cy="-2.6" rx="1.6" ry=".9" fill="#fff" opacity=".85" transform="rotate(-35 -2.6 -2.6)"/>`;
  const STAR_CANDY = `<polygon points="${Art.starPts(0, 0, 7, 0.52)}" fill="#ffe066" stroke="#e0a32e" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="-1.7" cy="-.3" r=".6" fill="#3a2548"/><circle cx="1.7" cy="-.3" r=".6" fill="#3a2548"/><path d="M-.9 1.1 Q0 2 .9 1.1" fill="none" stroke="#3a2548" stroke-width=".6" stroke-linecap="round"/>
    <ellipse cx="-2.9" cy=".9" rx=".9" ry=".5" fill="#ff9fb8" opacity=".8"/><ellipse cx="2.9" cy=".9" rx=".9" ry=".5" fill="#ff9fb8" opacity=".8"/>`;

  // 5 — a cute friend sitting on top
  const FACE = (y, o = {}) => {
    const eye = x => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2" fill="#3a2548"/><circle cx="${x + 0.5}" cy="${y - 0.7}" r=".65" fill="#fff"/>`;
    const right = o.wink ? `<path d="M3.7 ${y + 0.4} Q5.4 ${y - 1.8} 7.1 ${y + 0.4}" fill="none" stroke="#3a2548" stroke-width="1" stroke-linecap="round"/>` : eye(5.4);
    const my = y + (o.my || 3);
    return `${eye(-5.4)}${right}
      <ellipse cx="-8.6" cy="${y + 3}" rx="2.6" ry="1.5" fill="#ff8fb0" opacity=".65"/><ellipse cx="8.6" cy="${y + 3}" rx="2.6" ry="1.5" fill="#ff8fb0" opacity=".65"/>
      ${o.noMouth ? '' : `<path d="M-2.2 ${my} Q-1.1 ${my + 1.4} 0 ${my} Q1.1 ${my + 1.4} 2.2 ${my}" fill="none" stroke="#3a2548" stroke-width=".85" stroke-linecap="round"/>`}`;
  };
  const friend = inner => `<g transform="translate(100 86)"><g class="ck-drop" style="--i:0">${inner}</g></g>`;
  const FRIENDS = {
    bunny: friend(`
      <ellipse cx="-5.5" cy="-33" rx="4.6" ry="12" transform="rotate(-12 -5.5 -33)" fill="#fff" ${OL()}/><ellipse cx="-5.5" cy="-32" rx="2.2" ry="8.4" transform="rotate(-12 -5.5 -33)" fill="#ffc6de"/>
      <ellipse cx="5.5" cy="-33" rx="4.6" ry="12" transform="rotate(12 5.5 -33)" fill="#fff" ${OL()}/><ellipse cx="5.5" cy="-32" rx="2.2" ry="8.4" transform="rotate(12 5.5 -33)" fill="#ffc6de"/>
      <ellipse cy="-4" rx="12" ry="8.5" fill="#fff" ${OL()}/>
      <ellipse cx="-5" cy="1.5" rx="3" ry="2.2" fill="#fff" ${OL(1)}/><ellipse cx="5" cy="1.5" rx="3" ry="2.2" fill="#fff" ${OL(1)}/>
      <ellipse cy="-17" rx="14" ry="12.5" fill="#fff" ${OL()}/>${FACE(-17.5, { my: 3.4 })}
      <ellipse cy="-15.3" rx="1.1" ry=".75" fill="#ff8cc6"/>`),
    bear: friend(`
      <circle cx="-10" cy="-27" r="5" fill="#c98a5a" ${OL()}/><circle cx="-10" cy="-27" r="2.6" fill="#f2c7a0"/>
      <circle cx="10" cy="-27" r="5" fill="#c98a5a" ${OL()}/><circle cx="10" cy="-27" r="2.6" fill="#f2c7a0"/>
      <ellipse cy="-4" rx="12.5" ry="8.5" fill="#c98a5a" ${OL()}/><ellipse cy="-3" rx="6" ry="4.6" fill="#f2c7a0"/>
      <ellipse cx="-6" cy="1.5" rx="3" ry="2.2" fill="#c98a5a" ${OL(1)}/><ellipse cx="6" cy="1.5" rx="3" ry="2.2" fill="#c98a5a" ${OL(1)}/>
      <ellipse cy="-17" rx="14" ry="12.5" fill="#c98a5a" ${OL()}/><ellipse cy="-12.8" rx="5.2" ry="3.8" fill="#f6dcc0"/>
      ${FACE(-18.5, { wink: true, my: 6 })}<ellipse cy="-14.4" rx="1.8" ry="1.2" fill="#3a2548"/>
      <ellipse cx="-6" cy="-25" rx="3" ry="1.3" fill="#fff" opacity=".35" transform="rotate(-20 -6 -25)"/>`),
    chick: friend(`
      <path d="M-1.2 -28.5 C-4.6 -34 -.6 -36.4 0 -31 C1 -36.4 5.6 -34 1.6 -28.5 Z" fill="#ffd23f" ${OL(1)}/>
      <ellipse cx="-12.8" cy="-9" rx="3.2" ry="5.4" transform="rotate(25 -12.8 -9)" fill="#ffd23f" ${OL(1)}/><ellipse cx="12.8" cy="-9" rx="3.2" ry="5.4" transform="rotate(-25 12.8 -9)" fill="#ffd23f" ${OL(1)}/>
      <path d="M-5.5 1 L-5.5 3.4 M-7 3.6 L-4 3.6 M5.5 1 L5.5 3.4 M4 3.6 L7 3.6" stroke="#ff9a1f" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cy="-13" rx="14" ry="14.5" fill="#ffe066" ${OL()}/>${FACE(-16, { noMouth: true })}
      <path d="M-2.6 -13.2 L2.6 -13.2 L0 -10 Z" fill="#ff9a1f" ${OL(.7, '#d9761a')}/>
      <ellipse cx="-6" cy="-23" rx="3.2" ry="1.4" fill="#fff" opacity=".6" transform="rotate(-25 -6 -23)"/>`),
  };

  // 6 — candles (they light one after another)
  function candlesSVG(colors, stripe) {
    return [68, 80, 120, 132].map((x, i) => {
      const y = back(TY, x, 44, 9.6) + 3;
      return `<g transform="translate(${x} ${f1(y)})"><g class="ck-rise" style="--i:${i}">
        <rect x="-3" y="-20" width="6" height="20" rx="3" fill="${colors[i % colors.length]}" ${OL(1)}/>
        <path d="M-2.3 -14.2 L2.3 -16.8 M-2.3 -8.8 L2.3 -11.4 M-2.3 -3.4 L2.3 -6" stroke="${stripe}" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="-2" y="-17" width="1.1" height="13" rx=".55" fill="#fff" opacity=".5"/>
        <path d="M0 -20 L0 -22.6" stroke="#5a4636" stroke-width=".9" stroke-linecap="round"/>
        <g class="ck-flame" style="--i:${i}"><circle cy="-26.5" r="6.4" fill="#ffe27a" opacity=".35"/>
          <path d="M0 -31.5 C3.6 -27 3.2 -23.6 0 -22.6 C-3.2 -23.6 -3.6 -27 0 -31.5 Z" fill="#ffb020" stroke="#f08a1a" stroke-width=".5"/>
          <path d="M0 -28.4 C1.4 -26.2 1.3 -24.6 0 -24 C-1.3 -24.6 -1.4 -26.2 0 -28.4 Z" fill="#fff3b0"/></g>
      </g></g>`;
    }).join('');
  }

  // each correct answer (1–6) offers three versions of the next decoration.
  // An option draws up to three parts (a, b, c); ORDER says where each part sits, back to front.
  const STEPS = [
    null,
    { title: 'a frosting', cls: 'ck-frost', opts: [
      frosting('Vanilla cream', '#fff8f0', '#f2e2d3', '#fffcf7', '#fffaf3', '#efd9c8'),
      frosting('Strawberry', '#ffc6dc', '#f6a6c4', '#ffd9e8', '#fff6fa', '#ffc2d9'),
      frosting('Chocolate', '#a8693f', '#8a5230', '#ba7b50', '#fffaf3', '#e9cdb6')] },
    { title: 'a drip', cls: 'ck-drip', opts: [
      { name: 'Pink glaze', a: () => dripSVG('#ff9fcf', '#ffd0e8') },
      { name: 'Chocolate', a: () => dripSVG('#6b3b22', '#94593a') },
      { name: 'Blueberry', a: () => dripSVG('#9ccaff', '#dcecff') }] },
    { title: 'the fruit', opts: [
      { name: 'Strawberries', a: () => fruitSVG([[84, 95, STRAWBERRY, 1.25], [116, 95, STRAWBERRY, 1.25], [100, 99, STRAWBERRY, 1.4]]), b: () => ring([HALF], 150, 1) },
      { name: 'Berry mix', a: () => fruitSVG([[80, 97, BLUEBERRY, 1.25], [91, 94, RASPBERRY, 1.1], [120, 96, CHERRY, 1.2], [106, 99, RASPBERRY, 1.25], [93, 101, BLUEBERRY, 1.1]]), b: () => ring([BLUEBERRY, RASPBERRY], 152, 1.05) },
      { name: 'Kiwi & orange', a: () => fruitSVG([[84, 95, KIWI, 1.2], [116, 95, KIWI, 1.2], [100, 100, ORANGE, 1.4]]), b: () => ring([KIWI, ORANGE], 152, 1) }] },
    { title: 'the toppings', opts: [
      { name: 'Rainbow sprinkles', a: () => scatter(RAINBOW, 'bits', 'side'), b: () => scatter(RAINBOW, 'bits', 'top') },
      { name: 'Hearts & stars', a: () => scatter(CANDY, 'candy', 'side'), b: () => at(118, 87, `<g transform="rotate(14)">${LOLLI}</g>`, 'ck-rise', 0),
        c: () => at(66, 92, HEART_CANDY, 'ck-drop', 0) + at(134, 91, STAR_CANDY, 'ck-drop', 1) },
      { name: 'Macarons & wafers', a: PEARLS, b: () => at(110, 87, `<g transform="rotate(12)">${WAFER}</g>`, 'ck-rise', 0) + at(117, 88, `<g transform="rotate(25)">${WAFER}</g>`, 'ck-rise', 1),
        c: () => at(66, 92, `<g transform="rotate(-14)">${MACARON('#ffb3d9')}</g>`, 'ck-drop', 0) + at(134, 92, `<g transform="rotate(14)">${MACARON('#b9e3ff')}</g>`, 'ck-drop', 1) }] },
    { title: 'a cute friend', opts: [
      { name: 'Bunny', a: () => FRIENDS.bunny },
      { name: 'Bear', a: () => FRIENDS.bear },
      { name: 'Chick', a: () => FRIENDS.chick }] },
    { title: 'the candles', opts: [
      { name: 'Pastel', a: () => candlesSVG(['#9fd8ff', '#ffb3d1', '#b9f0a6', '#ffe08a'], '#ffffff') },
      { name: 'Gold', a: () => candlesSVG(['#ffd23f'], '#fff4bf') },
      { name: 'Candy stripe', a: () => candlesSVG(['#ff6f91'], '#ffffff') }] },
  ];
  // drawing order, back to front: [step, part]
  const ORDER = [[1, 'a'], [2, 'a'], [4, 'a'], [3, 'b'], [1, 'b'], [6, 'a'], [4, 'b'], [5, 'a'], [1, 'c'], [4, 'c'], [3, 'a']];
  const partSVG = (k, c, p) => { const f = STEPS[k].opts[c][p]; return f ? f() : ''; };

  // a striped bakery awning across the top
  const AWNING = (() => {
    let s = '';
    for (let k = 0; k < 10; k++) {
      const x = k * 20;
      s += `<path d="M${x} 0 L${x + 20} 0 L${x + 20} 10 Q${x + 10} 17 ${x} 10 Z" fill="${k % 2 ? '#fff' : '#ff9fcf'}"/>`;
    }
    return `<svg class="ck-awning" viewBox="0 0 200 17" preserveAspectRatio="none" aria-hidden="true">${s}<path d="M0 10 ${Array.from({ length: 10 }, (_, k) => `Q${k * 20 + 10} 17 ${k * 20 + 20} 10`).join(' ')}" fill="none" stroke="#e5689f" stroke-width=".8"/></svg>`;
  })();
  const SPARKLES = (() => {
    let s = '';
    [[12, 30, 5], [88, 24, 6], [8, 60, 3.5], [93, 52, 4]].forEach(([x, y, r], i) => { s += `<path class="ck-tw" style="animation-delay:${(i * 0.5).toFixed(1)}s" d="${Art.sparklePath(x, y, r)}" fill="#fff" stroke="#ffd1e8" stroke-width=".5"/>`; });
    return `<svg class="ck-sparkles" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  })();

  // the cake on its stand; choices[step] = the version that was picked (undefined = not yet)
  function cakeSVG(choices, viewBox, cls) {
    const layers = ORDER.map(([k, p]) => {
      const c = choices[k], St = STEPS[k];
      return `<g class="ck-l ${p === 'a' ? St.cls || '' : ''}${c === undefined ? '' : ' on'}" data-l="${k}" data-p="${p}">${c === undefined ? '' : partSVG(k, c, p)}</g>`;
    }).join('');
    return `<svg class="${cls || 'ck-art'}" viewBox="${viewBox || '14 26 172 184'}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
        ${STAND}<g class="ck-cake">${SPONGE}${layers}</g></svg>`;
  }
  function sceneHTML(choices) {
    return `<div class="ck" role="img" aria-label="A cake on a stand in a pastel bakery, ready to decorate">
      ${AWNING}${SPARKLES}
      <div class="ck-counter"></div>
      ${cakeSVG(choices)}
      <div class="ck-fx"></div>
      <div class="ck-msg" aria-live="polite"></div>
    </div>`;
  }

  /* ================= Chef Sprinkle, the coach ================= */
  const COACH_SVG = Art.chibi({
    skin: '#ffe3d1', hair: '#8a5a3c', hairStyle: 'pigtails', iris: '#8a5a3c', outfit: '#ff9fcf', collar: '#fff', lashes: true,
    front: `<path d="M17 19 C13 12 18 4 25 6 C27 1 37 1 39 6 C46 4 51 12 47 19 Z" fill="#fff" stroke="#6b4b8f" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M17 18.5 L47 18.5 L46.5 23 C38 21 26 21 17.5 23 Z" fill="#fff" stroke="#6b4b8f" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M38 14 C34 10 34 18 38 16 L42 15 Z M46 14 C50 10 50 18 46 16 L42 15 Z" fill="#ff8cc6" stroke="#6b4b8f" stroke-width=".6"/><circle cx="42" cy="15" r="1.8" fill="#ff6fb0"/>`,
  });

  /* ================= Styles (injected once) ================= */
  const CSS = `
  .ck { position: relative; width: 100%; height: 100%; overflow: hidden; container-type: size;
    background: radial-gradient(ellipse at 50% 45%, #fff 0%, transparent 60%), repeating-linear-gradient(90deg, #ffe8f3 0 22px, #fff3f9 22px 44px); }
  .ck-awning { position: absolute; left: 0; top: 0; width: 100%; height: clamp(12px, 11cqh, 40px); filter: drop-shadow(0 2px 2px rgba(200, 90, 140, .25)); }
  .ck-sparkles { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .ck-tw { transform-box: fill-box; transform-origin: center; animation: ck-twinkle 2.6s ease-in-out infinite; }
  @keyframes ck-twinkle { 0%, 100% { opacity: .3; transform: scale(.6); } 50% { opacity: 1; transform: scale(1); } }
  .ck-counter { position: absolute; left: 0; right: 0; bottom: 0; height: 16%;
    background: repeating-linear-gradient(0deg, rgba(255, 140, 198, .35) 0 8px, transparent 8px 16px), repeating-linear-gradient(90deg, rgba(255, 140, 198, .35) 0 8px, transparent 8px 16px), #fff;
    box-shadow: 0 -3px 0 #ffc2e0; }
  .ck-art { position: absolute; left: 0; bottom: 3%; width: 100%; height: 88%; overflow: visible; filter: drop-shadow(0 4px 6px rgba(200, 100, 150, .25)); }
  .ck-tile-art { background: linear-gradient(#fff3f9 0 82%, #ffd6ea 82%); border-radius: 14px; }
  .ck-l:not(.on) { display: none; }
  .ck-cake { transform-box: fill-box; transform-origin: 50% 100%; }
  .ck-cake.wobble { animation: ck-wobble .5s ease-in-out; }
  @keyframes ck-wobble { 20% { transform: rotate(-3deg); } 45% { transform: rotate(2.5deg); } 70% { transform: rotate(-1.5deg); } }
  .ck-pop, .ck-drop, .ck-rise { transform-box: fill-box; transform-origin: 50% 50%; }
  .ck-l.new .ck-pop { animation: ck-pop .45s cubic-bezier(.3, 1.6, .5, 1) both; animation-delay: calc(var(--i, 0) * 35ms); }
  .ck-l.new .ck-drop { animation: ck-drop .55s cubic-bezier(.3, 1.4, .5, 1) both; animation-delay: calc(var(--i, 0) * 110ms); }
  .ck-l.new .ck-rise { animation: ck-rise .45s ease-out both; animation-delay: calc(var(--i, 0) * 90ms); }
  .ck-l.new.ck-frost, .ck-l.new.ck-drip { transform-box: fill-box; transform-origin: 50% 0; animation: ck-down .7s ease-out both; }
  .ck-l.new.ck-drip { animation-duration: 1s; }
  @keyframes ck-pop { from { transform: scale(0); } }
  @keyframes ck-drop { from { transform: translateY(-40px); opacity: 0; } }
  @keyframes ck-rise { from { transform: translateY(12px); opacity: 0; } }
  @keyframes ck-down { from { transform: scaleY(0); } }
  .ck-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: ck-flicker .35s ease-in-out infinite alternate; }
  .ck-l.new .ck-flame { animation: ck-light .3s calc(.7s + var(--i) * .45s) both, ck-flicker .35s ease-in-out infinite alternate; }
  @keyframes ck-flicker { to { transform: scale(.88, 1.08) skewX(4deg); } }
  @keyframes ck-light { from { opacity: 0; } }

  .ck-fx { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
  .ck-conf { position: absolute; top: 0; left: 0; pointer-events: none; }
  .ck-msg { position: absolute; left: 50%; top: 13%; z-index: 4; width: max-content; max-width: 90%; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff;
    transform: translate(-50%, -8px) scale(.7); opacity: 0; transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), opacity .3s;
    font-family: var(--display); font-weight: 900; text-align: center; line-height: 1.25; font-size: clamp(11px, min(4.6cqw, 10cqh), 21px);
    color: #c0397f; background: #fff; box-shadow: 0 6px 16px rgba(200, 90, 140, .35); }
  .ck-msg.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
  .ck-msg.win { color: #fff; background: linear-gradient(180deg, #ffb0da, #f46fb4); text-shadow: 0 1px 0 rgba(150, 30, 90, .35); font-size: clamp(12px, min(5.5cqw, 10cqh), 26px); white-space: nowrap; }
  .ck-msg.low { top: auto; bottom: 3%; font-size: clamp(10px, min(3.6cqw, 7cqh), 16px); max-width: 94%; }

  /* a tall scene (phone version): a deeper counter, with the cake standing on it */
  @container stage (max-aspect-ratio: 9/10) {
    .ck-counter { height: 26%; }
    .ck-art { bottom: 9%; height: 82%; }
    .ck-awning { height: 44px; }
    .ck-msg.low { bottom: 2%; font-size: 14px; }
  }

  /* a pink bakery behind the whole page while this theme is playing */
  body[data-theme="cake"]:not([data-screen="home"]) .sky {
    background: repeating-linear-gradient(0deg, rgba(255, 255, 255, .45) 0 16px, transparent 16px 32px), repeating-linear-gradient(90deg, rgba(255, 255, 255, .45) 0 16px, transparent 16px 32px),
      linear-gradient(170deg, #ffd6ea, #ffe7f3 50%, #f3e1ff); }
  body[data-theme="cake"]:not([data-screen="home"]) .waves path:first-of-type, body[data-theme="cake"]:not([data-screen="home"]) .waves path:nth-of-type(2) { display: none; }
  `;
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
  // the decoration choices: each tile shows the cake as it would look with that version
  function offer(k) {
    const St = STEPS[k];
    if (!St) return;
    PICKER.open({
      title: `Decorate! Pick ${St.title}`, accent: '#f06fb0',
      items: St.opts.map((o, i) => ({ name: o.name, html: cakeSVG(Object.assign([], choices, { [k]: i }), '30 32 140 156', 'ck-tile-art') })),
      onPick: i => {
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

  const CONF = ['#ff8cc6', '#ffd54a', '#b79cff', '#8fc4ff', '#8fe3c8', '#ffb3d6', '#ffffff'];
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

    coach: { name: 'Chef Sprinkle', html: () => `<span class="coach-art">${COACH_SVG}</span>`, voice: VOICE },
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
