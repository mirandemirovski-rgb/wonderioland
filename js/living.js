// Rio and Paris, alive in the city. Rio does anything, also the impossible. Paris only walks, and does not care.
// What Rio does depends only on the clock, so two people who look at the same moment see the same Rio.
import * as T from 'three';
import { TAU, clamp, coast, lerp, riverX, sm } from './land.js';
import { createBears } from './bears.js';

const CAT = .37, TOM = .34;                              // Rio and Paris on the ground, next to the bears, the lamps and the doors
export const SLOT = 100;                                  // seconds for one adventure
/* [id, title, what we say about it] */
export const ACTS = [
  ['stroll', 'The inspection', 'He walks round the lake and checks that everything is where he left it.'],
  ['nap', 'Working from home', 'Please do not disturb him. He is in a very long meeting with a cushion.'],
  ['carpet', 'The borrowed carpet', 'He has no licence. The carpet has no brakes. Neither of them sees a problem.'],
  ['giant', 'A growing boy', 'He grew a little overnight. The harbour has asked him to walk slowly.'],
  ['cape', 'The emergency', 'Three districts away, somebody opened a bag of treats. He was there before the sound.'],
  ['surf', 'Off season', 'He hates water. He loves being seen above it.'],
  ['space', 'Ten minutes off the planet', 'It was too loud down there. He will come back when dinner is ready.'],
  ['moon', 'Night fishing', 'He catches small stars and throws them back. It is not about the fish.'],
  ['train', 'First class', 'He travels on the roof, without a ticket. Nobody has found the courage to ask.'],
  ['umbrella', 'A change of wind', 'He arrived with the east wind and one umbrella. He brought no luggage and no explanation.'],
  ['ball', 'Public transport', 'The missing yarn was never missing. It is his vehicle.'],
  ['clones', 'The committee', 'Five meetings at the same hour, so he sent five of himself. All of them voted for lunch.'],
];
const POSE = { // body height and tilt, head, front legs, back legs, leg size, tail base and curl
  stand: [1.75, 0, 2.35, 1.5, 0, 1.25, .95, 0, 1.25, -.95, 0, 1, -.9, -.28],
  sit: [1.5, -.78, 2.95, .95, .05, 1.2, .8, .02, .55, -.35, -1.35, 1, -1.9, .3],
  sleep: [.72, 0, .95, 1.4, .3, .5, 1, -1.5, .5, -.6, -1.5, .55, -1.5, .5],
  fly: [1.75, 0, 2.2, 1.6, -.1, 1.65, 1.2, -1.45, 1.6, -1.2, 1.4, 1, -1.5, .06],
};

export function createLiving({ roomy, open, mk, mat, scene, deck, along, WAY, cars, spots, noMirror, calm }) {
  const glass = (geo, col, op) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); return m; };

  /* Both are drawn after the real two. Rio: orange back and cap, white face line, chest and front legs, striped tail. Paris: slim, all black, tall ears, pale green eyes, a yellow collar. */
  function cat(paris) {
    const O = paris ? '#17161b' : '#d9822f', W = paris ? '#1d1c22' : '#fff6ec', D = paris ? '#121116' : '#b45a1e', eye = paris ? '#c6e59a' : '#f2c25a', ear = paris ? '#2a2329' : '#e9a48c';
    const g = new T.Group(), rig = new T.Group(); g.add(rig); const G = { glow: paris ? .05 : .16 }; if (paris) rig.scale.set(.84, 1.04, .98);
    const body = mk(b => { b.sph(0, 0, 0, .84, .82, 1.6, O, G); b.sph(0, -.02, .9, .74, .82, .82, W, G); b.sph(0, .2, .72, .7, .66, .72, O, G); b.sph(0, -.02, -.85, .8, .8, .85, O, G); b.sph(0, -.24, .1, .78, .64, 1.36, W, G); b.sph(0, -.02, 1.3, .58, .7, .54, W, G); if (!paris) { b.sph(-.62, -.02, .1, .3, .42, .4, W, G); for (const z of [-1.1, -.6, -.1, .4]) b.sph(0, .3, z, .7, .56, .1, D, G); } });
    const head = mk(b => { b.sph(0, .5, .35, .86, .76, .74, O, G); b.sph(0, .3, .88, .43, .32, .34, W, G); b.sph(0, .76, .82, .15, .4, .26, W, G); b.sph(0, .43, 1.19, .09, .065, .07, paris ? '#2c2a30' : '#f09a94', G); if (paris) b.raw(new T.TorusGeometry(.6, .1, 6, 22), b.at(0, -.1, .12, 1, 1, 1, 0, 1.25), '#f2b823', { glow: .35 });
      for (const q of [-1, 1]) { b.raw(new T.ConeGeometry(.38, paris ? 1.12 : .96, 4), b.at(q * .52, paris ? 1.42 : 1.32, .25, 1, 1, .6, 0, 0, -q * .22), O); b.raw(new T.ConeGeometry(.24, paris ? .8 : .7, 4), b.at(q * .52, paris ? 1.36 : 1.26, .36, 1, 1, .5, 0, 0, -q * .22), ear); b.sph(q * .33, .57, 1, .14, .16, .07, eye, { glow: 1.2 }); b.sph(q * .33, .57, 1.066, .05, .13, .03, '#1a0d05'); } });
    const leg = f => mk(b => { b.sph(0, -.5, 0, .27, .72, .31, f ? W : O, G); b.sph(0, -1.08, .1, .29, .18, .38, W, G); });
    const L = [[-.42, 1], [.42, 1], [-.42, 0], [.42, 0]].map(([x, f]) => { const m = leg(f); m.userData = { x, f }; rig.add(m); return m; });
    const tail = []; let up = rig; for (let i = 0; i < 4; i++) { const m = mk(b => b.sph(0, 0, -.36, .2 - i * .02, .2 - i * .02, .46, i % 2 ? D : O, G)); m.position.z = i ? -.62 : 0; up.add(m); up = m; tail.push(m); }
    rig.add(body, head); scene.add(g);
    const shade = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#05040c', transparent: true, opacity: .34, depthWrite: false })); scene.add(shade); noMirror.push(shade);
    const c = { g, rig, body, head, L, tail, shade, v: [...POSE.stand], ph: 0 };
    /* one frame: pose name, how strongly the legs walk, where the head looks */
    c.pose = (name, dt, { amp = 0, sp = 6, yaw = 0, nod = 0, tt = 0, hard = false } = {}) => {
      const G = POSE[name], v = c.v, k = hard ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 14; i++) v[i] += (G[i] - v[i]) * k;
      c.ph += dt * sp; const s = Math.sin(c.ph) * amp, breath = 1 + Math.sin(tt * (name === 'sleep' ? 1.5 : 2.2)) * .025;
      body.position.set(0, v[0] + Math.abs(Math.cos(c.ph)) * .07 * amp, 0); body.rotation.x = v[1]; body.scale.set(breath, breath, 1);
      const lift = Math.sin(-v[1]); head.position.set(0, v[2] + Math.sin(c.ph * 2) * .05 * amp, v[3] - .25); head.rotation.set(v[4] + nod, yaw, 0);
      L.forEach((m, i) => { const f = m.userData.f, o = f ? 5 : 8; m.position.set(m.userData.x, v[o], v[o + 1]); m.rotation.x = v[o + 2] + ((i === 0 || i === 3) ? s : -s) * .6; m.scale.setScalar(v[11]); });
      tail[0].position.set(0, v[0] - lift * .95 + .12, -1.45 + lift * .55); tail[0].rotation.set(-v[12] - 1.1, Math.sin(tt * 1.3) * .25, 0); for (let i = 1; i < 4; i++) tail[i].rotation.set(-v[13] - .18, Math.sin(tt * 1.7 - i * .8) * .22, 0);
    };
    return c;
  }
  const rio = cat();
  const twins = Array.from({ length: 4 }, () => cat()); twins.forEach(t => { t.g.visible = t.shade.visible = false; });
  const paris = cat(true);

  /* ---------- the things Rio uses ---------- */
  const prop = {}, add = (k, m, on = rio.g) => { m.visible = false; on.add(m); (prop[k] ||= []).push(m); return m; };
  const carpet = add('carpet', mk(b => { b.box(0, -.14, 0, 4.2, .14, 6, '#8e2140'); b.box(0, -.02, 0, 3.4, .05, 5.2, '#d8a23c', { glow: .2 }); b.box(0, .02, 0, 2.9, .05, 4.7, '#2b3f86', { glow: .12 }); for (const z of [-3.1, 3.1]) for (let i = 0; i < 9; i++) b.box(-1.9 + i * .475, -.12, z, .12, .08, .5, '#f0c878', { glow: .3 }); }));
  const cape = add('cape', mk(b => { b.box(0, 0, -1.5, 1.9, .08, 3.4, '#c0203c', { glow: .25 }); b.box(0, .05, 0, 1.5, .2, .4, '#f0c14a', { glow: .4 }); })); cape.position.set(0, 2.55, .7);
  add('surf', mk(b => { b.sph(0, -.05, 0, 1.15, .16, 4, '#f4efe2', { glow: .15 }); b.sph(0, .02, 0, .22, .14, 3.7, '#e0526b', { glow: .2 }); b.box(0, -.8, -2.9, .1, .7, .7, '#e0526b'); }));
  add('surf', glass(new T.ConeGeometry(2.2, 5, 14, 1, true).rotateX(Math.PI / 2).translate(0, -.6, -4.6), '#dff4ff', .3));
  const bowl = add('space', glass(new T.SphereGeometry(1.5, 20, 14), '#cfe8ff', .13)); bowl.position.set(0, 2.85, 1.55);
  const pack = add('space', mk(b => { b.box(0, .4, -.1, 1.3, .7, 1.5, '#e9e9ef', { glow: .1 }); b.cyl(-.4, .1, -1.1, .2, .3, .5, 8, '#8b8f9c'); b.cyl(.4, .1, -1.1, .2, .3, .5, 8, '#8b8f9c'); b.sph(-.4, .2, -1.4, .2, .2, .5, '#ffb35a', { glow: 2 }); b.sph(.4, .2, -1.4, .2, .2, .5, '#ffb35a', { glow: 2 }); })); pack.position.set(0, 2.2, 0);
  add('moon', mk(b => { const p = []; for (let i = 0; i <= 44; i++) { const a = -2.75 + i / 44 * 2.36, w = Math.sin(i / 44 * Math.PI); b.sph(0, 5.2 + Math.sin(a) * 6, Math.cos(a) * 6, .35 + w * .8, .28 + w * 1.05, .28 + w * 1.05, '#ffe9b0', { glow: .95, seg: 10 }); } b.tube([[0, 2.2, 1.3], [0, 3.6, 4.2], [0, 4.4, 6.6]], .07, '#8a5d43', { n: 10, rs: 5 }); b.tube([[0, 4.4, 6.6], [0, 0, 6.7], [0, -5, 6.7]], .03, '#fff2d0', { n: 4, rs: 4, glow: .8 }); b.sph(0, -5.3, 6.7, .42, .42, .42, '#fff0b0', { glow: 2.2, seg: 8 }); }));
  add('umbrella', mk(b => { for (let j = 0; j < 8; j++) b.raw(new T.SphereGeometry(3, 3, 6, j / 8 * TAU, TAU / 8, 0, 1.25), b.at(0, 4.6, 1, 1, .72, 1), j % 2 ? '#fff1de' : '#b3122e', { glow: .2 }); b.cyl(0, 1.9, 1, .07, .07, 5.1, 6, '#5a3d2e'); b.sph(0, 6.95, 1, .14, .3, .14, '#f0c14a', { seg: 7, glow: .5 }); }));
  const ball = mk(b => { b.sph(0, 0, 0, 2.2, 2.2, 2.2, '#3f6fd0', { glow: .12 }); for (let i = 0; i < 7; i++) { const p = []; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, q = i * .45; p.push([Math.cos(a) * 2.2, Math.sin(a) * 2.2 * Math.cos(q), Math.sin(a) * 2.2 * Math.sin(q)]); } b.tube(p, .1, i % 2 ? '#6f9af0' : '#2c50a4', { closed: true, n: 32, rs: 4, glow: .1 }); } }); ball.visible = false; scene.add(ball);

  /* ---------- where he is and how, for each adventure: t = seconds since it began, a = seconds on the wall clock ---------- */
  const way = (w, u) => { const p = along(w, u), q = along(w, u + .8); return { p: [p[0], deck(p[0], p[1]) + .02, p[1]], ry: Math.atan2(q[0] - p[0], q[1] - p[1]) }; };
  const ring = (r, a, y) => ({ p: [Math.cos(a) * r, y, Math.sin(a) * r], ry: Math.atan2(-Math.sin(a), Math.cos(a)) });
  const from = n => (n * 47) % 100;
  const DO = {
    stroll(t, a, n) { const m = t % 25, walk = m < 17, d = Math.floor(t / 25) * 17 + Math.min(m, 17); return { ...way(WAY[0], from(n) + d * .95), pose: walk ? 'stand' : 'sit', amp: walk ? 1 : 0, sp: 6.5, yaw: walk ? 0 : Math.sin(t * .9) * .7, s: CAT, floor: 1 }; },
    nap(t, a, n) { const q = spots[n % spots.length]; return { p: [q[0] - .5, q[1], q[2]], ry: q[3], pose: 'sleep', s: CAT * 1.5, floor: 1 }; },
    carpet(t, a, n) { const b = from(n) + t * .1; return { ...ring(33 + Math.sin(t * .17) * 7, b, 13 + Math.sin(t * .7) * 2), rz: -.16 + Math.sin(t * .9) * .06, rx: Math.sin(t * .7) * .08, pose: 'sit', yaw: Math.sin(t * .5) * .6, s: 1.9 }; },
    giant(t, a, n) { const b = 1.05 + t * .0085; return { ...ring(coast(b) + 17, b, -5.2 + Math.abs(Math.sin(t * 1.1)) * .5), pose: 'stand', amp: .75, sp: 1.1, yaw: .55 + Math.sin(t * .35) * .35, s: 7.5 }; },
    cape(t, a, n) { const b = from(n) + t * .32; return { ...ring(35 + Math.sin(t * .4) * 7, b, 27 + Math.sin(t * .55) * 11), rz: -.32, rx: -Math.cos(t * .55) * .3, pose: 'fly', s: 2.1 }; },
    surf(t, a, n) { const b = 1.2 + t * .035; return { ...ring(coast(b) + 9 + Math.sin(t * .6) * 2.4, b, -.35 + Math.sin(t * 1.5) * .18), rz: Math.cos(t * .6) * .22, pose: 'stand', yaw: Math.sin(t * .6) * .3, s: 1.8 }; },
    space(t, a, n) { const b = from(n) + t * .02; return { p: [Math.cos(b) * 28, 57 + Math.sin(t * .4) * 3, Math.sin(b) * 28], ry: t * .16, rx: t * .21, rz: Math.sin(t * .2) * .5, pose: 'fly', amp: .25, sp: 1.2, s: 2.2 }; },
    moon(t, a, n) { return { p: [-6 + Math.sin(t * .05) * 5, 38 + Math.sin(t * .35) * 1.2, 34], ry: .5 + Math.sin(t * .22) * .12, rz: Math.sin(t * .5) * .04, pose: 'sit', nod: .25, s: 2.2 }; },
    train() { const c = cars[2]; return { p: [c.position.x, c.position.y + 2.05, c.position.z], ry: c.rotation.y + Math.PI, pose: 'sit', yaw: Math.sin(performance.now() / 1900) * .6, s: .8 }; },
    umbrella(t, a, n) { const k = clamp(t / 82, 0, 1), q = [-34 + (n % 3) * 32, 46 - (n % 2) * 8], x = q[0] + Math.sin(t * .22) * 14 * (1 - k), z = q[1] + Math.cos(t * .17) * 10 * (1 - k), g = deck(x, z); return { p: [x, Math.max(g, lerp(52, g, k)), z], ry: t * .12 * (1 - k), rz: Math.sin(t * .8) * .14 * (1 - k), pose: k < 1 ? 'sit' : 'stand', s: lerp(1.5, CAT, sm(.55, 1, k)), floor: k >= 1 }; },
    ball(t, a, n) { const w = way(WAY[2], from(n) * 3 + t * 3); return { ...w, p: [w.p[0], w.p[1] + 1.76, w.p[2]], pose: 'stand', amp: 1, sp: 9, rz: Math.sin(t * 2.3) * .07, s: CAT, roll: t * 3 / .88, base: w.p[1] }; },
    clones(t, a, n) { return { ...way(WAY[1], from(n) * 3 + 14 + t * 1.1), pose: 'stand', amp: 1, sp: 6.5, s: CAT, floor: 1, line: u => way(WAY[1], from(n) * 3 + 14 + t * 1.1 - u) }; },
  };
  const bears = createBears({ roomy, open, mk, mat, scene, deck, along, way: WAY[1], noMirror, calm });
  DO.family = () => { const f = bears.family(); return { ...(f?.rio || rio.last), pose: 'sit', yaw: Math.sin(performance.now() / 1400) * .5, s: CAT, floor: 1 }; };
  const order = c => { const l = ACTS.map(x => x[0]); let s = (c * 7919 + 17) % 2147483647 || 1; for (let i = l.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  let own = null, hop = -1, cur = null, sleepy = false, now = { act: '', t: 0 };
  const clock = () => Date.now() / 1000;
  function plan(a) {
    if (sleepy) return { act: 'nap', t: 20, n: Math.floor(a / 86400) };
    if (bears.family()) return { act: 'family', t: bears.family().k * 1.1, n: 0 };
    if (own && a - own.a < SLOT) return { act: own.act, t: a - own.a, n: Math.floor(own.a) };
    if (calm) return { act: 'nap', t: 20, n: Math.floor(a / 86400) };
    const n = Math.floor(a / SLOT), c = Math.floor(n / ACTS.length); let l = order(c); const before = order(c - 1).at(-1); if (l[0] === before) l = [...l.slice(1), l[0]];
    return { act: l[n % ACTS.length], t: a - n * SLOT, n };
  }
  const put = (c, o, k) => { const s = o.s * k; c.g.position.set(...o.p); c.g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); c.g.scale.setScalar(Math.max(.001, s)); c.shade.visible = c.g.visible && !!o.floor && k > .3; c.shade.position.set(o.p[0], o.p[1] + .09, o.p[2]); c.shade.scale.set(1.15 * s, 1, 1.7 * s); c.shade.rotation.y = o.ry || 0; };

  function step(dt, tt) {
    const a = clock(), w = plan(a), o = DO[w.act](w.t, a, w.n), hard = cur !== w.act; now = w;
    if (hard) { cur = w.act; for (const k in prop) prop[k].forEach(m => m.visible = k === cur); ball.visible = cur === 'ball'; twins.forEach(t => t.g.visible = t.shade.visible = cur === 'clones'); }
    const k = calm || sleepy ? 1 : sm(0, 1.1, w.t) * sm(0, 1.1, SLOT - w.t);           // he appears and disappears softly
    if (hop >= 0) { hop += dt * 1.5; if (hop > 1) hop = -1; } const j = hop >= 0 ? Math.sin(hop * Math.PI) : 0;
    rio.pose(o.pose, dt, { ...o, tt, hard }); put(rio, { ...o, p: [o.p[0], o.p[1] + j * 2 * Math.min(o.s, 2), o.p[2]] }, k); rio.r = o.s; rio.k = k; if (hop >= 0) rio.g.rotation.y += hop * TAU;
    if (cur === 'cape') { cape.rotation.x = .12 + Math.sin(tt * 7) * .09; cape.scale.x = 1 + Math.sin(tt * 9) * .06; }
    if (cur === 'carpet') carpet.rotation.z = Math.sin(tt * 2.4) * .05;
    if (cur === 'ball') { ball.position.set(o.p[0], o.base + .88 * k, o.p[2]); ball.rotation.set(o.roll, o.ry, 0, 'YXZ'); ball.scale.setScalar(Math.max(.001, k * .4)); }
    if (cur === 'clones') twins.forEach((t, i) => { const q = o.line((i + 1) * 1.75); t.pose('stand', dt, { amp: 1, sp: 6.5, tt: tt + i, hard, yaw: i === 3 ? Math.sin(tt) * .8 : 0 }); put(t, { ...q, s: CAT * (1 - i * .08), floor: 1 }, k); });
    // Paris: a slow walk, a long look at nothing, a sleep. Near Rio, he looks the other way
    const C = 170, n = Math.floor(a / C), m = calm ? 100 : a - n * C, d = (n % 5000) * 85 + Math.min(m, 85), q = way(WAY[1], -d * .5), act = m < 85 ? 'stand' : m < 115 ? 'sit' : 'sleep', back = m > 163 ? 'stand' : act;
    q.ry += Math.PI; { const near = Math.hypot(rio.g.position.x - q.p[0], rio.g.position.z - q.p[2]) < 9, side = Math.sign(Math.sin(Math.atan2(rio.g.position.x - q.p[0], rio.g.position.z - q.p[2]) - q.ry)) || 1; paris.pose(back, dt, { amp: act === 'stand' ? .8 : 0, sp: 4, tt: tt * .7, yaw: near && back !== 'sleep' ? -side * .9 : 0, nod: act === 'stand' ? .08 : 0 }); }
    // when Rio sleeps, Paris is often there too: close, awake, with his back to him
    const nap = w.act === 'nap', edge = nap ? k : calm ? 1 : Math.min(plan(a + 1.1).act === 'nap' ? sm(0, 1.1, SLOT - w.t) : 1, w.t < 1.1 && plan(a - w.t - 1).act === 'nap' ? sm(0, 1.1, w.t) : 1);
    if (nap) { if (hard) paris.v = [...POSE.sit]; paris.pose('sit', dt, { tt: tt * .7, yaw: Math.sin(tt * .23) * .5 }); put(paris, { p: [o.p[0] + 1.35, o.p[1], o.p[2] + .1], ry: o.ry + .75, s: TOM * 1.5, floor: 1 }, edge); }
    else if (w.act === 'family') { const f = bears.family(); if (f) { rio.last = f.rio; paris.pose('sit', dt, { tt: tt * .7, yaw: Math.sin(tt * .23) * .3 }); put(paris, { ...f.paris, s: TOM, floor: 1 }, f.k); } }
    else put(paris, { ...q, s: TOM, floor: 1 }, edge);
    paris.r = nap ? TOM * 1.5 : TOM; paris.k = edge; paris.does = nap || w.act === 'family' ? 'near' : back === 'stand' ? 'walk' : back;
  }
  return {
    rio, paris, bubu: bears.bubu, dudu: bears.dudu, bears, step(dt, tt) { step(dt, tt); bears.step(dt, tt, { rio, paris }); }, doing: () => now.act, walks: () => paris.does,
    play(id) { own = { act: id, a: clock() }; cur = null; }, tap() { if (hop < 0 && !calm) hop = 0; }, sleep(v) { sleepy = v; },
  };
}
