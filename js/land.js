// The shape of the land: hills, river, lake, beach, paths, and the colours that melt into each other.
// Everything is drawn by code. The worlds that stand on it are in worlds.js.

export const DISTRICTS = {
  towers:     { x: 0,   z: 0,   r: 27, top: 50, name: 'The Two Lights',       view: { az: .16, pol: 1.2,  d: 142, y: 17 } },
  station:    { x: 65,  z: -8,  r: 21, top: 20, name: 'Grand Departures',      view: { az: .12, pol: 1.1,  d: 98,  y: 4 } },
  university: { x: -45, z: -50, r: 21, top: 36, name: 'Scholar’s Rest',      view: { az: .1,  pol: 1.2,  d: 96,  y: 12 } },
  harbour:    { x: -17, z: 76,  r: 15, top: 14, name: 'Babel Quay', view: { az: .32, pol: 1.08, d: 84,  y: 3 } },
  velvet:     { x: -55, z: 34,  r: 19, top: 22, name: 'The Velvet Mile',     view: { az: .5,  pol: 1.14, d: 92,  y: 5 } },
  chocolate:  { x: -72, z: -9,  r: 15, top: 12, name: 'Bittersweet',    view: { az: -.35, pol: 1.08, d: 70, y: 3 } },
  park:       { x: 47,  z: 43,  r: 25, top: 24, name: 'The Rio Estate',        view: { az: .3,  pol: 1.12, d: 98,  y: 6 } },
  gardens:    { x: 40,  z: -56, r: 20, top: 18, name: 'Evergreen',       view: { az: .2,  pol: 1.1,  d: 90,  y: 5 } },
};

/* ---------- small helpers ---------- */
let sd = 7;
export const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
export const rr = (a, b) => a + rnd() * (b - a);
export const pick = a => a[Math.floor(rnd() * a.length)];
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hs(i, j), hs(i + 1, j), u), lerp(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
export const noise = (x, y) => vn(x, y) * .58 + vn(x * 2.1 + 7, y * 2.1 + 3) * .28 + vn(x * 4.3 + 1, y * 4.3 + 9) * .14;

/* ---------- the shape ---------- */
export const SPAN = 260;            // the painted textures cover this many units
export const coast = a => 98 + 5 * Math.sin(a * 2 + .6) + 4 * Math.sin(a * 3 + 2) + 2.4 * Math.sin(a * 5 + 1) + 1.1 * Math.sin(a * 11);
export const riverX = z => 9 * Math.sin(z / 23) * sm(12, 40, Math.abs(z));
export const riverW = z => z < -62 ? 0 : 3 + 3.6 * sm(64, 100, z);
export const PEAK = { x: -4, z: -80 };
export const RAIL = 41, RING = 30;
// how far a point is from the water of the river and the lake (negative = in the water)
export const wetDist = (x, z) => Math.min(z < -61 ? Math.hypot(x - riverX(-62), z + 62) - 3 : Math.abs(x - riverX(z)) - riverW(z), (Math.hypot(x / 8.4, (z - 1) / 15) - 1) * 8.4);
export const inland = (x, z) => coast(Math.atan2(z, x)) - Math.hypot(x, z);

/* the paths: a loop that visits every world, a promenade round the lake, short ways between them */
const smooth = (pts, closed) => { const o = [], n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 10; k++) { const t = k / 10, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } if (!closed) o.push(pts[n - 1]); return o; };
const circle = (f, n) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = f(a); return [Math.cos(a) * r, Math.sin(a) * r]; });
// where a path crosses the river it goes straight over the bridge; and near the pagoda and the windmill the coast path makes a small curve round them
const straight = (p, bz, hw) => { const rx = riverX(bz); return p.map(([x, z]) => Math.sign(z) === Math.sign(bz) ? [x, lerp(z, bz, 1 - sm(hw, hw + 5, Math.abs(x - rx)))] : [x, z]); };
const aside = a => [[-.829, .16, 4.4], [1.991, .1, 4.4], [2.6, .13, 3.6]].reduce((s, [b, w, k]) => s + k * (1 - sm(w * .35, w, Math.abs(a - b))), 0);
export const PATHS = [
  { w: 3, closed: 1, p: straight(straight(circle(() => RING, 90), 28.6, 6), -28.7, 6) },
  { w: 3.5, closed: 1, p: smooth([[51, 6], [48, 18], [34, 24], [27, 38], [28, 55], [19, 61.5], [11, 62.6], [4, 62.6], [-3, 62.6], [-14, 61.8], [-28, 57.5], [-35.5, 49.5], [-34.5, 39], [-38, 28.5], [-47, 19], [-55, 9], [-56, -4], [-54, -21], [-37, -29], [-24, -42], [-14.5, -49.4], [-7.5, -49.8], [-1, -49.8], [9, -48.6], [21, -44.5], [38, -35], [52, -24], [53, -8]], 1) },
  { w: 2.3, closed: 1, p: straight(circle(a => coast(Math.abs(a) > Math.PI ? a - TAU : a) - 8 + aside(a > Math.PI ? a - TAU : a), 160), 87.6, 8.4) },
  ...[[[30, 2], [40, 5], [51, 6]], [[18, 24], [23, 31], [27, 38]], [[-29, -8], [-42, -8], [-56, -4]], [[-21, -21], [-30, -25], [-37, -29]], [[21, -21], [30, -27], [38, -35]], [[-20, 22], [-28, 31], [-34.5, 39]], [[-37, -29], [-40, -34], [-41, -38]], [[53, -8], [66, 4], [80, 4], [91, 2]], [[-14, 61.8], [-14.5, 74], [-15, 88]], [[28, 55], [38, 51], [52, 42], [64, 42], [77, 45]], [[-56, -4], [-66, -5], [-72, -9]], [[38, -35], [40, -44], [40, -50]], [[-35.5, 49.5], [-42, 47], [-50, 45]]].map(p => ({ w: 2.3, p: smooth(p) })),
];
const PP = PATHS.flatMap(l => { const o = []; const n = l.p.length; for (let i = 0; i < n - (l.closed ? 0 : 1); i++) { const a = l.p[i], b = l.p[(i + 1) % n], k = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.3)); for (let j = 0; j < k; j++) o.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); } return o; });
// distance to the nearest path, kept in a small grid because it is asked for very often
const GN = 210, GS = 240 / (GN - 1), grid = new Float32Array(GN * GN).fill(30);
for (const [x, z] of PP) { const i0 = Math.round((x + 120) / GS), j0 = Math.round((z + 120) / GS); for (let j = Math.max(0, j0 - 9); j <= Math.min(GN - 1, j0 + 9); j++) for (let i = Math.max(0, i0 - 9); i <= Math.min(GN - 1, i0 + 9); i++) { const d = Math.hypot(i * GS - 120 - x, j * GS - 120 - z), k = j * GN + i; if (d < grid[k]) grid[k] = d; } }
export const pathDist = (x, z) => { const u = clamp((x + 120) / GS, 0, GN - 1.01), v = clamp((z + 120) / GS, 0, GN - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * GN + i; return lerp(lerp(grid[k], grid[k + 1], f), lerp(grid[k + GN], grid[k + GN + 1], f), g); };

/* named hills: [x, z, flat top radius, foot radius, height] */
const HILLS = [[-45, -51, 11.5, 21.5, 7], [-72, 43, 4, 12, 5.5], [76, 30, 3, 11, 2.6], [82, -24, 3, 14, 4.2], [14, -70, 2, 13, 4], [-24, -74, 2, 13, 5]];
const FLAT = [[0, 0, 24], [58, -4, 13], [-17, 76, 14], [-52, 32, 15], [-72, -9, 13], [47, 42, 21], [40, -56, 17]];
export function height(x, z) {
  const d = inland(x, z), pd = pathDist(x, z); let h = lerp(-3.4, .5, sm(-5, 4, d));
  if (d > 2) {
    let f = 1 - sm(1.6, 6, pd); const r = Math.hypot(x, z); f = Math.max(f, 1 - sm(2.2, 7, Math.abs(r - RAIL)));
    for (const q of FLAT) f = Math.max(f, 1 - sm(q[2], q[2] + 8, Math.hypot(x - q[0], z - q[1])));
    h += (5.2 * sm(.38, .85, noise(x * .045 + 3, z * .045 + 8)) + .5 * noise(x * .2, z * .2)) * (1 - f) * sm(5, 17, d);
    for (const q of HILLS) { const e = Math.hypot(x - q[0], z - q[1]) + 2 * (noise(x * .12, z * .12) - .5); if (e < q[3]) h += q[4] * (1 - sm(q[2], q[3], e)) * (q[0] === -45 ? 1 : .35 + .65 * sm(1.5, 6, pd)); }
    const pk = Math.hypot((x - PEAK.x) * .82, z - PEAK.z); if (pk < 17) h += (19 * Math.pow(1 - pk / 17, 1.35) + 4 * (noise(x * .3, z * .3) - .5) * (1 - pk / 17)) * sm(3, 9, d);
  }
  const w = wetDist(x, z); if (w < 5 && d > -3) h = Math.min(h, lerp(-2.6, Math.max(h, .5), sm(-1.8, 2.4, w)));
  return h;
}

/* ---------- the worlds as colours ---------- */
/* [x, z, radius, ground colour, kind of plants] — each one fades into its neighbours */
export const ZONES = [
  [0, 0, 40, '#5fa347', 'city'],
  [-45, -52, 36, '#4c9c45', 'forest'], [-4, -80, 22, '#7f9a68', 'peak'],
  [42, -58, 31, '#74b765', 'blossom'],
  [62, -30, 13, '#3c9a46', 'jungle'], [84, -20, 17, '#f0f5fb', 'snow'], [80, 5, 19, '#ecc57c', 'desert'],
  [46, 44, 32, '#69ad4a', 'park'], [80, 32, 17, '#bf9a52', 'savanna'],
  [-20, 76, 30, '#a4bb58', 'island'], [18, 82, 18, '#a2c654', 'island'],
  [-57, 38, 30, '#a5823f', 'autumn'],
  [-74, -10, 26, '#7cc48c', 'candy'],
];
/* what the ground is made of: [how much grass, how the path is laid, its colour]. Laid: 0 big flat stones, 1 small stones in rows, 3 earth, 4 square tiles, 5 biscuits */
const GROUND = { meadow: [1, 0, '#d9b887'], city: [1, 0, '#d8cbb4'], forest: [1, 0, '#bdb9a0'], peak: [.5, 3, '#a79a84'], blossom: [1, 4, '#e6d9c4'], jungle: [1, 3, '#b08c5c'], snow: [0, 0, '#c4d0de'], desert: [0, 4, '#e0ae66'], park: [1, 0, '#eab36a'], savanna: [.85, 3, '#c99a56'], island: [.8, 1, '#f3e8d2'], autumn: [.95, 1, '#9a8494'], candy: [.9, 5, '#f0b98c'] };
const edge = (x, z, q) => 1 - sm(q[2] * .62, q[2] * 1.16, Math.hypot(x - q[0], z - q[1]) + 9 * (noise(x * .09 + q[0], z * .09) - .5));
/* which kind of plant belongs here: near a border it can be either neighbour, so the worlds mix */
export const kindAt = (x, z) => { let k = 'meadow'; for (const q of ZONES) if (rnd() < edge(x, z, q)) k = q[4]; return k; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- the paint ---------- */
export const PLAZAS = [[59, 2.5, 8], [-45, -48, 11], [-17, 74, 9], [-51, 38, 11], [-72, -9, 6.4], [53, 35, 8.5], [43, 52, 5], [40, -56, 10.5], [-59, 58, 3.4], [-77.4, -11.8, 3.4], [-21, 77.6, 3], [79.2, -20.6, 3]];
/* how far each spot is from the edge of a path (R: 0.5 = the edge), how the path is laid (G), how much grass grows (B) */
export function groundKind(n, blocked, fields) {
  const D = new Float32Array(n * n).fill(4), q = SPAN / n, X = i => ((i + .5) / n - .5) * SPAN, Z = j => (.5 - (j + .5) / n) * SPAN;
  const stamp = (x, z, r) => { const i0 = Math.round((x / SPAN + .5) * n - .5), j0 = Math.round((.5 - z / SPAN) * n - .5), k = Math.ceil((r + 2) / q); for (let j = Math.max(0, j0 - k); j <= Math.min(n - 1, j0 + k); j++) for (let i = Math.max(0, i0 - k); i <= Math.min(n - 1, i0 + k); i++) { const d = Math.hypot(X(i) - x, Z(j) - z) - r, e = j * n + i; if (d < D[e]) D[e] = d; } };
  for (const p of PATHS) { const m = p.p.length; for (let i = 0; i < m - (p.closed ? 0 : 1); i++) { const a = p.p[i], b = p.p[(i + 1) % m], k = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / .5)); for (let e = 0; e < k; e++) stamp(lerp(a[0], b[0], e / k), lerp(a[1], b[1], e / k), p.w / 2); } } for (const p of PLAZAS) stamp(...p);
  const out = new Uint8Array(n * n * 4), names = ['meadow', ...ZONES.map(z => z[4])];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = X(i), z = Z(j), e = j * n + i, d = inland(x, z), o = e * 4; let g = 1, best = 'meadow'; if (d < 1) { out[o] = 255; continue; }
    for (const q of ZONES) { if (Math.abs(x - q[0]) > q[2] * 1.5 || Math.abs(z - q[1]) > q[2] * 1.5) continue; const t = edge(x, z, q); if (t > 0) { g = lerp(g, GROUND[q[4]][0], t); if (t > .5) best = q[4]; } }
    g *= sm(4, 8, d + 2 * (noise(x * .2, z * .2) - .5)) * sm(1.4, 3.2, wetDist(x, z)) * sm(-.05, .35, D[e]) * (.55 + .45 * sm(.25, .5, noise(x * .13 + 9, z * .13))); const pk = Math.hypot((x - PEAK.x) * .82, z - PEAK.z); g *= sm(9, 14, pk); g *= 1 - sm(1.3, 2.4, Math.abs(height(x + .6, z) - height(x - .6, z)) + Math.abs(height(x, z + .6) - height(x, z - .6))); if (blocked(x, z)) g = 0;
    for (const f of fields) { const c = Math.cos(f.ry), s = Math.sin(f.ry), a = (x - f.x) * c - (z - f.z) * s, b = (x - f.x) * s + (z - f.z) * c; if (Math.abs(a) < f.w / 2 + .1 && Math.abs(b) < f.h / 2 + .1) g = 0; }
    out[o] = clamp(D[e] / 4 + .5, 0, 1) * 255; out[o + 1] = GROUND[best][1] * 20; out[o + 2] = g * 255; out[o + 3] = 255; }
  // the colour of the stones, soft from one world to the next
  const m = 200, pc = new Uint8Array(m * m * 4); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const x = ((i + .5) / m - .5) * SPAN, z = (.5 - (j + .5) / m) * SPAN, c = rgb(GROUND.meadow[2]); for (const q of ZONES) { if (Math.abs(x - q[0]) > q[2] * 1.5 || Math.abs(z - q[1]) > q[2] * 1.5) continue; const t = edge(x, z, q), w = rgb(GROUND[q[4]][2]); if (t > 0) for (let b = 0; b < 3; b++) c[b] = lerp(c[b], w[b], t); } pc.set([...c, 255], (j * m + i) * 4); }
  return { kind: out, pave: pc, m };
}
export function paint(size, { fields, keep, lamps, lights, xmas }) {
  const px = v => (v / SPAN + .5) * size, sc = size / SPAN;
  const cv = (n = size) => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; };
  const [ca, a] = cv(), [cl, l] = cv(size / 2), [cm, m] = cv(size / 2);
  // soft colours first, small, then stretched
  const n = 400, [cs, s] = cv(n), im = s.createImageData(n, n), [cw, w] = cv(n), wm = w.createImageData(n, n), Z = ZONES.map(q => rgb(q[3])), base = rgb('#72bd42'), sand = rgb('#f0dba6'), rock = rgb('#8d8a83');
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + .5) / n - .5) * SPAN, z = ((j + .5) / n - .5) * SPAN, k = (j * n + i) * 4, d = inland(x, z), c = [...base];
    if (d > -12) {
      ZONES.forEach((q, e) => { if (Math.abs(x - q[0]) > q[2] * 1.5 || Math.abs(z - q[1]) > q[2] * 1.5) return; const t = edge(x, z, q); if (t > 0) for (let b = 0; b < 3; b++) c[b] = lerp(c[b], Z[e][b], t); });
      const v = .84 + .34 * noise(x * .16, z * .16), wd = wetDist(x, z), be = Math.max(1 - sm(1.5, 4.6, d + 2 * (noise(x * .2, z * .2) - .5)), (1 - sm(.6, 2.1, wd)) * .75), pk = Math.hypot((x - PEAK.x) * .82, z - PEAK.z), rk = 1 - sm(9, 14, pk);
      for (let b = 0; b < 3; b++) { c[b] = c[b] * v; c[b] = lerp(c[b], rock[b], rk); c[b] = lerp(c[b], b === 2 ? 252 : 247, 1 - sm(3.6, 6.4, pk + 2 * noise(x * .5, z * .5))); c[b] = lerp(c[b], sand[b] * (.93 + .1 * noise(x * .6, z * .6)), be); }
    }
    im.data.set([c[0], c[1], c[2], 255], k);
    // for the sea: how shallow it is here
    const sh = 1 - sm(-3, 15 + 7 * noise(x * .07, z * .07), -d); wm.data.set([0, sh * 255, 0, 255], k);
  }
  s.putImageData(im, 0, 0); a.imageSmoothingQuality = 'high'; a.drawImage(cs, 0, 0, size, size); w.putImageData(wm, 0, 0);
  const disc = (g, x, z, r, f, q = 1) => { g.fillStyle = f; g.beginPath(); g.arc(px(x) * q, px(z) * q, r * sc * q, 0, TAU); g.fill(); };
  const line = (g, p, wd, st, closed, q = 1, dash) => { g.strokeStyle = st; g.lineWidth = wd * sc * q; g.lineCap = g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); p.forEach(e => g.lineTo(px(e[0]) * q, px(e[1]) * q)); if (closed) g.closePath(); g.stroke(); g.setLineDash([]); };
  for (const f of fields) { a.save(); a.translate(px(f.x), px(f.z)); a.rotate(-f.ry); a.fillStyle = f.soil; a.beginPath(); a.roundRect(-f.w / 2 * sc, -f.h / 2 * sc, f.w * sc, f.h * sc, 1.2 * sc); a.fill(); a.globalAlpha = .55; for (let b = -f.h / 2 + .7, r = 0; b < f.h / 2 - .3; b += 1.05, r++) { a.fillStyle = f.c[r % f.c.length]; a.fillRect((-f.w / 2 + .5) * sc, (b - .22) * sc, (f.w - 1) * sc, .44 * sc); } a.restore(); }
  // the soft dark under things, so nothing floats
  for (const [x, z, r, free] of keep) { if (free) continue; const g = a.createRadialGradient(px(x), px(z), r * sc * .45, px(x), px(z), r * sc * 1.2); g.addColorStop(0, 'rgba(30,26,34,.34)'); g.addColorStop(1, 'rgba(30,26,34,0)'); a.fillStyle = g; a.fillRect(px(x) - r * 2 * sc, px(z) - r * 2 * sc, r * 4 * sc, r * 4 * sc); }
  // wet places shine
  m.fillStyle = '#000'; m.fillRect(0, 0, size / 2, size / 2); m.drawImage(cw, 0, 0, size / 2, size / 2); m.globalCompositeOperation = 'lighter'; for (const p of PATHS) line(m, p.p, p.w * .8, '#a00', p.closed, .5);
  // light on the ground at night
  l.fillStyle = '#000'; l.fillRect(0, 0, size / 2, size / 2); l.globalCompositeOperation = 'lighter';
  const pool = (x, z, r, c, al) => { const q = .5, X = px(x) * q, Y = px(z) * q, Rr = r * sc * q, g = l.createRadialGradient(X, Y, 0, X, Y, Rr); g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(.35, `rgba(${c},${al * .4})`); g.addColorStop(1, `rgba(${c},0)`); l.fillStyle = g; l.fillRect(X - Rr, Y - Rr, 2 * Rr, 2 * Rr); };
  for (const [x, z] of lamps) pool(x, z, 5.4, '255,150,70', .55);
  for (const p of lights) if (p[6] > 3 && p[1] - Math.max(0, p[7] || 0) < 6) pool(p[0], p[2], Math.min(22, p[6] * 1.9), [p[3] * 255, Math.sqrt(p[4]) * 190, Math.sqrt(p[5]) * 150].map(Math.round).join(), .5);
  return { albedo: ca, light: cl, mask: cm };
}
