// Shapes for the rooms seen from inside: collected by material, so a whole room is a handful of draws. Used by the Study and by every place he can enter.
import * as T from 'three';

/* a small thing needs fewer sides than a big one */
const fine = (r, a, b, c) => r < .03 ? a : r < .1 ? b : c;
const V = (x, y, z) => new T.Vector3(x, y, z);
/* ---------- collects shapes by material, so the whole room is a handful of draws ---------- */
export class Kit {
  constructor() { this.m = {}; }
  add(mat, g, x = 0, y = 0, z = 0, col = '#fff', { ry = 0, rx = 0, rz = 0, s = 1, tile = 0, wrap = null, flip = false } = {}) {
    const o = this.m[mat] ||= { p: [], n: [], c: [], u: [], i: [] }, base = o.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, S = Array.isArray(s) ? s : [s, s, s];
    const M = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(...S)), nm = new T.Matrix3().getNormalMatrix(M), v = V(0, 0, 0), c = new T.Color(col);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(M); o.p.push(v.x, v.y, v.z); const w = v.clone();
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); if (flip) v.negate(); o.n.push(v.x, v.y, v.z); o.c.push(c.r, c.g, c.b);
      if (tile) { const a = [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)], t = a[1] > .7 ? [w.x, w.z] : a[0] > .7 ? [w.z, w.y] : [w.x, w.y]; o.u.push(t[0] * tile, t[1] * tile); } else o.u.push(U ? U.getX(k) * (wrap ? wrap[0] : 1) : 0, U ? U.getY(k) * (wrap ? wrap[1] : 1) : 0);
    }
    const n = g.index ? g.index.count : P.count, at = k => base + (g.index ? g.index.getX(k) : k); for (let k = 0; k < n; k += 3) flip ? o.i.push(at(k), at(k + 2), at(k + 1)) : o.i.push(at(k), at(k + 1), at(k + 2)); return this; // flip: seen from inside, for round rooms
  }
  /* a box with soft edges; y is the bottom */
  box(mat, x, y, z, w, h, d, col, o = {}) { const r = Math.min(o.r ?? .012, w / 2.2, h / 2.2, d / 2.2); return this.add(mat, soft(w, h, d, r), x, y + h / 2, z, col, o); }
  cyl(mat, x, y, z, r1, r2, h, col, o = {}) { return this.add(mat, new T.CylinderGeometry(r2, r1, h, o.seg || fine(Math.max(r1, r2), 10, 18, 28), 1, !!o.open), x, y + h / 2, z, col, o); }
  ball(mat, x, y, z, r, col, o = {}) { const n = o.seg || fine(Array.isArray(r) ? Math.max(...r) : r, 8, 14, 28); return this.add(mat, new T.SphereGeometry(1, n, n * .7 | 0), x, y, z, col, { ...o, s: Array.isArray(r) ? r : [r, r, r] }); }
  turn(mat, x, y, z, pts, col, o = {}) { return this.add(mat, new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), o.seg || fine(Math.max(...pts.map(p => p[0])), 14, 22, 36)), x, y, z, col, o); }
  rod(mat, pts, r, col) { return this.add(mat, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), pts.length > 2 ? Math.min(28, 6 + pts.length * 4) : 1, r, fine(r * 3, 5, 7, 10)), 0, 0, 0, col); }
  build(mats, scene) { const L = []; for (const k in this.m) { const o = this.m[k], g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', f(o.p, 3)); g.setAttribute('normal', f(o.n, 3)); g.setAttribute('color', f(o.c, 3)); g.setAttribute('uv', f(o.u, 2)); g.setIndex(o.i); const m = new T.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = k !== 'light'; scene.add(m); L.push(m); } return L; }
}
const cache = new Map();
export function soft(w, h, d, r) {
  const k = [w, h, d, r].map(x => x.toFixed(4)).join(); if (cache.has(k)) return cache.get(k);
  const a = w / 2 - r, b = h / 2 - r, s = new T.Shape(); s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(a + r, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, b + r); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-a - r, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
  const e = r * .5, g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * e), bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * e) / 2); cache.set(k, g); return g;
}

/* a picture painted on a small canvas */
export const paint = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = o.raw ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 4; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; } t.redraw = g => { g(x, w, h); t.needsUpdate = true; }; return t; };
