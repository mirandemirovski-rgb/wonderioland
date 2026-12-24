// The shape of the land: hills, river, lake, beach, paths, and the colours that melt into each other.
// Everything is drawn by code. The worlds that stand on it are in worlds.js.

export const DISTRICTS = {
  towers:     { x: 0,   z: 0,   r: 27, top: 50, name: 'The Two Lights',       view: { az: .16, pol: 1.2,  d: 142, y: 17 } },
  station:    { x: 65,  z: -8,  r: 21, top: 20, name: 'Grand Departures',      view: { az: .12, pol: 1.1,  d: 98,  y: 4 } },
  university: { x: -45, z: -50, r: 21, top: 36, name: 'Scholar’s Rest',      view: { az: .1,  pol: 1.2,  d: 96,  y: 12 } },
  harbour:    { x: -17, z: 76,  r: 15, top: 14, name: 'Babel Quay', view: { az: .32, pol: 1.08, d: 84,  y: 3 } },
  velvet:     { x: -55, z: 34,  r: 19, top: 22, name: 'The Velvet Mile',     view: { az: .3,  pol: 1.16, d: 86,  y: 6 } },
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
export const PATHS = [
  { w: 2.9, closed: 1, p: circle(() => RING, 90) },
  { w: 2.7, closed: 1, p: smooth([[51, 6], [48, 18], [34, 24], [27, 38], [29, 54], [15, 62.5], [-12, 62.5], [-31, 57], [-43, 47], [-57, 17], [-56, -4], [-54, -21], [-37, -29], [-20, -43], [0, -50], [20, -45], [38, -35], [52, -24], [53, -8]], 1) },
  { w: 2, closed: 1, p: circle(a => coast(a) - 8, 160) },
  ...[[[30, 2], [40, 5], [51, 6]], [[18, 24], [23, 31], [27, 38]], [[-29, -8], [-42, -8], [-56, -4]], [[-21, -21], [-30, -25], [-37, -29]], [[21, -21], [30, -27], [38, -35]], [[-20, 22], [-31, 34], [-43, 47]], [[-37, -29], [-40, -34], [-41, -38]], [[53, -8], [66, 4], [80, 4], [91, 2]], [[-12, 62.5], [-14, 74], [-15, 88]], [[29, 54], [38, 51], [52, 42], [64, 42], [77, 45]], [[-56, -4], [-66, -5], [-72, -9]], [[38, -35], [40, -44], [40, -50]], [[-43, 47], [-52, 44], [-62, 40]]].map(p => ({ w: 1.9, p: smooth(p) })),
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
  [0, 0, 40, '#7cae4e', 'city'],
  [-45, -52, 36, '#4f8a49', 'forest'], [-4, -80, 22, '#7e8a74', 'peak'],
  [42, -58, 31, '#8cc873', 'blossom'],
  [62, -30, 13, '#3d8f4d', 'jungle'], [84, -20, 17, '#f0f5fb', 'snow'], [80, 5, 19, '#e9c47e', 'desert'],
  [46, 44, 32, '#84bf55', 'park'], [80, 32, 17, '#dcb562', 'savanna'],
  [-20, 76, 30, '#b9b878', 'island'], [18, 82, 18, '#a9c26a', 'island'],
  [-57, 38, 30, '#a08a4c', 'autumn'],
  [-74, -10, 26, '#a5db96', 'candy'],
];
const edge = (x, z, q) => 1 - sm(q[2] * .62, q[2] * 1.16, Math.hypot(x - q[0], z - q[1]) + 9 * (noise(x * .09 + q[0], z * .09) - .5));
/* which kind of plant belongs here: near a border it can be either neighbour, so the worlds mix */
export const kindAt = (x, z) => { let k = 'meadow'; for (const q of ZONES) if (rnd() < edge(x, z, q)) k = q[4]; return k; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- the paint ---------- */
export function paint(size, { fields, keep, lamps, lights, xmas }) {
  const px = v => (v / SPAN + .5) * size, sc = size / SPAN;
  const cv = (n = size) => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; };
  const [ca, a] = cv(), [cl, l] = cv(size / 2), [cm, m] = cv(size / 2);
  // soft colours first, small, then stretched
  const n = 400, [cs, s] = cv(n), im = s.createImageData(n, n), [cw, w] = cv(n), wm = w.createImageData(n, n), Z = ZONES.map(q => rgb(q[3])), base = rgb('#7bb551'), sand = rgb('#f0dba6'), rock = rgb('#8d8a83');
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
  // grass strokes and wild flowers
  const dry = { desert: 1, snow: 1, savanna: 1, peak: 1 }, FL = { meadow: ['#fff', '#ffe36b', '#ff9ec4'], city: ['#fff', '#ffe36b'], forest: ['#d9c7ff', '#fff'], blossom: ['#ffc4dc', '#fff', '#ffd7e8'], park: ['#ffd24a', '#ff8a5c', '#fff'], island: ['#c58be0', '#ff7f9e', '#fff3a8'], autumn: ['#e0702e', '#f0b03c', '#b8452c'], candy: ['#ff9ccb', '#fff', '#ffd66b', '#9fd8ff'], jungle: ['#ff5f8f', '#ffd24a'] };
  for (let i = 0; i < 15000; i++) { const x = rr(-108, 108), z = rr(-108, 108); if (inland(x, z) < 6 || pathDist(x, z) < 1.8) continue; const k = kindAt(x, z), c = FL[k]; if (c && noise(x * .1 + 40, z * .1) > .5 && rnd() < .5) disc(a, x, z, rr(.1, .2), pick(c)); else { a.fillStyle = rnd() < .5 ? 'rgba(255,255,220,.1)' : 'rgba(20,50,20,.12)'; a.fillRect(px(x), px(z), rr(1, 3), rr(3, 9)); if (dry[k]) continue; } }
  for (const f of fields) { a.save(); a.translate(px(f.x), px(f.z)); a.rotate(-f.ry); a.fillStyle = f.soil; a.beginPath(); a.roundRect(-f.w / 2 * sc, -f.h / 2 * sc, f.w * sc, f.h * sc, 1.2 * sc); a.fill(); a.restore(); }
  // the soft dark under things, so nothing floats
  for (const [x, z, r, free] of keep) { if (free) continue; const g = a.createRadialGradient(px(x), px(z), r * sc * .45, px(x), px(z), r * sc * 1.2); g.addColorStop(0, 'rgba(30,26,34,.5)'); g.addColorStop(1, 'rgba(30,26,34,0)'); a.fillStyle = g; a.fillRect(px(x) - r * 2 * sc, px(z) - r * 2 * sc, r * 4 * sc, r * 4 * sc); }
  // plazas and paths
  for (const [x, z, r, c] of [[59, 2.5, 8, '#c9b89c'], [-45, -50, 11, '#cbbf9f'], [-17, 74, 10, '#dfd3b8'], [-51, 38, 11, '#a08c86'], [-72, -9, 6, '#f3c9cf'], [53, 35, 8.5, '#efd2a2'], [43, 52, 5, '#efd2a2'], [40, -56, 10.5, '#dccfb8']]) disc(a, x, z, r, c);
  for (const p of PATHS) line(a, p.p, p.w + .7, 'rgba(90,72,52,.35)', p.closed); for (const p of PATHS) line(a, p.p, p.w, '#dcc293', p.closed); for (const p of PATHS) line(a, p.p, p.w * .82, 'rgba(255,240,208,.35)', p.closed, 1, [3, 7]);
  const rail = circle(() => RAIL, 120); line(a, rail, 2, 'rgba(96,84,74,.5)', 1);
  // wet places shine
  m.fillStyle = '#000'; m.fillRect(0, 0, size / 2, size / 2); m.drawImage(cw, 0, 0, size / 2, size / 2); m.globalCompositeOperation = 'lighter'; for (const p of PATHS) line(m, p.p, p.w * .8, '#a00', p.closed, .5);
  // light on the ground at night
  l.fillStyle = '#000'; l.fillRect(0, 0, size / 2, size / 2); l.globalCompositeOperation = 'lighter';
  const pool = (x, z, r, c, al) => { const q = .5, X = px(x) * q, Y = px(z) * q, Rr = r * sc * q, g = l.createRadialGradient(X, Y, 0, X, Y, Rr); g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(.35, `rgba(${c},${al * .4})`); g.addColorStop(1, `rgba(${c},0)`); l.fillStyle = g; l.fillRect(X - Rr, Y - Rr, 2 * Rr, 2 * Rr); };
  for (const [x, z] of lamps) pool(x, z, 5.4, '255,150,70', .55);
  for (const p of lights) if (p[6] > 3 && p[1] - Math.max(0, p[7] || 0) < 6) pool(p[0], p[2], Math.min(22, p[6] * 1.9), [p[3] * 255, Math.sqrt(p[4]) * 190, Math.sqrt(p[5]) * 150].map(Math.round).join(), .5);
  return { albedo: ca, light: cl, mask: cm };
}
