// People from the places, and visitors, walking in the land. The same figures as inside (figures.js), dressed for the light outside.
import { softSpot } from './figures.js';
import * as T from 'three';
import { TAU, clamp, lerp, sm } from './land.js';
import { Kit } from './build.js';
import { FIGURES } from './figures.js';
import { FOLK, away, nameOf } from './folk.js';
import { evening, fill, nameFor, visitors } from './guests.js';
import { VISIT } from './figures-visit.js';
import { TALK } from './nanny.js';

const SIZE = 1.22, CODE = { brass: 20, steel: 20, iron: 20, choc: 0, light: 0 }, GLOW = { light: 1.2, gloss: .16, satin: .13 };
/* the shapes of a figure, given to the painter of the land: one draw for each part that moves */
class LandKit extends Kit {
  build(mat, on) {
    const p = [], n = [], c = [], w = [], f = [], ix = []; for (const k in this.m) { const o = this.m[k], b = p.length / 3; if (k === 'glass') continue; for (const v of o.p) p.push(v); for (const v of o.n) n.push(v); for (const v of o.c) c.push(v); for (let i = 0; i < o.p.length / 3; i++) { w.push(CODE[k] || 0, 1, GLOW[k] ?? .11); f.push(0, 0); } for (const i of o.i) ix.push(b + i); }
    if (!p.length) return; const g = new T.BufferGeometry(), F = (a, s) => new T.Float32BufferAttribute(a, s); g.setAttribute('position', F(p, 3)); g.setAttribute('normal', F(n, 3)); g.setAttribute('aC', F(c, 3)); g.setAttribute('aF', F(f, 2)); g.setAttribute('aW', F(w, 3)); g.setIndex(ix); on.add(new T.Mesh(g, mat));
  }
}
export function createWalkers({ mat, scene, deck, along, WAY, noMirror, clear, pets, doors, cam, calm, FIG = {} }) {
  let silent = false; const list = new Map(), none = () => { const o = new T.Object3D(); o.material = { color: new T.Color(), opacity: 0 }; o.go = () => {}; return o; };
  const at = (w, u, off = 0) => { const p = along(w, u), q = along(w, u + .6), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / d, dz = (q[1] - p[1]) / d, x = p[0] + dz * off, z = p[1] - dx * off; return { x, z, y: deck(x, z) + .02, dir: Math.atan2(dx, dz) }; };
  /* the point of a path that is nearest to a place */
  const nearest = (x, z) => { let b = null, bd = 1e9; WAY.forEach((w, i) => { for (let u = 0; u < w.len; u += 1.5) { const p = along(w, u), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = [i, u]; } } }); return b; };

  /* how far beside the middle of the path one can walk: as far as wanted, less where a lamp or a wall stands. It changes softly */
  const lanes = new Map(), cell = (w, i, want, rr) => { const key = `${WAY.indexOf(w)}|${i}|${want}|${rr}`; let o = lanes.get(key); if (o == null) { o = 0; for (const f of [1, .75, .5, .25, 0, -.3, -.6]) { const p = at(w, i, want * f); if (clear(p.x, p.z, rr)) { o = want * f; break; } } lanes.set(key, o); if (lanes.size > 6000) lanes.clear(); } return o; };
  const lane = (w, u, want, rr = .36) => { const i = Math.floor(u), f = u - i, low = j => { let b = want, m = Math.abs(want) * 2; for (let d = -2; d <= 2; d++) { const o = cell(w, j + d, want, rr), v = o * Math.sign(want); if (v < m) { m = v; b = o; } } return b; }; return lerp(low(i), low(i + 1), f); };
  const beside = (w, u, want, rr) => at(w, u, lane(w, u, want, rr));

  /* one person outside. plan(a) says where they are at a second of the clock: { x, y, z, ry, pose, amp, k } */
  function person({ id, make, name, plan, size = 1, r = .5, lift = 0, sp = 6, group = '', rank = 2.5, words }) {
    const g = new T.Group(), rig = new T.Group(); g.add(rig); scene.add(g);
    const q = { scene: rig, K: { box() {} }, place: {}, glow: none, motes: none, mover: (x, y, z, f, on = rig) => { const m = new T.Group(), k = new LandKit(); f(k); k.build(mat, m); m.position.set(x, y, z); on.add(m); return m; } };
    const F = make(q, { x: 0, y: lift, z: 0, ry: 0 }); if (F.desk) F.desk.visible = false; rig.traverse(o => { if (o.spot) o.visible = false; });
    const shade = softSpot(1.35, .9); scene.add(shade); noMirror.push(shade);
    const s = SIZE * size, c = { id, g, shade, fig: F, r: r * size, k: 0, ry: null, name, words, tall: F.h * s, tap(p = 'wave', t = 3) { c.hold = performance.now() / 1000 + t; c.at = [g.position.x, g.position.z]; F.pose(p, t); } }; let ph = 0, amp = 0, was = '', fresh = true, still = false;
    c.move = (dt, tt, a) => {
      const o = silent && id[0] !== 's' ? null : plan(a, c); if (!o) { g.visible = shade.visible = false; c.k = 0; fresh = true; return; }
      const held = c.hold > performance.now() / 1000, back = c.at ? sm(0, 1.6, performance.now() / 1000 - c.hold) : 1; if (held) { o.x = c.at[0]; o.z = c.at[1]; o.amp = 0; o.ry = Math.atan2(cam.position.x - o.x, cam.position.z - o.z); } else if (c.at) { o.x = lerp(c.at[0], o.x, back); o.z = lerp(c.at[1], o.z, back); if (back >= 1) c.at = null; } o.y = deck(o.x, o.z) + .02;
      still = !(o.amp > .3); amp = lerp(amp, o.amp || 0, 1 - Math.exp(-dt * 5)); ph += dt * sp; if (c.ry == null || fresh) c.ry = o.ry; c.ry += Math.atan2(Math.sin(o.ry - c.ry), Math.cos(o.ry - c.ry)) * (1 - Math.exp(-dt * 5)); c.fresh = fresh; fresh = false;
      const want = o.pose || 'rest'; if (!held && want !== was) { F.pose(want, 60); was = want; } if (held) was = '';
      F.walk = amp; F.ph = ph; F.step(dt, tt, cam); g.visible = true; g.position.set(o.x, o.y, o.z); g.rotation.y = c.ry; c.k = o.k ?? 1; g.scale.setScalar(Math.max(.001, s * c.k)); rig.position.y = Math.abs(Math.cos(ph)) * .035 * amp; rig.rotation.z = Math.sin(ph) * .03 * amp;
      shade.visible = c.k > .3; shade.position.set(o.x, o.y + .04, o.z); shade.scale.setScalar(c.r * 1.05 * c.k);
    };
    c.crowd = () => ({ id, c, r: c.r, on: c.k > .3, still, rank, ry: c.ry || 0, group, fresh: c.fresh }); c.gone = () => { scene.remove(g, shade); g.traverse(o => o.geometry?.dispose()); list.delete(id); pets.guests.splice(pets.guests.indexOf(c), 1); };
    list.set(id, c); pets.guests.push(c); return c;
  }

  /* ---------- the one who is out for a walk now ---------- */
  const LOOK = { bakery: { size: 1.02, r: .42, lift: -.3, sp: 9 }, works: { r: .46, sp: 5 }, circus: { r: .46, sp: 7 }, glasshouse: { size: .95, r: .8, sp: 4 }, workshop: { r: .55, sp: 5.5 } };
  const STOP = { bakery: ['wave', 'kiss', 'laugh'], works: ['laugh', 'point', 'work'], circus: ['up', 'side', 'point', 'spin'], glasshouse: ['laugh', 'take', 'wave'], workshop: ['sing', 'kiss', 'bow'] };
  Object.assign(STOP, { nanny: ['drama', 'hips', 'laugh'], mother: ['eat', 'scold', 'laugh'], grandma: ['wave', 'shrug', 'kiss'] });
  function stroll(place, door = place, always = -1) {
    const d = doors.find(o => o.id === door), [wi, u0] = nearest(d.x, d.z), w = WAY[wi], V = .72, LEG = 26, REST = 12, CYC = LEG + REST;
    return a => {
      const now = a * 1000, o = always < 0 ? away(now) : null; if (o && o.place !== place) return null; const left = o ? o.until / 1000 - a : 600 - (a + always) % 600, t = 600 - left, k = o ? sm(0, 1.4, t) * sm(0, 1.4, left) : 1, half = 300, m = t < half ? t : 600 - t, n = Math.floor(m / CYC), s = m - n * CYC, walk = s < LEG, dist = V * (n * LEG + Math.min(s, LEG)), back = t >= half, p = beside(w, u0 + dist, back ? 1.15 : -1.15);
      if (calm || !walk) { const L = STOP[place], ps = L[(n + (back ? 1 : 0)) % L.length], e = (back ? CYC - s : s - LEG), sun = Math.cos(p.dir + Math.PI / 2) > 0 ? 1 : -1; return { ...p, ry: p.dir + sun * Math.PI / 2, amp: 0, pose: e > 2 && s > LEG + 2 && s < CYC - 2 ? ps : 'rest', k }; }
      return { ...p, ry: p.dir + (back ? Math.PI : 0), amp: 1, k };
    };
  }
  /* on their evening the visitors are never alone: every two and a half minutes each of them joins somebody else and walks along: Rio, Bubu, Dudu, or the one who is out for a walk */
  const MATES = ['rio', 'bubu', 'dudu', 'w', ''], SLOT = 150;
  function company(id, door, i) {
    const alone = stroll(id, door, 90 + i * 170); let s = null;
    return a => {
      const n = Math.floor(a / SLOT) + i, t = a % SLOT, who = MATES[n % 5], m = who === 'w' ? out?.c : pets[who], p = m?.g.position, ok = m && m.k > .5 && m.g.visible && Math.abs(p.y - deck(p.x, p.z)) < .5, mode = ok ? who : '';
      if (!s || s.n !== n || s.mode !== mode) s = { n, mode, t: a, x: null, a0: 0 }; const k = sm(0, 1.3, a - s.t) * sm(0, 1.3, SLOT - t); s.with = ok && k > .8 ? who === 'w' ? out.c.id : who : ''; mates.set(id, s.with);
      if (!ok) { const o = alone(a); return o && { ...o, k: (o.k ?? 1) * k }; }
      const D = 1.15 + (m.r || .5), ry = m.g.rotation.y; let gx, gz, found = false; for (const q of [s.a0, 0, 1, 2, 3, 4]) { const b = ry + [1.5, -1.5, 2.3, -2.3, 3.1][q]; gx = p.x + Math.sin(b) * D; gz = p.z + Math.cos(b) * D; if (clear(gx, gz, .4)) { s.a0 = q; found = true; break; } } if (!found) { gx = p.x; gz = p.z + D; }
      if (s.x == null) { s.x = gx; s.z = gz; s.at = a; } const dx = gx - s.x, dz = gz - s.z, d = Math.hypot(dx, dz), dt = Math.min(.2, Math.max(0, a - s.at)); s.at = a; if (d > 7) { s.t = a; s.x = gx; s.z = gz; return { x: gx, z: gz, y: 0, ry: 0, amp: 0, k: 0 }; }
      s.go = d > (s.go ? .12 : .6); if (s.go) { const q = Math.min(1, Math.min(2.4, .5 + d * 1.6) * dt / Math.max(d, .01)); s.x += dx * q; s.z += dz * q; } const L = STOP[id], e = a % 11;
      return { x: s.x, z: s.z, y: 0, ry: s.go ? Math.atan2(dx, dz) : Math.atan2(p.x - s.x, p.z - s.z), amp: s.go ? 1 : 0, pose: !s.go && e > 5 && e < 9 ? L[Math.floor(a / 11) % L.length] : 'rest', k };
    };
  }
  const mates = new Map();
  /* visitors, and those who stayed after an evening: they walk all day */
  function guests() {
    const L = visitors(), eve = evening()?.id || '', want = new Set(L.map(([id]) => 'v-' + id)); if (eve !== guests.eve) { guests.eve = eve; for (const id of [...list.keys()]) if (id[0] === 'v') list.get(id).gone(); mates.clear(); } for (const id of [...list.keys()]) if (id[0] === 'v' && !want.has(id)) list.get(id).gone();
    L.forEach(([id, door], i) => { if (list.has('v-' + id)) return; const c = person({ id: 'v-' + id, make: VISIT[id], name: () => nameFor(id), plan: eve ? company(id, door, i) : stroll(id, door, 90 + i * 170), r: id === 'mother' ? .52 : .44, sp: id === 'nanny' ? 7.5 : 6, rank: 2.4 - i * .1 }); c.words = { note: evening()?.id === 'nanny' ? 'On vacation' : id === 'nanny' ? 'Here for a visit' : 'Lives here now', say: TALK[id].say.map(fill), acts: [...TALK[id].acts], who: id }; });
  }
  let out = null;
  function check() {
    guests();
    const p = away().place; if (out?.place === p) return out.c; out?.c.gone(); const c = person({ id: 'w-' + FOLK[p].id, make: FIGURES[FOLK[p].id], name: () => nameOf(p), plan: stroll(p), ...LOOK[p] }); c.place = p; out = { place: p, c }; return c;
  }
  /* what they say outside, and what they can do */
  const WORDS = {
    bakery: { say: ['Kiss me goodnight! What? It is always night somewhere.', 'I am only out for flour. And air. And to be seen.', 'The bread is alone at home. It is a calm bread.', 'My ears are cold. They are a lot of ear.'], acts: [['Say hello', 'wave'], ['A small kiss', 'kiss']] },
    works: { say: ['Why do they even have that lever?', 'I am not lost. The path is lost.', 'Fresh air. How horrible. Do go on.', 'I left something on the fire. It will tell me when it is ready. Loudly.'], acts: [['Say hello', 'wave'], ['Make her laugh', 'laugh']] },
    circus: { say: ['Strike a pose. No. Not that one.', 'I never walk. This is choreography.', 'The street is a stage without a ticket.', 'I change my style every few years. The land tries to keep up.'], acts: [['Ask for a move', 'point'], ['Another one', 'spin']] },
    glasshouse: { say: ['Poor, unfortunate feet. Where do you people keep the water?', 'Yes, on land. For ten minutes. Do not tell the fish.', 'Everybody stares. I would stare too.', 'My little darlings needed a walk. All eight of them.'], acts: [['Say hello', 'wave'], ['Make her laugh', 'laugh']] },
    workshop: { say: ['It’s time! For what? For Christmas, dahling. It is always time.', 'It is a walk, dahling, not exercise. I do not do stairs.', 'I hum quietly outside. The windows asked me to.', 'Is it Christmas yet out here? It should be.'], acts: [['Ask for a note', 'sing'], ['A kiss', 'kiss']] },
  }, words = p => ({ say: WORDS[p].say, acts: [...WORDS[p].acts] });
  return { mates, words, person, at, beside, lane, nearest, check, list, WAY, quiet: v => { silent = v; }, walker: () => out?.c, drop: id => list.get(id)?.gone() };
}
