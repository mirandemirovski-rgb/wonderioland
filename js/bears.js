// Bubu and Dudu, two bears of our own design. Each one has his own day and his own way round the land.
// Their day depends only on the clock, so two phones show the same. They walk opposite ways on the long path: that is why they meet.
import * as T from 'three';
import { TAU, clamp, lerp, sm } from './land.js';

export const SIZE = .42;                                   // about as tall as a street lamp
const DAY = 240, MEET = 44, STEP = .44;                   // one round: a meeting, then a walk with three stops
const STOPS = [[78, 22], [134, 24], [192, 20]];           // when a stop begins, how long it is
const HIS = { bubu: ['read', 'stretch', 'coffee', 'music', 'stars', 'wave', 'photo'], dudu: ['guitar', 'photo', 'paint', 'wave', 'coffee', 'music', 'stars'] };
const TOGETHER = ['coffee', 'dance', 'family', 'stars'];
/* what we say about it: [title, words] */
export const SAYS = {
  walk: ['A long walk', 'No plan and no hurry. The land is small, and there is always one more corner.'],
  read: ['One more page', 'It was one more page an hour ago too.'],
  coffee: ['Coffee outside', 'Warm hands, and a good view of everybody.'],
  stretch: ['A small stretch', 'It counts as sport. He checked.'],
  music: ['One good song', 'You can’t hear it. You can see it.'],
  stars: ['Looking up', 'He is looking for one that does not move. Those are the good ones.'],
  photo: ['Hold still', 'The view is perfect. His thumb is in it.'],
  paint: ['A small painting', 'It is the sea. Or a cat. He will decide at the end.'],
  guitar: ['Three chords', 'He knows three chords. They are the right three.'],
  wave: ['He saw you', 'Of all the windows in the world, he waves at this one.'],
  hug: ['Found you', 'They walk opposite ways round the land. This is the part they walk for.'],
  dance: ['No music needed', 'Nobody leads. It works anyway.'],
  family: ['All four', 'Rio sits in the middle, as agreed. Paris came too, but he is not here with anybody.'],
  bye: ['See you round the corner', 'One goes left, one goes right. The path is a circle.'],
};
/* body height, lean, turn of the head up or down, arm right [forward, out], arm left, leg right, leg left */
const P = {
  stand: [0, 0, 0, .05, .2, .05, .2, 0, 0], sit: [-.92, -.06, 0, -.55, .1, -.55, .1, -1.42, -1.42],
  read: [-.92, -.04, .3, -1.12, -.28, -1.12, -.28, -1.42, -1.42], coffee: [-.92, -.08, 0, -1.2, -.2, -.5, .1, -1.42, -1.42],
  guitar: [-.92, -.05, .15, -.75, -.5, -.9, .55, -1.42, -1.42], paint: [0, 0, .08, -1.4, .05, -.5, .15, 0, 0], photo: [0, 0, 0, -1.7, -.32, -1.7, -.32, 0, 0],
  stretch: [0, -.06, -.25, -2.9, .25, -2.9, .25, 0, 0], stars: [-.92, -.36, -.55, .55, .35, .55, .35, -1.42, -1.42], wave: [0, 0, -.06, -.1, 2.55, .05, .2, 0, 0],
  music: [0, 0, .06, -.6, .35, -.6, .35, 0, 0], hug: [0, .1, .1, -1.5, -.2, -1.5, -.2, 0, 0], dance: [0, 0, 0, -1.45, .12, -1.45, .12, 0, 0], open: [0, .04, -.05, -1.15, .75, -1.15, .75, 0, 0],
};

export function createBears({ roomy, open, mk, mat, scene, deck, along, way: W, noMirror, calm }) {
  function bear(id) {
    const bubu = id === 'bubu', F = bubu ? '#fbf6ee' : '#7d5743', L = bubu ? '#26232c' : '#694636', S = bubu ? '#fffaf2' : '#d6b291', EAR = bubu ? '#26232c' : '#70421f', IN = bubu ? '#4a4450' : '#c99467', K = bubu ? '#b3283f' : '#2e6f86', K2 = bubu ? '#8f1c31' : '#235769';
    const g = new T.Group(), rig = new T.Group(), up = new T.Group(); g.add(rig); rig.add(up); scene.add(g); const G = { glow: bubu ? .1 : .13, seg: 26 };
    // the body leans from the hips; everything above hangs on it
    const body = mk(b => {
      b.sph(0, .62, 0, .8, .88, .7, F, G); b.sph(0, 1.18, -.01, .66, .66, .57, bubu ? L : F, G); b.sph(0, .56, .2, .6, .68, .56, S, G); b.sph(0, .5, -.68, .17, .17, .15, bubu ? L : F, G);
      b.raw(new T.TorusGeometry(.44, .15, 10, 30), b.at(0, 1.66, .02, 1, .95, 1, 0, Math.PI / 2 - .08), K, { glow: .1 }); b.sph(.24, 1.55, .5, .17, .16, .12, K, { glow: .1, seg: 14 });
      b.box(.3, .92, .6, .24, .62, .07, K, { glow: .1, rz: .12, rx: -.12 }); b.box(.12, 1.02, .62, .21, .5, .07, K2, { glow: .1, rz: -.14, rx: -.12 });
    });
    const head = mk(b => {
      b.sph(0, .72, 0, .88, .8, .78, F, G); b.sph(-.4, .5, .3, .42, .4, .42, F, G); b.sph(.4, .5, .3, .42, .4, .42, F, G);
      b.sph(0, .5, .62, .37, .28, .3, S, G); b.sph(0, .63, .9, .125, .085, .07, '#1b1418', { seg: 14 }); b.sph(.03, .665, .955, .035, .02, .012, '#fff', { seg: 8, glow: .4 });
      b.tube([[0, .57, .92], [0, .47, .925]], .017, '#2a1c1e', { n: 4, rs: 5 }); b.tube([[-.15, .47, .875], [-.08, .42, .905], [0, .47, .92], [.08, .42, .905], [.15, .47, .875]], .018, '#2a1c1e', { n: 18, rs: 5 });
      for (const q of [-1, 1]) {
        b.sph(q * .62, 1.34, -.04, .29, .29, .17, EAR, G); b.sph(q * .62, 1.33, .08, .17, .17, .09, IN, G); b.sph(q * .56, .5, .58, .13, .08, .05, bubu ? '#f3b9b4' : '#b8694a', { seg: 12, glow: .1 });
        if (bubu) b.sph(q * .35, .77, .63, .2, .26, .12, L, { seg: 18, rz: q * .5, ry: q * .3 });
      }
    });
    const eyes = mk(b => { for (const q of [-1, 1]) { const z = bubu ? .745 : .7, x = q * .33; if (bubu) b.sph(x, 0, z - .015, .106, .114, .05, '#fffaf2', { seg: 14, glow: .15 }); b.sph(x, 0, z + .02, .088, .1, .045, '#140d10', { seg: 14 }); b.sph(x + .03, .04, z + .062, .03, .032, .014, '#fff', { seg: 8, glow: .9 }); } }); eyes.position.y = .79; head.add(eyes);
    const arm = q => { const m = mk(b => { b.sph(0, -.42, 0, .235, .56, .25, bubu ? L : F, G); b.sph(0, -.86, .03, .225, .235, .24, L, G); }); m.position.set(q * .6, 1.32, 0); m.userData.q = q; up.add(m); return m; };
    const leg = q => { const m = mk(b => { b.sph(0, -.38, 0, .33, .58, .35, bubu ? L : F, G); b.sph(0, -.93, .12, .32, .2, .43, L, G); b.sph(0, -.97, .5, .19, .12, .06, IN, { seg: 14 }); }); m.position.set(q * .37, 1.13, 0); m.userData.q = q; rig.add(m); return m; };
    const A = [arm(1), arm(-1)], Lg = [leg(1), leg(-1)]; up.add(body, head); up.position.y = 1.05; head.position.y = 1.72;
    const shade = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#05040c', transparent: true, opacity: .36, depthWrite: false })); scene.add(shade); noMirror.push(shade);
    /* the small things he carries */
    const prop = {}, put = (k, on, p, f) => { const m = mk(f); m.position.set(...p); m.visible = false; on.add(m); (prop[k] ||= []).push(m); };
    put('read', up, [0, .98, 1.02], b => { for (const q of [-1, 1]) { b.box(q * .3, -.03, 0, .6, .05, .78, K2, { rz: q * .18, rx: .5 }); b.box(q * .29, .02, 0, .53, .06, .7, '#fff7e6', { rz: q * .18, rx: .5, glow: .15 }); } });
    put('coffee', A[0], [0, -1.02, .24], b => { b.cyl(0, 0, 0, .15, .2, .36, 18, '#fff4e2', { glow: .12, rx: 1.2 }); b.cyl(0, .1, .02, .19, .19, .13, 18, K, { rx: 1.2 }); });
    put('music', head, [0, .72, 0], b => { b.raw(new T.TorusGeometry(.92, .06, 8, 26, Math.PI), b.at(0, .08, 0), '#2a2f45'); for (const q of [-1, 1]) { b.sph(q * .92, .02, 0, .15, .26, .26, '#e8b45a', { seg: 16, glow: .2 }); } });
    put('photo', up, [0, 1.62, 1.02], b => { b.box(0, .1, .1, .62, .42, .24, '#2b2a33'); b.box(0, .5, .1, .26, .1, .2, '#2b2a33'); b.cyl(0, .16, .24, .16, .15, .18, 16, '#8d93a3', { rx: Math.PI / 2 }); b.sph(.22, .46, .24, .04, .04, .03, '#ff9a5a', { seg: 8, glow: 1.4 }); });
    put('guitar', up, [.12, .72, .66], b => { b.sph(.34, -.05, 0, .46, .46, .13, '#c67f3a', { seg: 20, glow: .1 }); b.sph(-.18, .1, 0, .35, .35, .12, '#c67f3a', { seg: 20, glow: .1 }); b.cyl(.16, -.1, .1, .15, .15, .05, 18, '#3a2114', { rx: Math.PI / 2 }); b.box(-.85, .12, .06, 1.2, .13, .09, '#4a2c1c', { rz: -.32 }); b.box(-1.48, .3, .06, .28, .2, .08, '#2f1b12', { rz: -.32 }); });
    put('paint', rig, [0, 0, 1.75], b => { for (const [x, z] of [[-.55, 0], [.55, 0], [0, .6]]) b.cyl(x * .8, 0, z, .05, .04, 2.5, 6, '#8a5d43', { rx: z ? -.2 : .06, rz: x * -.25 }); b.box(0, 1.2, -.02, 1.5, 1.15, .07, '#fffaf0', { glow: .1, rx: .1 }); b.box(0, 1.27, -.07, 1.34, .5, .05, '#3f7fa8', { glow: .15, rx: .1 }); b.box(0, 1.77, -.03, 1.34, .48, .05, '#f3a77c', { glow: .15, rx: .1 }); b.sph(.3, 1.8, -.05, .13, .13, .04, '#fff0c0', { glow: .6, seg: 12 }); });
    put('paint', A[0], [0, -1, .1], b => { b.cyl(0, -.3, .05, .03, .04, .55, 6, '#d9b27a'); b.sph(0, -.34, .05, .06, .1, .06, '#f3a77c', { seg: 8 }); });
    const v = [...P.stand], c = { id, g, rig, r: SIZE * 1.05, k: 1, ry: null, ph: id === 'dudu' ? 2 : 0, v };
    c.pose = (name, dt, { amp = 0, sp = 6, yaw = 0, nod = 0, tt = 0, thing = '' } = {}) => {
      const G = P[name] || P.stand, k = 1 - Math.exp(-dt * 5.5); for (let i = 0; i < 9; i++) v[i] += (G[i] - v[i]) * k; c.amp = lerp(c.amp || 0, amp, k); c.ph += dt * sp; const s = Math.sin(c.ph) * c.amp, sw = Math.sin(tt * 1.5 + (id === 'dudu' ? 1.3 : 0));
      let ar = 0, al = 0, or = 0, bob = Math.abs(Math.cos(c.ph)) * .07 * c.amp, tilt = Math.sin(c.ph) * .05 * c.amp;
      if (name === 'wave') or = Math.sin(tt * 7) * .28; if (name === 'coffee') ar = -sm(.55, .95, Math.sin(tt * .8)) * .75; if (name === 'guitar') ar = Math.sin(tt * 6.5) * .16; if (name === 'paint') { ar = Math.sin(tt * 1.7) * .16; or = Math.sin(tt * 2.6) * .14; }
      if (name === 'music' || name === 'dance') { bob += Math.abs(Math.sin(tt * 3.4)) * .12; tilt += Math.sin(tt * 3.4) * .09; ar += Math.sin(tt * 3.4) * .25; al -= Math.sin(tt * 3.4) * .25; } if (name === 'stretch') tilt += Math.sin(tt * 1.4) * .16;
      rig.position.y = v[0] + bob; up.rotation.set(v[1], 0, tilt); const br = 1 + sw * .012; body.scale.set(br, 1, br);
      head.rotation.set(v[2] + nod + sw * .025, yaw, -tilt * .6 + Math.sin(tt * .7 + (id === 'dudu' ? 2 : 0)) * .05);
      A[0].rotation.set(v[3] - s * .55 + ar, 0, v[4] + or, 'ZXY'); A[1].rotation.set(v[5] + s * .55 + al, 0, -v[6], 'ZXY'); Lg[0].rotation.set(v[7] + s * .55, 0, .04 - v[7] * .14); Lg[1].rotation.set(v[8] - s * .55, 0, -.04 + v[8] * .14);
      const bl = (tt + (id === 'dudu' ? 1.7 : 0)) % 4.3; eyes.scale.y = name === 'hug' ? .16 : bl < .13 ? .12 : 1; for (const p in prop) prop[p].forEach(m => m.visible = p === thing);
    };
    c.place = (x, y, z, ry, dt, k) => { if (c.ry == null) c.ry = ry; c.ry += Math.atan2(Math.sin(ry - c.ry), Math.cos(ry - c.ry)) * (1 - Math.exp(-dt * 6)); g.position.set(x, y, z); g.rotation.y = c.ry; g.scale.setScalar(Math.max(.001, SIZE * k)); c.k = k; shade.visible = k > .3; shade.position.set(x, y + .07, z); shade.scale.set(SIZE * k * .95, 1, SIZE * k * .85); };
    return c;
  }
  const bubu = bear('bubu'), dudu = bear('dudu'), B = { bubu, dudu };

  /* hearts, for when somebody needs one */
  const hs = new T.Shape(); hs.moveTo(0, -.5); hs.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); hs.bezierCurveTo(.5, .75, .9, .1, 0, -.5);
  const hg = new T.ExtrudeGeometry(hs, { depth: .16, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -.08), hearts = Array.from({ length: 12 }, () => { const m = new T.Mesh(hg, new T.MeshBasicMaterial({ color: '#ff5f7e', transparent: true })); m.visible = false; scene.add(m); noMirror.push(m); return { m, t: 9 }; });
  const love = (c, n = 7) => { let i = 0; for (const h of hearts) if (h.t > 2.6 && i < n) { h.t = -i * .16; h.c = c; h.o = [Math.sin(i * 2.4) * .8, Math.cos(i * 1.9) * .4]; i++; } };

  /* ---------- where each one is ---------- */
  const at = (u, off) => { const p = along(W, u), q = along(W, u + .6), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / d, dz = (q[1] - p[1]) / d, x = p[0] + dz * off, z = p[1] - dx * off; return { x, z, y: deck(x, z) + .02, dir: Math.atan2(dx, dz), out: Math.atan2(dz, -dx) }; };
  const walked = t => { let s = Math.max(0, t - MEET); for (const [a, n] of STOPS) s -= clamp(t - a, 0, n); return s / (DAY - MEET - STOPS.reduce((x, y) => x + y[1], 0)); };
  // he looks toward the side from which the land is usually seen
  const south = o => Math.cos(o.out) >= 0 ? [o.out, 1] : [o.out + Math.PI, -1];
  // a free place beside the path: on the sunny side if he can, on the other side if a tree was there first
  const spots = new Map(), spot = (u, side, w, want) => { const key = `${u.toFixed(1)}|${side}|${w}`; let o = spots.get(key); if (o == null) { o = side * .7; out: for (const q of [want, want * .8, 1]) for (const s of [side, -side]) if ([-w, 0, w].every(e => { const p = at(u + e, s * q); return roomy(p.x, p.z); })) { o = s * q; break out; } if (spots.size > 60) spots.clear(); spots.set(key, o); } return o; };
  // the meeting point moves a little along the path, to a place with room for four and a free view
  const meets = new Map(), shiftOf = n => { let d = meets.get(n); if (d == null) { d = 0; const M = n * STEP % 1 * W.len; out: for (const strict of [1, 0]) for (let i = 0; i < 27; i++) { const e = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.4, u = M + e, b = at(u, 0), [face, side] = south(b); if (![-2.5, -1.2, 0, 1.2, 2.5].every(q => { const p = at(u + q, side * 1.6); return roomy(p.x, p.z, 1.05); })) continue; const p = at(u, side * 1.6); if (strict && !open(p.x, p.y, p.z, face + .25)) continue; d = e; break out; } if (meets.size > 40) meets.clear(); meets.set(n, d); } return d; };
  const MP = n => (n * STEP % 1) * W.len + shiftOf(n);
  const MO = u => spot(u, south(at(u, 0))[1], 1.3, 1.6);                 // where a meeting takes place
  let own = null, act = {}, seen = {}, last = null;
  const clock = () => Date.now() / 1000 + (own ? own.off : 0);
  function where(id, a) {
    const n = Math.floor(a / DAY), t = calm ? 28 : a - n * DAY, one = id === 'bubu' ? 1 : -1, len = W.len, M = MP(n), scene = calm ? 'coffee' : own?.scene || TOGETHER[n % TOGETHER.length];
    if (t < MEET) {
      const mid = at(M, 0), [face] = south(mid), off = MO(M), side = Math.cos(face - mid.out) > 0 ? 1 : -1, hug = t < 11, gap = hug ? .34 : scene === 'dance' ? .46 : scene === 'family' ? .98 : .54, m0 = at(M, off), m = { ...m0, face, mid: m0 }, bye = t > MEET - 5;
      if (scene === 'dance' && !hug && !bye) { const w = (t - 11) * .55 * sm(11, 14, t), c = Math.cos(w), s = Math.sin(w), x = m.x + Math.sin(m.dir + w) * -one * gap, z = m.z + Math.cos(m.dir + w) * -one * gap; return { x, z, face, mid: m0, y: deck(x, z) + .02, ry: m.dir + w + (one > 0 ? 0 : Math.PI), pose: 'dance', act: 'dance' }; }
      const q = { ...at(M - one * gap, off), face, mid: m0 }, near = m.dir + (one > 0 ? 0 : Math.PI); if (hug) return { ...q, ry: near, pose: t < 1.5 ? 'open' : 'hug', act: 'hug' };
      if (bye) return { ...q, ry: near, pose: 'wave', act: 'bye' };
      return { ...q, ry: face, pose: scene === 'family' || scene === 'dance' ? 'sit' : scene, act: scene, thing: scene === 'coffee' ? 'coffee' : '', turn: Math.sin(t * .45) > .2 ? one * -side * .75 : 0 };
    }
    const k = walked(t), go = shiftOf(n + 1) - shiftOf(n), u = M + k * (one > 0 ? STEP * len + go : go - (1 - STEP) * len), s = STOPS.findIndex(([b, w]) => t >= b && t < b + w), base = at(u, 0), [face, side0] = south(base), meet = 1 - sm(MEET, MEET + 5, t), again = sm(DAY - 6, DAY, t);
    const lane = one * 1; let off = lerp(lane, MO(M), meet); off = lerp(off, MO(MP(n + 1)), again); let sh = s >= 0 ? 1 : 0;
    if (s >= 0) { const [b, w] = STOPS[s]; sh = sm(b, b + 2.5, t) * (1 - sm(b + w - 2.5, b + w, t)); off = lerp(off, spot(u, lane, .2, 1.6), sh); }
    // at the ends of the walk they stand a little apart, not inside each other
    const gu = -one * .4 * Math.max(meet, again), o = at(u + gu, off), a2 = HIS[id][(n * 3 + Math.max(0, s)) % HIS[id].length];
    if (s >= 0 && sh > .92) return { ...o, ry: face, pose: a2, act: a2, thing: a2 };
    return { ...o, ry: o.dir + (one > 0 ? 0 : Math.PI), pose: 'stand', amp: 1, act: 'walk' };
  }
  function family(a) { const n = Math.floor(a / DAY), t = a - n * DAY; if (calm || t < 11 || t > MEET - 5 || (own?.scene || TOGETHER[n % TOGETHER.length]) !== 'family') return null; const M = MP(n), [f, side] = south(at(M, 0)), r = at(M, MO(M)), p = at(M + 2.3, MO(M)), k = sm(11, 12.4, t) * sm(11, 12.4, MEET - 5 + 11 - t + 0); return { rio: { p: [r.x, r.y, r.z], ry: f }, paris: { p: [p.x, p.y, p.z], ry: f + side * .9 }, k }; }

  function step(dt, tt, cats) {
    if (own && Date.now() / 1000 > own.until) own = null; const a = clock();
    for (const id in B) {
      const c = B[id], o = where(id, a); let fade = 1; if (own) fade = sm(0, .7, Date.now() / 1000 - own.from) * sm(0, .7, own.until - Date.now() / 1000); else if (last) fade = sm(0, .7, Date.now() / 1000 - last);
      const hit = seen[id], e = hit ? performance.now() / 1000 - hit.t : 9, free = hit && e < 5.5; if (hit && !free) delete seen[id];
      let pose = o.pose, thing = o.thing || '', yaw = o.turn || 0, nod = 0, amp = o.amp || 0, ry = o.ry;
      // somebody near: he turns his head to him. Rio in the sky: he looks up
      if (!free && !['hug', 'read', 'paint', 'photo'].includes(pose)) { let best = null, bd = 9; for (const q of [cats.rio, cats.paris]) { const d = Math.hypot(q.g.position.x - o.x, q.g.position.z - o.z), far = q.r > 1.5 ? 60 : 5; if (d < far && d / far < bd) { bd = d / far; best = q; } } if (best) { const p = best.g.position, d = Math.hypot(p.x - o.x, p.z - o.z), y = Math.atan2(p.x - o.x, p.z - o.z) - c.ry; if (Math.cos(y) > -.2) { yaw = clamp(Math.atan2(Math.sin(y), Math.cos(y)), -1, 1); nod = clamp(-Math.atan2(p.y + best.r * 1.5 - o.y - 2, d), -.7, .35); if (best === cats.paris && amp && d < 4.5) { pose = 'wave'; } } } }
      if (free) { pose = hit.do; thing = ''; if (!own) { amp = 0; ry = hit.ry; } }
      c.face = o.face; c.mid = o.mid; c.yaw = lerp(c.yaw || 0, yaw, 1 - Math.exp(-dt * 4)); c.nod = lerp(c.nod || 0, nod, 1 - Math.exp(-dt * 4)); c.pose(pose, dt, { amp, sp: 6.4, tt, yaw: c.yaw, nod: c.nod, thing });
      if (free && !own) { const w = 1 - sm(4, 5.5, e); o.x = lerp(o.x, hit.x, w); o.z = lerp(o.z, hit.z, w); o.y = deck(o.x, o.z) + .02; }
      const hop = free && e < .35 ? Math.sin(e * 9) * .3 : 0; c.place(o.x, o.y + hop, o.z, ry, dt, fade); act[id] = o.act;
    }
    for (const h of hearts) { if (h.t > 2.6) { h.m.visible = false; continue; } h.t += dt; const t = h.t; h.m.visible = t > 0; const p = h.c.g.position; h.m.position.set(p.x + h.o[0] + Math.sin(t * 3 + h.o[0] * 5) * .12, p.y + 2 + t * 1.05, p.z + h.o[1]); h.m.scale.setScalar(.34 * sm(0, .3, t) * (1 - sm(1.7, 2.6, t))); h.m.rotation.y = Math.sin(t * 2) * .5 + h.c.ry; }
  }
  return {
    ...B, step, love, alone: [...new Set([...HIS.bubu, ...HIS.dudu])].filter(x => !TOGETHER.includes(x)), doing: id => act[id] || 'walk', family: () => family(clock()),
    /* he answers: a hug, a wave, a dance, hearts */
    tap(id, what, ry) { const c = B[id]; seen[id] = { t: performance.now() / 1000, do: what, x: c.g.position.x, z: c.g.position.z, ry: ry ?? c.ry }; if (what === 'open') love(c); },
    /* bring them together now, only on this phone */
    call(scene) { const now = Date.now() / 1000; let n = Math.floor(now / DAY); own = { scene, off: n * DAY - now, from: now, until: now + MEET }; seen = {}; last = now + MEET; for (const id in B) B[id].ry = null; setTimeout(() => love(bubu, 9), calm ? 100 : 1700); },
    at: a => ({ bubu: where('bubu', a), dudu: where('dudu', a) }),
  };
}
