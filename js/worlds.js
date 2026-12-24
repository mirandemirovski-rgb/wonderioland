// The little worlds that stand on the land. All shapes are our own: they only remind of the shows, films and places they love.
import * as T from 'three';
import { DISTRICTS, RAIL, RING, TAU, PEAK, clamp, coast, height, inland, kindAt, lerp, noise, pathDist, pick, riverW, riverX, rnd, rr, sm, wetDist } from './land.js';

/* ---------- a builder that merges everything into one mesh ---------- */
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.w = []; this.i = []; }
  raw(geo, m, col, { win = 0, seed = 0, glow = 0, fuv = null } = {}) {
    const base = this.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
    const v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m), c = new T.Color(col);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
      if (fuv && U && Math.abs(N.getY(k)) < .7) this.f.push(U.getX(k) * fuv[0], U.getY(k) * fuv[1]); else this.f.push(-9, -9);
      this.w.push(win, seed, glow);
    }
    const I = geo.index; if (I) for (let k = 0; k < I.count; k++) this.i.push(base + I.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }
  at(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
  }
  box(x, y, z, w, h, d, col, o = {}) {        // y is the bottom
    const m = this.at(x, y + h / 2, z, 1, 1, 1, o.ry || 0, o.rx || 0, o.rz || 0), g = new T.BoxGeometry(w, h, d);
    if (o.win) { const U = g.attributes.uv; for (let k = 0; k < 24; k++) U.setX(k, U.getX(k) * (k < 8 ? d : w)); }
    return this.raw(g, m, col, { win: o.win || 0, seed: o.seed ?? rnd() * 99, glow: o.glow || 0, fuv: o.win ? [1, h] : null });
  }
  cyl(x, y, z, r1, r2, h, seg, col, o = {}) { // r1 bottom, r2 top
    return this.raw(new T.CylinderGeometry(r2, r1, h, seg, 1, !!o.open), this.at(x, y + h / 2, z, 1, 1, 1, o.ry || 0, o.rx || 0, o.rz || 0), col,
      { win: o.win || 0, seed: o.seed ?? rnd() * 99, glow: o.glow || 0, fuv: o.win ? [Math.round(TAU * r1), h] : null });
  }
  sph(x, y, z, sx, sy, sz, col, o = {}) { return this.raw(o.half ? new T.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2) : new T.SphereGeometry(1, o.seg || 18, o.seg ? o.seg - 2 : 14), this.at(x, y, z, sx, sy, sz, o.ry || 0, o.rx || 0, o.rz || 0), col, { glow: o.glow || 0, win: o.win || 0, fuv: o.fuv }); }
  tube(pts, r, col, o = {}) { return this.raw(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!o.closed), o.n || 60, r, o.rs || 6, !!o.closed), new T.Matrix4(), col, { glow: o.glow || 0 }); }
  prism(x, y, z, w, h, d, col, ry = 0) {      // gabled roof, ridge along z
    const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    return this.raw(g, this.at(x, y, z, 1, 1, 1, ry), col);
  }
  geo() {
    const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('aC', f(this.c, 3)); g.setAttribute('aF', f(this.f, 2)); g.setAttribute('aW', f(this.w, 3)); g.setIndex(this.i);
    return g;
  }
}

export function addCat(B, x, y, z, s, ry, eyes = 1.4) {
  // a sitting orange and white cat, looking along +z
  const O = '#d9772f', W = '#fff3e4', D = '#b4551c', c = Math.cos(ry), n = Math.sin(ry);
  const at = (a, b, d) => [x + (a * c + d * n) * s, y + b * s, z + (-a * n + d * c) * s];
  const S = (a, b, d, sx, sy, sz, col, o = {}) => B.sph(...at(a, b, d), sx * s, sy * s, sz * s, col, { ry, glow: .16, ...o });
  S(0, 1.15, -.35, 1.05, 1.25, 1.2, O); S(0, 1.75, .15, .8, 1.05, .8, O); S(0, 1.45, .5, .56, 1.0, .5, W);
  S(-.34, .7, .72, .25, .8, .28, W); S(.34, .7, .72, .25, .8, .28, W);
  S(-.36, .14, .98, .3, .19, .4, W); S(.36, .14, .98, .3, .19, .4, W);
  S(0, 3.0, .35, .84, .74, .72, O); S(0, 2.8, .86, .42, .32, .34, W); S(0, 3.26, .8, .15, .4, .26, W); S(0, 2.93, 1.17, .09, .065, .07, '#e88a86');
  for (const q of [-1, 1]) {
    B.raw(new T.ConeGeometry(.36 * s, .72 * s, 4), B.at(...at(q * .5, 3.72, .25), 1, 1, .6, ry, 0, -q * .22), D);
    S(q * .33, 3.07, .98, .13, .15, .07, '#ffd98a', { glow: eyes });
    S(q * .33, 3.07, 1.045, .045, .12, .03, '#1a0d05');
  }
  const t = []; for (let i = 0; i <= 12; i++) { const a = -1.9 + i / 12 * 2.7; t.push(at(Math.cos(a) * 1.25 + .1, .26 + (i > 9 ? (i - 9) * .1 : 0), Math.sin(a) * -1.2 - .25)); }
  B.tube(t, .2 * s, D, { n: 24 });
}

/* ---------- plants ---------- */
const LEAF = 9;                                     // marks what moves in the wind
const BLOB = new T.SphereGeometry(1, 8, 6), CONE = new T.ConeGeometry(1, 1, 7).translate(0, .5, 0);
const GREENS = { city: ['#4f9440', '#5fa54a', '#74b257', '#d99a3e'], meadow: ['#4c9a45', '#63ab4c', '#7dbb57'], park: ['#4c9a45', '#63ab4c', '#86c25a'], forest: ['#2f6b46', '#3a7a4b', '#28593f'], jungle: ['#1f7a45', '#2f8f4a', '#4aa44c'] };
export function plant(B, k, x, z, s, extra = {}) {
  const y = (extra.y ?? height(x, z)) - .08, a0 = rnd() * TAU, W = { win: LEAF };
  const leaf = (dx, dy, dz, sx, sy, sz, c) => B.raw(BLOB, B.at(x + dx * s, y + dy * s, z + dz * s, sx * s, sy * s, sz * s, a0), c, W);
  const trunk = (h, r, c = '#6e4a34') => B.cyl(x, y, z, r * s, r * .7 * s, h * s, 5, c);
  const cone = (dy, r, h, c) => B.raw(CONE, B.at(x, y + dy * s, z, r * s, h * s, r * s, a0), c, W);
  const puff = (c, h = 1.2) => { trunk(h, .15); leaf(0, h + .8, 0, 1.05, 1, 1.05, c); leaf(Math.cos(a0) * .6, h + .45, Math.sin(a0) * .6, .75, .7, .75, c); leaf(Math.cos(a0 + 2.4) * .6, h + .6, Math.sin(a0 + 2.4) * .6, .7, .65, .7, c); };
  switch (k) {
    case 'fir': { const g = extra.c || pick(GREENS.forest); trunk(.9, .16); cone(.6, 1.15, 1.7, g); cone(1.5, .88, 1.5, g); cone(2.4, .58, 1.4, g); break; }
    case 'snowfir': trunk(.8, .16); for (let i = 0; i < 3; i++) { cone(.6 + i * .85, 1.1 - i * .3, 1.4, '#3f7d74'); cone(1.02 + i * .85, .82 - i * .22, 1.02, '#ffffff'); } break;
    case 'cherry': puff(pick(['#ff9fc4', '#ffb9d4', '#ffd0e2', '#f985b2']), 1.35); break;
    case 'autumn': puff(pick(['#d9622b', '#e88f2f', '#b93a2c', '#8d4a7d', '#e0ae3a']), 1.3); break;
    case 'bare': { trunk(2.3, .2, '#3d3038'); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.3, h = 1.2 + i * .28; B.tube([[x, y + h * s, z], [x + Math.cos(a) * .6 * s, y + (h + .45) * s, z + Math.sin(a) * .6 * s], [x + Math.cos(a + .5) * 1.15 * s, y + (h + 1.15) * s, z + Math.sin(a + .5) * 1.15 * s]], .06 * s, '#3d3038', { n: 5, rs: 4 }); } break; }
    case 'bamboo': for (let i = 0; i < 6; i++) { const a = a0 + i * 1.05, r = .28 + .5 * (i % 3) / 2, h = rr(3, 4.6) * s, X = x + Math.cos(a) * r * s, Z = z + Math.sin(a) * r * s; B.cyl(X, y, Z, .075 * s, .06 * s, h, 5, pick(['#8fbf4a', '#a8c95a', '#6fa83f']), W); B.raw(BLOB, B.at(X, y + h, Z, .5 * s, .22 * s, .3 * s, a, 0, .3), '#74b548', W); B.raw(BLOB, B.at(X, y + h * .74, Z, .3 * s, .14 * s, .46 * s, a, 0, -.3), '#8ac456', W); } break;
    case 'palm': { const l = .5, p = [x + Math.cos(a0) * l * s, z + Math.sin(a0) * l * s]; B.tube([[x, y, z], [x + Math.cos(a0) * .1 * s, y + 1.4 * s, z + Math.sin(a0) * .1 * s], [p[0], y + 3 * s, p[1]]], .13 * s, '#9a6f48', { n: 5, rs: 5 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + a0; B.raw(BLOB, B.at(p[0] + Math.cos(a) * .85 * s, y + 2.93 * s, p[1] + Math.sin(a) * .85 * s, 1.05 * s, .07 * s, .27 * s, -a, 0, -.42), pick(['#3f9a4c', '#58ad4d']), W); } break; }
    case 'acacia': trunk(1.9, .16, '#7a5a3c'); leaf(0, 2.2, 0, 1.7, .36, 1.7, '#8a9c3c'); leaf(.7, 2.5, .3, 1, .3, 1, '#9cab45'); break;
    case 'cypress': trunk(.5, .12); leaf(0, 2, 0, .42, 1.8, .42, pick(['#2f6040', '#386d45'])); break;
    case 'pine': trunk(2.3, .13, '#8a5b40'); leaf(0, 2.6, 0, 1.35, .55, 1.35, '#4b8a45'); leaf(.4, 2.9, -.2, .8, .4, .8, '#5a9a4c'); break;
    case 'olive': trunk(.8, .2, '#8b7a66'); leaf(-.3, 1.4, 0, .8, .62, .8, '#93a878'); leaf(.4, 1.6, .2, .7, .55, .7, '#a3b586'); break;
    case 'lolly': { const c = pick(['#ff6fa8', '#ff9d4d', '#8fd06a', '#7fc9f0', '#c78bf0', '#ffd24f']); B.cyl(x, y, z, .1 * s, .1 * s, 2 * s, 6, '#fff6ee'); const ry = rr(-.5, .5); B.raw(new T.CylinderGeometry(.95 * s, .95 * s, .32 * s, 18).rotateX(Math.PI / 2), B.at(x, y + 2.7 * s, z, 1, 1, 1, ry), c); for (const r of [.68, .36]) B.raw(new T.TorusGeometry(r * s, .09 * s, 5, 16), B.at(x + Math.sin(ry) * .16 * s, y + 2.7 * s, z + Math.cos(ry) * .16 * s, 1, 1, 1, ry), '#fff6ee'); break; }
    case 'cotton': trunk(1.1, .1, '#fff0e0'); { const c = pick(['#ffb5d5', '#bfe0ff', '#ffd0e4', '#d9c3ff']); leaf(0, 1.9, 0, .9, 1.05, .9, c); leaf(.35, 1.4, .1, .65, .55, .65, c); leaf(-.35, 1.5, .1, .65, .55, .65, c); } break;
    case 'tall': { const g = pick(GREENS.jungle); trunk(3.6, .24, '#5d4632'); leaf(0, 4, 0, 1.7, .8, 1.7, g); leaf(.8, 3.2, .4, 1.1, .5, 1.1, g); leaf(-.7, 3.4, -.4, 1.1, .5, 1.1, '#3a9a52'); break; }
    case 'cactus': B.cyl(x, y, z, .24 * s, .22 * s, 2 * s, 8, '#4f9a5a'); B.raw(BLOB, B.at(x, y + 2 * s, z, .22 * s, .2 * s, .22 * s), '#4f9a5a'); for (const q of [-1, 1]) { B.cyl(x + q * .42 * s, y + (.9 + q * .15) * s, z, .14 * s, .14 * s, .8 * s, 6, '#5aa865'); B.box(x + q * .24 * s, y + (.85 + q * .15) * s, z, .5 * s, .24 * s, .24 * s, '#5aa865'); } B.raw(BLOB, B.at(x, y + 2.22 * s, z, .13 * s, .13 * s, .13 * s), '#ff6fa0'); break;
    case 'bush': leaf(0, .35, 0, .8, .6, .8, extra.c || pick(GREENS.meadow)); leaf(.5, .28, .3, .55, .45, .55, extra.c || pick(GREENS.meadow)); break;
    case 'flower': for (let i = 0; i < 4; i++) { const a = a0 + i * 1.6, r = .35 * s * (i ? 1 : 0); B.raw(BLOB, B.at(x + Math.cos(a) * r, y + .5 * s, z + Math.sin(a) * r, .2 * s, .2 * s, .2 * s), extra.c || pick(['#ff7f9e', '#ffd24a', '#fff', '#c58be0']), W); B.cyl(x + Math.cos(a) * r, y, z + Math.sin(a) * r, .035 * s, .03 * s, .5 * s, 4, '#4c9a45', W); } break;
    case 'shroom': B.cyl(x, y, z, .26 * s, .2 * s, .9 * s, 8, '#fff1de'); B.raw(new T.SphereGeometry(1, 14, 7, 0, TAU, 0, Math.PI / 2), B.at(x, y + .8 * s, z, .8 * s, .62 * s, .8 * s), extra.c || pick(['#d93a3a', '#e0607f', '#e88f2f'])); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.26; B.sph(x + Math.cos(a) * .5 * s, y + 1.24 * s, z + Math.sin(a) * .5 * s, .12 * s, .07 * s, .12 * s, '#fff', { seg: 6 }); } break;
    case 'rock': B.raw(new T.IcosahedronGeometry(1, 0), B.at(x, y + .2 * s, z, .9 * s, .6 * s, .75 * s, a0, .2), extra.c || '#94908a'); break;
    default: puff(pick(GREENS[k] || GREENS.meadow));
  }
}
const GROW = {   // what grows in each kind of ground
  meadow: ['round', 'round', 'round', 'fir', 'bush', 'flower', 'flower', 'cherry', 'rock'], city: ['city', 'city', 'city', 'cherry', 'bush', 'flower'], forest: ['fir', 'fir', 'fir', 'fir', 'round', 'shroom', 'bush'], peak: ['fir', 'fir', 'snowfir', 'rock'],
  blossom: ['cherry', 'cherry', 'cherry', 'bamboo', 'bamboo', 'round', 'flower'], jungle: ['tall', 'tall', 'jungle', 'palm', 'bush', 'flower'], snow: ['snowfir', 'snowfir', 'snowfir', 'rock'], desert: ['palm', 'cactus', 'cactus', 'rock'],
  park: ['round', 'round', 'palm', 'cherry', 'bush', 'flower'], savanna: ['acacia', 'acacia', 'rock', 'bush'], island: ['olive', 'olive', 'cypress', 'cypress', 'pine', 'flower', 'bush'], autumn: ['autumn', 'autumn', 'autumn', 'autumn', 'bare', 'fir'], candy: ['lolly', 'lolly', 'cotton', 'cotton', 'shroom', 'round'],
};

/* ---------- everything on the land ---------- */
export function buildWorlds({ xmas = false, thin = false } = {}) {
  const B = new Builder(), green = new Builder(), lights = [], lamps = [], keep = [], signs = [], chimneys = [], TW = { bubu: { x: -17, z: 0 }, dudu: { x: 17, z: 0 } };
  const glow = (x, y, z, col, s = 1.6) => { const c = new T.Color(col); lights.push([x, y, z, c.r, c.g, c.b, s, 0]); };
  for (const [id, d, x, z] of FINDS) if (id !== 'swan' && id !== 'crab') { const v = DISTRICTS[d].view.az; for (const [q, r] of [[0, 2.8], [3.4, 2.4], [6.4, 1.8]]) keep.push([x + Math.sin(v) * q, z + Math.cos(v) * q, r, 1]); } // no tree in front of a discovery
  const blobs = keep, sign = (txt, x, y, z, w, h, ry, col, vert) => signs.push({ txt, x, y, z, w, h, ry, col, vert });
  const gy = (x, z) => height(x, z);
  /* build something at its first place, then move, turn and scale all of it together */
  function group(cx, cz, { s = 1, ry = 0, to = [cx, cz], y } = {}, fn) {
    const a = B.p.length, l0 = lights.length, k0 = keep.length, s0 = signs.length, h0 = chimneys.length, base = y ?? gy(...to), c = Math.cos(ry), n = Math.sin(ry);
    const tf = p => { const dx = (p[0] - cx) * s, dz = (p[2] - cz) * s; return [to[0] + dx * c + dz * n, base + p[1] * s, to[1] - dx * n + dz * c]; };
    fn();
    for (let i = a; i < B.p.length; i += 3) { [B.p[i], B.p[i + 1], B.p[i + 2]] = tf([B.p[i], B.p[i + 1], B.p[i + 2]]); const u = B.n[i], v = B.n[i + 2]; B.n[i] = u * c + v * n; B.n[i + 2] = -u * n + v * c; }
    for (let i = l0; i < lights.length; i++) { const q = tf(lights[i]); lights[i][0] = q[0]; lights[i][1] = q[1]; lights[i][2] = q[2]; lights[i][6] *= Math.sqrt(s); lights[i][7] = base; }
    for (let i = k0; i < keep.length; i++) { const q = tf([keep[i][0], 0, keep[i][1]]); keep[i] = [q[0], q[2], keep[i][2] * s]; }
    for (let i = s0; i < signs.length; i++) { const e = signs[i], q = tf([e.x, e.y, e.z]); Object.assign(e, { x: q[0], y: q[1], z: q[2], w: e.w * s, h: e.h * s, ry: e.ry + ry }); }
    for (let i = h0; i < chimneys.length; i++) chimneys[i] = tf(chimneys[i]);
    return tf;
  }
  /* a small local frame: a = to the right, b = to the front, y = above the ground */
  function frame(x, z, f = 0, y0 = gy(x, z)) {
    const c = Math.cos(f), s = Math.sin(f), at = (a, b) => [x + a * c + b * s, z - a * s + b * c], q = { at, y0, f };
    q.bx = (a, b, y, w, h, d, col, o = {}) => { const p = at(a, b); B.box(p[0], y0 + y, p[1], w, h, d, col, { ...o, ry: f + (o.ry || 0) }); };
    q.cy = (a, b, y, r1, r2, h, n, col, o = {}) => { const p = at(a, b); B.cyl(p[0], y0 + y, p[1], r1, r2, h, n, col, { ...o, ry: f + (o.ry || 0) }); };
    q.sp = (a, b, y, sx, sy, sz, col, o = {}) => { const p = at(a, b); B.sph(p[0], y0 + y, p[1], sx, sy, sz, col, { ...o, ry: f + (o.ry || 0) }); };
    q.pr = (a, b, y, w, h, d, col, r = 0) => { const p = at(a, b); B.prism(p[0], y0 + y, p[1], w, h, d, col, f + r); };
    q.gl = (a, b, y, col, k) => { const p = at(a, b); glow(p[0], y0 + y, p[1], col, k); lights[lights.length - 1][7] = y0; };
    q.keep = (a, b, r) => { const p = at(a, b); keep.push([p[0], p[1], r]); };
    return q;
  }
  const lampAt = (x, z, h = 1.8, y = gy(x, z)) => { B.cyl(x, y, z, .07, .05, h, 5, '#4a3f3a'); B.sph(x, y + h + .1, z, .2, .22, .2, '#ffdfa8', { seg: 6, glow: .9 }); glow(x, y + h + .1, z, '#ffb469', 2.4); lamps.push([x, z]); };

  /* ---- in the middle: a city park between the two towers ---- */
  function tower(x, z, body, trim, H, ry, warm) {
    const P = [[9, .3], [7.5, .27], [6, .22], [4.5, .13]]; let y = 0;
    B.cyl(x, 0, z, 9.4, 9, 1, 8, trim, { ry: Math.PI / 8 }); B.cyl(x, 1, z, 8.4, 8.2, .8, 8, body, { ry: Math.PI / 8 }); y = 1.8;
    for (const [w, f] of P) {
      const h = H * f; B.box(x, y, z, w, h, w, body, { ry, win: 2 });
      B.box(x, y, z, w * .72, h + 1.2, w + .9, body, { ry, win: 2 }); B.box(x, y, z, w + .9, h + 1.2, w * .72, body, { ry, win: 2 });
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const o = w / 2 + .02, c = Math.cos(ry), s = Math.sin(ry); B.box(x + (a * c + b * s) * o, y, z + (-a * s + b * c) * o, .34, h + 1.7, .34, trim, { ry }); }
      B.box(x, y + h, z, w + .3, .4, w + .3, trim, { ry }); B.box(x, y + h + .4, z, w * .9, .16, w * .9, warm, { ry, glow: 1.5 });
      y += h;
    }
    B.cyl(x, y + .5, z, 1.75, 1.6, 2.2, 16, trim); B.cyl(x, y + 1, z, 1.86, 1.72, 1.1, 16, warm, { glow: 1.5 });
    B.sph(x, y + 2.7, z, 1.7, 1.5, 1.7, body, { half: 1 });
    const c = Math.cos(ry), s = Math.sin(ry);
    for (const q of [-1, 1]) { B.sph(x + q * 1.35 * c, y + 3.75, z - q * 1.35 * s, .72, .72, .72, trim); }
    B.cyl(x, y + 4, z, .16, .03, 7, 6, trim); glow(x, y + 11, z, '#ff5a4d', 3);
    blobs.push([x, z, 10]); return y;
  }
  for (const [k, body, trim, H, ry, warm] of [['bubu', '#d9d2dc', '#3a3546', 66, .12, '#ffe0bd'], ['dudu', '#b98263', '#5a3527', 60, -.12, '#ffcf9d']]) { const t = TW[k], s = .7; group(t.x, t.z, { s }, () => { t.y = tower(t.x, t.z, body, trim, H, ry, warm); }); t.g = gy(t.x, t.z); t.y = t.g + t.y * s; }
  // the brownstones: steps, tall windows, a water tank on the roof
  for (let a = 0; a < TAU; a += .112) {
    const x = Math.cos(a) * 35.6, z = Math.sin(a) * 35.6; if (Math.sin(a) > .62 && Math.abs(Math.cos(a)) < .62 || pathDist(x, z) < 3.4 || wetDist(x, z) < 5) continue;
    const F = frame(x, z, Math.atan2(-Math.cos(a), -Math.sin(a)), .45), h = pick([5, 5.8, 6.6, 7.4]), c = pick(['#9c5a45', '#7d4a3c', '#b5705a', '#d9c3a2', '#8a5f52', '#c98f6c', '#a8a08f']); F.keep(0, 0, 2.6);
    if (Math.abs(a - 2.8) < .056) { // the white house with the red awnings, for loud voices and good hearts
      F.bx(0, 0, 0, 3.8, 7.6, 4.2, '#f7f1e6', { win: 1 }); F.bx(0, .1, 7.6, 4.1, .5, 4.7, '#e6dccb'); F.bx(0, 2.16, .6, 1, 1.9, .12, '#17151a'); for (const q of [-.85, .85]) F.cy(q, 2.6, .5, .16, .14, 2.3, 10, '#fff'); F.bx(0, 2.6, 2.8, 2.3, .35, .8, '#fff'); for (const y of [4.4, 6.2]) for (const q of [-1.1, 1.1]) F.bx(q, 2.3, y, 1.2, .3, .6, '#c0303f', { rx: .4 }); F.gl(0, 2.9, 2.2, '#ffc98a', 5); continue;
    }
    if (Math.abs(a - .56) < .056) { // the corner coffee house
      F.bx(0, 0, 0, 3.8, 4.6, 4.2, '#a5604a', { win: 1 }); F.bx(0, 0, 4.6, 4.1, .4, 4.6, '#efe2cf'); F.bx(0, 2.13, .5, 3, 1.7, .1, '#ffe2a8', { glow: .8 }); F.bx(0, 2.6, 2.4, 3.7, .2, 1.2, '#2f7a56', { rx: .3 }); F.cy(1.2, 3, 0, .4, .4, .7, 10, '#e8c878'); F.gl(0, 3, 1.2, '#ffc98a', 6); continue;
    }
    F.bx(0, 0, 0, 3.7, h, 4.2, c, { win: 1 }); F.bx(0, .1, h, 3.95, .34, 4.6, '#d8c8b2'); F.bx(0, 0, h + .3, 3.5, .08, 4, '#8b8078'); F.bx(-.9, 2.5, 0, 1.1, .8, 1.4, '#cdbba6'); F.bx(-.9, 2.16, .8, .85, 1.5, .12, pick(['#2c4a63', '#7a2130', '#24513f', '#1e1a22'])); F.gl(-.9, 2.9, 2.5, '#ffc98a', 2.6);
    if (rnd() < .3) { F.cy(.7, -.8, h + .3, .5, .5, 1.1, 8, '#8a5d43'); F.cy(.7, -.8, h + 1.4, .58, 0, .5, 8, '#4a3a38'); } else if (rnd() < .3) for (let i = 0; i < 3; i++) F.sp(-1 + i, .6, h + .5, .5, .35, .5, '#5fa54a', { seg: 7 });
  }
  { const F = frame(12.5, 21.5, .3); F.keep(0, 0, 3); F.cy(0, 0, 0, 2.6, 2.6, .5, 24, '#d9cdbb'); F.cy(0, 0, .36, 2.3, 2.3, .16, 24, '#7fd0e6', { glow: .3 }); F.cy(0, 0, .4, .4, .3, 1.4, 10, '#d9cdbb'); F.cy(0, 0, 1.7, .5, 1.3, .3, 18, '#d9cdbb'); F.cy(0, 0, 2, .2, .12, .9, 8, '#d9cdbb'); F.gl(0, 0, 2.7, '#bfeaff', 5); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; F.gl(Math.cos(t) * 1.6, Math.sin(t) * 1.6, 1.1, '#cfeeff', 1.4); } }   // fountain
  { const F = frame(-13, 20.5, -.4); F.keep(0, 0, 2.8); F.cy(0, 0, 0, 2.4, 2.4, .5, 8, '#efe6d6'); for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * TAU; F.cy(Math.cos(t) * 2, Math.sin(t) * 2, .5, .1, .1, 2, 6, '#fff'); F.gl(Math.cos(t) * 2.2, Math.sin(t) * 2.2, 2.6, '#ffe0a8', 1.5); } F.cy(0, 0, 2.5, 2.7, .3, 1.5, 8, '#3f8f86'); F.sp(0, 0, 4.1, .2, .3, .2, '#ffd98a', { seg: 8, glow: .8 }); }   // bandstand

  /* ---- Central Station: snow, desert and jungle, one platform apart ---- */
  group(66, -8, { s: .6, to: [67, -10] }, () => {
  /* ---- Central Station ---- */
  { const x = 66, z = -8, f = -.42, c = Math.cos(f), s = Math.sin(f), at = (a, b) => [x + a * c + b * s, z - a * s + b * c], IR = '#3f4b57', ST = '#b7a69a';
    const bx = (a, b, yy, w, h, d, col, o = {}) => { const p = at(a, b); B.box(p[0], yy, p[1], w, h, d, col, { ry: f, ...o }); };
    blobs.push([x, z, 15]);
    const vault = (a, r, len) => { const g = new T.CylinderGeometry(r, r, len, 26, 1, true, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); const p = at(a, -3);
      const g2 = g.clone(); B.raw(g2, B.at(p[0], 2.6, p[1], 1, 1, 1, f), '#5b6b78', { win: 4, seed: a, fuv: [Math.round(Math.PI * r / 1.6) * 1.6, len] });
      for (let i = 0; i <= 8; i++) { const t = new T.TorusGeometry(r + .06, .16, 5, 26, Math.PI), q = at(a, -3 - len / 2 + i * len / 8); B.raw(t, B.at(q[0], 2.6, q[1], 1, 1, 1, f), IR); }
      const e = new T.CircleGeometry(r - .1, 26, 0, Math.PI), q = at(a, -3 + len / 2 - .3); B.raw(e, B.at(q[0], 2.6, q[1], 1, 1, 1, f), '#ffcf8f', { glow: .75 }); for (let i = -3; i <= 3; i++) { const h = Math.sqrt(r * r - (i * r / 4) ** 2), w = at(a + i * r / 4, -3 + len / 2); B.box(w[0], 2.6, w[1], .2, h, .2, IR, { ry: f }); } };
    vault(0, 6.4, 20); vault(-11.2, 4.6, 18); vault(11.2, 4.6, 18);
    bx(0, -3, 0, 33, 2.7, 20, ST, { win: 4 }); bx(0, 8.2, 0, 33, 4.4, 3, ST, { win: 2 }); bx(0, 8.2, 4.4, 33.6, .5, 3.6, '#d9cabd'); bx(0, 8.6, 0, 9, 7, 3.6, ST, { win: 2 }); bx(0, 8.6, 7, 9.6, .5, 4.2, '#d9cabd');
    bx(18.5, 8, 0, 4.2, 15, 4.2, ST, { win: 1 }); bx(18.5, 8, 15, 4.8, .5, 4.8, '#d9cabd'); bx(18.5, 8, 15.5, 4, 3.8, 4, ST); { const p = at(18.5, 8); B.cyl(p[0], 19.3, p[1], 3.1, 0, 4.4, 4, '#44566a', { ry: f + Math.PI / 4 }); for (const [a, b, r] of [[18.5, 10.06, 0], [20.56, 8, Math.PI / 2], [16.44, 8, -Math.PI / 2]]) { const q = at(a, b); B.raw(new T.CircleGeometry(1.5, 24), B.at(q[0], 17.4, q[1], 1, 1, 1, f + r), '#fff0d0', { glow: 1.5 }); } }
     }
  });
  { // the skyline of the animal city
    const g = '#9fd4d9'; { const F = frame(72, -20, .3); F.keep(0, 0, 3); F.sp(0, 0, 7, 2.3, 8, 2.3, g, { win: 4, fuv: [16, 18] }); F.cy(0, 0, 14.4, .3, .04, 2.6, 6, '#fff'); F.gl(0, 0, 17, '#ff8f7a', 2.4); }
    { const F = frame(77.5, -13, 0); F.keep(0, 0, 3); for (let i = 0; i < 5; i++) { F.cy(Math.sin(i * 1.4) * .5, 0, i * 2.2, 2.2 - i * .22, 2.2 - i * .22, 1.9, 18, pick(['#ffd9b0', '#f6b9a0', '#b9d9f0']), { win: 1 }); F.cy(Math.sin(i * 1.4) * .5, 0, i * 2.2 + 1.9, 2.5 - i * .22, 2.5 - i * .22, .3, 18, '#6fb35c'); } F.sp(0, 0, 11.4, .9, .9, .9, '#6fb35c', { seg: 9 }); }
    { const F = frame(58, -19, 0); F.keep(0, 0, 2.6); F.cy(0, 0, 0, .7, 2, 9.5, 14, '#f08a3c', { win: 1 }); F.cy(0, 0, 9.5, 2, 1.5, .5, 14, '#f7a35c'); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; F.sp(Math.cos(t) * .6, Math.sin(t) * .6, 11, .32, 1.5, .32, '#57a84a', { seg: 7, rz: -Math.cos(t) * .4, rx: Math.sin(t) * .4 }); } }   // the carrot tower
  }
  { // desert palace, tents and an oasis
    const S = '#f0d5a0', F = frame(85, 12, -.5); F.keep(0, 0, 6); F.bx(0, 0, 0, 7, 3.6, 5, S, { win: 3 }); F.bx(0, 0, 3.6, 7.4, .3, 5.4, '#fff1d2'); const on = (a, b, y, r, c) => { F.cy(a, b, y, r, r, r * .5, 16, S); F.sp(a, b, y + r * 1.15, r * 1.12, r * 1.05, r * 1.12, c); F.cy(a, b, y + r * 1.9, r * .5, 0, r * 1.2, 12, c); F.gl(a, b, y + r * 3.1, '#ffe0a0', 1.8); };
    on(0, 0, 3.9, 1.8, '#3f9aa6'); for (const q of [-1, 1]) { F.cy(q * 4.2, 1.8, 0, .85, .7, 6.5, 12, S, { win: 1 }); on(q * 4.2, 1.8, 6.5, .75, '#e0a63a'); } F.bx(0, 2.55, 0, 1.8, 2.6, .2, '#5a2c4c', { glow: .1 }); F.gl(0, 3.4, 1.6, '#ffb45e', 5);
    [[73.5, 11.5, '#d9483b'], [77, 16.5, '#3f7fb5'], [89, 1, '#e08a2f']].forEach(([x, z, c]) => { const Q = frame(x, z); Q.keep(0, 0, 1.8); Q.cy(0, 0, 0, 1.5, 1.5, 1.2, 8, '#fff1d8'); Q.cy(0, 0, 1.2, 1.9, 0, 1.7, 8, c); Q.gl(0, 1.6, 1, '#ffb45e', 3); });
    const O = frame(80, 7.4); O.keep(0, 0, 2.6); O.cy(0, 0, .02, 2.3, 2.3, .08, 24, '#46b6c4', { glow: .12 }); for (let i = 0; i < 6; i++) { const t = i * 1.05; plant(B, 'palm', 80 + Math.cos(t) * 2.7, 7.4 + Math.sin(t) * 2.7, rr(1, 1.5)); }
  }
  { // snow corner: a chalet, two igloos, blue ice
    const F = frame(82, -26, -.5); F.keep(0, 0, 3.4); F.bx(0, 0, 0, 4.6, 2.6, 4, '#9a6440', { win: 3 }); F.pr(0, 0, 2.6, 5.8, 2.6, 5, '#fbfdff'); F.pr(0, 0, 2.35, 6.1, 2.6, 4.7, '#7a4a30'); F.bx(1.3, -.6, 3.6, .7, 2, .7, '#8d8a83'); chimneys.push([...F.at(1.3, -.6), 0].slice(0, 0).concat([F.at(1.3, -.6)[0], F.y0 + 5.8, F.at(1.3, -.6)[1]])); F.gl(0, 2.6, 1.2, '#ffb45e', 5);
    for (const [x, z, r] of [[91, -21, 1.7], [89, -29, 1.3]]) { const Q = frame(x, z, -.6); Q.keep(0, 0, r + .4); Q.sp(0, 0, 0, r, r, r, '#f4faff', { half: 1 }); Q.sp(0, r * .95, 0, r * .45, r * .5, r * .5, '#dcebf7', { half: 1 }); Q.gl(0, r * 1.5, .5, '#ffc98a', 3); }
    for (let i = 0; i < 9; i++) { const x = 84 + Math.cos(i * 2.1) * (6 + i % 3 * 2.5), z = -34 + Math.sin(i * 2.1) * 4; if (inland(x, z) < 6) continue; B.cyl(x, gy(x, z), z, rr(.4, .9), 0, rr(1.6, 4.6), 5, '#a9dcf2', { glow: .12, rz: rr(-.2, .2) }); }
  }
  { // jungle ruin: steps, a stone face of leaves and a rope bridge between two tall trees
    const F = frame(63, -31.5, .4); F.keep(0, 0, 4.4); for (let i = 0; i < 5; i++) F.bx(0, 0, i * 1.1, 7.6 - i * 1.4, 1.1, 7.6 - i * 1.4, i % 2 ? '#8f9a78' : '#a2a98a'); F.bx(0, 0, 5.5, 1.8, 1.6, 1.8, '#a2a98a'); F.bx(0, .95, 5.6, .8, 1.1, .1, '#ffb45e', { glow: 1 }); F.bx(0, 3.4, 0, 1.6, .1, 1, '#6d7a55'); for (let i = 0; i < 9; i++) F.bx(0, 3.75 - i * .36, i * .6, 1.5, .62, .4, '#c2c4a4'); F.bx(0, 0, 7.1, 2.2, .3, 2.2, '#6fa857'); F.gl(0, 1.6, 6.2, '#ffb45e', 4);
  }

  /* ---- University Hill: a castle from an old storybook ---- */
  { const F = frame(-45, -52, .28), W1 = '#f1e4cf', W2 = '#dfcfb8', RF = '#4c5fa8', RL = '#7f6bb8', y = -.15; F.keep(0, 0, 12);
    const tw = (a, b, r, h, c = RF, y1 = 0) => { F.cy(a, b, y + y1, r * 1.06, r, h, 14, W1, { win: 1 }); F.cy(a, b, y + y1 + h, r * 1.25, r * 1.25, .45, 14, W2); F.cy(a, b, y + y1 + h + .45, r * 1.42, 0, r * 3.1, 14, c); F.cy(a, b, y + y1 + h + r * 3.1, .05, .05, 1.3, 4, '#e8c878'); F.bx(a + .45, b, y + y1 + h + r * 3.1 + .7, .9, .5, .05, '#e0526b'); F.gl(a, b, y + y1 + h + r * 3.1 + 1.3, '#ffe0a8', 1.8); };
    F.bx(0, -1.5, y, 9, 8.5, 7, W1, { win: 2 }); F.pr(0, -1.5, y + 8.5, 9.8, 4, 7.6, RF); F.bx(0, 3, y, 5, 6.4, 3, W1, { win: 1 }); F.pr(0, 3, y + 6.4, 5.6, 3, 3.4, RL);
    F.bx(-6.4, .5, y, 5, 5.4, 5, W1, { win: 2 }); F.pr(-6.4, .5, y + 5.4, 5.6, 2.6, 5.4, RL, Math.PI / 2); F.bx(6.4, .5, y, 5, 5.4, 5, W1, { win: 2 }); F.pr(6.4, .5, y + 5.4, 5.6, 2.6, 5.4, RL, Math.PI / 2);
    tw(0, -5.4, 2.1, 17); tw(-4.4, -4.6, 1.5, 12.6, RL); tw(4.4, -4.6, 1.5, 14, RL); tw(-9.6, 3.4, 1.4, 7.6); tw(9.6, 3.4, 1.4, 7.6); tw(-2.7, 4.6, .8, 8, RL); tw(2.7, 4.6, .8, 8, RL); tw(-10, -4.4, 1.1, 9); tw(10, -4.4, 1.1, 10.4); tw(6.2, -1.6, .7, 4.5, RF, 7); tw(-1.6, -2, .7, 5, RL, 10);
    for (const q of [-1, 1]) { F.bx(q * 6.4, 4.2, y, 5, 2.6, .7, W2); for (let i = 0; i < 5; i++) F.bx(q * 6.4 - 2 + i, 4.2, y + 2.6, .5, .5, .7, W2); F.bx(q * 10, -.4, y, .7, 2.6, 6.4, W2); }
    const g = F.at(0, 4.56); B.raw(new T.CircleGeometry(1.05, 20), B.at(g[0], F.y0 + y + 5, g[1], 1, 1, 1, F.f), '#ff9fb8', { glow: 1.3 }); F.bx(0, 4.55, y, 1.9, 2.7, .12, '#6d4128'); F.sp(0, 4.55, y + 2.7, .95, .6, .07, '#6d4128', { seg: 10 }); F.gl(0, 5.4, 1.4, '#ffc27a', 7); F.gl(-6, 5, 1.2, '#ffc27a', 5); F.gl(6, 5, 1.2, '#ffc27a', 5); F.gl(0, -5.4, 12, '#ffd9a8', 6);
    for (const [a, b] of [[-3.4, 7.8], [3.4, 7.8], [-6.6, 7], [6.6, 7]]) { const p = F.at(a, b); plant(B, 'cypress', p[0], p[1], .8); }
  }

  /* ---- Harbour of Languages: white houses, blue domes, painted fronts ---- */
  { const WH = '#fffaf0', BL = '#2f74c0';
    [[-24, 70, 3.4, 0], [-28.5, 73.5, 2.8, 1], [-21, 74.8, 2.6, 0], [-25.5, 78.5, 3, 2], [-30.5, 79.5, 2.4, 0], [-21.5, 80.8, 2.2, 1], [-34, 75, 2.6, 0], [-29, 68.5, 2.4, 0], [-17.5, 69.5, 2.6, 2]].forEach(([x, z, h, k], i) => {
      if (pathDist(x, z) < 2.6) return; const F = frame(x, z, .3 + (i % 3) * .12); F.keep(0, 0, 2.6); F.bx(0, 0, 0, 3.8, h, 3.6, WH, { win: 3 }); F.bx(.7, -.6, h, 2.2, 1.6, 2, WH, { win: 3 }); F.bx(-1, 1.84, 0, .8, 1.5, .1, BL); F.bx(0, 0, h, 3.95, .22, 3.75, '#fff');
      if (k === 1) { F.cy(.7, -.6, h + 1.6, 1, 1, .4, 16, WH); F.sp(.7, -.6, h + 2, 1.05, 1, 1.05, BL, { half: 1 }); F.bx(.7, -.6, h + 3, .1, .7, .1, WH); F.bx(.7, -.6, h + 3.35, .4, .1, .1, WH); } if (k === 2) F.sp(-1.7, 1.7, h * .8, .7, .8, .4, '#d9479a', { seg: 8 }); else F.sp(1.5, 1.8, .5, .5, .5, .3, '#e0609f', { seg: 7 }); F.gl(-1, 2.5, 1.2, '#ffd9a0', 3.4);
    });
    const C = ['#f2a65a', '#e8695a', '#f6d36b', '#e98fa0', '#8fc7b0', '#f0b98a', '#6fa8d0']; for (let i = 0; i < 7; i++) { const a = 1.52 - i * .056, r = coast(a) - 13.2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 4.4 + (i * 7 % 4) * .8; if (wetDist(x, z) < 3.5) continue; const F = frame(x, z, Math.PI / 2 - a); F.keep(0, 0, 3); F.bx(0, 0, 0, 4.1, h, 4.4, C[i], { win: 1 }); F.pr(0, 0, h, 4.6, 1.5, 4.8, '#b5563c', i % 2 ? Math.PI / 2 : 0); F.bx(0, 2.5, 1.7, 3, .14, .9, i % 2 ? '#fff' : '#2f74c0'); F.gl(0, 3, 1.1, '#ffc58a', 4); }
    for (let i = 0; i < 6; i++) { const a = 1.86 - i * .115; if (i === 2) continue; const r = coast(a), x = Math.cos(a) * (r + 3), z = Math.sin(a) * (r + 3); B.box(x, -.55, z, 1.1, .2, 8, '#b08a68', { ry: Math.PI / 2 - a }); glow(Math.cos(a) * (r + 6.6), .3, Math.sin(a) * (r + 6.6), '#ffd6a0', 2.6); }
    const la = 1.36, lr = coast(la) + 6, lx = Math.cos(la) * lr, lz = Math.sin(la) * lr; B.raw(new T.IcosahedronGeometry(1, 1), B.at(lx, -.9, lz, 4.6, 1.8, 4.4), '#a39a8c'); for (let i = 0; i < 5; i++) B.cyl(lx, .7 + i * 1.7, lz, 1.5 - i * .14, 1.36 - i * .14, 1.7, 18, i % 2 ? '#e0483f' : '#fff8ee'); B.cyl(lx, 9.2, lz, 1.3, 1.3, .25, 18, '#3a4a60'); B.cyl(lx, 9.45, lz, .66, .66, 1.1, 12, '#fff0c8', { glow: 2.4 }); B.cyl(lx, 10.55, lz, 1, 0, 1.1, 12, '#e0483f'); glow(lx, 10, lz, '#ffeec4', 11); TW.light = { x: lx, y: 10, z: lz };
    // the reef: coral arches and a shell stage for somebody who sings
    const reef = ['#ff7f8f', '#ffa66b', '#c77fe0', '#ff9fc0', '#59c9c0']; for (let i = 0; i < 26; i++) { const a = 1.98 + (i % 13) * .035, r = coast(a) + 6 + (i * 5 % 9), x = Math.cos(a) * r, z = Math.sin(a) * r, c = reef[i % 5], h = rr(1.2, 3); if (i % 3) { for (let k = 0; k < 4; k++) B.tube([[x, -1.4, z], [x + Math.cos(k * 1.6) * .5, h * .4 - 1, z + Math.sin(k * 1.6) * .5], [x + Math.cos(k * 1.6 + .4) * .95, h - 1, z + Math.sin(k * 1.6 + .4) * .95]], .17, c, { n: 5, rs: 5, glow: .22 }); } else B.sph(x, -.9, z, 1.3, .7, 1.1, c, { seg: 9, glow: .14 }); if (i % 4 === 0) glow(x, .6, z, c, 3); }
    { const a = 2.17, r = coast(a) + 9, x = Math.cos(a) * r, z = Math.sin(a) * r; TW.shell = [x, z]; B.raw(new T.IcosahedronGeometry(1, 1), B.at(x, -1, z, 3.4, 1.2, 2.8), '#c9b8a8'); for (let i = -4; i <= 4; i++) B.raw(BLOB, B.at(x + i * .38, .9 + (4 - Math.abs(i)) * .14, z - .9, .3, 1.7 - Math.abs(i) * .12, .32, 0, 0, -i * .17), i % 2 ? '#ffc4d4' : '#ffe3ea', { glow: .15 }); glow(x, 1.4, z + .8, '#ffb9d0', 6); }
    // sheds of light: a small temple above the sea
    { const F = frame(-41, 74, .5); if (pathDist(-41, 74) > 3) { F.keep(0, 0, 3); F.bx(0, 0, 0, 5.4, .4, 3.6, '#efe6d2'); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) F.cy(-2.2 + i * 1.1, q * 1.3, .4, .22, .18, 2.6, 8, '#fff8ea'); F.bx(0, 0, 3, 5.6, .4, 3.8, '#efe6d2'); F.gl(0, 0, .9, '#ffc27a', 5); } }
  }

  /* ---- Velvet Boulevard: old cinemas, a strange hotel, a house on a crooked hill ---- */
  group(DISTRICTS.velvet.x, DISTRICTS.velvet.z, { s: .72, to: [-53, 33], ry: .12 }, () => {
  { const { x, z } = DISTRICTS.velvet, f = .32, c = Math.cos(f), s = Math.sin(f), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    const bx = (a, b, yy, w, h, d, col, o = {}) => { const p = at(a, b); B.box(p[0], yy, p[1], w, h, d, col, { ry: f, ...o }); blobs.push([p[0], p[1], Math.max(w, d) * .62]); };
    const sg = (t, a, y, b, w, h, col, v, r = 0) => { const p = at(a, b); sign(t, p[0], y, p[1], w, h, f + r, col, v); };
    // opera house
    bx(0, -8, 0, 13, 8, 9, '#8f5a5f', { win: 2 }); bx(0, -8, 8, 13.6, .6, 9.6, '#c79a86'); { const p = at(0, -8.4); B.sph(p[0], 8.5, p[1], 5.2, 3.8, 5.2, '#7c3342', { half: 1 }); B.cyl(p[0], 12.1, p[1], .5, .4, 1.4, 8, '#ffd7a0', { glow: 1.5 }); }
    for (let i = 0; i < 7; i++) { const p = at(-5.4 + i * 1.8, -2.8); B.cyl(p[0], 0, p[1], .38, .34, 6, 10, '#d9b7a4'); glow(p[0], .8, p[1] + .6, '#ff9a7a', 3.2); } bx(0, -3, 6, 12.6, 1.1, 1.8, '#c79a86'); bx(0, 0, .02, 2.6, .06, 7, '#b3122e', { glow: .18 });
    sg('THE STAGE', 0, 6.55, -2.04, 7, 1, '#ffd4a8');
    // cinema
    bx(-12.5, 1, 0, 8, 9, 8, '#54414f', { win: 1 }); bx(-12.5, 1, 9, 8.4, .5, 8.4, '#8b6a72'); bx(-12.5, 5.7, 3, 8.6, .9, 2, '#fff0d8', { glow: .95 }); bx(-12.5, 5.1, 9, 1.4, 6.5, 1, '#7a2b3d'); sg('CINEMA', -12.5, 12.2, 5.66, 1.3, 6.2, '#ff5b6e', 1); sg('TONIGHT', -12.5, 3.45, 6.74, 6, .8, '#7a1022');
    // games club
    bx(11.5, 2, 0, 7.4, 7.2, 7.4, '#3b4a43', { win: 1 }); bx(11.5, 2, 7.2, 7.8, .5, 7.8, '#a68a56'); bx(11.5, 5.8, 2.6, 5, .24, 1.6, '#2f7355', { glow: .3 }); sg('GAMES CLUB', 11.5, 6.2, 5.8, 6.4, 1.05, '#ffcf73');
    // the strange hotel: tall, dark, one lit window
    { const p = at(-3.2, 9.5), D = '#2e2733'; bx(-14, -10, 0, 5.6, 17, 5.6, D); for (const [a, b] of [[-2.9, 2.9], [2.9, 2.9], [2.9, -2.9], [-2.9, -2.9]]) { const q = at(-14 + a, -10 + b); B.cyl(q[0], 0, q[1], .9, .9, 18.5, 10, D); B.cyl(q[0], 18.5, q[1], 1.2, 0, 3.6, 10, '#231c28'); }
      const m = at(-14, -10); B.cyl(m[0], 17, m[1], 4.2, 2.6, 3.2, 4, '#231c28', { ry: f + Math.PI / 4 }); B.cyl(m[0], 20.2, m[1], 2.4, 0, 3, 4, '#231c28', { ry: f + Math.PI / 4 });
      for (let r = 0; r < 5; r++) for (let k = -1; k <= 1; k++) bx(-14 + k * 1.35, -7.18, 2.6 + r * 2.9, .6, 1.5, .08, (r === 3 && k === 0) ? '#ff2f2f' : '#171219', { glow: (r === 3 && k === 0) ? 1.7 : 0 });
      sg('HOTEL', -10.3, 11, -6.9, 1.15, 5.4, '#ff3b3b', 1); }
    // small neon houses
    [['#6b4658', '#ff7fb0'], ['#4e5170', '#86d7ff'], ['#74505a', '#ffb45e'], ['#5b4470', '#d59bff']].forEach(([w, n], i) => { const a = 1.5 + i * 4.3, h = 3.6 + (i % 3) * .8; bx(a, 12.6, 0, 3.8, h, 5, w, { win: 1 }); bx(a, 12.6, h, 4.1, .35, 5.3, '#8a6f78'); bx(a, 15.15, 2.2, 3.4, .16, .12, n, { glow: 2.2 }); const p = at(a, 15.9); glow(p[0], 1, p[1], n, 4.6); });
  }
  });
  { // the crooked house
    const F = frame(-72, 43, .55), D = '#5b4f66', R1 = '#3b3148'; F.keep(0, 0, 4.4); F.bx(0, 0, -.6, 5, 5.4, 4.4, D, { win: 2 }); F.pr(0, 0, 4.8, 5.8, 3.2, 5, R1); F.bx(-2.7, 1, -.6, 2.6, 7.6, 2.6, '#665a72', { win: 2, rz: .04 }); F.cy(-2.95, 1, 7, 2.1, 0, 4.4, 4, R1, { ry: Math.PI / 4, rz: .06 }); F.bx(2.4, .8, -.6, 2.4, 4, 3, '#665a72', { win: 1, rz: -.04 }); F.cy(2.3, .8, 3.3, 2, 0, 2.6, 4, R1, { ry: Math.PI / 4 }); F.bx(0, 2.6, 0, 4.4, .16, 1.4, '#7a6d84'); for (const q of [-2, -.7, .7, 2]) F.cy(q, 3.1, 0, .09, .09, 1.7, 5, '#cfc4d6'); F.bx(0, 2.6, 1.7, 4.8, .2, 1.6, R1); F.gl(-2.7, 2.6, 5.6, '#c9ff8a', 4); F.gl(0, 3.4, 1.1, '#ffb45e', 5); F.bx(1.6, -.8, 7, .6, 1.6, .6, '#4a4054'); chimneys.push([F.at(1.6, -.8)[0], F.y0 + 8.8, F.at(1.6, -.8)[1]]);
    for (let i = 0; i < 15; i++) { const t = .2 + i * .16; const p = F.at(Math.cos(t) * 7.4, Math.sin(t) * 7.4), y = gy(p[0], p[1]); B.box(p[0], y, p[1], .12, 1.2, .12, '#2c2634'); B.cyl(p[0], y + 1.2, p[1], .12, 0, .3, 4, '#2c2634'); }
  }
  { const F = frame(-67.5, 24.5, .3); F.keep(0, 0, 4); const N = 16; for (let i = 0; i < N; i++) { const t0 = i / N * TAU; const g = new T.CylinderGeometry(3.4, 3.4, 2.2, 2, 1, true, t0, TAU / N), h = new T.CylinderGeometry(0, 3.9, 3, 2, 1, true, t0, TAU / N), c = i % 2 ? '#fff0da' : '#c0303f'; B.raw(g, B.at(-67.5, F.y0 + 1.1, 24.5), c); B.raw(h, B.at(-67.5, F.y0 + 3.7, 24.5), c); if (i % 2) F.gl(Math.sin(t0) * 3.7, Math.cos(t0) * 3.7, 2.4, '#ffd08a', 2); } F.cy(0, 0, 5, .06, .06, 1.6, 5, '#e8c878'); F.bx(.5, 0, 6, 1, .55, .05, '#ffcf73'); F.gl(0, 3.8, 1.2, '#ff9a6a', 5); }   // the striped tent

  /* ---- Chocolate Quarter: gingerbread, sugar and a tea party ---- */
  { const { x, z } = DISTRICTS.chocolate, W = ['#c98652', '#b87443', '#d99a63', '#e8c79a', '#f4b9c6', '#c3e3c0'], IC = '#fffdf8';
    for (const [r, n, o] of [[8.4, 7, .3], [13.4, 11, 0]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + o, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (pathDist(X, Z) < 2.7 || inland(X, Z) < 10.5) continue; const F = frame(X, Z, Math.atan2(-Math.cos(a), -Math.sin(a))), h = rr(2.2, 3.4), rf = pick(['#7a4326', '#e0607f', '#6b3a2c', '#e88f5a']); F.keep(0, 0, 2.2);
      F.bx(0, 0, 0, 3, h, 2.8, pick(W), { win: 3 }); F.pr(0, 0, h - .12, 3.9, 2.35, 3.3, IC); F.pr(0, 0, h + .05, 3.7, 2.3, 3.5, rf); F.bx(.85, -.4, h + .7, .5, 1.7, .5, '#fff3e0'); F.bx(.85, -.4, h + 2.4, .62, .2, .62, IC); if (i % 2) chimneys.push([F.at(.85, -.4)[0], F.y0 + h + 2.8, F.at(.85, -.4)[1]]); for (let k = -3; k <= 3; k++) F.sp(k * .55, 1.78, h + (3 - Math.abs(k)) * .37 + .1, .14, .14, .14, pick(['#ff6fa8', '#ffd24f', '#7fc9f0', '#8fd06a']), { seg: 6, glow: .25 }); F.gl(0, 2, 1, '#ffb064', 3.4); }
    const cane = (X, Z, s) => { const y = gy(X, Z); for (let i = 0; i < 6; i++) B.cyl(X, y + i * .34 * s, Z, .13 * s, .13 * s, .34 * s, 7, i % 2 ? '#fff' : '#e0384a'); const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI; p.push([X + (.4 - Math.cos(t) * .4) * s, y + (2.04 + Math.sin(t) * .45) * s, Z]); } B.tube(p, .13 * s, '#e0384a', { n: 8, rs: 6 }); };
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .15; if (pathDist(x + Math.cos(a) * 5.6, z + Math.sin(a) * 5.6) > 1.6) cane(x + Math.cos(a) * 5.6, z + Math.sin(a) * 5.6, 1.1); }
    const y = gy(x, z); B.cyl(x, y, z, 2.6, 2.6, .5, 24, '#ffd9e0'); B.cyl(x, y + .4, z, 2.3, 2.3, .16, 24, '#6b3a22'); B.cyl(x, y + .5, z, .4, .3, 1.8, 10, '#7a4326'); B.cyl(x, y + 1.7, z, 1.3, 1, .3, 16, '#7a4326'); B.cyl(x, y + 2, z, .25, .2, 1, 10, '#7a4326'); B.cyl(x, y + 2.9, z, .8, .6, .24, 14, '#7a4326'); glow(x, y + 3.3, z, '#ffc79a', 5);
    // cups big enough to sit in
    const cup = (X, Z, s, c) => { const F = frame(X, Z); F.keep(0, 0, 1.6 * s); F.cy(0, 0, 0, 1.7 * s, 1.5 * s, .16 * s, 20, '#fff'); F.cy(0, 0, .16 * s, .7 * s, 1.15 * s, 1.3 * s, 20, c); F.cy(0, 0, 1.36 * s, 1.05 * s, 1.05 * s, .14 * s, 20, '#8a5230'); B.raw(new T.TorusGeometry(.42 * s, .11 * s, 6, 14), B.at(X + 1.2 * s, F.y0 + .85 * s, Z), c); };
    cup(-62.5, -14.5, 1.05, '#ffb9cf'); cup(-61, -11, .8, '#a9dcd0'); cup(-65.5, -17.5, .85, '#ffe08a'); { const F = frame(-59.5, -15.5, .8); F.keep(0, 0, 2); F.sp(0, 0, 1.3, 1.4, 1.25, 1.4, '#fff4f7'); F.cy(0, 0, 2.3, .8, .7, .3, 16, '#ffb9cf'); F.sp(0, 0, 2.8, .25, .25, .25, '#e8c878', { seg: 8 }); B.raw(new T.TorusGeometry(.7, .16, 6, 14), B.at(...[F.at(-1.4, 0)[0], F.y0 + 1.4, F.at(-1.4, 0)[1]], 1, 1, 1, .8), '#ffb9cf'); F.cy(1.6, 0, .9, .3, .18, 1.4, 8, '#ffb9cf', { rz: -.7 }); }
  }

  /* ---- Rio Mega Park ---- */
  const PK = { x: 47, z: 41 }; let wheelC;
  const parkTf = group(PK.x, PK.z, { s: .84, to: [48, 43] }, () => {
  { const { x, z } = PK; blobs.push([x + 6, z - 8, 7]);
    B.cyl(x + 6, 0, z - 8, 6.4, 6, 1.1, 32, '#c9a98c'); B.cyl(x + 6, 1.1, z - 8, 5, 4.8, .7, 32, '#e8d2b4'); addCat(B, x + 6, 1.8, z - 8, 3.7, .12); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; glow(x + 6 + Math.cos(a) * 5.7, 1.5, z - 8 + Math.sin(a) * 5.7, i % 2 ? '#ff9a4a' : '#fff0dc', 2.4); }
    wheelC = [x - 9, 11.6, z - 4];
    for (const q of [-1, 1]) for (const l of [-1, 1]) B.tube([[wheelC[0] + l * 5, 0, wheelC[2] + q * 2.6], [wheelC[0], wheelC[1], wheelC[2] + q * 1.3]], .3, '#e7d8c8', { n: 2 }); B.cyl(wheelC[0], wheelC[1] - 2, wheelC[2], .9, .9, 4, 14, '#ffb060', { rx: Math.PI / 2, glow: .7 });
    // golden gate towards the ring road
    const gx = x - 15.5, gz = z + 12, gy = -.62; const gp = (a) => [gx + a * Math.cos(gy), gz - a * Math.sin(gy)];
    for (const q of [-1, 1]) { const p = gp(q * 4.2); B.box(p[0], 0, p[1], 1.8, 6.4, 1.8, '#c98a3c', { ry: gy }); B.box(p[0], 6.4, p[1], 2.3, .5, 2.3, '#f0c878', { ry: gy }); addCat(B, p[0], 6.9, p[1], .72, gy); } { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; const q = gp(-Math.cos(a) * 3.6); p.push([q[0], 4.2 + Math.sin(a) * 3.8, q[1]]); if (i % 2) glow(q[0], 4.2 + Math.sin(a) * 4.3, q[1], '#ffc56a', 2.6); } B.tube(p, .34, '#f0b85c', { glow: .4 }); }
    const gs = gp(0); sign('RIO ESTATE', gs[0], 9.3, gs[1], 6.6, 1.3, gy, '#ffb35a');
    // coaster
    const tr = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; tr.push([x + 7 + Math.cos(a) * 12.5 + Math.cos(a * 2) * 2, 3 + 2.6 * Math.sin(a * 3) + 2.2 * Math.sin(a + 1), z + 9.5 + Math.sin(a) * 6.6]); } TW.track = tr;
    B.tube(tr, .17, '#ff8a3c', { closed: 1, n: 220, glow: .5 }); B.tube(tr.map(p => [p[0], p[1] - .55, p[2]]), .1, '#fff0dc', { closed: 1, n: 220 }); tr.forEach((p, i) => { if (i % 2) return; B.cyl(p[0], 0, p[2], .11, .11, Math.max(.1, p[1] - .5), 5, '#e7d8c8'); });
    // fountain, tents, trees, strings of lights
    B.cyl(x - 4, 0, z + 9, 3, 3, .5, 24, '#b9a898'); B.cyl(x - 4, .35, z + 9, 2.7, 2.7, .2, 24, '#7fd0e6', { glow: .35 }); B.cyl(x - 4, .5, z + 9, .35, .2, 2, 8, '#d9cbbd'); glow(x - 4, 2.6, z + 9, '#bfeaff', 5);
    [[-17, 1], [-14, -13], [17, -1], [12, 20], [-4, 18]].forEach(([a, b], i) => { B.cyl(x + a, 0, z + b, 1.9, 1.9, 1.9, 10, '#fff1e2', { glow: .12 }); B.cyl(x + a, 1.9, z + b, 2.4, 0, 2.3, 10, i % 2 ? '#e8742c' : '#c8452f'); glow(x + a, 4.4, z + b, '#ffd08a', 2.6); });
    for (const [a, b] of [[[-15, 12], [-4, 9]], [[-4, 9], [6, -1]], [[-14, -13], [6, -8]], [[17, -1], [6, -1]]]) for (let i = 0; i <= 12; i++) { const t = i / 12; glow(x + lerp(a[0], b[0], t), 4 - Math.sin(t * Math.PI) * 1.3, z + lerp(a[1], b[1], t), i % 2 ? '#ffb05a' : '#fff0dc', 1.6); } }
  });
  { const c = parkTf(wheelC); TW.wheel = { p: c, s: .84 }; TW.track = TW.track.map(parkTf); }
  { // the lookout rock over the dry grass
    const x = 80, z = 31, y = gy(x, z), c = '#c9905c'; keep.push([x, z, 5]); B.raw(new T.IcosahedronGeometry(1, 1), B.at(x + 1.6, y + .8, z - .6, 4, 3, 3.4, .4), c); B.raw(new T.IcosahedronGeometry(1, 1), B.at(x + 1.2, y + 3, z - .8, 2.6, 2.6, 2.4, 1), '#b87f4e'); B.raw(new T.BoxGeometry(8, 1.1, 2.6).translate(-2.6, 0, 0), B.at(x + 1, y + 4.7, z - .4, 1, 1, 1, .5, 0, -.24), '#d9a066'); for (let i = 0; i < 6; i++) plant(B, 'rock', x + Math.cos(i * 1.1) * 5.2, z + Math.sin(i * 1.1) * 4.6, rr(.7, 1.4), { c: '#b8824f' });
  }

  /* ---- Memory Gardens: glass, bamboo and blossom ---- */
  group(DISTRICTS.gardens.x, DISTRICTS.gardens.z, { s: .74 }, () => {
  /* ---- Memory Gardens ---- */
  { const { x, z } = DISTRICTS.gardens, G = '#8fb3b0', F = '#dfe9e4'; blobs.push([x, z, 9]);
    B.cyl(x, 0, z, 9.6, 9.4, .7, 36, '#b9b4ad');
    const dome = (dx, dz, r, y) => { B.cyl(x + dx, y, z + dz, r, r, r * .55, 30, G, { win: 4, seed: 3 }); B.sph(x + dx, y + r * .55, z + dz, r, r * .92, r, G, { half: 1, win: 4, fuv: [Math.round(TAU * r / 1.6) * 1.6, r * 1.6] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, p = []; for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI / 2; p.push([x + dx + Math.cos(a) * Math.cos(t) * r * 1.01, y + r * .55 + Math.sin(t) * r * .93, z + dz + Math.sin(a) * Math.cos(t) * r * 1.01]); } B.tube(p, .1, F, { n: 10, rs: 4 }); } B.cyl(x + dx, y + r * .52, z + dz, r + .15, r + .15, .25, 30, F); B.cyl(x + dx, y + r * 1.46, z + dz, .7, .6, 1, 10, F); B.cyl(x + dx, y + r * 1.46 + 1, z + dz, .8, 0, 1.4, 10, F); glow(x + dx, y + r * .7, z + dz, '#ffcf9a', r * 3.4); };
    dome(0, 0, 6.4, .7); dome(-9.5, 3.5, 3.4, 0); dome(9.5, 3.5, 3.4, 0);
    for (const q of [-1, 1]) B.box(x + q * 6.4, .1, z + 2.6, 4, 2.4, 2.6, G, { ry: -q * .36, win: 4 });
  }
  });
  { // a pagoda in the bamboo
    const F = frame(55, -60, -.3), R1 = '#b8433a'; F.keep(0, 0, 4); F.bx(0, 0, 0, 6, .6, 6, '#cfc4b2'); for (let i = 0; i < 4; i++) { const w = 3.9 - i * .62, y = .6 + i * 2.5; F.bx(0, 0, y, w, 1.8, w, '#f6e6cc', { win: 3 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { F.cy(a * w * .56, b * w * .56, y, .12, .12, 1.9, 6, R1); F.gl(a * w * .8, b * w * .8, y + 1.5, '#ff8a5a', 1.8); } F.cy(0, 0, y + 1.75, w * 1.12, w * .5, .85, 4, '#3f7a6c', { ry: Math.PI / 4 }); F.cy(0, 0, y + 1.6, w * 1.16, w * 1.12, .18, 4, R1, { ry: Math.PI / 4 }); } F.cy(0, 0, 10.6, .2, .03, 1.8, 6, '#e8c878'); F.gl(0, 3.6, 1.4, '#ffb45e', 5);
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 4.8 + (i % 7) * .85, x = 56 + Math.cos(a) * r, z = -62 + Math.sin(a) * r * .8; if (inland(x, z) > 10 && pathDist(x, z) > 2.2) plant(B, 'bamboo', x, z, rr(.8, 1.15)); }
    // red gate
    const G = frame(47.5, -53, .7); G.keep(0, 0, 1.6); for (const q of [-1, 1]) G.cy(q * 1.6, 0, 0, .2, .17, 3.4, 8, R1); G.bx(0, 0, 3.4, 4.6, .34, .5, R1); G.bx(0, 0, 3.74, 5, .2, .6, '#3b3a40'); G.bx(0, 0, 2.6, 3.4, .24, .3, R1); G.gl(0, .4, 2.4, '#ff8a5a', 3);
  }
  { // two hedges cut like a panda and a bear, back to back
    const F = frame(27.5, -57, .35); F.keep(0, 0, 3.4); const beast = (q, c, c2) => { const A = q * 1.35; F.sp(A, 0, 1.4, 1.35, 1.5, 1.2, c); F.sp(A, .1, 3.35, 1.12, 1, 1, c); for (const e of [-1, 1]) { F.sp(A + e * .78, 0, 4.15, .38, .38, .3, c2, { seg: 9 }); F.sp(A + e * .7, .95, .5, .42, .38, .6, c2, { seg: 9 }); F.sp(A + e * 1.02, .55, 1.9, .3, .7, .4, c2, { seg: 9 }); F.sp(A + e * .4, .98, 3.45, .1, .13, .06, '#1d1a18', { seg: 7 }); } F.sp(A, 1.05, 3.1, .3, .22, .14, q < 0 ? '#fff' : '#f3dcc0', { seg: 8 }); F.sp(A, 1.2, 3.18, .1, .07, .05, '#1d1a18', { seg: 6 }); };
    beast(-1, '#f4f5ee', '#2f3b34'); beast(1, '#a4683e', '#875231'); F.cy(0, 0, 0, 3.6, 3.5, .3, 24, '#5fa54a'); F.gl(0, 2.6, .8, '#ffd9a0', 6); for (let i = 0; i < 14; i++) { const t = i / 14 * TAU, p = F.at(Math.cos(t) * 3.7, Math.sin(t) * 3.7); plant(B, 'flower', p[0], p[1], .8); }
  }
  { // the big tree
    const fx = 49.5, fz = -43.5, y = gy(fx, fz); keep.push([fx, fz, 4]); for (let i = 0; i < 7; i++) B.cyl(fx, y + 1 + i * 1.55, fz, 4 - i * .52, .3, 2.8, 14, i % 2 ? '#2c6b48' : '#337a50', { win: LEAF }); B.cyl(fx, y, fz, .6, .5, 1.4, 8, '#5a3d2e');
    if (xmas) { for (let i = 0; i < 110; i++) { const t = i / 110, a = t * 38, r = 4 * (1 - t) + .25; glow(fx + Math.cos(a) * r, y + 1.6 + t * 10.8, fz + Math.sin(a) * r, pick(['#ffcf7d', '#ff6a5a', '#ffe9c4', '#7fd3ff', '#8dff9a']), 1.8); if (i % 4 === 0) B.sph(fx + Math.cos(a) * r, y + 1.6 + t * 10.8, fz + Math.sin(a) * r, .22, .22, .22, pick(['#e0384a', '#3f7fd0', '#fff', '#3fae5a']), { seg: 7, glow: .3 }); } B.raw(new T.OctahedronGeometry(.85), B.at(fx, y + 13.1, fz, .8, 1.3, .8), '#ffe2a0', { glow: 2.4 }); glow(fx, y + 13.1, fz, '#ffdf9a', 9); for (let i = 0; i < 7; i++) { const a = i * .9, p = [fx + Math.cos(a) * 4.2, fz + Math.sin(a) * 4.2]; B.box(p[0], gy(...p), p[1], .9, .7, .9, pick(['#e0384a', '#3f7fd0', '#fff', '#3fae5a']), { ry: a }); B.box(p[0], gy(...p), p[1], .94, .74, .2, '#ffe2a0', { ry: a }); } }
  }

  /* ---- between the worlds ---- */
  const fields = [{ x: -37, z: 67, w: 11, h: 8, ry: .4, soil: '#7a8a5a', c: ['#9a78d6', '#b08ce6'], s: .36 }, { x: 14, z: 71, w: 9, h: 8, ry: -.2, soil: '#7f8a3c', c: ['#ffc62e', '#ffb41f'], s: .42, tall: 1 }, { x: -72, z: 13.5, w: 9, h: 6, ry: .2, soil: '#8a6a44', c: ['#f0852c', '#e06a1f'], s: .5, low: 1 }, { x: 65, z: -46, w: 12, h: 9, ry: .75, soil: '#6fa04c', c: ['#ff5f7a', '#ffd24a', '#ff9fc4', '#fff'], s: .3 }];
  for (const f of fields) { const F = frame(f.x, f.z, f.ry); f.i = keep.length; let row = 0; for (let b = -f.h / 2 + .7; b < f.h / 2 - .3; b += 1.05, row++) for (let a = -f.w / 2 + .6; a < f.w / 2 - .3; a += f.low ? 1.5 : .62) { const p = F.at(a + rr(-.1, .1), b), y = gy(p[0], p[1]), c = f.c[row % f.c.length]; if (f.low) { B.raw(BLOB, B.at(p[0], y + .28, p[1], f.s, f.s * .78, f.s), c); B.cyl(p[0], y + .6, p[1], .06, .05, .2, 4, '#4c7a35'); } else { const h = f.tall ? 1.1 : .45; B.cyl(p[0], y, p[1], .05, .05, h, 4, '#5a9a45', { win: LEAF }); B.raw(BLOB, B.at(p[0], y + h, p[1], f.s * .7, f.s * (f.tall ? .3 : 1), f.s * .7, 0, f.tall ? 1 : 0), c, { win: LEAF }); } } }
  // the water mill, the lonely diner in the pines, a windmill on the hill
  { const F = frame(-1.6, -35, .2, .5); F.keep(0, 0, 3); F.bx(0, 0, 0, 4, 2.8, 3.6, '#f3e6cd', { win: 3 }); F.pr(0, 0, 2.8, 4.8, 2.4, 4.2, '#a8603c'); for (const a of [-1.9, 0, 1.9]) F.bx(a, 1.83, 0, .16, 2.8, .06, '#7a4f35'); B.raw(new T.TorusGeometry(1.7, .16, 5, 18).rotateY(Math.PI / 2), B.at(F.at(-2.6, 0)[0], 1.2, F.at(-2.6, 0)[1], 1, 1, 1, .2), '#7a4f35'); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; F.bx(-2.6, Math.cos(t) * 1.6, .5 + Math.sin(t) * 1.6, .9, .4, .1, '#8f6242'); } F.gl(0, 2.6, 1.1, '#ffc27a', 4.5); }
  { const F = frame(-20, -58, .1); F.keep(0, 0, 3.6); F.bx(0, 0, 0, 7, 2.6, 3.4, '#c9d3d6', { win: 4 }); F.bx(0, 0, 2.6, 7.4, .3, 3.8, '#d9483b'); F.bx(0, 1.75, .5, 7.1, .22, .1, '#d9483b', { glow: .4 }); F.cy(3, 1.4, 2.8, .1, .1, 2.4, 6, '#8d8a83'); const p = F.at(1.8, 1.5); sign('DINER', p[0], F.y0 + 4.4, p[1], 4.2, 1.2, .1, '#ff6a7a'); F.gl(0, 2.6, 1.2, '#ffd9a8', 7); }
  const mills = [[-36, 80.5, .7], [92, 19, -.7]].filter(q => inland(q[0], q[1]) > 4).map(([x, z, f]) => { const F = frame(x, z, f); F.keep(0, 0, 2); F.cy(0, 0, 0, 1.7, 1.3, 4.2, 14, '#fffaf0', { win: 1 }); F.cy(0, 0, 4.2, 1.6, 0, 1.6, 14, '#8a5d43'); const p = F.at(0, 1.6); return [p[0], F.y0 + 4.3, p[1], f]; });
  // the mountain: rocks and a waterfall into the river's spring
  { const top = [-7, -72], p = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = lerp(top[0], riverX(-63) - .3, t), z = lerp(top[1], -63, t); p.push([x, Math.max(-.8, gy(x, z) + .25), z]); } for (const o of [-.7, 0, .7]) B.tube(p.map(q => [q[0] + o, q[1], q[2]]), .55, '#c4ecfa', { n: 24, rs: 5, glow: .4 }); glow(p[8][0], .6, p[8][2], '#d5f3ff', 9); for (let i = 0; i < 16; i++) { const a = rr(0, TAU), r = rr(5, 13), x = PEAK.x + Math.cos(a) * r, z = PEAK.z + Math.sin(a) * r; if (inland(x, z) > 4 && wetDist(x, z) > 1) plant(B, 'rock', x, z, rr(.8, 2), { c: '#8b8880' }); } }

  /* bridges, wherever a path meets the river */
  const bridge = (z, w = 3) => {
    const x = riverX(z), hw = riverW(z) + 2.6, p = [], y0 = .5; for (let i = 0; i <= 10; i++) { const t = i / 10 * 2 - 1; p.push([x + t * hw, y0 + 1.35 * (1 - t * t), z]); }
    for (let i = 0; i < 10; i++) { const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); B.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .3, z, l + .1, .35, w, '#e2cfb0', { rz: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    for (const s of [-1, 1]) { B.tube(p.map(a => [a[0], a[1] + .7, z + s * w / 2]), .1, '#c0503f', { n: 14, rs: 5 }); for (const i of [0, 2, 4, 6, 8, 10]) { B.cyl(p[i][0], p[i][1] - .1, z + s * w / 2, .1, .1, .85, 5, '#c0503f'); glow(p[i][0], p[i][1] + 1, z + s * w / 2, '#ffc98a', 2); } }
  };
  const bridges = [[-49.8, 3], [-28.7, 3.2], [28.6, 3.2], [62.6, 3], [87.6, 2.6]]; bridges.forEach(b => bridge(...b));
  const deck = (x, z) => { const h = gy(x, z); if (h > .4) return h; for (const [bz] of bridges) if (Math.abs(z - bz) < 4) { const t = (x - riverX(bz)) / (riverW(bz) + 2.6); if (Math.abs(t) < 1) return .5 + 1.35 * (1 - t * t); } return Math.max(h, .4); };

  /* the little railway round the park */
  { const p = []; for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, x = Math.cos(a) * RAIL, z = Math.sin(a) * RAIL; p.push([x, 2.7, z]); if (i % 3 === 0 && wetDist(x, z) > .5 && pathDist(x, z) > 1.7) { B.box(x, 0, z, .9, 2.6, .9, '#c9b69a', { ry: -a }); } } B.tube(p, .55, '#d9c8ac', { closed: 1, n: 180, rs: 6 }); for (const o of [-.35, .35]) B.tube(p.map((q, i) => { const a = i / 120 * TAU; return [Math.cos(a) * (RAIL + o), 3.28, Math.sin(a) * (RAIL + o)]; }), .06, '#7a6a5e', { closed: 1, n: 180, rs: 4 }); }

  /* lamps along the paths and strings of light at the water */
  for (let i = 0; i < 30; i++) { const a = (i + .5) / 30 * TAU, x = Math.cos(a) * (RING + 1.9), z = Math.sin(a) * (RING + 1.9); if (wetDist(x, z) > 2) lampAt(x, z); }
  for (let i = 0; i < 74; i++) { const a = i / 74 * TAU, r = coast(a) - 6.5, x = Math.cos(a) * r, z = Math.sin(a) * r; if (wetDist(x, z) > 2) lampAt(x, z, 1.5); }

  /* plants everywhere else: near a border both neighbours grow */
  const free = (x, z, m) => pathDist(x, z) > 1.7 + m && wetDist(x, z) > 1.9 && Math.abs(Math.hypot(x, z) - RAIL) > 1.7 && !keep.some(k => Math.hypot(x - k[0], z - k[1]) < k[2] + m) && !fields.some(f => Math.hypot(x - f.x, z - f.z) < Math.max(f.w, f.h) * .62);
  const step = thin ? 3.6 : 2.7; for (let gx = -104; gx < 104; gx += step) for (let gz = -104; gz < 104; gz += step) {
    const x = gx + rr(-1.3, 1.3), z = gz + rr(-1.3, 1.3), d = inland(x, z); if (d < 5.2 || !free(x, z, .7)) continue; const k = kindAt(x, z); if (k === 'peak' && height(x, z) > 9) continue;
    const wood = noise(x * .07 + 20, z * .07 + 5), p = { forest: .95, jungle: .95, blossom: .7, autumn: .72, candy: .62, snow: .6, desert: .22, savanna: .2, park: .5, island: .5, city: .5 }[k] || .62; if (rnd() > p * sm(.2, .46, wood) + .1) continue;
    const front = z > 45 && k !== 'island' ? .85 : 1; let q = pick(GROW[k]); if (d < 8 && !['snowfir', 'fir'].includes(q) && rnd() < .5) q = k === 'desert' || k === 'park' || k === 'island' ? 'palm' : q; plant(green, q, x, z, rr(.78, 1.3) * front); if (rnd() < .12) glow(x, height(x, z) + rr(1.4, 3), z, pick(['#ffd9a0', '#ffb7a8', '#fff0c0', '#ffc27a']), 1.6);
  }
  return { B, green, lights, lamps, keep, signs, chimneys, fields, mills, TW, deck };
}

/* ---------- the small discoveries: three in every world ---------- */
const mk = f => { const b = new Builder(); f(b); return b.geo(); };
export const FINDS = [
  ['sofa', 'towers', 17.2, 21.5, b => { b.box(0, 0, 0, 3, .9, 1.3, '#e0702e'); b.box(0, .5, -.6, 3.2, 1.2, .45, '#e0702e'); for (const q of [-1, 1]) b.box(q * 1.5, 0, 0, .5, 1.2, 1.4, '#c95f22'); b.box(0, .9, .1, 1.2, .16, .9, '#f08a4a'); b.cyl(2.3, 0, .2, .07, .05, 2.6, 5, '#4a3f3a'); b.cyl(2.3, 2.5, .2, .55, .3, .6, 10, '#ffe2a0', { glow: .9 }); }],
  ['taxi', 'towers', -8, 25.4, b => { b.box(0, .35, 0, 3, .8, 1.5, '#ffc62e'); b.box(-.1, 1.1, 0, 1.7, .7, 1.35, '#ffc62e'); b.box(-.1, 1.2, 0, 1.74, .45, 1.2, '#2c3a48'); b.box(-.1, 1.8, 0, .7, .25, .4, '#fff', { glow: .8 }); for (const x of [-.95, .95]) for (const z of [-.75, .75]) b.cyl(x, .1, z - .12, .36, .36, .24, 12, '#222', { rx: Math.PI / 2 }); }],
  ['swan', 'towers', 2.4, 9, b => { b.sph(0, .2, 0, 1.6, .7, .95, '#fff'); b.tube([[1.2, .4, 0], [1.7, 1.2, 0], [1.4, 2, 0], [1.75, 2.4, 0]], .2, '#fff', { n: 14 }); b.sph(1.8, 2.42, 0, .34, .28, .26, '#fff', { seg: 9 }); b.cyl(2.12, 2.24, 0, .13, 0, .5, 6, '#f08a3c', { rz: -1.5 }); b.sph(-.9, .8, 0, .9, .5, .7, '#fff', { seg: 9 }); }, -.95],
  ['snail', 'station', 55.5, 1.5, b => { b.box(0, 0, -.5, 2.4, 2.2, .4, '#8a5d43'); b.box(0, 1, -.28, 1.5, .8, .1, '#ffe2a0', { glow: .8 }); b.box(0, 2.2, -.4, 2.8, .3, .9, '#c0303f'); b.sph(0, .28, .8, .95, .24, .34, '#d9b48a', { seg: 9 }); b.sph(-.15, .85, .8, .62, .62, .42, '#c9784a', { seg: 11 }); b.sph(.85, .55, .8, .22, .3, .2, '#d9b48a', { seg: 8 }); }],
  ['penguin', 'station', 86.5, -17, b => { b.sph(0, .9, 0, .62, .9, .55, '#2c3a48'); b.sph(0, .85, .2, .46, .72, .42, '#fff'); b.sph(0, 1.85, 0, .45, .42, .42, '#2c3a48', { seg: 11 }); b.cyl(0, 1.7, .5, .12, 0, .35, 6, '#f08a3c', { rx: 1.5 }); for (const q of [-1, 1]) b.sph(q * .17, 1.95, .38, .06, .07, .04, '#fff', { seg: 6 }); b.cyl(.9, 0, 0, .05, .05, 2.9, 5, '#fff'); b.cyl(.9, 2.5, 0, 1.4, 0, .7, 10, '#ff6fa8'); }],
  ['carpet', 'station', 73.6, 2.1, b => { for (let i = 0; i < 9; i++) { b.box(-1.4 + i * .35, 1 + Math.sin(i * .9) * .16, 0, .38, .1, 1.8, i % 2 ? '#c0303f' : '#e8a63a'); } for (const x of [-1.6, 1.6]) for (const z of [-.8, 0, .8]) b.cyl(x, .8, z, .06, .1, .3, 5, '#ffe2a0', { glow: .5 }); b.cyl(0, 1.2, 0, .3, .2, .25, 10, '#e8c878'); b.sph(0, 1.6, 0, .32, .24, .2, '#e8c878', { seg: 9 }); b.cyl(.35, 1.55, 0, .1, .04, .45, 6, '#e8c878', { rz: -1.1 }); }],
  ['rose', 'university', -39.4, -40.2, b => { b.cyl(0, 0, 0, .95, .9, .3, 18, '#8a5d43'); b.raw(new T.TorusGeometry(.8, .05, 5, 22).rotateX(Math.PI / 2), b.at(0, .34, 0), '#e8c878', { glow: .4 }); b.tube([[0, .3, 0], [.1, .9, 0], [0, 1.4, 0]], .05, '#3f8a4c', { n: 8 }); b.sph(0, 1.55, 0, .28, .3, .28, '#ff3f5f', { seg: 9, glow: .9 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = []; for (let k = 0; k <= 6; k++) { const t = k / 6 * Math.PI / 2; p.push([Math.cos(a) * Math.cos(t) * .8, .9 + Math.sin(t) * 1.3, Math.sin(a) * Math.cos(t) * .8]); } b.tube([[Math.cos(a) * .8, .3, Math.sin(a) * .8], ...p], .025, '#dff3ff', { n: 10, rs: 4, glow: .4 }); } }],
  ['pen', 'university', -27, -27.6, b => { b.raw(new T.IcosahedronGeometry(1.2, 1), b.at(0, .4, 0, 1.1, .8, 1), '#9a958c'); b.cyl(0, 1.1, 0, .2, .2, 1.7, 10, '#d9283a', { rz: .12 }); b.cyl(-.12, .75, 0, .05, .2, .5, 8, '#e8c878', { rz: .12 }); b.cyl(-.21, 2.7, 0, .22, .18, .35, 10, '#8f1826', { rz: .12 }); b.box(-.02, 2, .2, .1, 1, .06, '#e8c878', { rz: .12 }); }],
  ['owl', 'university', -56.5, -42.5, b => { [['#7a2130', 0], ['#2c4a63', .35], ['#e8c878', .7]].forEach(([c, y], i) => { b.box(0, y, 0, 1.9 - i * .2, .34, 1.4, c, { ry: i * .3 }); b.box(.05, y + .06, .05, 1.88 - i * .2, .22, 1.38, '#fff6e6', { ry: i * .3 }); }); b.sph(0, 1.75, 0, .58, .75, .52, '#8a6242'); b.sph(0, 1.65, .22, .38, .5, .36, '#e8cfa6', { seg: 9 }); for (const q of [-1, 1]) { b.sph(q * .22, 2.1, .42, .19, .19, .08, '#fff', { seg: 9 }); b.sph(q * .22, 2.1, .5, .08, .09, .04, '#1d1a18', { seg: 7 }); b.raw(new T.TorusGeometry(.22, .035, 5, 14), b.at(q * .22, 2.1, .5), '#1d1a18'); b.cyl(q * .34, 2.35, 0, .14, 0, .35, 5, '#8a6242'); } }],
  ['crab', 'harbour', 0, 0, b => { b.sph(0, .55, 0, .75, .5, .55, '#e0382c'); for (const q of [-1, 1]) { b.cyl(q * .25, .9, .25, .05, .05, .35, 5, '#e0382c'); b.sph(q * .25, 1.32, .25, .14, .16, .14, '#fff', { seg: 8 }); b.sph(q * .25, 1.32, .37, .06, .08, .04, '#1d1a18', { seg: 6 }); b.tube([[q * .6, .6, .1], [q * 1.1, .9, .2], [q * 1.15, 1.35, .2]], .1, '#e0382c', { n: 8 }); b.sph(q * 1.18, 1.6, .2, .26, .32, .16, '#f0523f', { seg: 9 }); for (let i = 0; i < 3; i++) b.tube([[q * .5, .4, -.2 + i * .25], [q * 1, .45, -.3 + i * .3], [q * 1.15, 0, -.35 + i * .35]], .06, '#c02c22', { n: 6, rs: 4 }); } b.cyl(1.3, 1.6, .2, .03, .02, .9, 4, '#fff', { rz: -.5 }); }, 1],
  ['bottle', 'harbour', -12, 82.5, b => { b.cyl(0, .3, 0, .42, .42, 1.3, 14, '#7fc9b0', { rz: 1.3, glow: .15 }); b.cyl(-1.05, .55, 0, .28, .13, .5, 12, '#7fc9b0', { rz: 1.3, glow: .15 }); b.cyl(-1.45, .66, 0, .12, .12, .25, 8, '#a8743f', { rz: 1.3 }); b.cyl(-.2, .42, .1, .2, .2, .9, 10, '#fff3d0', { rz: 1.3, glow: .3 }); b.sph(.9, .15, .8, .3, .16, .3, '#ffb9c8', { seg: 7 }); b.sph(.4, .12, 1, .2, .14, .2, '#fff', { seg: 7 }); }],
  ['chest', 'harbour', 6.6, 75.5, b => { b.box(0, 0, 0, 1.9, .9, 1.2, '#8a5a34'); b.cyl(0, .55, -.65, .62, .62, 1.9, 14, '#8a5a34', { rz: Math.PI / 2, rx: .1 }); for (const q of [-.7, .7]) b.box(q, -.02, .02, .2, .96, 1.24, '#e8c878'); for (let i = 0; i < 6; i++) { const x = -.7 + i * .28; b.box(x, .8, .1, .08, 1 + (i % 3) * .25, .05, '#dfe6ea', { rz: (i - 2.5) * .12, glow: .2 }); for (const q of [-1, 0, 1]) b.box(x + q * .08 - (i - 2.5) * .12, 1.7 + (i % 3) * .25, .1, .035, .4, .04, '#dfe6ea', { rz: (i - 2.5) * .12, glow: .2 }); } }],
  ['heel', 'velvet', -43, 42.5, b => { b.cyl(-1, 0, 0, .1, .22, 1.7, 8, '#d9283a'); b.tube([[-1, 1.75, 0], [-.4, 1.5, 0], [.4, .5, 0], [1.2, .22, 0]], .32, '#d9283a', { n: 24, rs: 10 }); b.sph(1.2, .28, 0, .7, .3, .42, '#d9283a'); b.sph(-1, 1.85, 0, .36, .42, .36, '#d9283a'); b.sph(1.1, .62, 0, .16, .16, .16, '#ffe2a0', { seg: 8, glow: 1.2 }); }],
  ['door', 'velvet', -65.1, 39.5, b => { b.box(0, 0, 0, 1.9, 3.1, .3, '#5b3a6b'); b.box(0, 0, .04, 1.4, 2.7, .3, '#2f8f86'); for (const y of [.35, 1.5]) for (const x of [-.32, .32]) b.box(x, y, .2, .44, .9, .04, '#26766f'); b.sph(.5, 1.35, .3, .1, .1, .1, '#ffe2a0', { seg: 8, glow: 1 }); b.box(0, 0, .5, 1.9, .15, 1, '#c9b8a8'); b.box(0, .04, .21, 1.4, .1, .06, '#fff3b0', { glow: 2 }); }],
  ['phone', 'velvet', -41.5, 27, b => { b.box(0, 0, 0, 1.3, .25, 1.3, '#a3202e'); for (const x of [-.55, .55]) for (const z of [-.55, .55]) b.box(x, .2, z, .16, 2.6, .16, '#c0303f'); b.box(0, .2, 0, 1.05, 2.5, 1.05, '#ffe9b8', { glow: .55 }); for (const y of [.9, 1.6, 2.2]) b.box(0, y, 0, 1.2, .07, 1.2, '#c0303f'); b.box(0, 2.8, 0, 1.4, .3, 1.4, '#c0303f'); b.sph(0, 3.05, 0, .6, .25, .6, '#c0303f'); b.box(0, 1.2, .56, .34, .5, .12, '#1d1a18'); }],
  ['teacup', 'chocolate', -66.4, -11, b => { b.cyl(0, 0, 0, .06, .06, 1.6, 6, '#8a5d43'); b.cyl(0, 1.6, -.08, .85, .85, .3, 20, '#e8c878', { rx: Math.PI / 2, glow: .15 }); b.cyl(0, 1.62, .06, .72, .72, .3, 20, '#fff8ea', { rx: Math.PI / 2, glow: .35 }); b.box(0, 1.75, .3, .06, .5, .05, '#1d1a18'); b.box(.15, 1.72, .3, .36, .06, .05, '#1d1a18'); for (const q of [-1, 1]) b.sph(q * .3, 3.1, 0, .16, .6, .12, '#fff', { seg: 9, rz: -q * .15 }); }],
  ['cookies', 'chocolate', -83.5, -5.4, b => { b.cyl(0, 0, 0, 1.3, 1.5, .18, 22, '#fff'); let i = 0; for (const [r, n, y] of [[.95, 7, .4], [.5, 4, .85], [0, 1, 1.28]]) for (let k = 0; k < n; k++, i++) { const a = k / n * TAU + r; b.sph(Math.cos(a) * r, y, Math.sin(a) * r, .44, .27, .32, '#a8622f', { seg: 9, ry: a }); b.sph(Math.cos(a) * r, y + .18, Math.sin(a) * r, .2, .1, .16, '#e8c79a', { seg: 6 }); } }],
  ['tinydoor', 'chocolate', -69.5, 5.6, b => { b.cyl(0, 0, 0, .95, .75, 1.7, 14, '#fff1de'); b.sph(0, 1.55, 0, 1.75, 1.3, 1.75, '#d93a3a', { half: 1 }); for (let i = 0; i < 7; i++) { const a = i * .9; b.sph(Math.cos(a) * 1.15, 2.45, Math.sin(a) * 1.15, .24, .14, .24, '#fff', { seg: 7 }); } b.box(0, 0, .82, .7, 1.05, .12, '#7a4326'); b.sph(.2, .5, .92, .06, .06, .06, '#ffe2a0', { seg: 6, glow: 1 }); b.box(0, .02, .9, .6, .08, .04, '#fff3b0', { glow: 1.6 }); b.sph(.62, 1, .55, .2, .2, .1, '#ffe2a0', { seg: 8, glow: .9 }); }],
  ['yarn', 'park', 56, 54.3, b => { b.sph(0, 1.15, 0, 1.15, 1.15, 1.15, '#4aa3df'); for (let i = 0; i < 6; i++) b.raw(new T.TorusGeometry(1.14, .06, 5, 26), b.at(0, 1.15, 0, 1, 1, 1, i * .6, i * .5), i % 2 ? '#8fd0f5' : '#2f7fb8'); b.tube([[.9, .3, .5], [1.8, .08, .9], [2.3, .08, .2], [3, .08, .6]], .07, '#4aa3df', { n: 20 }); }],
  ['throne', 'park', 86, 26.4, b => { b.sph(0, .35, 0, 1.4, .42, 1.1, '#c0303f'); b.sph(0, .9, 0, 1.2, .36, .95, '#8d4a9d'); b.box(0, .9, -.75, 1.6, 1.9, .4, '#e8a63a'); b.sph(0, 2.8, -.75, .8, .4, .2, '#e8a63a', { seg: 9 }); b.cyl(0, 1.2, 0, .42, .5, .35, 10, '#ffd24f', { glow: .35 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.cyl(Math.cos(a) * .44, 1.5, Math.sin(a) * .44, .13, 0, .35, 5, '#ffd24f', { glow: .5 }); } for (const x of [-1.2, 1.2]) for (const z of [-.8, .8]) b.sph(x, .35, z, .13, .13, .13, '#ffd24f', { seg: 7 }); }],
  ['box', 'park', 38.8, 57.5, b => { b.box(0, 0, 0, 2.4, 1.6, 2, '#c9995f'); b.box(0, 1.55, 0, 2.1, .08, 1.7, '#5a3d28'); for (const q of [-1, 1]) { b.box(q * 1.5, 1.35, 0, .9, .08, 1.9, '#d9ab72', { rz: -q * .5 }); } b.box(0, .5, 1.02, .9, .35, .04, '#7a4f35'); b.box(0, 1.6, -.6, .08, 1.5, .08, '#8a5d43'); b.box(.45, 2.6, -.6, .9, .5, .05, '#e0702e'); for (const q of [-1, 1]) b.cyl(q * .28, 1.6, .3, .2, 0, .45, 4, '#d9772f'); }],
  ['lantern', 'gardens', 34.5, -47.5, b => { b.cyl(0, 0, 0, .06, .05, 2.6, 5, '#5a3d2e'); b.box(.35, 2.5, 0, .8, .08, .08, '#5a3d2e'); b.sph(.7, 1.75, 0, .55, .62, .55, '#ffb45e', { glow: 1 }); for (const y of [1.2, 2.25]) b.cyl(.7, y, 0, .3, .3, .1, 12, '#8a3d2e'); for (let i = 0; i < 3; i++) b.sph(-.6 + i * .5, 3 + i * .7, -.4 + i * .3, .24, .3, .24, '#ffcf8a', { seg: 8, glow: 1.3 }); }],
  ['bench', 'gardens', 32.5, -63, b => { for (let i = 0; i < 3; i++) { b.box(0, .7, -.3 + i * .26, 2.8, .1, .2, '#a8743f'); b.box(0, 1 + i * .3, -.5, 2.8, .2, .09, '#a8743f'); } for (const q of [-1.2, 1.2]) { b.box(q, 0, -.1, .14, .75, .9, '#3b4a43'); b.box(q, .7, -.52, .14, 1.1, .1, '#3b4a43'); } b.cyl(-.6, .82, 0, .5, .5, .06, 14, '#e8cf9a'); b.cyl(-.6, .86, 0, .28, .24, .3, 12, '#e8cf9a'); b.cyl(.6, .82, 0, .5, .5, .06, 14, '#2c3a48'); b.cyl(.6, .86, 0, .28, .24, .3, 12, '#2c3a48'); }],
  ['panda', 'gardens', 53.1, -52.2, b => { b.sph(0, .7, 0, 1.15, .72, .85, '#fafaf4'); b.sph(1, .85, .1, .62, .56, .55, '#fafaf4'); for (const q of [-1, 1]) { b.sph(1 + q * .42, 1.32, -.05, .2, .2, .14, '#23211f', { seg: 8 }); b.sph(1.2 + q * .22, .92, .58, .15, .1, .06, '#23211f', { seg: 7 }); b.sph(q * .7, .22, .6, .26, .24, .5, '#23211f', { seg: 8 }); } b.sph(1.25, .74, .64, .08, .06, .05, '#23211f', { seg: 6 }); for (let i = 0; i < 3; i++) b.cyl(-1.6 + i * .25, .1, .9, .07, .07, 1.7, 5, '#8fbf4a', { rz: 1.3 + i * .1 }); }],
];
/* one mesh shape for each discovery; the place on the reef is only known after the land is built */
export const buildFinds = TW => FINDS.map(([id, d, x, z, f, up]) => { if (id === 'crab') [x, z] = [TW.shell[0], TW.shell[1] + .9]; const y = id === 'swan' ? -.95 : id === 'crab' ? .1 : height(x, z); return { id, d, x, y, z, geo: mk(f) }; });
