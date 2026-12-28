// Soft shapes: balls and limbs that melt into each other like clay, then a skin is laid over them and painted point by point.
import * as T from 'three';

const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z), mix = (a, b, t) => a + (b - a) * t;
/* the clay: a ball that may be long or flat, and a limb from a to b that gets thinner */
export const ball = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = len(a, b, d), g = len(a / r[0], b / r[1], d / r[2]); return g ? k * (k - 1) / g : -Math.min(...r); };
export const limb = (a, b, r0, r1) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = u[0] * u[0] + u[1] * u[1] + u[2] * u[2]; return (x, y, z) => { const p = x - a[0], q = y - a[1], s = z - a[2], t = Math.min(1, Math.max(0, (p * u[0] + q * u[1] + s * u[2]) / L)); return len(p - u[0] * t, q - u[1] * t, s - u[2] * t) - mix(r0, r1, t); }; };
export const melt = (list, k) => (x, y, z) => { let d = 9; for (const f of list) { const e = f(x, y, z), kk = f.k || k, h = Math.max(kk - Math.abs(d - e), 0) / kk; d = Math.min(d, e) - h * h * kk * .25; } return d; };
export const carve = (f, holes, k = .06) => (x, y, z) => { let d = f(x, y, z); for (const g of holes) { const e = -g(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; } return d; };

/* the skin over the clay. paint(x, y, z, n) gives the colour of each point */
export function skin(f, lo, hi, step, paint, code = 21) {
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), [a, b, c] = N, V = new Float32Array(a * b * c), id = (i, j, k) => (k * b + j) * a + i;
  for (let k = 0; k < c; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) V[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const at = new Int32Array(a * b * c).fill(-1), P = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < c - 1; k++) for (let j = 0; j < b - 1; j++) for (let i = 0; i < a - 1; i++) { const v = []; let m = 0; for (let q = 0; q < 8; q++) { const e = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(e); if (e < 0) m++; } if (!m || m === 8) continue; const s = [0, 0, 0]; let n = 0; for (const [p, q] of E) { if (v[p] < 0 === v[q] < 0) continue; const t = v[p] / (v[p] - v[q]); s[0] += mix(p & 1, q & 1, t); s[1] += mix(p >> 1 & 1, q >> 1 & 1, t); s[2] += mix(p >> 2, q >> 2, t); n++; } at[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + s[0] / n) * step, lo[1] + (j + s[1] / n) * step, lo[2] + (k + s[2] / n) * step); }
  const quad = (p, q, r, s, flip) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; flip ? idx.push(p, r, q, p, s, r) : idx.push(p, q, r, p, r, s); };
  for (let k = 1; k < c - 1; k++) for (let j = 1; j < b - 1; j++) for (let i = 1; i < a - 1; i++) { const o = V[id(i, j, k)] < 0; if (o !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !o); if (o !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !o); if (o !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !o); }
  const n = P.length / 3, Q = new Float32Array(n * 3), C = new Float32Array(n * 3), W = new Float32Array(n * 3), F = new Float32Array(n * 2).fill(-9), e = step * .4;
  for (let i = 0; i < n; i++) { let [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], g; for (let t = 0; t < 2; t++) { g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]; const l = len(...g) || 1; g = g.map(v => v / l); if (!t) { const d = Math.max(-step, Math.min(step, f(x, y, z))); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } } P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; Q.set(g, i * 3); C.set(paint(x, y, z, g), i * 3); W[i * 3] = code; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(Q, 3)); G.setAttribute('aC', new T.BufferAttribute(C, 3)); G.setAttribute('aF', new T.BufferAttribute(F, 2)); G.setAttribute('aW', new T.BufferAttribute(W, 3)); G.setIndex(idx); return G;
}
