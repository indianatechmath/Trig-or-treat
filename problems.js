/*
 * TRIG ARCADE — question bank
 * ---------------------------------------------------------------
 * 1,200 trigonometry practice questions: 4 levels × 300.
 *   Level 1  Trig Basics
 *   Level 2  Graphs & Inverses
 *   Level 3  Identities & Equations
 *   Level 4  Applications
 *
 * Every question comes from a template with a fixed random seed, so the
 * same 1,200 questions are built on every computer, offline. Look-alike
 * questions are kept out (see "Look-alike rules" near the end).
 *
 * How the answer key is checked: each template works out the answer the
 * way a student would (exact values, identities, formulas) and ALSO
 * computes it a second way with plain floating-point math (Math.sin, a
 * numeric search for the roots of an equation, coordinates of the
 * triangle, complex arithmetic, ...). The two must agree, and every wrong
 * choice must disagree. tests.js repeats those checks for all 1,200.
 */
(function (root) {
  'use strict';

  const PER_LEVEL = 300;
  const PI = Math.PI, TAU = 2 * Math.PI, D2R = Math.PI / 180;
  const MINUS = '−';
  const SIX = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
  const COF = { sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' };
  const RECIP = { sin: 'csc', csc: 'sin', cos: 'sec', sec: 'cos', tan: 'cot', cot: 'tan' };
  const BASEF = { sin: 'sin', csc: 'sin', cos: 'cos', sec: 'cos', tan: 'tan', cot: 'tan' };
  const ROMAN = ['', 'I', 'II', 'III', 'IV'];
  const mod = (a, m) => ((a % m) + m) % m;

  /* ================= Rationals ================= */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  function fr(n, d) {
    if (n && typeof n === 'object') return n;
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g + 0, d: d / g };
  }
  const qneg = a => { a = fr(a); return fr(-a.n, a.d); };
  const qadd = (a, b) => { a = fr(a); b = fr(b); return fr(a.n * b.d + b.n * a.d, a.d * b.d); };
  const qsub = (a, b) => qadd(a, qneg(b));
  const qmul = (a, b) => { a = fr(a); b = fr(b); return fr(a.n * b.n, a.d * b.d); };
  const qdiv = (a, b) => { a = fr(a); b = fr(b); return fr(a.n * b.d, a.d * b.n); };
  const qv = a => { a = fr(a); return a.n / a.d; };
  const qabs = a => { a = fr(a); return fr(Math.abs(a.n), a.d); };
  const qmod = (a, m) => { a = fr(a); return fr(mod(a.n, m * a.d), a.d); };
  const qeq = (a, b) => { a = fr(a); b = fr(b); return a.n === b.n && a.d === b.d; };

  /* ================= Exact numbers: sums of c·√r ================= */
  function sqf(n) { let k = 1, m = n; for (let p = 2; p * p <= m; p++) while (m % (p * p) === 0) { m /= p * p; k *= p; } return { k, m }; }
  function xnorm(ts) {
    const map = new Map();
    ts.forEach(t => {
      if (!t.c.n) return;
      const s = sqf(t.r), c = qmul(t.c, s.k);
      map.set(s.m, map.has(s.m) ? qadd(map.get(s.m), c) : c);
    });
    const out = [];
    map.forEach((c, r) => { if (c.n !== 0) out.push({ c, r }); });
    return out.sort((a, b) => a.r - b.r);
  }
  const X = (c, r) => xnorm([{ c: fr(c), r: r || 1 }]);
  const xadd = (...as) => xnorm([].concat(...as));
  const xscale = (A, q) => xnorm(A.map(t => ({ c: qmul(t.c, q), r: t.r })));
  const xneg = A => xscale(A, -1);
  const xsub = (A, B) => xadd(A, xneg(B));
  const xmul = (A, B) => { const o = []; A.forEach(s => B.forEach(t => o.push({ c: qmul(s.c, t.c), r: s.r * t.r }))); return xnorm(o); };
  function xinv(A) {
    if (A.length === 1) { const t = A[0]; return xnorm([{ c: qdiv(1, qmul(t.c, t.r)), r: t.r }]); }
    if (A.length === 2) {
      const [s, t] = A;
      const den = qsub(qmul(qmul(s.c, s.c), s.r), qmul(qmul(t.c, t.c), t.r));
      if (den.n === 0) throw new Error('xinv: zero denominator');
      return xscale([s, { c: qneg(t.c), r: t.r }], qdiv(1, den));
    }
    throw new Error('xinv: cannot invert ' + JSON.stringify(A));
  }
  const xdiv = (A, B) => xmul(A, xinv(B));
  const xval = A => A.reduce((s, t) => s + qv(t.c) * Math.sqrt(t.r), 0);
  const xzero = A => A.length === 0;
  const xabs = A => (xval(A) < 0 ? xneg(A) : A);
  const xpow = (A, n) => { let P = X(1); for (let i = 0; i < n; i++) P = xmul(P, A); return P; };
  const xsqrtQ = q => { q = fr(q); return q.n === 0 ? [] : X(fr(1, q.d), q.n * q.d); }; // √(n/d) = √(nd)/d
  const xIsOne = A => A.length === 1 && A[0].r === 1 && A[0].c.n === 1 && A[0].c.d === 1;
  const xIsInt = A => A.length === 1 && A[0].r === 1 && A[0].c.d === 1;

  /* ================= HTML ================= */
  const fracH = (a, b) => `<span class="frac"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const sqrtH = s => `<span class="sqrt">√<span class="rad">${s}</span></span>`;
  const M = s => `<span class="m">${s}</span>`;
  const I = s => `<i>${s}</i>`;
  const sup = s => `<sup>${s}</sup>`;
  const xI = '<i>x</i>', yI = '<i>y</i>', thI = '<i>θ</i>', kI = '<i>k</i>', iI = '<i>i</i>', rI = '<i>r</i>';
  const alI = '<i>α</i>', beI = '<i>β</i>';
  const sgnNum = v => (v < 0 ? MINUS : '') + Math.abs(v);
  const rnd = (v, dp) => (v < 0 ? -1 : 1) * Number(Math.abs(v).toFixed(dp));
  const numH = (v, dp) => { const a = Math.abs(v).toFixed(dp); return (v < 0 && Number(a) !== 0 ? MINUS : '') + a; };
  function qH(q) { q = fr(q); const a = Math.abs(q.n); return (q.n < 0 ? MINUS : '') + (q.d === 1 ? String(a) : fracH(a, q.d)); }
  function piH(q) {
    q = fr(q);
    if (q.n === 0) return '0';
    const a = Math.abs(q.n), top = (a === 1 ? '' : a) + 'π';
    return (q.n < 0 ? MINUS : '') + (q.d === 1 ? top : fracH(top, q.d));
  }
  function kpiH(q) {
    q = fr(q);
    const a = Math.abs(q.n), top = (a === 1 ? '' : a) + kI + 'π';
    return (q.n < 0 ? MINUS : '') + (q.d === 1 ? top : fracH(top, q.d));
  }
  const degH = d => `${d < 0 ? MINUS : ''}${Math.abs(d)}°`;
  const radH = d => piH(fr(d, 180));                       // degrees -> "kπ/n"
  const angH = (d, rad) => (rad ? radH(d) : degH(d));
  // "sin 30°", "sin(π/6)", "sin(−45°)"
  const trigAt = (f, d, rad) => (rad ? `${f}(${radH(d)})` : d < 0 ? `${f}(${degH(d)})` : `${f} ${degH(d)}`);
  function coefH(q, body) { q = fr(q); if (q.n === q.d) return body; if (q.n === -q.d) return MINUS + body; return qH(q) + body; }
  const kx = m => (m === 1 ? xI : `${m}${xI}`);
  const fk = (f, m) => (m === 1 ? `${f} ${xI}` : `${f}(${m}${xI})`);
  const fk2 = (f, m) => (m === 1 ? `${f}${sup(2)}${xI}` : `${f}${sup(2)}(${m}${xI})`);
  function xH(A) {
    if (A === null) return 'Undefined';
    if (!A.length) return '0';
    let L = 1;
    A.forEach(t => { L = lcm(L, t.c.d); });
    let ks = A.map(t => ({ k: t.c.n * (L / t.c.d), r: t.r }));
    let g = L;
    ks.forEach(t => { g = gcd(g, t.k); });
    ks = ks.map(t => ({ k: t.k / g, r: t.r }));
    L /= g;
    ks.sort((a, b) => (a.r === 1 ? -1 : b.r === 1 ? 1 : b.r - a.r));
    let neg = '';
    if (ks.every(t => t.k < 0) && (ks.length === 1 || L > 1)) { neg = MINUS; ks = ks.map(t => ({ k: -t.k, r: t.r })); }
    else if (ks[0].k < 0 && ks.some(t => t.k > 0)) { const i = ks.findIndex(t => t.k > 0); ks.unshift(ks.splice(i, 1)[0]); }
    const one = t => { const a = Math.abs(t.k); return t.r === 1 ? String(a) : (a === 1 ? '' : a) + sqrtH(t.r); };
    const num = ks.map((t, i) => (i === 0 ? (t.k < 0 ? MINUS : '') : (t.k < 0 ? ' − ' : ' + ')) + one(t)).join('');
    return neg + (L === 1 ? num : fracH(num, L));
  }
  // a + bi with exact parts
  function complexH(a, b) {
    let im = null;
    if (!xzero(b)) {
      const neg = xval(b) < 0, m = neg ? xneg(b) : b;
      im = { neg, body: xIsOne(m) ? iI : m.length > 1 ? `(${xH(m)})${iI}` : `${xH(m)}${iI}` };
    }
    if (xzero(a)) return im ? (im.neg ? MINUS : '') + im.body : '0';
    return im ? `${xH(a)} ${im.neg ? '−' : '+'} ${im.body}` : xH(a);
  }
  const cisH = (rH, q) => `${rH === '1' ? '' : rH}(cos ${piH(q)} + ${iI} sin ${piH(q)})`;
  const vecH = (a, b) => `⟨${a}, ${b}⟩`;
  const ptH = (a, b) => `(${a}, ${b})`;

  /* ================= Choices ================= */
  const Ch = (h, v) => ({ h, v });
  const cX = A => (A === null ? Ch('Undefined', 'undef') : Ch(xH(A), xval(A)));
  const cQ = q => Ch(qH(q), qv(q));
  const cI = v => Ch(sgnNum(v), v);
  const cNum = (v, dp, unit) => Ch(numH(v, dp) + (unit || ''), rnd(v, dp));
  const cPi = (q, unit) => Ch(piH(q) + (unit || ''), qv(q) * PI);
  const cDeg = d => Ch(degH(d), d);
  const wrapM = c => Ch(M(c.h), c.v);   // for 'plain' questions whose choices still need math styling

  function same(a, b, tol) {
    if (Array.isArray(a) || Array.isArray(b)) {
      return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i], tol));
    }
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= (tol || 1e-9 * (1 + Math.abs(a) + Math.abs(b)));
    return a === b;
  }

  /* ================= Exact trig values (multiples of 15°) ================= */
  function sinBase(d) {
    switch (d) {
      case 0: return [];
      case 15: return xadd(X(fr(1, 4), 6), X(fr(-1, 4), 2));
      case 30: return X(fr(1, 2));
      case 45: return X(fr(1, 2), 2);
      case 60: return X(fr(1, 2), 3);
      case 75: return xadd(X(fr(1, 4), 6), X(fr(1, 4), 2));
      case 90: return X(1);
    }
    throw new Error('sinBase ' + d);
  }
  function sinX(d) {
    d = mod(d, 360);
    if (d <= 90) return sinBase(d);
    if (d <= 180) return sinBase(180 - d);
    if (d <= 270) return xneg(sinBase(d - 180));
    return xneg(sinBase(360 - d));
  }
  const cosX = d => sinX(90 - d);
  function trigX(f, d) {
    const s = sinX(d), c = cosX(d);
    switch (f) {
      case 'sin': return s;
      case 'cos': return c;
      case 'tan': return xzero(c) ? null : xdiv(s, c);
      case 'cot': return xzero(s) ? null : xdiv(c, s);
      case 'sec': return xzero(c) ? null : xinv(c);
      case 'csc': return xzero(s) ? null : xinv(s);
    }
    throw new Error('trigX ' + f);
  }
  // all angles in [0°, 360°) (multiples of 15°) where f(angle) equals the exact value A
  function solveSpecial(f, A) {
    const v = xval(A), out = [];
    for (let d = 0; d < 360; d += 15) {
      const t = trigX(f, d);
      if (t !== null && Math.abs(xval(t) - v) < 1e-12) out.push(d);
    }
    return out;
  }
  const SPEC_DEG = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const NONAXIS_DEG = SPEC_DEG.filter(d => d % 90 !== 0);
  const SPECIAL_X = [[], X(1), X(-1), X(fr(1, 2)), X(fr(-1, 2)), X(fr(1, 2), 2), X(fr(-1, 2), 2), X(fr(1, 2), 3), X(fr(-1, 2), 3),
    X(1, 3), X(-1, 3), X(fr(1, 3), 3), X(fr(-1, 3), 3), X(1, 2), X(-1, 2), X(2), X(-2), X(fr(2, 3), 3), X(fr(-2, 3), 3)];
  const refDeg = d => { const a = mod(d, 360); return a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a; };
  const quadOf = d => { const a = mod(d, 360); return a % 90 === 0 ? 0 : Math.floor(a / 90) + 1; };
  const SIGNQ = { sin: [0, 1, 1, -1, -1], cos: [0, 1, -1, -1, 1], tan: [0, 1, -1, 1, -1] };
  const POSQ = { sin: 'I and II', cos: 'I and IV', tan: 'I and III' };
  const NEGQ = { sin: 'III and IV', cos: 'II and III', tan: 'II and IV' };

  /* ================= Plain floating-point math (the independent check) ================= */
  const TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan, csc: t => 1 / Math.sin(t), sec: t => 1 / Math.cos(t), cot: t => Math.cos(t) / Math.sin(t) };
  function trigN(f, t) {
    const s = Math.sin(t), c = Math.cos(t);
    const den = { sin: 1, cos: 1, tan: c, sec: c, csc: s, cot: s }[f];
    if (Math.abs(den) < 1e-12) return 'undef';
    return TRIG[f](t);
  }
  // the angle in [0, 2π) in the given quadrant whose f equals v
  function angleFrom(f, v, quad) {
    if (f === 'csc') { f = 'sin'; v = 1 / v; } else if (f === 'sec') { f = 'cos'; v = 1 / v; } else if (f === 'cot') { f = 'tan'; v = 1 / v; }
    let t;
    if (f === 'sin') t = (quad === 1 || quad === 4) ? Math.asin(v) : PI - Math.asin(v);
    else if (f === 'cos') t = (quad === 1 || quad === 2) ? Math.acos(v) : -Math.acos(v);
    else t = (quad === 1 || quad === 4) ? Math.atan(v) : Math.atan(v) + PI;
    return mod(t, TAU);
  }
  // all roots of fn on [0, 2π): sign changes (bisection) and touching zeros (golden-section search)
  function rootScan(fn) {
    const N = 7200, h = TAU / N, roots = [];
    const add = x => { if (x >= TAU - 1e-7) x = 0; if (!roots.some(r => Math.abs(r - x) < 1e-6)) roots.push(x); };
    const ys = [];
    for (let i = 0; i <= N + 1; i++) ys.push(fn(i * h));
    for (let i = 0; i < N; i++) {
      const y0 = ys[i], y1 = ys[i + 1], x0 = i * h;
      if (!Number.isFinite(y0)) continue;
      if (Math.abs(y0) < 1e-13) { add(x0); continue; }
      if (Number.isFinite(y1) && y0 * y1 < 0) {
        let a = x0, b = x0 + h, fa = y0;
        for (let k = 0; k < 80; k++) { const m = (a + b) / 2, fm = fn(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        const m = (a + b) / 2;
        if (Math.abs(fn(m)) < 1e-7) add(m);
      }
      const yp = i > 0 ? ys[i - 1] : fn(-h);
      if (Number.isFinite(yp) && Number.isFinite(y1) && Math.abs(y0) < 1e-3 && Math.abs(y0) <= Math.abs(yp) && Math.abs(y0) <= Math.abs(y1)) {
        let a = x0 - h, b = x0 + h;
        const g = (Math.sqrt(5) - 1) / 2;
        for (let k = 0; k < 100; k++) {
          const c = b - g * (b - a), d = a + g * (b - a);
          if (Math.abs(fn(c)) < Math.abs(fn(d))) b = d; else a = c;
        }
        const m = (a + b) / 2;
        if (Math.abs(fn(m)) < 1e-10) add(mod(m, TAU));
      }
    }
    return roots.sort((p, q) => p - q);
  }
  // b + k·step (radians) that fall in [0, 2π), sorted
  function inWindow(bases, step) {
    const out = [];
    bases.forEach(b => {
      for (let k = -80; k <= 80; k++) {
        let x = b + k * step;
        if (x > -1e-9 && x < TAU - 1e-9) { x = Math.max(0, x); if (!out.some(y => Math.abs(y - x) < 1e-9)) out.push(x); }
      }
    });
    return out.sort((p, q) => p - q);
  }
  const SIGP = [0.37, 1.13, 1.91, 2.57, 3.33, 4.21, 5.07, 5.89];
  const sig = fn => SIGP.map(fn);
  function sampleMinMax(fn, a, b) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 6000; i++) { const y = fn(a + (b - a) * i / 6000); if (y < lo) lo = y; if (y > hi) hi = y; }
    return [lo, hi];
  }
  // triangle with angles A, B (degrees) and side c = 1, found by intersecting two rays
  function triFromAngles(Ad, Bd) {
    const A = Ad * D2R, B = Bd * D2R;
    // t(cos A, sin A) = (1, 0) + s(−cos B, sin B)
    const det = -Math.cos(A) * Math.sin(B) - Math.cos(B) * Math.sin(A);
    const t = -Math.sin(B) / det, s = -Math.sin(A) / det;
    return { a: s, b: t, c: 1 };
  }
  // SSA: angle A (deg), sides a (opposite A) and b. Returns the possible angles B (deg)
  function ssaSolutions(Ad, a, b) {
    const A = Ad * D2R, Cx = b * Math.cos(A), Cy = b * Math.sin(A);
    const disc = a * a - Cy * Cy;
    if (disc < -1e-12) return [];
    const xs = disc < 1e-12 ? [Cx] : [Cx - Math.sqrt(disc), Cx + Math.sqrt(disc)];
    return xs.filter(x => x > 1e-9).map(x => 180 - Math.atan2(Cy, Cx - x) / D2R).sort((p, q) => p - q);
  }
  // SAS: sides a, b with included angle C (deg). Returns coordinates of the triangle
  const sasPts = (a, b, Cd) => ({ C: [0, 0], B: [a, 0], A: [b * Math.cos(Cd * D2R), b * Math.sin(Cd * D2R)] });
  // SSS: coordinates with C at the origin and B on the x-axis
  function sssPts(a, b, c) {
    const x = (a * a + b * b - c * c) / (2 * a);
    return { C: [0, 0], B: [a, 0], A: [x, Math.sqrt(b * b - x * x)] };
  }
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const angleAt = (P, Q, R) => { // angle at P between PQ and PR, degrees
    const u = [Q[0] - P[0], Q[1] - P[1]], v = [R[0] - P[0], R[1] - P[1]];
    return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) / D2R;
  };
  const shoelace = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
  const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const cdiv = (p, q) => { const d = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
  const cpolar = z => polarV(Math.hypot(z[0], z[1]), Math.atan2(z[1], z[0]));   // angle in [0, 2π), with 2π − ε folded to 0
  const crect = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  // canonical [modulus, angle in [0, 2π)] for choices; angle 2π-ε folds to 0
  const polarV = (r, t) => { let a = mod(t, TAU); if (a > TAU - 1e-9) a = 0; return [r, a]; };

  /* ================= Solution sets ================= */
  const setDegH = degs => (degs.length ? degs.map(radH).join(', ') : 'No solution');
  function cSet(degs) {
    const u = [...new Set(degs.map(d => mod(d, 360)))].sort((a, b) => a - b);
    return Ch(setDegH(u), u.map(d => d * D2R));
  }
  function cSetQ(qs) { // rational multiples of π, each reduced to [0, 2)
    const u = [];
    qs.map(q => qmod(q, 2)).forEach(q => { if (!u.some(p => qeq(p, q))) u.push(q); });
    u.sort((a, b) => qv(a) - qv(b));
    return Ch(u.length ? u.map(piH).join(', ') : 'No solution', u.map(q => qv(q) * PI));
  }

  /* ================= Graph (SVG) ================= */
  function graphSVG(fn, xmaxQ, stepQ, ylo, yhi) {
    const W = 360, H = 214, L = 34, R = 12, T = 12, B = 28;
    const xmax = qv(xmaxQ) * PI;
    const sx = x => L + (x / xmax) * (W - L - R);
    const sy = y => T + ((yhi - y) / (yhi - ylo)) * (H - T - B);
    const f2 = v => v.toFixed(1);
    let s = `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of the function">`;
    const yStep = yhi - ylo > 10 ? 2 : 1;
    for (let y = Math.ceil(ylo); y <= Math.floor(yhi); y++) {
      if (y % yStep) continue;
      s += `<line class="g-grid" x1="${L}" x2="${W - R}" y1="${f2(sy(y))}" y2="${f2(sy(y))}"/>`;
      s += `<text class="g-lab" x="${L - 6}" y="${f2(sy(y) + 4)}" text-anchor="end">${sgnNum(y)}</text>`;
    }
    for (let k = 1; qv(qmul(stepQ, k)) <= qv(xmaxQ) + 1e-9; k++) {
      const q = qmul(stepQ, k), x = sx(qv(q) * PI);
      const lab = q.d === 1 ? (q.n === 1 ? 'π' : q.n + 'π') : (q.n === 1 ? '' : q.n) + 'π/' + q.d;
      s += `<line class="g-grid" x1="${f2(x)}" x2="${f2(x)}" y1="${T}" y2="${H - B}"/>`;
      s += `<text class="g-lab" x="${f2(x)}" y="${H - B + 17}" text-anchor="middle">${lab}</text>`;
    }
    if (ylo < 0 && yhi > 0) s += `<line class="g-axis" x1="${L}" x2="${W - R}" y1="${f2(sy(0))}" y2="${f2(sy(0))}"/>`;
    s += `<line class="g-axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>`;
    const pts = [];
    for (let i = 0; i <= 480; i++) { const x = xmax * i / 480; pts.push(`${f2(sx(x))},${f2(sy(fn(x)))}`); }
    s += `<polyline class="g-curve" points="${pts.join(' ')}"/></svg>`;
    return s;
  }

  /* ================= Shared word-problem helper ================= */
  // known × or ÷ sin/cos/tan(θ): the right formula, the other five, and "calculator in radian mode"
  function trigCalc(known, deg, fn, op, dp, unit) {
    const T = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
    const val = (g, o, t) => (o === '*' ? known * T[g](t) : known / T[g](t));
    const truth = val(fn, op, deg * D2R);
    const ws = [val(fn, op, deg)];
    ['sin', 'cos', 'tan'].forEach(g => ['*', '/'].forEach(o => { if (g !== fn || o !== op) ws.push(val(g, o, deg * D2R)); }));
    const mk = v => cNum(v, dp, unit);
    return { truth, tol: 0.5 * Math.pow(10, -dp) + 1e-9, ans: mk(truth), wrongs: ws.filter(v => Number.isFinite(v) && v > 0).map(mk) };
  }
  const opH = (known, fn, deg, op) => (op === '*' ? `${known} ${fn} ${deg}°` : fracH(String(known), `${fn} ${deg}°`));

  /* ======================================================================
   * LEVEL 1 — Trig Basics (angles, right triangles, the unit circle,
   *           the other trig functions)
   * ==================================================================== */
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]];

  const L1 = [
    function degToRad(r) {
      if (r.f() < 0.25) {   // a decimal answer
        const d = r.ri(7, 350);
        if (d % 15 === 0) return null;
        const v = d * D2R;
        return {
          topic: 'Degrees to radians', expr: '',
          prompt: r.pick([`Convert ${d}° to radians. Round to the nearest hundredth.`, `A sprinkler turns through ${d}°. How many radians is that, to the nearest hundredth?`,
            `How many radians are in ${d}°? Round to the nearest hundredth.`, `A protractor shows an angle of ${d}°. Write it in radians, rounded to the nearest hundredth.`]),
          truth: d * PI / 180, tol: 0.0051, ans: cNum(v, 2),
          wrongs: [d * PI, d / PI, d * 180 / PI, d / 180, d * PI / 360, d * PI / 90].map(w => cNum(w, 2)),
          steps: [`Multiply by ${M(fracH('π', '180°'))}.`, `${M(`${d} · ${fracH('π', 180)} ≈ ${numH(v, 2)}`)}`],
        };
      }
      const d = r.pick([15, 20, 30, 36, 40, 45, 60, 72, 75, 80, 90, 105, 120, 135, 140, 150, 160, 165, 180, 200, 210, 225, 240, 252, 270,
        288, 300, 315, 330, 345, 360, 405, 420, 450, 480, 495, 540, 600, 630, 720, -30, -45, -60, -75, -90, -120, -135, -150, -180, -210,
        -240, -270, -300, -315, -330]);
      const q = fr(d, 180), dH = M(degH(d));
      const forms = [['Convert the angle to radians.', degH(d)], [`Write ${dH} in radians, as a multiple of π.`, ''], [`Which radian measure is equal to ${dH}?`, ''],
        [`An angle in standard position measures ${dH}. What is its radian measure?`, '']];
      if (d > 0 && d <= 360) forms.push([`A gate swings open through ${dH}. Give this angle in radians.`, ''], [`A dial is turned ${dH}. How many radians is that?`, ''], [`A skateboarder spins ${dH}. How many radians does she turn?`, '']);
      if (d < 0) forms.push([`A dial is turned ${M(degH(-d))} clockwise, so the angle is ${dH}. Write it in radians.`, '']);
      const [prompt, expr] = r.pick(forms);
      return {
        topic: 'Degrees to radians', prompt, expr,
        truth: d * PI / 180, ans: cPi(q),
        wrongs: [cPi(fr(d, 360)), cPi(fr(d, 90)), cPi(qneg(q)), cPi(fr(180, d)), cPi(qadd(q, fr(1, 2))), cPi(qsub(q, fr(1, 4))), cPi(qadd(q, 1))],
        steps: [`To change degrees to radians, multiply by ${M(fracH('π', '180°'))}.`,
          `${M(`${degH(d)} · ${fracH('π', '180°')} = ${fracH(sgnNum(d) + 'π', '180')}`)}`,
          `Simplify the fraction: ${M(piH(q))}.`],
      };
    },

    function radToDeg(r) {
      if (r.f() < 0.3) {
        const t = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 1.2, 0.8, 2.4, 3.5, 4.2, 0.3, 1.7, 2.8, 0.6, 1.4, 3.8, 4.6, 5.5, 6]);
        const deg = t * 180 / PI, tH = `${t} radian${t === 1 ? '' : 's'}`;
        const [prompt, expr] = r.pick([['Convert to degrees. Round to the nearest tenth.', tH], [`A pendulum swings through ${tH}. How many degrees is that, to the nearest tenth?`, ''],
          [`How many degrees are in ${tH}? Round to the nearest tenth.`, ''], [`A door opens through ${tH}. Give the angle in degrees, to the nearest tenth.`, '']]);
        return {
          topic: 'Radians to degrees', prompt, expr,
          truth: t / D2R, tol: 0.051, ans: cNum(deg, 1, '°'),
          wrongs: [t * 180, t * 90 / PI, t * 360 / PI, t * 60, t * PI * 10, t * 100].map(v => cNum(v, 1, '°')),
          steps: [`Multiply by ${M(fracH('180°', 'π'))}.`, `${M(`${t} · ${fracH('180°', 'π')} = ${fracH(numH(t * 180, 0) + '°', 'π')} ≈ ${numH(deg, 1)}°`)}`],
        };
      }
      const den = r.pick([2, 3, 4, 5, 6, 9, 10, 12, 18]);
      let k;
      do { k = r.ri(1, 4 * den); } while (k % den === 0);
      if (r.f() < 0.15) k = -k;
      const q = fr(k, den), deg = Math.round(qv(q) * 180), pH = M(piH(q));
      const forms = [['Convert the angle to degrees.', piH(q)], [`Write ${pH} radians in degrees.`, ''], [`What is the degree measure of an angle of ${pH} radians?`, ''],
        [`Which degree measure is equal to ${pH}?`, '']];
      if (k > 0) forms.push([`A wheel turns through ${pH} radians. How many degrees is that?`, ''], [`A robot arm rotates ${pH} radians. How many degrees does it rotate?`, '']);
      const [prompt, expr] = r.pick(forms);
      return {
        topic: 'Radians to degrees', prompt, expr,
        truth: (qv(q) * PI) / D2R, tol: 1e-6, ans: cDeg(deg),
        wrongs: [cDeg(deg * 2), cDeg(deg / 2), cDeg(deg + 180), cDeg(180 - deg), cDeg(-deg), cDeg(360 - deg), cDeg(q.n * 180)],
        steps: [`To change radians to degrees, multiply by ${M(fracH('180°', 'π'))}.`,
          `${M(`${piH(q)} · ${fracH('180°', 'π')} = ${qH(q)} · 180° = ${degH(deg)}`)}`],
      };
    },

    function coterminal(r) {
      if (r.f() < 0.6) {
        let t;
        do { t = 5 * r.ri(-144, 216); } while ((t >= 0 && t < 360) || t % 360 === 0);
        const a = mod(t, 360), n = Math.abs(t - a) / 360;
        return {
          topic: 'Coterminal angles', prompt: 'Find the angle between 0° and 360° that is coterminal with this angle.', expr: degH(t),
          truth: mod(Math.atan2(Math.sin(t * D2R), Math.cos(t * D2R)) / D2R, 360), tol: 1e-6, ans: cDeg(a),
          wrongs: [cDeg(mod(-t, 360)), cDeg(t % 360), cDeg(mod(a + 180, 360)), cDeg(mod(180 - a, 360)), cDeg(mod(a + 90, 360)), cDeg(mod(a - 90, 360))],
          steps: [`Coterminal angles differ by a multiple of 360°.`,
            `${t < 0 ? 'Add' : 'Subtract'} 360° ${n === 1 ? 'once' : `${n} times`}: ${M(`${degH(t)} ${t < 0 ? '+' : '−'} ${n === 1 ? '' : n + ' · '}360° = ${degH(a)}`)}.`],
        };
      }
      const den = r.pick([3, 4, 6]);
      let k;
      do { k = r.ri(-4 * den, 6 * den); } while ((k >= 0 && k < 2 * den) || k % (2 * den) === 0 || gcd(k, den) === den);
      const q = fr(k, den), a = qmod(q, 2), n = Math.abs(qv(qsub(q, a))) / 2;
      return {
        topic: 'Coterminal angles', prompt: 'Find the angle in [0, 2π) that is coterminal with this angle.', expr: piH(q),
        truth: mod(Math.atan2(Math.sin(qv(q) * PI), Math.cos(qv(q) * PI)), TAU), tol: 1e-9, ans: cPi(a),
        wrongs: [cPi(qmod(qneg(q), 2)), cPi(qmod(qadd(a, 1), 2)), cPi(qmod(qsub(1, a), 2)), cPi(qsub(q, qv(q) > 0 ? 2 : -2)), cPi(qmod(qadd(a, fr(1, 2)), 2)), cPi(qmod(qsub(a, fr(1, 2)), 2))],
        steps: [`Coterminal angles differ by a multiple of 2π.`,
          `${qv(q) < 0 ? 'Add' : 'Subtract'} 2π ${n === 1 ? 'once' : `${n} times`}: ${M(`${piH(q)} ${qv(q) < 0 ? '+' : '−'} ${n === 1 ? '' : n + ' · '}2π = ${piH(a)}`)}.`],
      };
    },

    function referenceAngle(r) {
      const rad = r.f() < 0.4;
      let d;
      if (rad) {
        const den = r.pick([3, 4, 6]);
        let k;
        do { k = r.ri(1, 4 * den); } while ((2 * k) % den === 0);
        d = k * 180 / den;
        if (r.f() < 0.15) d = -d;
      } else {
        do { d = 5 * r.ri(1, 71); } while (d % 90 === 0);
        if (r.f() < 0.2) d += r.pick([360, -360]);
      }
      const a = mod(d, 360), ref = refDeg(d), qd = quadOf(d);
      const mk = x => (rad ? cPi(fr(x, 180)) : cDeg(x));
      const truthDeg = Math.acos(Math.abs(Math.cos(d * D2R))) / D2R;
      const how = { 1: `${angH(a, rad)} is already acute`, 2: `${M(`${angH(180, rad)} − ${angH(a, rad)} = ${angH(ref, rad)}`)}`,
        3: `${M(`${angH(a, rad)} − ${angH(180, rad)} = ${angH(ref, rad)}`)}`, 4: `${M(`${angH(360, rad)} − ${angH(a, rad)} = ${angH(ref, rad)}`)}` }[qd];
      return {
        topic: 'Reference angles', prompt: 'Find the reference angle.', expr: angH(d, rad),
        truth: rad ? truthDeg * D2R : truthDeg, tol: 1e-6, ans: mk(ref),
        wrongs: [mk(mod(180 - a, 360)), mk(90 - ref), mk(a), mk(mod(a - 180, 360)), mk(360 - a), mk(ref + 90), mk(mod(a + 180, 360))],
        steps: [d !== a ? `First find a coterminal angle from 0 to ${angH(360, rad)}: ${M(angH(a, rad))}.` : null,
          `${M(angH(a, rad))} is in Quadrant ${ROMAN[qd]}.`,
          `The reference angle is the acute angle to the x-axis: ${how}.`].filter(Boolean),
      };
    },

    function arcSector(r) {
      const R = r.ri(2, 15), rad = r.f() < 0.4, area = r.f() < 0.45;
      const d = r.pick([20, 30, 36, 40, 45, 60, 72, 80, 90, 120, 135, 150, 210, 225, 240, 270, 300]);
      const q = fr(d, 180), unit = r.pick(['cm', 'in.', 'm', 'ft']), u2 = unit === 'in.' ? 'in.²' : unit + '²';
      const given = `${rI} = ${R} ${unit}, &nbsp; ${thI} = ${angH(d, rad)}`;
      if (!area) {
        const s = qmul(q, R);
        return {
          topic: 'Arc length', prompt: 'Find the length of the arc cut off by the central angle θ on a circle of radius r. Give an exact answer.',
          expr: given, truth: R * d * D2R, ans: cPi(s, ' ' + unit),
          wrongs: [Ch(`${R * d} ${unit}`, R * d), cPi(qmul(q, fr(R * R, 2)), ' ' + unit), cPi(fr(2 * R), ' ' + unit), cPi(qmul(s, fr(1, 2)), ' ' + unit), cPi(qmul(s, 2), ' ' + unit), cPi(qdiv(q, R), ' ' + unit)],
          steps: [rad ? null : `Change θ to radians: ${M(`${degH(d)} = ${piH(q)}`)}.`,
            `Arc length: ${M(`<i>s</i> = ${rI}${thI} = ${R} · ${piH(q)} = ${piH(s)}`)} ${unit}.`].filter(Boolean),
        };
      }
      const A = qmul(q, fr(R * R, 2));
      return {
        topic: 'Sector area', prompt: 'Find the area of the sector with central angle θ on a circle of radius r. Give an exact answer.',
        expr: given, truth: 0.5 * R * R * d * D2R, ans: cPi(A, ' ' + u2),
        wrongs: [cPi(qmul(q, R * R), ' ' + u2), cPi(qmul(q, R), ' ' + u2), cPi(fr(R * R), ' ' + u2), Ch(`${R * R * d / 2} ${u2}`, R * R * d / 2), cPi(qmul(q, fr(R, 2)), ' ' + u2)],
        steps: [rad ? null : `Change θ to radians: ${M(`${degH(d)} = ${piH(q)}`)}.`,
          `Sector area: ${M(`<i>A</i> = ${fracH(1, 2)}${rI}${sup(2)}${thI} = ${fracH(1, 2)} · ${R * R} · ${piH(q)} = ${piH(A)}`)} ${u2}.`].filter(Boolean),
      };
    },

    function angularSpeed(r) {
      const n = 5 * r.ri(2, 24), R = r.ri(2, 15), unit = r.pick(['in.', 'cm', 'ft']);
      if (r.f() < 0.5) {
        return {
          topic: 'Angular speed', prompt: `A wheel with radius ${R} ${unit} turns at ${n} revolutions per minute. Find its angular speed in radians per minute.`, expr: '',
          truth: n * TAU, ans: cPi(fr(2 * n), ' rad/min'),
          wrongs: [cPi(fr(n), ' rad/min'), Ch(`${n} rad/min`, n), Ch(`${360 * n} rad/min`, 360 * n), cPi(fr(2 * n * R), ' rad/min'), cPi(fr(4 * n), ' rad/min'), Ch(`${fracH(n, '2π')} rad/min`, n / TAU)],
          steps: [`One revolution is 2π radians.`, `${M(`ω = ${n} · 2π = ${piH(fr(2 * n))}`)} radians per minute.`],
        };
      }
      return {
        topic: 'Linear speed', prompt: `A wheel with radius ${R} ${unit} turns at ${n} revolutions per minute. How fast is a point on the edge of the wheel moving (linear speed)?`, expr: '',
        truth: n * TAU * R, ans: cPi(fr(2 * n * R), ` ${unit}/min`),
        wrongs: [cPi(fr(2 * n), ` ${unit}/min`), cPi(fr(n * R), ` ${unit}/min`), Ch(`${n * R} ${unit}/min`, n * R), cPi(fr(4 * n * R), ` ${unit}/min`), cPi(fr(2 * n * R * R), ` ${unit}/min`)],
        steps: [`Angular speed: ${M(`ω = ${n} · 2π = ${piH(fr(2 * n))}`)} rad/min.`, `Linear speed: ${M(`<i>v</i> = ${rI}ω = ${R} · ${piH(fr(2 * n))} = ${piH(fr(2 * n * R))}`)} ${unit}/min.`],
      };
    },

    function rightRatio(r) {
      const [p, q, h] = r.pick(TRIPLES), k = r.pick([1, 1, 2, 3]), sw = r.f() < 0.5;
      const a = (sw ? q : p) * k, b = (sw ? p : q) * k, c = h * k;
      const ang = r.pick(['A', 'B']), f = r.pick(SIX);
      const opp = ang === 'A' ? a : b, adj = ang === 'A' ? b : a;
      const RAT = { sin: [opp, c], cos: [adj, c], tan: [opp, adj], csc: [c, opp], sec: [c, adj], cot: [adj, opp] };
      const RAT2 = { sin: [adj, c], cos: [opp, c], tan: [adj, opp], csc: [c, adj], sec: [c, opp], cot: [opp, adj] };
      const chR = ([n, d]) => cQ(fr(n, d));
      const hide = r.f() < 0.5 ? r.pick(['a', 'b', 'c']) : null;
      const side = { a, b, c };
      const shown = ['a', 'b', 'c'].filter(s => s !== hide).map(s => `${I(s)} = ${side[s]}`).join(', &nbsp; ');
      const pyth = hide === 'c' ? `${M(`${I('c')} = ${sqrtH(`${a}${sup(2)} + ${b}${sup(2)}`)} = ${c}`)}`
        : hide ? `${M(`${I(hide)} = ${sqrtH(`${c}${sup(2)} − ${hide === 'a' ? b : a}${sup(2)}`)} = ${side[hide]}`)}` : '';
      return {
        topic: 'Right-triangle ratios',
        prompt: `Right triangle ${I('ABC')} has ${I('C')} = 90°. Side ${I('a')} is opposite ${I('A')}, ${I('b')} is opposite ${I('B')}, and ${I('c')} is the hypotenuse. Find ${f} ${I(ang)}.`,
        expr: shown, truth: trigN(f, Math.atan2(opp, adj)), ans: chR(RAT[f]),
        wrongs: SIX.filter(g => g !== f).map(g => chR(RAT[g])).concat([chR(RAT2[f])]),
        steps: [hide ? `Find the missing side with the Pythagorean theorem: ${pyth}.` : null,
          `For angle ${I(ang)}: opposite = ${opp}, adjacent = ${adj}, hypotenuse = ${c}.`,
          `${M(`${f} ${I(ang)} = ${fracH(RAT[f][0], RAT[f][1])} = ${qH(fr(RAT[f][0], RAT[f][1]))}`)}`].filter(Boolean),
      };
    },

    function rightSide(r) {
      const NAME = { hyp: 'hypotenuse', adj: 'leg next to that angle', opp: 'leg opposite that angle' };
      if (r.f() < 0.6) {
        const deg = r.ri(12, 78), known = r.ri(5, 60);
        const given = r.pick(['hyp', 'adj', 'opp']);
        const find = r.pick(['hyp', 'adj', 'opp'].filter(s => s !== given));
        const RULE = { 'hyp>opp': ['sin', '*'], 'hyp>adj': ['cos', '*'], 'adj>opp': ['tan', '*'], 'opp>adj': ['tan', '/'], 'opp>hyp': ['sin', '/'], 'adj>hyp': ['cos', '/'] };
        const [fn, op] = RULE[`${given}>${find}`];
        const c = trigCalc(known, deg, fn, op, 1, '');
        const rel = { sin: 'sin θ = opposite / hypotenuse', cos: 'cos θ = adjacent / hypotenuse', tan: 'tan θ = opposite / adjacent' }[fn];
        return Object.assign(c, {
          topic: 'Solving right triangles',
          prompt: `In a right triangle, one acute angle is θ = ${deg}° and the ${NAME[given]} is ${known}. Find the ${NAME[find]}. Round to the nearest tenth.`,
          expr: '',
          steps: [`Use ${rel}.`, `${M(`${find === 'hyp' ? 'hypotenuse' : find === 'opp' ? 'opposite' : 'adjacent'} = ${opH(known, fn, deg, op)} ≈ ${numH(c.truth, 1)}`)}`, 'Make sure your calculator is in degree mode.'],
        });
      }
      // find the angle from two sides
      const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
      const k = r.pick([1, 2, 3]), pair = r.pick(['oh', 'ah', 'oa']);
      let o = p * k, a = q * k;
      if (r.f() < 0.5) { const t = o; o = a; a = t; }
      const hy = h * k;
      const theta = Math.atan2(o, a) / D2R;
      const ratio = { oh: o / hy, ah: a / hy, oa: o / a }[pair];
      const inv = { oh: 'sin', ah: 'cos', oa: 'tan' }[pair];
      const label = { oh: [`opposite θ is ${o}`, `hypotenuse is ${hy}`], ah: [`next to θ is ${a}`, `hypotenuse is ${hy}`], oa: [`opposite θ is ${o}`, `next to θ is ${a}`] }[pair];
      const inverse = { sin: Math.asin, cos: Math.acos, tan: Math.atan };
      const ws = [90 - theta, theta * D2R];
      ['sin', 'cos', 'tan'].forEach(g => { if (g !== inv && (g === 'tan' || ratio <= 1)) ws.push(inverse[g](ratio) / D2R); });
      ws.push(Math.atan(1 / ratio) / D2R);
      return {
        topic: 'Solving right triangles',
        prompt: `In a right triangle, the leg ${label[0]} and the ${label[1]}. Find the acute angle θ to the nearest tenth of a degree.`,
        expr: '', truth: theta, tol: 0.051, ans: cNum(theta, 1, '°'), wrongs: ws.filter(v => v > 0 && v < 180).map(v => cNum(v, 1, '°')),
        steps: [`The two sides give ${inv} θ: ${M(`${inv} θ = ${qH(fr(pair === 'oh' ? o : pair === 'ah' ? a : o, pair === 'oa' ? a : hy))}`)}.`,
          `${M(`θ = ${inv}${sup('−1')}(${qH(fr(pair === 'oh' ? o : pair === 'ah' ? a : o, pair === 'oa' ? a : hy))}) ≈ ${numH(theta, 1)}°`)} (degree mode).`],
      };
    },

    function specialTriangle(r) {
      const kind = r.pick(['45', '30', '30']);
      const NAMES = kind === '45' ? { leg: 'each leg', hyp: 'the hypotenuse' } : { short: 'the shorter leg (opposite 30°)', long: 'the longer leg (opposite 60°)', hyp: 'the hypotenuse' };
      const RATIO = kind === '45' ? { leg: Math.sin(PI / 4), hyp: 1 } : { short: Math.sin(PI / 6), long: Math.sin(PI / 3), hyp: 1 };
      const MULT = kind === '45' ? { leg: X(1), hyp: X(1, 2) } : { short: X(1), long: X(1, 3), hyp: X(2) };
      const keys = Object.keys(NAMES), given = r.pick(keys), find = r.pick(keys.filter(s => s !== given));
      const g = r.ri(2, 12);
      const G = r.f() < 0.3 && given !== 'short' && given !== 'leg' ? xmul(X(g), MULT[given]) : X(g);
      const unitX = xdiv(G, MULT[given]);                 // the "x" in x, x√3, 2x  or  x, x, x√2
      const A = xmul(unitX, MULT[find]);
      const mults = [X(1), X(2), X(fr(1, 2)), X(1, 2), X(fr(1, 2), 2), X(1, 3), X(fr(1, 3), 3), X(fr(2, 3), 3), X(fr(1, 2), 3)];
      const pattern = kind === '45' ? `${xI}, &nbsp;${xI}, &nbsp;${xI}${sqrtH(2)}` : `${xI}, &nbsp;${xI}${sqrtH(3)}, &nbsp;2${xI}`;
      return {
        topic: 'Special right triangles',
        prompt: `In a ${kind === '45' ? '45°-45°-90°' : '30°-60°-90°'} triangle, ${NAMES[given]} is ${M(xH(G))}. Find ${find === 'leg' ? 'the length of each leg' : NAMES[find]}. Give an exact answer.`,
        expr: '', truth: xval(G) / RATIO[given] * RATIO[find], ans: cX(A),
        wrongs: mults.map(m => cX(xmul(G, m))),
        steps: [`The sides are in the pattern ${M(pattern)}.`,
          `Here ${M(`${xI} = ${xH(unitX)}`)}.`, `So ${find === 'leg' ? 'each leg' : NAMES[find].split(' (')[0]} is ${M(xH(A))}.`],
      };
    },

    function elevation(r) {
      const S = [
        { t: (k, d) => `You stand ${k} ft from the base of a tree. The angle of elevation to the top of the tree is ${d}°. How tall is the tree?`, k: [20, 90], d: [20, 65], fn: 'tan', op: '*', u: ' ft', note: 'tan θ = height / distance' },
        { t: (k, d) => `From the top of a ${k}-ft lighthouse, the angle of depression to a boat is ${d}°. How far is the boat from the base of the lighthouse?`, k: [60, 200], d: [8, 40], fn: 'tan', op: '/', u: ' ft', note: 'tan θ = height / distance, so distance = height / tan θ' },
        { t: (k, d) => `A ${k}-ft ladder leans against a wall and makes a ${d}° angle with the ground. How high up the wall does it reach?`, k: [10, 30], d: [55, 80], fn: 'sin', op: '*', u: ' ft', note: 'sin θ = height / ladder' },
        { t: (k, d) => `A ${k}-ft ladder leans against a wall and makes a ${d}° angle with the ground. How far is the foot of the ladder from the wall?`, k: [10, 30], d: [55, 80], fn: 'cos', op: '*', u: ' ft', note: 'cos θ = distance / ladder' },
        { t: (k, d) => `A kite string is ${k} m long and makes a ${d}° angle with the ground. How high is the kite?`, k: [40, 150], d: [25, 70], fn: 'sin', op: '*', u: ' m', note: 'sin θ = height / string' },
        { t: (k, d) => `A plane flying at ${k} ft sees the airport at an angle of depression of ${d}°. What is the horizontal distance to the airport?`, k: [2000, 9000], d: [5, 30], fn: 'tan', op: '/', u: ' ft', note: 'tan θ = altitude / distance' },
        { t: (k, d) => `A ramp is ${k} ft long and rises at an angle of ${d}°. How high does it rise?`, k: [8, 40], d: [4, 15], fn: 'sin', op: '*', u: ' ft', note: 'sin θ = rise / ramp length' },
        { t: (k, d) => `A ${k}-m pole casts a shadow when the sun is ${d}° above the horizon. How long is the shadow?`, k: [4, 25], d: [20, 70], fn: 'tan', op: '/', u: ' m', note: 'tan θ = pole / shadow' },
        { t: (k, d) => `A kite is ${k} m above the ground and its string makes a ${d}° angle with the ground. How long is the string?`, k: [20, 90], d: [25, 70], fn: 'sin', op: '/', u: ' m', note: 'sin θ = height / string' },
        { t: (k, d) => `From a point on the ground, the angle of elevation to the top of a ${k}-m building is ${d}°. How far is the point from the building?`, k: [20, 150], d: [15, 70], fn: 'tan', op: '/', u: ' m', note: 'tan θ = height / distance' },
      ];
      const s = r.pick(S), k = s.k[1] > 1000 ? 100 * r.ri(s.k[0] / 100, s.k[1] / 100) : r.ri(s.k[0], s.k[1]), d = r.ri(s.d[0], s.d[1]);
      const c = trigCalc(k, d, s.fn, s.op, 1, s.u);
      return Object.assign(c, {
        topic: 'Angles of elevation & depression', prompt: s.t(k, d) + ' Round to the nearest tenth.', expr: '',
        steps: [`Draw the right triangle. Here ${s.note}.`, `${M(`${opH(k, s.fn, d, s.op)} ≈ ${numH(c.truth, 1)}`)}${s.u}.`, 'Make sure your calculator is in degree mode.'],
      });
    },

    function unitCircle(r) {
      const f = r.pick(['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'sin', 'cos', 'tan']);
      let d = r.pick(SPEC_DEG);
      if (r.f() < 0.25) d += r.pick([-360, 360]);
      const rad = r.f() < 0.6, a = mod(d, 360), A = trigX(f, d), ref = refDeg(d), qd = quadOf(d);
      const cand = [];
      if (A !== null) { cand.push(xneg(A)); if (!xzero(A)) cand.push(xinv(A), xneg(xinv(A))); cand.push(xabs(A)); }
      cand.push(trigX(COF[f], d), trigX(f, ref), trigX(COF[f], ref));
      const cof = trigX(COF[f], d); if (cof !== null) cand.push(xneg(cof));
      cand.push(null, [], X(1), X(-1));
      const s = sinX(a), c = cosX(a);
      const steps = [];
      if (d !== a) steps.push(`${M(angH(d, rad))} is coterminal with ${M(angH(a, rad))}.`);
      if (qd === 0) steps.push(`On the unit circle, ${M(angH(a, rad))} is the point ${M(ptH(xH(c), xH(s)))}: ${M(`cos = ${xH(c)}, &nbsp;sin = ${xH(s)}`)}.`);
      else steps.push(`Reference angle ${M(angH(ref, rad))}, Quadrant ${ROMAN[qd]}, where ${f} is ${SIGNQ[BASEF[f]][qd] > 0 ? 'positive' : 'negative'}.`);
      const def = { tan: 'sin / cos', csc: '1 / sin', sec: '1 / cos', cot: 'cos / sin' }[f];
      steps.push(`${def ? `${f} = ${def}${A === null ? ', and the denominator is 0, so it is undefined' : ''}: ` : ''}${M(`${trigAt(f, d, rad)} = ${xH(A)}`)}.`);
      return {
        topic: 'Unit circle values', prompt: 'Find the exact value.', expr: trigAt(f, d, rad),
        truth: trigN(f, d * D2R), ans: cX(A), wrongs: cand.map(cX), steps,
      };
    },

    function quadrantSigns(r) {
      const fams = r.sample([['sin', 'csc'], ['cos', 'sec'], ['tan', 'cot']], 2);
      const f1 = r.pick(fams[0]), f2 = r.pick(fams[1]), s1 = r.pick([1, -1]), s2 = r.pick([1, -1]);
      const qd = [1, 2, 3, 4].find(q => SIGNQ[BASEF[f1]][q] === s1 && SIGNQ[BASEF[f2]][q] === s2);
      const numeric = [1, 2, 3, 4].filter(q => Math.sign(TRIG[f1]((q * 90 - 45) * D2R)) === s1 && Math.sign(TRIG[f2]((q * 90 - 45) * D2R)) === s2);
      const where = (f, s) => `${f} ${thI} ${s > 0 ? '&gt; 0' : '&lt; 0'} in Quadrants ${(s > 0 ? POSQ : NEGQ)[BASEF[f]]}`;
      return {
        topic: 'Signs in the quadrants', plain: true,
        prompt: 'In which quadrant does θ lie?', expr: `${f1} ${thI} ${s1 > 0 ? '&gt;' : '&lt;'} 0 &nbsp; and &nbsp; ${f2} ${thI} ${s2 > 0 ? '&gt;' : '&lt;'} 0`,
        truth: numeric.length === 1 ? 'Q' + numeric[0] : 'none', ans: Ch(`Quadrant ${ROMAN[qd]}`, 'Q' + qd),
        wrongs: [1, 2, 3, 4].filter(q => q !== qd).map(q => Ch(`Quadrant ${ROMAN[q]}`, 'Q' + q)).concat([Ch('No quadrant works', 'none')]),
        steps: [`${M(where(f1, s1))}.`, `${M(where(f2, s2))}.`, `Both are true only in Quadrant ${ROMAN[qd]}.`],
      };
    },

    function oneRatio(r) {
      let X0, Y0, R0, rN;
      if (r.f() < 0.7) {
        const [p, q, h] = r.pick(TRIPLES.slice(0, 6)), sw = r.f() < 0.5;
        X0 = X(sw ? p : q); Y0 = X(sw ? q : p); R0 = X(h); rN = h;
      } else {
        const [h, l] = r.pick([[3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 1], [6, 1], [7, 2], [7, 3], [6, 5]]);
        const other = X(1, h * h - l * l), sw = r.f() < 0.5;
        X0 = sw ? X(l) : other; Y0 = sw ? other : X(l); R0 = X(h); rN = h;
      }
      const quad = r.ri(1, 4), sx = quad === 1 || quad === 4 ? 1 : -1, sy = quad <= 2 ? 1 : -1;
      const x = xscale(X0, sx), y = xscale(Y0, sy), R = R0;
      const RAT = { sin: [y, R], cos: [x, R], tan: [y, x], csc: [R, y], sec: [R, x], cot: [x, y] };
      const val = f => xdiv(RAT[f][0], RAT[f][1]);
      const g = r.pick(['sin', 'cos', 'tan', 'sin', 'cos', 'csc', 'sec', 'cot']);
      const f = r.pick(SIX.filter(h => h !== g && h !== RECIP[g]));
      const G = val(g), A = val(f);
      const swapped = xdiv(f === 'sin' || f === 'csc' ? xscale(X0, sy) : f === 'cos' || f === 'sec' ? xscale(Y0, sx) : xscale(X0, sy), f === 'tan' || f === 'cot' ? xscale(Y0, sx) : R);
      const missing = (g === 'sin' || g === 'csc') ? 'x' : (g === 'cos' || g === 'sec') ? 'y' : 'r';
      const mVal = missing === 'x' ? x : missing === 'y' ? y : R;
      return {
        topic: 'Finding the other trig values', prompt: `θ is in Quadrant ${ROMAN[quad]}. Find ${f} θ.`, expr: `${g} ${thI} = ${xH(G)}`,
        truth: TRIG[f](angleFrom(g, xval(G), quad)), ans: cX(A),
        wrongs: [xneg(A), xinv(A), xneg(xinv(A)), val(COF[f]), xneg(val(COF[f])), swapped, xneg(swapped)].map(cX),
        steps: [`In Quadrant ${ROMAN[quad]}, ${I('x')} is ${sx > 0 ? 'positive' : 'negative'} and ${I('y')} is ${sy > 0 ? 'positive' : 'negative'}.`,
          `From ${M(`${g} ${thI} = ${xH(G)}`)}, use ${M(`${I('x')}${sup(2)} + ${I('y')}${sup(2)} = ${rI}${sup(2)}`)} to get ${M(`${I(missing)} = ${xH(mVal)}`)} (${M(`${rI} = ${rN}`)}).`,
          `${M(`${f} ${thI} = ${xH(A)}`)}.`],
      };
    },

    function angleWords(r) {
      const deg = r.f() < 0.35;
      const S = r.pick([
        () => { const n = r.pick([5, 10, 12, 15, 20, 25, 35, 40, 45, 50, 55]); return { t: `The minute hand of a clock moves for ${n} minutes. Through what angle does it turn`, part: fr(n, 60), why: `A full turn takes 60 minutes, so it turns ${M(fracH(n, 60))} of a circle.` }; },
        () => { const h = r.pick([1, 2, 4, 5, 7, 8, 10, 11]); return { t: `The hour hand of a clock moves from 12 to ${h}. Through what angle does it turn`, part: fr(h, 12), why: `A full turn is 12 hours, so it turns ${M(fracH(h, 12))} of a circle.` }; },
        () => { const n = r.pick([5, 6, 8, 9, 10, 12, 16]); return { t: `A pizza is cut into ${n} equal slices. What is the central angle of one slice`, part: fr(1, n), why: `One slice is ${M(fracH(1, n))} of the whole circle.` }; },
        () => { const [a, b] = r.pick([[1, 3], [3, 4], [2, 5], [5, 6], [3, 8], [5, 8], [7, 12], [2, 3], [4, 5], [5, 12], [3, 10]]); return { t: `A wheel turns ${a}/${b} of a full revolution. Through what angle does it turn`, part: fr(a, b), why: `It turns ${M(fracH(a, b))} of a full circle.` }; },
        () => { const n = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 15, 16, 20]); return { t: `The Earth turns once every 24 hours. Through what angle does it turn in ${n} hours`, part: fr(n, 24), why: `A full turn takes 24 hours, so it turns ${M(fracH(n, 24))} of a circle.` }; },
        () => { const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { t: `A Ferris wheel has ${n} cars spaced evenly around it. What is the angle between two neighboring cars`, part: fr(1, n), why: `Neighboring cars are ${M(fracH(1, n))} of a full turn apart.` }; },
        () => { const [k, n] = r.pick([[2, 5], [3, 8], [5, 6], [7, 10], [4, 9], [5, 12], [7, 8], [3, 5]]); return { t: `A runner goes ${k}/${n} of the way around a circular track. Through what angle (measured at the center) does she move`, part: fr(k, n), why: `She covers ${M(fracH(k, n))} of the full circle.` }; },
      ])();
      const P = S.part, q = qmul(P, 2), d = qv(P) * 360;
      const ans = deg ? cDeg(d) : cPi(q);
      const wrongs = deg ? [cDeg(qv(P) * 180), cDeg(qv(P) * 720), Ch(piH(q), qv(q) * PI), cDeg(360 - d), cDeg(d + 30), cDeg(d / 2 + 90)]
        : [cPi(P), cPi(qmul(q, 2)), Ch(degH(d), d), cPi(qsub(2, q)), cPi(qadd(q, fr(1, 6))), cPi(qadd(q, fr(1, 2)))];
      return {
        topic: 'Angles in real life', prompt: `${S.t}, in ${deg ? 'degrees' : 'radians'}?`, expr: '',
        truth: deg ? qv(P) * 360 : qv(P) * TAU, ans, wrongs,
        steps: [S.why, deg ? `${M(`${qH(P)} · 360° = ${degH(d)}`)}` : `${M(`${qH(P)} · 2π = ${piH(q)}`)}`],
      };
    },

    function angleFacts(r) {
      const form = r.pick(['coterm', 'quad', 'quad', 'refBack', 'negCoterm']), rad = r.f() < 0.4;
      const mk = d => (rad ? cPi(fr(d, 180)) : cDeg(d));
      const pickAngle = (lo, hi) => {   // a non-axis angle in degrees between lo and hi (radian-friendly when rad)
        let d;
        do { d = rad ? r.pick([30, 45, 60]) * r.ri(Math.ceil(lo / 60), Math.floor(hi / 30)) : 5 * r.ri(lo / 5, hi / 5); } while (d % 90 === 0 || d < lo || d > hi);
        return d;
      };
      if (form === 'coterm') {
        const X0 = pickAngle(-300, 700), k = r.pick([-2, -1, 1, 2]), A = X0 + 360 * k;
        const unit = rad ? 1 / D2R : 1;
        return {
          topic: 'Coterminal angles', prompt: `Which angle is coterminal with ${M(angH(X0, rad))}?`, expr: '', plain: true,
          pred: v => { const m = mod(v * unit - X0, 360); return Math.min(m, 360 - m) < 1e-6; }, ans: wrapM(mk(A)),
          wrongs: [mk(X0 + 180 + 360 * k), mk(-X0), mk(X0 + 90), mk(180 - X0), mk(X0 - 90 + 360 * k), mk(360 - X0 + 360 * k)].map(wrapM),
          steps: [`Coterminal angles differ by a whole number of full turns (${rad ? '2π' : '360°'}).`, `${M(`${angH(X0, rad)} ${k > 0 ? '+' : '−'} ${Math.abs(k) === 1 ? '' : Math.abs(k) + ' · '}${rad ? '2π' : '360°'} = ${angH(A, rad)}`)}`],
        };
      }
      if (form === 'quad') {
        const X0 = r.f() < 0.5 ? pickAngle(370, 1000) : -pickAngle(10, 700);
        const t = X0 * D2R, s = Math.sin(t), c = Math.cos(t), qn = s > 0 ? (c > 0 ? 1 : 2) : (c < 0 ? 3 : 4), a = mod(X0, 360);
        return {
          topic: 'Quadrants of angles', plain: true, expr: '',
          prompt: r.pick([`In which quadrant does the terminal side of ${M(angH(X0, rad))} lie?`, `An angle of ${M(angH(X0, rad))} is drawn in standard position. Which quadrant is it in?`,
            `A spinner arrow starts pointing along the positive ${xI}-axis and turns through ${M(angH(X0, rad))} (positive means counterclockwise). In which quadrant does it stop?`,
            `Where does the terminal side of an angle of ${M(angH(X0, rad))} end up?`]),
          truth: 'Q' + qn, ans: Ch(`Quadrant ${ROMAN[quadOf(X0)]}`, 'Q' + quadOf(X0)),
          wrongs: [1, 2, 3, 4].filter(q => q !== quadOf(X0)).map(q => Ch(`Quadrant ${ROMAN[q]}`, 'Q' + q)).concat([Ch('On an axis', 'axis')]),
          steps: [`Add or subtract full turns: ${M(angH(X0, rad))} is coterminal with ${M(angH(a, rad))}.`, `${M(angH(a, rad))} is between ${M(angH(90 * (quadOf(X0) - 1), rad))} and ${M(angH(90 * quadOf(X0), rad))}, so it is in Quadrant ${ROMAN[quadOf(X0)]}.`],
        };
      }
      if (form === 'refBack') {
        const R = rad ? r.pick([30, 45, 60, 36, 18, 72, 20, 40]) : 5 * r.ri(1, 17), qd = r.ri(2, 4);
        if (rad && R % 15 && ![36, 18, 72, 20, 40].includes(R)) return null;
        const A = [0, R, 180 - R, 180 + R, 360 - R][qd];
        const sx = qd === 1 || qd === 4 ? 1 : -1, sy = qd <= 2 ? 1 : -1;
        const truthD = mod(Math.atan2(sy * Math.sin(R * D2R), sx * Math.cos(R * D2R)) / D2R, 360);
        return {
          topic: 'Reference angles', plain: true, prompt: `Which angle in Quadrant ${ROMAN[qd]} has a reference angle of ${M(angH(R, rad))}?`, expr: '',
          truth: rad ? truthD * D2R : truthD, tol: 1e-6, ans: wrapM(mk(A)),
          wrongs: [R, 180 - R, 180 + R, 360 - R, 90 + R, 270 - R].filter(v => v !== A).map(v => wrapM(mk(v))),
          steps: [`In Quadrant ${ROMAN[qd]}, an angle with reference angle ${M('<i>r</i>')} is ${M({ 2: `${angH(180, rad)} − <i>r</i>`, 3: `${angH(180, rad)} + <i>r</i>`, 4: `${angH(360, rad)} − <i>r</i>` }[qd])}.`,
            `${M(angH(A, rad))}`],
        };
      }
      const X0 = pickAngle(10, 1000);
      if (X0 % 360 === 0) return null;
      const A = mod(X0, 360) - 360;
      const truthD = mod(Math.atan2(Math.sin(X0 * D2R), Math.cos(X0 * D2R)) / D2R, 360) - 360;
      return {
        topic: 'Coterminal angles', prompt: `Find the coterminal angle between ${rad ? `${MINUS}2π and 0` : '−360° and 0°'}.`, expr: angH(X0, rad),
        truth: rad ? truthD * D2R : truthD, tol: 1e-6, ans: mk(A),
        wrongs: [mk(-X0), mk(mod(X0, 360)), mk(-mod(X0, 360)), mk(A + 180), mk(A - 360 < -720 ? A + 90 : A - 360), mk(-360 - A)],
        steps: [`Subtract full turns until the angle is between ${rad ? `${MINUS}2π and 0` : '−360° and 0°'}.`, `${M(`${angH(X0, rad)} → ${angH(A, rad)}`)}`],
      };
    },

    function compSupp(r) {
      const rad = r.f() < 0.35, comp = r.f() < 0.5;
      let d;
      if (rad) { const den = r.pick([3, 4, 5, 6, 8, 9, 10, 12]); const k = r.ri(1, comp ? Math.ceil(den / 2) - 1 : den - 1); if (k < 1 || 2 * k === den) return null; d = 180 * k / den; }
      else d = comp ? r.ri(3, 87) + r.pick([0, 0, 0.5]) : r.ri(3, 177) + r.pick([0, 0, 0.5]);
      if (comp && d >= 90) return null;
      const mk = v => (rad ? cPi(fr(Math.round(v * 1e6), 180e6)) : cDeg(v));
      const A = comp ? 90 - d : 180 - d;
      const dH = M(angH(d, rad));
      const P = comp ? r.pick([
        `Find the complement of ${dH}.`,
        `Two angles are complementary. One of them is ${dH}. What is the other?`,
        `The angle of elevation to the top of a tower is ${dH}. What angle does the line of sight make with a vertical line?`,
        `In a right triangle, one acute angle is ${dH}. What is the other acute angle?`,
      ]) : r.pick([
        `Find the supplement of ${dH}.`,
        `Two angles are supplementary. One of them is ${dH}. What is the other?`,
        `Two angles form a straight line. One of them is ${dH}. What is the other?`,
      ]);
      const truthD = comp ? Math.asin(Math.cos(d * D2R)) / D2R : Math.atan2(Math.sin(d * D2R), -Math.cos(d * D2R)) / D2R;
      return {
        topic: 'Complements & supplements', plain: true, prompt: P, expr: '',
        truth: rad ? truthD * D2R : truthD, tol: 1e-6, ans: wrapM(mk(A)),
        wrongs: [comp ? 180 - d : 90 - d, 360 - d, Math.abs(d - 90), 90 + d, 270 - d, comp ? 2 * (90 - d) : 180 + d].filter(v => v > 0).map(v => wrapM(mk(v))),
        steps: [`${comp ? 'Complementary angles add up to ' + (rad ? M(fracH('π', 2)) : '90°') : 'Supplementary angles add up to ' + (rad ? 'π' : '180°')}.`,
          `${M(`${angH(comp ? 90 : 180, rad)} − ${angH(d, rad)} = ${rad ? piH(fr(Math.round(A * 1e6), 180e6)) : degH(A)}`)}`],
      };
    },

    function dms(r) {
      const form = r.pick(['toDec', 'toDec', 'toDMS', 'toDMS', 'secs']), D = r.ri(2, 178);
      const ctx = r.pick(['', 'A surveyor measures an angle of ', 'A ship’s navigator records a bearing of ', 'A telescope is tilted at ', 'A roof is pitched at ']);
      if (form === 'toDec') {
        const Mn = r.ri(1, 59);
        const ang = `${D}°${Mn}′`;
        return {
          topic: 'Degrees, minutes & seconds', prompt: ctx ? `${ctx}${ang}. Write it in decimal degrees, rounded to the nearest hundredth.` : 'Write the angle in decimal degrees, rounded to the nearest hundredth.', expr: ctx ? '' : ang,
          truth: (D * 60 + Mn) / 60, tol: 0.0051, ans: cNum(D + Mn / 60, 2, '°'),
          wrongs: [D + Mn / 100, D + Mn / 3600, D + 60 / Mn, D + Mn / 30, D + 1 - Mn / 60, (D + Mn) / 60].map(v => cNum(v, 2, '°')),
          steps: [`One minute is ${M(fracH(1, 60))} of a degree.`, `${M(`${D} + ${fracH(Mn, 60)} ≈ ${numH(D + Mn / 60, 2)}°`)}`],
        };
      }
      if (form === 'toDMS') {
        const k = r.ri(1, 19), dec = k / 20, mins = 3 * k, digits = Math.round(dec * 100);
        const ang = `${D + dec}°`;
        const opt = (dd, mm) => Ch(`${dd}°${mm}′`, dd * 60 + mm);
        return {
          topic: 'Degrees, minutes & seconds', prompt: ctx ? `${ctx}${ang}. Write it in degrees and minutes.` : 'Write the angle in degrees and minutes.', expr: ctx ? '' : ang,
          truth: Math.round((D + dec) * 60), ans: opt(D, mins),
          wrongs: [digits < 60 ? opt(D, digits) : opt(D, digits - 40), opt(D, 60 - mins), mins + 10 < 60 ? opt(D, mins + 10) : opt(D, mins - 20), mins > 10 ? opt(D, mins - 10) : opt(D, mins + 20), opt(D + 1, mins), opt(D, Math.round(dec * 36))],
          steps: [`Multiply the decimal part by 60: ${M(`${dec} · 60 = ${mins}`)} minutes.`, `${M(`${D + dec}° = ${D}°${mins}′`)}`],
        };
      }
      const Mn = r.ri(1, 59), Sc = r.ri(1, 59), ang = `${D}°${Mn}′${Sc}″`;
      const v = D + Mn / 60 + Sc / 3600;
      return {
        topic: 'Degrees, minutes & seconds', prompt: ctx ? `${ctx}${ang}. Write it in decimal degrees, rounded to the nearest thousandth.` : 'Write the angle in decimal degrees, rounded to the nearest thousandth.', expr: ctx ? '' : ang,
        truth: (D * 3600 + Mn * 60 + Sc) / 3600, tol: 0.00051, ans: cNum(v, 3, '°'),
        wrongs: [D + Mn / 100 + Sc / 10000, D + Mn / 60 + Sc / 60, D + (Mn + Sc) / 60, D + Mn / 3600 + Sc / 60, D + Mn / 60, D + Mn / 60 + Sc / 600].map(x => cNum(x, 3, '°')),
        steps: [`Minutes are ${M(fracH(1, 60))} of a degree and seconds are ${M(fracH(1, 3600))} of a degree.`, `${M(`${D} + ${fracH(Mn, 60)} + ${fracH(Sc, 3600)} ≈ ${numH(v, 3)}°`)}`],
      };
    },

    function arcWords(r) {
      const form = r.pick(['pend', 'sprink', 'wiper', 'bike', 'lat', 'findAng', 'findAngDeg', 'findR', 'pie']);
      const W = (vals, dp, u) => vals.filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, dp, u));
      if (form === 'pend' || form === 'bike' || form === 'lat') {
        const C = {
          pend: () => { const L = r.ri(20, 120), d = r.ri(8, 40); return { R: L, d, u: ' cm', dp: 1, t: `A pendulum ${L} cm long swings through an angle of ${d}°. How far does its tip travel in one swing? Round to the nearest tenth.` }; },
          bike: () => { const R = r.ri(10, 16), d = 10 * r.ri(10, 70); return { R, d, u: ' in.', dp: 1, t: `A bike wheel has a radius of ${R} in. How far does the bike roll while the wheel turns through ${d}°? Round to the nearest tenth.` }; },
          lat: () => { const d = r.ri(3, 40); return { R: 3960, d, u: ' mi', dp: 0, t: `Two towns lie due north and south of each other, ${d}° of latitude apart. Using 3960 miles for the Earth’s radius, how far apart are they? Round to the nearest mile.` }; },
        }[form]();
        const s = C.R * C.d * D2R;
        return {
          topic: 'Arc length', prompt: C.t, expr: '', truth: C.R * (C.d / 180) * PI, tol: 0.5 * 10 ** -C.dp + 1e-9, ans: cNum(s, C.dp, C.u),
          wrongs: W([C.R * C.d, s / 2, 2 * s, 2 * C.R * Math.sin(C.d * D2R / 2) + 0.3 * 10 ** -C.dp * 3, 0.5 * C.R * C.R * C.d * D2R, C.R * C.d / 360], C.dp, C.u),
          steps: [`Change the angle to radians: ${M(`${C.d}° = ${C.d}·${fracH('π', 180)} ≈ ${numH(C.d * D2R, 4)}`)}.`, `${M(`<i>s</i> = ${rI}${thI} ≈ ${C.R} · ${numH(C.d * D2R, 4)} ≈ ${numH(s, C.dp)}`)}${C.u}.`],
        };
      }
      if (form === 'sprink' || form === 'pie') {
        const R = form === 'pie' ? r.ri(4, 9) : r.ri(5, 25), d = form === 'pie' ? r.pick([30, 36, 40, 45, 60, 72]) : 5 * r.ri(9, 54), u = form === 'pie' ? ' in.²' : ' m²';
        const A = 0.5 * R * R * d * D2R;
        const t = form === 'pie' ? `A pie with a ${R}-in. radius is cut into a slice with a ${d}° angle. What is the area of the top of the slice? Round to the nearest tenth.`
          : `A lawn sprinkler sprays water ${R} m and turns through an angle of ${d}°. What area of lawn does it water? Round to the nearest tenth.`;
        return {
          topic: 'Sector area', prompt: t, expr: '', truth: PI * R * R * d / 360, tol: 0.051, ans: cNum(A, 1, u),
          wrongs: W([R * R * d * D2R, 0.5 * R * d * D2R, 0.5 * R * R * d, PI * R * R, R * d * D2R, A + PI], 1, u),
          steps: [`${M(`${d}° ≈ ${numH(d * D2R, 4)}`)} radians.`, `${M(`<i>A</i> = ${fracH(1, 2)}${rI}${sup(2)}${thI} ≈ ${fracH(1, 2)} · ${R * R} · ${numH(d * D2R, 4)} ≈ ${numH(A, 1)}`)}${u}.`],
        };
      }
      if (form === 'wiper') {
        const r2 = r.ri(18, 26), r1 = r.ri(4, 8), d = 5 * r.ri(18, 30), th = d * D2R;
        const A = 0.5 * th * (r2 * r2 - r1 * r1);
        return {
          topic: 'Sector area', prompt: `A windshield wiper blade cleans the region from ${r1} in. to ${r2} in. from its pivot and turns through ${d}°. What area does it clean? Round to the nearest tenth.`, expr: '',
          truth: PI * d / 360 * r2 * r2 - PI * d / 360 * r1 * r1, tol: 0.051, ans: cNum(A, 1, ' in.²'),
          wrongs: W([0.5 * th * r2 * r2, 0.5 * th * (r2 - r1) ** 2, th * (r2 * r2 - r1 * r1), 0.5 * d * (r2 * r2 - r1 * r1), 0.5 * th * (r2 * r2 + r1 * r1), th * (r2 - r1)], 1, ' in.²'),
          steps: [`The cleaned region is a big sector minus a small sector.`, `${M(`${fracH(1, 2)}${thI}(${r2}${sup(2)} − ${r1}${sup(2)}) ≈ ${fracH(1, 2)}(${numH(th, 4)})(${r2 * r2 - r1 * r1}) ≈ ${numH(A, 1)}`)} in.²`],
        };
      }
      if (form === 'findR') {
        const q = r.pick([fr(1, 2), fr(2, 3), fr(3, 4), fr(3, 2), fr(5, 4), fr(2, 5), fr(5, 2), fr(4, 3)]), R = r.ri(2, 12) * q.d, s = qmul(q, R);
        return {
          topic: 'Arc length', prompt: `A central angle of ${M(qH(q))} radian${qv(q) === 1 ? '' : 's'} cuts off an arc ${M(qH(s))} m long. What is the radius of the circle?`, expr: '', plain: true,
          truth: qv(s) / qv(q), ans: Ch(`${R} m`, R),
          wrongs: [qmul(s, q), qdiv(q, s), qmul(s, 2), qdiv(s, qmul(q, 2)), qadd(s, q)].map(v => Ch(`${M(qH(v))} m`, qv(v))),
          steps: [`${M(`<i>s</i> = ${rI}${thI}`)}, so ${M(`${rI} = ${fracH('<i>s</i>', thI)}`)}.`, `${M(`${rI} = ${qH(s)} ÷ ${qH(q)} = ${R}`)} m.`],
        };
      }
      let s, R;
      do { s = r.ri(3, 40); R = r.ri(2, 15); } while (gcd(s, R) === R || s === R);
      if (form === 'findAng') {
        const q = fr(s, R);
        return {
          topic: 'Arc length', prompt: `An arc ${s} cm long lies on a circle of radius ${R} cm. Find the central angle in radians.`, expr: '',
          truth: s / R, ans: cQ(q),
          wrongs: [cQ(fr(R, s)), cQ(fr(s * R)), cQ(fr(s, 2 * R)), cQ(fr(2 * s, R)), Ch(numH(s / R * 180 / PI, 1), rnd(s / R * 180 / PI, 1)), cQ(qadd(q, 1))],
          steps: [`${M(`<i>s</i> = ${rI}${thI}`)}, so ${M(`${thI} = ${fracH('<i>s</i>', rI)} = ${fracH(s, R)}${q.d !== R ? ' = ' + qH(q) : ''}`)} radians.`],
        };
      }
      const dv = s / R * 180 / PI;
      return {
        topic: 'Arc length', prompt: `An arc ${s} cm long lies on a circle of radius ${R} cm. Find the central angle in degrees, to the nearest tenth.`, expr: '',
        truth: (s / R) / D2R, tol: 0.051, ans: cNum(dv, 1, '°'),
        wrongs: W([s / R, R / s * 180 / PI, s * R, s / R * 180, s / (2 * R) * 180 / PI, s / R * 360 / PI], 1, '°'),
        steps: [`${M(`${thI} = ${fracH('<i>s</i>', rI)} = ${fracH(s, R)}`)} radians.`, `Change to degrees: ${M(`${fracH(s, R)} · ${fracH('180°', 'π')} ≈ ${numH(dv, 1)}°`)}.`],
      };
    },

    function speedWords(r) {
      const form = r.pick(['merry', 'bike', 'fan', 'pulley', 'record', 'orbit']);
      if (form === 'merry' || form === 'orbit') {
        const R = form === 'orbit' ? 100 * r.ri(42, 70) : r.ri(4, 20), T = form === 'orbit' ? r.pick([2, 3, 4, 5, 6, 8]) : r.ri(4, 20);
        if (gcd(2 * R, T) === T && form === 'merry' && r.f() < 0.5) return null;
        const u = form === 'orbit' ? ' mi/h' : ' ft/s';
        const t = form === 'orbit' ? `A satellite circles the Earth ${R} miles from its center and makes one orbit every ${T} hours. How fast is it moving?`
          : `A merry-go-round makes one turn every ${T} seconds. A child sits ${R} ft from the center. How fast is the child moving?`;
        return {
          topic: 'Linear speed', prompt: t, expr: '', truth: TAU * R / T, ans: cPi(fr(2 * R, T), u),
          wrongs: [cPi(fr(R, T), u), cPi(fr(2 * T, R), u), Ch(`${qH(fr(2 * R, T))}${u}`, 2 * R / T), cPi(fr(2 * R * T), u), cPi(fr(4 * R, T), u)],
          steps: [`In one turn the ${form === 'orbit' ? 'satellite' : 'child'} travels one circumference, ${M(`2π · ${R} = ${piH(fr(2 * R))}`)}.`, `${M(`<i>v</i> = ${fracH(piH(fr(2 * R)), T)} = ${piH(fr(2 * R, T))}`)}${u}.`],
        };
      }
      if (form === 'bike' || form === 'record') {
        const D = form === 'record' ? r.pick([7, 10, 12]) : r.pick([20, 24, 26, 27, 28]), n = form === 'record' ? r.pick([33, 45, 78]) : 10 * r.ri(6, 20);
        const t = form === 'record' ? `A record ${D} in. across spins at ${n} revolutions per minute. How fast is a point on its edge moving, in inches per minute?`
          : `A bicycle wheel is ${D} in. across and turns at ${n} revolutions per minute. How fast is the bicycle moving, in inches per minute?`;
        return {
          topic: 'Linear speed', prompt: t, expr: '', truth: n * PI * D, ans: cPi(fr(D * n), ' in./min'),
          wrongs: [cPi(fr(2 * D * n), ' in./min'), cPi(fr(D * n, 2), ' in./min'), Ch(`${D * n} in./min`, D * n), cPi(fr(2 * n), ' in./min'), cPi(fr(D * D * n, 4), ' in./min')],
          steps: [`The radius is ${M(fracH(D, 2))} in., so one turn rolls ${M(`2π · ${fracH(D, 2)} = ${piH(fr(D))}`)} in.`, `${M(`${n} · ${piH(fr(D))} = ${piH(fr(D * n))}`)} in./min.`],
        };
      }
      if (form === 'fan') {
        const n = 10 * r.ri(3, 90);
        const thing = r.pick(['A ceiling fan', 'A washing-machine drum', 'A car engine’s crankshaft', 'A drill bit']);
        return {
          topic: 'Angular speed', prompt: `${thing} turns at ${n} revolutions per minute. Find its angular speed in radians per second.`, expr: '',
          truth: n * TAU / 60, ans: cPi(fr(n, 30), ' rad/s'),
          wrongs: [cPi(fr(2 * n), ' rad/s'), cPi(fr(n, 60), ' rad/s'), Ch(`${qH(fr(n, 60))} rad/s`, n / 60), cPi(fr(n, 15), ' rad/s'), cPi(fr(n, 1800), ' rad/s')],
          steps: [`${M(`${n} · 2π = ${piH(fr(2 * n))}`)} radians per minute.`, `Divide by 60 seconds: ${M(`${fracH(piH(fr(2 * n)), 60)} = ${piH(fr(n, 30))}`)} rad/s.`],
        };
      }
      const r1 = r.ri(2, 6), r2 = r.ri(r1 + 2, 15), w = r.ri(3, 30);
      return {
        topic: 'Angular speed', prompt: `A belt connects a pulley of radius ${r1} cm to a pulley of radius ${r2} cm. The small pulley turns at ${w} radians per second. How fast does the large pulley turn?`, expr: '',
        truth: (w * r1) / r2, ans: Ch(`${qH(fr(w * r1, r2))} rad/s`, w * r1 / r2),
        wrongs: [fr(w * r2, r1), fr(w), fr(w * r1 * r2), fr(w * (r2 - r1), r2), fr(w * r1, r2 * 2)].map(v => Ch(`${qH(v)} rad/s`, qv(v))),
        steps: [`The belt moves at the same linear speed on both pulleys: ${M(`<i>v</i> = ${r1} · ${w} = ${r1 * w}`)} cm/s.`, `${M(`ω = ${fracH('<i>v</i>', rI)} = ${fracH(r1 * w, r2)} = ${qH(fr(w * r1, r2))}`)} rad/s.`],
      };
    },

    function rightAngleWords(r) {
      const C = r.pick([
        () => { const h = r.ri(1, 4), d = r.ri(10, 40); return { o: h, a: d, t: `A wheelchair ramp rises ${h} ft over a horizontal distance of ${d} ft. What angle does the ramp make with the ground?` }; },
        () => { const L = r.ri(12, 30), h = r.ri(8, L - 2); return { o: h, hy: L, t: `A ${L}-ft ladder leans against a wall and reaches ${h} ft up the wall. What angle does the ladder make with the ground?` }; },
        () => { const L = r.ri(60, 150), h = r.ri(30, L - 10); return { o: h, hy: L, t: `A kite flies ${h} m above the ground on a ${L}-m string. What angle does the string make with the ground?` }; },
        () => { const h = r.ri(3, 20), s = r.ri(3, 30); return { o: h, a: s, t: `A ${h}-m flagpole casts a ${s}-m shadow. What is the angle of elevation of the sun?` }; },
        () => { const p = r.ri(3, 14); return { o: p, a: 100, t: `A road has a ${p}% grade (it rises ${p} ft for every 100 ft of horizontal distance). What angle does it make with the horizontal?` }; },
        () => { const k = r.ri(3, 12); return { o: k, a: 12, t: `A roof rises ${k} in. for every 12 in. of horizontal run. What angle does the roof make with the horizontal?` }; },
        () => { const h = 100 * r.ri(5, 40), d = 1000 * r.ri(2, 12); return { o: h, a: d, t: `After takeoff, a plane climbs ${h} ft while covering ${d} ft of ground. At what angle did it climb?` }; },
        () => { const h = r.ri(15, 60), d = r.ri(8, 30); return { o: h, a: d, t: `A guy wire is attached ${h} ft up a pole and anchored ${d} ft from its base. What angle does the wire make with the ground?` }; },
        () => { const L = r.ri(10, 20), h = r.ri(5, L - 2); return { o: h, hy: L, t: `A playground slide is ${L} ft long and its top is ${h} ft high. What angle does the slide make with the ground?` }; },
      ])();
      const th = C.hy ? Math.asin(C.o / C.hy) / D2R : Math.atan(C.o / C.a) / D2R;
      const truth = C.hy ? Math.atan2(C.o, Math.sqrt(C.hy * C.hy - C.o * C.o)) / D2R : Math.atan2(C.o, C.a) / D2R;
      const ws = C.hy ? [Math.acos(C.o / C.hy) / D2R, Math.atan(C.o / C.hy) / D2R, th * D2R, 90 - th, Math.asin(C.o / C.hy) * 100 / C.hy]
        : [Math.atan(C.a / C.o) / D2R, Math.asin(Math.min(1, C.o / Math.max(C.a, C.o + 1))) / D2R + 0.7, th * D2R, 90 - th, C.o / C.a * 100];
      return {
        topic: 'Right-triangle word problems', prompt: C.t + ' Round to the nearest tenth of a degree.', expr: '',
        truth, tol: 0.051, ans: cNum(th, 1, '°'), wrongs: ws.filter(v => Number.isFinite(v) && v > 0 && v < 180).map(v => cNum(v, 1, '°')),
        steps: [C.hy ? `The side opposite the angle is ${C.o} and the hypotenuse is ${C.hy}, so use sine.` : `The side opposite the angle is ${C.o} and the side next to it is ${C.a}, so use tangent.`,
          `${M(`${thI} = ${C.hy ? 'sin' : 'tan'}${sup('−1')}(${fracH(C.o, C.hy || C.a)}) ≈ ${numH(th, 1)}°`)} (degree mode).`],
      };
    },

    function cofunction(r) {
      const f = r.pick(SIX), g = COF[f], rad = r.f() < 0.3;
      let d;
      if (rad) { const den = r.pick([5, 8, 10, 12, 9]); const k = r.ri(1, Math.ceil(den / 2) - 1); d = 180 * k / den; if (2 * k === den) return null; }
      else { do { d = r.ri(4, 86); } while (d === 45); }
      const mk = v => (rad ? cPi(fr(Math.round(v * 1e6), 180e6)) : cDeg(v));
      const dH = rad ? piH(fr(Math.round(d * 1e6), 180e6)) : degH(d);
      if (r.f() < 0.5) {
        const v = TRIG[g](d * D2R);
        const inv = { sin: x => Math.asin(x), cos: x => Math.acos(x), tan: x => Math.atan(x), cot: x => Math.atan(1 / x), sec: x => Math.acos(1 / x), csc: x => Math.asin(1 / x) }[f];
        const th = inv(v) / D2R;
        return {
          topic: 'Cofunction identities', plain: true, prompt: `Find the acute angle ${thI} that makes this true: ${M(`${f} ${thI} = ${g}${rad ? `(${dH})` : ' ' + dH}`)}.`, expr: '',
          truth: rad ? th * D2R : th, tol: 1e-6, ans: wrapM(mk(90 - d)),
          wrongs: [d, 180 - d, 90 + d, 180 + d, 360 - d, 270 - d].map(v2 => wrapM(mk(v2))),
          steps: [`Cofunctions of complementary angles are equal: ${M(`${f} ${thI} = ${g}(${rad ? fracH('π', 2) : '90°'} − ${thI})`)}.`, `So ${M(`${thI} = ${rad ? fracH('π', 2) : '90°'} − ${dH} = ${rad ? piH(fr(Math.round((90 - d) * 1e6), 180e6)) : degH(90 - d)}`)}.`],
        };
      }
      const cH = rad ? piH(fr(Math.round((90 - d) * 1e6), 180e6)) : degH(90 - d), at2 = (h, x) => (rad ? `${h}(${x})` : `${h} ${x}`);
      const opt = (h, x, sgn, deg2) => Ch(`${sgn < 0 ? MINUS : ''}${at2(h, x)}`, sgn * TRIG[h](deg2 * D2R));
      const sH = rad ? piH(fr(Math.round((180 - d) * 1e6), 180e6)) : degH(180 - d);
      return {
        topic: 'Cofunction identities', prompt: 'Rewrite using the cofunction identity.', expr: at2(f, dH),
        truth: TRIG[f](d * D2R), ans: opt(g, cH, 1, 90 - d),
        wrongs: [opt(g, dH, 1, d), opt(f, cH, 1, 90 - d), opt(RECIP[f], cH, 1, 90 - d), opt(g, cH, -1, 90 - d), opt(g, sH, 1, 180 - d), opt(RECIP[g], cH, 1, 90 - d)],
        steps: [`${M(`${f} ${thI} = ${g}(${rad ? fracH('π', 2) : '90°'} − ${thI})`)}.`, `${M(`${at2(f, dH)} = ${at2(g, cH)}`)}`],
      };
    },

    function reciprocal(r) {
      const f = r.pick(SIX), g = RECIP[f], form = r.pick(['frac', 'frac', 'dec', 'rad']);
      const bounded = f === 'sin' || f === 'cos', big = f === 'sec' || f === 'csc';
      let V;
      if (form === 'frac') {
        const [p, q, h] = r.pick(TRIPLES.slice(0, 6)), sw = r.f() < 0.5, a = sw ? p : q, b = sw ? q : p;
        V = X(bounded ? fr(a, h) : big ? fr(h, a) : fr(a, b));
      } else if (form === 'dec') {
        const L = bounded ? [fr(1, 5), fr(1, 4), fr(2, 5), fr(3, 5), fr(3, 4), fr(4, 5), fr(1, 8)] : big ? [fr(5, 4), fr(8, 5), fr(2), fr(5, 2), fr(4), fr(5)] : [fr(1, 5), fr(2, 5), fr(1, 2), fr(3, 2), fr(5, 2), fr(4), fr(5, 4)];
        V = X(r.pick(L));
      } else {
        const L = [X(fr(1, 3), 5), X(fr(1, 4), 7), X(fr(1, 3), 2), X(fr(1, 5), 6), X(fr(1, 6), 11), X(fr(2, 5), 5), X(fr(1, 2), 2), X(fr(1, 2), 3)].map(v => (big ? xinv(v) : v));
        V = r.pick(L.filter(v => !bounded || xval(v) <= 1));
      }
      if (r.f() < 0.35) V = xneg(V);
      const v = xval(V), dec = form === 'dec';
      const fam = BASEF[f], quad = v > 0 ? 1 : fam === 'cos' ? 2 : 4;
      const A = xinv(V), th = angleFrom(f, v, quad);
      const show = Y => (dec ? Ch(numH(xval(Y), 4).replace(/0+$/, '').replace(/\.$/, ''), xval(Y)) : cX(Y));
      return {
        topic: 'Reciprocal identities', prompt: `Find ${g} ${thI}.`, expr: `${f} ${thI} = ${dec ? numH(v, 4).replace(/0+$/, '').replace(/\.$/, '') : xH(V)}`,
        truth: TRIG[g](th), ans: show(A),
        wrongs: [xneg(A), V, xneg(V), xsub(X(1), V), xscale(A, 2), xadd(A, X(1))].map(show),
        steps: [`${M(`${g} ${thI} = ${fracH(1, `${f} ${thI}`)}`)}.`, `${M(`${g} ${thI} = ${fracH(1, dec ? numH(v, 4).replace(/0+$/, '').replace(/\.$/, '') : xH(V))} = ${dec ? numH(xval(A), 4).replace(/0+$/, '').replace(/\.$/, '') : xH(A)}`)}`],
      };
    },

    function terminalPoint(r) {
      const form = r.pick(['pt', 'pt', 'line', 'unit']);
      let x, y, R, given;
      const sx = r.pick([1, -1]), sy = r.pick([1, -1]);
      if (form === 'pt') {
        if (r.f() < 0.6) { const [p, q, h] = r.pick(TRIPLES.slice(0, 5)), sw = r.f() < 0.5; x = X(sx * (sw ? p : q)); y = X(sy * (sw ? q : p)); R = X(h); }
        else { const a = r.ri(1, 7), b = r.ri(1, 7); if (a === b) return null; x = X(sx * a); y = X(sy * b); R = X(1, a * a + b * b); }
        given = `The terminal side of ${thI} passes through the point ${M(ptH(xH(x), xH(y)))}.`;
      } else if (form === 'line') {
        const a = r.ri(1, 5), b = r.ri(1, 5); if (a === b) return null;
        x = X(sx * b); y = X(sy * a); R = X(1, a * a + b * b);
        const m = fr(sx * sy * a, b), qd = sx > 0 ? (sy > 0 ? 1 : 4) : (sy > 0 ? 2 : 3);
        given = `The terminal side of ${thI} lies on the line ${M(`${yI} = ${coefH(m, xI)}`)} in Quadrant ${ROMAN[qd]}.`;
      } else {
        const [p, q, h] = r.pick(TRIPLES.slice(0, 5)), sw = r.f() < 0.5;
        x = X(fr(sx * (sw ? p : q), h)); y = X(fr(sy * (sw ? q : p), h)); R = X(1);
        given = `The terminal side of ${thI} meets the unit circle at ${M(ptH(xH(x), xH(y)))}.`;
      }
      const RAT = { sin: [y, R], cos: [x, R], tan: [y, x], csc: [R, y], sec: [R, x], cot: [x, y] };
      const val = h => xdiv(RAT[h][0], RAT[h][1]);
      const f = r.pick(SIX), A = val(f);
      return {
        topic: 'Trig functions of any angle', plain: true, prompt: `${given} Find ${f} ${thI}.`, expr: '',
        truth: trigN(f, Math.atan2(xval(y), xval(x))), ans: Ch(M(xH(A)), xval(A)),
        wrongs: [xneg(A), xinv(A)].concat(SIX.filter(h => h !== f).map(val)).map(v => Ch(M(xH(v)), xval(v))),
        steps: [form === 'line' ? `Pick a point on that part of the line: ${M(ptH(xH(x), xH(y)))}.` : null,
          `${M(`${rI} = ${sqrtH(`${xI}${sup(2)} + ${yI}${sup(2)}`)} = ${xH(R)}`)}.`,
          `${M(`${f} ${thI} = ${fracH({ sin: yI, cos: xI, tan: yI, csc: rI, sec: rI, cot: xI }[f], { sin: rI, cos: rI, tan: xI, csc: yI, sec: xI, cot: yI }[f])} = ${xH(A)}`)}`].filter(Boolean),
      };
    },

    function unitPoints(r) {
      const rad = r.f() < 0.6;
      if (r.f() < 0.5) {
        let d = r.pick(SPEC_DEG); if (r.f() < 0.3) d += r.pick([360, -360]);
        const c = cosX(d), s = sinX(d);
        return {
          topic: 'Unit circle points', ...r.pick([
            { prompt: 'Find the point where the terminal side of the angle meets the unit circle.', expr: `${thI} = ${angH(d, rad)}` },
            { prompt: `What are the coordinates of the point on the unit circle at an angle of ${M(angH(d, rad))}?`, expr: '' },
            { prompt: `Find ${M('(cos θ, sin θ)')} for this angle.`, expr: `${thI} = ${angH(d, rad)}` },
            d > 0 ? { prompt: `A bug starts at ${M('(1, 0)')} and walks counterclockwise around the unit circle through an angle of ${M(angH(d, rad))}. Where does it stop?`, expr: '' }
              : { prompt: `A bug starts at ${M('(1, 0)')} and walks clockwise around the unit circle through an angle of ${M(angH(-d, rad))}. Where does it stop?`, expr: '' },
          ]),
          truth: [Math.cos(d * D2R), Math.sin(d * D2R)], ans: ptX(c, s),
          wrongs: [ptX(s, c), ptX(xneg(c), s), ptX(c, xneg(s)), ptX(xneg(c), xneg(s)), ptX(xneg(s), xneg(c)), ptX(xabs(c), xabs(s))],
          steps: [`The point is ${M('(cos θ, sin θ)')}.`, `${M(`${ptH(`cos ${angH(d, rad)}`, `sin ${angH(d, rad)}`)} = ${ptH(xH(c), xH(s))}`)}`],
        };
      }
      const d = r.pick(NONAXIS_DEG), c = cosX(d), s = sinX(d), mk = v => (rad ? cPi(fr(v, 180)) : cDeg(v)), ref = refDeg(d);
      return {
        topic: 'Unit circle points', prompt: `The terminal side of ${thI} meets the unit circle at this point. Find ${thI} in ${rad ? '[0, 2π)' : '[0°, 360°)'}.`, expr: ptH(xH(c), xH(s)),
        truth: (rad ? 1 : 1 / D2R) * mod(Math.atan2(xval(s), xval(c)), TAU), tol: 1e-6, ans: mk(d),
        wrongs: [ref, 180 - ref, 180 + ref, 360 - ref, 90 - ref, mod(90 - d, 360)].filter(v => v !== d).map(mk),
        steps: [`The ${xI}-coordinate is cos ${thI} and the ${yI}-coordinate is sin ${thI}.`, `Reference angle ${M(angH(ref, rad))}; the point is in Quadrant ${ROMAN[quadOf(d)]}, so ${M(`${thI} = ${angH(d, rad)}`)}.`],
      };
    },

    function evenOdd(r) {
      const f = r.pick(SIX), even = f === 'cos' || f === 'sec';
      if (r.f() < 0.4) {
        const opt = (sgn, g) => Ch(`${sgn < 0 ? MINUS : ''}${g} ${thI}`, sig(t => sgn * TRIG[g](t)));
        const ws = [];
        [1, -1].forEach(sg => [f, COF[f], RECIP[f]].forEach(g => { if (!(g === f && sg === (even ? 1 : -1))) ws.push(opt(sg, g)); }));
        return {
          topic: 'Even & odd properties', prompt: 'Which expression is equal to this one?', expr: `${f}(${MINUS}${thI})`,
          truth: sig(t => TRIG[f](-t)), ans: opt(even ? 1 : -1, f), wrongs: ws,
          steps: [`Cosine and secant are even; sine, tangent, cosecant and cotangent are odd.`, `${M(`${f}(${MINUS}${thI}) = ${even ? '' : MINUS}${f} ${thI}`)}`],
        };
      }
      const [p, q, h] = r.pick(TRIPLES.slice(0, 6)), sw = r.f() < 0.5, a = sw ? p : q, b = sw ? q : p;
      const fam = BASEF[f];
      const V = X(f === 'sin' || f === 'cos' ? fr(a, h) : f === 'sec' || f === 'csc' ? fr(h, a) : fr(a, b));
      const g = r.pick([f, RECIP[f]]), gEven = g === 'cos' || g === 'sec';
      const base = g === f ? V : xinv(V), A = gEven ? base : xneg(base);
      const th = angleFrom(f, xval(V), 1);
      return {
        topic: 'Even & odd properties', prompt: `Find ${g}(${MINUS}${thI}).`, expr: `${f} ${thI} = ${xH(V)}`,
        truth: TRIG[g](-th), ans: cX(A),
        wrongs: [xneg(A), xinv(A), xneg(xinv(A)), xsub(X(1), base), xscale(A, 2)].map(cX),
        steps: [`${g} is ${gEven ? 'even' : 'odd'}, so ${M(`${g}(${MINUS}${thI}) = ${gEven ? '' : MINUS}${g} ${thI}`)}.`, g === f ? `${M(`${g} ${thI} = ${xH(V)}`)}.` : `${M(`${g} ${thI} = ${fracH(1, `${f} ${thI}`)} = ${xH(base)}`)}.`, `${M(`${g}(${MINUS}${thI}) = ${xH(A)}`)}`],
        fam,
      };
    },

    function calcValue(r) {
      const f = r.pick(SIX), rad = r.f() < 0.35;
      const t = rad ? r.pick([0.4, 0.7, 1.1, 1.3, 2.2, 2.9, 3.5, 4.1, 5.2, 0.25, 1.75, 2.45, 0.85]) : r.ri(1, 89) + r.pick([0, 0, 0.5, 0.2, 0.8]);
      const tr = rad ? t : t * D2R, v = trigN(f, tr);
      if (v === 'undef' || Math.abs(v) > 40) return null;
      const other = trigN(f, rad ? t * D2R : t);
      const ws = [other, TRIG[COF[f]](tr), 1 / v, -v, TRIG[BASEF[f]](tr), v * 2];
      return {
        topic: 'Calculator values', prompt: rad ? 'Use a calculator (the angle is in radians). Round to four decimal places.' : 'Use a calculator (in degree mode). Round to four decimal places.',
        expr: rad ? `${f} ${t}` : `${f} ${t}°`,
        truth: TRIG[f](tr), tol: 0.00006, ans: cNum(v, 4),
        wrongs: ws.filter(w => Number.isFinite(w) && Math.abs(w) < 1e4).map(w => cNum(w, 4)),
        steps: [f === 'csc' || f === 'sec' || f === 'cot' ? `Most calculators have no ${f} key: ${M(`${f} = ${fracH(1, { csc: 'sin', sec: 'cos', cot: 'tan' }[f])}`)}.` : `Set the calculator to ${rad ? 'radian' : 'degree'} mode.`,
          `${M(`${f} ${t}${rad ? '' : '°'} ≈ ${numH(v, 4)}`)}`],
      };
    },
  ];

  /* ======================================================================
   * LEVEL 2 — Graphs & Inverses (sine & cosine graphs, the other
   *           graphs, inverse trig functions)
   * ==================================================================== */
  const B_LIST = [fr(1), fr(2), fr(3), fr(4), fr(1, 2), fr(1, 3), fr(2, 3), fr(3, 2)];
  const C_LIST = [fr(1, 2), fr(1, 3), fr(1, 4), fr(1, 6), fr(2, 3), fr(3, 4), fr(1), fr(-1, 2), fr(-1, 3), fr(-1, 4), fr(-1, 6)];
  const A_LIST = [fr(1), fr(2), fr(3), fr(4), fr(5), fr(-1), fr(-2), fr(-3), fr(-4), fr(1, 2), fr(-1, 2), fr(3, 2)];
  function sinusoidH(A, f, B, Cq, D) {
    let arg = coefH(B, xI);
    if (Cq.n !== 0) arg += (Cq.n > 0 ? ' − ' : ' + ') + piH(qabs(Cq));
    let s = `${yI} = ${coefH(A, `${f}(${arg})`)}`;
    if (D !== 0) s += (D > 0 ? ' + ' : ' − ') + Math.abs(D);
    return s;
  }
  const sinusoidFn = (A, f, B, Cq, D) => x => qv(A) * TRIG[f](qv(B) * x - qv(Cq) * PI) + D;
  const INV = { arcsin: 'sin', arccos: 'cos', arctan: 'tan' };
  const invName = (f, r) => (r.f() < 0.4 ? `${INV[f]}${sup('−1')}` : f);   // arcsin or sin⁻¹
  const INVN = { arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan };
  const INV_RANGE = { arcsin: [-90, 90], arccos: [0, 180], arctan: [-90, 90] };
  const RANGE_H = { arcsin: `[${MINUS}${fracH('π', 2)}, ${fracH('π', 2)}]`, arccos: '[0, π]', arctan: `(${MINUS}${fracH('π', 2)}, ${fracH('π', 2)})` };
  const SIN_VALS = [X(-1), X(fr(-1, 2), 3), X(fr(-1, 2), 2), X(fr(-1, 2)), [], X(fr(1, 2)), X(fr(1, 2), 2), X(fr(1, 2), 3), X(1)];
  const TAN_VALS = [X(-1, 3), X(-1), X(fr(-1, 3), 3), [], X(fr(1, 3), 3), X(1), X(1, 3)];
  function principal(f, V) { // exact inverse-trig value, in degrees
    const [lo, hi] = INV_RANGE[f];
    for (let d = lo; d <= hi; d += 15) {
      if (f === 'arctan' && Math.abs(d) === 90) continue;
      const t = trigX(INV[f], d);
      if (t !== null && Math.abs(xval(t) - xval(V)) < 1e-12) return d;
    }
    return null;
  }

  const L2 = [
    function amplitude(r) {
      const f = r.pick(['sin', 'cos']), A = r.pick(A_LIST), B = r.pick(B_LIST), Cq = r.f() < 0.5 ? fr(0) : r.pick(C_LIST), D = r.ri(-5, 5);
      const fn = sinusoidFn(A, f, B, Cq, D), [lo, hi] = sampleMinMax(fn, 0, TAU / qv(B));
      return {
        topic: 'Amplitude', prompt: 'Find the amplitude.', expr: sinusoidH(A, f, B, Cq, D),
        truth: (hi - lo) / 2, tol: 1e-4, ans: cQ(qabs(A)),
        wrongs: [cQ(A), cI(D), cQ(qmul(qabs(A), 2)), cQ(qmul(qabs(A), fr(1, 2))), cQ(B), cQ(qadd(qabs(A), D)), cPi(qdiv(2, B)), cQ(qadd(qabs(A), 1))],
        steps: [`For ${M(`${yI} = <i>A</i> ${f}(<i>Bx</i> − <i>C</i>) + <i>D</i>`)}, the amplitude is ${M('|<i>A</i>|')}.`,
          `${M(`|${qH(A)}| = ${qH(qabs(A))}`)}. (B, C and D change the period and the shifts, not the height.)`],
      };
    },

    function period(r) {
      const f = r.pick(['sin', 'cos', 'tan', 'sin', 'cos', 'sec', 'csc', 'cot']);
      const piB = r.f() < 0.2;
      const B = piB ? r.pick([fr(1), fr(2), fr(1, 2), fr(1, 3), fr(1, 4), fr(3)]) : r.pick([fr(2), fr(3), fr(4), fr(5), fr(6), fr(1, 2), fr(1, 3), fr(1, 4), fr(2, 3), fr(3, 2), fr(3, 4)]);
      const base = f === 'tan' || f === 'cot' ? 1 : 2, A = r.pick([1, 2, 3, -1, -2, 4]), D = r.pick([0, 0, 1, -1, 2, -3]);
      const arg = coefH(B, (piB ? 'π' : '') + xI);
      let expr = `${yI} = ${coefH(fr(A), `${f}(${arg})`)}`;
      if (D) expr += (D > 0 ? ' + ' : ' − ') + Math.abs(D);
      const Bn = qv(B) * (piB ? PI : 1);
      const P = qdiv(base, B);
      let ans, wrongs;
      if (!piB) {
        ans = cPi(P);
        wrongs = [cPi(qmul(base, B)), cPi(qdiv(3 - base, B)), cPi(fr(base)), cQ(B), cPi(qdiv(2 * base, B)), cPi(qdiv(base, qmul(B, 2)))];
      } else {
        ans = cQ(P);
        wrongs = [cPi(P), cQ(qmul(base, B)), cPi(fr(base)), cQ(qdiv(3 - base, B)), cQ(qdiv(2 * base, B)), cPi(qmul(base, B))];
      }
      return {
        topic: 'Period', prompt: 'Find the period.', expr, truth: base * PI / Bn, ans, wrongs,
        steps: [`The basic period of ${f} is ${base === 2 ? '2π' : 'π'}.`,
          `Divide by the coefficient of ${xI}: ${M(`${fracH(base === 2 ? '2π' : 'π', piB ? coefH(B, 'π') : qH(B))} = ${piB ? qH(P) : piH(P)}`)}.`],
      };
    },

    function phaseShift(r) {
      const f = r.pick(['sin', 'cos']), A = r.pick(A_LIST), B = r.pick([fr(1), fr(2), fr(3), fr(4), fr(1, 2), fr(2), fr(3)]), D = r.ri(-3, 3);
      const factored = !qeq(B, 1) && r.f() < 0.35;
      let Cq, h, expr;
      if (factored) {
        h = r.pick(C_LIST); Cq = qmul(B, h);
        expr = `${yI} = ${coefH(A, `${f}(${coefH(B, `(${xI} ${h.n > 0 ? '−' : '+'} ${piH(qabs(h))})`)})`)}${D ? (D > 0 ? ' + ' : ' − ') + Math.abs(D) : ''}`;
      } else {
        Cq = r.pick(C_LIST); h = qdiv(Cq, B);
        expr = sinusoidH(A, f, B, Cq, D);
      }
      const sh = q => Ch(q.n === 0 ? 'No shift' : `${piH(qabs(q))} to the ${q.n > 0 ? 'right' : 'left'}`, qv(q) * PI);
      const wrongs = factored ? [sh(Cq), sh(qneg(h)), sh(qdiv(h, B)), sh(qneg(Cq)), sh(qmul(h, 2))] : [sh(Cq), sh(qneg(h)), sh(qmul(Cq, B)), sh(qneg(Cq)), sh(qmul(h, 2))];
      return {
        topic: 'Phase shift', prompt: 'Find the phase shift (horizontal shift).', expr, plain: false,
        truth: qv(Cq) * PI / qv(B), ans: sh(h), wrongs,
        steps: [factored ? `The equation is already in the form ${M(`<i>A</i> ${f}(<i>B</i>(${xI} − <i>h</i>))`)}.`
          : `Factor out ${M('<i>B</i>')}: ${M(`${coefH(B, xI)} ${Cq.n > 0 ? '−' : '+'} ${piH(qabs(Cq))} = ${coefH(B, `(${xI} ${h.n > 0 ? '−' : '+'} ${piH(qabs(h))})`)}`)}.`,
          `${M(`${xI} − (${piH(h)})`)} means a shift of ${M(piH(qabs(h)))} to the ${h.n > 0 ? 'right' : 'left'}.`],
      };
    },

    function rangeMaxMin(r) {
      const f = r.pick(['sin', 'cos']), A = fr(r.pick([1, 2, 3, 4, 5, 6, -1, -2, -3, -4])), B = r.pick(B_LIST), Cq = r.f() < 0.5 ? fr(0) : r.pick(C_LIST);
      let D; do { D = r.ri(-6, 6); } while (D === 0 && r.f() < 0.7);
      const a = Math.abs(qv(A)), Av = qv(A), fn = sinusoidFn(A, f, B, Cq, D), [lo, hi] = sampleMinMax(fn, 0, TAU / qv(B));
      const ask = r.pick(['range', 'max', 'min', 'midline']);
      const iv = (p, q) => Ch(`[${sgnNum(p)}, ${sgnNum(q)}]`, [p, q]);
      const ml = v => Ch(`${yI} = ${sgnNum(v)}`, v);
      const T = {
        range: { prompt: 'Find the range.', truth: [lo, hi], ans: iv(D - a, D + a), wrongs: [iv(-a, a), iv(D - Av, D + Av), iv(-a - D, a - D), iv(D - 2 * a, D + 2 * a), iv(D, D + a), iv(D - a, D)] },
        max: { prompt: 'Find the maximum value.', truth: hi, ans: cI(D + a), wrongs: [cI(D - a), cI(a), cI(Av + D), cI(D), cI(a - D), cI(D + 2 * a)] },
        min: { prompt: 'Find the minimum value.', truth: lo, ans: cI(D - a), wrongs: [cI(D + a), cI(-a), cI(D), cI(-a - D), cI(D - 2 * a), cI(a)] },
        midline: { prompt: 'Find the equation of the midline.', truth: (lo + hi) / 2, ans: ml(D), wrongs: [ml(-D), ml(a), ml(D + a), ml(D - a), ml(Av), ml(0)] },
      }[ask];
      return Object.assign(T, {
        topic: ask === 'midline' ? 'Midline' : ask === 'range' ? 'Range' : 'Maximum & minimum', expr: sinusoidH(A, f, B, Cq, D), tol: 1e-4,
        steps: [`${M(`${f}(…)`)} goes from −1 to 1, so ${M(coefH(A, `${f}(…)`))} goes from ${M(sgnNum(-a))} to ${M(String(a))}.`,
          `Adding ${M(sgnNum(D))} moves it to between ${M(sgnNum(D - a))} and ${M(sgnNum(D + a))}; the midline is ${M(`${yI} = ${sgnNum(D)}`)}.`],
      });
    },

    function graphMatch(r) {
      const f = r.pick(['sin', 'cos']), A = r.pick([1, 2, 3, -1, -2, -3, 4]), B = r.pick([fr(1), fr(2), fr(3), fr(1, 2), fr(2), fr(1)]), D = r.pick([0, 0, 1, -1, 2, -2]);
      const mk = (a, g, b, d) => Ch(sinusoidH(fr(a), g, b, fr(0), d), sig(x => a * TRIG[g](qv(b) * x) + d));
      const fn = x => A * (f === 'sin' ? Math.sin(qv(B) * x) : Math.cos(qv(B) * x)) + D;
      const a = Math.abs(A), xmaxQ = qv(B) < 1 ? fr(4) : fr(2), stepQ = qv(B) < 1 ? fr(1) : fr(1, 2);
      const P = qdiv(2, B);
      const start = f === 'cos' ? (A > 0 ? 'starts at a maximum' : 'starts at a minimum') : (A > 0 ? 'starts on the midline going up' : 'starts on the midline going down');
      return {
        topic: 'Graphs of sine & cosine', prompt: r.pick(['Which equation matches the graph?', 'Which function is graphed below?', 'The graph shows one of these functions. Which one?']),
        expr: graphSVG(fn, xmaxQ, stepQ, Math.min(D - a, 0) - 1, Math.max(D + a, 0) + 1),
        truth: sig(fn), ans: mk(A, f, B, D),
        wrongs: [mk(A, COF[f], B, D), mk(-A, f, B, D), mk(A, f, qmul(B, 2), D), mk(A, f, qmul(B, fr(1, 2)), D), mk(A, f, B, -D), mk(A, f, B, D + 1), mk(2 * A, f, B, D), mk(-A, COF[f], B, D)],
        steps: [`Midline ${M(`${yI} = ${D}`)}; the graph reaches ${M(String(D + a))} and ${M(sgnNum(D - a))}, so the amplitude is ${a}.`,
          `One full cycle takes ${M(piH(P))}, so ${M(`<i>B</i> = ${fracH('2π', piH(P))} = ${qH(B)}`)}.`,
          `At ${M(`${xI} = 0`)} the graph ${start}, which matches ${M(coefH(fr(A), f))}.`],
      };
    },

    function asymptotes(r) {
      const f = r.pick(['tan', 'cot', 'sec', 'csc']), B = r.pick([fr(1), fr(2), fr(3), fr(4), fr(1, 2), fr(1, 3)]), A = r.pick([1, 2, 3, -1, -2, 4]);
      const cosType = f === 'tan' || f === 'sec';
      const base = cosType ? qdiv(fr(1, 2), B) : fr(0), step = qdiv(1, B);
      const ch = (b, s) => Ch(`${xI} = ${b.n === 0 ? kpiH(s) : piH(b) + ' + ' + kpiH(s)}`, inWindow([qv(b) * PI], qv(s) * PI));
      const Bn = qv(B);
      return {
        topic: 'Graphs of tan, cot, sec, csc', prompt: r.pick(['Where are the vertical asymptotes? (k is any integer.)', 'Which equation gives every vertical asymptote? (k is any integer.)', 'For which x is the function not defined? (k is any integer.)']),
        expr: `${yI} = ${coefH(fr(A), `${f}(${coefH(B, xI)})`)}`,
        truth: rootScan(x => (cosType ? Math.cos(Bn * x) : Math.sin(Bn * x))), ans: ch(base, step),
        wrongs: [ch(cosType ? fr(0) : qdiv(fr(1, 2), B), step), ch(base, qmul(step, 2)), ch(cosType ? qmul(fr(1, 2), B) : fr(0), B), ch(cosType ? fr(1, 2) : fr(0), fr(1)), ch(base, qmul(step, fr(1, 2)))],
        steps: [`${f} = ${{ tan: 'sin/cos', sec: '1/cos', cot: 'cos/sin', csc: '1/sin' }[f]}, so asymptotes occur where ${M(`${cosType ? 'cos' : 'sin'}(${coefH(B, xI)}) = 0`)}.`,
          `${M(`${cosType ? 'cos' : 'sin'} <i>u</i> = 0`)} when ${M(`<i>u</i> = ${cosType ? fracH('π', 2) + ' + ' : ''}${kI}π`)}.`,
          `Set ${M(`${coefH(B, xI)} = <i>u</i>`)} and divide by ${M(qH(B))}: ${M(`${xI} = ${base.n === 0 ? kpiH(step) : piH(base) + ' + ' + kpiH(step)}`)}.`],
      };
    },

    function inverseExact(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']), V = r.pick(f === 'arctan' ? TAN_VALS : SIN_VALS);
      const d = principal(f, V), deg = r.f() < 0.3;
      const mk = x => (deg ? cDeg(x) : cPi(fr(x, 180)));
      const others = solveSpecial(INV[f], V).filter(x => x !== mod(d, 360));
      const swap = f === 'arcsin' ? principal('arccos', V) : f === 'arccos' ? principal('arcsin', V) : null;
      const pos = principal(f, xabs(V));
      const t = INVN[f](xval(V)), fn = invName(f, r);
      const [prompt, expr] = r.pick([[`Find the exact value${deg ? ' in degrees' : ''}.`, `${fn}(${xH(V)})`],
        [`Find ${M(`${thI} = ${fn}(${xH(V)})`)}${deg ? ' in degrees' : ''}.`, ''],
        [`Which angle in ${M(deg ? { arcsin: '[−90°, 90°]', arccos: '[0°, 180°]', arctan: '(−90°, 90°)' }[f] : RANGE_H[f])} has ${M(`${INV[f]} ${thI} = ${xH(V)}`)}?`, '']]);
      return {
        topic: 'Inverse trig values', prompt, expr, plain: !expr,
        truth: deg ? t / D2R : t, tol: 1e-9, ans: expr ? mk(d) : wrapM(mk(d)),
        wrongs: others.map(mk).concat([mk(-d), mk(180 - d), mk(d + 180), mk(90 - d), swap === null ? undefined : mk(swap), mk(pos), mk(mod(d, 360))]).filter(Boolean).map(c => (expr ? c : wrapM(c))),
        steps: [`${M(f)} gives an angle in ${M(deg ? { arcsin: '[−90°, 90°]', arccos: '[0°, 180°]', arctan: '(−90°, 90°)' }[f] : RANGE_H[f])}.`,
          `The angle in that interval with ${M(`${INV[f]} = ${xH(V)}`)} is ${M(deg ? degH(d) : radH(d))}.`],
      };
    },

    function inverseOfTrig(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']), base = INV[f], [lo, hi] = INV_RANGE[f];
      let d;
      do { d = r.pick(SPEC_DEG) + (r.f() < 0.2 ? -360 : 0); } while ((base === 'tan' && mod(d, 180) === 90) || (r.f() < 0.75 && d >= lo && d <= hi));
      const V = trigX(base, d), a = principal(f, V), deg = r.f() < 0.25;
      const mk = x => (deg ? cDeg(x) : cPi(fr(x, 180)));
      const t = INVN[f](TRIG[base](d * D2R));
      return {
        topic: 'Inverse of a trig value', prompt: r.pick([`Find the exact value${deg ? ' in degrees' : ''}.`, `Simplify${deg ? ' (answer in degrees)' : ''}.`, `Evaluate${deg ? ' in degrees' : ''}. Watch the range of the inverse function.`]), expr: `${invName(f, r)}(${trigAt(base, d, !deg)})`,
        truth: deg ? t / D2R : t, tol: 1e-9, ans: mk(a),
        wrongs: [mk(d), mk(-a), mk(180 - a), mk(a + 180), mk(mod(d, 360)), mk(-d), mk(360 - a)],
        steps: [`First, ${M(`${trigAt(base, d, !deg)} = ${xH(V)}`)}.`,
          `${M(f)} must give an angle in ${M(deg ? { arcsin: '[−90°, 90°]', arccos: '[0°, 180°]', arctan: '(−90°, 90°)' }[f] : RANGE_H[f])}${a === d ? '' : `, so the answer is not ${M(angH(d, !deg))}`}.`,
          `The angle there with ${M(`${base} = ${xH(V)}`)} is ${M(angH(a, !deg))}.`],
      };
    },

    function inverseTriangle(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']);
      const g = r.pick(SIX.filter(h => h !== INV[f] && h !== RECIP[INV[f]]));
      let leg1, leg2, hyp;
      if (r.f() < 0.65) { const [p, q, h] = r.pick(TRIPLES.slice(0, 6)); const sw = r.f() < 0.5; leg1 = X(sw ? p : q); leg2 = X(sw ? q : p); hyp = X(h); }
      else { const [h, l] = r.pick([[3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 1], [7, 2]]); leg1 = X(l); leg2 = X(1, h * h - l * l); hyp = X(h); }
      const neg = r.f() < 0.45;
      let x, y;     // the angle's point (x, y) on a circle of radius hyp
      if (f === 'arcsin') { y = neg ? xneg(leg1) : leg1; x = leg2; }
      else if (f === 'arccos') { x = neg ? xneg(leg1) : leg1; y = leg2; }
      else { y = neg ? xneg(leg1) : leg1; x = leg2; }
      const RAT = { sin: [y, hyp], cos: [x, hyp], tan: [y, x], csc: [hyp, y], sec: [hyp, x], cot: [x, y] };
      const val = h => xdiv(RAT[h][0], RAT[h][1]);
      const V = val(INV[f]), A = val(g);
      const quad = f === 'arccos' ? (neg ? 'II' : 'I') : (neg ? 'IV' : 'I');
      return {
        topic: 'Compositions with inverse trig', prompt: r.pick(['Find the exact value.', 'Evaluate without a calculator.', 'Draw a triangle to find the exact value.']), expr: `${g}(${invName(f, r)}(${xH(V)}))`,
        truth: TRIG[g](INVN[f](xval(V))), ans: cX(A),
        wrongs: [xneg(A), xinv(A), xneg(xinv(A))].concat(SIX.filter(h => h !== g).map(val)).map(cX),
        steps: [`Let ${M(`${thI} = ${f}(${xH(V)})`)}, so ${M(`${INV[f]} ${thI} = ${xH(V)}`)} with ${thI} in Quadrant ${quad}.`,
          `Draw the triangle: ${M(`${I('x')} = ${xH(x)}, &nbsp;${I('y')} = ${xH(y)}, &nbsp;${rI} = ${xH(hyp)}`)}.`,
          `${M(`${g} ${thI} = ${xH(A)}`)}.`],
      };
    },

    function inverseAlgebraic(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']), k = r.pick([1, 1, 2, 3, 4, 5]);
      const g = r.pick(SIX.filter(h => h !== INV[f] && h !== RECIP[INV[f]]));
      const xs = { h: xI, fn: t => t }, ks = { h: String(k), fn: () => k };
      const root = f === 'arctan' ? { h: sqrtH(`${xI}${sup(2)} + ${k * k}`), fn: t => Math.sqrt(t * t + k * k) }
        : { h: sqrtH(`${k * k} − ${xI}${sup(2)}`), fn: t => Math.sqrt(k * k - t * t) };
      const T = f === 'arcsin' ? { opp: xs, adj: root, hyp: ks } : f === 'arccos' ? { opp: root, adj: xs, hyp: ks } : { opp: xs, adj: ks, hyp: root };
      const ratio = (n, d) => ({ h: d.h === '1' ? n.h : fracH(n.h, d.h), fn: t => n.fn(t) / d.fn(t) });
      const RAT = { sin: [T.opp, T.hyp], cos: [T.adj, T.hyp], tan: [T.opp, T.adj], csc: [T.hyp, T.opp], sec: [T.hyp, T.adj], cot: [T.adj, T.opp] };
      const pts = [0.15, 0.3, 0.45, 0.6, 0.75].map(t => t * k);
      const mk = h => { const q = ratio(...RAT[h]); return Ch(q.h, pts.map(q.fn)); };
      const arg = k === 1 ? xI : fracH(xI, k);
      return {
        topic: 'Inverse trig as algebra', prompt: r.pick([`Write as an algebraic expression in ${xI} (assume ${xI} > 0 is in the domain).`, `Rewrite without trig functions (${xI} > 0 is in the domain).`, `Use a right triangle to write this as an expression in ${xI} (${xI} > 0).`]), expr: `${g}(${invName(f, r)}(${arg}))`,
        truth: pts.map(t => TRIG[g](INVN[f](t / k))), ans: mk(g),
        wrongs: SIX.filter(h => h !== g).map(mk).concat([Ch(MINUS + ratio(...RAT[g]).h, pts.map(t => -ratio(...RAT[g]).fn(t)))]),
        steps: [`Let ${M(`${thI} = ${f}(${arg})`)}, so ${M(`${INV[f]} ${thI} = ${arg}`)}.`,
          `Draw a right triangle: opposite ${M(T.opp.h)}, adjacent ${M(T.adj.h)}, hypotenuse ${M(T.hyp.h)} (from the Pythagorean theorem).`,
          `${M(`${g} ${thI} = ${ratio(...RAT[g]).h}`)}.`],
      };
    },

    function sinusoidModel(r) {
      const C = r.pick([
        () => { const D = 2 * r.ri(8, 40), c = D / 2 + r.ri(2, 9), T = r.pick([20, 24, 30, 36, 40, 45, 60, 90]); return { hi: c + D / 2, lo: c - D / 2, T, u: 'm', tu: 'seconds', v: 'height', t: `A Ferris wheel is ${D} m across and its center is ${c} m above the ground. It makes one turn every ${T} seconds.` }; },
        () => { const lo = r.ri(2, 9), hi = lo + r.ri(3, 14), T = r.pick([12, 24]); return { hi, lo, T, u: 'ft', tu: 'hours', v: 'depth', t: `In a harbor the water is ${hi} ft deep at high tide and ${lo} ft deep at low tide. The tide repeats every ${T} hours.` }; },
        () => { const lo = r.ri(35, 70), hi = lo + r.ri(8, 30); return { hi, lo, T: 24, u: '°F', tu: 'hours', v: 'temperature', t: `In one city the temperature goes from a low of ${lo}°F to a high of ${hi}°F and back every 24 hours.` }; },
        () => { const lo = r.ri(10, 40), hi = lo + 2 * r.ri(3, 15), T = r.pick([2, 3, 4, 5, 6]); return { hi, lo, T, u: 'cm', tu: 'seconds', v: 'height', t: `A weight on a spring bobs between ${lo} cm and ${hi} cm above the floor and takes ${T} seconds for each full bounce.` }; },
        () => { const lo = r.ri(8, 11), hi = lo + r.ri(3, 7); return { hi, lo, T: 365, u: 'hours', tu: 'days', v: 'number of daylight hours', t: `The number of daylight hours in a town ranges from ${lo} to ${hi} over a 365-day year.` }; },
        () => { const c = r.ri(25, 40), rr = r.ri(12, 20), T = r.pick([1, 2, 3]); return { hi: c + rr, lo: c - rr, T, u: 'cm', tu: 'seconds', v: 'height', t: `A bicycle pedal turns in a circle of radius ${rr} cm whose center is ${c} cm above the ground. One turn takes ${T} second${T > 1 ? 's' : ''}.` }; },
      ])();
      const amp = (C.hi - C.lo) / 2, mid = (C.hi + C.lo) / 2;
      const fn = t => mid - amp * Math.cos(TAU * t / C.T), [lo, hi] = sampleMinMax(fn, 0, C.T);
      const ask = r.pick(['amp', 'mid', 'B', 'per'].concat(C.v === 'height' && C.t.includes('center') ? ['max', 'min'] : []));
      const n = v => Ch(String(v), v);
      const model = `In the model ${M(`<i>y</i> = <i>A</i> cos(<i>Bt</i>) + <i>D</i>`)}`;
      const Q = {
        amp: { q: `${model}, what is the amplitude ${M('|<i>A</i>|')}?`, truth: (hi - lo) / 2, ans: n(amp), wrongs: [C.hi - C.lo, mid, C.hi, C.lo, amp / 2, amp + 1].map(n), why: `${M(`|<i>A</i>| = ${fracH('max − min', 2)} = ${fracH(`${C.hi} − ${C.lo}`, 2)} = ${amp}`)}.` },
        mid: { q: `${model}, what is the midline value ${M('<i>D</i>')}?`, truth: (hi + lo) / 2, ans: n(mid), wrongs: [amp, C.hi - C.lo, C.hi, C.lo, mid + amp / 2, C.hi + C.lo].map(n), why: `${M(`<i>D</i> = ${fracH('max + min', 2)} = ${fracH(`${C.hi} + ${C.lo}`, 2)} = ${mid}`)}.` },
        B: { q: `${model} (${M('<i>t</i>')} in ${C.tu}), what is ${M('<i>B</i>')}?`, truth: TAU / C.T, ans: cPi(fr(2, C.T)), wrongs: [cPi(fr(1, C.T)), cPi(fr(C.T, 2)), cQ(fr(2, C.T)), cQ(fr(C.T)), cPi(fr(4, C.T)), cPi(fr(2 * C.T))], why: `${M(`<i>B</i> = ${fracH('2π', 'period')} = ${fracH('2π', C.T)} = ${piH(fr(2, C.T))}`)}.` },
        per: { q: `What is the period of the ${C.v}, in ${C.tu}?`, truth: C.T, ans: n(C.T), wrongs: [C.T / 2, 2 * C.T, C.hi - C.lo, amp, C.T / 4].map(n), why: `One full cycle takes ${C.T} ${C.tu}.` },
        max: { q: `What is the greatest height reached, in ${C.u}?`, truth: hi, ans: n(C.hi), wrongs: [C.hi - C.lo, mid, amp, C.lo, C.hi + amp].map(n), why: `Greatest height = center + radius = ${mid} + ${amp} = ${C.hi}.` },
        min: { q: `What is the lowest height reached, in ${C.u}?`, truth: lo, ans: n(C.lo), wrongs: [amp, mid, C.hi, mid - 2 * amp + 1, 0].map(n), why: `Lowest height = center − radius = ${mid} − ${amp} = ${C.lo}.` },
      }[ask];
      return {
        topic: 'Sinusoidal models', plain: true, prompt: `${C.t} ${Q.q}`, expr: '', truth: Q.truth, tol: 1e-4, ans: wrapM(Q.ans), wrongs: Q.wrongs.filter(w => w.v >= 0).map(wrapM),
        steps: [`The ${C.v} goes between ${C.lo} and ${C.hi}${C.u === '°F' ? '°F' : ' ' + C.u}, and one cycle takes ${C.T} ${C.tu}.`, Q.why],
      };
    },

    function evalSinusoid(r) {
      const f = r.pick(['sin', 'cos']), A = fr(r.pick([1, 2, 3, 4, -1, -2, -3, 6])), B = r.pick([fr(1), fr(2), fr(3), fr(1, 2), fr(4)]);
      const Cq = r.f() < 0.5 ? fr(0) : r.pick([fr(1, 2), fr(1, 3), fr(1, 4), fr(1, 6), fr(-1, 3), fr(-1, 4), fr(-1, 6)]), D = r.pick([0, 1, -1, 2, -2, 3, 5, -4]);
      const x0 = 15 * r.ri(1, 24), u = qv(B) * x0 - qv(Cq) * 180;
      if (!Number.isInteger(u) || u % 15) return null;
      const val = (g, ang, a, d) => xadd(xscale(trigX(g, ang), a), X(d));
      const V = val(f, u, A, D);
      const xH0 = radH(x0), eq = sinusoidH(A, f, B, Cq, D);
      const [prompt, expr] = r.pick([[`Find the exact value of ${yI} when ${M(`${xI} = ${xH0}`)}.`, eq], [`Evaluate the function at ${M(`${xI} = ${xH0}`)}.`, eq.replace(`${yI} =`, `<i>f</i>(${xI}) =`)],
        [`The point ${M(`(${xH0}, <i>k</i>)`)} is on the graph. Find ${M('<i>k</i>')}.`, eq], [`What is the height of the graph above or below the ${xI}-axis at ${M(`${xI} = ${xH0}`)}?`, eq]]);
      return {
        topic: 'Evaluating sinusoids', prompt, expr, plain: true,
        truth: sinusoidFn(A, f, B, Cq, D)(x0 * D2R), ans: wrapM(cX(V)),
        wrongs: [val(f, x0, A, D), val(COF[f], u, A, D), val(f, u, qneg(A), D), val(f, u, A, -D), val(f, u, A, 0), val(f, qv(B) * x0 + qv(Cq) * 180, A, D), val(f, u, A, D + 1)].map(cX).map(wrapM),
        steps: [`Inside: ${M(`${qeq(B, 1) ? '' : qH(B) + ' · '}${xH0}${Cq.n ? ` ${Cq.n > 0 ? '−' : '+'} ${piH(qabs(Cq))}` : ''} = ${radH(u)}`)}.`,
          `${M(`${f}(${radH(u)}) = ${xH(trigX(f, u))}`)}.`,
          `${M(`${yI} = ${qH(A)} · ${xH(trigX(f, u)).length > 40 ? '(…)' : `(${xH(trigX(f, u))})`} ${D < 0 ? '−' : '+'} ${Math.abs(D)} = ${xH(V)}`)}`],
      };
    },

    function inverseCalc(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']), deg = r.f() < 0.5;
      const v = f === 'arctan' ? r.pick([0.2, 0.35, 0.6, 0.8, 1.5, 2.4, 3, 5, -0.4, -1.2, -2.5, 0.15, 4.2]) : r.pick([0.12, 0.25, 0.38, 0.4, 0.55, 0.62, 0.7, 0.85, 0.93, -0.2, -0.45, -0.6, -0.77, -0.9]);
      const t = INVN[f](v), out = x => (deg ? x / D2R : x), dp = deg ? 1 : 2, u = deg ? '°' : '';
      const base = INV[f];
      const [prompt, expr] = r.pick([
        [`Use a calculator. Give the answer in ${deg ? 'degrees, rounded to the nearest tenth' : 'radians, rounded to the nearest hundredth'}.`, `${f}(${sgnNum(v)})`],
        [`Use a calculator to find ${M(`${base}${sup('−1')}(${sgnNum(v)})`)} in ${deg ? 'degrees (nearest tenth)' : 'radians (nearest hundredth)'}.`, ''],
        [`Find the angle ${thI} in the range of ${f} with ${M(`${base} ${thI} = ${sgnNum(v)}`)}. Give it in ${deg ? 'degrees, to the nearest tenth' : 'radians, to the nearest hundredth'}.`, ''],
      ]);
      const other = { arcsin: Math.acos, arccos: Math.asin, arctan: x => Math.atan(1 / x) }[f](v);
      return {
        topic: 'Inverse trig with a calculator', prompt, expr, truth: out(t), tol: 0.5 * 10 ** -dp + 1e-9, ans: cNum(out(t), dp, u),
        wrongs: [out(other), out(-t), deg ? t : t / D2R, out(PI - t), out(TRIG[base](v)), out(1 / TRIG[base](v)), out(t + PI / 2)].filter(Number.isFinite).map(w => cNum(w, dp, u)),
        steps: [`Set the calculator to ${deg ? 'degree' : 'radian'} mode and use the ${M(`${base}${sup('−1')}`)} key.`, `${M(`${f}(${sgnNum(v)}) ≈ ${numH(out(t), dp)}${u}`)}`],
      };
    },

    function transformDescribe(r) {
      const f = r.pick(['sin', 'cos']);
      const A = fr(r.pick([2, 3, 4, -1, -2, fr(1, 2), -3])), h = r.f() < 0.6 ? r.pick([fr(1, 2), fr(1, 3), fr(1, 4), fr(1, 6), fr(-1, 2), fr(-1, 3), fr(-1, 4), fr(-1, 6), fr(1), fr(2, 3)]) : fr(0);
      const D = h.n === 0 ? r.pick([1, 2, 3, -1, -2, -3, 4]) : r.pick([0, 0, 1, -2, 3, -1]);
      const fnOf = (a, hh, d) => sig(x => qv(a) * TRIG[f](x - qv(hh) * PI) + d);
      const desc = (a, hh, d) => {
        const p = [];
        const aa = qabs(a);
        if (qv(a) < 0) p.push('reflect over the ' + 'x-axis');
        if (!qeq(aa, 1)) p.push(`stretch vertically by ${qv(aa) < 1 ? 'a factor of ' : ''}${qH(aa)}`.replace('stretch vertically by a factor of', 'shrink vertically by a factor of'));
        if (hh.n) p.push(`shift ${piH(qabs(hh))} ${hh.n > 0 ? 'right' : 'left'}`);
        if (d) p.push(`shift ${Math.abs(d)} ${d > 0 ? 'up' : 'down'}`);
        const s = p.join(', ');
        if (!s) return Ch('', undefined);
        return Ch(s.charAt(0).toUpperCase() + s.slice(1), fnOf(a, hh, d));
      };
      if (A.n === A.d && !h.n && !D) return null;
      const eq = sinusoidH(A, f, fr(1), h, D);
      const [prompt, expr] = r.pick([[`Which steps turn the graph of ${M(`${yI} = ${f} ${xI}`)} into the graph of this function?`, eq],
        [`Describe how to get the graph below from ${M(`${yI} = ${f} ${xI}`)}.`, eq], [`Start with ${M(`${yI} = ${f} ${xI}`)}. Which transformations give ${M(eq)}?`, '']]);
      return {
        topic: 'Graph transformations', plain: true, prompt, expr, truth: fnOf(A, h, D), tol: 1e-9, ans: desc(A, h, D),
        wrongs: [desc(A, qneg(h), D), desc(A, h, -D), desc(qneg(A), h, D), desc(A.n === A.d ? fr(2) : qdiv(1, A), h, D), desc(A, qmul(h, 2), D), desc(qneg(A), qneg(h), -D), desc(A, h, D + 1)],
        steps: [`In ${M(`${yI} = <i>A</i> ${f}(${xI} − <i>h</i>) + <i>k</i>`)}: ${M('<i>A</i>')} stretches (and flips if negative), ${M('<i>h</i>')} shifts right, ${M('<i>k</i>')} shifts up.`,
          `Here ${M(`<i>A</i> = ${qH(A)}, <i>h</i> = ${piH(h)}, <i>k</i> = ${sgnNum(D)}`)}.`],
      };
    },

    function waveFrequency(r) {
      const ask = r.pick(['freq', 'freq', 'per', 'B', 'Bfreq']);
      const ctx = r.pick(['A tuning fork vibrates', 'A guitar string vibrates', 'A buoy bobs up and down', 'A weight on a spring moves', 'A speaker cone moves back and forth', 'An alternating current cycles']);
      if (ask === 'freq' || ask === 'per') {
        const k = r.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 1, 2, 3]), half = r.f() < 0.3;
        const Bq = half ? fr(k, 2) : fr(k), a = r.ri(2, 9);
        const per = qdiv(2, Bq), freq = qdiv(Bq, 2);
        const eq = `${yI} = ${a} sin(${coefH(Bq, 'π<i>t</i>')})`;
        const q = ask === 'freq' ? `${ctx} according to ${M(eq)}, with ${M('<i>t</i>')} in seconds. What is the frequency (cycles per second)?` : `${ctx} according to ${M(eq)}, with ${M('<i>t</i>')} in seconds. How many seconds does one full cycle take?`;
        const ans = ask === 'freq' ? freq : per;
        return {
          topic: 'Period & frequency', plain: true, prompt: q, expr: '', truth: ask === 'freq' ? qv(Bq) * PI / TAU : TAU / (qv(Bq) * PI),
          ans: wrapM(cQ(ans)), wrongs: [ask === 'freq' ? per : freq, Bq, qmul(Bq, 2), fr(a), qdiv(1, Bq), qmul(ans, 2)].map(cQ).map(wrapM),
          steps: [`Period ${M(`= ${fracH('2π', coefH(Bq, 'π'))} = ${qH(per)}`)} s.`, `Frequency ${M(`= ${fracH(1, 'period')} = ${qH(freq)}`)} cycles per second.`],
        };
      }
      const F = r.pick([2, 3, 4, 5, 10, 20, 50, 60, 100, 220, 440, 1, 6, 8]), per = ask === 'B' ? r.pick([fr(1, 2), fr(1, 4), fr(2), fr(4), fr(1, 3), fr(3), fr(5), fr(1, 5), fr(8)]) : fr(1, F);
      const B = qdiv(2, per);
      const q = ask === 'B' ? `${ctx} with a period of ${M(qH(per))} second${qeq(per, 1) ? '' : 's'}. In the model ${M('<i>y</i> = <i>a</i> sin(<i>Bt</i>)')}, what is ${M('<i>B</i>')}?`
        : `${ctx} ${F} times per second. In the model ${M('<i>y</i> = <i>a</i> sin(<i>Bt</i>)')}, what is ${M('<i>B</i>')}?`;
      return {
        topic: 'Period & frequency', plain: true, prompt: q, expr: '', truth: TAU / qv(per),
        ans: wrapM(cPi(B)), wrongs: [cPi(qdiv(1, per)), cPi(qdiv(per, 2)), cQ(B), cPi(per), cPi(qmul(B, 2)), Ch(String(qv(qdiv(1, per))), qv(qdiv(1, per)))].map(wrapM),
        steps: [ask === 'B' ? `The period is ${M(qH(per))} s.` : `${F} cycles per second means one cycle takes ${M(qH(per))} s.`, `${M(`<i>B</i> = ${fracH('2π', 'period')} = ${piH(B)}`)}`],
      };
    },

    function keyPoints(r) {
      const f = r.pick(['sin', 'cos']), A = r.pick([1, 2, 3, -1, -2, 4, -3]), B = r.pick([fr(1), fr(2), fr(3), fr(4), fr(1, 2), fr(1, 3), fr(2, 3)]), D = r.pick([0, 0, 1, -1, 2, 3]);
      const ask = r.pick(['max', 'min', 'mid']);
      const P = qdiv(2, B), fn = x => A * TRIG[f](qv(B) * x) + D, a = Math.abs(A);
      const N = 240, Pv = qv(P) * PI;
      let k = 1;
      const target = x => (ask === 'max' ? Math.abs(fn(x) - (D + a)) < 1e-9 : ask === 'min' ? Math.abs(fn(x) - (D - a)) < 1e-9 : Math.abs(fn(x) - D) < 1e-9);
      while (k <= 2 * N && !target(k * Pv / N)) k++;
      const quarter = f === 'sin' ? (ask === 'mid' ? 2 : (ask === 'max') === (A > 0) ? 1 : 3) : (ask === 'mid' ? 1 : (ask === 'max') === (A > 0) ? 4 : 2);
      const qp = j => cPi(qmul(P, fr(j, 4)));
      const what = { max: 'reach a maximum', min: 'reach a minimum', mid: 'cross its midline' }[ask];
      const [prompt, expr] = r.pick([[`For ${M(`${xI} > 0`)}, where does the graph first ${what}?`, sinusoidH(fr(A), f, B, fr(0), D)],
        [`Find the smallest positive ${xI} where ${M(sinusoidH(fr(A), f, B, fr(0), D))} ${what.replace('reach', 'reaches').replace('cross', 'crosses').replace('its', 'its')}.`, ''],
        [`The graph of this function is drawn for ${M(`${xI} > 0`)}. At what ${xI} does it first ${what}?`, sinusoidH(fr(A), f, B, fr(0), D)]]);
      return {
        topic: 'Key points of sine & cosine', prompt, expr, plain: true, truth: k * Pv / N, tol: 1e-9, ans: wrapM(qp(quarter)),
        wrongs: [1, 2, 3, 4, 5, 6].filter(j => j !== quarter).map(qp).concat([cPi(qmul(fr(1, 2), qdiv(1, B))), cPi(fr(quarter, 4))]).map(wrapM),
        steps: [`The period is ${M(`${fracH('2π', qH(B))} = ${piH(P)}`)}; the key points come every quarter period, ${M(piH(qmul(P, fr(1, 4))))}.`,
          `${M(coefH(fr(A), f))} ${f === 'sin' ? 'starts on the midline' : A > 0 ? 'starts at a maximum' : 'starts at a minimum'}${A < 0 && f === 'sin' ? ' and goes down first' : ''}, so the first time it ${what.replace('reach', 'reaches').replace('cross', 'crosses')} after 0 is at ${M(`${quarter} · ${piH(qmul(P, fr(1, 4)))} = ${piH(qmul(P, fr(quarter, 4)))}`)}.`],
      };
    },

    function inverseDomain(r) {
      const f = r.pick(['arcsin', 'arccos', 'arctan']), base = INV[f];
      const v = f === 'arctan' ? r.pick([3, 7, -4, 12, 0.5, -2.5, 15, 9]) : r.pick([0.3, -0.6, 0.85, 1.2, -1.5, 2, 0.45, -0.25, 3, -1.1, 0.9]);
      const ok = f === 'arctan' || Math.abs(v) <= 1;
      const inner = INVN[f](v), truth = Number.isFinite(inner) ? TRIG[base](inner) : 'undef';
      const [prompt, expr] = r.pick([['Find the exact value, or say it is not defined.', `${base}(${f}(${sgnNum(v)}))`], [`Simplify ${M(`${base}(${base}${sup('−1')}(${sgnNum(v)}))`)}, or say it is not defined.`, ''],
        [`Is ${M(`${base}(${f}(${sgnNum(v)}))`)} defined? If so, find its value.`, '']]);
      const n = x => Ch(sgnNum(x), x);
      return {
        topic: 'Inverse trig domains', prompt, expr, plain: true, truth, ans: ok ? wrapM(n(v)) : Ch('Undefined', 'undef'),
        wrongs: [ok ? Ch('Undefined', 'undef') : wrapM(n(v)), wrapM(n(-v)), wrapM(cNum(1 / v, 2)), wrapM(n(Number((1 - v).toFixed(2)))), wrapM(cNum(INVN.arctan(v), 2)), wrapM(n(0))],
        steps: [`The domain of ${M(f)} is ${M(f === 'arctan' ? 'all real numbers' : '[−1, 1]')}.`,
          ok ? `${M(sgnNum(v))} is in the domain, so ${M(`${base}(${f}(${sgnNum(v)})) = ${sgnNum(v)}`)}.` : `${M(sgnNum(v))} is not in the domain, so the expression is not defined.`],
      };
    },
  ];

  /* ======================================================================
   * LEVEL 3 — Identities & Equations (identities, sum & difference,
   *           multiple angles, product-to-sum, solving equations)
   * ==================================================================== */
  const SPLITS = { 15: [45, 30, '-'], 75: [45, 30, '+'], 105: [60, 45, '+'], 165: [120, 45, '+'], 195: [150, 45, '+'], 255: [210, 45, '+'], 285: [240, 45, '+'], 345: [300, 45, '+'] };
  const fromTriple = (r, quad, fname) => { // sin/cos/tan of an angle built from a Pythagorean triple in a quadrant
    const [p, q, h] = r.pick(TRIPLES.slice(0, 5)), sw = r.f() < 0.5;
    const sx = quad === 1 || quad === 4 ? 1 : -1, sy = quad <= 2 ? 1 : -1;
    const x = (sw ? p : q) * sx, y = (sw ? q : p) * sy;
    const s = fr(y, h), c = fr(x, h), t = fr(y, x);
    const given = { sin: s, cos: c, tan: t }[fname];
    return { s, c, t, h, x, y, given, angle: angleFrom(fname, qv(given), quad) };
  };
  const QB = { 1: ['0', fracH('π', 2)], 2: [fracH('π', 2), 'π'], 3: ['π', fracH('3π', 2)], 4: [fracH('3π', 2), '2π'] };
  const quadRange = (q, v) => `${QB[q][0]} &lt; ${v} &lt; ${QB[q][1]}`;
  const halfH = s => `${fracH(1, 2)}[${s}]`;
  function trigTerm(f, m) { return m === 1 ? `${f} ${xI}` : `${f}(${m}${xI})`; }
  const EQ_COEFS = [X(1), X(2), X(3), X(1, 2), X(1, 3)];
  const EQ_CONSTS = [X(1), X(-1), X(2), X(-2), X(1, 2), X(-1, 2), X(1, 3), X(-1, 3), X(3), X(-3)];
  const EQ_FORMS = [];
  ['sin', 'cos', 'tan'].forEach(f => EQ_COEFS.forEach(a => EQ_CONSTS.forEach(c => {
    const v = xdiv(xneg(c), a);
    const sols = solveSpecial(f, v);
    if (sols.length) EQ_FORMS.push({ f, a, c, v, sols });
  })));
  const lin = (a, f, c) => `${xIsOne(a) ? '' : xH(a)}${f} ${xI} ${xval(c) < 0 ? '−' : '+'} ${xH(xabs(c))} = 0`;
  const FALLBACK_SETS = [[0], [180], [0, 180], [90], [270], [90, 270], [0, 90, 180, 270], [45, 225], [135, 315], [30, 150], [210, 330], [60, 300], [120, 240]];
  function wrongSets(f, v, sols) { // degrees: the usual mistakes when solving f(x) = v on [0°, 360°)
    const out = [solveSpecial(f, xneg(v))];
    if (sols.length > 1) out.push([sols[0]], [sols[sols.length - 1]]);
    if (f !== 'tan') out.push(solveSpecial(COF[f], v));
    const ref = refDeg(sols[0]);
    out.push([ref, 180 + ref], [ref, 360 - ref], [ref, 180 - ref], [180 - ref, 180 + ref], [180 + ref, 360 - ref], [ref], [180 - ref, 360 - ref]);
    return out.concat(FALLBACK_SETS);
  }

  // simple expressions used as answers (and wrong answers) for identity questions
  const sq = (f, p) => `${f}${sup(p || 2)}${xI}`;
  const IDENTITY_POOL = {
    sin: [`sin ${xI}`, Math.sin], cos: [`cos ${xI}`, Math.cos], tan: [`tan ${xI}`, Math.tan], sec: [`sec ${xI}`, TRIG.sec], csc: [`csc ${xI}`, TRIG.csc], cot: [`cot ${xI}`, TRIG.cot],
    one: ['1', () => 1], negOne: [MINUS + '1', () => -1], sin2: [sq('sin'), x => Math.sin(x) ** 2], cos2: [sq('cos'), x => Math.cos(x) ** 2], tan2: [sq('tan'), x => Math.tan(x) ** 2],
    sec2: [sq('sec'), x => 1 / Math.cos(x) ** 2], csc2: [sq('csc'), x => 1 / Math.sin(x) ** 2], cot2: [sq('cot'), x => 1 / Math.tan(x) ** 2],
    cos2x: [`cos 2${xI}`, x => Math.cos(2 * x)], sin2x: [`sin 2${xI}`, x => Math.sin(2 * x)], ncos2x: [`${MINUS}cos 2${xI}`, x => -Math.cos(2 * x)], tan2x: [`tan 2${xI}`, x => Math.tan(2 * x)],
    onePlusSin2x: [`1 + sin 2${xI}`, x => 1 + Math.sin(2 * x)], twoSec2: [`2${sq('sec')}`, x => 2 / Math.cos(x) ** 2], secCsc: [`sec ${xI} csc ${xI}`, x => 1 / (Math.cos(x) * Math.sin(x))],
    sinTan: [`sin ${xI} tan ${xI}`, x => Math.sin(x) * Math.tan(x)], cosCot: [`cos ${xI} cot ${xI}`, x => Math.cos(x) / Math.tan(x)], secPlusTan: [`sec ${xI} + tan ${xI}`, x => 1 / Math.cos(x) + Math.tan(x)],
    secMinusTan: [`sec ${xI} − tan ${xI}`, x => 1 / Math.cos(x) - Math.tan(x)], cosMinusSin: [`cos ${xI} − sin ${xI}`, x => Math.cos(x) - Math.sin(x)], twoCot2x: [`2 cot 2${xI}`, x => 2 / Math.tan(2 * x)],
    cscPlusCot: [`csc ${xI} + cot ${xI}`, x => 1 / Math.sin(x) + 1 / Math.tan(x)], sec2PlusTan2: [`${sq('sec')} + ${sq('tan')}`, x => 1 / Math.cos(x) ** 2 + Math.tan(x) ** 2],
    sec2Plus2Tan: [`${sq('sec')} + 2 tan ${xI}`, x => 1 / Math.cos(x) ** 2 + 2 * Math.tan(x)], cosPlusSin: [`cos ${xI} + sin ${xI}`, x => Math.cos(x) + Math.sin(x)],
  };
  // h: the expression; a: the IDENTITY_POOL key it equals; t: 'S' simplify or 'V' complete the identity; s: the short reason
  const IDENTITIES = [
    { t: 'S', h: fracH(`1 − ${sq('cos')}`, `sin ${xI}`), fn: x => (1 - Math.cos(x) ** 2) / Math.sin(x), a: 'sin', s: [`1 − ${sq('cos')} = ${sq('sin')}`, `${fracH(sq('sin'), `sin ${xI}`)} = sin ${xI}`] },
    { t: 'S', h: `sin ${xI} cot ${xI}`, fn: x => Math.sin(x) / Math.tan(x), a: 'cos', s: [`sin ${xI} · ${fracH(`cos ${xI}`, `sin ${xI}`)} = cos ${xI}`] },
    { t: 'S', h: `tan ${xI} cos ${xI}`, fn: x => Math.tan(x) * Math.cos(x), a: 'sin', s: [`${fracH(`sin ${xI}`, `cos ${xI}`)} · cos ${xI} = sin ${xI}`] },
    { t: 'S', h: fracH(`sec ${xI}`, `csc ${xI}`), fn: x => Math.sin(x) / Math.cos(x), a: 'tan', s: [`${fracH(`1/cos ${xI}`, `1/sin ${xI}`)} = ${fracH(`sin ${xI}`, `cos ${xI}`)} = tan ${xI}`] },
    { t: 'S', h: `(1 + ${sq('tan')})${sq('cos')}`, fn: x => (1 + Math.tan(x) ** 2) * Math.cos(x) ** 2, a: 'one', s: [`1 + ${sq('tan')} = ${sq('sec')}`, `${sq('sec')} · ${sq('cos')} = 1`] },
    { t: 'S', h: `(sec ${xI} − 1)(sec ${xI} + 1)`, fn: x => (1 / Math.cos(x) - 1) * (1 / Math.cos(x) + 1), a: 'tan2', s: [`(sec ${xI} − 1)(sec ${xI} + 1) = ${sq('sec')} − 1`, `${sq('sec')} − 1 = ${sq('tan')}`] },
    { t: 'S', h: `cot ${xI} sec ${xI}`, fn: x => 1 / Math.sin(x), a: 'csc', s: [`${fracH(`cos ${xI}`, `sin ${xI}`)} · ${fracH(1, `cos ${xI}`)} = ${fracH(1, `sin ${xI}`)} = csc ${xI}`] },
    { t: 'S', h: `${fracH(`sin ${xI}`, `csc ${xI}`)} + ${fracH(`cos ${xI}`, `sec ${xI}`)}`, fn: x => Math.sin(x) ** 2 + Math.cos(x) ** 2, a: 'one', s: [`= ${sq('sin')} + ${sq('cos')} = 1`] },
    { t: 'S', h: `(1 − ${sq('sin')})(1 + ${sq('tan')})`, fn: x => (1 - Math.sin(x) ** 2) * (1 + Math.tan(x) ** 2), a: 'one', s: [`= ${sq('cos')} · ${sq('sec')} = 1`] },
    { t: 'S', h: fracH(`tan ${xI}`, `sec ${xI}`), fn: x => Math.tan(x) * Math.cos(x), a: 'sin', s: [`${fracH(`sin ${xI}`, `cos ${xI}`)} · cos ${xI} = sin ${xI}`] },
    { t: 'S', h: `csc ${xI} tan ${xI}`, fn: x => 1 / Math.cos(x), a: 'sec', s: [`${fracH(1, `sin ${xI}`)} · ${fracH(`sin ${xI}`, `cos ${xI}`)} = sec ${xI}`] },
    { t: 'S', h: `${sq('sin')}${sq('sec')}`, fn: x => Math.tan(x) ** 2, a: 'tan2', s: [`${fracH(sq('sin'), sq('cos'))} = ${sq('tan')}`] },
    { t: 'S', h: `(csc ${xI} − cot ${xI})(csc ${xI} + cot ${xI})`, fn: x => 1 / Math.sin(x) ** 2 - 1 / Math.tan(x) ** 2, a: 'one', s: [`= ${sq('csc')} − ${sq('cot')} = 1`] },
    { t: 'S', h: `cos ${xI}(sec ${xI} − cos ${xI})`, fn: x => 1 - Math.cos(x) ** 2, a: 'sin2', s: [`= 1 − ${sq('cos')} = ${sq('sin')}`] },
    { t: 'S', h: `sin ${xI}(csc ${xI} − sin ${xI})`, fn: x => 1 - Math.sin(x) ** 2, a: 'cos2', s: [`= 1 − ${sq('sin')} = ${sq('cos')}`] },
    { t: 'S', h: `${sq('cot')} − ${sq('csc')}`, fn: x => 1 / Math.tan(x) ** 2 - 1 / Math.sin(x) ** 2, a: 'negOne', s: [`1 + ${sq('cot')} = ${sq('csc')}`, `so ${sq('cot')} − ${sq('csc')} = −1`] },
    { t: 'S', h: `(sin ${xI} + cos ${xI})${sup(2)} − 1`, fn: x => (Math.sin(x) + Math.cos(x)) ** 2 - 1, a: 'sin2x', s: [`= ${sq('sin')} + 2 sin ${xI} cos ${xI} + ${sq('cos')} − 1 = 2 sin ${xI} cos ${xI} = sin 2${xI}`] },
    { t: 'S', h: `${sq('cos', 4)} − ${sq('sin', 4)}`, fn: x => Math.cos(x) ** 4 - Math.sin(x) ** 4, a: 'cos2x', s: [`= (${sq('cos')} − ${sq('sin')})(${sq('cos')} + ${sq('sin')}) = cos 2${xI}`] },
    { t: 'S', h: `sin ${xI} + cos ${xI} cot ${xI}`, fn: x => Math.sin(x) + Math.cos(x) / Math.tan(x), a: 'csc', s: [`= ${fracH(`${sq('sin')} + ${sq('cos')}`, `sin ${xI}`)} = ${fracH(1, `sin ${xI}`)} = csc ${xI}`] },
    { t: 'S', h: `cos ${xI} + sin ${xI} tan ${xI}`, fn: x => Math.cos(x) + Math.sin(x) * Math.tan(x), a: 'sec', s: [`= ${fracH(`${sq('cos')} + ${sq('sin')}`, `cos ${xI}`)} = sec ${xI}`] },
    { t: 'V', h: `sec ${xI} − cos ${xI}`, fn: x => 1 / Math.cos(x) - Math.cos(x), a: 'sinTan', s: [`= ${fracH(`1 − ${sq('cos')}`, `cos ${xI}`)} = ${fracH(sq('sin'), `cos ${xI}`)} = sin ${xI} tan ${xI}`] },
    { t: 'V', h: `csc ${xI} − sin ${xI}`, fn: x => 1 / Math.sin(x) - Math.sin(x), a: 'cosCot', s: [`= ${fracH(`1 − ${sq('sin')}`, `sin ${xI}`)} = ${fracH(sq('cos'), `sin ${xI}`)} = cos ${xI} cot ${xI}`] },
    { t: 'V', h: `tan ${xI} + cot ${xI}`, fn: x => Math.tan(x) + 1 / Math.tan(x), a: 'secCsc', s: [`= ${fracH(`${sq('sin')} + ${sq('cos')}`, `sin ${xI} cos ${xI}`)} = sec ${xI} csc ${xI}`] },
    { t: 'V', h: `(sin ${xI} + cos ${xI})${sup(2)}`, fn: x => (Math.sin(x) + Math.cos(x)) ** 2, a: 'onePlusSin2x', s: [`= ${sq('sin')} + ${sq('cos')} + 2 sin ${xI} cos ${xI} = 1 + sin 2${xI}`] },
    { t: 'V', h: `${fracH(1, `1 − sin ${xI}`)} + ${fracH(1, `1 + sin ${xI}`)}`, fn: x => 1 / (1 - Math.sin(x)) + 1 / (1 + Math.sin(x)), a: 'twoSec2', s: [`= ${fracH(2, `1 − ${sq('sin')}`)} = ${fracH(2, sq('cos'))} = 2${sq('sec')}`] },
    { t: 'V', h: fracH(`cos ${xI}`, `1 − sin ${xI}`), fn: x => Math.cos(x) / (1 - Math.sin(x)), a: 'secPlusTan', s: [`Multiply by ${fracH(`1 + sin ${xI}`, `1 + sin ${xI}`)}: ${fracH(`cos ${xI}(1 + sin ${xI})`, sq('cos'))} = sec ${xI} + tan ${xI}`] },
    { t: 'V', h: fracH(`cos ${xI}`, `1 + sin ${xI}`), fn: x => Math.cos(x) / (1 + Math.sin(x)), a: 'secMinusTan', s: [`Multiply by ${fracH(`1 − sin ${xI}`, `1 − sin ${xI}`)}: ${fracH(`cos ${xI}(1 − sin ${xI})`, sq('cos'))} = sec ${xI} − tan ${xI}`] },
    { t: 'V', h: fracH(`cos 2${xI}`, `cos ${xI} + sin ${xI}`), fn: x => Math.cos(2 * x) / (Math.cos(x) + Math.sin(x)), a: 'cosMinusSin', s: [`cos 2${xI} = (cos ${xI} − sin ${xI})(cos ${xI} + sin ${xI})`] },
    { t: 'V', h: `cot ${xI} − tan ${xI}`, fn: x => 1 / Math.tan(x) - Math.tan(x), a: 'twoCot2x', s: [`= ${fracH(`${sq('cos')} − ${sq('sin')}`, `sin ${xI} cos ${xI}`)} = ${fracH(`cos 2${xI}`, `½ sin 2${xI}`)} = 2 cot 2${xI}`] },
    { t: 'V', h: fracH(`1 − cos 2${xI}`, `sin 2${xI}`), fn: x => (1 - Math.cos(2 * x)) / Math.sin(2 * x), a: 'tan', s: [`= ${fracH(`2${sq('sin')}`, `2 sin ${xI} cos ${xI}`)} = tan ${xI}`] },
    { t: 'V', h: fracH(`sin 2${xI}`, `1 + cos 2${xI}`), fn: x => Math.sin(2 * x) / (1 + Math.cos(2 * x)), a: 'tan', s: [`= ${fracH(`2 sin ${xI} cos ${xI}`, `2${sq('cos')}`)} = tan ${xI}`] },
    { t: 'V', h: `${sq('sin', 4)} − ${sq('cos', 4)}`, fn: x => Math.sin(x) ** 4 - Math.cos(x) ** 4, a: 'ncos2x', s: [`= (${sq('sin')} − ${sq('cos')})(${sq('sin')} + ${sq('cos')}) = −cos 2${xI}`] },
    { t: 'V', h: `2 csc 2${xI}`, fn: x => 2 / Math.sin(2 * x), a: 'secCsc', s: [`= ${fracH(2, `2 sin ${xI} cos ${xI}`)} = sec ${xI} csc ${xI}`] },
    { t: 'V', h: fracH(`sin ${xI}`, `1 − cos ${xI}`), fn: x => Math.sin(x) / (1 - Math.cos(x)), a: 'cscPlusCot', s: [`Multiply by ${fracH(`1 + cos ${xI}`, `1 + cos ${xI}`)}: ${fracH(`sin ${xI}(1 + cos ${xI})`, sq('sin'))} = csc ${xI} + cot ${xI}`] },
    { t: 'V', h: `${sq('sec', 4)} − ${sq('tan', 4)}`, fn: x => 1 / Math.cos(x) ** 4 - Math.tan(x) ** 4, a: 'sec2PlusTan2', s: [`= (${sq('sec')} − ${sq('tan')})(${sq('sec')} + ${sq('tan')}) = ${sq('sec')} + ${sq('tan')}`] },
    { t: 'V', h: `(tan ${xI} + 1)${sup(2)}`, fn: x => (Math.tan(x) + 1) ** 2, a: 'sec2Plus2Tan', s: [`= ${sq('tan')} + 1 + 2 tan ${xI} = ${sq('sec')} + 2 tan ${xI}`] },
    { t: 'V', h: fracH(`2 tan ${xI}`, `1 − ${sq('tan')}`), fn: x => 2 * Math.tan(x) / (1 - Math.tan(x) ** 2), a: 'tan2x', s: [`This is the double-angle formula for tangent.`] },
    { t: 'V', h: `${sq('csc')}${sq('tan')} − 1`, fn: x => Math.tan(x) ** 2 / Math.sin(x) ** 2 - 1, a: 'tan2', s: [`${sq('csc')}${sq('tan')} = ${fracH(1, sq('cos'))} = ${sq('sec')}`, `${sq('sec')} − 1 = ${sq('tan')}`] },
    { t: 'V', h: fracH(`1 + sin 2${xI}`, `cos ${xI} + sin ${xI}`), fn: x => (1 + Math.sin(2 * x)) / (Math.cos(x) + Math.sin(x)), a: 'cosPlusSin', s: [`1 + sin 2${xI} = (cos ${xI} + sin ${xI})${sup(2)}`] },
  ];
  // linear factors a·g(x) − c for equations solved by factoring; V is the value of g
  const FACTORS = [];
  [['sin'], ['cos']].forEach(([g]) => [
    [[], '', null], [X(1), '', '1', '−'], [X(-1), '', '1', '+'], [X(fr(1, 2)), '2', '1', '−'], [X(fr(-1, 2)), '2', '1', '+'],
    [X(fr(1, 2), 2), sqrtH(2) + ' ', '1', '−'], [X(fr(-1, 2), 2), sqrtH(2) + ' ', '1', '+'], [X(fr(1, 2), 3), '2', sqrtH(3), '−'], [X(fr(-1, 2), 3), '2', sqrtH(3), '+'],
  ].forEach(([V, a, c, sign]) => FACTORS.push({ g, V, a, c, sign })));
  [[[], '', null], [X(1), '', '1', '−'], [X(-1), '', '1', '+'], [X(1, 3), '', sqrtH(3), '−'], [X(-1, 3), '', sqrtH(3), '+'], [X(fr(1, 3), 3), sqrtH(3) + ' ', '1', '−'], [X(fr(-1, 3), 3), sqrtH(3) + ' ', '1', '+']]
    .forEach(([V, a, c, sign]) => FACTORS.push({ g: 'tan', V, a, c, sign }));
  FACTORS.forEach(F => { F.h = F.c === null ? `${F.g} ${xI}` : `${F.a}${F.g} ${xI} ${F.sign} ${F.c}`; F.fn = x => TRIG[F.g](x) - xval(F.V); });

  const L3 = [
    function sumDiffExact(r) {
      const d = r.pick([15, 75, 105, 165, 195, 255, 285, 345]), f = r.pick(['sin', 'cos', 'tan']), rad = r.f() < 0.4;
      const [a, b, op] = SPLITS[d], A = trigX(f, d);
      const sa = sinX(a), ca = cosX(a), sb = sinX(b), cb = cosX(b), ta = trigX('tan', a), tb = trigX('tan', b);
      const other = trigX(f, op === '+' ? a - b : a + b);
      const naive = op === '+' ? xadd(trigX(f, a), trigX(f, b)) : xsub(trigX(f, a), trigX(f, b));
      const P = s => `(${xH(s)})`;
      const formula = {
        sin: `${P(sa)}${P(cb)} ${op === '+' ? '+' : '−'} ${P(ca)}${P(sb)}`,
        cos: `${P(ca)}${P(cb)} ${op === '+' ? '−' : '+'} ${P(sa)}${P(sb)}`,
        tan: fracH(`${xH(ta)} ${op === '+' ? '+' : '−'} ${xH(tb)}`, `1 ${op === '+' ? '−' : '+'} ${P(ta)}${P(tb)}`),
      }[f];
      const rule = {
        sin: `sin(<i>A</i> ${op === '+' ? '+' : '−'} <i>B</i>) = sin <i>A</i> cos <i>B</i> ${op === '+' ? '+' : '−'} cos <i>A</i> sin <i>B</i>`,
        cos: `cos(<i>A</i> ${op === '+' ? '+' : '−'} <i>B</i>) = cos <i>A</i> cos <i>B</i> ${op === '+' ? '−' : '+'} sin <i>A</i> sin <i>B</i>`,
        tan: `tan(<i>A</i> ${op === '+' ? '+' : '−'} <i>B</i>) = ${fracH(`tan <i>A</i> ${op === '+' ? '+' : '−'} tan <i>B</i>`, `1 ${op === '+' ? '−' : '+'} tan <i>A</i> tan <i>B</i>`)}`,
      }[f];
      return {
        topic: 'Sum & difference formulas', prompt: r.pick(['Find the exact value.', 'Use a sum or difference formula to find the exact value.', 'Evaluate exactly, without a calculator.', 'Split the angle into special angles and find the exact value.']), expr: trigAt(f, d, rad),
        truth: trigN(f, d * D2R), ans: cX(A),
        wrongs: [xneg(A), other, other && xneg(other), trigX(COF[f], d), xneg(trigX(COF[f], d)), naive, A && xinv(A)].filter(v => v !== undefined).map(cX),
        steps: [`Write ${M(angH(d, rad))} = ${M(`${angH(a, rad)} ${op === '+' ? '+' : '−'} ${angH(b, rad)}`)}.`, `${M(rule)}`,
          `${M(`${formula} = ${xH(A)}`)}`],
      };
    },

    function sumDiffRecognize(r) {
      const pat = r.pick(['sin+', 'sin-', 'cos+', 'cos-', 'tan+', 'tan-']), fn = pat.slice(0, 3), plus = pat[3] === '+';
      const T = r.pick(fn === 'tan' ? [30, 45, 60, 120, 135, 150] : [30, 45, 60, 90, 120, 135, 150]);
      const rad = r.f() < 0.25;
      let A, B;
      if (plus) { do { A = rad ? 15 * r.ri(1, T / 15 - 1) : r.ri(5, T - 5); B = T - A; } while (A === B || A <= 0 || B <= 0); }
      else { B = rad ? 15 * r.ri(1, 3) : r.ri(5, 50); A = T + B; }
      if (rad && (A % 15 || B % 15)) return null;
      const aH = angH(A, rad), bH = angH(B, rad);
      const tA = (f, x) => (rad ? `${f}(${x})` : `${f} ${x}`);
      const expr = {
        sin: `${tA('sin', aH)} ${tA('cos', bH)} ${plus ? '+' : '−'} ${tA('cos', aH)} ${tA('sin', bH)}`,
        cos: `${tA('cos', aH)} ${tA('cos', bH)} ${plus ? '−' : '+'} ${tA('sin', aH)} ${tA('sin', bH)}`,
        tan: fracH(`${tA('tan', aH)} ${plus ? '+' : '−'} ${tA('tan', bH)}`, `1 ${plus ? '−' : '+'} ${tA('tan', aH)} ${tA('tan', bH)}`),
      }[fn];
      const a = A * D2R, b = B * D2R, s = Math.sin, c = Math.cos, t = Math.tan;
      const truth = { sin: s(a) * c(b) + (plus ? 1 : -1) * c(a) * s(b), cos: c(a) * c(b) + (plus ? -1 : 1) * s(a) * s(b), tan: (t(a) + (plus ? 1 : -1) * t(b)) / (1 - (plus ? 1 : -1) * t(a) * t(b)) }[fn];
      const ans = trigX(fn, T);
      return {
        topic: 'Recognizing sum & difference', prompt: r.pick(['Find the exact value. (Hint: it is one of the sum or difference formulas.)', 'Write this as one trig value, then find the exact value.', 'Recognize the formula and evaluate exactly.']), expr,
        truth, ans: cX(ans),
        wrongs: [xneg(ans), trigX(COF[fn], T), xneg(trigX(COF[fn], T))].concat(SPECIAL_X).filter(v => v !== undefined).map(cX),
        steps: [`This is the formula for ${M(`${fn}(${aH} ${plus ? '+' : '−'} ${bH})`)}.`, `${M(`${fn}(${aH} ${plus ? '+' : '−'} ${bH}) = ${trigAt(fn, T, rad)} = ${xH(ans)}`)}`],
      };
    },

    function sumDiffGiven(r) {
      const qa = r.ri(1, 4), qb = r.ri(1, 4), ga = r.pick(['sin', 'cos']), gb = r.pick(['sin', 'cos']);
      const a = fromTriple(r, qa, ga), b = fromTriple(r, qb, gb);
      const f = r.pick(['sin', 'cos', 'tan']), plus = r.f() < 0.5, sg = plus ? 1 : -1;
      const sinS = (p) => qadd(qmul(a.s, b.c), qmul(qmul(a.c, b.s), p));
      const cosS = (p) => qsub(qmul(a.c, b.c), qmul(qmul(a.s, b.s), p));
      const val = (g, p) => { if (g === 'sin') return sinS(p); if (g === 'cos') return cosS(p); const cc = cosS(p); return cc.n === 0 ? null : qdiv(sinS(p), cc); };
      const A = val(f, sg);
      if (A === null) return null;
      const opt = (g, p) => { const v = val(g, p); return v === null ? undefined : cQ(v); };
      const naive = { sin: qadd(a.s, qmul(b.s, sg)), cos: qadd(a.c, qmul(b.c, sg)), tan: qadd(a.t, qmul(b.t, sg)) }[f];
      const truth = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[f](a.angle + sg * b.angle);
      const rule = {
        sin: `sin ${alI} cos ${beI} ${plus ? '+' : '−'} cos ${alI} sin ${beI}`, cos: `cos ${alI} cos ${beI} ${plus ? '−' : '+'} sin ${alI} sin ${beI}`,
        tan: fracH(`tan ${alI} ${plus ? '+' : '−'} tan ${beI}`, `1 ${plus ? '−' : '+'} tan ${alI} tan ${beI}`),
      }[f];
      return {
        topic: 'Sum & difference with given values',
        prompt: `${alI} is in Quadrant ${ROMAN[qa]} and ${beI} is in Quadrant ${ROMAN[qb]}. Find ${f}(${alI} ${plus ? '+' : '−'} ${beI}).`,
        expr: `${ga} ${alI} = ${qH(a.given)}, &nbsp; ${gb} ${beI} = ${qH(b.given)}`,
        truth, ans: cQ(A),
        wrongs: [opt(f, -sg), cQ(qneg(A)), opt(COF[f] === 'cot' ? 'sin' : COF[f], sg), cQ(naive), opt(f === 'tan' ? 'sin' : f, -sg) && cQ(qneg(val(f === 'tan' ? 'sin' : f, -sg))), cQ(qmul(a.s, b.c)), cQ(qmul(a.c, b.c))].filter(Boolean),
        steps: [`Complete each triangle (watch the signs in each quadrant): ${M(`sin ${alI} = ${qH(a.s)}, cos ${alI} = ${qH(a.c)}`)}; ${M(`sin ${beI} = ${qH(b.s)}, cos ${beI} = ${qH(b.c)}`)}.`,
          `${M(`${f}(${alI} ${plus ? '+' : '−'} ${beI}) = ${rule}`)}`, `${M(`= ${qH(A)}`)}`],
      };
    },

    function doubleGiven(r) {
      const quad = r.ri(1, 4), g = r.pick(['sin', 'cos', 'tan']), T = fromTriple(r, quad, g), f = r.pick(['sin', 'cos', 'tan']);
      const { s, c, t } = T;
      const S2 = qmul(2, qmul(s, c)), C2 = qsub(qmul(c, c), qmul(s, s)), T2 = qdiv(qmul(2, t), qsub(1, qmul(t, t)));
      const A = { sin: S2, cos: C2, tan: T2 }[f];
      const W = {
        sin: [qmul(2, s), qneg(S2), qmul(2, c), qmul(s, c), C2, qneg(qmul(2, s))],
        cos: [qneg(C2), qmul(2, c), qsub(qmul(2, qmul(s, s)), 0), qsub(1, qmul(2, qmul(c, s))), qmul(2, qmul(c, c)), qsub(qmul(c, c), 0)],
        tan: [qmul(2, t), qneg(T2), qdiv(1, T2), S2, qdiv(qmul(2, t), qadd(1, qmul(t, t))), qmul(t, t)],
      }[f];
      const rule = { sin: `sin 2${thI} = 2 sin ${thI} cos ${thI}`, cos: `cos 2${thI} = cos${sup(2)}${thI} − sin${sup(2)}${thI}`, tan: `tan 2${thI} = ${fracH(`2 tan ${thI}`, `1 − tan${sup(2)}${thI}`)}` }[f];
      return {
        topic: 'Double-angle formulas', prompt: r.pick([`θ is in Quadrant ${ROMAN[quad]}. Find ${f} 2θ.`, `Use a double-angle formula to find ${f} 2θ (θ is in Quadrant ${ROMAN[quad]}).`, `Given that θ lies in Quadrant ${ROMAN[quad]}, what is ${f} 2θ?`]), expr: `${g} ${thI} = ${qH(T.given)}`,
        truth: TRIG[f](2 * T.angle), ans: cQ(A), wrongs: W.map(cQ),
        steps: [`From the triangle (Quadrant ${ROMAN[quad]}): ${M(`sin ${thI} = ${qH(s)}, &nbsp;cos ${thI} = ${qH(c)}, &nbsp;tan ${thI} = ${qH(t)}`)}.`, `${M(rule)}`, `${M(`${f} 2${thI} = ${qH(A)}`)}`],
      };
    },

    function doubleRecognize(r) {
      const th = r.pick([15, 22.5, 30, 37.5, 45, 60, 67.5, 75, 105, 112.5, 120, 135, 150, 157.5, 165]);
      const form = r.pick(['2sc', 'c2-s2', '2c2-1', '1-2s2', 'tan']);
      const T2 = 2 * th, F = form === '2sc' ? 'sin' : form === 'tan' ? 'tan' : 'cos';
      if (form === 'tan' && (mod(T2, 180) === 90 || mod(th, 90) === 45)) return null;
      const rad = r.f() < 0.4;
      const tH = rad ? piH(fr(T2, 360)) : `${th}°`;
      const fa = f => (rad ? `${f}(${tH})` : `${f} ${tH}`), fa2 = f => (rad ? `${f}${sup(2)}(${tH})` : `${f}${sup(2)} ${tH}`);
      const expr = { '2sc': `2 ${fa('sin')} ${fa('cos')}`, 'c2-s2': `${fa2('cos')} − ${fa2('sin')}`, '2c2-1': `2 ${fa2('cos')} − 1`, '1-2s2': `1 − 2 ${fa2('sin')}`, tan: fracH(`2 ${fa('tan')}`, `1 − ${fa2('tan')}`) }[form];
      const t = th * D2R, s = Math.sin(t), c = Math.cos(t), tt = Math.tan(t);
      const truth = { '2sc': 2 * s * c, 'c2-s2': c * c - s * s, '2c2-1': 2 * c * c - 1, '1-2s2': 1 - 2 * s * s, tan: 2 * tt / (1 - tt * tt) }[form];
      const A = trigX(F, T2);
      const W = [xneg(A), trigX(COF[F], T2), xneg(trigX(COF[F], T2))];
      if (th % 15 === 0) W.push(trigX(F, th), trigX(F, th) && xscale(trigX(F, th), 2));
      return {
        topic: 'Recognizing double angles', prompt: r.pick(['Find the exact value.', 'Use a double-angle formula backwards to find the exact value.', 'Write this as one trig value, then evaluate exactly.']), expr,
        truth, ans: cX(A), wrongs: W.concat(SPECIAL_X).filter(v => v !== undefined).map(cX),
        steps: [`This is the double-angle formula for ${M(`${F} 2${thI}`)} with ${M(`${thI} = ${tH}`)}.`, `${M(`${F}(2 · ${tH}) = ${trigAt(F, T2, rad)} = ${xH(A)}`)}`],
      };
    },

    function halfAngle(r) {
      let c, s, quad, givenH;
      if (r.f() < 0.6) {
        quad = r.ri(1, 4);
        const g = r.pick(['sin', 'cos']), T = fromTriple(r, quad, g);
        c = T.c; s = X(T.s); givenH = `${g} ${thI} = ${qH(T.given)}`;
      } else {
        c = r.pick([fr(1, 3), fr(-1, 3), fr(2, 3), fr(-2, 3), fr(1, 4), fr(-1, 4), fr(3, 4), fr(-3, 4), fr(1, 8), fr(7, 9), fr(-7, 9), fr(1, 5), fr(-1, 5)]);
        quad = qv(c) > 0 ? r.pick([1, 4]) : r.pick([2, 3]);
        s = xscale(xsqrtQ(qsub(1, qmul(c, c))), quad <= 2 ? 1 : -1);
        givenH = `cos ${thI} = ${qH(c)}`;
      }
      const f = r.pick(['sin', 'cos', 'tan']);
      const cosSign = quad <= 2 ? 1 : -1;
      const SH = xsqrtQ(qdiv(qsub(1, c), 2)), CH = xscale(xsqrtQ(qdiv(qadd(1, c), 2)), cosSign), TH = xdiv(X(qsub(1, c)), s);
      const A = { sin: SH, cos: CH, tan: TH }[f];
      const theta = angleFrom('cos', qv(c), quad);
      const W = [xneg(A), f === 'sin' ? CH : SH, xneg(f === 'sin' ? CH : SH), X(qdiv(qsub(1, c), 2)), X(qdiv(qadd(1, c), 2)), xsqrtQ(qabs(qsub(1, c))), xinv(TH), xneg(TH)];
      const half = fracH(thI, 2);
      const rule = { sin: `sin ${half} = ±${sqrtH(fracH(`1 − cos ${thI}`, 2))}`, cos: `cos ${half} = ±${sqrtH(fracH(`1 + cos ${thI}`, 2))}`, tan: `tan ${half} = ${fracH(`1 − cos ${thI}`, `sin ${thI}`)}` }[f];
      return {
        topic: 'Half-angle formulas', prompt: r.pick([`Find ${f}(θ/2) with the half-angle formulas.`, `Use a half-angle formula to find ${f}(θ/2).`, `What is the exact value of ${f}(θ/2)?`]), expr: `${givenH}, &nbsp; ${quadRange(quad, thI)}`,
        truth: TRIG[f](theta / 2), ans: cX(A), wrongs: W.map(cX),
        steps: [`${M(`cos ${thI} = ${qH(c)}`)} and ${M(`sin ${thI} = ${xH(s)}`)}.`, `${M(rule)}`,
          `Since ${M(quadRange(quad, thI))}, ${M(half)} is in Quadrant ${quad <= 2 ? 'I' : 'II'}${f === 'sin' ? ', where sine is positive' : `, where ${f} is ${cosSign > 0 ? 'positive' : 'negative'}`}.`,
          `${M(`${f} ${half} = ${xH(A)}`)}`],
      };
    },

    function powerReduce(r) {
      const k = r.ri(1, 6), form = r.pick(['s2', 'c2', 't2', 'sc', 'cos2', 'sin2', 's2', 'c2']);
      const m = 2 * k, cosM = trigTerm('cos', m), sinM = trigTerm('sin', m), cosK = trigTerm('cos', k), sinK = trigTerm('sin', k);
      const S = Math.sin, Cc = Math.cos;
      const opt = (h, fn) => Ch(h, sig(fn));
      const F = {
        s2: { q: fk2('sin', k), t: x => S(k * x) ** 2, a: opt(fracH(`1 − ${cosM}`, 2), x => (1 - Cc(m * x)) / 2),
          w: [opt(fracH(`1 + ${cosM}`, 2), x => (1 + Cc(m * x)) / 2), opt(`1 − ${cosM}`, x => 1 - Cc(m * x)), opt(fracH(`1 − ${cosK}`, 2), x => (1 - Cc(k * x)) / 2), opt(fracH(`${cosM} − 1`, 2), x => (Cc(m * x) - 1) / 2), opt(fracH(`1 − ${sinM}`, 2), x => (1 - S(m * x)) / 2)] },
        c2: { q: fk2('cos', k), t: x => Cc(k * x) ** 2, a: opt(fracH(`1 + ${cosM}`, 2), x => (1 + Cc(m * x)) / 2),
          w: [opt(fracH(`1 − ${cosM}`, 2), x => (1 - Cc(m * x)) / 2), opt(`1 + ${cosM}`, x => 1 + Cc(m * x)), opt(fracH(`1 + ${cosK}`, 2), x => (1 + Cc(k * x)) / 2), opt(fracH(`1 + ${sinM}`, 2), x => (1 + S(m * x)) / 2), opt(fracH(`${cosM} − 1`, 2), x => (Cc(m * x) - 1) / 2)] },
        t2: { q: fk2('tan', k), t: x => Math.tan(k * x) ** 2, a: opt(fracH(`1 − ${cosM}`, `1 + ${cosM}`), x => (1 - Cc(m * x)) / (1 + Cc(m * x))),
          w: [opt(fracH(`1 + ${cosM}`, `1 − ${cosM}`), x => (1 + Cc(m * x)) / (1 - Cc(m * x))), opt(fracH(`1 − ${cosM}`, 2), x => (1 - Cc(m * x)) / 2), opt(fracH(`1 − ${cosK}`, `1 + ${cosK}`), x => (1 - Cc(k * x)) / (1 + Cc(k * x))), opt(fracH(`1 − ${sinM}`, `1 + ${sinM}`), x => (1 - S(m * x)) / (1 + S(m * x)))] },
        sc: { q: `${sinK} ${cosK}`, t: x => S(k * x) * Cc(k * x), a: opt(`${fracH(1, 2)}${sinM}`, x => S(m * x) / 2),
          w: [opt(sinM, x => S(m * x)), opt(`2 ${sinM}`, x => 2 * S(m * x)), opt(`${fracH(1, 2)}${cosM}`, x => Cc(m * x) / 2), opt(`${fracH(1, 2)}${trigTerm('sin', k * k)}`, x => S(k * k * x) / 2), opt(`${fracH(1, 2)}${sinK}`, x => S(k * x) / 2)] },
        cos2: { q: cosM, t: x => Cc(m * x), a: opt(`1 − 2 ${fk2('sin', k)}`, x => 1 - 2 * S(k * x) ** 2),
          w: [opt(`2 ${fk2('sin', k)} − 1`, x => 2 * S(k * x) ** 2 - 1), opt(`1 − 2 ${fk2('cos', k)}`, x => 1 - 2 * Cc(k * x) ** 2), opt(`2 ${sinK} ${cosK}`, x => 2 * S(k * x) * Cc(k * x)), opt(`2 ${cosK}`, x => 2 * Cc(k * x)), opt(`1 − ${fk2('sin', k)}`, x => 1 - S(k * x) ** 2)] },
        sin2: { q: sinM, t: x => S(m * x), a: opt(`2 ${sinK} ${cosK}`, x => 2 * S(k * x) * Cc(k * x)),
          w: [opt(`${sinK} ${cosK}`, x => S(k * x) * Cc(k * x)), opt(`2 ${sinK}`, x => 2 * S(k * x)), opt(`${fk2('cos', k)} − ${fk2('sin', k)}`, x => Cc(k * x) ** 2 - S(k * x) ** 2), opt(`2 ${sinK} ${trigTerm('cos', m)}`, x => 2 * S(k * x) * Cc(m * x)), opt(`1 − 2 ${fk2('sin', k)}`, x => 1 - 2 * S(k * x) ** 2)] },
      }[form];
      const rule = { s2: `sin${sup(2)}<i>u</i> = ${fracH('1 − cos 2<i>u</i>', 2)}`, c2: `cos${sup(2)}<i>u</i> = ${fracH('1 + cos 2<i>u</i>', 2)}`, t2: `tan${sup(2)}<i>u</i> = ${fracH('1 − cos 2<i>u</i>', '1 + cos 2<i>u</i>')}`,
        sc: `sin <i>u</i> cos <i>u</i> = ${fracH(1, 2)}sin 2<i>u</i>`, cos2: `cos 2<i>u</i> = 1 − 2 sin${sup(2)}<i>u</i>`, sin2: `sin 2<i>u</i> = 2 sin <i>u</i> cos <i>u</i>` }[form];
      return {
        topic: form === 'cos2' || form === 'sin2' ? 'Double-angle identities' : 'Power-reducing formulas', prompt: r.pick(['Which expression is equal to this one?', 'Rewrite with a power-reducing or double-angle formula.', 'Which of these is identical to the expression?']), expr: F.q,
        truth: sig(F.t), ans: F.a, wrongs: F.w,
        steps: [`${M(rule)}`, `Use ${M(`<i>u</i> = ${kx(k)}`)}, so ${M(`2<i>u</i> = ${kx(m)}`)}: the answer is ${F.a.h.startsWith('<span') ? M(F.a.h) : M(F.a.h)}.`],
      };
    },

    function productToSum(r) {
      if (r.f() < 0.3) { // exact value
        let a, b;
        do { a = 15 * r.ri(1, 11); b = 15 * r.ri(1, 6); } while (a <= b || (a % 30 === 0 && b % 30 === 0 && r.f() < 0.7));
        const pat = r.pick(['sc', 'cs', 'cc', 'ss']);
        const [f1, f2] = { sc: ['sin', 'cos'], cs: ['cos', 'sin'], cc: ['cos', 'cos'], ss: ['sin', 'sin'] }[pat];
        const P = trigX, half = Y => xscale(Y, fr(1, 2));
        const A = { sc: half(xadd(P('sin', a + b), P('sin', a - b))), cs: half(xsub(P('sin', a + b), P('sin', a - b))), cc: half(xadd(P('cos', a - b), P('cos', a + b))), ss: half(xsub(P('cos', a - b), P('cos', a + b))) }[pat];
        const flip = { sc: half(xsub(P('sin', a + b), P('sin', a - b))), cs: half(xadd(P('sin', a + b), P('sin', a - b))), cc: half(xsub(P('cos', a - b), P('cos', a + b))), ss: half(xadd(P('cos', a - b), P('cos', a + b))) }[pat];
        const rule = { sc: `sin <i>A</i> cos <i>B</i> = ${halfH('sin(<i>A</i> + <i>B</i>) + sin(<i>A</i> − <i>B</i>)')}`, cs: `cos <i>A</i> sin <i>B</i> = ${halfH('sin(<i>A</i> + <i>B</i>) − sin(<i>A</i> − <i>B</i>)')}`,
          cc: `cos <i>A</i> cos <i>B</i> = ${halfH('cos(<i>A</i> − <i>B</i>) + cos(<i>A</i> + <i>B</i>)')}`, ss: `sin <i>A</i> sin <i>B</i> = ${halfH('cos(<i>A</i> − <i>B</i>) − cos(<i>A</i> + <i>B</i>)')}` }[pat];
        return {
          topic: 'Product-to-sum formulas', prompt: r.pick(['Find the exact value with a product-to-sum formula.', 'Rewrite the product as a sum, then find the exact value.']), expr: `${f1} ${a}° ${f2} ${b}°`,
          truth: TRIG[f1](a * D2R) * TRIG[f2](b * D2R), ans: cX(A),
          wrongs: [xscale(A, 2), flip, xneg(A), xneg(flip), xscale(flip, 2)].concat(SPECIAL_X).map(cX),
          steps: [`${M(rule)}`, `${M(`<i>A</i> + <i>B</i> = ${a + b}°, &nbsp;<i>A</i> − <i>B</i> = ${a - b}°`)}.`, `${M(`${f1} ${a}° ${f2} ${b}° = ${xH(A)}`)}`],
        };
      }
      let a, b;
      do { a = r.ri(2, 9); b = r.ri(1, 8); } while (a <= b);
      const pat = r.pick(['sc', 'cs', 'cc', 'ss']);
      const [f1, f2] = { sc: ['sin', 'cos'], cs: ['cos', 'sin'], cc: ['cos', 'cos'], ss: ['sin', 'sin'] }[pat];
      const p = a + b, m = a - b;
      // a choice is coef·[g1(m1 x) ± g2(m2 x)]
      const mk = (coef, g1, m1, sgn, g2, m2) => {
        const inner = `${trigTerm(g1, m1)} ${sgn > 0 ? '+' : '−'} ${trigTerm(g2, m2)}`;
        const h = coef === 0.5 ? halfH(inner) : coef === 1 ? inner : `${coef}[${inner}]`;
        return Ch(h, sig(x => coef * (TRIG[g1](m1 * x) + sgn * TRIG[g2](m2 * x))));
      };
      const R = { sc: ['sin', p, 1, 'sin', m], cs: ['sin', p, -1, 'sin', m], cc: ['cos', m, 1, 'cos', p], ss: ['cos', m, -1, 'cos', p] }[pat];
      const [g1, m1, sg, g2, m2] = R, sw = { sin: 'cos', cos: 'sin' };
      return {
        topic: 'Product-to-sum formulas', prompt: r.pick(['Write the product as a sum or difference.', 'Use a product-to-sum formula to rewrite this.', 'Which sum or difference equals this product?']), expr: `${trigTerm(f1, a)} ${trigTerm(f2, b)}`,
        truth: sig(x => TRIG[f1](a * x) * TRIG[f2](b * x)), ans: mk(0.5, g1, m1, sg, g2, m2),
        wrongs: [mk(1, g1, m1, sg, g2, m2), mk(0.5, g1, m1, -sg, g2, m2), mk(0.5, sw[g1], m1, sg, sw[g2], m2), mk(2, g1, m1, sg, g2, m2), mk(0.5, g2, m2, -sg, g1, m1), mk(0.5, g1, a * b, sg, g2, m2)],
        steps: [`${M({ sc: `sin <i>A</i> cos <i>B</i> = ${halfH('sin(<i>A</i> + <i>B</i>) + sin(<i>A</i> − <i>B</i>)')}`, cs: `cos <i>A</i> sin <i>B</i> = ${halfH('sin(<i>A</i> + <i>B</i>) − sin(<i>A</i> − <i>B</i>)')}`,
          cc: `cos <i>A</i> cos <i>B</i> = ${halfH('cos(<i>A</i> − <i>B</i>) + cos(<i>A</i> + <i>B</i>)')}`, ss: `sin <i>A</i> sin <i>B</i> = ${halfH('cos(<i>A</i> − <i>B</i>) − cos(<i>A</i> + <i>B</i>)')}` }[pat])}`,
          `Here ${M(`<i>A</i> + <i>B</i> = ${kx(p)}`)} and ${M(`<i>A</i> − <i>B</i> = ${kx(m)}`)}.`],
      };
    },

    function sumToProduct(r) {
      const pat = r.pick(['s+', 's-', 'c+', 'c-']);
      const F = pat[0] === 's' ? 'sin' : 'cos', plus = pat[1] === '+';
      const R = { 's+': [2, 'sin', 'cos'], 's-': [2, 'cos', 'sin'], 'c+': [2, 'cos', 'cos'], 'c-': [-2, 'sin', 'sin'] }[pat];
      const [K, g1, g2] = R;
      const rule = { 's+': `sin <i>A</i> + sin <i>B</i> = 2 sin${fracH('<i>A</i> + <i>B</i>', 2)} cos${fracH('<i>A</i> − <i>B</i>', 2)}`, 's-': `sin <i>A</i> − sin <i>B</i> = 2 cos${fracH('<i>A</i> + <i>B</i>', 2)} sin${fracH('<i>A</i> − <i>B</i>', 2)}`,
        'c+': `cos <i>A</i> + cos <i>B</i> = 2 cos${fracH('<i>A</i> + <i>B</i>', 2)} cos${fracH('<i>A</i> − <i>B</i>', 2)}`, 'c-': `cos <i>A</i> − cos <i>B</i> = −2 sin${fracH('<i>A</i> + <i>B</i>', 2)} sin${fracH('<i>A</i> − <i>B</i>', 2)}` }[pat];
      if (r.f() < 0.3) { // exact
        let a, b;
        do { a = 15 * r.ri(2, 11); b = 15 * r.ri(1, 10); } while (a <= b || (a + b) % 30 !== 0);
        const h1 = (a + b) / 2, h2 = (a - b) / 2;
        const A = xscale(xmul(trigX(g1, h1), trigX(g2, h2)), K);
        const truth = TRIG[F](a * D2R) + (plus ? 1 : -1) * TRIG[F](b * D2R);
        return {
          topic: 'Sum-to-product formulas', prompt: r.pick(['Find the exact value with a sum-to-product formula.', 'Rewrite as a product, then find the exact value.']), expr: `${F} ${a}° ${plus ? '+' : '−'} ${F} ${b}°`,
          truth, ans: cX(A),
          wrongs: [xneg(A), xscale(A, fr(1, 2)), xmul(trigX(g1, h1), trigX(g2, h2)), xscale(xmul(trigX(g2, h1), trigX(g1, h2)), K)].concat(SPECIAL_X).map(cX),
          steps: [`${M(rule)}`, `${M(`${fracH('<i>A</i> + <i>B</i>', 2)} = ${h1}°, &nbsp;${fracH('<i>A</i> − <i>B</i>', 2)} = ${h2}°`)}.`, `${M(`${K < 0 ? '−' : ''}2 ${g1} ${h1}° ${g2} ${h2}° = ${xH(A)}`)}`],
        };
      }
      let a, b;
      do { a = r.ri(3, 11); b = r.ri(1, 9); } while (a <= b || (a + b) % 2);
      const h1 = (a + b) / 2, h2 = (a - b) / 2;
      const mk = (k, u1, n1, u2, n2) => Ch(`${k === 1 ? '' : k === -1 ? MINUS : k < 0 ? MINUS + -k : k}${trigTerm(u1, n1)} ${trigTerm(u2, n2)}`.replace(/^(−?\d*)(sin|cos)/, '$1 $2').replace(/^ /, ''),
        sig(x => k * TRIG[u1](n1 * x) * TRIG[u2](n2 * x)));
      return {
        topic: 'Sum-to-product formulas', prompt: r.pick(['Write the sum or difference as a product.', 'Use a sum-to-product formula to rewrite this.', 'Which product equals this expression?']), expr: `${trigTerm(F, a)} ${plus ? '+' : '−'} ${trigTerm(F, b)}`,
        truth: sig(x => TRIG[F](a * x) + (plus ? 1 : -1) * TRIG[F](b * x)), ans: mk(K, g1, h1, g2, h2),
        wrongs: [mk(-K, g1, h1, g2, h2), mk(K / 2, g1, h1, g2, h2), mk(K, g2, h1, g1, h2), mk(K, g1, a + b, g2, a - b), mk(K, g1, h1, g1, h2), mk(K, g2, h1, g2, h2)],
        steps: [`${M(rule)}`, `${M(`${fracH('<i>A</i> + <i>B</i>', 2)} = ${kx(h1)}, &nbsp;${fracH('<i>A</i> − <i>B</i>', 2)} = ${kx(h2)}`)}.`],
      };
    },

    function solveLinear(r) {
      const E = r.pick(EQ_FORMS.filter(e => !(xzero(e.c) && !xIsOne(e.a))));
      const { f, a, c, v, sols } = E;
      const an = xval(a), cn = xval(c);
      const ref = refDeg(sols[0]);
      return {
        topic: 'Solving trig equations', prompt: r.pick(['Solve on the interval [0, 2π).', 'Find every solution in [0, 2π).', 'Solve for 0 ≤ x &lt; 2π.', 'Which set lists all the solutions in [0, 2π)?']), expr: lin(a, f, c),
        truth: rootScan(x => an * TRIG[f](x) + cn), ans: cSet(sols),
        wrongs: wrongSets(f, v, sols).map(cSet),
        steps: [`Isolate the trig function: ${M(`${f} ${xI} = ${xH(v)}`)}.`,
          xzero(v) || Math.abs(xval(v)) === 1 ? `Use the unit circle: ${f} is ${xH(v)} at ${M(setDegH(sols))}.`
            : `Reference angle ${M(radH(ref))}; ${f} is ${xval(v) > 0 ? 'positive' : 'negative'} in Quadrants ${(xval(v) > 0 ? POSQ : NEGQ)[f]}.`,
          `${M(`${xI} = ${setDegH(sols)}`)}`],
      };
    },

    function solveMultiple(r) {
      const f = r.pick(['sin', 'cos', 'tan']), k = r.pick([2, 3, 2]);
      const V = r.pick(f === 'tan' ? TAN_VALS : SIN_VALS);
      const S = solveSpecial(f, V);
      if (!S.length || (k === 3 && S.length > 1 && r.f() < 0.5)) return null;
      const all = [], j0 = [];
      S.forEach(d => { for (let j = 0; j < k; j++) all.push(fr(d + 360 * j, 180 * k)); j0.push(fr(d, 180 * k)); });
      const neg = solveSpecial(f, xneg(V)), negAll = [];
      neg.forEach(d => { for (let j = 0; j < k; j++) negAll.push(fr(d + 360 * j, 180 * k)); });
      const halfP = [];
      S.forEach(d => { for (let j = 0; j < 2 * k; j++) halfP.push(fr(d + 180 * j, 180 * k)); });
      const mult = S.map(d => fr(d * k, 180)).filter(q => qv(q) < 2);
      const vn = xval(V);
      return {
        topic: 'Equations with multiple angles', prompt: r.pick(['Solve on the interval [0, 2π).', 'Find every solution in [0, 2π).', 'Solve for 0 ≤ x &lt; 2π.', 'Which set lists all the solutions in [0, 2π)?']), expr: `${f}(${k}${xI}) = ${xH(V)}`,
        truth: rootScan(x => TRIG[f](k * x) - vn), ans: cSetQ(all),
        wrongs: [cSetQ(j0), cSet(S), cSetQ(negAll), cSetQ(halfP), mult.length ? cSetQ(mult) : undefined, cSetQ(all.slice(0, Math.max(1, all.length - 1))), cSetQ(all.slice(1))].filter(Boolean),
        steps: [`Let ${M(`<i>u</i> = ${k}${xI}`)}. Since ${M(`0 ≤ ${xI} &lt; 2π`)}, ${M(`0 ≤ <i>u</i> &lt; ${2 * k}π`)}.`,
          `${M(`${f} <i>u</i> = ${xH(V)}`)} for ${M(`<i>u</i> = ${setDegH(S)}`)}, plus 2π each time, up to ${2 * k}π.`,
          `Divide each by ${k}: ${M(`${xI} = ${cSetQ(all).h}`)}.`],
      };
    },

    function solveQuadratic(r) {
      const kind = r.pick(['fact', 'fact', 'fact', 'pyth', 'double', 'double']);
      let expr, fn, factors, steps;
      if (kind === 'fact' || kind === 'pyth') {
        const s = kind === 'pyth' ? 'sin' : r.pick(['sin', 'cos']);
        const ROOTS = [fr(1), fr(-1), fr(1, 2), fr(-1, 2), fr(0), fr(2), fr(-2)];
        let r1, r2;
        do { [r1, r2] = r.sample(ROOTS, 2); } while (Math.abs(qv(r1)) > 1 && Math.abs(qv(r2)) > 1);
        // (d1 s − n1)(d2 s − n2) = 0
        const a = r1.d * r2.d, b = -(r1.d * r2.n + r2.d * r1.n), c = r1.n * r2.n;
        const term = (k, body, first) => (k === 0 ? '' : (first ? (k < 0 ? MINUS : '') : (k < 0 ? ' − ' : ' + ')) + (Math.abs(k) === 1 && body ? '' : Math.abs(k)) + body);
        if (kind === 'fact') {
          expr = `${term(a, `${s}${sup(2)}${xI}`, true)}${term(b, ` ${s} ${xI}`.trim() === '' ? '' : `${s} ${xI}`, false)}${term(c, '', false)} = 0`;
          fn = x => { const t = TRIG[s](x); return a * t * t + b * t + c; };
          steps = [`Factor: ${M(`(${r1.d === 1 ? '' : r1.d}${s} ${xI} ${r1.n > 0 ? '−' : '+'} ${Math.abs(r1.n)})(${r2.d === 1 ? '' : r2.d}${s} ${xI} ${r2.n > 0 ? '−' : '+'} ${Math.abs(r2.n)}) = 0`).replace(/ [−+] 0\)/g, ')')}.`];
        } else { // a sin² + b sin + c = 0 written with cos²:  a cos² − b sin − (a + c) = 0
          const k2 = -(a + c);
          expr = `${term(a, `cos${sup(2)}${xI}`, true)}${term(-b, `sin ${xI}`, false)}${term(k2, '', false)} = 0`;
          fn = x => a * Math.cos(x) ** 2 - b * Math.sin(x) + k2;
          steps = [`Replace ${M(`cos${sup(2)}${xI}`)} with ${M(`1 − sin${sup(2)}${xI}`)} and simplify: ${M(`${term(a, `sin${sup(2)}${xI}`, true)}${term(b, `sin ${xI}`, false)}${term(c, '', false)} = 0`)}.`];
        }
        factors = [[s, X(r1)], [s, X(r2)]];
        steps.push(`So ${M(`${s} ${xI} = ${qH(r1)}`)} or ${M(`${s} ${xI} = ${qH(r2)}`)}${[r1, r2].some(q => Math.abs(qv(q)) > 1) ? ` (but ${s} can't be ${qH([r1, r2].find(q => Math.abs(qv(q)) > 1))}, so that factor has no solutions)` : ''}.`);
      } else {
        const D = r.pick([
          { h: `sin(2${xI}) = cos ${xI}`, fn: x => Math.sin(2 * x) - Math.cos(x), fac: [['cos', []], ['sin', X(fr(1, 2))]], st: `cos ${xI}(2 sin ${xI} − 1) = 0` },
          { h: `sin(2${xI}) = sin ${xI}`, fn: x => Math.sin(2 * x) - Math.sin(x), fac: [['sin', []], ['cos', X(fr(1, 2))]], st: `sin ${xI}(2 cos ${xI} − 1) = 0` },
          { h: `sin(2${xI}) + sin ${xI} = 0`, fn: x => Math.sin(2 * x) + Math.sin(x), fac: [['sin', []], ['cos', X(fr(-1, 2))]], st: `sin ${xI}(2 cos ${xI} + 1) = 0` },
          { h: `sin(2${xI}) + cos ${xI} = 0`, fn: x => Math.sin(2 * x) + Math.cos(x), fac: [['cos', []], ['sin', X(fr(-1, 2))]], st: `cos ${xI}(2 sin ${xI} + 1) = 0` },
          { h: `cos(2${xI}) = cos ${xI}`, fn: x => Math.cos(2 * x) - Math.cos(x), fac: [['cos', X(1)], ['cos', X(fr(-1, 2))]], st: `2cos${sup(2)}${xI} − cos ${xI} − 1 = (cos ${xI} − 1)(2 cos ${xI} + 1) = 0` },
          { h: `cos(2${xI}) + cos ${xI} = 0`, fn: x => Math.cos(2 * x) + Math.cos(x), fac: [['cos', X(fr(1, 2))], ['cos', X(-1)]], st: `2cos${sup(2)}${xI} + cos ${xI} − 1 = (2 cos ${xI} − 1)(cos ${xI} + 1) = 0` },
          { h: `cos(2${xI}) = sin ${xI}`, fn: x => Math.cos(2 * x) - Math.sin(x), fac: [['sin', X(fr(1, 2))], ['sin', X(-1)]], st: `2sin${sup(2)}${xI} + sin ${xI} − 1 = (2 sin ${xI} − 1)(sin ${xI} + 1) = 0` },
          { h: `cos(2${xI}) + sin ${xI} = 0`, fn: x => Math.cos(2 * x) + Math.sin(x), fac: [['sin', X(1)], ['sin', X(fr(-1, 2))]], st: `2sin${sup(2)}${xI} − sin ${xI} − 1 = (sin ${xI} − 1)(2 sin ${xI} + 1) = 0` },
          { h: `cos(2${xI}) + 3 cos ${xI} + 2 = 0`, fn: x => Math.cos(2 * x) + 3 * Math.cos(x) + 2, fac: [['cos', X(fr(-1, 2))], ['cos', X(-1)]], st: `2cos${sup(2)}${xI} + 3 cos ${xI} + 1 = (2 cos ${xI} + 1)(cos ${xI} + 1) = 0` },
          { h: `sin(2${xI}) = ${sqrtH(3)} cos ${xI}`, fn: x => Math.sin(2 * x) - Math.sqrt(3) * Math.cos(x), fac: [['cos', []], ['sin', X(fr(1, 2), 3)]], st: `cos ${xI}(2 sin ${xI} − ${sqrtH(3)}) = 0` },
          { h: `sin(2${xI}) = ${sqrtH(2)} sin ${xI}`, fn: x => Math.sin(2 * x) - Math.sqrt(2) * Math.sin(x), fac: [['sin', []], ['cos', X(fr(1, 2), 2)]], st: `sin ${xI}(2 cos ${xI} − ${sqrtH(2)}) = 0` },
          { h: `tan${sup(2)}${xI} − 3 = 0`, fn: x => Math.tan(x) ** 2 - 3, fac: [['tan', X(1, 3)], ['tan', X(-1, 3)]], st: `tan ${xI} = ±${sqrtH(3)}` },
          { h: `tan${sup(2)}${xI} − 1 = 0`, fn: x => Math.tan(x) ** 2 - 1, fac: [['tan', X(1)], ['tan', X(-1)]], st: `tan ${xI} = ±1` },
          { h: `4 sin${sup(2)}${xI} − 3 = 0`, fn: x => 4 * Math.sin(x) ** 2 - 3, fac: [['sin', X(fr(1, 2), 3)], ['sin', X(fr(-1, 2), 3)]], st: `sin ${xI} = ±${fracH(sqrtH(3), 2)}` },
          { h: `2 cos${sup(2)}${xI} − 1 = 0`, fn: x => 2 * Math.cos(x) ** 2 - 1, fac: [['cos', X(fr(1, 2), 2)], ['cos', X(fr(-1, 2), 2)]], st: `cos ${xI} = ±${fracH(sqrtH(2), 2)}` },
        ]);
        expr = D.h; fn = D.fn; factors = D.fac;
        steps = [`Rewrite and factor: ${M(D.st)}.`];
      }
      const setOf = facs => { let u = []; facs.forEach(([g, V]) => { if (g === 'tan' || Math.abs(xval(V)) <= 1) u = u.concat(solveSpecial(g, V)); }); return u; };
      const sols = setOf(factors);
      if (!sols.length) return null;
      steps.push(`Solve each part on [0, 2π): ${M(`${xI} = ${cSet(sols).h}`)}.`);
      const [F1, F2] = factors;
      const ng = ([g, V]) => [g, xneg(V)];
      const cf = ([g, V]) => [g === 'tan' ? 'tan' : COF[g], V];
      const W = [setOf([F1]), setOf([F2]), setOf([ng(F1), F2]), setOf([F1, ng(F2)]), setOf([ng(F1), ng(F2)]), setOf([cf(F1), cf(F2)]), setOf([F1, cf(F2)]), setOf([cf(F1), F2])];
      return {
        topic: 'Equations in quadratic form', prompt: r.pick(['Solve on the interval [0, 2π).', 'Find every solution in [0, 2π).', 'Solve for 0 ≤ x &lt; 2π.', 'Which set lists all the solutions in [0, 2π)?']), expr,
        truth: rootScan(fn), ans: cSet(sols), wrongs: W.filter(w => w.length).map(cSet).concat(FALLBACK_SETS.map(cSet)), steps,
      };
    },

    function generalSolution(r) {
      const f = r.pick(['sin', 'cos', 'tan']), k = r.pick([1, 1, 1, 2, 3]);
      const V = r.pick(f === 'tan' ? TAN_VALS : SIN_VALS);
      let S = solveSpecial(f, V);
      if (!S.length) return null;
      let per = 360;
      if (f === 'tan' || (S.length === 2 && S[1] - S[0] === 180)) { per = 180; S = [S[0]]; }
      const gen = (bases, p, div) => {   // bases & period in degrees for u = kx, divided by div
        const qs = bases.map(b => fr(b, 180 * div)), pq = fr(p, 180 * div);
        const h = qs.map(q => `${xI} = ${q.n === 0 ? kpiH(pq) : piH(q) + ' + ' + kpiH(pq)}`).join(', &nbsp; ');
        return Ch(h, inWindow(qs.map(q => qv(q) * PI), qv(pq) * PI));
      };
      const neg = solveSpecial(f, xneg(V));
      const W = [gen(S, per === 360 ? 180 : 360, k), gen([S[0]], per, k), gen(neg.length ? (per === 180 ? [neg[0]] : neg) : [90], per, k), gen(S.map(b => b + 90), per, k)];
      if (k > 1) W.push(gen(S, per, 1), gen(S, per * k, k));
      if (per === 360 && S.length === 2) W.push(gen([S[0], 360 - S[0]].filter((v, i, a) => a.indexOf(v) === i), per, k));
      const vn = xval(V), arg = k === 1 ? xI : `${k}${xI}`;
      return {
        topic: 'General solutions', prompt: r.pick(['Find all solutions. (k is any integer.)', 'Write the general solution. (k is any integer.)', 'Solve for every real x. (k is any integer.)']), expr: `${f}${k === 1 ? ' ' + arg : `(${arg})`} = ${xH(V)}`,
        truth: rootScan(x => TRIG[f](k * x) - vn), ans: gen(S, per, k), wrongs: W,
        steps: [`Solutions in one period: ${M(`${k === 1 ? xI : '<i>u</i>'} = ${setDegH(S)}`)}.`,
          `${f === 'tan' ? 'Tangent repeats every π' : per === 180 ? 'These repeat every π' : `${f === 'sin' ? 'Sine' : 'Cosine'} repeats every 2π`}, so add ${M(per === 180 ? kI + 'π' : '2' + kI + 'π')}.`,
          k > 1 ? `Divide everything by ${k}: ${M(gen(S, per, k).h)}.` : `${M(gen(S, per, k).h)}`],
      };
    },

    function reduction(r) {
      const f = r.pick(SIX), k = r.ri(1, 4), sg = r.pick([1, -1]), rad = r.f() < 0.7, first = r.f() < 0.5;
      const sh = rad ? piH(fr(k, 2)) : degH(90 * k);
      const arg = sg > 0 ? (first ? `${sh} + ${xI}` : `${xI} + ${sh}`) : first ? `${sh} − ${xI}` : `${MINUS}${xI} + ${sh}`;
      const target = sig(t => TRIG[f](k * PI / 2 + sg * t));
      const cands = [];
      [1, -1].forEach(s => SIX.forEach(g => cands.push({ s, g, v: sig(t => s * TRIG[g](t)) })));
      const m = cands.find(c => same(c.v, target, 1e-9));
      if (!m) return null;
      const opt = c => Ch(`${c.s < 0 ? MINUS : ''}${c.g} ${xI}`, c.v);
      const pickC = (s, g) => cands.find(c => c.s === s && c.g === g);
      return {
        topic: 'Reduction formulas', prompt: r.pick(['Simplify.', `Write as a trig function of ${xI} alone.`, 'Use a sum or difference formula to simplify.', 'Which expression is equal to this one?']),
        expr: `${f}(${arg})`, truth: target, ans: opt(m),
        wrongs: [pickC(-m.s, m.g), pickC(m.s, COF[m.g]), pickC(-m.s, COF[m.g]), pickC(1, f), pickC(-1, f), pickC(m.s, RECIP[m.g])].map(opt),
        steps: [`Expand with the ${sg > 0 ? 'sum' : 'difference'} formula, using ${M(`cos ${sh} = ${xH(cosX(90 * k))}`)} and ${M(`sin ${sh} = ${xH(sinX(90 * k))}`)}.`,
          `${M(`${f}(${arg}) = ${opt(m).h}`)}`],
      };
    },

    function identityPick(r) {
      const P = IDENTITY_POOL, i = r.ri(0, IDENTITIES.length - 1), E = IDENTITIES[i];
      const ans = Ch(P[E.a][0], sig(P[E.a][1]));
      const wrongs = r.sample(Object.keys(P).filter(k => k !== E.a), 9).map(k => Ch(P[k][0], sig(P[k][1])));
      const V = E.t === 'V';
      return {
        topic: V ? 'Verifying identities' : 'Simplifying trig expressions', uid: 'id' + i,
        prompt: V ? r.pick(['Which expression completes the identity?', 'Fill in the blank to make a true identity.', 'Which expression makes this an identity?']) : r.pick(['Simplify.', 'Write in the simplest form.', 'Which expression is equal to this one?']),
        expr: V ? `${E.h} = ?` : E.h, truth: sig(E.fn), ans, wrongs,
        steps: E.s.map(x => M(x)),
      };
    },

    function solveFactor(r) {
      const g1 = r.pick(['sin', 'cos', 'tan']), g2 = r.pick(['sin', 'cos', 'tan'].filter(g => g !== g1));
      const F1 = r.pick(FACTORS.filter(F => F.g === g1)), F2 = r.pick(FACTORS.filter(F => F.g === g2 && F !== F1));
      const A = [F1, F2].sort((p, q) => (xzero(p.V) ? -1 : 0) - (xzero(q.V) ? -1 : 0));
      if ([F1, F2].some(F => F.g === 'tan') && [F1, F2].some(F => F.g === 'cos' && xzero(F.V))) return null;
      const fn = x => A[0].fn(x) * A[1].fn(x);
      const S = F => solveSpecial(F.g, F.V);
      const sols = [...new Set(S(A[0]).concat(S(A[1])))];
      if (!sols.length || ([F1, F2].some(F => F.g === 'tan') && sols.some(d => d % 180 === 90))) return null;
      const par = F => (xzero(F.V) ? F.h : `(${F.h})`);
      const exprs = [xzero(A[1].V) ? `${A[0].h} ${A[1].h} = 0` : `${par(A[0])}${par(A[1])} = 0`];
      if (xzero(A[0].V) && !xzero(A[1].V)) exprs.push(`${A[1].a}${A[0].g} ${xI} ${A[1].g} ${xI} ${A[1].sign} ${A[1].c === '1' ? '' : A[1].c + ' '}${A[0].g} ${xI} = 0`);
      const expr = r.pick(exprs);
      const negSet = F => solveSpecial(F.g, xneg(F.V));
      return {
        topic: 'Equations by factoring', prompt: r.pick(['Solve on the interval [0, 2π).', 'Solve by factoring, for 0 ≤ x &lt; 2π.', 'Find every solution in [0, 2π).']), expr,
        truth: rootScan(fn), ans: cSet(sols),
        wrongs: [S(A[0]), S(A[1]), negSet(A[1]).concat(S(A[0])), negSet(A[0]).concat(S(A[1])), negSet(A[0]).concat(negSet(A[1])), sols.slice(1), sols.concat([mod(sols[0] + 180, 360)])].filter(s => s.length).map(cSet),
        steps: [`Set each factor equal to 0: ${M(`${A[0].g} ${xI} = ${xH(A[0].V)}`)} or ${M(`${A[1].g} ${xI} = ${xH(A[1].V)}`)}.`,
          `${M(`${A[0].g} ${xI} = ${xH(A[0].V)}`)}: ${M(S(A[0]).length ? setDegH(S(A[0])) : 'no solution')}. &nbsp; ${M(`${A[1].g} ${xI} = ${xH(A[1].V)}`)}: ${M(S(A[1]).length ? setDegH(S(A[1])) : 'no solution')}.`,
          `${M(`${xI} = ${cSet(sols).h}`)}`],
      };
    },

    function solveCalc(r) {
      const f = r.pick(['sin', 'cos', 'tan']), deg = r.f() < 0.4;
      const q = f === 'tan' ? r.pick([fr(2), fr(3), fr(1, 4), fr(-2), fr(5, 2), fr(-3, 4), fr(4), fr(-1, 3), fr(3, 2), fr(-5)]) : r.pick([fr(1, 3), fr(2, 5), fr(3, 4), fr(-1, 4), fr(-2, 3), fr(3, 5), fr(1, 5), fr(-3, 5), fr(4, 5), fr(-1, 3), fr(2, 3), fr(-4, 5), fr(1, 4)]);
      const v = qv(q), roots = rootScan(x => TRIG[f](x) - v), cv = x => (deg ? x / D2R : x), dp = deg ? 1 : 2, u = deg ? '°' : '';
      const set = arr => { const a = [...new Set(arr.map(x => mod(x, TAU)).map(x => (x > TAU - 1e-9 ? 0 : x)))].sort((s, t) => s - t); return Ch(a.map(x => numH(cv(x), dp) + u).join(', '), a.map(x => rnd(cv(x), dp))); };
      const p = INVN[{ sin: 'arcsin', cos: 'arccos', tan: 'arctan' }[f]](v);
      const forms = [[`${f} ${xI} = ${qH(q)}`], [`${q.d === 1 ? '' : q.d}${f} ${xI} ${q.n < 0 ? '+' : '−'} ${Math.abs(q.n)} = 0`], [`${q.d === 1 ? '' : q.d}${f} ${xI} = ${sgnNum(q.n)}`]];
      const [expr] = r.pick(forms);
      const range = deg ? '0° ≤ x &lt; 360°' : '0 ≤ x &lt; 2π';
      return {
        topic: 'Solving with a calculator', expr, tol: 0.5 * 10 ** -dp + 1e-9,
        prompt: r.pick([`Solve for ${range}. Round to the nearest ${deg ? 'tenth of a degree' : 'hundredth'}.`, `Use a calculator to find every solution with ${range} (round to the nearest ${deg ? 'tenth of a degree' : 'hundredth'}).`,
          `Find all ${deg ? 'angles' : 'solutions'} with ${range}, to the nearest ${deg ? 'tenth of a degree' : 'hundredth'}.`]),
        truth: roots.map(cv), ans: set(roots),
        wrongs: [set([p]), set([p, PI - p]), set([p, -p]), set([p, p + PI]), set([PI + p, -p]), set([PI - p, PI + p]), set([Math.abs(p), PI - Math.abs(p)]), set([Math.abs(p), PI + Math.abs(p)])],
        steps: [`Isolate: ${M(`${f} ${xI} = ${qH(q)}`)}, so the calculator gives ${M(`${f}${sup('−1')}(${qH(q)}) ≈ ${numH(cv(p), dp)}${u}`)}.`,
          `${f} is ${v > 0 ? 'positive' : 'negative'} in Quadrants ${(v > 0 ? POSQ : NEGQ)[f]}; find the angle in each and keep those in the interval.`, `${M(`${xI} ≈ ${set(roots).h}`)}`],
      };
    },
  ];

  /* ======================================================================
   * LEVEL 4 — Applications (Law of Sines, Law of Cosines, polar
   *           coordinates & graphs, polar form of complex numbers, vectors)
   * ==================================================================== */
  const ssaText = sol => (sol.length === 0 ? 'No triangle' : sol.length === 1 ? `One triangle: B ≈ ${numH(sol[0], 1)}°` : `Two triangles: B ≈ ${numH(sol[0], 1)}° or ${numH(sol[1], 1)}°`);
  const cSSA = sol => Ch(ssaText(sol), [sol.length].concat(sol.map(v => rnd(v, 1))));
  const asinD = v => (Math.abs(v) <= 1 ? Math.asin(v) / D2R : NaN);
  const vecV = (x, y, dp) => (dp === undefined ? Ch(vecH(sgnNum(x), sgnNum(y)), [x, y]) : Ch(vecH(numH(x, dp), numH(y, dp)), [rnd(x, dp), rnd(y, dp)]));
  const vecX = (x, y) => Ch(vecH(xH(x), xH(y)), [xval(x), xval(y)]);
  const ptX = (x, y) => Ch(ptH(xH(x), xH(y)), [xval(x), xval(y)]);
  const polarPt = (rr, q) => Ch(ptH(typeof rr === 'number' ? sgnNum(rr) : xH(rr), piH(q)), polarV(typeof rr === 'number' ? rr : xval(rr), qv(q) * PI));

  const L4 = [
    function lawSinesSide(r) {
      let A, B;
      do { A = r.ri(20, 110); B = r.ri(20, 110); } while (A + B > 160 || A === B);
      const Cc = 180 - A - B, tri = triFromAngles(A, B), S = d => Math.sin(d * D2R);
      if (r.f() < 0.65) {
        const a = r.ri(6, 40), find = r.pick(['b', 'c']), F = find === 'b' ? B : Cc;
        const truth = tri[find] * a / tri.a;
        const ws = [a * S(A) / S(F), a * S(F), a * S(find === 'b' ? Cc : B) / S(A), a * Math.sin(F) / Math.sin(A), a * F / A];
        return {
          topic: 'Law of Sines', prompt: r.pick([`In triangle ${I('ABC')}, find ${I(find)}. Round to the nearest tenth.`, `Use the Law of Sines to find side ${I(find)} (nearest tenth).`, `Find the length of side ${I(find)}, to the nearest tenth.`, `Solve for side ${I(find)} of triangle ${I('ABC')}. Round to the nearest tenth.`]),
          expr: `${I('A')} = ${A}°, &nbsp; ${I('B')} = ${B}°, &nbsp; ${I('a')} = ${a}`,
          truth, tol: 0.051, ans: cNum(truth, 1), wrongs: ws.filter(v => v > 0).map(v => cNum(v, 1)),
          steps: [find === 'c' ? `${M(`${I('C')} = 180° − ${A}° − ${B}° = ${Cc}°`)}.` : null,
            `Law of Sines: ${M(`${fracH(I(find), `sin ${I(find.toUpperCase())}`)} = ${fracH(I('a'), `sin ${I('A')}`)}`)}.`,
            `${M(`${I(find)} = ${fracH(`${a} sin ${F}°`, `sin ${A}°`)} ≈ ${numH(truth, 1)}`)}`].filter(Boolean),
        };
      }
      const c = r.ri(6, 40), find = r.pick(['a', 'b']), F = find === 'a' ? A : B;
      const truth = tri[find] * c / tri.c;
      const ws = [c * S(F) / S(find === 'a' ? B : A), c * S(Cc) / S(F), c * S(F), c * Math.sin(F) / Math.sin(Cc), c * S(F) / S(90)];
      return {
        topic: 'Law of Sines', prompt: r.pick([`In triangle ${I('ABC')}, find ${I(find)}. Round to the nearest tenth.`, `Use the Law of Sines to find side ${I(find)} (nearest tenth).`, `Find the length of side ${I(find)}, to the nearest tenth.`, `Solve for side ${I(find)} of triangle ${I('ABC')}. Round to the nearest tenth.`]),
        expr: `${I('A')} = ${A}°, &nbsp; ${I('B')} = ${B}°, &nbsp; ${I('c')} = ${c}`,
        truth, tol: 0.051, ans: cNum(truth, 1), wrongs: ws.filter(v => v > 0).map(v => cNum(v, 1)),
        steps: [`First find ${I('C')}: ${M(`180° − ${A}° − ${B}° = ${Cc}°`)}.`,
          `Law of Sines: ${M(`${fracH(I(find), `sin ${I(find.toUpperCase())}`)} = ${fracH(I('c'), `sin ${I('C')}`)}`)}.`,
          `${M(`${I(find)} = ${fracH(`${c} sin ${F}°`, `sin ${Cc}°`)} ≈ ${numH(truth, 1)}`)}`],
      };
    },

    function lawSinesAngle(r) {
      const A = r.ri(25, 120), b = r.ri(5, 30), a = r.ri(b + 1, b + 20);
      const sol = ssaSolutions(A, a, b);
      if (sol.length !== 1) return null;
      const B = asinD(b * Math.sin(A * D2R) / a);
      const askC = r.f() < 0.3;
      if (askC) {
        const Cc = 180 - A - B, truth = 180 - A - sol[0];
        return {
          topic: 'Law of Sines', prompt: r.pick([`In triangle ${I('ABC')}, find angle ${I('C')} to the nearest tenth of a degree.`, `Use the Law of Sines to find angle ${I('C')} (nearest tenth of a degree).`, `Find the measure of angle ${I('C')}, to the nearest tenth of a degree.`]),
          expr: `${I('A')} = ${A}°, &nbsp; ${I('a')} = ${a}, &nbsp; ${I('b')} = ${b}`,
          truth, tol: 0.051, ans: cNum(Cc, 1, '°'), wrongs: [B, 180 - A, A - B, 180 - B, 90 - B, 180 - A - (180 - B)].filter(v => v > 0).map(v => cNum(v, 1, '°')),
          steps: [`${M(`sin ${I('B')} = ${fracH(`${b} sin ${A}°`, a)}`)}, so ${M(`${I('B')} ≈ ${numH(B, 1)}°`)} (only one triangle, since ${I('a')} > ${I('b')}).`,
            `${M(`${I('C')} = 180° − ${A}° − ${numH(B, 1)}° ≈ ${numH(Cc, 1)}°`)}`],
        };
      }
      return {
        topic: 'Law of Sines', prompt: r.pick([`In triangle ${I('ABC')}, find angle ${I('B')} to the nearest tenth of a degree.`, `Use the Law of Sines to find angle ${I('B')} (nearest tenth of a degree).`, `Find the measure of angle ${I('B')}, to the nearest tenth of a degree.`]),
        expr: `${I('A')} = ${A}°, &nbsp; ${I('a')} = ${a}, &nbsp; ${I('b')} = ${b}`,
        truth: sol[0], tol: 0.051, ans: cNum(B, 1, '°'),
        wrongs: [180 - B, asinD(a * Math.sin(A * D2R) / b), asinD(b * Math.sin(A) / a), 90 - B, A * b / a, 180 - A - B].filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, '°')),
        steps: [`Law of Sines: ${M(`${fracH(`sin ${I('B')}`, I('b'))} = ${fracH(`sin ${I('A')}`, I('a'))}`)}, so ${M(`sin ${I('B')} = ${fracH(`${b} sin ${A}°`, a)} ≈ ${numH(b * Math.sin(A * D2R) / a, 4)}`)}.`,
          `${M(`${I('B')} = sin${sup('−1')}(${numH(b * Math.sin(A * D2R) / a, 4)}) ≈ ${numH(B, 1)}°`)}.`,
          `The other angle, ${M(`180° − ${numH(B, 1)}°`)}, is too big: it plus ${A}° is 180° or more.`],
      };
    },

    function ambiguousCase(r) {
      const A = r.ri(25, 65), b = r.ri(10, 30), h = b * Math.sin(A * D2R);
      const kind = r.pick([0, 1, 2, 2]);
      let lo, hi;
      if (kind === 0) { lo = 2; hi = Math.floor(h - 0.4); }
      else if (kind === 2) { lo = Math.ceil(h + 0.4); hi = b - 1; }
      else { lo = b + 1; hi = b + 12; }
      if (hi < lo) return null;
      const a = r.ri(lo, hi), sinB = b * Math.sin(A * D2R) / a;
      let sol = [];
      if (sinB <= 1) { const B1 = Math.asin(sinB) / D2R; sol = [B1]; if (A + (180 - B1) < 180 && Math.abs(180 - B1 - B1) > 1e-9) sol.push(180 - B1); }
      const flip = asinD(a * Math.sin(A * D2R) / b);
      const W = [[], sol.length ? [sol[0]] : [90], sol.length ? [sol[0], 180 - sol[0]] : [], sol.length === 2 ? [sol[1]] : [],
        Number.isFinite(flip) ? [flip] : [], Number.isFinite(flip) ? [flip, 180 - flip] : [], [90 - A], [A, 180 - A]];
      const truth = ssaSolutions(A, a, b);
      return {
        topic: 'The ambiguous case (SSA)', plain: true,
        prompt: `${r.pick(['In triangle ABC, ', 'A triangle has ', 'Suppose that '])}${M(`${I('A')} = ${A}°, &nbsp;${I('a')} = ${a}, &nbsp;${I('b')} = ${b}`)}. ${r.pick(['How many triangles are possible, and what is angle B? Round to the nearest tenth.', 'How many triangles fit these measurements, and what is angle B (nearest tenth)?', 'Solve for angle B to the nearest tenth. Watch for a second triangle, or none at all.'])}`,
        expr: '', truth: [truth.length].concat(truth), tol: 0.051, ans: cSSA(sol), wrongs: W.map(w => cSSA(w.slice().sort((p, q) => p - q))),
        steps: [`${M(`sin ${I('B')} = ${fracH(`${I('b')} sin ${I('A')}`, I('a'))} = ${fracH(`${b} sin ${A}°`, a)} ≈ ${numH(sinB, 4)}`)}.`,
          sinB > 1 ? 'A sine can’t be greater than 1, so no triangle exists.'
            : `${M(`${I('B')} ≈ ${numH(sol[0], 1)}°`)}. The other possibility is ${M(`180° − ${numH(sol[0], 1)}° = ${numH(180 - sol[0], 1)}°`)}${sol.length === 2 ? `, and ${A}° + ${numH(180 - sol[0], 1)}° &lt; 180°, so it works too.` : `, but ${A}° + ${numH(180 - sol[0], 1)}° ≥ 180°, so it doesn’t work.`}`,
        ],
      };
    },

    function lawCosSide(r) {
      const a = r.ri(4, 30), b = r.ri(4, 30), Cd = r.ri(25, 150);
      const P = sasPts(a, b, Cd), truth = dist(P.A, P.B);
      const c2 = a * a + b * b - 2 * a * b * Math.cos(Cd * D2R);
      const ws = [Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(Cd * D2R)), c2, Math.sqrt(a * a + b * b), Math.sqrt(Math.abs(a * a + b * b - 2 * a * b * Math.cos(Cd))), Math.sqrt(a * a + b * b - a * b * Math.cos(Cd * D2R)), a + b - 2 * Math.cos(Cd * D2R)];
      const S = r.pick([
        { t: `Two boats leave a dock at the same time. One travels ${a} miles and the other travels ${b} miles. The angle between their paths is ${Cd}°. How far apart are the boats? Round to the nearest tenth.`, u: ' mi' },
        { t: `Two sides of a triangular garden are ${a} ft and ${b} ft, and the angle between them is ${Cd}°. How long is the third side? Round to the nearest tenth.`, u: ' ft' },
        { t: `In triangle ABC, ${M(`${I('a')} = ${a}, &nbsp;${I('b')} = ${b}, &nbsp;${I('C')} = ${Cd}°`)}. Find ${I('c')}. Round to the nearest tenth.`, u: '' },
        { t: `Use the Law of Cosines to find ${I('c')} when ${M(`${I('a')} = ${a}, &nbsp;${I('b')} = ${b}, &nbsp;${I('C')} = ${Cd}°`)}. Round to the nearest tenth.`, u: '' },
        { t: `A surveyor stands ${a} m from one end of a pond and ${b} m from the other end. The angle between her two lines of sight is ${Cd}°. How long is the pond? Round to the nearest tenth.`, u: ' m' },
        { t: `Two hikers leave camp at the same time. One walks ${a} km and the other ${b} km, and their paths are ${Cd}° apart. How far apart are they? Round to the nearest tenth.`, u: ' km' },
        { t: `A triangular sail has two edges of ${a} ft and ${b} ft that meet at a ${Cd}° angle. How long is the third edge? Round to the nearest tenth.`, u: ' ft' },
      ]);
      return {
        topic: 'Law of Cosines', prompt: S.t, expr: '', truth, tol: 0.051, ans: cNum(truth, 1, S.u), wrongs: ws.filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, S.u)),
        steps: [`Two sides and the angle between them (SAS): use the Law of Cosines.`,
          `${M(`${I('c')}${sup(2)} = ${a}${sup(2)} + ${b}${sup(2)} − 2(${a})(${b}) cos ${Cd}° ≈ ${numH(c2, 2)}`)}`, `${M(`${I('c')} ≈ ${numH(truth, 1)}`)}`],
      };
    },

    function lawCosAngle(r) {
      let a, b, c;
      do { a = r.ri(4, 25); b = r.ri(4, 25); c = r.ri(4, 25); } while (a + b <= c + 1 || a + c <= b + 1 || b + c <= a + 1);
      const ask = r.pick(['A', 'B', 'C']);
      const sides = { a, b, c };
      const P = sssPts(a, b, c), ang = { A: angleAt(P.A, P.B, P.C), B: angleAt(P.B, P.A, P.C), C: angleAt(P.C, P.A, P.B) };
      const [o1, o2] = ['a', 'b', 'c'].filter(s => s !== ask.toLowerCase()), opp = sides[ask.toLowerCase()];
      const cosv = (sides[o1] ** 2 + sides[o2] ** 2 - opp ** 2) / (2 * sides[o1] * sides[o2]);
      const val = Math.acos(cosv) / D2R;
      const others = ['A', 'B', 'C'].filter(x => x !== ask).map(x => ang[x]);
      const bad = (sides[o1] ** 2 + sides[o2] ** 2 - opp ** 2) / (sides[o1] * sides[o2]);
      return {
        topic: 'Law of Cosines', prompt: r.pick([`In triangle ${I('ABC')}, find angle ${I(ask)} to the nearest tenth of a degree.`, `Use the Law of Cosines to find angle ${I(ask)} (nearest tenth of a degree).`, `Find the measure of angle ${I(ask)}, to the nearest tenth of a degree.`, `A triangle has the side lengths shown. Find angle ${I(ask)} to the nearest tenth of a degree.`]),
        expr: `${I('a')} = ${a}, &nbsp; ${I('b')} = ${b}, &nbsp; ${I('c')} = ${c}`,
        truth: ang[ask], tol: 0.051, ans: cNum(val, 1, '°'),
        wrongs: others.concat([180 - val, Math.acos(cosv), Math.abs(bad) <= 1 ? Math.acos(bad) / D2R : NaN, 90 - val, Math.acos(-cosv) / D2R]).filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, '°')),
        steps: [`Three sides (SSS): use the Law of Cosines for the angle opposite ${I(ask.toLowerCase())}.`,
          `${M(`cos ${I(ask)} = ${fracH(`${sides[o1]}${sup(2)} + ${sides[o2]}${sup(2)} − ${opp}${sup(2)}`, `2(${sides[o1]})(${sides[o2]})`)} ≈ ${numH(cosv, 4)}`)}`,
          `${M(`${I(ask)} = cos${sup('−1')}(${numH(cosv, 4)}) ≈ ${numH(val, 1)}°`)}`],
      };
    },

    function triangleArea(r) {
      const unit = r.pick(['cm²', 'ft²', 'm²', 'in.²']);
      if (r.f() < 0.6) {
        const a = r.ri(4, 25), b = r.ri(4, 25), Cd = r.ri(20, 160);
        const P = sasPts(a, b, Cd), truth = shoelace(P.A, P.B, P.C), s = Math.sin(Cd * D2R);
        return {
          topic: 'Area of a triangle', prompt: r.pick([`Two sides of a triangle are ${a} and ${b}, and the angle between them is ${Cd}°. Find the area to the nearest tenth.`, `A triangular lot has sides of ${a} and ${b} ${unit.replace('²', '')} with a ${Cd}° angle between them. Find its area to the nearest tenth.`, `Find the area of triangle ABC with ${M(`${I('a')} = ${a}, &nbsp;${I('b')} = ${b}, &nbsp;${I('C')} = ${Cd}°`)}, to the nearest tenth.`, `A triangular flower bed has two edges of ${a} and ${b} ${unit.replace('²', '')} meeting at ${Cd}°. What is its area, to the nearest tenth?`]),
          expr: '', truth, tol: 0.051, ans: cNum(0.5 * a * b * s, 1, ' ' + unit),
          wrongs: [a * b * s, 0.5 * a * b, 0.5 * a * b * Math.cos(Cd * D2R), 0.5 * a * b * Math.sin(Cd), 0.5 * (a + b) * s, a * b * Math.cos(Cd * D2R)].filter(v => v > 0).map(v => cNum(v, 1, ' ' + unit)),
          steps: [`${M(`Area = ${fracH(1, 2)}<i>ab</i> sin <i>C</i>`)}`, `${M(`= ${fracH(1, 2)}(${a})(${b}) sin ${Cd}° ≈ ${numH(0.5 * a * b * s, 1)}`)}`],
        };
      }
      let a, b, c;
      do { a = r.ri(4, 20); b = r.ri(4, 20); c = r.ri(4, 20); } while (a + b <= c + 1 || a + c <= b + 1 || b + c <= a + 1);
      const s = (a + b + c) / 2, H = s * (s - a) * (s - b) * (s - c), P = sssPts(a, b, c), truth = shoelace(P.A, P.B, P.C);
      const S2 = a + b + c, H2 = S2 * (S2 - a) * (S2 - b) * (S2 - c);
      return {
        topic: "Heron's formula", prompt: r.pick([`A triangle has sides ${a}, ${b} and ${c}. Find its area to the nearest tenth.`, `Use Heron’s formula to find the area of a triangle with sides ${a}, ${b} and ${c} ${unit.replace('²', '')} (nearest tenth).`, `A triangular plot of land has sides of ${a}, ${b} and ${c} ${unit.replace('²', '')}. What is its area, to the nearest tenth?`, `A triangular piece of fabric has edges ${a}, ${b} and ${c} ${unit.replace('²', '')} long. Find its area to the nearest tenth.`]),
        expr: '', truth, tol: 0.051, ans: cNum(Math.sqrt(H), 1, ' ' + unit),
        wrongs: [H, Math.sqrt(H2), 0.5 * a * b, Math.sqrt(a * b * c * s) / 4, Math.sqrt(H) * 2, Math.sqrt(H) / 2].filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, ' ' + unit)),
        steps: [`Half the perimeter: ${M(`<i>s</i> = ${fracH(`${a} + ${b} + ${c}`, 2)} = ${s}`)}.`,
          `Heron: ${M(`Area = ${sqrtH(`<i>s</i>(<i>s</i> − <i>a</i>)(<i>s</i> − <i>b</i>)(<i>s</i> − <i>c</i>)`)} = ${sqrtH(`${s}(${s - a})(${s - b})(${s - c})`)} ≈ ${numH(Math.sqrt(H), 1)}`)}`],
      };
    },

    function vectorMagDir(r) {
      let a, b;
      do { a = r.ri(-12, 12); b = r.ri(-12, 12); } while (a === 0 || b === 0);
      const pts = r.f() < 0.35;
      let P, Q, given;
      if (pts) { P = [r.ri(-6, 6), r.ri(-6, 6)]; Q = [P[0] + a, P[1] + b]; given = `${M(`<i>P</i>${ptH(sgnNum(P[0]), sgnNum(P[1]))}`)} to ${M(`<i>Q</i>${ptH(sgnNum(Q[0]), sgnNum(Q[1]))}`)}`; }
      const label = pts ? `the vector from ${given}` : `${M(`<b>v</b> = ${vecH(sgnNum(a), sgnNum(b))}`)}`;
      const comp = pts ? `${M(`<b>v</b> = ${vecH(`${sgnNum(Q[0])} − ${P[0] < 0 ? `(${sgnNum(P[0])})` : P[0]}`, `${sgnNum(Q[1])} − ${P[1] < 0 ? `(${sgnNum(P[1])})` : P[1]}`)} = ${vecH(sgnNum(a), sgnNum(b))}`)}. ` : '';
      if (r.f() < 0.5) {
        const A = X(1, a * a + b * b);
        return {
          topic: 'Vectors: magnitude', plain: true, prompt: r.pick([`Find the magnitude of ${label}. Give an exact answer.`, `How long is ${label}? Give an exact answer.`, `Find the exact length (magnitude) of ${label}.`]), expr: '',
          truth: Math.hypot(a, b), ans: Ch(M(xH(A)), xval(A)),
          wrongs: [X(1, Math.abs(a * a - b * b)), X(a * a + b * b), X(Math.abs(a) + Math.abs(b)), X(1, Math.abs(a + b)), X(Math.abs(a + b)), X(1, Math.abs(a) + Math.abs(b))].filter(v => !xzero(v)).map(v => Ch(M(xH(v)), xval(v))),
          steps: [`${comp}${M(`|<b>v</b>| = ${sqrtH(`${a < 0 ? `(${sgnNum(a)})` : a}${sup(2)} + ${b < 0 ? `(${sgnNum(b)})` : b}${sup(2)}`)} = ${sqrtH(a * a + b * b)}${xH(A) === sqrtH(a * a + b * b) ? '' : ' = ' + xH(A)}`)}`],
        };
      }
      const th = mod(Math.atan2(b, a) / D2R, 360), raw = Math.atan(b / a) / D2R;
      const qd = a > 0 ? (b > 0 ? 1 : 4) : (b > 0 ? 2 : 3);
      return {
        topic: 'Vectors: direction angle', plain: true, prompt: r.pick([`Find the direction angle of ${label}, from 0° to 360°, to the nearest tenth.`, `At what angle from the positive ${xI}-axis (0° to 360°) does ${label} point? Round to the nearest tenth.`, `Find the angle θ, with 0° ≤ θ &lt; 360°, that ${label} makes with the positive ${xI}-axis (nearest tenth).`]), expr: '',
        truth: mod(Math.atan2(b, a) / D2R, 360), tol: 0.051, ans: cNum(th, 1, '°'),
        wrongs: [raw, mod(raw, 360), mod(th + 180, 360), 360 - th, Math.atan(a / b) / D2R, mod(90 - th, 360), 180 - th].filter(v => v > 0 && v < 360).map(v => cNum(v, 1, '°')),
        steps: [`${comp}${M(`tan${sup('−1')}(${fracH(sgnNum(b), sgnNum(a))}) ≈ ${numH(raw, 1)}°`)}.`,
          `The vector points into Quadrant ${ROMAN[qd]}${qd === 1 ? ', so that is the angle' : qd === 4 ? ', so add 360°' : ', so add 180°'}: ${M(`θ ≈ ${numH(th, 1)}°`)}.`],
      };
    },

    function vectorComponents(r) {
      const m = r.ri(2, 20);
      if (r.f() < 0.6) {
        const d = r.pick(NONAXIS_DEG), x = xscale(cosX(d), m), y = xscale(sinX(d), m), rx = xscale(cosX(refDeg(d)), m), ry = xscale(sinX(refDeg(d)), m);
        return {
          topic: 'Vectors: component form', prompt: r.pick([`A vector has magnitude ${m} and direction angle ${d}°. Write it in component form.`, `A force of ${m} N acts at ${d}° from the positive ${xI}-axis. Write the force in component form.`, `Write the vector with length ${m} and direction angle ${d}° as ⟨a, b⟩.`]), expr: '',
          truth: [m * Math.cos(d * D2R), m * Math.sin(d * D2R)], ans: vecX(x, y),
          wrongs: [vecX(y, x), vecX(rx, ry), vecX(xneg(x), y), vecX(x, xneg(y)), vecX(xneg(x), xneg(y)), vecX(ry, rx)],
          steps: [`${M(`<b>v</b> = ⟨|<b>v</b>| cos θ, |<b>v</b>| sin θ⟩`)}`, `${M(`= ⟨${m} cos ${d}°, ${m} sin ${d}°⟩ = ${vecH(xH(x), xH(y))}`)}`],
        };
      }
      const d = r.ri(1, 359);
      if (d % 90 === 0) return null;
      const c = Math.cos(d * D2R), s = Math.sin(d * D2R);
      return {
        topic: 'Vectors: component form', prompt: r.pick([`A vector has magnitude ${m} and direction angle ${d}°. Write it in component form, rounded to the nearest tenth.`, `A boat moves at ${m} knots with direction angle ${d}°. Write its velocity in component form, to the nearest tenth.`, `A force of ${m} lb acts at ${d}° from the positive ${xI}-axis. Find its horizontal and vertical components, to the nearest tenth.`]), expr: '',
        truth: [m * c, m * s], tol: 0.051, ans: vecV(m * c, m * s, 1),
        wrongs: [vecV(m * s, m * c, 1), vecV(Math.abs(m * c), Math.abs(m * s), 1), vecV(-m * c, m * s, 1), vecV(m * c, -m * s, 1), vecV(m * Math.cos(d), m * Math.sin(d), 1), vecV(-m * c, -m * s, 1)],
        steps: [`${M(`<b>v</b> = ⟨${m} cos ${d}°, ${m} sin ${d}°⟩ ≈ ${vecH(numH(m * c, 1), numH(m * s, 1))}`)}`],
      };
    },

    function vectorOps(r) {
      const rv = () => { let p; do { p = [r.ri(-9, 9), r.ri(-9, 9)]; } while (p[0] === 0 && p[1] === 0); return p; };
      const u = rv(), v = rv(), op = r.pick(['lin', 'dot', 'angle', 'unit', 'lin']);
      const uv = `${M(`<b>u</b> = ${vecH(sgnNum(u[0]), sgnNum(u[1]))}, &nbsp; <b>v</b> = ${vecH(sgnNum(v[0]), sgnNum(v[1]))}`)}`;
      if (op === 'lin') {
        let c1, c2;
        do { c1 = r.pick([1, 2, 3, 4, -2, -3]); c2 = r.pick([1, 2, 3, 4, -1, -2, -3]); } while (c1 === 1 && c2 === 1);
        const lc = (p, q) => vecV(p * u[0] + q * v[0], p * u[1] + q * v[1]);
        const name = `${c1 === 1 ? '' : c1 === -1 ? MINUS : sgnNum(c1)}<b>u</b> ${c2 < 0 ? '−' : '+'} ${Math.abs(c2) === 1 ? '' : Math.abs(c2)}<b>v</b>`;
        return {
          topic: 'Vector operations', plain: true, prompt: r.pick([`Given ${uv}, find ${M(name)}.`, `Let ${uv}. Compute ${M(name)}.`, `If ${uv}, what is ${M(name)}?`]), expr: '',
          truth: [c1 * u[0] + c2 * v[0], c1 * u[1] + c2 * v[1]], ans: lc(c1, c2),
          wrongs: [lc(c1, -c2), lc(c2, c1), lc(-c1, c2), vecV(c1 * u[0] + c2 * v[0], c1 * u[1] - c2 * v[1]), vecV(c1 * u[0] + c2 * v[1], c1 * u[1] + c2 * v[0]), lc(c1, c2 + 1)].map(w => Ch(M(w.h), w.v)).concat([]),
          steps: [`Multiply, then add component by component.`, `${M(`${name} = ${vecH(`${sgnNum(c1 * u[0])} ${c2 * v[0] < 0 ? '−' : '+'} ${Math.abs(c2 * v[0])}`, `${sgnNum(c1 * u[1])} ${c2 * v[1] < 0 ? '−' : '+'} ${Math.abs(c2 * v[1])}`)} = ${vecH(sgnNum(c1 * u[0] + c2 * v[0]), sgnNum(c1 * u[1] + c2 * v[1]))}`)}`],
        };
      }
      if (op === 'dot') {
        const d = u[0] * v[0] + u[1] * v[1];
        return {
          topic: 'Dot product', plain: true, prompt: r.pick([`Given ${uv}, find ${M('<b>u</b> · <b>v</b>')}.`, `Find the dot product of ${uv}.`, `If ${uv}, what is ${M('<b>u</b> · <b>v</b>')}?`]), expr: '',
          truth: u[0] * v[0] + u[1] * v[1], ans: Ch(M(sgnNum(d)), d),
          wrongs: [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0], (u[0] + u[1]) * (v[0] + v[1]), u[0] * u[1] + v[0] * v[1], Math.abs(u[0] * v[0]) + Math.abs(u[1] * v[1]), -d].map(w => Ch(M(sgnNum(w)), w)),
          steps: [`${M('<b>u</b> · <b>v</b> = <i>u</i>₁<i>v</i>₁ + <i>u</i>₂<i>v</i>₂')}`, `${M(`= (${sgnNum(u[0])})(${sgnNum(v[0])}) + (${sgnNum(u[1])})(${sgnNum(v[1])}) = ${sgnNum(d)}`)}`],
        };
      }
      if (op === 'angle') {
        const d = u[0] * v[0] + u[1] * v[1], nu = Math.hypot(...u), nv = Math.hypot(...v);
        const th = Math.acos(d / (nu * nv)) / D2R;
        const truth = Math.abs(mod(Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]) + PI, TAU) - PI) / D2R;
        return {
          topic: 'Angle between vectors', plain: true, prompt: r.pick([`Given ${uv}, find the angle between ${M('<b>u</b>')} and ${M('<b>v</b>')} to the nearest tenth of a degree.`, `What angle do the vectors ${uv} make with each other? Round to the nearest tenth of a degree.`, `Use the dot product to find the angle between ${uv} (nearest tenth of a degree).`]), expr: '',
          truth, tol: 0.051, ans: Ch(M(numH(th, 1) + '°'), rnd(th, 1)),
          wrongs: [180 - th, 90 - th, th * D2R, Math.abs(d) / (nu * nv) <= 1 ? Math.acos(Math.abs(d) / (nu * nv)) / D2R : NaN, Math.acos(Math.max(-1, Math.min(1, d / (nu * nu + nv * nv)))) / D2R, th / 2].filter(w => Number.isFinite(w) && w > 0).map(w => Ch(M(numH(w, 1) + '°'), rnd(w, 1))),
          steps: [`${M(`cos θ = ${fracH('<b>u</b> · <b>v</b>', '|<b>u</b>| |<b>v</b>|')} = ${fracH(sgnNum(d), `${sqrtH(u[0] ** 2 + u[1] ** 2)} · ${sqrtH(v[0] ** 2 + v[1] ** 2)}`)} ≈ ${numH(d / (nu * nv), 4)}`)}`, `${M(`θ ≈ ${numH(th, 1)}°`)}`],
        };
      }
      const [a, b] = v, n2 = a * a + b * b, N = X(1, n2);
      const ux = xdiv(X(a), N), uy = xdiv(X(b), N);
      return {
        topic: 'Unit vectors', plain: true, prompt: r.pick([`Find the unit vector in the direction of ${M(`<b>v</b> = ${vecH(sgnNum(a), sgnNum(b))}`)}.`, `Find a vector of length 1 that points the same way as ${M(`<b>v</b> = ${vecH(sgnNum(a), sgnNum(b))}`)}.`, `Normalize ${M(`<b>v</b> = ${vecH(sgnNum(a), sgnNum(b))}`)} (make it a unit vector).`]), expr: '',
        truth: [a / Math.hypot(a, b), b / Math.hypot(a, b)], ans: Ch(M(vecH(xH(ux), xH(uy))), [xval(ux), xval(uy)]),
        wrongs: [[X(fr(a, Math.abs(a) + Math.abs(b))), X(fr(b, Math.abs(a) + Math.abs(b)))], [X(fr(a, n2)), X(fr(b, n2))], [uy, ux], [xneg(ux), xneg(uy)], [xneg(ux), uy], [ux, xneg(uy)]]
          .map(([p, q]) => Ch(M(vecH(xH(p), xH(q))), [xval(p), xval(q)])),
        steps: [`${M(`|<b>v</b>| = ${sqrtH(n2)}${xH(N) === sqrtH(n2) ? '' : ' = ' + xH(N)}`)}.`, `Divide each component by the magnitude: ${M(`${vecH(fracH(sgnNum(a), xH(N)), fracH(sgnNum(b), xH(N)))} = ${vecH(xH(ux), xH(uy))}`)}.`],
      };
    },

    function polarToRect(r) {
      const d = r.pick(r.f() < 0.85 ? NONAXIS_DEG : SPEC_DEG), rr = r.pick([1, 2, 3, 4, 5, 6, 8, 10, -2, -4]);
      const x = xscale(cosX(d), rr), y = xscale(sinX(d), rr), t = d * D2R;
      return {
        topic: 'Polar to rectangular', prompt: r.pick(['Convert the polar point to rectangular coordinates.', 'Find the (x, y) coordinates of this polar point.', 'A point has these polar coordinates. Where is it in the xy-plane?']), expr: ptH(sgnNum(rr), radH(d)),
        truth: [rr * Math.cos(t), rr * Math.sin(t)], ans: ptX(x, y),
        wrongs: [ptX(y, x), ptX(xabs(x), xabs(y)), ptX(xneg(x), y), ptX(x, xneg(y)), ptX(xneg(x), xneg(y)), ptX(xneg(y), xneg(x))],
        steps: [`${M(`${xI} = ${rI} cos θ = ${sgnNum(rr)} cos ${radH(d)} = ${xH(x)}`)}`, `${M(`${yI} = ${rI} sin θ = ${sgnNum(rr)} sin ${radH(d)} = ${xH(y)}`)}`],
      };
    },

    function rectToPolar(r) {
      const d = r.pick(NONAXIS_DEG), rr = r.pick([1, 2, 3, 4, 5, 6, 8, 10]);
      const x = xscale(cosX(d), rr), y = xscale(sinX(d), rr), xv = xval(x), yv = xval(y);
      const raw = Math.round(Math.atan(yv / xv) / D2R);
      return {
        topic: 'Rectangular to polar', prompt: r.pick(['Convert to polar coordinates with r > 0 and 0 ≤ θ < 2π.', 'Write this point in polar form (r, θ), with r > 0 and 0 ≤ θ < 2π.', 'Find polar coordinates for the point, using r > 0 and 0 ≤ θ < 2π.']), expr: ptH(xH(x), xH(y)),
        truth: [Math.hypot(xv, yv), mod(Math.atan2(yv, xv), TAU)], ans: polarPt(rr, fr(d, 180)),
        wrongs: [polarPt(rr, fr(raw, 180)), polarPt(rr, fr(mod(d + 180, 360), 180)), polarPt(rr * rr, fr(d, 180)), polarPt(rr, fr(360 - d, 180)), polarPt(rr, fr(mod(180 - d, 360), 180)), polarPt(rr, fr(refDeg(d), 180))],
        steps: [`${M(`${rI} = ${sqrtH(`${xI}${sup(2)} + ${yI}${sup(2)}`)} = ${rr}`)}.`,
          `${M(`tan θ = ${fracH(yI, xI)}`)}, reference angle ${M(radH(refDeg(d)))}; the point is in Quadrant ${ROMAN[quadOf(d)]}, so ${M(`θ = ${radH(d)}`)}.`],
      };
    },

    function polarEquations(r) {
      const a = r.pick([2, 3, 4, 5, 6, 8, -2, -4]);
      const curve = (rfn) => [0.3, 0.9, 1.4, 2.2, 2.8, 3.7, 4.4, 5.3].map(t => [rfn(t), t]).filter(([rr]) => Number.isFinite(rr) && Math.abs(rr) < 1e6).map(([rr, t]) => [rr * Math.cos(t), rr * Math.sin(t)]);
      const fam = (id, k) => {
        const ka = Math.abs(k), sk = k < 0 ? MINUS : '';
        switch (id) {
          case 'cx': return { id, polar: `${rI} = ${sgnNum(k)} cos ${thI}`, rect: `${xI}${sup(2)} + ${yI}${sup(2)} = ${sgnNum(k)}${xI}`, pts: () => curve(t => k * Math.cos(t)), res: (x, y) => x * x + y * y - k * x };
          case 'cy': return { id, polar: `${rI} = ${sgnNum(k)} sin ${thI}`, rect: `${xI}${sup(2)} + ${yI}${sup(2)} = ${sgnNum(k)}${yI}`, pts: () => curve(t => k * Math.sin(t)), res: (x, y) => x * x + y * y - k * y };
          case 'co': return { id, polar: `${rI} = ${ka}`, rect: `${xI}${sup(2)} + ${yI}${sup(2)} = ${ka * ka}`, pts: () => curve(() => ka), res: (x, y) => x * x + y * y - ka * ka };
          case 'lx': return { id, polar: `${rI} cos ${thI} = ${sgnNum(k)}`, rect: `${xI} = ${sgnNum(k)}`, pts: () => curve(t => k / Math.cos(t)), res: (x) => x - k };
          case 'ly': return { id, polar: `${rI} sin ${thI} = ${sgnNum(k)}`, rect: `${yI} = ${sgnNum(k)}`, pts: () => curve(t => k / Math.sin(t)), res: (x, y) => y - k };
          case 'sec': return { id, polar: `${rI} = ${sgnNum(k)} sec ${thI}`, rect: `${xI} = ${sgnNum(k)}`, pts: () => curve(t => k / Math.cos(t)), res: (x) => x - k };
          case 'csc': return { id, polar: `${rI} = ${sgnNum(k)} csc ${thI}`, rect: `${yI} = ${sgnNum(k)}`, pts: () => curve(t => k / Math.sin(t)), res: (x, y) => y - k };
          case 'ln': return { id, polar: `${rI} = ${fracH(ka, `cos ${thI} + sin ${thI}`)}`, rect: `${xI} + ${yI} = ${ka}`, pts: () => curve(t => ka / (Math.cos(t) + Math.sin(t))), res: (x, y) => x + y - ka };
          case 'sq': return { id, polar: `${rI}${sup(2)} = ${ka * ka}`, rect: `${xI}${sup(2)} + ${yI}${sup(2)} = ${ka * ka}`, pts: () => curve(() => ka), res: (x, y) => x * x + y * y - ka * ka };
          case 'yx': return { id, polar: `${rI} = ${sk}${ka} cos ${thI} ${k < 0 ? '+' : '−'} …`, rect: `${yI} = ${sgnNum(k)}${xI}`, pts: () => [], res: (x, y) => y - k * x };
          case 'x2': return { id, polar: `${rI} sin${sup(2)}${thI} = ${ka} cos ${thI}`, rect: `${yI}${sup(2)} = ${ka}${xI}`, pts: () => curve(t => ka * Math.cos(t) / Math.sin(t) ** 2), res: (x, y) => y * y - ka * x };
          case 'ay': return { id, polar: `${rI} = ${ka}`, rect: `${xI}${sup(2)} + ${yI}${sup(2)} = ${ka}`, pts: () => curve(() => Math.sqrt(ka)), res: (x, y) => x * x + y * y - ka };
        }
        throw new Error(id);
      };
      const near0 = (v, P) => Math.abs(v) < 1e-7 * (1 + Math.abs(a) ** 2 + P.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) / P.length);
      const truthId = r.pick(['cx', 'cy', 'co', 'lx', 'ly', 'sec', 'csc', 'ln', 'x2']);
      const T = fam(truthId, a);
      const p2r = truthId === 'sec' || truthId === 'csc' ? r.f() < 0.5 : r.f() < 0.6;
      const pool = {
        cx: [['cy', a], ['co', a], ['lx', a], ['cx', -a], ['ay', a], ['cy', -a]],
        cy: [['cx', a], ['co', a], ['ly', a], ['cy', -a], ['ay', a], ['cx', -a]],
        co: [['ay', a], ['cx', a], ['cy', a], ['lx', a], ['ly', a]],
        lx: [['ly', a], ['lx', -a], ['cx', a], ['csc', a], ['co', a]],
        ly: [['lx', a], ['ly', -a], ['cy', a], ['sec', a], ['co', a]],
        sec: [['csc', a], ['ly', a], ['cx', a], ['lx', -a], ['co', a]],
        csc: [['sec', a], ['lx', a], ['cy', a], ['ly', -a], ['co', a]],
        ln: [['co', a], ['lx', a], ['ly', a], ['cx', a], ['cy', a]],
        x2: [['cx', a], ['ly', a], ['lx', a], ['co', a], ['cy', a]],
      }[truthId].map(([id, k]) => fam(id, k));
      if (p2r) {
        const P = T.pts();
        const pred = F => P.every(([x, y]) => near0(F.res(x, y), P));
        return {
          topic: 'Polar & rectangular equations', prompt: r.pick(['Convert the polar equation to a rectangular equation.', 'Write this polar equation using x and y.', 'Which rectangular equation has the same graph?']), expr: T.polar,
          pred, ans: Ch(T.rect, T), wrongs: pool.map(F => Ch(F.rect, F)),
          steps: [`Use ${M(`${xI} = ${rI} cos θ, &nbsp;${yI} = ${rI} sin θ, &nbsp;${rI}${sup(2)} = ${xI}${sup(2)} + ${yI}${sup(2)}`)}.`,
            { cx: `Multiply both sides by ${rI}: ${M(`${rI}${sup(2)} = ${sgnNum(a)}${rI} cos θ`)}.`, cy: `Multiply both sides by ${rI}: ${M(`${rI}${sup(2)} = ${sgnNum(a)}${rI} sin θ`)}.`, co: `Square both sides: ${M(`${rI}${sup(2)} = ${a * a}`)}.`,
              lx: `${M(`${rI} cos θ`)} is ${xI}.`, ly: `${M(`${rI} sin θ`)} is ${yI}.`, sec: `${M('sec θ = 1/cos θ')}, so ${M(`${rI} cos θ = ${sgnNum(a)}`)}.`, csc: `${M('csc θ = 1/sin θ')}, so ${M(`${rI} sin θ = ${sgnNum(a)}`)}.`,
              ln: `Multiply out: ${M(`${rI} cos θ + ${rI} sin θ = ${Math.abs(a)}`)}.`, x2: `Multiply both sides by ${rI}: ${M(`${rI}${sup(2)}sin${sup(2)}θ = ${Math.abs(a)}${rI} cos θ`)}.` }[truthId],
            `${M(T.rect)}`],
        };
      }
      const pred = F => { const P = F.pts(); return P.length >= 3 && P.every(([x, y]) => near0(T.res(x, y), P)); };
      return {
        topic: 'Polar & rectangular equations', prompt: r.pick(['Convert the rectangular equation to a polar equation.', 'Write this equation in polar form.', 'Which polar equation has the same graph?']), expr: T.rect,
        pred, ans: Ch(T.polar, T), wrongs: pool.filter(F => F.id !== 'yx').map(F => Ch(F.polar, F)),
        steps: [`Replace ${M(xI)} with ${M(`${rI} cos θ`)} and ${M(yI)} with ${M(`${rI} sin θ`)} (and ${M(`${xI}${sup(2)} + ${yI}${sup(2)}`)} with ${M(`${rI}${sup(2)}`)}).`, `Simplify: ${M(T.polar)}.`],
      };
    },

    function polarGraphs(r) {
      const kind = r.pick(['rose', 'rose', 'lima', 'lima', 'other']);
      const LAB = { cardioid: 'Cardioid', inner: 'Limaçon with an inner loop', dimpled: 'Dimpled limaçon', convex: 'Convex limaçon', circle: 'Circle', lemniscate: 'Lemniscate' };
      const lab = k => Ch(k.startsWith('rose') ? `Rose with ${k.slice(4)} petals` : LAB[k], k);
      if (kind === 'rose') {
        const n = r.ri(2, 7), a = r.ri(2, 6), f = r.pick(['sin', 'cos']);
        const fn = t => a * TRIG[f](n * t);
        const petals = n % 2 ? n : 2 * n, truth = petalCount(fn);
        const expr = `${rI} = ${a} ${f}(${n}${thI})`;
        if (r.f() < 0.5) {
          return {
            topic: 'Polar graphs: roses', prompt: r.pick(['How many petals does the graph have?', 'How many petals (loops) does this rose curve have?', 'Count the petals of the rose.']), expr,
            truth, ans: cI(petals), wrongs: [n, 2 * n, n + 1, 4 * n, a, 2 * a, n % 2 ? n * 3 : n / 2].filter(v => v !== petals).map(cI),
            steps: [`For ${M(`${rI} = <i>a</i> ${f}(<i>n</i>${thI})`)}: ${M('<i>n</i>')} odd gives ${M('<i>n</i>')} petals, ${M('<i>n</i>')} even gives ${M('2<i>n</i>')} petals.`, `Here ${M(`<i>n</i> = ${n}`)}, so there are ${petals} petals.`],
          };
        }
        return {
          topic: 'Polar graphs: roses', plain: true, prompt: `What type of graph is ${M(expr)}?`, expr: '',
          truth: 'rose' + truth, ans: lab('rose' + petals),
          wrongs: [lab('rose' + (n % 2 ? 2 * n : n)), lab('rose' + a), lab('cardioid'), lab('inner'), lab('circle'), lab('lemniscate')],
          steps: [`${M(`${rI} = <i>a</i> ${f}(<i>n</i>${thI})`)} is a rose. ${M(`<i>n</i> = ${n}`)} is ${n % 2 ? 'odd' : 'even'}, so it has ${petals} petals.`],
        };
      }
      if (kind === 'lima') {
        const type = r.pick(['cardioid', 'inner', 'dimpled', 'convex']);
        let a, b;
        do {
          b = r.ri(1, 6);
          a = type === 'cardioid' ? b : type === 'inner' ? r.ri(1, b - 1) : type === 'dimpled' ? r.ri(b + 1, 2 * b - 1) : r.ri(2 * b, 2 * b + 4);
        } while (!a || (type === 'inner' && b < 2) || (type === 'dimpled' && b < 2));
        const f = r.pick(['sin', 'cos']), sg = r.pick([1, -1]);
        const fn = t => a + sg * b * TRIG[f](t);
        let lo = Infinity; for (let i = 0; i < 3600; i++) lo = Math.min(lo, fn(TAU * i / 3600));
        const truth = Math.abs(lo) < 1e-9 ? 'cardioid' : lo < 0 ? 'inner' : (a / b >= 2 ? 'convex' : 'dimpled');
        return {
          topic: 'Polar graphs: limaçons', plain: true, prompt: `What type of graph is ${M(`${rI} = ${a} ${sg > 0 ? '+' : '−'} ${b === 1 ? '' : b}${f} ${thI}`)}?`, expr: '',
          truth, ans: lab(type), wrongs: ['cardioid', 'inner', 'dimpled', 'convex', 'circle', 'rose2'].filter(k => k !== type).map(lab),
          steps: [`Compare ${M(`<i>a</i> = ${a}`)} and ${M(`<i>b</i> = ${b}`)} in ${M(`${rI} = <i>a</i> ± <i>b</i> ${f} ${thI}`)}.`,
            { cardioid: `${M('<i>a</i> = <i>b</i>')}: a cardioid (it touches the origin).`, inner: `${M('<i>a</i> &lt; <i>b</i>')}: a limaçon with an inner loop.`, dimpled: `${M('<i>b</i> &lt; <i>a</i> &lt; 2<i>b</i>')}: a dimpled limaçon.`, convex: `${M('<i>a</i> ≥ 2<i>b</i>')}: a convex limaçon.` }[type]],
        };
      }
      const which = r.pick(['cx', 'cy', 'co', 'lem']), a = r.ri(2, 8);
      const E = { cx: [`${rI} = ${a} cos ${thI}`, t => a * Math.cos(t)], cy: [`${rI} = ${a} sin ${thI}`, t => a * Math.sin(t)], co: [`${rI} = ${a}`, () => a], lem: [`${rI}${sup(2)} = ${a * a} cos(2${thI})`, null] }[which];
      let truth = 'lemniscate';
      if (E[1]) { // a circle if every point is the same distance from the center of the points
        const P = []; for (let i = 0; i < 360; i++) { const t = TAU * i / 360, rr = E[1](t); P.push([rr * Math.cos(t), rr * Math.sin(t)]); }
        const cx = (Math.min(...P.map(p => p[0])) + Math.max(...P.map(p => p[0]))) / 2, cy = (Math.min(...P.map(p => p[1])) + Math.max(...P.map(p => p[1]))) / 2;
        const ds = P.map(p => Math.hypot(p[0] - cx, p[1] - cy));
        truth = Math.max(...ds) - Math.min(...ds) < 1e-9 ? 'circle' : 'other';
      }
      const ans = which === 'lem' ? 'lemniscate' : 'circle';
      return {
        topic: 'Polar graphs', plain: true, prompt: `What type of graph is ${M(E[0])}?`, expr: '',
        truth, ans: lab(ans), wrongs: ['circle', 'lemniscate', 'cardioid', 'rose2', 'inner', 'rose4'].filter(k => k !== ans).map(lab),
        steps: [which === 'lem' ? `${M(`${rI}${sup(2)} = <i>a</i>${sup(2)} cos(2${thI})`)} is a lemniscate (a figure-eight shape).`
          : which === 'co' ? `${M(`${rI} = ${a}`)} is every point ${a} units from the origin: a circle.` : `${M(`${rI} = <i>a</i> ${which === 'cx' ? 'cos' : 'sin'} ${thI}`)} is a circle of diameter ${a} that passes through the origin.`],
      };
    },

    function complexPolar(r) {
      const d = r.pick(r.f() < 0.85 ? NONAXIS_DEG : SPEC_DEG.filter(x => x)), rr = r.pick([1, 2, 3, 4, 5, 6, 8]);
      const a = xscale(cosX(d), rr), b = xscale(sinX(d), rr), q = fr(d, 180);
      const zr = [xval(a), xval(b)];
      const P = (m, qq) => Ch(cisH(String(m), qq), polarV(m, qv(qq) * PI));
      if (r.f() < 0.6) {
        const raw = Math.round(Math.atan(zr[1] / zr[0]) / D2R);
        return {
          topic: 'Complex numbers in polar form', prompt: r.pick(['Write the complex number in polar form, with 0 ≤ θ < 2π.', 'Write z in trigonometric form (0 ≤ θ < 2π).', 'Find the modulus and argument of z, and write z in polar form (0 ≤ θ < 2π).']), expr: `<i>z</i> = ${complexH(a, b)}`,
          truth: cpolar(zr), ans: P(rr, q),
          wrongs: [Number.isFinite(raw) ? P(rr, fr(raw, 180)) : undefined, P(rr, fr(mod(d + 180, 360), 180)), P(rr * rr, q), P(rr, fr(360 - d, 180)), P(rr, fr(mod(180 - d, 360), 180)), P(rr, fr(refDeg(d), 180))].filter(Boolean),
          steps: [`${M(`${rI} = |<i>z</i>| = ${sqrtH(`<i>a</i>${sup(2)} + <i>b</i>${sup(2)}`)} = ${rr}`)}.`,
            `The point ${M(ptH(xH(a), xH(b)))} is ${quadOf(d) ? `in Quadrant ${ROMAN[quadOf(d)]}` : 'on an axis'}, so ${M(`θ = ${piH(q)}`)}.`, `${M(`<i>z</i> = ${cisH(String(rr), q)}`)}`],
        };
      }
      const C2 = (p, s) => Ch(complexH(p, s), [xval(p), xval(s)]);
      return {
        topic: 'Complex numbers in polar form', prompt: r.pick(['Write the complex number in rectangular form a + bi.', 'Convert z to the form a + bi.', 'Write z without trig functions, as a + bi.']), expr: `<i>z</i> = ${cisH(String(rr), q)}`,
        truth: crect(rr, qv(q) * PI), ans: C2(a, b),
        wrongs: [C2(b, a), C2(a, xneg(b)), C2(xneg(a), b), C2(xabs(a), xabs(b)), C2(xneg(a), xneg(b)), C2(xneg(b), xneg(a))],
        steps: [`${M(`<i>a</i> = ${rr} cos ${piH(q)} = ${xH(a)}`)}, &nbsp; ${M(`<i>b</i> = ${rr} sin ${piH(q)} = ${xH(b)}`)}.`, `${M(`<i>z</i> = ${complexH(a, b)}`)}`],
      };
    },

    function complexMulDiv(r) {
      const r1 = r.ri(1, 8), r2 = r.ri(1, 8), k1 = r.ri(1, 23), k2 = r.ri(1, 23), mult = r.f() < 0.5;
      const t1 = fr(k1, 12), t2 = fr(k2, 12);
      const z1 = crect(r1, qv(t1) * PI), z2 = crect(r2, qv(t2) * PI);
      const P = (m, qq) => Ch(cisH(qH(m), qmod(qq, 2)), polarV(qv(m), qv(qq) * PI));
      const sub = n => `<i>z</i><sub>${n}</sub>`;
      const expr = `${sub(1)} = ${cisH(String(r1), t1)}<br>${sub(2)} = ${cisH(String(r2), t2)}`;
      if (mult) {
        return {
          topic: 'Multiplying in polar form', prompt: `Find ${M(`${sub(1)}${sub(2)}`)} in polar form, with 0 ≤ θ < 2π.`, expr,
          truth: cpolar(cmul(z1, z2)), ans: P(fr(r1 * r2), qadd(t1, t2)),
          wrongs: [P(fr(r1 + r2), qadd(t1, t2)), P(fr(r1 * r2), qsub(t1, t2)), P(fr(r1 * r2), qmul(qadd(t1, t2), fr(1, 2))), P(fr(r1 + r2), qsub(t1, t2)), P(fr(r1 * r2), qadd(qadd(t1, t2), 1)), P(fr(r1 * r1), qadd(t1, t2))],
          steps: [`Multiply the moduli and add the angles.`, `${M(`${r1} · ${r2} = ${r1 * r2}`)}, &nbsp; ${M(`${piH(t1)} + ${piH(t2)} = ${piH(qadd(t1, t2))}`)}${qv(qadd(t1, t2)) >= 2 ? `, which is coterminal with ${M(piH(qmod(qadd(t1, t2), 2)))}` : ''}.`],
        };
      }
      return {
        topic: 'Dividing in polar form', prompt: `Find ${M(fracH(sub(1), sub(2)))} in polar form, with 0 ≤ θ < 2π.`, expr,
        truth: cpolar(cdiv(z1, z2)), ans: P(fr(r1, r2), qsub(t1, t2)),
        wrongs: [P(fr(r1, r2), qadd(t1, t2)), P(fr(r2, r1), qsub(t1, t2)), P(fr(r1, r2), qsub(t2, t1)), P(fr(r1 * r2), qsub(t1, t2)), P(fr(r1, r2), qadd(qsub(t1, t2), 1)), P(fr(r2, r1), qsub(t2, t1))],
        steps: [`Divide the moduli and subtract the angles.`, `${M(`${fracH(r1, r2)} = ${qH(fr(r1, r2))}`)}, &nbsp; ${M(`${piH(t1)} − ${piH(t2)} = ${piH(qsub(t1, t2))}`)}${qv(qsub(t1, t2)) < 0 ? `, which is coterminal with ${M(piH(qmod(qsub(t1, t2), 2)))}` : ''}.`],
      };
    },

    function deMoivre(r) {
      if (r.f() < 0.5) {
        const rr = r.pick([1, 2, 3, 2]), n = r.ri(2, rr === 3 ? 4 : 6), k = r.ri(1, 23), t = fr(k, 12);
        const P = (m, qq) => Ch(cisH(String(m), qmod(qq, 2)), polarV(m, qv(qq) * PI));
        let z = [1, 0]; const z0 = crect(rr, qv(t) * PI); for (let i = 0; i < n; i++) z = cmul(z, z0);
        return {
          topic: "De Moivre's theorem", prompt: r.pick(['Find the power in polar form, with 0 ≤ θ < 2π.', 'Use De Moivre’s theorem. Give the answer in polar form (0 ≤ θ < 2π).', 'Raise to the power and write in polar form, 0 ≤ θ < 2π.']), expr: `[${cisH(String(rr), t)}]${sup(n)}`,
          truth: cpolar(z), ans: P(rr ** n, qmul(t, n)),
          wrongs: [P(rr * n, qmul(t, n)), P(rr ** n, t), P(rr * n, t), P(rr ** n, qadd(qmul(t, n), 1)), P(rr ** n, qadd(t, fr(n, 12))), P(rr ** n, qmul(t, n + 1))],
          steps: [`De Moivre: ${M(`[${rI}(cos θ + ${iI} sin θ)]${sup('<i>n</i>')} = ${rI}${sup('<i>n</i>')}(cos <i>n</i>θ + ${iI} sin <i>n</i>θ)`)}.`,
            `${M(`${rr}${sup(n)} = ${rr ** n}`)}, &nbsp; ${M(`${n} · ${piH(t)} = ${piH(qmul(t, n))}`)}${qv(qmul(t, n)) >= 2 ? ` → ${M(piH(qmod(qmul(t, n), 2)))}` : ''}.`],
        };
      }
      const [p, s, deg, modX] = r.pick([[X(1), X(1), 45, X(1, 2)], [X(1), X(-1), 315, X(1, 2)], [X(-1), X(1), 135, X(1, 2)], [X(1), X(1, 3), 60, X(2)], [X(1, 3), X(1), 30, X(2)],
        [X(-1), X(1, 3), 120, X(2)], [X(1, 3), X(-1), 330, X(2)], [X(-1, 3), X(1), 150, X(2)], [X(-1), X(-1), 225, X(1, 2)]]);
      const n = r.ri(2, 6);
      const Rn = xpow(modX, n), re = xmul(Rn, cosX(n * deg)), im = xmul(Rn, sinX(n * deg));
      let z = [1, 0]; const z0 = [xval(p), xval(s)]; for (let i = 0; i < n; i++) z = cmul(z, z0);
      const C2 = (u, v) => Ch(complexH(u, v), [xval(u), xval(v)]);
      return {
        topic: "De Moivre's theorem", prompt: r.pick(['Use De Moivre’s theorem. Write the answer in the form a + bi.', 'Change to polar form, raise to the power, and write the result as a + bi.', 'Find the power. Give the answer in the form a + bi.']), expr: `(${complexH(p, s)})${sup(n)}`,
        truth: z, ans: C2(re, im),
        wrongs: [C2(im, re), C2(re, xneg(im)), C2(xneg(re), im), C2(xpow(p, n), xpow(s, n)), C2(xscale(p, n), xscale(s, n)), C2(xneg(re), xneg(im)), C2(xmul(Rn, cosX(deg)), xmul(Rn, sinX(deg)))],
        steps: [`Polar form: ${M(`${complexH(p, s)} = ${cisH(xH(modX).length > 30 ? `(${xH(modX)})` : xH(modX), fr(deg, 180))}`)}.`,
          `${M(`(${xH(modX)})${sup(n)} = ${xH(Rn)}`)}, and the angle becomes ${M(`${n} · ${radH(deg)} = ${radH(n * deg)}`)}.`,
          `${M(`${xH(Rn)}(cos ${radH(mod(n * deg, 360))} + ${iI} sin ${radH(mod(n * deg, 360))}) = ${complexH(re, im)}`)}`],
      };
    },

    function complexRoots(r) {
      const n = r.pick([2, 3, 4, 3]), rho = r.pick([1, 2, 3, 2]), R = rho ** n;
      const phi = r.pick([fr(0), fr(1, 2), fr(1), fr(3, 2), fr(1, 3), fr(2, 3), fr(1, 4), fr(3, 4), fr(4, 3), fr(5, 3), fr(1, 6), fr(5, 6)]);
      const k = r.ri(0, n - 1);
      const w = crect(R, qv(phi) * PI);
      const P = (m, qq) => { qq = qmod(qq, 2); return Ch(cisH(qH(m), qq), polarV(qv(m), qv(qq) * PI)); };
      const pred = v => { let z = [1, 0]; const z0 = crect(v[0], v[1]); for (let i = 0; i < n; i++) z = cmul(z, z0); return Math.hypot(z[0] - w[0], z[1] - w[1]) < 1e-7 * (1 + R); };
      const root = qdiv(qadd(phi, 2 * k), n);
      const name = { 2: 'square', 3: 'cube', 4: 'fourth' }[n];
      return {
        topic: 'Roots of complex numbers', prompt: r.pick([`Which of these is a ${name} root of ${M('<i>w</i>')}?`, `One of these numbers is a ${name} root of ${M('<i>w</i>')}. Which one?`, `Which number, raised to the power ${n}, gives ${M('<i>w</i>')}?`]), expr: `<i>w</i> = ${cisH(String(R), phi)}`,
        pred, ans: P(fr(rho), root),
        wrongs: [P(fr(R), qdiv(phi, n)), P(fr(rho), phi), P(fr(rho), qadd(root, fr(1, n))), P(fr(R, n), qdiv(phi, n)), P(fr(rho), qmul(phi, n)), P(fr(rho), qadd(root, fr(1, 2 * n))), P(fr(rho), qadd(root, 1)), P(fr(rho * n), root)],
        steps: [`The ${name} roots have modulus ${M(`${sqrtH(R).replace('√', n === 2 ? '√' : n === 3 ? '∛' : '∜')} = ${rho}`)}.`,
          `Their angles are ${M(`${fracH(`${piH(phi)} + 2${kI}π`, n)}`)} for ${M(`${kI} = 0, …, ${n - 1}`)}.`,
          `With ${M(`${kI} = ${k}`)}: ${M(cisH(String(rho), qmod(root, 2)))}.`],
      };
    },

    function sinesWords(r) {
      let al, be;
      do { al = r.ri(25, 80); be = r.ri(25, 80); } while (al + be > 150 || al === be);
      const d = r.pick([5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300]);
      const C = r.pick([
        { t: `Two ranger stations are ${d} km apart. A fire is spotted at an angle of ${al}° from the line between them at station A and ${be}° at station B.`, w: 'station A', u: ' km' },
        { t: `Two lighthouses, A and B, are ${d} mi apart along a straight coast. A ship is seen at an angle of ${al}° from the coastline at A and ${be}° at B.`, w: 'lighthouse A', u: ' mi' },
        { t: `Surveyors mark points A and B ${d} m apart on one bank of a river. A tree on the far bank makes angles of ${al}° at A and ${be}° at B with the line AB.`, w: 'point A', u: ' m' },
        { t: `Two friends stand ${d} m apart. Each sees the same kite: the angle between the line joining them and the line to the kite is ${al}° for the first friend (A) and ${be}° for the second (B). (All three are in one vertical plane, the kite between them.)`, w: 'friend A', u: ' m' },
        { t: `Two cell towers, A and B, are ${d} km apart. A phone signal reaches them from directions making angles of ${al}° at A and ${be}° at B with the line AB.`, w: 'tower A', u: ' km' },
      ]);
      const towardB = r.f() < 0.5, g = 180 - al - be, tri = triFromAngles(al, be);   // side opposite angle at B is AC
      const AC = tri.b * d, BC = tri.a * d, S = x => Math.sin(x * D2R);
      const truth = towardB ? BC : AC, opp = towardB ? al : be;
      const val = d * S(opp) / S(g);
      const who = towardB ? C.w.replace(/A$/, 'B') : C.w;
      return {
        topic: 'Law of Sines word problems', prompt: `${C.t} How far is the object from ${who}? Round to the nearest tenth.`.replace('the object', C.t.includes('fire') ? 'the fire' : C.t.includes('ship') ? 'the ship' : C.t.includes('tree') ? 'the tree' : C.t.includes('kite') ? 'the kite' : 'the phone'),
        expr: '', truth, tol: 0.051, ans: cNum(val, 1, C.u),
        wrongs: [d * S(towardB ? be : al) / S(g), d * S(opp), d * S(g) / S(opp), d * Math.sin(opp) / Math.sin(g), d * S(opp) / S(al + be + 10), d / S(g)].filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, C.u)),
        steps: [`The third angle is ${M(`180° − ${al}° − ${be}° = ${g}°`)}; it is opposite the ${d}${C.u} side.`,
          `The distance from ${who} is opposite the ${opp}° angle: ${M(`${fracH(`${d} sin ${opp}°`, `sin ${g}°`)} ≈ ${numH(val, 1)}`)}${C.u}.`],
      };
    },

    function bearings(r) {
      const a = r.ri(4, 60), b = r.ri(4, 60), t1 = 5 * r.ri(1, 71), t2 = 5 * r.ri(1, 71);
      if (Math.abs(mod(t2 - t1, 360) - 180) < 20 || mod(t2 - t1, 360) < 15 || mod(t1 - t2, 360) < 15) return null;
      const u = t => [Math.sin(t * D2R), Math.cos(t * D2R)];
      const P = [a * u(t1)[0] + b * u(t2)[0], a * u(t1)[1] + b * u(t2)[1]], truth = Math.hypot(...P);
      const turn = 180 - Math.abs(mod(t2 - t1 + 180, 360) - 180);   // angle at the turning point
      const val = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(turn * D2R));
      const bH = t => `${String(t).padStart(3, '0')}°`;
      const C = r.pick([
        { t: `A ship leaves port on a bearing of ${bH(t1)} and sails ${a} mi. It then turns to a bearing of ${bH(t2)} and sails ${b} mi. How far is it from port?`, u: ' mi' },
        { t: `A small plane flies ${a} km on a bearing of ${bH(t1)}, then ${b} km on a bearing of ${bH(t2)}. How far is it from where it started?`, u: ' km' },
        { t: `A hiker walks ${a} km on a bearing of ${bH(t1)}, then ${b} km on a bearing of ${bH(t2)}. How far is the hiker from the start?`, u: ' km' },
      ]);
      return {
        topic: 'Bearings & navigation', prompt: C.t + ' Round to the nearest tenth. (Bearings are measured clockwise from north.)', expr: '', truth, tol: 0.051, ans: cNum(val, 1, C.u),
        wrongs: [Math.sqrt(a * a + b * b), a + b, Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(turn * D2R)), Math.abs(a - b), Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(Math.abs(t2 - t1) * D2R / 2)), Math.sqrt(Math.abs(a * a + b * b - 2 * a * b * Math.cos(turn)))].filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, C.u)),
        steps: [`The angle at the turn, between the two legs, is ${M(`${numH(turn, 0)}°`)}.`,
          `Law of Cosines: ${M(`<i>d</i>${sup(2)} = ${a}${sup(2)} + ${b}${sup(2)} − 2(${a})(${b}) cos ${numH(turn, 0)}°`)}, so ${M(`<i>d</i> ≈ ${numH(val, 1)}`)}${C.u}.`],
      };
    },

    function vectorWords(r) {
      const form = r.pick(['forces', 'forces', 'river', 'wind', 'pull']);
      if (form === 'forces') {
        const F1 = r.ri(5, 120), F2 = r.ri(5, 120), th = r.ri(15, 150), c = Math.cos(th * D2R);
        const R = Math.hypot(F1 + F2 * c, F2 * Math.sin(th * D2R)), val = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * c);
        const t = r.pick([`Two forces of ${F1} N and ${F2} N act on an object. The angle between them is ${th}°. Find the size of the resultant force, to the nearest tenth.`,
          `Two tugboats pull a barge with forces of ${F1} kN and ${F2} kN. The angle between the ropes is ${th}°. How strong is the combined pull, to the nearest tenth?`,
          `Two people pull a box with ropes, with forces of ${F1} lb and ${F2} lb, and ${th}° between the ropes. What is the magnitude of the resultant, to the nearest tenth?`]);
        const u = t.includes(' kN') ? ' kN' : t.includes(' lb') ? ' lb' : ' N';
        return {
          topic: 'Vector word problems', prompt: t, expr: '', truth: R, tol: 0.051, ans: cNum(val, 1, u),
          wrongs: [Math.sqrt(F1 * F1 + F2 * F2 - 2 * F1 * F2 * c), F1 + F2, Math.sqrt(F1 * F1 + F2 * F2), Math.abs(F1 - F2) + 0.5, Math.sqrt(F1 * F1 + F2 * F2 + F1 * F2 * c), (F1 + F2) * c].filter(v => Number.isFinite(v) && v > 0).map(v => cNum(v, 1, u)),
          steps: [`Put the first force along the ${xI}-axis: ${M(`⟨${F1}, 0⟩ + ⟨${F2} cos ${th}°, ${F2} sin ${th}°⟩`)}.`, `${M(`|<b>R</b>| = ${sqrtH(`${F1}${sup(2)} + ${F2}${sup(2)} + 2(${F1})(${F2}) cos ${th}°`)} ≈ ${numH(val, 1)}`)}${u}.`],
        };
      }
      if (form === 'river' || form === 'wind') {
        const v = form === 'river' ? r.ri(3, 15) : 10 * r.ri(12, 50), w = form === 'river' ? r.ri(1, 9) : r.ri(10, 60), askAng = r.f() < 0.5;
        const t = form === 'river' ? `A boat heads straight across a river at ${v} mph while the current flows downstream at ${w} mph.`
          : `A plane heads due north at ${v} mph. A wind blows due east at ${w} mph.`;
        const sp = Math.hypot(v, w), ang = Math.atan2(w, v) / D2R;
        return askAng ? {
          topic: 'Vector word problems', prompt: `${t} By what angle is it pushed off its heading? Round to the nearest tenth of a degree.`, expr: '', truth: Math.acos(v / sp) / D2R, tol: 0.051, ans: cNum(ang, 1, '°'),
          wrongs: [90 - ang, Math.atan2(v, w) / D2R + 1, Math.asin(Math.min(1, w / (v + w))) / D2R, w / v * 100 / 2, ang * 2].filter(x => Number.isFinite(x) && x > 0 && x < 90).map(x => cNum(x, 1, '°')),
          steps: [`The two velocities are at right angles.`, `${M(`tan${sup('−1')}(${fracH(w, v)}) ≈ ${numH(ang, 1)}°`)}`],
        } : {
          topic: 'Vector word problems', prompt: `${t} What is its actual speed? Round to the nearest tenth.`, expr: '', truth: sp, tol: 0.051, ans: cNum(sp, 1, ' mph'),
          wrongs: [v + w, v - w, Math.sqrt(Math.abs(v * v - w * w)), (v + w) / 2, v * w / 10].filter(x => x > 0).map(x => cNum(x, 1, ' mph')),
          steps: [`The two velocities are at right angles, so add them like the legs of a right triangle.`, `${M(`${sqrtH(`${v}${sup(2)} + ${w}${sup(2)}`)} ≈ ${numH(sp, 1)}`)} mph.`],
        };
      }
      const F = r.ri(10, 80), th = r.ri(10, 70), dd = r.ri(5, 200);
      const W = F * dd * Math.cos(th * D2R);
      const t = r.pick([`A child pulls a wagon with a force of ${F} lb along a handle at ${th}° above the ground and moves it ${dd} ft. How much work is done?`,
        `A person drags a suitcase ${dd} ft, pulling the strap with ${F} lb of force at ${th}° above horizontal. How much work is done?`,
        `A sled is pulled ${dd} ft across flat snow by a rope at ${th}° to the ground with a force of ${F} lb. Find the work done.`]);
      return {
        topic: 'Work', prompt: t + ' Round to the nearest foot-pound.', expr: '', truth: Math.hypot(F * Math.cos(th * D2R), 0) * dd, tol: 0.5, ans: cNum(W, 0, ' ft·lb'),
        wrongs: [F * dd, F * dd * Math.sin(th * D2R), F * dd * Math.cos(th), F * Math.cos(th * D2R), dd * Math.cos(th * D2R) + F].filter(x => x > 0).map(x => cNum(x, 0, ' ft·lb')),
        steps: [`Only the part of the force along the motion does work: ${M(`<i>W</i> = <i>F d</i> cos θ`)}.`, `${M(`${F} · ${dd} · cos ${th}° ≈ ${numH(W, 0)}`)} ft·lb.`],
      };
    },

    function dotUses(r) {
      const form = r.pick(['orth', 'orth', 'work', 'proj', 'check']);
      if (form === 'orth') {
        const a = r.pick([1, 2, 3, 4, 5, -2, -3, 6]), c = r.pick([1, 2, 3, 4, -1, -2, 6, -4]), dd = r.pick([1, 2, 3, -2, 4, -3, 5]);
        // ⟨a, k⟩ · ⟨c, dd⟩ = 0  →  k = −ac/dd
        const k = fr(-a * c, dd);
        return {
          topic: 'Orthogonal vectors', plain: true, prompt: r.pick([`Find ${kI} so that ${M(`⟨${sgnNum(a)}, ${kI}⟩`)} and ${M(`⟨${sgnNum(c)}, ${sgnNum(dd)}⟩`)} are orthogonal.`,
            `For what value of ${kI} is ${M(`⟨${sgnNum(a)}, ${kI}⟩`)} perpendicular to ${M(`⟨${sgnNum(c)}, ${sgnNum(dd)}⟩`)}?`]), expr: '',
          truth: -a * c / dd, ans: wrapM(cQ(k)), wrongs: [qneg(k), fr(a * c, dd), fr(-dd, a * c), fr(-a * dd, c), fr(c * dd, a)].map(cQ).map(wrapM),
          steps: [`Orthogonal means the dot product is 0: ${M(`(${sgnNum(a)})(${sgnNum(c)}) + ${kI}(${sgnNum(dd)}) = 0`)}.`, `${M(`${kI} = ${qH(k)}`)}`],
        };
      }
      const rv = () => { let p; do { p = [r.ri(-8, 8), r.ri(-8, 8)]; } while (!p[0] && !p[1]); return p; };
      const u = rv(), v = rv(), dot = u[0] * v[0] + u[1] * v[1];
      if (form === 'check') {
        const kind = dot === 0 ? 'orth' : (u[0] * v[1] - u[1] * v[0] === 0 ? 'par' : 'neither');
        const L = { orth: 'Orthogonal', par: 'Parallel', neither: 'Neither' };
        return {
          topic: 'Orthogonal vectors', plain: true, prompt: `Are ${M(`<b>u</b> = ${vecH(sgnNum(u[0]), sgnNum(u[1]))}`)} and ${M(`<b>v</b> = ${vecH(sgnNum(v[0]), sgnNum(v[1]))}`)} orthogonal, parallel or neither?`, expr: '',
          truth: kind, ans: Ch(L[kind], kind), wrongs: Object.keys(L).filter(x => x !== kind).map(x => Ch(L[x], x)).concat([Ch('Both', 'both')]),
          steps: [`${M(`<b>u</b> · <b>v</b> = ${sgnNum(dot)}`)}${dot === 0 ? ', so they are orthogonal.' : ', so they are not orthogonal.'}`, kind === 'par' ? 'One is a multiple of the other, so they are parallel.' : kind === 'neither' ? 'Neither is a multiple of the other, so they are not parallel.' : ''].filter(Boolean),
        };
      }
      if (form === 'work') {
        const W = dot;
        return {
          topic: 'Work', plain: true, prompt: r.pick([`A constant force ${M(`<b>F</b> = ${vecH(sgnNum(u[0]), sgnNum(u[1]))}`)} (in newtons) moves an object along ${M(`<b>d</b> = ${vecH(sgnNum(v[0]), sgnNum(v[1]))}`)} (in meters). How much work is done, in joules?`,
            `Find the work done by the force ${M(`<b>F</b> = ${vecH(sgnNum(u[0]), sgnNum(u[1]))}`)} N in moving an object along the displacement ${M(`<b>d</b> = ${vecH(sgnNum(v[0]), sgnNum(v[1]))}`)} m.`]), expr: '',
          truth: u[0] * v[0] + u[1] * v[1], ans: Ch(M(sgnNum(W) + ' J'), W),
          wrongs: [u[0] * v[1] + u[1] * v[0], Math.hypot(...u) * Math.hypot(...v), -W, u[0] * v[0] - u[1] * v[1], Math.abs(u[0] * v[0]) + Math.abs(u[1] * v[1])].map(x => Ch(M(numH(x, Number.isInteger(x) ? 0 : 1) + ' J'), Number.isInteger(x) ? x : rnd(x, 1))),
          steps: [`${M('<i>W</i> = <b>F</b> · <b>d</b>')}`, `${M(`= (${sgnNum(u[0])})(${sgnNum(v[0])}) + (${sgnNum(u[1])})(${sgnNum(v[1])}) = ${sgnNum(W)}`)} J`],
        };
      }
      const n2 = v[0] * v[0] + v[1] * v[1], c = fr(dot, n2);
      if (!dot) return null;
      const pv = (q, a, b) => Ch(M(vecH(qH(qmul(q, a)), qH(qmul(q, b)))), [qv(q) * a, qv(q) * b]);
      return {
        topic: 'Vector projections', plain: true, prompt: r.pick([`Find the projection of ${M('<b>u</b>')} onto ${M('<b>v</b>')}.`, `Find ${M('proj<sub><b>v</b></sub> <b>u</b>')}.`, `What is the vector projection of ${M('<b>u</b>')} onto ${M('<b>v</b>')}?`]) + ` ${M(`<b>u</b> = ${vecH(sgnNum(u[0]), sgnNum(u[1]))}, &nbsp;<b>v</b> = ${vecH(sgnNum(v[0]), sgnNum(v[1]))}`)}`, expr: '',
        truth: [dot / n2 * v[0], dot / n2 * v[1]], ans: pv(c, v[0], v[1]),
        wrongs: [pv(fr(dot, u[0] * u[0] + u[1] * u[1]), u[0], u[1]), pv(c, u[0], u[1]), pv(fr(dot), v[0], v[1]), pv(qneg(c), v[0], v[1]), pv(fr(dot, n2 * n2), v[0], v[1])],
        steps: [`${M(`proj<sub><b>v</b></sub> <b>u</b> = ${fracH('<b>u</b> · <b>v</b>', '|<b>v</b>|²')} <b>v</b>`)}`, `${M(`= ${fracH(sgnNum(dot), n2)} ${vecH(sgnNum(v[0]), sgnNum(v[1]))} = ${vecH(qH(qmul(c, v[0])), qH(qmul(c, v[1])))}`)}`],
      };
    },

    function polarSame(r) {
      const rr = r.pick([1, 2, 3, 4, 5, 6, -2, -3]), q = r.pick([fr(1, 6), fr(1, 4), fr(1, 3), fr(1, 2), fr(2, 3), fr(3, 4), fr(5, 6), fr(7, 6), fr(5, 4), fr(4, 3), fr(3, 2), fr(5, 3), fr(7, 4), fr(11, 6)]);
      const rect = (m, a) => [m * Math.cos(qv(a) * PI), m * Math.sin(qv(a) * PI)];
      const P = (m, a) => Ch(ptH(sgnNum(m), piH(a)), rect(m, a).map(v => rnd(v, 9)));
      const right = r.pick([[-rr, qadd(q, 1)], [-rr, qsub(q, 1)], [rr, qadd(q, 2)], [rr, qsub(q, 2)]]);
      return {
        topic: 'Equivalent polar coordinates', prompt: r.pick(['Which polar coordinates name the same point?', 'Which of these is another name for the same point?', 'Which point is the same as this one?']), expr: ptH(sgnNum(rr), piH(q)),
        truth: rect(rr, q).map(v => rnd(v, 9)), tol: 1e-6, ans: P(...right),
        wrongs: [P(-rr, q), P(rr, qadd(q, 1)), P(-rr, qadd(q, 2)), P(rr, qneg(q)), P(-rr, qneg(q)), P(rr, qsub(1, q)), P(-rr, qadd(q, fr(1, 2)))],
        steps: [`Adding ${M('2π')} to the angle gives the same point; so does changing the sign of ${rI} and adding or subtracting ${M('π')}.`,
          `${M(`${ptH(sgnNum(rr), piH(q))} = ${ptH(sgnNum(right[0]), piH(right[1]))}`)}`],
      };
    },
  ];

  function petalCount(fn) {
    const N = 7200, rs = [];
    for (let i = 0; i < N; i++) rs.push(fn(TAU * i / N));
    const mx = Math.max(...rs.map(Math.abs)), tips = [];
    for (let i = 0; i < N; i++) {
      const a = Math.abs(rs[i]), p = Math.abs(rs[(i + N - 1) % N]), n = Math.abs(rs[(i + 1) % N]);
      if (a > p && a >= n && a > 0.5 * mx) {
        const t = TAU * i / N, pt = [rs[i] * Math.cos(t), rs[i] * Math.sin(t)];
        if (!tips.some(q => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < 0.05 * mx)) tips.push(pt);
      }
    }
    return tips.length;
  }

  /* ================= Assembly ================= */
  function finalize(spec, r, where) {
    const tol = spec.tol;
    const wrap = spec.plain ? (h => h) : M;
    const bad = msg => new Error(`${where} (${spec.topic}): ${msg} — ${spec.prompt} ${spec.expr}`);
    if (spec.pred) { if (!spec.pred(spec.ans.v)) throw bad('the answer fails the check'); }
    else if (!same(spec.ans.v, spec.truth, tol)) throw bad(`answer ${JSON.stringify(spec.ans.v)} vs numeric ${JSON.stringify(spec.truth)}`);
    const seen = new Set([spec.ans.h]), vals = [spec.ans.v], ok = [];
    for (const w of spec.wrongs) {
      if (!w || w.v === undefined || w.h.includes('NaN') || (typeof w.v === 'number' && !Number.isFinite(w.v))) continue;
      if (Array.isArray(w.v) && w.v.some(x => !Number.isFinite(x))) continue;
      if (seen.has(w.h)) continue;
      if (spec.pred ? spec.pred(w.v) : same(w.v, spec.truth, tol)) continue;
      if (!spec.pred && vals.some(v => same(v, w.v))) continue;
      seen.add(w.h); vals.push(w.v); ok.push(w);
    }
    if (ok.length < 4) return null;
    const chosen = ok.length > 4 ? ok.slice(0, 2).concat(r.sample(ok.slice(2, 7), 2)) : ok;
    return {
      topic: spec.topic, prompt: spec.prompt, expr: spec.expr,
      answer: wrap(spec.ans.h), wrongs: chosen.map(w => wrap(w.h)),
      steps: spec.steps.concat([`<b>Answer:</b> ${wrap(spec.ans.h)}`]),
      check: { truth: spec.truth, tol, pred: spec.pred, ans: spec.ans.v, wrongs: chosen.map(w => w.v) },
    };
  }

  /* ---- Look-alike rules ----
   * The "skeleton" of a question is its text with every number hidden, so
   * "Find sin 30°" and "Find sin 45°" share one skeleton. Inside a level:
   *   - at most SKELETON_CAP questions may share a skeleton,
   *   - two questions with the same skeleton never share an answer,
   *   - two questions on the same topic never use the same numbers with the
   *     same trig functions (just reworded),
   *   - no topic takes more than TOPIC_CAP questions.
   */
  const plainText = h => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
  const skeleton = p => p.topic + '|' + plainText(p.prompt + ' ' + p.expr).replace(/\d+(\.\d+)?/g, '#').replace(/[−-]?[#π√°/]*#[#π√°/]*/g, '#');
  const fingerprint = p => { const n = plainText(p.prompt + ' ' + p.expr).replace(/(sin|cos|tan)−1/g, 'arc$1').match(/\d+(\.\d+)?|(?:arc)?(?:sin|cos|tan|csc|sec|cot)|[<>]/g); return n && n.some(t => /[1-9]/.test(t)) ? p.topic + '|' + n.sort().join(',') : null; };
  const SKELETON_CAP = 2, TOPIC_CAP = Math.ceil(PER_LEVEL * 0.08);

  function buildLevel(level, templates, seed) {
    const r = makeRng(seed), out = [], keys = new Set(), dead = new Set();
    const looks = new Map(), lookAnswers = new Set(), prints = new Set(), perTopic = new Map(), uids = new Set();
    let i = 0;
    while (out.length < PER_LEVEL) {
      if (dead.size === templates.length) throw new Error(`Ran out of unique questions for level ${level} (${out.length})`);
      const ti = i++ % templates.length;
      if (dead.has(ti)) continue;
      let ok = false;
      for (let t = 0; t < 80 && !ok; t++) {
        const spec = templates[ti](r);
        if (!spec || (perTopic.get(spec.topic) || 0) >= TOPIC_CAP || (spec.uid && uids.has(spec.uid))) continue;
        const p = finalize(spec, r, `L${level} ${templates[ti].name}`);
        if (!p) continue;
        const key = p.prompt + '|' + p.expr, sk = skeleton(p), ak = sk + '=' + plainText(p.answer), fp = fingerprint(p);
        if (keys.has(key) || (looks.get(sk) || 0) >= SKELETON_CAP || lookAnswers.has(ak) || (fp && prints.has(fp))) continue;
        keys.add(key); looks.set(sk, (looks.get(sk) || 0) + 1); lookAnswers.add(ak); if (fp) prints.add(fp);
        perTopic.set(p.topic, (perTopic.get(p.topic) || 0) + 1); if (spec.uid) uids.add(spec.uid);
        out.push(p); ok = true;
      }
      if (!ok) dead.add(ti);
    }
    return out.map((p, j) => Object.assign({ id: `T${level}-${String(j + 1).padStart(3, '0')}`, mode: 'trig', level }, p));
  }

  function makeRng(seed) {
    let s = seed >>> 0;
    const f = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ri = (a, b) => a + Math.floor(f() * (b - a + 1));
    return {
      f, ri,
      pick: arr => arr[Math.floor(f() * arr.length)],
      sample: (arr, k) => {
        const c = arr.slice();
        for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); const t = c[i]; c[i] = c[j]; c[j] = t; }
        return c.slice(0, k);
      },
    };
  }

  const LEVELS = {
    trig: [
      { level: 1, name: 'Trig Basics', topics: 'Angles, radians, right triangles, the unit circle' },
      { level: 2, name: 'Graphs & Inverses', topics: 'Sine & cosine graphs, other graphs, inverse trig' },
      { level: 3, name: 'Identities & Equations', topics: 'Sum, double & half angles, product-to-sum, equations' },
      { level: 4, name: 'Applications', topics: 'Laws of Sines & Cosines, vectors, polar, complex numbers' },
    ],
  };

  const problems = { trig: {} };
  [L1, L2, L3, L4].forEach((tpls, li) => { problems.trig[li + 1] = buildLevel(li + 1, tpls, 31337 + (li + 1) * 7919); });

  const BANK = { problems, LEVELS, PER_LEVEL, _api: { same, skeleton, fingerprint, plainText, SKELETON_CAP, TOPIC_CAP } };
  if (typeof module !== 'undefined' && module.exports) module.exports = BANK;
  else root.TrigBank = BANK;
})(typeof window !== 'undefined' ? window : this);
