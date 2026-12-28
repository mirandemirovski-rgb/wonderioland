// The visitors of the special evenings, drawn in the same way as the people of the places (figures.js). Our own cartoon figures: a type, a silhouette, a way to stand.
import * as T from 'three';
import { sm } from './land.js';
import { TAU, V, taper, curl, body, limb, lids, shade, pearls, skull, blink, mouth } from './figures.js';

/* two legs that can walk: thigh, knee, foot. shoe: 'heel', 'flat' or 'trainer' */
function legs(q, S, { y = .84, x = .078, r = .075, skin, mat = 'satin', shoe = 'heel', col, sole = '#fff', wide = 1 }) {
  S.legs = []; for (const e of [-1, 1]) { const g = new T.Group(); g.position.set(e * x, y, 0); S.g.add(g); S.legs.push([g, e]); q.mover(0, 0, 0, k => {
    const lift = shoe === 'heel' ? .07 : .035; k.turn(mat, 0, -y + lift, 0, [[r * .42, 0], [r * .5, .1], [r * .74, .27], [r * .62, .4], [r * .9, .62], [r * 1.05, y - lift - .02], [0, y - lift]].map(([a, b]) => [a * wide, b]), skin);
    if (shoe === 'heel') { k.ball('gloss', 0, -y + .04, .075, [.036, .034, .07], col); k.ball('gloss', 0, -y + .075, .0, [.034, .035, .045], col); k.turn('gloss', 0, -y, -.03, [[.008, 0], [.011, .04], [.02, .085]], col); k.ball('gloss', 0, -y + .018, .13, [.02, .015, .03], col); }
    else { k.ball(shoe === 'trainer' ? 'cloth' : 'gloss', 0, -y + .055, .045, [.052, .05, .105], col); k.ball('matte', 0, -y + .02, .045, [.057, .022, .112], sole); if (shoe === 'trainer') for (let i = 0; i < 3; i++) k.rod('matte', [[-.022, -y + .095 - i * .008, .045 + i * .025], [.022, -y + .095 - i * .008, .045 + i * .025]], .005, '#ff6fa8'); }
  }, g); }
}
/* warm eyes: large soft irises, a lid that rests on them, and a lower lid that smiles */
function warm(k, { x, y, z, s = 1, c, sh, SK, lash = 1.2, brow, by = .058, tilt = .1 }) {
  for (const e of [-1, 1]) { const X = e * x, W = .036 * s, H = .032 * s, D = .021, cap = (r, h, down, col, m) => { const g = new T.SphereGeometry(1, 26, 9, 0, TAU, 0, Math.acos(h)); if (!down) g.rotateX(-.3); g.scale(W * r, H * r, D * r); k.add(m, g, X, y, z, col, { rz: down ? Math.PI : e * tilt }); };
    k.ball('gloss', X, y, z, [W, H, D], '#fff9f0', { rz: e * tilt }); const ix = X - e * .003, iy = y - .0025 * s, m = new T.Color(c), dk = '#' + m.clone().multiplyScalar(.5).getHexString(), lt = '#' + m.clone().lerp(new T.Color('#ffd9a8'), .3).getHexString(); k.ball('gloss', ix, iy, z + .0105, [.0225 * s, .0235 * s, .0118], dk); k.ball('gloss', ix, iy - .001, z + .0122, [.0198 * s, .0207 * s, .0112], c); k.ball('gloss', ix, iy - .008 * s, z + .0148, [.0125 * s, .0095 * s, .009], lt); k.ball('gloss', ix, iy, z + .0165, [.0112 * s, .0125 * s, .0085], '#140c0c'); k.ball('light', ix + .0075 * s, iy + .0085 * s, z + .0232, .0046 * s, '#ffffff', { seg: 8 }); k.ball('light', ix - .0065 * s, iy - .0075 * s, z + .0225, .0024 * s, '#ffffff', { seg: 7 });
    cap(1.13, .33, 0, sh, 'satin'); cap(1.1, .74, 1, SK, 'matte'); k.ball('matte', X, y + .02 * s, z - .012, [.046 * s, .03 * s, .02], sh, { rz: e * tilt });
    const L = u => { const t = u * 1.35, a = e * tilt, px = Math.sin(t) * W * 1.08, py = H * 1.13 * (.3 + .28 * Math.cos(t)); return [X + px * Math.cos(a) - py * Math.sin(a), y + py * Math.cos(a) + px * Math.sin(a), z + (Math.cos(t) * .9 - .09) * D * 1.13 + .002]; }; k.rod('matte', [-1, -.5, 0, .5, 1].map(L), .0036 * s, '#1a1010'); const N = Math.round(5 * lash); for (let i = 0; i < N; i++) { const u = .1 + i / (N - 1) * .92, a = L(e * u), q = .6 + u * .6; k.rod('matte', [a, [a[0] + e * .009 * s * q, a[1] + .006 * s, a[2] + .009], [a[0] + e * .017 * s * q, a[1] + .017 * s * q, a[2] + .011]], .0019 * s, '#1a1010'); }
    if (brow) taper(k, 'matte', [[X - e * .03 * s, y + by * s + .004, z + .008], [X - e * .004, y + by * s + .0095, z + .011], [X + e * .022 * s, y + by * s + .008, z + .004], [X + e * .043 * s, y + by * s - .006, z - .012]], .0058, .0028, brow, 7); }
}
/* a mouth that smiles also when it is quiet */
function smile(q, hd, col, y, z, w) {
  q.mover(0, y, z, k => { const c = [[-w * 1.18, .0175, -.02], [-w * .6, .0045, -.001], [-w * .18, .0055, .0055], [0, .003, .006], [w * .18, .0055, .0055], [w * .6, .0045, -.001], [w * 1.18, .0175, -.02]], d = [[-w * 1.18, .0175, -.02], [-w * .62, -.0075, -.001], [0, -.0145, .0045], [w * .62, -.0075, -.001], [w * 1.18, .0175, -.02]]; k.rod('gloss', c, .0056, col); k.rod('gloss', d, .0072, col); for (const e of [-1, 1]) k.ball('gloss', e * w * 1.18, .0177, -.02, .0052, col, { seg: 8 }); }, hd);
  return q.mover(0, y - .004, z - .002, k => { k.ball('matte', 0, 0, 0, [w * .74, .017, .008], '#4a1218'); k.ball('gloss', 0, .0085, .0012, [w * .55, .0055, .0075], '#fffaf2'); }, hd);
}
/* the face everybody shares, with their own measures */
function face(q, S, { SK, blush, w = .11, h = .145, d = .12, y = .143, jaw = .8, chin, ex = .046, ey = .15, ez = .104, es = .94, eye, sh, lash = 1.2, brow, by = .06, tilt = -.03, lip, my = .064, mz = .117, mw = .029, nose = 1, lid }, more) {
  q.mover(0, 0, 0, k => { skull(k, { w, h, d, y, jaw, chin, col: SK, blush }); for (const e of [-1, 1]) k.ball('matte', e * w * 1.0, .13, 0, [.014, .028, .02], SK); taper(k, 'matte', [[0, .15, d * .93], [0, .122, d * 1.06], [0, .107, d * 1.09]], .009 * nose, .0135 * nose, SK, 8); if (eye) warm(k, { x: ex, y: ey, z: ez, s: es, c: eye, sh, SK, lash, brow, by, tilt }); more?.(k); }, S.hd);
  const L = lids(q, S.hd, lid || sh || SK, { x: ex, y: ey, z: ez, s: es }), M = smile(q, S.hd, lip, my, mz, mw); S.more = (dt, t) => { if (eye) blink(S, L, t); mouth(S, M, t); };
}
const neck = (k, y, SK, r = .042) => k.turn('matte', 0, y - .1, 0, [[r * 1.7, 0], [r, .05], [r * .95, .17]], SK);

/* a piece of clothing with a print: a turned shape with many points, each with its own colour. shape(p, a, y) may push a point, paint(a, y, x, z) gives a colour or null */
function printed(k, mat, [x0, y0, z0], pts, col, paint, { sz = 1, seg = 76, rows = 74, shape } = {}) {
  const c = new T.CatmullRomCurve3(pts.map(([r, y]) => V(r, y, 0)), false, 'centripetal'), g = new T.LatheGeometry(Array.from({ length: rows + 1 }, (_, i) => { const p = c.getPoint(i / rows); return new T.Vector2(Math.max(0, p.x), p.y); }), seg), P = g.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.z *= sz; shape?.(v); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); { const N = g.attributes.normal, n = rows + 1, b = seg * n; for (let j = 0; j < n; j++) { const q = [0, 1, 2].map(w => N.array[j * 3 + w] + N.array[(b + j) * 3 + w]), l = Math.hypot(...q) || 1; N.setXYZ(j, ...q.map(w => w / l)); N.setXYZ(b + j, ...q.map(w => w / l)); } }
  k.add(mat, g, x0, y0, z0, col); const C = k.m[mat].c, base = C.length - P.count * 3, m = new T.Color(), o = new T.Color(col); for (let i = 0; i < P.count; i++) { const [q, u] = paint(Math.atan2(P.getX(i), P.getZ(i)), P.getY(i), P.getX(i), P.getZ(i)); if (!u) continue; m.set(q); ['r', 'g', 'b'].forEach((w, j) => { C[base + i * 3 + j] = o[w] + (m[w] - o[w]) * u; }); }
}
/* tiger: long slanting stripes that end in a point */
const tiger = (dark, f = 1) => (a, y) => { const s = y * 88 * f + 2.4 * Math.sin(a * 2 + y * 7) + Math.abs(Math.sin(a * .5)) * 3, n = Math.floor((s + Math.PI / 2) / TAU), w = .12 + .62 * Math.abs(Math.sin(a * 2.5 + n * 1.9)); return [dark, sm(w, w + .3, Math.sin(s))]; };

/* leopard: rings with a warm middle, no two the same. r: how wide the shape is there, so that the spots stay round */
const leopard = (dark, warm, r = .15, c = .043) => (a, y) => { const u = a * r / c, v = y / c, i0 = Math.floor(v); let best = 9, k = 0, an = 0; for (let j = i0 - 1; j <= i0 + 1; j++) { const o = u + (j & 1) * .5, i = Math.round(o), h = Math.abs(Math.sin(i * 12.99 + j * 78.23) * 43758.5) % 1, dx = o - i - (h - .5) * .5, dy = v - j - .5 + (h * 7 % 1 - .5) * .42, d = Math.hypot(dx * (.85 + h * .3), dy); if (d < best) { best = d; k = h; an = Math.atan2(dy, dx); } } const R = .32 + k * .09, gap = Math.sin(an + k * 40) > .86; return best < R * .5 ? [warm, .9] : gap ? [warm, .25] : [dark, 1 - sm(R, R + .09, best)]; };
/* big diamonds, in two colours, with a bright line between them */
const diamonds = (gold, n = 7, h = .15) => (a, y) => { const u = a / TAU * n, v = y / h, p = u + v, q = u - v, f = x => Math.abs(x - Math.round(x)), e = Math.min(f(p), f(q)), g = (Math.floor(p) + Math.floor(q)) & 1; return e < .06 ? ['#dfe3ea', .9] : g ? [gold, .8 + .2 * Math.sin(a * 90) * Math.sin(y * 300)] : [gold, 0]; };
/* soft fat waves round the head, in rows. every end turns up again. s: size, C: colours */
function waves(k, C, { s = 1, y = .23, rows = [[-.12, 15, .98, 5.3], [.3, 15, .85, 5.43], [.72, 14, .3, 5.98], [1.15, 9, 0, 5.6]], r = .05, front = 1 } = {}) {
  const at = (a, e, o) => [Math.sin(a) * Math.cos(e) * .205 * o * s, y + Math.sin(e) * .195 * o * s, -.05 + Math.cos(a) * Math.cos(e) * .172 * o * s]; let n = 0; k.ball('satin', 0, y - .005, -.05, [.18 * s, .185 * s, .15 * s], C[3]); k.ball('satin', 0, y + .095 * s, .035, [.125 * s, .085 * s, .085 * s], C[3]);
  for (const [e, N, a0, a1] of rows) for (let i = 0; i < N; i++, n++) { const a = a0 + (a1 - a0) * i / (N - 1), t = (n % 2 ? 1 : -1) * .16, w = 1 + (n * 7 % 5) * .02; taper(k, 'satin', [at(a - t, e + .5, .84), at(a, e + .28, 1.03 * w), at(a + t, e - .08, 1.09 * w), at(a + t * 1.5, e - .34, 1.05 * w), at(a + t * 2.6, e - .42, 1.17 * w), at(a + t * 3, e - .22, 1.26 * w)], r * s, .017 * s, C[n % C.length], 8); }
  // the front goes up from the forehead and falls to one side
  if (front) for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; taper(k, 'satin', [[u * .098, .238 - u * u * .03, .088 - u * u * .03], [u * .118 + .01, .285 - u * u * .02, .137 - u * u * .035], [u * .14 + .025, .35 - u * u * .03, .125 - u * u * .03], [u * .15 + .05, .385 - u * u * .03, .055]].map(([a, b, c]) => [a * (.5 + s / 2), y + (b - .23) * s, c]), .031, .026, C[i % C.length], 8); }
}

export const VISIT = {
  /* ---------- the nanny: hair, a red suit, and a voice one can see ---------- */
  nanny(q, p) {
    const SK = '#f3cdb2', LE = '#d9a45c', DK = '#1c1210', WM = '#a8642c', BK = '#1a1518', HR = '#2c1a17', H2 = '#3f2620', H3 = '#58362b', spots = leopard(DK, WM); shade(q, p, .42); const S = body(q, p, { h: 1.86, neck: 1.41, head: .15, sh: [.155, 1.285], arm: .26, fore: .24, hipY: .88 });
    legs(q, S, { y: .86, r: .07, skin: '#2a2028', col: BK });
    q.mover(0, 0, 0, k => {
      const bust = v => { if (v.z > 0) v.z += .05 * Math.exp(-(((Math.abs(v.x) - .064) / .055) ** 2) - ((v.y - .285) / .07) ** 2); }, o = { sz: .79, seg: 104 };
      printed(k, 'cloth', [0, .66, 0], [[.15, 0], [.164, .1], [.158, .2], [.12, .3]], LE, spots, { ...o, rows: 40 }); printed(k, 'cloth', [0, .92, 0], [[.168, -.075], [.158, -.02], [.119, .06], [.126, .16], [.15, .27], [.15, .33], [.09, .38], [.045, .392]], LE, (a, y, x, z) => { const v = (y - .19) * .36 - Math.abs(x); return z > 0 && v > -.008 ? [BK, sm(-.008, .004, v)] : spots(a, y); }, { ...o, rows: 68, shape: bust });
      for (const e of [-1, 1]) taper(k, 'cloth', [[e * .066, 1.318, .055], [e * .08, 1.24, .126], [e * .022, 1.11, .118]], .015, .008, BK, 7); for (let i = 0; i < 3; i++) k.ball('gloss', .002, 1.075 - i * .06, .108 - i * .002, .0135, BK); for (const e of [-1, 1]) k.box('cloth', e * .085, .965, .1, .062, .02, .012, DK, { ry: e * .5, r: .006 });
      k.turn('cloth', 0, 1.29, 0, [[.085, 0], [.05, .045], [.045, .13], [.048, .135]], BK);
    }, S.up);
    face(q, S, { SK, blush: '#ef8f8a', w: .107, jaw: .76, eye: '#4a2c1c', sh: '#a8766e', lash: 1.5, brow: '#2a1815', by: .062, tilt: .03, lip: '#c4122e', mw: .038, my: .062 }, k => {
      k.ball('satin', 0, .2, -.045, [.16, .16, .14], HR); k.ball('satin', 0, .315, -.04, [.135, .09, .12], HR); const C = [HR, HR, H2, HR, H3];
      // long loose curls: each one goes in and out on its way down
      for (let i = 0; i < 44; i++) { const e = i % 2 ? 1 : -1, u = (i >> 1) / 21, a = .92 + u * 2.2, x = e * Math.sin(a), z = Math.cos(a), m = [1, .9, 1.06, .95][i % 4], ph = i * 1.9, P = [[x * .05, .4 - (1 - m) * .12, z * .05 - .02], [x * .16 * m, .37 * m, z * .135 * m - .03]]; for (let j = 0; j < 8; j++) { const v = j / 7, R = (.205 + .055 * Math.sin(v * Math.PI * .75)) * m + .02 * Math.sin(j * 2.1 + ph), t = a + .13 * Math.cos(j * 2.1 + ph) * e; P.push([e * Math.sin(t) * R, .285 - v * .42, Math.cos(t) * R * .82 - .035]); } taper(k, 'satin', P, .042, .013, C[i % 5], 7); }
      // the front: a big wave from the side, and a smaller one
      for (let i = 0; i < 6; i++) taper(k, 'satin', [[-.045, .395 - i * .008, .035 - i * .004], [.02 + i * .008, .405 - i * .014, .1 - i * .004], [.095 + i * .008, .335 - i * .012, .115 - i * .01], [.138 + i * .006, .24 - i * .008, .08 - i * .012], [.128 + i * .01, .17, .075 - i * .014], [.165 + i * .006, .1, .055 - i * .014], [.14 + i * .01, .03, .05 - i * .014]], .034, .013, C[i % 5], 8);
      for (let i = 0; i < 5; i++) taper(k, 'satin', [[-.045, .395 - i * .008, .035 - i * .005], [-.09 - i * .005, .38 - i * .012, .088 - i * .008], [-.135 - i * .005, .29, .08 - i * .012], [-.128 - i * .008, .2, .07 - i * .014], [-.163 - i * .005, .12, .05 - i * .014], [-.14 - i * .01, .05, .05 - i * .014]], .034, .013, C[(i + 2) % 5], 8);
      // the leopard band
      const B = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 3.0; return [Math.sin(a) * .2, .235 + Math.cos(a) * .2, -.012 - Math.abs(Math.sin(a)) * .02]; }); for (const z of [-.018, 0, .018]) k.rod('satin', B.map(([x, y, w]) => [x, y, w + z]), .013, LE); for (let i = 0; i < 40; i++) { const a = (i / 39 - .5) * 2.8, z = [-.022, .002, .024][i % 3]; k.ball('cloth', Math.sin(a) * .2125, .235 + Math.cos(a) * .2125, -.012 - Math.abs(Math.sin(a)) * .02 + z, [.0085, .0085, .007], DK, { seg: 6 }); }
      for (const e of [-1, 1]) k.add('brass', new T.TorusGeometry(.024, .0055, 8, 22), e * .118, .062, .03, '#f4cf6a', { ry: Math.PI / 2 - e * .4 });
    });
    for (const n of ['R', 'L']) { limb(q, S.arms[n], { len: .26, fore: .22, r: .046, r2: .035, skin: SK, sleeve: LE, cuff: LE, nails: '#d3122e' }); for (const [g, l, r, r2, up] of [[S.arms[n].u, .26, .0475, .038, 1], [S.arms[n].f, .205, .0375, .031]]) q.mover(0, 0, 0, k => printed(k, 'cloth', [0, -l, 0], [[r2, 0], [r * .97, l * .55], [r * 1.02, l], ...(up ? [[r * .86, l + r * .75], [r * .1, l + r * 1.2]] : [])], LE, leopard(DK, WM, .042, .04), { seg: 26, rows: 30 }), g); }
    // the telephone: large, with an antenna. she takes it out when she needs it
    const tel = q.mover(0, -.29, .02, k => { k.box('gloss', 0, -.1, .03, .055, .23, .045, '#efe6d2', { r: .014, rx: .1 }); k.ball('gloss', 0, .1, .055, [.026, .028, .02], '#ded3ba'); k.ball('gloss', 0, -.07, .055, [.026, .028, .02], '#ded3ba'); k.rod('steel', [[.018, .12, .03], [.024, .34, .02]], .005, '#8d8f98'); k.ball('steel', .024, .345, .02, .008, '#8d8f98'); }, S.arms.R.f); tel.visible = false; { const more = S.more; S.more = (dt, t) => { more(dt, t); tel.visible = S.now === 'phone'; }; }
    S.far = 2.1; S.rest = { R: [.1, .85, -.1, -1.75], L: [-.1, .4, -1.5, -.5] }; return S;
  },

  /* ---------- her mother: a cloud of pale curls, a tiger suit, a leopard handbag, and something to eat ---------- */
  mother(q, p) {
    const SK = '#f3cbb0', TG = '#ecc183', DK = '#1b1316', GD = '#f4cf6a', H1 = '#f7e3a8', H2 = '#dcb866', H3 = '#fff3cf', RD = '#c81432', stripes = tiger(DK); shade(q, p, .5); const S = body(q, p, { h: 1.78, neck: 1.3, head: .16, sh: [.215, 1.17], arm: .235, fore: .215, hipY: .8 });
    legs(q, S, { y: .76, x: .1, r: .1, skin: '#3a2a2c', shoe: 'heel', col: DK });
    q.mover(0, 0, 0, k => {
      const bust = v => { if (v.z > 0) v.z += .062 * Math.exp(-(((Math.abs(v.x) - .092) / .085) ** 2) - ((v.y - .53) / .1) ** 2); };
      printed(k, 'cloth', [0, .47, 0], [[.2, 0], [.232, .12], [.25, .27], [.25, .36]], TG, stripes, { sz: .84, rows: 36 });
      printed(k, 'cloth', [0, .5, 0], [[.262, .22], [.286, .235], [.268, .33], [.232, .43], [.25, .53], [.24, .63], [.175, .705], [.06, .735], [.02, .738]], TG, (a, y, x, z) => { const o = (y - .5) * .42 - Math.abs(x); return z > 0 && y > .47 && o > -.012 ? [y > .665 ? SK : '#cfa24c', sm(-.012, .004, o)] : stripes(a, y); }, { sz: .84, shape: bust, rows: 90 });
      for (const y of [.86, .93]) k.ball('gloss', 0, y, .232, .017, DK); 
      k.turn('cloth', 0, 1.19, 0, [[.105, 0], [.052, .05], [.05, .15]], SK); k.ball('matte', 0, 1.19, .03, [.13, .05, .09], SK); pearls(k, 15, .125, 1.24, .02, .014, GD, 'brass', .06);
    }, S.up);
    face(q, S, { SK, blush: '#f0857a', w: .128, h: .148, d: .126, y: .148, jaw: 1.02, eye: '#4d3a2c', sh: '#b9a2d8', lash: 1.4, brow: '#9a6a3a', ex: .05, ey: .158, ez: .108, lip: '#d4234f', my: .066, mz: .121, mw: .041, nose: 1.15 }, k => {
      k.ball('matte', 0, .01, .035, [.07, .045, .062], SK); waves(k, [H1, H3, H1, '#efd591', H3, '#e6c57c']);
      taper(k, 'satin', [[-.01, .37, .11], [.05, .335, .15], [.082, .275, .142], [.066, .25, .13], [.052, .27, .142]], .024, .009, H3, 8);
      for (const e of [-1, 1]) { k.ball('brass', e * .136, .085, .02, [.024, .024, .018], GD); k.ball('gloss', e * .138, .042, .022, [.022, .03, .018], DK); k.ball('brass', e * .138, .008, .022, .011, GD); }
    });
    for (const n of ['R', 'L']) { limb(q, S.arms[n], { len: .235, fore: .2, r: .068, r2: .046, skin: SK, sleeve: TG, cuff: TG, nails: RD, ring: k => { for (const y of [-.182, -.196]) k.add('brass', new T.TorusGeometry(.038, .007, 8, 20), 0, y, 0, GD, { rx: Math.PI / 2 }); k.ball('gloss', -.008, -.262, .024, .012, n === 'R' ? '#6a3fc0' : '#1f9f7a'); k.ball('brass', .012, -.264, .022, .01, GD); } });
      for (const [g, l, r, r2, up] of [[S.arms[n].u, .235, .0705, .05, 1], [S.arms[n].f, .19, .05, .044]]) q.mover(0, 0, 0, k => printed(k, 'cloth', [0, -l, 0], [[r2, 0], [r * .97, l * .55], [r * 1.02, l], ...(up ? [[r * .86, l + r * .75], [r * .1, l + r * 1.2]] : [])], TG, tiger(DK, 1.05), { seg: 28, rows: 24 }), g); }
    // the leopard handbag, always on the left arm, and a slice of cake in the right hand
    const bag = q.mover(.03, -.16, 0, k => { const w = .25, h = .18; k.box('cloth', .02, -.34, 0, w, h, .1, '#dda24e', { r: .03 }); for (let i = 0; i < 60; i++) { const f = i % 2 ? 1 : -1, x = .02 + ((i * .57) % 1 - .5) * w * .88, y = -.34 + h * (.08 + ((i * .755 + .13) % 1) * .84), o = .0095 + (i % 3) * .002; k.ball('cloth', x, y, f * .05, [o * 1.25, o, .0035], '#2a1610', { seg: 7 }); if (i % 3 === 0) k.ball('cloth', x, y, f * .0515, [o * .55, o * .45, .0035], '#9a5a24', { seg: 6 }); } k.rod('gloss', [[-.07, -.17, 0], [-.05, -.03, 0], [.02, .025, 0], [.09, -.03, 0], [.11, -.17, 0]], .009, DK); k.box('brass', .02, -.2, .048, .045, .024, .012, GD, { r: .004 }); }, S.arms.L.f);
    { const more = S.more, L = S.arms.L; S.more = (dt, t) => { more(dt, t); bag.rotation.x = -(L.u.rotation.x + L.f.rotation.x); }; }
    const cake = q.mover(0, -.29, .045, k => { k.box('cloth', 0, -.03, 0, .1, .035, .075, '#4a2415', { r: .008 }); k.box('cloth', 0, .005, 0, .1, .014, .075, '#8a4a28', { r: .005 }); k.box('cloth', 0, .019, 0, .1, .03, .075, '#4a2415', { r: .008 }); k.box('cloth', 0, .049, 0, .104, .014, .079, '#341710', { r: .006 }); k.ball('gloss', 0, .075, 0, .017, '#d3122e'); }, S.arms.R.f); S.cake = v => { cake.visible = v; };
    S.far = 2.1; S.rest = { R: [-.55, .1, -1.45], L: [-.35, .22, -1.5] }; return S;
  },

  /* ---------- her grandmother: silver curls, big dark glasses, a jacket of gold diamonds, red trousers ---------- */
  grandma(q, p) {
    const SK = '#efc9b0', BK = '#17141c', GD = '#e2ab35', RD = '#c9152f', G2 = '#caa463', C = ['#d8d4d0', '#efebe4', '#c4bfbd', '#cfcac6', '#e4dfd9', '#b3aeb0'], dia = diamonds(GD); shade(q, p, .44); const S = body(q, p, { h: 1.56, neck: 1.12, head: .15, sh: [.168, 1.0], arm: .21, fore: .195, hipY: .7 });
    legs(q, S, { y: .66, x: .078, r: .095, mat: 'cloth', skin: RD, shoe: 'trainer', col: '#ffffff', sole: '#f2d27a' }); 
    q.mover(0, 0, 0, k => {
      k.turn('cloth', 0, .56, 0, [[0, .03], [.17, 0], [.175, .08], [.15, .2]], RD, { s: [1, 1, .84] }); k.turn('satin', 0, .6, 0, [[.172, 0], [.176, .1], [.16, .3], [.12, .42], [.06, .47], [.052, .53]], G2, { s: [1, 1, .84], seg: 34 });
      printed(k, 'satin', [0, .55, 0], [[.205, 0], [.222, .05], [.215, .2], [.195, .33], [.19, .42], [.13, .5], [.07, .525]], BK, (a, y) => dia(a, y), { sz: .84, seg: 100, rows: 64, shape: v => { const a = Math.atan2(v.x, v.z), w = .42 - Math.max(0, .2 - v.y) * .3; if (Math.abs(a) < w) { const r = Math.hypot(v.x, v.z), b = Math.sign(a || 1) * w, d = r * (1 - (1 - Math.abs(a) / w) * .3); v.x = Math.sin(b) * d; v.z = Math.cos(b) * d * .93; } } });
      k.ball('satin', 0, .58, .06, [.12, .06, .1], G2);
      // beads: long rows, all colours, and one row of pearls
      for (const [n, R, d, col] of [[34, .1, .3, ['#1f5fd0', '#d8203a', '#1f9f6a', '#f0b429']], [24, .085, .19, ['#fff6ee']]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.7, c = Math.cos(a * 1.16); k.ball('gloss', Math.sin(a) * R, 1.045 - Math.max(0, c) ** 1.2 * d, .075 + Math.max(0, c) * .085, .0105, col[i % col.length], { seg: 7 }); }
    }, S.up);
    face(q, S, { SK, blush: '#ef8a86', w: .11, jaw: .84, eye: '#4a5a80', sh: '#c9b2dc', lash: .8, brow: '#a8a4b0', es: .98, ey: .148, by: .062, lip: '#c81430', mw: .037, my: .058, nose: 1.25 }, k => {
      // the glasses: dark frames, a warm tint, and one can still see her eyes
      for (const e of [-1, 1]) { k.add('gloss', new T.TorusGeometry(.053, .0095, 9, 34), e * .057, .15, .13, '#3a1c22', { ry: e * .2 }); k.rod('gloss', [[e * .108, .158, .115], [e * .122, .158, .06], [e * .118, .14, 0]], .0065, '#3a1c22'); k.ball('gloss', e * .122, .07, .02, [.03, .03, .018], '#d6336f'); k.ball('brass', e * .124, .07, .036, .01, GD); } k.rod('gloss', [[-.012, .158, .139], [0, .163, .142], [.012, .158, .139]], .007, '#3a1c22');
      waves(k, C, { s: .93, y: .225, r: .047 });
    });
    for (const n of ['R', 'L']) { limb(q, S.arms[n], { len: .21, fore: .18, r: .062, r2: .046, skin: SK, sleeve: BK, cuff: BK, nails: RD, ring: k => { k.ball('gloss', 0, -.243, .024, .011, '#1f5fd0'); k.ball('brass', .014, -.244, .022, .009, GD); } }); for (const [g, l, r, r2, up] of [[S.arms[n].u, .21, .068, .052, 1], [S.arms[n].f, .15, .053, .05]]) q.mover(0, 0, 0, k => printed(k, 'satin', [0, -l, 0], [[r2, 0], [r * .99, l * .5], [r * 1.02, l], ...(up ? [[r * .86, l + r * .75], [r * .1, l + r * 1.2]] : [])], BK, diamonds(GD, 4, .11), { seg: 32, rows: 26 }), g); }
    const bag = q.mover(0, -.15, 0, k => { k.box('brass', .01, -.24, 0, .16, .1, .06, '#e8bf5a', { r: .028 }); k.ball('gloss', .01, -.14, .02, .013, RD); k.rod('brass', [[-.06, -.15, 0], [-.045, -.02, 0], [.01, .03, 0], [.065, -.02, 0], [.08, -.15, 0]], .005, GD); }, S.arms.L.f); { const more = S.more, L = S.arms.L; S.more = (dt, t) => { more(dt, t); bag.rotation.x = -(L.u.rotation.x + L.f.rotation.x); }; }
    S.far = 1.9; S.rest = { R: [-.6, .02, -1.35], L: [-.6, .02, -1.35] }; return S;
  },
};
