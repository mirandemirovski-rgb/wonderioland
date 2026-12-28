// Rio and Paris, shaped like the real ones. Rio: orange cap and back with darker tabby lines, a white line on the nose that opens to a white mouth,
// white chest, belly and paws, a ringed tail, greenish gold eyes. Paris: slim, all black with a soft shine, tall ears, yellow-green eyes, a yellow collar.
import * as T from 'three';
import { Builder } from './worlds.js';
import { ball, carve, limb, melt, skin } from './sculpt.js';
import { TAU, clamp, noise, sm } from './land.js';

const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t, 0, 1)), mul = (a, k) => a.map(v => v * k);
export const POSE = { // body height and tilt, head, front legs, back legs, leg size, tail base and curl
  stand: [1.75, 0, 2.35, 1.5, 0, 1.25, .95, 0, 1.25, -.95, 0, 1, -.9, -.28],
  sit: [1.5, -.78, 2.95, .95, .05, 1.2, .8, .02, .68, -.28, -.42, 1, -1.9, .3],
  sleep: [.72, 0, .95, 1.4, .3, .5, 1, -1.5, .5, -.6, -1.5, .55, -1.5, .5],
  fly: [1.75, 0, 2.2, 1.6, -.1, 1.65, 1.2, -1.45, 1.6, -1.2, 1.4, 1, -1.5, .06],
};
const memo = new Map();
function shapes(paris, fine) {
  const key = `${paris}|${fine}`; if (memo.has(key)) return memo.get(key);
  const O = rgb(paris ? '#1d1c22' : '#d57f34'), D = rgb(paris ? '#141318' : '#b45c1c'), W = rgb(paris ? '#232229' : '#f1e9de'), PINK = rgb(paris ? '#4a3b42' : '#f0a79c'), LINE = rgb(paris ? '#0b0a0d' : '#7a4322'), k = fine ? 1 : 1.3;
  /* the orange with its darker lines; q moves the lines round the body */
  const tabby = (q, w) => mix(mul(O, .94 + .16 * w), D, sm(.12, .62, Math.sin(q)) * .82);
  const body = skin(melt([ball([0, .02, .55], [.7, .78, .95]), ball([0, -.06, -.3], [.67, .7, 1]), ball([0, 0, -1], [.66, .74, .68]), ball([0, .02, 1.15], [.5, .64, .5]), limb([0, .2, 1.05], [0, .72, 1.32], .5, .42), ball([.4, .02, .85], [.27, .56, .4]), ball([-.4, .02, .85], [.27, .56, .4]), ball([.42, -.2, -1], [.32, .58, .54]), ball([-.42, -.2, -1], [.32, .58, .54])], .34), [-1.05, -1.1, -1.95], [1.05, 1.4, 2], .088 * k, (x, y, z, n) => {
    if (paris) return mul(O, .85 + .4 * noise(z * 2, y * 2 + x)); const w = noise(z * 1.7 + 4, y * 1.7 + x * 1.3 + 9), a = Math.atan2(Math.abs(x), y);
    const orange = tabby(z * 6.4 + Math.sin(a * 2.3 + z * 1.2) * 1.7 + w * 3, w);
    const belly = sm(.02, -.22, y + .22 * (w - .5) + .1 * sm(-.4, -1.4, z)), chest = sm(.95, 1.22, z + .3 * (w - .5) - .35 * Math.max(0, y - .1)) * sm(.95, .55, y), patch = sm(.3, .45, Math.abs(x)) * (x < 0 ? sm(.42, .24, Math.hypot(z + .55, y + .32) + .25 * (w - .5)) : sm(.17, .06, Math.abs(Math.hypot(z + 1.05, y + .3) - .6) + .14 * (w - .5)) * sm(-1.5, -1.1, z));
    return mix(orange, W, Math.max(belly, chest, patch)); });
  // ---- the head
  const ew = paris ? .9 : 1, eh = paris ? 1.2 : 1, ears = [-1, 1].map(q => { const f = limb([q * .43 * ew, .95, .12], paris ? [q * .54, 1.65, .06] : [q * .8, 1.56, .04], .34, paris ? .055 : .085); const g = (x, y, z) => f(x, y, .12 + (z - .12) * 1.55) * .8; g.k = .12; return g; }), holes = [-1, 1].map(q => paris ? ball([q * .515 * ew, 1.23, .36], [.17, .31 * eh, .19]) : limb([q * .5, 1.08, .4], [q * .73, 1.45, .24], .19, .08));
  const skull = carve(melt([ball([0, .54, .2], [paris ? .7 : .64, .61, .68]), ...[-1, 1].map(q => ball([q * (paris ? .32 : .29), .37, .48], [.31, .3, .36])), limb([0, .74, .6], [0, .46, .96], .22, .15), ball([.14, .3, .94], [.19, .155, .18]), ball([-.14, .3, .94], [.19, .155, .18]), ball([0, .17, .86], [.17, .12, .16]), ball([0, .02, -.05], [.44, .4, .46]), ...ears], .2), holes, .05);
  const on = (x, y) => { let z = 1.6; for (let i = 0; i < 80; i++) { const d = skull(x, y, z); if (d < .002) break; z -= Math.max(.002, d * .6); } return z; }, EX = .285, EY = .6, ez = on(EX, EY);
  const head = skin(skull, [-1.1, -.5, -.75], [1.1, 1.8, 1.35], .056 * k, (x, y, z, n) => {
    const w = noise(x * 3 + 5, y * 3 + z), ax = Math.abs(x), hole = holes.some(h => h(x, y, z) < .035) && n[2] > -.2 && y > .9, eye = Math.hypot((ax - EX) * 1, (y - EY) * 1.12), rim = z > .4 ? sm(.25, .215, eye) : 0; if (hole) return mix(PINK, O, sm(1.1, 1.5, y) * .3 + sm(.02, .035, Math.min(...holes.map(h => h(x, y, z)))) * .6);
    if (paris) return mix(mul(O, .85 + .4 * w), LINE, rim);
    let c = tabby(ax * 15 + sm(.5, .9, y) * 1 + 1.2 + (ax > .42 ? y * 13 - ax * 8 : 0) + w * 1.5, w); if (y > 1.02) c = mul(O, .92 + .14 * w); if (y < .74 && ax < .42) c = mul(O, 1.02);
    /* the white line runs beside the bridge of the nose, not in the middle; the bridge stays orange, and the orange reaches under both eyes */
    const X = x / 1.17, Y = y / 1.17, q = .035 * (w - .5), mid = .1 + .02 * Math.sin(Y * 9) - .035 * sm(.7, 1, Y), wide = .058 * sm(.96, .62, Y) + .06 * sm(.5, .4, Y), stripe = sm(wide + .03, wide - .03, Math.abs(X - mid) + q) * sm(.95, .8, Y), front = sm(.25, .55, z);
    const top = X < 0 ? .3 + .12 * Math.exp(-(((X + .15) / .07) ** 2)) - .1 * sm(-.3, -.5, X) : .3 + .16 * Math.exp(-(((X - .13) / .08) ** 2)) - .1 * sm(.32, .5, X), under = sm(top + .04, top - .04, Y + q) * (Math.abs(X) < .075 && Y > .37 ? sm(.04, .075, Math.abs(X)) : 1), white = Math.max(stripe * front, under * front, sm(.3, .12, y + .25 * (w - .5) + ax * .16)); c = mix(c, W, white);
    c = mix(c, LINE, rim * .7 * (1 - white * .92)); if (z > .9 && y > .33 && y < .42 && ax < .012) c = LINE; return c; });
  const HB = new Builder(); HB.append(head, new T.Matrix4());
  const iris = rgb(paris ? '#d3e04a' : '#cdb74a'), iris2 = rgb(paris ? '#8fae2c' : '#7c7a22'), black = [.008, .006, .008];
  for (const q of [-1, 1]) { const g = new T.SphereGeometry(1, 44, 32).rotateX(Math.PI / 2), P = g.attributes.position, C = [], f = [q * .2, .02, .98]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = x - f[0], v = y - f[1], r = Math.hypot(u, v); C.push(...(z < 0 || r > .8 ? black : Math.hypot(u / (paris ? .3 : .42), v / .56) < 1 ? black : mix(mix(iris, iris2, sm(.35, .75, r)), black, sm(.7, .8, r)))); } g.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); HB.append(g, HB.at(q * EX, EY, ez - .135, .205, .19, .185), 20);
    HB.sph(q * EX + .055, EY + .07, ez + .03, .036, .04, .016, '#ffffff', { seg: 8, glow: .8 }); for (let i = 0; i < 4; i++) HB.tube([[q * .2, .34 - i * .03, 1.02], [q * .6, .36 - i * .07, 1.12 - i * .03], [q * (1.02 - i * .03), .37 - i * .13, .96 - i * .04]], .0085, paris ? '#8a8894' : '#ffffff', { n: 6, rs: 3, glow: paris ? 0 : .1 }); }
  { const nz = on(0, .43); HB.raw(new T.SphereGeometry(1, 14, 10), HB.at(0, .435, nz - .012, .1, .062, .055), paris ? '#2a262c' : '#e8736e', { win: 12 }); HB.tube([[0, .4, nz + .0], [0, .33, on(0, .33) + .005]], .011, paris ? '#050506' : '#a8645a', { n: 3, rs: 4 }); for (const q of [-1, 1]) HB.tube([[0, .33, on(0, .33) + .004], [q * .08, .27, on(q * .08, .27) + .004], [q * .19, .29, on(q * .19, .29) + .002]], .011, paris ? '#050506' : '#a8645a', { n: 6, rs: 4 }); }
  if (paris) { HB.raw(new T.TorusGeometry(.485, .065, 8, 30), HB.at(0, -.13, .02, 1, 1, 1, 0, 1.3), '#f0b51e', { win: 12 }); HB.sph(0, -.24, .53, .085, .1, .085, '#ffd860', { seg: 10, k: 20 }); }
  // ---- legs
  const paw = [ball([0, -1.17, .17], [.225, .15, .3]), ball([.1, -1.19, .36], [.09, .1, .11]), ball([-.1, -1.19, .36], [.09, .1, .11])], toes = (x, y, z, c) => z > .33 && y < -1.1 && Math.abs(Math.abs(x) - .0) < .022 ? mul(c, .72) : c;
  const fore = skin(melt([limb([0, .25, -.02], [0, -1.12, .02], .27, .15), ...paw], .16), [-.5, -1.45, -.5], [.5, .65, .65], .062 * k, (x, y, z) => { if (paris) return toes(x, y, z, mul(O, 1)); const w = noise(x * 4, y * 3 + z); return toes(x, y, z, mix(W, O, sm(.3, .6, y + .3 * (w - .5) - z * .3))); });
  const hind = skin(melt([ball([0, -.02, .02], [.33, .52, .46]), limb([0, -.3, -.02], [0, -.8, -.24], .24, .145), limb([0, -.8, -.24], [0, -1.12, .02], .145, .14), ...paw], .18), [-.5, -1.45, -.7], [.5, .65, .65], .062 * k, (x, y, z) => { if (paris) return toes(x, y, z, mul(O, 1)); const w = noise(x * 4 + 3, y * 3 + z); return toes(x, y, z, mix(tabby(y * 11 + w * 4, w), W, sm(-.5, -.75, y + .3 * (w - .5)))); });
  // ---- the tail: small pieces with rings
  const TN = 8, tail = Array.from({ length: TN }, (_, i) => { const r0 = (paris ? .15 : .175) * (1 - i * .035), r1 = (paris ? .15 : .175) * (1 - (i + 1) * .035), e = i === TN - 1; return skin(limb([0, 0, 0], [0, 0, e ? -.3 : -.36], r0, e ? r1 * .8 : r1), [-.3, -.3, -.6], [.3, .3, .3], .06 * k, (x, y, z) => paris ? O : mix(mul(O, 1), D, sm(-.2, .35, Math.sin((i * .34 - z) * 9.2)) * .95)); });
  const out = { body, head: HB.geo().scale(1.13, 1.1, 1.1), fore, hind, tail }; memo.set(key, out); return out;
}

export function makeCat(paris, mat, fine = 1) {
  const S = shapes(!!paris, !!fine), g = new T.Group(), rig = new T.Group(), M = q => new T.Mesh(q, mat); g.add(rig); if (paris) rig.scale.set(.84, 1.03, .98);
  const body = M(S.body), head = M(S.head), L = [[-.36, 1], [.36, 1], [-.38, 0], [.38, 0]].map(([x, f]) => { const m = M(f ? S.fore : S.hind); m.userData = { x, f }; rig.add(m); return m; }), tail = []; rig.add(body, head); let up = rig; S.tail.forEach((q, i) => { const m = M(q); m.position.z = i ? -.34 : 0; up.add(m); up = m; tail.push(m); });
  const c = { g, rig, body, head, L, tail, v: [...POSE.stand], ph: 0 }, n = tail.length;
  /* one frame: pose name, how strongly the legs walk, where the head looks */
  c.pose = (name, dt, { amp = 0, sp = 6, yaw = 0, nod = 0, tt = 0, hard = false } = {}) => {
    const G = POSE[name], v = c.v, k = hard ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 14; i++) v[i] += (G[i] - v[i]) * k;
    c.ph += dt * sp; const s = Math.sin(c.ph) * amp, breath = 1 + Math.sin(tt * (name === 'sleep' ? 1.5 : 2.2)) * .018;
    body.position.set(0, v[0] + Math.abs(Math.cos(c.ph)) * .06 * amp, 0); body.rotation.set(v[1], 0, Math.sin(c.ph) * .03 * amp); body.scale.set(breath, breath, 1);
    const lift = Math.sin(-v[1]); head.position.set(0, v[2] + Math.sin(c.ph * 2) * .04 * amp, v[3] - .25); head.rotation.set(v[4] + nod, yaw, 0);
    L.forEach((m, i) => { const f = m.userData.f, o = f ? 5 : 8, a = (i === 0 || i === 3 ? s : -s); m.position.set(m.userData.x * (f || v[1] > 0 ? 1 : 1 + Math.min(1, -v[1] / .78) * .42), v[o] + Math.max(0, Math.cos(c.ph + (i === 0 || i === 3 ? 0 : Math.PI))) * .12 * amp, v[o + 1]); m.rotation.x = v[o + 2] + a * .55; m.scale.setScalar(v[11]); if (!f) m.scale.y *= 1 - .5 * Math.min(1, Math.max(0, -v[1] / .78)); });
    tail[0].position.set(0, v[0] - lift * .95 + .1, -1.4 + lift * .5); tail[0].rotation.set(-v[12] - 1.1, Math.sin(tt * 1.3) * .22, 0); for (let i = 1; i < n; i++) tail[i].rotation.set((-v[13] - .18) * 3 / (n - 1), Math.sin(tt * 1.7 - i * .4) * .1, 0);
  };
  return c;
}
/* a cat of stone or paint, sitting still, as a part of the land */
export function statue(B, x, y, z, s, ry, fine) { const c = makeCat(false, null, fine); c.pose('sit', 1, { hard: true, tt: 1 }); c.g.position.set(x, y, z); c.g.rotation.y = ry; c.g.scale.setScalar(s); c.g.updateMatrixWorld(true); c.g.traverse(m => m.isMesh && B.append(m.geometry, m.matrixWorld)); }
