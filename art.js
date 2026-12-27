/*
 * TRIG ARCADE — art
 * ---------------------------------------------------------------
 * The paint box shared by every drawing in the game (soft coloured outlines,
 * light from the top left), the children used for the coaches and the
 * dress-up characters, small icons, the hand-lettered logo and the page
 * background: a little village on a sunny morning. Everything is inline SVG,
 * so the site needs no image files and works offline. The theme scenes live
 * in themes/.
 */
(function (root) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= Shapes ================= */
  const HEART = 'M12 21.3 C5 16.4 2 12.9 2 8.9 C2 5.9 4.4 3.6 7.3 3.6 C9.2 3.6 10.9 4.6 12 6.2 C13.1 4.6 14.8 3.6 16.7 3.6 C19.6 3.6 22 5.9 22 8.9 C22 12.9 19 16.4 12 21.3 Z';
  function starPts(cx, cy, r, inner) {
    const p = [];
    for (let k = 0; k < 10; k++) { const t = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * (inner || 0.5) : r; p.push(`${(cx + Math.cos(t) * rr).toFixed(1)},${(cy + Math.sin(t) * rr).toFixed(1)}`); }
    return p.join(' ');
  }
  const sparklePath = (cx, cy, r) => `M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r} Z`;

  const ICONS = {
    heart: `<svg class="icon icon-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART}" fill="#ee6480" stroke="#a83a59" stroke-width="1.500" stroke-linejoin="round"/><path d="M18.800 6.200 C20.600 8.600 19 13.500 12 18.600 C17.500 13.200 19 9.500 18.800 6.200 Z" fill="#c9405f" opacity=".55"/><ellipse cx="7.400" cy="8.300" rx="2.400" ry="1.600" fill="#fff" opacity=".8" transform="rotate(-32 7.400 8.300)"/></svg>`,
    star: `<svg class="icon icon-star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="${starPts(12, 12.8, 10.2, 0.54)}" fill="#ffcf5c" stroke="#b9802f" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="9.400" cy="10.200" rx="1.900" ry="1.200" fill="#fff" opacity=".85" transform="rotate(-30 9.400 10.200)"/></svg>`,
    starOff: `<svg class="icon icon-star-off" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="${starPts(12, 12.8, 10.2, 0.54)}" fill="#f6eadf" stroke="#dcc4b4" stroke-width="1.600" stroke-linejoin="round"/></svg>`,
    soundOn: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9.500 H7 L12 5 V19 L7 14.500 H3 Q2 14.500 2 13.500 V10.500 Q2 9.500 3 9.500 Z" fill="#f28ba2" stroke="#a53a58" stroke-width="1.500" stroke-linejoin="round"/><path d="M15 9 Q17.500 12 15 15 M18 6.500 Q22 12 18 17.500" fill="none" stroke="#a53a58" stroke-width="1.900" stroke-linecap="round"/></svg>`,
    soundOff: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9.500 H7 L12 5 V19 L7 14.500 H3 Q2 14.500 2 13.500 V10.500 Q2 9.500 3 9.500 Z" fill="#eadfd8" stroke="#9a7f86" stroke-width="1.500" stroke-linejoin="round"/><path d="M15.500 9.500 L20.500 14.500 M20.500 9.500 L15.500 14.500" fill="none" stroke="#9a7f86" stroke-width="1.900" stroke-linecap="round"/></svg>`,
    play: `<svg class="play" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 3.5 Q4.5 2.7 4.5 4.4 L4.5 15.6 Q4.5 17.3 6 16.5 L16 11.2 Q17.4 10 16 8.8 Z" fill="currentColor"/></svg>`,
  };
  const icon = name => ICONS[name] || '';

  /* ================= Paint box =================
   * Everything in the game is drawn with the same few tools, so it all looks painted by one hand:
   *   - outlines are never black: each one is a deeper version of the colour it goes round
   *   - light comes from the top left, so every shape gets a soft shadow on its lower right
   * cel(d, fill, opts) draws one shape that way. `in` is a pattern clipped to the shape (stripes, checks...). */
  const PLUM = '#6e2f4f';
  const rgb = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lineOf = c => mix(c, PLUM, 0.5);
  let uid = 0;
  // a drawing kept in a constant must get new clip ids each time it is put on the page (two copies may not share ids)
  const fresh = html => { const seen = {}; return html.replace(/\bar(\d+)\b(?=["')])/g, (m, n) => `ar${seen[n] || (seen[n] = ++uid)}`); };
  // a rectangle a little bigger than a path (its control points), used to cut the shadow crescent out of
  const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  function around(d) {
    let x = 0, y = 0, sx = 0, sy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const see = (px, py) => { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); };
    (d.match(/[a-z][^a-z]*/gi) || []).forEach(part => {
      const C = part[0].toUpperCase(), rel = part[0] !== C, n = ARGS[C], v = (part.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
      if (C === 'Z') { x = sx; y = sy; return; }
      for (let i = 0; i + n <= v.length; i += n) {
        const ox = rel ? x : 0, oy = rel ? y : 0, a = v.slice(i, i + n);
        if (C === 'H') x = ox + a[0];
        else if (C === 'V') y = oy + a[0];
        else if (C === 'A') { const px = x, py = y; x = ox + a[5]; y = oy + a[6]; const mx = (px + x) / 2, my = (py + y) / 2; see(mx - a[0], my - a[1]); see(mx + a[0], my + a[1]); }
        else { for (let j = 0; j < n; j += 2) see(ox + a[j], oy + a[j + 1]); x = ox + a[n - 2]; y = oy + a[n - 1]; }
        see(x, y);
        if (C === 'M' && i === 0) { sx = x; sy = y; }
      }
    });
    const p = 9;
    return `M${(x0 - p).toFixed(1)} ${(y0 - p).toFixed(1)}H${(x1 + p).toFixed(1)}V${(y1 + p).toFixed(1)}H${(x0 - p).toFixed(1)}Z `;
  }
  function cel(d, fill, o) {
    o = o || {};
    const far = around(d), id = `ar${++uid}`, line = o.line || lineOf(fill), w = o.w === undefined ? 1.2 : o.w, k = o.k || 1;
    const dx = o.dx === undefined ? -2.2 * k : o.dx, dy = o.dy === undefined ? -2 * k : o.dy;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${o.in || ''}
      <path transform="translate(${dx} ${dy})" fill-rule="evenodd" d="${far}${d}" fill="${o.shade || mix(fill, '#a1488c', 0.42)}" opacity="${o.op === undefined ? 0.42 : o.op}"/>
      ${o.hi === 0 ? '' : `<path transform="translate(${1.1 * k} ${1.2 * k})" fill-rule="evenodd" d="${far}${d}" fill="#fff" opacity="${o.hi || 0.4}"/>`}${o.over || ''}</g>
      ${w ? `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`;
  }
  const oval = (x, y, rx, ry) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
  const box = (x, y, w, h, r) => `M${x + r} ${y} h${w - 2 * r} q${r} 0 ${r} ${r} v${h - 2 * r} q0 ${r} ${-r} ${r} h${-(w - 2 * r)} q${-r} 0 ${-r} ${-r} v${-(h - 2 * r)} q0 ${-r} ${r} ${-r} Z`;
  // an arm, a leg, a sleeve: a thick rounded stroke with its own outline and shadow
  function limb(d, w, fill, o) {
    o = o || {};
    const cap = o.cap || 'round', line = o.line || lineOf(fill);
    const st = (c, ww, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${ww}" stroke-linecap="${cap}" stroke-linejoin="round" ${extra || ''}/>`;
    return st(line, w + 2.2) + st(fill, w) + st(o.shade || mix(fill, '#a1488c', 0.42), w * 0.36, `opacity=".36" transform="translate(${w * 0.29} 0)"`);
  }
  const heartAt = (x, y, k, fill, w) => `<g transform="translate(${x - 12 * k} ${y - 12.4 * k}) scale(${k})"><path d="${HEART}" fill="${fill}" stroke="${lineOf(fill)}" stroke-width="${(w === undefined ? 0.8 : w) / k}" stroke-linejoin="round"/><ellipse cx="7.4" cy="8.4" rx="2.3" ry="1.5" fill="#fff" opacity=".7" transform="rotate(-32 7.4 8.4)"/></g>`;
  // a soft ribbon bow
  const bow = (x, y, c, k, rot, soft) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${k || 1})">
    ${cel('M-1 1 C-3 4 -6 7 -7.4 11 L-4 10 L-2.6 12.6 C-1.4 8 -.4 5 .4 1 Z', c, { w: 0.9, hi: soft ? 0 : 0.4 })}${cel('M1 1 C3 4 6 7 7.4 11 L4 10 L2.6 12.6 C1.4 8 .4 5 -.4 1 Z', c, { w: 0.9, hi: soft ? 0 : 0.4 })}
    ${cel('M0 0 C-3 -7 -12.6 -9 -12.4 -1 C-12.4 6.6 -4 5 0 0 Z', c, { w: 1, hi: soft ? 0 : 0.4 })}${cel('M0 0 C3 -7 12.6 -9 12.4 -1 C12.4 6.6 4 5 0 0 Z', c, { w: 1, hi: soft ? 0 : 0.4 })}
    <path d="M-2.6 -.8 C-5.4 -3 -8 -3.4 -9.4 -2 M2.6 -.8 C5.4 -3 8 -3.4 9.4 -2" fill="none" stroke="${lineOf(c)}" stroke-width=".7" stroke-linecap="round" opacity=".6"/>
    ${cel(oval(0, 0, 2.7, 2.9), mix(c, '#ffffff', 0.12), { w: 0.9, k: 0.4, hi: soft ? 0 : 0.4 })}</g>`;
  const flower = (x, y, k, petal, mid) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-3.6" rx="2.7" ry="3.3" fill="${petal}" stroke="${lineOf(petal)}" stroke-width=".7" transform="rotate(${a})"/>`).join('')}<circle r="2.1" fill="${mid || '#ffd36b'}" stroke="${lineOf(mid || '#ffd36b')}" stroke-width=".6"/></g>`;
  // a puffy cloud, about 104 × 48, centred on (0, 0)
  const CLOUD = 'M-40 14 C-57 14 -60 -7 -43 -9.5 C-44 -25 -22 -31 -12 -20 C-4 -37 25 -34 28 -14.5 C45 -19 58 0 44.5 11.5 C42 13.6 40 14 37 14 Z';
  const cloud = (x, y, k, fill, shade, extra) => `<g transform="translate(${x} ${y}) scale(${k})" ${extra || ''}>${cel(CLOUD, fill || '#fffdf8', { w: 0, shade: shade || '#cfe0ee', op: 0.75, dx: -3, dy: -7, hi: 0 })}</g>`;
  // small repeating wallpaper as a CSS background
  const tile = (w, h, inner) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`)}")`;

  // gradients shared by all drawings live in one always-present svg, so they work wherever they are used
  function defs(inner) {
    let host = document.getElementById('art-defs');
    if (!host) {
      document.body.insertAdjacentHTML('afterbegin', '<svg id="art-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs></defs></svg>');
      host = document.getElementById('art-defs');
    }
    host.firstElementChild.insertAdjacentHTML('beforeend', inner);
  }
  defs(`<linearGradient id="ar-hair" x1=".2" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#2a1020" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#2a1020" stop-opacity="0"/><stop offset="1" stop-color="#2a1020" stop-opacity=".26"/></linearGradient>
    <radialGradient id="ar-blush"><stop offset="0" stop-color="#ff6f8f" stop-opacity=".62"/><stop offset=".55" stop-color="#ff7f9a" stop-opacity=".34"/><stop offset="1" stop-color="#ff8fa6" stop-opacity="0"/></radialGradient>
    <linearGradient id="ar-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1c30" stop-opacity=".85"/><stop offset=".55" stop-color="#3b1c30" stop-opacity=".12"/><stop offset="1" stop-color="#3b1c30" stop-opacity="0"/></linearGradient>
    <radialGradient id="ar-glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="ar-warm"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffe6a6" stop-opacity="0"/></radialGradient>`);

  /* ================= The children =================
   * One big soft head, shared by the coaches and the dress-up characters (drawn on a 120-wide canvas,
   * face centred on x = 60). hair: { fill, line, shine }. Styles: wavy | mop | curls | bob */
  const LASH = '#4a2637';
  const mirror = s => `${s}<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
  const lock = (d, H, o) => cel(d, H.fill, Object.assign({ line: H.line, shade: H.line, op: 0.26, hi: 0, w: 1, over: `<path d="${d}" fill="url(#ar-hair)"/>` }, o));
  const strand = (d, H, w) => `<path d="${d}" fill="none" stroke="${H.line}" stroke-width="${w || 1}" stroke-linecap="round" opacity=".5"/>`;
// combed hair: fine strands running from the crown to the tips, and a soft ring of light across them
  const combed = (H, x0, x1, y0, y1, o) => {
    o = o || {}; let dark = '', lite = '', ring = '', seed = 5; const n = () => (seed = seed * 16807 % 2147483647) / 2147483647, cx = (x0 + x1) / 2;
    for (let x = x0; x <= x1; x += o.gap || 1.9) {
      const u = (x - cx) / (x1 - x0) * 2, ax = cx + u * (o.top || 4), ay = y0 + n() * 3, bx = cx + u * (x1 - x0) * 0.47, by = y0 + (y1 - y0) * 0.2 + 5 * u * u, ex = x + (n() - 0.5) * 3, ey = y1;
      const at = t => [(1 - t) * (1 - t) * ax + 2 * t * (1 - t) * bx + t * t * ex, (1 - t) * (1 - t) * ay + 2 * t * (1 - t) * by + t * t * ey].map(v => v.toFixed(1)).join(' ');
      const p = `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${bx.toFixed(1)} ${by.toFixed(1)} ${ex.toFixed(1)} ${ey} `;
      if (n() < 0.55) dark += p; else lite += p;
      if (o.ring !== 0 && Math.abs(u) < 0.86 && n() < 0.86) { const t = 0.36 + n() * 0.05, w = 0.07 + n() * 0.09; ring += `M${at(t)} L${at(t + w / 2)} L${at(t + w)} `; }
    }
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${dark}" stroke="${H.line}" stroke-width=".75" opacity=".34"/><path d="${lite}" stroke="${H.shine}" stroke-width=".6" opacity=".38"/><path d="${ring}" stroke="${H.shine}" stroke-width="1.7" opacity=".5"/><path d="${ring}" stroke="#fff" stroke-width=".6" opacity=".35"/></g>`;
  };
  // the same for long hair hanging down behind: gently waving strands
  const falling = (H, x0, x1, y0, y1) => {
    let dark = '', lite = '', seed = 9; const n = () => (seed = seed * 16807 % 2147483647) / 2147483647, h = (y1 - y0) / 4;
    for (let x = x0; x <= x1; x += 1.8) { const s = x < 60 ? 1 : -1, p = `M${x.toFixed(1)} ${y0} q${-2 * s} ${h * 0.5} 0 ${h} t${-1.5 * s} ${h} t${1.5 * s} ${h} t${-s} ${h} `; if (n() < 0.6) dark += p; else lite += p; }
    return `<g fill="none" stroke-linecap="round"><path d="${dark}" stroke="${H.line}" stroke-width=".8" opacity=".36"/><path d="${lite}" stroke="${H.shine}" stroke-width=".6" opacity=".3"/></g>`;
  };

  function face(o) {
    const iris = o.iris || '#a5673f';
    const eye = (x, side) => `<g transform="translate(${x} 51.4)"><g class="ar-blink">
        <ellipse rx="5.9" ry="7.4" fill="#fffaf6"/>
        <ellipse cx="${-side * 0.3}" cy=".2" rx="5.3" ry="7" fill="${iris}"/><ellipse cx="${-side * 0.3}" cy="3.6" rx="3.9" ry="3.1" fill="${mix(iris, "#fff4e4", 0.5)}"/>
        <ellipse cx="${-side * 0.3}" cy=".3" rx="2.5" ry="3.5" fill="#3b1c30"/><ellipse cx="${-side * 0.3}" cy=".2" rx="5.3" ry="7" fill="url(#ar-lid)"/>
        <ellipse cx="-2" cy="-2.7" rx="2.15" ry="2.5" fill="#fff"/><circle cx="2.3" cy="3.1" r="1.15" fill="#fff"/><circle cx="-2.6" cy="2.7" r=".55" fill="#fff" opacity=".85"/>
        <path d="M-7 -1.4 C-6.7 -9.9 6.7 -9.9 7 -1.4 C5.7 -6.9 -5.7 -6.9 -7 -1.4 Z" fill="${LASH}" stroke="${LASH}" stroke-width=".7" stroke-linejoin="round"/>
        ${o.lashes ? `<path d="M${side * 6.3} -3.6 Q${side * 8.6} -4 ${side * 9.4} -6 M${side * 6.8} -1.6 Q${side * 8.8} -1.6 ${side * 10} -3" fill="none" stroke="${LASH}" stroke-width="1.15" stroke-linecap="round"/>` : ''}
        </g></g>`;
    const MOUTH = {
      smile: `<path d="M56.2 60.4 Q60 61.9 63.8 60.4 Q63.4 65.8 60 65.8 Q56.6 65.8 56.2 60.4 Z" fill="#b8405a" stroke="#93304a" stroke-width=".8" stroke-linejoin="round"/><path d="M57.8 64.4 Q60 62.6 62.2 64.4 Q61.2 65.6 60 65.6 Q58.8 65.6 57.8 64.4 Z" fill="#ff9aa8"/>`,
      cat: `<path d="M55.6 61.2 Q57.8 64 60 61.4 Q62.2 64 64.4 61.2" fill="none" stroke="#93304a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`,
      grin: `<path d="M54.8 60 Q60 62 65.2 60 Q64.6 66.8 60 66.8 Q55.4 66.8 54.8 60 Z" fill="#b8405a" stroke="#93304a" stroke-width=".8" stroke-linejoin="round"/><path d="M56 60.6 Q60 62 64 60.6 L63.7 62.4 Q60 63.6 56.3 62.4 Z" fill="#fff"/>`,
    }[o.mouth || 'smile'];
    const brow = mix(o.brow || '#7a4a35', '#4a2637', 0.15);
    return `<ellipse cx="40.6" cy="60.4" rx="7" ry="4.8" fill="url(#ar-blush)"/><ellipse cx="79.4" cy="60.4" rx="7" ry="4.8" fill="url(#ar-blush)"/>
      <path d="M38.4 60.8 l1.1 -1.9 M41.2 61.2 l1.1 -1.9 M77.8 61.2 l1.1 -1.9 M80.6 60.8 l1.1 -1.9" stroke="#e8607e" stroke-width=".8" stroke-linecap="round" opacity=".55"/>
      ${eye(47, -1)}${eye(73, 1)}
      <path d="M42 40.6 Q46 38.4 50 39.6 M78 40.6 Q74 38.4 70 39.6" fill="none" stroke="${brow}" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>
      <path d="M59.2 57.2 Q60 57.9 60.8 57.2" fill="none" stroke="${mix(o.skin, '#b5404f', 0.45)}" stroke-width=".9" stroke-linecap="round"/>${MOUTH}${o.freckles ? '<g fill="#d98a6c" opacity=".7"><circle cx="53.6" cy="58.8" r=".55"/><circle cx="55.6" cy="57.8" r=".5"/><circle cx="64.4" cy="57.8" r=".5"/><circle cx="66.4" cy="58.8" r=".55"/></g>' : ''}`;
  }
  const skinLine = skin => mix(skin, '#9c3d45', 0.42);
  const skinOpt = skin => ({ line: skinLine(skin), shade: mix(skin, '#e0506a', 0.5), op: 0.24, hi: 0, w: 0.9 });

  const HAIR = {
    // long soft waves with wispy bangs
    wavy: H => ({
      back: lock('M31 42 C22 10 98 10 89 42 C93 55 89 63 94 74 C99.5 85 92 92 97 104 C93 104.5 90.5 103.5 88.5 101 C89 104.5 88 107 85.5 109 C84 106 82.5 104 81.5 101 C80 104 77 106 73 106.5 C73.5 104 72.5 102 71 100 L49 100 C47.5 102 46.5 104 47 106.5 C43 106 40 104 38.5 101 C37.5 104 36 106 34.5 109 C32 107 31 104.5 31.5 101 C29.5 103.5 27 104.5 23 104 C28 92 20.5 85 26 74 C31 63 27 55 31 42 Z', H, { op: 0.34, in: falling(H, 20, 100, 28, 112) }),
      front: mirror(lock('M32 38 C27.5 48 28 58 30 66 C31.6 73 30 79 26.5 84 C32 82.5 35.6 77 36 70 C36.4 63 36.2 57 37.4 51 C37.4 45 35.6 40 32 38 Z', H, { in: falling(H, 26, 40, 36, 86) }))
        + lock('M29 50 C24 21 42 8 60 8 C78 8 96 21 91 50 C90 45 88.5 41 86 37.5 C85.5 41 84 44 81.5 46 C82 42 81 38.5 78.5 35.5 C77 40 74 43.5 69.5 45.5 C70.5 41.5 70 38 68 34.8 C65.5 39.5 62 43 57 45 C58.5 41.5 58.5 38 57 35 C53 39.5 49 42.5 44 44.5 C45 41 45 38.5 44 36 C41.5 39.5 38.5 42 35.5 44 C36 41.5 36 40 35.5 38.5 C32.5 42 30 45.5 29 50 Z', H, { in: combed(H, 27, 93, 8, 50) }),
    }),
    // short and tousled, with tufts going every way
    mop: H => ({
      back: lock('M31 40 C29 52 32 62 38 67 L42 64 L45 69 L50 66 L54 70 L60 67 L66 70 L70 66 L75 69 L78 64 L82 67 C88 62 91 52 89 40 Z', H, { op: 0.45, in: falling(H, 28, 92, 36, 76) }),
      front: lock('M29 50 C26 46 24.5 40 25.5 34 L22 33.2 C25 29.5 26 26 28 23 L25 21.4 C30 18.5 33 15.5 37 13 L35.6 9.4 C41 10 45 8.5 49 6.5 L49.6 2.4 C54 4.6 57 4.5 61 3.5 C66 2 71 3.5 75 7 L79.4 5 C80 9.5 83 13 87 16.5 L91.6 16.6 C90.5 21 92 25 94 29 L98 30.6 C95 35 95 42 91 50 C90 46 89.5 43 87.5 39.5 C87 43 85.5 46 83 48 C83.5 43.5 82.5 40 80 36.5 C79 41 76 45 71.5 47 C72.5 43 72 39.5 70 36 C67 41 62.5 45 56.5 46.5 C58.5 42.5 59 39.5 58 36 C54 40.5 49 43.5 43.5 44.5 C45 41.5 45.5 39 45 36.5 C40 39.5 35 42.5 32.5 47 C31 47 29.6 48 29 50 Z', H, { in: combed(H, 24, 96, 5, 50, { top: 9 }) })
        + strand('M49.6 3 C49 9 46 13 42 16 M79 6 C77 11 77 15 79.500 20 M61 4 C64 9 64 14 62 19 M26 22 C31 21 35 21 38 23 M94 29.500 C90 28 87 28 84 30', H, 0.8),
    }),
    // parted bangs and two bouncy curls tied with ribbons
    curls: H => ({
      back: mirror(lock('M30 54 C20 52 13 60 17 68 C11 73 13 83 20 84 C21 91 32 92 33 84 C39 80 38 71 34.500 68 C37 62 35 56 30 54 Z', H) + strand('M18 68 C23 72 29 71 33 67.500 M20.600 83.600 C24 85.600 29 85 32 82', H)),
      front: mirror(lock('M32 40 C28 48 28 58 31 66 C34 62 35.400 55 36.600 49 C36.400 44 35 41 32 40 Z', H))
        + lock('M29 50 C24 21 42 8.500 60 8.500 C78 8.500 96 21 91 50 C89 42 84 36 77 32.500 C74 39 67.500 42.600 61 42 C62.500 38.600 62 35.500 60 33 C57 39.500 50 43.400 43 43 C44 40.400 44 38.400 43.400 36.600 C37 39.500 31.600 44 29 50 Z', H, { in: combed(H, 27, 93, 8, 50) })
        + strand('M60 10 C59 18 59.600 26 60 32 M76 15 C78 21 78 27 77.400 31.600 M46 14 C43 21 43 29 43.400 35.600', H, 0.9),
    }),
    // a flippy bob with side-swept bangs
    bob: H => ({
      back: lock('M31 42 C22 10 98 10 89 42 C91.500 54 90 64 99 72 C96 79 86 80.500 81 75 L39 75 C34 80.500 24 79 21 72 C30 64 28.500 54 31 42 Z', H, { op: 0.4 , in: falling(H, 18, 102, 28, 82) }),
      front: mirror(lock('M32 38 C27 48 27 60 23.500 69 C29 72 35 68 37 60 C38 53 37.400 45 32 38 Z', H) + strand('M31.600 48 C31 57 30 62 28 67', H, 0.8))
        + lock('M29 50 C24 21 42 8.500 60 8.500 C78 8.500 96 21 91 50 C89.400 43 86 37 80 32 C76 40 66 45.400 55 45.600 C57.500 43.600 59 41.400 59.600 39 C52 44.500 42 46.400 35.500 44.600 C32.600 46 30.400 47.800 29 50 Z', H, { in: combed(H, 27, 93, 8, 50) })
        + strand('M74 12 C80 20 80 27 79 32 M66 10.500 C70 19 66 31 60 38.500 M50 11 C44 20 38 34 36 43', H, 0.9),
    }),
  };
  const HEAD = 'M31 45 C31 27 44 17 60 17 C76 17 89 27 89 45 C89 61 77 72 60 72 C43 72 31 61 31 45 Z';
  // returns the three layers of a head, so clothes and hats can be slipped between them
  function child(o) {
    const h = HAIR[o.style || 'wavy'](o.hair);
    const ear = o.ears ? mirror(cel(oval(31, 52.500, 4.400, 5.200), o.skin, skinOpt(o.skin)) + `<path d="M30 50 Q32.400 52 30.800 55" fill="none" stroke="${skinLine(o.skin)}" stroke-width=".8" stroke-linecap="round"/>`) : '';
    return { back: h.back, head: ear + cel(HEAD, o.skin, Object.assign(skinOpt(o.skin), { dy: -2.6, dx: -1.6 })) + face(Object.assign({ brow: o.hair.line }, o)), front: h.front };
  }
  // a coach: head and shoulders. body = the outfit, back = behind everything, over = hats and clips
  function coach(o) {
    const c = child(o);
    return `<svg viewBox="8 -14 104 104" aria-hidden="true" focusable="false">${o.back || ''}${c.back}
      ${cel('M54 66 H66 V80 H54 Z', o.skin, skinOpt(o.skin))}${o.body || ''}${c.head}${c.front}${o.over || ''}</svg>`;
  }

  /* ================= The logo: hand-lettered, drawn with one fat brush ================= */
  const GLYPH = {   // [width, brush strokes]; the baseline is y = 0
    T: [48, 'M7 -57 C18 -60 32 -60 43 -57 M25 -58 C24 -38 25 -20 25 -3'],
    r: [32, 'M9 -39 C9 -26 9 -14 9 -3 M9 -24 C12 -35 19 -40 28 -38'],
    i: [18, 'M9 -38 C9 -26 9 -14 9 -3'],
    g: [44, 'M35 -34 C28 -43 7 -42 7 -21 C7 0 30 1 35 -13 M36 -39 C36 -22 37 -8 36 4 C34 19 15 21 8 12'],
    A: [54, 'M7 -3 C14 -24 20 -58 27 -58 C34 -58 40 -24 47 -3 M16 -20 C24 -22 31 -22 39 -20'],
    c: [38, 'M33 -31 C26 -43 7 -41 7 -20 C7 1 27 2 34 -9'],
    a: [44, 'M35 -31 C28 -43 7 -42 7 -20 C7 2 29 2 35 -12 M36 -39 C35 -26 35 -12 37 -3'],
    d: [44, 'M35 -31 C28 -43 7 -42 7 -20 C7 2 29 2 35 -12 M36 -60 C35 -40 35 -18 37 -3'],
    e: [40, 'M8 -21 C18 -19 27 -20 33 -23 C33 -45 7 -44 7 -20 C7 1 27 3 35 -8'],
  };
  const CANDY = ['#f07f98', '#f5b352', '#7dbf9e', '#7fa8dc', '#b295dc', '#ef8d6b'];
  function logoSVG() {
    const words = [['Trig', 92, 78, 1.12], ['Arcade', 22, 168, 1.12]], L = [];
    let n = 0;
    words.forEach(([w, x0, y0, k]) => { let x = x0; [...w].forEach((ch, i) => { const [gw, d] = GLYPH[ch]; L.push({ ch, d, c: CANDY[n++ % 6], t: `translate(${x} ${y0 + [0, 3, -2, 2, -1, 3][i]}) rotate(${[-4, 3, -3, 4, -2, 3][i]} ${gw / 2} -20) scale(${k})` }); x += (gw + 3.5) * k; }); });
    const layer = (c, w, dy) => L.map(o => `<path d="${o.d}" transform="translate(0 ${dy || 0}) ${o.t}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const ear = (x, r) => `<g transform="translate(${x} 0) rotate(${r})">${cel('M-5 0 C-9 -14 -6 -27 0 -27 C6 -27 9 -14 5 0 Z', '#fffaf2')}<path d="M-2 -3 C-4 -12 -3 -20 0 -20 C3 -20 4 -12 2 -3 Z" fill="#f9c0c9"/></g>`;
    // a bunny peeking over the T-r-i-g, and a bear holding on to the A
    const bunny = `<g transform="translate(243 -3)">${ear(-7, -10)}${ear(8, 14)}${cel(oval(0, 12, 19, 16.5), '#fffaf2')}<g class="ar-blink"><ellipse cx="-7" cy="11" rx="2.200" ry="2.900" fill="#4a2637"/><ellipse cx="7" cy="11" rx="2.200" ry="2.900" fill="#4a2637"/><circle cx="-7.700" cy="10" r=".9" fill="#fff"/><circle cx="6.300" cy="10" r=".9" fill="#fff"/></g><ellipse cx="-12" cy="16.500" rx="4.500" ry="3" fill="url(#ar-blush)"/><ellipse cx="12" cy="16.500" rx="4.500" ry="3" fill="url(#ar-blush)"/><path d="M-3 15.500 Q-1.500 17.500 0 15.700 Q1.500 17.500 3 15.500" fill="none" stroke="#4a2637" stroke-width="1.100" stroke-linecap="round"/></g>`;
    const bear = `<g transform="translate(45 78)">${mirrorAt(cel(oval(-13, -13, 7, 7), '#cf9668') + '<circle cx="-13" cy="-12.500" r="3.700" fill="#f3b7a6"/>')}${cel(oval(0, 0, 20, 17), '#cf9668')}${cel(oval(0, 5, 8, 5.800), '#f8e2c8', { w: 0.8, k: 0.5 })}<g class="ar-blink"><ellipse cx="-8" cy="-1" rx="2.200" ry="2.800" fill="#4a2637"/><ellipse cx="8" cy="-1" rx="2.200" ry="2.800" fill="#4a2637"/><circle cx="-8.700" cy="-2" r=".9" fill="#fff"/><circle cx="7.300" cy="-2" r=".9" fill="#fff"/></g><ellipse cx="-13" cy="4.500" rx="4.500" ry="3" fill="url(#ar-blush)"/><ellipse cx="13" cy="4.500" rx="4.500" ry="3" fill="url(#ar-blush)"/><ellipse cy="2.800" rx="2.200" ry="1.500" fill="#4a2637"/><path d="M-2.500 6.200 Q-1.200 8 0 6.500 Q1.200 8 2.500 6.200" fill="none" stroke="#4a2637" stroke-width="1" stroke-linecap="round"/></g>`;
    const paw = (x, y, c) => cel(oval(x, y, 6, 5.200), c, { k: 0.5 }) + `<path d="M${x - 1.500} ${y + 1.500} v2.500 M${x + 1.500} ${y + 1.500} v2.500" stroke="${lineOf(c)}" stroke-width=".9" stroke-linecap="round"/>`;
    const idot = L[2];
    return `<svg class="logo-svg" viewBox="0 -34 340 232" aria-hidden="true" focusable="false">
      ${bunny}${bear}
      ${layer('#c98f86', 31, 5)}${layer('#fffaf2', 29)}
      ${L.map(o => `<g transform="${o.t}"><path d="${o.d}" fill="none" stroke="${lineOf(o.c)}" stroke-width="17.500" stroke-linecap="round" stroke-linejoin="round"/><path d="${o.d}" fill="none" stroke="${o.c}" stroke-width="14.500" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${o.d}" transform="translate(-2.600 -2.800)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="15 7 4 60" stroke-dashoffset="-3" opacity=".75"/></g>`).join('')}
      <g transform="${idot.t}">${heartAt(10, -56, 0.95, '#ef5f7f', 1.3)}</g>
      ${paw(230, 22, '#fffaf2')}${paw(257, 23, '#fffaf2')}${paw(31, 98, '#cf9668')}${paw(62, 95, '#cf9668')}
      ${flower(318, 92, 1.7, '#fff7ee')}${flower(302, 78, 1.1, '#ffd7df')}<path d="M330 104 q9 -3 11 5 q-8 4 -11 -5 Z" fill="#8cc49a" stroke="#5c966c"/>
    </svg>`;
  }
  const mirrorAt = s => `${s}<g transform="scale(-1 1)">${s}</g>`;

  /* ================= Bubbly titles ================= */
  // style: logo | title | gold | gem | iron | stone | dirt | blue
  function setText(el, str, style) {
    const cls = !style || style === 'logo' || style === 'title' ? '' : ` bubbly-${style}`;
    el.innerHTML = `<span class="bubbly${cls}">${esc(str)}</span>`;
  }

  /* ================= Page background: a little village on a sunny morning ================= */
  function buildScene(el) {
    const W = 1600, H = 900;
    const tree = (x, y, k, c, trunk) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="26" ry="5" fill="#3f7a5a" opacity=".22"/>${cel('M-4 0 C-3 -14 -3 -22 -5 -34 H5 C3 -22 3 -14 4 0 Z', trunk || '#a8765a', { w: 1.2 })}${cel('M-24 -36 C-34 -48 -26 -64 -14 -64 C-12 -80 12 -80 15 -65 C28 -64 34 -48 24 -36 C16 -28 -16 -28 -24 -36 Z', c, { w: 1.2, k: 2 })}<path d="M-14 -52 q4 -5 8 0 M4 -62 q4 -5 8 0 M2 -44 q4 -5 8 0" fill="none" stroke="${lineOf(c)}" stroke-width="1.500" stroke-linecap="round" opacity=".4"/></g>`;
    const cypress = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="1" rx="15" ry="4" fill="#3f7a5a" opacity=".22"/>${cel('M-3 0 V-12 H3 V0 Z', '#a8765a')}${cel('M0 -78 C13 -58 18 -30 12 -12 Q0 -4 -12 -12 C-18 -30 -13 -58 0 -78 Z', c, { k: 1.6 })}</g>`;
    const win = (x, y, w, h) => cel(`M${x} ${y + h} V${y + w / 2} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + w / 2} V${y + h} Z`, '#ffe7a6', { k: 0.6 }) + `<path d="M${x + w / 2} ${y + 1} V${y + h} M${x} ${y + h * 0.6} H${x + w}" stroke="#b9805c" stroke-width="1.600"/>`;
    const bush = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${cel('M-24 6 C-34 -4 -24 -16 -14 -13 C-10 -24 10 -24 13 -13 C24 -16 34 -4 24 6 Z', c || '#a5d6a8', { k: 1.4 })}${flower(-10, -4, 0.8, '#fff7ee')}${flower(9, -8, 0.8, '#ffc9d2')}${flower(2, 1, 0.65, '#ffe2a0', '#ee8d72')}</g>`;
    // the bakery, the boutique and the star tower: one house for each game
    const bakery = `<g transform="translate(212 640)">
      <ellipse cx="70" cy="122" rx="112" ry="13" fill="#3f7a5a" opacity=".2"/>${cel(box(112, -34, 18, 40, 3), '#e9b79a')}${cel('M0 30 H140 V122 H0 Z', '#fff1de')}
      ${cel('M-16 36 C6 8 20 -14 36 -28 H104 C120 -14 134 8 156 36 Q70 44 -16 36 Z', '#ee8d8f', { k: 2, in: '<path d="M-10 26 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 M0 8 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 M14 -10 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0" fill="none" stroke="#c9626c" stroke-width="2" opacity=".55"/>' })}
      ${win(56, -14, 28, 32)}${cel(box(82, 64, 34, 58, 5), '#b98464')}${win(89, 72, 20, 24)}<circle cx="110" cy="98" r="2.400" fill="#ffcf5c"/>${cel(box(14, 66, 54, 36, 4), '#ffe7a6')}<path d="M41 66 V102" stroke="#b9805c" stroke-width="2"/>
      ${cel('M20 102 C20 88 36 88 36 102 Z', '#e59a74')}${cel('M46 102 C46 86 62 86 62 102 Z', '#f7aabf')}<circle cx="54" cy="88" r="3" fill="#e4566c"/>
      ${[0, 1, 2, 3, 4].map(i => cel(`M${8 + i * 13.4} 58 H${21.4 + i * 13.4} V70 Q${14.7 + i * 13.4} 77 ${8 + i * 13.4} 70 Z`, i % 2 ? '#fff7ee' : '#f28ba2', { k: 0.7 })).join('')}
      <g transform="translate(126 58)"><path d="M0 0 h18" stroke="#8a5f48" stroke-width="3" stroke-linecap="round"/>${cel(oval(14, 16, 13, 13), '#fff7ee')}${cel('M7 17 H21 L19 25 H9 Z', '#f5b352', { k: 0.5 })}${cel('M6 18 C4 12 10 11 11 9 C13 6 17 8 17 11 C22 11 24 16 22 18 Z', '#f7aabf', { k: 0.5 })}</g></g>`;
    const boutique = `<g transform="translate(1236 628)">
      <ellipse cx="66" cy="130" rx="104" ry="13" fill="#3f7a5a" opacity=".2"/>${cel('M0 34 H132 V130 H0 Z', '#fdeee6')}${cel('M-14 38 L24 -30 H108 L146 38 Q66 47 -14 38 Z', '#a9a0d6', { k: 2, in: '<path d="M-8 28 H140 M2 10 H130 M12 -8 H120" stroke="#7a70b4" stroke-width="2" opacity=".45"/><path d="M10 28 V38 M34 28 V40 M58 28 V42 M82 28 V42 M106 28 V40 M22 10 V28 M46 10 V28 M70 10 V28 M94 10 V28 M118 10 V28 M34 -8 V10 M58 -8 V10 M82 -8 V10 M106 -8 V10" stroke="#7a70b4" stroke-width="2" opacity=".45"/>' })}
      ${cel('M46 20 V-8 L66 -28 L86 -8 V20 Z', '#fdeee6')}${cel('M38 -4 L66 -34 L94 -4 L88 0 L66 -22 L44 0 Z', '#c3b2e6')}${win(56, -8, 20, 25)}
      ${cel(box(12, 62, 50, 50, 5), '#ffe7a6')}<g transform="translate(37 74) scale(1.150)">${cel('M-4 -3 Q0 0 4 -3 L4.500 8 L12 28 Q0 32 -12 28 L-4.500 8 Z', '#f28ba2', { k: 0.6 })}<path d="M0 28 V34" stroke="#8a5f48" stroke-width="2"/></g>
      ${cel(box(76, 66, 34, 64, 5), '#7dbf9e')}${win(83, 74, 20, 26)}<circle cx="104" cy="104" r="2.400" fill="#ffcf5c"/>${cel('M6 58 H66 L72 70 H0 Z', '#f5b352', { in: '<path d="M14 56 V72 M30 56 V72 M46 56 V72 M62 56 V72" stroke="#fff7ee" stroke-width="7"/>' })}${bush(12, 124, 0.75)}${bush(122, 126, 0.7)}</g>`;
    const tower = `<g transform="translate(1046 560)">
      <ellipse cx="36" cy="124" rx="56" ry="9" fill="#3f7a5a" opacity=".2"/>${cel('M8 24 H64 L70 124 H2 Z', '#fff6e4', { in: '<path d="M4 58 H70 M2 92 H72" stroke="#ecd3b4" stroke-width="3"/>' })}${cel('M42 -4 L78 -34 L86 -24 L52 10 Z', '#f5b352')}<g transform="translate(82 -29) rotate(-41)">${cel(box(-4, -9, 8, 18, 3), '#8a7cc4', { k: 0.5 })}</g>
      ${cel('M0 28 C-2 -20 74 -20 72 28 Q36 36 0 28 Z', '#6f8fc4', { k: 2 })}${cel('M30 -7 H46 V30 H30 Z', '#3f4f86', { k: 0.6 })}<g fill="#fff3c4"><circle cx="37" cy="4" r="1.500"/><circle cx="42" cy="14" r="1.200"/><circle cx="35" cy="20" r="1.200"/></g>${cel(box(-5, 26, 82, 9, 4), '#e9b79a')}
      ${win(25, 42, 22, 28)}${cel(`M24 124 V102 Q24 90 36 90 Q48 90 48 102 V124 Z`, '#b98464')}<circle cx="44" cy="108" r="2" fill="#ffcf5c"/></g>`;
    const balloon = (x, y, k, a, b, cls) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}"><path d="M-14 40 L-9 62 M14 40 L9 62 M0 44 V62" stroke="#9a6b50" stroke-width="1.600"/>${cel('M0 -46 C34 -46 46 -20 38 4 C32 24 18 34 13 44 H-13 C-18 34 -32 24 -38 4 C-46 -20 -34 -46 0 -46 Z', a, { k: 2.4, in: `<path d="M0 -48 C-24 -30 -24 20 -7 46 H7 C24 20 24 -30 0 -48 Z" fill="${b}"/><path d="M0 -48 C-7 -30 -7 20 -2 46 H2 C7 20 7 -30 0 -48 Z" fill="${a}"/>` })}${heartAt(0, -8, 1, '#fffaf2', 1.2)}${cel(box(-11, 61, 22, 16, 4), '#d9a56f', { in: '<path d="M-11 66 H11 M-11 71 H11 M-5 61 V77 M1 61 V77 M7 61 V77" stroke="#a9744c" stroke-width="1"/>' })}</g></g>`;
    const sheep = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${f ? -k : k} ${k})"><path d="M-9 8 V17 M-3 10 V18 M5 10 V18 M10 8 V17" stroke="#7a5a52" stroke-width="3" stroke-linecap="round"/>${cel('M-16 6 C-24 2 -20 -9 -13 -8 C-11 -17 0 -17 3 -11 C10 -17 20 -9 16 -2 C20 6 10 12 4 9 C-2 14 -12 13 -16 6 Z', '#fffaf2', { k: 0.9 })}${cel(oval(-18, -3, 7, 6), '#e9c3ae', { k: 0.5 })}<circle cx="-20" cy="-4" r="1.200" fill="#4a2637"/><ellipse cx="-17" cy="-.6" rx="2" ry="1.300" fill="url(#ar-blush)"/><path d="M-13 -7 q5 -2 5 3 q-4 1 -5 -3 Z" fill="#e9c3ae" stroke="#a9756e" stroke-width=".9"/></g>`;
    const blooms = (() => { let s = '', seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const x = rnd() * W, y = 838 + rnd() * 62, k = 0.7 + rnd() * 0.8 + (y - 838) / 90, c = ['#fff7ee', '#ffc4cd', '#ffe2a0', '#d5c6f0'][i % 4]; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} v${(8 * k).toFixed(0)}" stroke="#5f9f74" stroke-width="1.600"/>${flower(x.toFixed(0), y.toFixed(0), k.toFixed(2), c, i % 4 === 2 ? '#ee8d72' : '#ffcf5c')}`; } return s; })();
    const grass = (() => { let s = '', seed = 21; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const x = (rnd() * W).toFixed(0), y = (770 + rnd() * 120).toFixed(0); s += `M${x} ${y} q-1 -6 -4 -8 M${x} ${y} q0 -7 1 -10 M${x} ${y} q2 -5 5 -7 `; } return `<path d="${s}" fill="none" stroke="#6fb184" stroke-width="1.700" stroke-linecap="round" opacity=".7"/>`; })();
    const wave = (() => { let d = ''; for (let x = -20; x <= W + 20; x += 10) d += `${x > -20 ? 'L' : 'M'}${x} ${(214 - 34 * Math.sin(2 * Math.PI * x / 540)).toFixed(1)}`; return d; })();
    // a line of kites and flags strung along a sine wave: the only trigonometry in the sky
    const flags = (() => { let s = ''; const cs = ['#f28ba2', '#ffd36b', '#8fcbb0', '#8fb4e2', '#c3b2e6']; for (let i = 0; i * 45 < W + 20; i++) { const x = i * 45, a = 2 * Math.PI * x / 540, y = 214 - 34 * Math.sin(a), r = Math.atan(-34 * 2 * Math.PI / 540 * Math.cos(a)) * 57.3; s += `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${r.toFixed(1)})">${cel('M-11 0 H11 L0 21 Z', cs[i % 5], { w: 1.2 })}</g>`; } return s; })();
    el.innerHTML = '<div class="sky"></div>' +
      `<svg class="waves" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs><linearGradient id="ar-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d8e8"/><stop offset=".45" stop-color="#d3ebe8"/><stop offset=".72" stop-color="#fdf0d8"/><stop offset="1" stop-color="#fbdcc8"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#ar-sky)"/>
        <circle cx="1180" cy="330" r="230" fill="url(#ar-warm)"/><circle cx="1180" cy="330" r="62" fill="#fff0b8"/><circle cx="1180" cy="330" r="50" fill="#ffe08f"/>
        <g fill="none" stroke-width="13" opacity=".5"><path d="M-60 700 C80 260 460 210 700 640" stroke="#f6a9ad"/><path d="M-46 706 C90 276 452 226 688 646" stroke="#fbd58f"/><path d="M-32 712 C100 292 444 242 676 652" stroke="#a9d9ba"/><path d="M-18 718 C110 308 436 258 664 658" stroke="#a9c6ea"/></g>
        <g class="drift">${cloud(180, 120, 2.1)}${cloud(1430, 130, 2.4)}${cloud(800, 92, 1.5)}${cloud(520, 330, 1.2, '#fffdf8', '#d9e6ea')}</g><g class="drift slow">${cloud(1020, 230, 1.3, '#fffaf0', '#e6dfd6')}${cloud(60, 380, 1.5, '#fffaf0', '#e2e2dc')}${cloud(1560, 420, 1.6, '#fffaf0', '#eadccf')}</g>
        <path d="${wave}" fill="none" stroke="#b9805c" stroke-width="2.600"/>${flags}
        <path d="M0 620 C140 560 260 560 400 610 C560 540 700 560 820 612 C980 540 1120 556 1260 604 C1400 552 1500 560 1600 590 V900 H0 Z" fill="#c3ddc4"/><path d="M0 690 C200 610 420 640 600 690 C800 610 1000 620 1180 676 C1340 620 1480 630 1600 668 V900 H0 Z" fill="#a9d1ae"/>
        ${[[60, 640, 0.55], [130, 622, 0.45], [470, 628, 0.5], [560, 650, 0.6], [760, 640, 0.5], [890, 622, 0.45], [1390, 616, 0.5], [1520, 628, 0.6]].map(([x, y, k], i) => (i % 2 ? cypress : tree)(x, y, k, i % 3 ? '#8fc4a0' : '#9fcfa4')).join('')}
        ${tower}<path d="M0 770 C220 690 420 730 640 768 C860 700 1080 716 1600 742 V900 H0 Z" fill="#96c9a2"/>${bakery}${boutique}
        <path d="M330 762 C420 780 380 820 520 834 C700 852 640 880 700 900 H560 C530 872 540 862 430 850 C300 834 340 790 296 762 Z" fill="#f7e2bd"/><path d="M1328 760 C1300 790 1180 796 1080 822 C960 852 960 876 940 900 H1080 C1090 872 1140 862 1220 836 C1330 804 1350 790 1354 760 Z" fill="#f7e2bd"/>
        ${tree(120, 780, 1.35, '#86c197')}${cypress(52, 790, 1.3, '#79b58d')}${tree(440, 760, 0.95, '#f3b4ba', '#a8765a')}${tree(1460, 772, 1.3, '#f3b4ba')}${cypress(1190, 770, 1.05, '#79b58d')}${tree(1552, 800, 1.5, '#86c197')}${tree(690, 772, 0.8, '#9fd0a2')}${cypress(960, 770, 0.8, '#79b58d')}
        ${sheep(560, 790, 1.1)}${sheep(610, 806, 0.9, 1)}${sheep(1130, 850, 1.2, 1)}
        <path d="M0 858 C260 806 520 850 800 866 C1080 836 1360 818 1600 850 V900 H0 Z" fill="#84bf95"/>${grass}${bush(230, 850, 1.3)}${bush(860, 868, 1.1)}${bush(1390, 846, 1.4)}${blooms}
        ${balloon(330, 300, 1.15, '#f28ba2', '#fff1dc', 'bob')}${balloon(1396, 330, 0.8, '#8fb4e2', '#ffe2a0', 'bob late')}
      </svg>` +
      '<div class="shade"></div>';
  }

  /* ================= Fill in the page ================= */
  function hydrate(scope) {
    scope = scope || document;
    scope.querySelectorAll('[data-scene]').forEach(el => buildScene(el));
    scope.querySelectorAll('[data-logo]').forEach(el => { el.innerHTML = logoSVG(); });
    scope.querySelectorAll('[data-title]').forEach(el => setText(el, el.dataset.title, el.dataset.style));
    scope.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  }

  root.Art = { icon, setText, hydrate, starPts, sparklePath, HEART, mix, lineOf, cel, fresh, oval, box, limb, bow, flower, cloud, tile, defs, heartAt, mirror, child, coach, skinOpt, skinLine };
  hydrate();
})(window);
