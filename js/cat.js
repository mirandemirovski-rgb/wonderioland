// Rio and Paris, shaped like the real ones. Rio: orange cap and back with darker tabby lines, a white line on the nose that opens to a white mouth,
// white chest, belly and paws, a ringed tail, amber eyes. Paris: slim, all black with a soft shine, tall ears, yellow-green eyes, a yellow collar.
import * as T from 'three';
import { Builder } from './worlds.js';
import { ball, carve, limb, melt, skin } from './sculpt.js';
import { TAU, clamp, noise, sm } from './land.js';

const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t, 0, 1)), mul = (a, k) => a.map(v => v * k);
export const POSE = { // body height and tilt, head, front legs, back legs, leg size, tail base and curl
  stand: [1.6, 0, 2.16, 1.45, 0, 1.12, .95, 0, 1.12, -.95, 0, .89, -.9, -.28],
  sit: [1.3, -.78, 2.58, .9, .05, .97, .78, .02, .56, -.28, -.42, .8, -1.9, .3],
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
    const belly = sm(.02, -.22, y + .22 * (w - .5) + .1 * sm(-.4, -1.4, z)), chest = sm(.95, 1.22, z + .3 * (w - .5) - .35 * Math.max(0, y - .1)) * sm(.95, .55, y), patch = x < 0 ? sm(.62, .4, Math.hypot(z - .12, (y + .05) * .9) + .3 * (w - .5)) : sm(.36, .2, Math.hypot(z + .55, (y + .2) * 1.1) + .2 * (w - .5));
    return mix(orange, W, Math.max(belly, chest, patch)); });
  // ---- the head: big, round and soft like in an animated film, the same face as in the studio (js/study-cat.js)
  const slim = paris ? .9 : 1, eh = paris ? 1.08 : 1, ears = [-1, 1].map(q => { const f = limb([q * .45 * slim, 1.3, 0], [q * .8 * slim, 1.98 * eh, -.02], .36, .07), g = (x, y, z) => f(x, y, .02 + (z - .02) * 1.75) * .72; g.k = .16; return g; }), holes = [-1, 1].map(q => limb([q * .52 * slim, 1.45, .22], [q * .76 * slim, 1.83 * eh, .11], .19, .045));
  const skull = carve(melt([ball([0, .86, .06], [.94 * slim, .9, .85]), ...[-1, 1].map(q => ball([q * .5 * slim, .5, .3], [.52 * slim, .4, .48])), limb([0, .84, .72], [0, .56, .9], .2, .12), ball([.12, .455, .9], [.18, .135, .15]), ball([-.12, .455, .9], [.18, .135, .15]), ball([0, .33, .8], [.17, .11, .15]), ball([0, .1, 0], [.5, .4, .46]), ...ears], .22), holes, .07);
  const on = (x, y) => { let z = 1.6; for (let i = 0; i < 80; i++) { const d = skull(x, y, z); if (d < .002) break; z -= Math.max(.002, d * .6); } return z; }, EX = .4 * slim, EY = .76;
  const head = skin(skull, [-1.3, -.45, -1], [1.3, 2.3, 1.3], .066 * k, (x, y, z, n) => {
    const w = noise(x * 2.4 + 5, y * 2.4 + z), ax = Math.abs(x), hole = holes.some(h => h(x, y, z) < .03) && n[2] > -.2 && y > 1.15, eye = Math.hypot(ax - EX, (y - EY) * .95), rim = z > .4 ? sm(.31, .25, eye) : 0; if (hole) return mix(PINK, W, sm(1.5, 1.25, y) * .4);
    if (paris) return mix(mul(O, .9 + .25 * w), LINE, rim);
    let c = tabby((ax > .5 ? y * 13 - ax * 8 : ax * 17 + 1.4) + w * 2, w); if (y < 1.05) c = mix(c, O, .35);
    /* the white line runs beside the bridge of the nose and opens softly into the white mouth */
    const front = sm(.2, .5, z), mid = .1 + .025 * Math.sin(y * 6) - .05 * sm(1, 1.4, y), wide = .03 + .075 * sm(1.4, .75, y) + .05 * sm(.8, .55, y), stripe = sm(wide + .05, wide - .05, Math.abs(x - mid)) * sm(1.42, 1.2, y), top = .47 + .12 * Math.exp(-(((ax - .15) / .13) ** 2)) - .3 * sm(.3, .8, ax);
    c = mix(c, W, Math.max(Math.max(stripe, sm(top + .06, top - .06, y)) * front, sm(.26, .14, y + ax * .12) * sm(-.1, .2, z))); return mix(c, LINE, rim * .55); });
  const HB = new Builder(); HB.append(head, new T.Matrix4());
  const iris = rgb(paris ? '#c9d64a' : '#b8a43c'), iris2 = rgb(paris ? '#8fae2c' : '#7d6a22'), black = [.012, .008, .008];
  for (const q of [-1, 1]) { const g = new T.SphereGeometry(1, 44, 32).rotateX(Math.PI / 2), P = g.attributes.position, C = [], ez = on(q * EX * 1.5, EY) - .02; for (let i = 0; i < P.count; i++) { const y = P.getY(i), r = Math.hypot(P.getX(i), y); C.push(...(P.getZ(i) < 0 || r > .93 ? black : mix(mix(black, [.05, .032, .02], sm(.1, -.6, y)), mix(iris2, iris, sm(.4, -.6, y)), sm(.7, .78, r)))); } g.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); HB.append(g, HB.at(q * EX, EY, ez, .262, .275, .17, q * .3, -.04), 20);
    /* two small lights, on the same side in both eyes */
    const lit = (u, v, r, p) => { const h = Math.sqrt(1 - u * u - v * v) * .17, X = u * .262, a = q * .3; HB.sph(q * EX + X * Math.cos(a) + h * Math.sin(a), EY + v * .275, ez + h * Math.cos(a) - X * Math.sin(a) + .004, r, r * 1.1, .014, '#ffffff', { seg: 12, glow: p, ry: a }); }; lit(-.26, .34, .054, .9); lit(.27, -.34, .026, .35);
    for (let i = 0; i < 3; i++) HB.tube([[q * .24, .5 - i * .04, 1], [q * .72, .58 - i * .06, .98 - i * .04], [q * (1.26 - i * .04), .5 - i * .13, .72 - i * .06]], .008, paris ? '#8a8894' : '#ffffff', { n: 6, rs: 3, glow: paris ? 0 : .1 }); }
  { const nz = on(0, .57), t = (x, y) => [x, y, on(x, y) + .008], col = paris ? '#050506' : '#a8645a'; HB.raw(new T.SphereGeometry(1, 16, 12), HB.at(0, .575, nz + .01, .09, .06, .05), paris ? '#2a262c' : '#ee8a84', { win: 12 }); HB.tube([t(0, .53), t(0, .455)], .013, col, { n: 3, rs: 4 }); for (const q of [-1, 1]) HB.tube([t(0, .46), t(q * .06, .412), t(q * .12, .406), t(q * .17, .432)], .013, col, { n: 8, rs: 4 }); }
  if (paris) { HB.raw(new T.TorusGeometry(.56, .075, 8, 30), HB.at(0, -.13, .02, 1, 1, 1, 0, 1.3), '#f0b51e', { win: 12 }); HB.sph(0, -.24, .62, .085, .1, .085, '#ffd860', { seg: 10, k: 20 }); }
  // ---- legs
  const paw = [ball([0, -1.16, .15], [.25, .175, .29]), ball([.1, -1.19, .36], [.09, .1, .11]), ball([-.1, -1.19, .36], [.09, .1, .11])], toes = (x, y, z, c) => z > .33 && y < -1.1 && Math.abs(Math.abs(x) - .0) < .022 ? mul(c, .72) : c;
  const fore = skin(melt([limb([0, .25, -.02], [0, -1.12, .02], .31, .2), ...paw], .16), [-.5, -1.45, -.5], [.5, .65, .65], .062 * k, (x, y, z) => { if (paris) return toes(x, y, z, mul(O, 1)); const w = noise(x * 4, y * 3 + z); return toes(x, y, z, mix(W, O, sm(.3, .6, y + .3 * (w - .5) - z * .3))); });
  const hind = skin(melt([ball([0, -.02, .02], [.33, .52, .46]), limb([0, -.3, -.02], [0, -.8, -.24], .26, .18), limb([0, -.8, -.24], [0, -1.12, .02], .18, .18), ...paw], .18), [-.5, -1.45, -.7], [.5, .65, .65], .062 * k, (x, y, z) => { if (paris) return toes(x, y, z, mul(O, 1)); const w = noise(x * 4 + 3, y * 3 + z); return toes(x, y, z, mix(tabby(y * 11 + w * 4, w), W, sm(-.5, -.75, y + .3 * (w - .5)))); });
  // ---- the tail: small pieces with rings
  const TN = 8, tail = Array.from({ length: TN }, (_, i) => { const r0 = (paris ? .15 : .175) * (1 - i * .035), r1 = (paris ? .15 : .175) * (1 - (i + 1) * .035), e = i === TN - 1; return skin(limb([0, 0, 0], [0, 0, e ? -.3 : -.36], r0, e ? r1 * .8 : r1), [-.3, -.3, -.6], [.3, .3, .3], .06 * k, (x, y, z) => paris ? O : mix(mul(O, 1), D, sm(-.2, .35, Math.sin((i * .34 - z) * 9.2)) * .95)); });
  const out = { body, head: HB.geo().scale(.96, .94, .94), fore, hind, tail }; memo.set(key, out); return out;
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
