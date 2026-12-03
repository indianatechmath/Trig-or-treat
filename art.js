/*
 * TRIG ARCADE — art helpers
 * ---------------------------------------------------------------
 * Bubbly titles, small icons (hearts, stars, a play triangle, sparkles,
 * a crown) and the page background: a soft pastel sky with gingham,
 * clouds, twinkling sparkles, stars and hearts, and a gentle sine and
 * cosine ribbon. Everything is inline SVG/CSS, so the site needs no image
 * files and works offline. The theme scenes and coaches live in themes/.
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
    heart: `<svg class="icon icon-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9fcc"/><stop offset="1" stop-color="#f0508f"/></linearGradient></defs>
      <path d="${HEART}" fill="url(#hg)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="7.6" cy="8.2" rx="2.2" ry="1.4" fill="#fff" opacity=".6" transform="rotate(-30 7.6 8.2)"/></svg>`,
    star: `<svg class="icon icon-star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="${starPts(12, 12.6, 10.5, 0.48)}" fill="#ffd54a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9.5" cy="9.6" r="1.4" fill="#fff" opacity=".7"/></svg>`,
    starOff: `<svg class="icon icon-star-off" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="${starPts(12, 12.6, 10.5, 0.48)}" fill="#e9e1f7" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    play: `<svg class="play" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 3.5 Q4.5 2.7 4.5 4.4 L4.5 15.6 Q4.5 17.3 6 16.5 L16 11.2 Q17.4 10 16 8.8 Z" fill="currentColor"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${sparklePath(12, 12, 11)}" fill="#ffe27a" stroke="#fff" stroke-width="1.2"/></svg>`,
    crown: `<svg viewBox="0 0 40 30" aria-hidden="true" focusable="false"><path d="M4 26 L2 8 L12 16 L20 3 L28 16 L38 8 L36 26 Z" fill="#ffd54a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="2" cy="8" r="2.4" fill="#ff8cc6"/><circle cx="20" cy="3" r="2.6" fill="#8fc4ff"/><circle cx="38" cy="8" r="2.4" fill="#ff8cc6"/><rect x="6" y="21" width="28" height="3" rx="1.5" fill="#f2a81e"/></svg>`,
    bigHeart: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART}" fill="#ff9fcc" stroke="#fff" stroke-width="1.4"/></svg>`,
  };
  const icon = name => ICONS[name] || '';

  /* ================= Cute coach portraits ================= */
  // chibi({ skin, hair, hairStyle: 'short'|'pigtails'|'long', iris, outfit, collar, lashes, back, front })
  // back/front: extra SVG drawn behind the hair / on top of everything (hats, goggles, clips)
  function chibi(o) {
    const line = '#6b4b8f', skinLine = 'rgba(160, 90, 80, .45)';
    const HAIR_BACK = {
      short: '',
      pigtails: `<path d="M13 30 C6 32 5 44 10 50 C12 44 15 38 17 34 Z M51 30 C58 32 59 44 54 50 C52 44 49 38 47 34 Z" fill="${o.hair}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`,
      long: `<path d="M15 27 C12 13 22 8.5 32 8.5 C42 8.5 52 13 49 27 L52 50 C47 55 42 51 41 45 L23 45 C22 51 17 55 12 50 Z" fill="${o.hair}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`,
    }[o.hairStyle] || '';
    const BANGS = {
      short: `<path d="M15.5 28 C14.5 15 23 10 32 10 C41 10 49.5 15 48.5 28 C46.5 22.5 43 19.5 38.5 19.8 C36.6 23 33.5 24.2 30.4 22.6 C27.4 24.4 22 25 15.5 28 Z" fill="${o.hair}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`,
      pigtails: `<path d="M15.5 28 C15 15 23 10 32 10 C41 10 49 15 48.5 28 C45 23 39 20.5 33 20 L32 13.5 L31 20 C25 20.5 19 23 15.5 28 Z" fill="${o.hair}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`,
      long: `<path d="M15.5 28 C15 15 23 10 32 10 C41 10 49 15 48.5 28 C47 23 44.5 20.5 41 19.5 C38.5 22.5 35 23.4 31.5 21.6 C28.5 23.6 24 24.2 20 22.5 C18 24 16.5 26 15.5 28 Z" fill="${o.hair}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`,
    }[o.hairStyle] || '';
    // big anime eyes (the same style as the closet characters): lash line, two-tone iris, sparkles
    const eye = (x, flip) => `<g transform="translate(${x} 31.4) scale(.7)">
      <ellipse rx="5.4" ry="6.6" fill="#3a2236"/><ellipse cy="1" rx="4.4" ry="5.4" fill="${o.iris || '#8a5a3c'}"/>
      <ellipse cy="3" rx="3.4" ry="3" fill="#fff" opacity=".28"/><ellipse cy=".8" rx="2.1" ry="2.6" fill="#2a1626"/>
      <circle cx="-1.9" cy="-2.3" r="2" fill="#fff"/><circle cx="2.2" cy="3.1" r=".95" fill="#fff"/>
      <path d="M-6.1 -4.2 Q0 -9.6 6.1 -4.2" fill="none" stroke="#2a1626" stroke-width="1.9" stroke-linecap="round"/>
      ${o.lashes ? `<path d="M${flip ? -5.6 : 5.6} -5.2 L${flip ? -7.9 : 7.9} -7 M${flip ? -6.2 : 6.2} -3.2 L${flip ? -8.5 : 8.5} -4.2" stroke="#2a1626" stroke-width="1.1" stroke-linecap="round"/>` : ''}</g>`;
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      ${o.back || ''}${HAIR_BACK}
      <path d="M9 64 C11 51 21 46.5 32 46.5 C43 46.5 53 51 55 64 Z" fill="${o.outfit}" stroke="${line}" stroke-width=".9" stroke-linejoin="round"/>
      ${o.collar ? `<path d="M25 47.5 L32 54 L39 47.5 L36 46.6 L32 50 L28 46.6 Z" fill="${o.collar}" stroke="${line}" stroke-width=".7" stroke-linejoin="round"/>` : ''}
      <rect x="28" y="39" width="8" height="9" rx="3" fill="${o.skin}"/>
      <ellipse cx="32" cy="28.5" rx="16.5" ry="15.8" fill="${o.skin}" stroke="${skinLine}" stroke-width=".8"/>
      ${eye(25.5, true)}${eye(38.5, false)}
      <ellipse cx="21.2" cy="36.3" rx="3.2" ry="1.8" fill="#ff8fb0" opacity=".55"/><ellipse cx="42.8" cy="36.3" rx="3.2" ry="1.8" fill="#ff8fb0" opacity=".55"/>
      <path d="M28.8 37.4 Q32 41.6 35.2 37.4 Q32 38.6 28.8 37.4 Z" fill="#d1456f" stroke="#a83358" stroke-width=".5" stroke-linejoin="round"/>
      ${BANGS}${o.front || ''}
    </svg>`;
  }

  /* ================= Bubbly titles ================= */
  // style: logo | title | gold | gem | iron | stone | dirt | blue
  function setText(el, str, style) {
    const cls = !style || style === 'logo' || style === 'title' ? '' : ` bubbly-${style}`;
    el.innerHTML = `<span class="bubbly${cls}">${esc(str)}</span>`;
  }

  /* ================= Page background ================= */
  function buildScene(el) {
    const W = 1200, H = 800, mid = 610, amp = 46, period = 380;
    const curve = fn => { let d = ''; for (let x = -20; x <= W + 20; x += 8) d += `${x > -20 ? 'L' : 'M'}${x} ${(mid - amp * fn(2 * Math.PI * x / period)).toFixed(1)}`; return d; };
    const sp = [[90, 120, 16], [1080, 90, 20], [640, 60, 12], [300, 300, 10], [960, 330, 14], [160, 520, 12], [1130, 520, 16], [520, 220, 9], [780, 470, 10]];
    const st = [[220, 70, 14], [1010, 220, 12], [70, 330, 11], [880, 60, 10], [1150, 380, 12]];
    const ht = [[380, 110, 22], [1140, 210, 18], [40, 220, 16], [720, 330, 14], [260, 420, 16]];
    let deco = '';
    sp.forEach(([x, y, r], i) => { deco += `<path class="tw" style="animation-delay:${(i * 0.37).toFixed(2)}s" d="${sparklePath(x, y, r)}" fill="#fff6b8"/>`; });
    st.forEach(([x, y, r], i) => { deco += `<polygon class="tw" style="animation-delay:${(i * 0.53 + 0.2).toFixed(2)}s" points="${starPts(x, y, r, 0.48)}" fill="#ffe27a" stroke="#fff" stroke-width="2"/>`; });
    ht.forEach(([x, y, s], i) => { deco += `<path class="bob" style="animation-delay:${(i * 0.6).toFixed(2)}s" transform="translate(${x - s / 2} ${y - s / 2}) scale(${(s / 24).toFixed(2)})" d="${HEART}" fill="#ffb3d6" stroke="#fff" stroke-width="2"/>`; });
    const clouds = [[120, 790, 160, 60], [380, 805, 200, 70], [700, 795, 180, 64], [1000, 800, 220, 74], [1180, 785, 140, 56]]
      .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".85"/>`).join('');
    el.innerHTML = '<div class="sky"></div>' +
      `<svg class="waves" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <style>.tw{transform-box:fill-box;transform-origin:center;animation:twinkle 2.6s ease-in-out infinite}.bob{animation:bob 4s ease-in-out infinite}
        @keyframes twinkle{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}@keyframes bob{50%{transform:translateY(-8px)}}</style>
        <path d="${curve(Math.sin)}" fill="none" stroke="#ffb3d6" stroke-width="10" stroke-linecap="round" opacity=".55"/>
        <path d="${curve(Math.cos)}" fill="none" stroke="#b9d4ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16" opacity=".8"/>
        ${deco}${clouds}
      </svg>` +
      '<div class="shade"></div>';
  }

  /* ================= Fill in the page ================= */
  function hydrate(scope) {
    scope = scope || document;
    scope.querySelectorAll('[data-scene]').forEach(el => buildScene(el));
    scope.querySelectorAll('[data-title]').forEach(el => setText(el, el.dataset.title, el.dataset.style));
    scope.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  }

  root.Art = { icon, setText, hydrate, chibi, starPts, sparklePath, HEART };
  hydrate();
})(window);
