// Bubu and Dudu, two bears of our own design. Each one has his own day and his own way round the land.
// Their day depends only on the clock, so two phones show the same. They walk opposite ways on the long path: that is why they meet.
import * as T from 'three';
import { TAU, clamp, lerp, sm } from './land.js';

export const SIZE = .5;                                    // about as tall as a street lamp
const DAY = 240, MEET = 44, STEP = .44;                   // one round: a meeting, then a walk with three stops
const STOPS = [[78, 22], [134, 24], [192, 20]];           // when a stop begins, how long it is
const HIS = { bubu: ['read', 'stretch', 'coffee', 'music', 'stars', 'wave', 'photo'], dudu: ['guitar', 'photo', 'paint', 'wave', 'coffee', 'music', 'stars'] };
const TOGETHER = ['coffee', 'dance', 'family', 'nap', 'stars'];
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
  nap: ['One blanket', 'They said five minutes. The blanket has other plans.'],
  bye: ['See you round the corner', 'One goes left, one goes right. The path is a circle.'],
};
/* body height, lean, turn of the head up or down, arm right [forward, out], arm left, leg right, leg left */
const P = {
  stand: [0, 0, 0, .05, .24, .05, .24, 0, 0], sit: [-.92, -.05, 0, -.6, .12, -.6, .12, -1.42, -1.42],
  read: [-.92, -.04, .16, -1.12, -.22, -1.12, -.22, -1.42, -1.42], coffee: [-.92, -.06, 0, -1.25, -.2, -.5, .12, -1.42, -1.42],
  guitar: [-.92, -.05, .06, -.75, -.45, -.95, .5, -1.42, -1.42], paint: [0, 0, .04, -1.4, .05, -.5, .2, 0, 0], photo: [0, -.04, 0, -1.75, -.2, -1.75, -.2, 0, 0],
  stretch: [0, -.06, -.18, -.35, 2.0, -.35, 2.0, 0, 0], stars: [-.92, -.36, -.42, .55, .4, .55, .4, -1.42, -1.42], wave: [0, 0, -.04, -.45, 1.95, .05, .24, 0, 0],
  music: [0, 0, .04, -.6, .4, -.6, .4, 0, 0], hug: [0, .04, .02, -1.3, -.1, -1.3, -.1, 0, 0], dance: [0, 0, 0, -1.35, .2, -1.35, .2, 0, 0], open: [0, .02, -.05, -1.0, 1.1, -1.0, 1.1, 0, 0],
  nap: [-.92, .02, .1, -.8, -.2, -.8, -.2, -1.42, -1.42],
};

export function createBears({ roomy, open, mk, mat, scene, deck, along, way: W, noMirror, calm }) {
  /* one big soft head: wide, a little wider below, flat enough to rest on somebody. zAt says how far forward its skin is */
  const HW = 1.1, HH = .97, HD = .98, PW = 2.25, wide_ = y => 1 - .1 * y / HH + .035 * Math.exp(-(((y + .42) / .3) ** 2)), zAt = (x, y) => HD * wide_(y) * Math.max(0, 1 - Math.abs(x / HW / wide_(y)) ** PW - Math.abs(y / HH) ** PW) ** (1 / PW);
  const skull = () => { const g = new T.SphereGeometry(1, 52, 38), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const a = A.getX(i), b = A.getY(i), c = A.getZ(i), r = (Math.abs(a) ** PW + Math.abs(b) ** PW + Math.abs(c) ** PW) ** (-1 / PW), y = b * r * HH, w = wide_(y); A.setXYZ(i, a * r * HW * w, y, c * r * HD * w); } g.computeVertexNormals(); const N = g.attributes.normal, n = 53; for (let q = 0; q < 39; q++) { const u = q * n, v = u + n - 1, m = [0, 1, 2].map(e => N.array[u * 3 + e] + N.array[v * 3 + e]), l = Math.hypot(...m) || 1; N.setXYZ(u, m[0] / l, m[1] / l, m[2] / l); N.setXYZ(v, m[0] / l, m[1] / l, m[2] / l); } return g; };
  /* something flat on the skin of the head, and a line drawn on it */
  const on = (b, x, y, w, h, t, col, o = {}) => { const e = .02, dx = (zAt(x + e, y) - zAt(x - e, y)) / (2 * e), dy = (zAt(x, y + e) - zAt(x, y - e)) / (2 * e); b.sph(x, y, zAt(x, y) + (o.up || 0), w, h, t, col, { seg: 20, ...o, ry: Math.atan2(-dx, 1), rx: Math.atan2(dy, Math.hypot(1, dx)) }); };
  const line = (b, pts, r, col, up = .008) => b.tube(pts.map(([x, y]) => [x, y, zAt(x, y) + up]), r, col, { n: 22, rs: 7 });
  function bear(id) {
    const bubu = id === 'bubu', F = bubu ? '#f5e8d6' : '#c1875a', L = bubu ? '#54362b' : '#b67c51', PINK = bubu ? '#ff9a92' : '#f58a68', SOFT = bubu ? '#fffaf0' : '#dca67b', SOLE = bubu ? '#f4cdbd' : '#dba67c', INK = '#2c1a18', K = bubu ? '#f0b93a' : '#4f83a3', K2 = bubu ? '#c98f22' : '#3a6480', BELT = bubu ? '#8a5a3a' : '#3d647f';
    const g = new T.Group(), rig = new T.Group(), up = new T.Group(); g.add(rig); rig.add(up); scene.add(g); const G = { glow: bubu ? .06 : .14, seg: 26 };
    // the body leans from the hips; everything above hangs on it
    const body = mk(b => {
      b.raw(new T.LatheGeometry([[0, -.36], [.3, -.34], [.56, -.22], [.7, 0], [.73, .22], [.67, .52], [.57, .8], [.48, 1.02], [.4, 1.2], [0, 1.24]].map(q => new T.Vector2(...q)), 40), b.at(0, 0, 0, 1, 1, .9), F, { glow: G.glow }); b.sph(0, -.02, -.68, .17, .17, .15, L, G);
      // a small bag on a belt that crosses the chest
      const q = bubu ? 1 : -1, R = [[.3, 1.04], [.12, .96], [-.12, .72], [-.36, .4], [-.62, .12]], at = (x, y) => { const w = [[-.1, .72], [.22, .74], [.52, .68], [.8, .58], [1.02, .49], [1.2, .41]]; let k = 0; while (k < 4 && w[k + 1][0] < y) k++; const o = w[k][1] + (w[k + 1][1] - w[k][1]) * (y - w[k][0]) / (w[k + 1][0] - w[k][0]); return .9 * Math.sqrt(Math.max(0, o * o - x * x)); };
      for (const d of [1, -1]) b.tube(R.map(([x, y]) => [-q * x, y, d * (at(x, y) + .012)]), .03, BELT, { n: 26, rs: 6, glow: .1 }); b.tube([[-q * .3, 1.04, at(.3, 1.04)], [-q * .36, 1.1, 0], [-q * .3, 1.04, -at(.3, 1.04)]], .03, BELT, { n: 12, rs: 6 });
      b.sph(q * .6, .06, .46, .23, .19, .12, K, { glow: .12, ry: q * .8, rz: q * -.1 }); b.sph(q * .62, .13, .49, .225, .12, .125, K2, { glow: .12, ry: q * .8, rz: q * -.1 }); b.sph(q * .7, .06, .585, .03, .03, .02, '#fff0c8', { glow: .5, seg: 8 });
    });
    const head = new T.Group(); { const m = mk(b => {
      const c0 = b.c.length, p0 = b.p.length; b.raw(skull(), new T.Matrix4(), F, { glow: G.glow }); { const Q = new T.Color(PINK), S = new T.Color(SOFT), mixc = (i, t, k) => ['r', 'g', 'b'].forEach((n, j) => { b.c[c0 + i + j] += (t[n] - b.c[c0 + i + j]) * k; }); for (let i = 0; p0 + i < b.p.length; i += 3) { const x = Math.abs(b.p[p0 + i]), y = b.p[p0 + i + 1], z = b.p[p0 + i + 2]; if (z < 0) continue; mixc(i, S, .75 * sm(1.25, .8, Math.hypot(x / .34, (y + .27) / .25))); mixc(i, Q, .92 * sm(1.3, .62, Math.hypot((x - .7) / .24, (y + .36) / .2))); } }
      for (const q of [-1, 1]) { b.sph(q * .8, .8, -.06, .29, .29, .19, L, G); b.sph(q * .8, .8, .075, .17, .17, .09, bubu ? '#3d251e' : '#e0ae84', G); }
      on(b, 0, -.27, .27, .18, .11, SOFT, { glow: G.glow + .03, up: -.02 }); // a small muzzle
     
 on(b, 0, -.165, .1, .072, .06, INK, { glow: .02, up: .06 }); on(b, .025, -.14, .032, .015, .012, '#fff', { up: .118, glow: .4, seg: 8 }); }); m.position.y = .82; head.add(m); }
    const part = f => { const m = mk(f); m.position.y = .82; m.visible = false; head.add(m); return m; }, E = {
      open: part(b => { for (const q of [-1, 1]) { on(b, q * .46, -.06, .115, .14, .055, INK, { glow: .02 }); on(b, q * .46, -.115, .07, .06, .02, '#6b3d28', { up: .04, glow: .12, seg: 12 }); on(b, q * .46 + .03, -.005, .034, .04, .014, '#fff', { up: .045, seg: 10, glow: .9 }); on(b, q * .46 - .03, -.1, .017, .02, .01, '#fff', { up: .056, seg: 8, glow: .6 }); } }),
      glad: part(b => { for (const q of [-1, 1]) line(b, [-1, -.6, 0, .6, 1].map(u => [q * .46 + u * .13, -.09 + (1 - u * u) * .1]), .03, INK); }),
      shut: part(b => { for (const q of [-1, 1]) line(b, [-1, -.6, 0, .6, 1].map(u => [q * .46 + u * .12, -.05 - (1 - u * u) * .035]), .028, INK); }),
    }, M = { smile: part(b => line(b, [[-.17, -.25], [-.13, -.3], [-.075, -.315], [-.02, -.285], [0, -.25], [.02, -.285], [.075, -.315], [.13, -.3], [.17, -.25]].map(([x, y]) => [x, y - .035]), .021, INK, .085)), laugh: part(b => { on(b, 0, -.405, .15, .15, .05, '#7c1f24', { glow: .05, up: .05 }); on(b, 0, -.465, .1, .075, .045, '#f47f78', { up: .066, glow: .15 }); line(b, [[-.17, -.285], [-.09, -.325], [0, -.285], [.09, -.325], [.17, -.285]], .021, INK, .09); }) };
    const arm = q => { const m = mk(b => { b.raw(new T.CapsuleGeometry(.185, .5, 10, 22), b.at(0, -.36, 0, 1, 1, 1), F, G); b.sph(0, -.62, .02, .215, .22, .21, F, G); }); m.position.set(q * .5, .86, .04); m.userData.q = q; up.add(m); return m; };
    const leg = q => { const m = mk(b => { b.raw(new T.CapsuleGeometry(.265, .2, 10, 24), b.at(0, -.2, 0), F, G); b.sph(0, -.43, .09, .285, .19, .35, F, G); b.sph(0, -.585, .12, .19, .05, .23, SOLE, G); }); m.position.set(q * .34, .62, 0); m.userData.q = q; rig.add(m); return m; };
    const A = [arm(1), arm(-1)], Lg = [leg(1), leg(-1)]; up.add(body, head); up.position.y = .74; head.position.y = 1.02;
    const shade = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#05040c', transparent: true, opacity: .36, depthWrite: false })); scene.add(shade); noMirror.push(shade);
    /* the small things he carries */
    const prop = {}, put = (k, on, p, f) => { const m = mk(f); m.position.set(...p); m.visible = false; on.add(m); (prop[k] ||= []).push(m); };
    put('read', up, [0, .56, .98], b => { for (const q of [-1, 1]) { b.box(q * .3, -.03, 0, .6, .05, .78, K2, { rz: q * .18, rx: .5 }); b.box(q * .29, .02, 0, .53, .06, .7, '#fff7e6', { rz: q * .18, rx: .5, glow: .15 }); } });
    put('coffee', A[0], [0, -.74, .22], b => { b.cyl(0, 0, 0, .15, .2, .36, 18, '#fff4e2', { glow: .12, rx: 1.2 }); b.cyl(0, .1, .02, .19, .19, .13, 18, K, { rx: 1.2 }); });
    put('music', head, [0, .82, 0], b => { b.raw(new T.TorusGeometry(1.0, .06, 8, 34, Math.PI), b.at(0, 0, .02, 1.13, 1.06, 1), '#2a2f45'); for (const q of [-1, 1]) { b.sph(q * 1.13, -.02, .02, .13, .27, .27, '#e8b45a', { seg: 16, glow: .2 }); } });
    put('photo', up, [0, 1.1, 1.24], b => { b.box(0, .1, .1, .62, .42, .24, '#2b2a33'); b.box(0, .5, .1, .26, .1, .2, '#2b2a33'); b.cyl(0, .16, .24, .16, .15, .18, 16, '#8d93a3', { rx: Math.PI / 2 }); b.sph(.22, .46, .24, .04, .04, .03, '#ff9a5a', { seg: 8, glow: 1.4 }); });
    put('guitar', up, [.12, .3, .82], b => { b.sph(.34, -.05, 0, .46, .46, .13, '#c67f3a', { seg: 20, glow: .1 }); b.sph(-.18, .1, 0, .35, .35, .12, '#c67f3a', { seg: 20, glow: .1 }); b.cyl(.16, -.1, .1, .15, .15, .05, 18, '#3a2114', { rx: Math.PI / 2 }); b.box(-.85, .12, .06, 1.2, .13, .09, '#4a2c1c', { rz: -.32 }); b.box(-1.48, .3, .06, .28, .2, .08, '#2f1b12', { rz: -.32 }); });
    put('paint', rig, [0, 0, 1.75], b => { for (const [x, z] of [[-.55, 0], [.55, 0], [0, .6]]) b.cyl(x * .8, 0, z, .05, .04, 2.5, 6, '#8a5d43', { rx: z ? -.2 : .06, rz: x * -.25 }); b.box(0, 1.2, -.02, 1.5, 1.15, .07, '#fffaf0', { glow: .1, rx: .1 }); b.box(0, 1.27, -.07, 1.34, .5, .05, '#3f7fa8', { glow: .15, rx: .1 }); b.box(0, 1.77, -.03, 1.34, .48, .05, '#f3a77c', { glow: .15, rx: .1 }); b.sph(.3, 1.8, -.05, .13, .13, .04, '#fff0c0', { glow: .6, seg: 12 }); });
    put('paint', A[0], [0, -.7, .1], b => { b.cyl(0, -.3, .05, .03, .04, .55, 6, '#d9b27a'); b.sph(0, -.34, .05, .06, .1, .06, '#f3a77c', { seg: 8 }); });
    put('nap', up, [0, 0, 0], b => { const n = 26, m = 12, g = new T.PlaneGeometry(1, 1, n, m), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const a = Q.getX(i) * 5.85, h = .5 - Q.getY(i), w = 1 + Math.sin(a * 7) * .03 * h, R = (.66 + h * .5) * w; Q.setXYZ(i, -Math.sin(a) * R, 1.02 - h * 1.42, -Math.cos(a) * R * .95); } g.computeVertexNormals(); const B2 = '#f3b6bf'; b.raw(g, new T.Matrix4(), B2, { glow: .15 }); const k = g.clone(), I = k.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; k.computeVertexNormals(); b.raw(k, b.at(0, 0, 0, .985, 1, .985), '#e79aa8', { glow: .12 }); for (let i = 0; i < 14; i++) { const a = -2 + (i % 7) * .66 + (i > 6 ? .33 : 0), h = i > 6 ? .72 : .36, R = .66 + h * .5 + .012, x = -Math.sin(a) * R, z = -Math.cos(a) * R * .95, y = 1.02 - h * 1.42; b.sph(x, y, z, .06, .05, .02, '#fff6f2', { seg: 8, ry: a + Math.PI, glow: .2 }); for (const e of [-1, 0, 1]) b.sph(x - Math.cos(a) * e * .06, y + .075 - Math.abs(e) * .02, z + Math.sin(a) * e * .06, .022, .026, .016, '#fff6f2', { seg: 7, ry: a + Math.PI, glow: .2 }); } });
    const v = [...P.stand], c = { id, g, rig, r: SIZE * 1.05, k: 1, ry: null, ph: id === 'dudu' ? 2 : 0, v };
    c.pose = (name, dt, { amp = 0, sp = 6, yaw = 0, nod = 0, tt = 0, thing = '', roll = 0 } = {}) => {
      const G = P[name] || P.stand, k = 1 - Math.exp(-dt * 5.5); for (let i = 0; i < 9; i++) v[i] += (G[i] - v[i]) * k; c.amp = lerp(c.amp || 0, amp, k); c.ph += dt * sp; const s = Math.sin(c.ph) * c.amp, sw = Math.sin(tt * 1.5 + (id === 'dudu' ? 1.3 : 0));
      let ar = 0, al = 0, or = 0, bob = Math.abs(Math.cos(c.ph)) * .07 * c.amp, tilt = Math.sin(c.ph) * .05 * c.amp;
      if (name === 'wave') or = Math.sin(tt * 7) * .28; if (name === 'coffee') ar = -sm(.55, .95, Math.sin(tt * .8)) * .75; if (name === 'guitar') ar = Math.sin(tt * 6.5) * .16; if (name === 'paint') { ar = Math.sin(tt * 1.7) * .16; or = Math.sin(tt * 2.6) * .14; }
      if (name === 'music' || name === 'dance') { bob += Math.abs(Math.sin(tt * 3.4)) * .12; tilt += Math.sin(tt * 3.4) * .09; ar += Math.sin(tt * 3.4) * .25; al -= Math.sin(tt * 3.4) * .25; } if (name === 'stretch') tilt += Math.sin(tt * 1.4) * .16;
      c.roll = lerp(c.roll || 0, roll, k); rig.position.y = v[0] * .4 + bob; up.rotation.set(v[1], 0, tilt + c.roll * .5); const br = 1 + sw * .012; body.scale.set(br, 1, br);
      head.rotation.set(v[2] + nod + sw * .025, yaw * .8, c.roll - tilt * .6 + Math.sin(tt * .7 + (id === 'dudu' ? 2 : 0)) * .05);
      A[0].rotation.set(v[3] - s * .55 + ar, 0, v[4] + or, 'ZXY'); A[1].rotation.set(v[5] + s * .55 + al, 0, -v[6], 'ZXY'); Lg[0].rotation.set(v[7] + s * .55, 0, .04 - v[7] * .14); Lg[1].rotation.set(v[8] - s * .55, 0, -.04 + v[8] * .14);
      const bl = (tt + (id === 'dudu' ? 1.7 : 0)) % 4.3, soft = tt % 9 > 6, look = name === 'nap' || bl < .13 ? 'shut' : ['hug', 'dance', 'open', 'music'].includes(name) || (name === 'wave' && soft) || (name === 'coffee' && ar < -.6) ? 'glad' : 'open', say = (name === 'hug' && bubu) || name === 'dance' || name === 'open' || name === 'wave' || (name === 'guitar' && soft); for (const e in E) E[e].visible = e === look; M.laugh.visible = say; M.smile.visible = !say; for (const p in prop) prop[p].forEach(m => m.visible = p === thing);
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
      const mid = at(M, 0), [face] = south(mid), off = MO(M), side = Math.cos(face - mid.out) > 0 ? 1 : -1, hug = t < 11, gap = hug ? .52 : scene === 'dance' ? .57 : scene === 'family' ? 1.12 : scene === 'nap' ? .5 : .66, m0 = at(M, off), m = { ...m0, face, mid: m0 }, bye = t > MEET - 5;
      if (scene === 'dance' && !hug && !bye) { const w = (t - 11) * .55 * sm(11, 14, t), c = Math.cos(w), s = Math.sin(w), x = m.x + Math.sin(m.dir + w) * -one * gap, z = m.z + Math.cos(m.dir + w) * -one * gap; return { x, z, face, mid: m0, y: deck(x, z) + .02, ry: m.dir + w + (one > 0 ? 0 : Math.PI), pose: 'dance', act: 'dance' }; }
      const q = { ...at(M - one * gap, off), face, mid: m0 }; if (one > 0 && (hug && t > 1.5 || scene === 'nap' && !hug && !bye)) { q.x += Math.sin(face) * .24; q.z += Math.cos(face) * .24; } const near = m.dir + (one > 0 ? 0 : Math.PI); const to = Math.atan2(Math.sin(near - face), Math.cos(near - face)), lean = -Math.sign(to); if (hug) return { ...q, ry: t < 1.5 ? near : face + to * .3, pose: t < 1.5 ? 'open' : 'hug', act: 'hug', roll: t < 1.5 ? 0 : lean * .2 };
      if (bye) return { ...q, ry: near, pose: 'wave', act: 'bye' };
      return { ...q, ry: face, pose: scene === 'family' || scene === 'dance' ? 'sit' : scene, act: scene, thing: scene === 'coffee' || scene === 'nap' ? scene : '', roll: scene === 'nap' ? lean * .2 : 0, turn: scene === 'nap' ? 0 : Math.sin(t * .45) > .2 ? one * -side * .75 : 0 };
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

  let stage = null;                              // when there is a scene, somebody else says where they stand
  function step(dt, tt, cats) {
    if (own && Date.now() / 1000 > own.until) own = null; const a = clock();
    for (const id in B) {
      const c = B[id], st = stage?.[id], o = st ? { act: 'stage', ...st, y: deck(st.x, st.z) + .02 } : where(id, a); let fade = 1; if (st) { fade = st.k ?? 1; delete seen[id]; if (stage.snap) c.at = null; } else if (own) fade = sm(0, .7, Date.now() / 1000 - own.from) * sm(0, .7, own.until - Date.now() / 1000); else if (last) fade = sm(0, .7, Date.now() / 1000 - last);
      const hit = seen[id], e = hit ? performance.now() / 1000 - hit.t : 9, free = hit && e < 5.5; if (hit && !free) delete seen[id];
      let pose = o.pose, thing = o.thing || '', yaw = o.turn || o.yaw || 0, nod = 0, amp = o.amp || 0, ry = o.ry;
      // somebody near: he turns his head to him. Rio in the sky: he looks up
      if (!st && !free && !['hug', 'read', 'paint', 'photo', 'nap'].includes(pose)) { let best = null, bd = 9; for (const q of [cats.rio, cats.paris]) { const d = Math.hypot(q.g.position.x - o.x, q.g.position.z - o.z), far = q.r > 1.5 ? 60 : 5; if (d < far && d / far < bd) { bd = d / far; best = q; } } if (best) { const p = best.g.position, d = Math.hypot(p.x - o.x, p.z - o.z), y = Math.atan2(p.x - o.x, p.z - o.z) - c.ry; if (Math.cos(y) > -.2) { yaw = clamp(Math.atan2(Math.sin(y), Math.cos(y)), -1, 1); nod = clamp(-Math.atan2(p.y + best.r * 1.5 - o.y - 2, d), -.7, .35); if (best === cats.paris && amp && d < 4.5) { pose = 'wave'; } } } }
      if (free) { pose = hit.do; thing = ''; if (!own) { amp = 0; ry = hit.ry; } }
      c.face = o.face; c.mid = o.mid; c.yaw = lerp(c.yaw || 0, yaw, 1 - Math.exp(-dt * 4)); c.nod = lerp(c.nod || 0, nod, 1 - Math.exp(-dt * 4)); c.pose(pose, dt, { amp, sp: 6.4, tt, yaw: c.yaw, nod: c.nod, thing, roll: free ? 0 : o.roll || 0 });
      if (free && !own) { const w = 1 - sm(4, 5.5, e); o.x = lerp(o.x, hit.x, w); o.z = lerp(o.z, hit.z, w); o.y = deck(o.x, o.z) + .02; }
      // no sudden steps: he glides the last bit, unless he is somewhere else altogether
      if (c.at && Math.hypot(o.x - c.at[0], o.z - c.at[1]) < 3) { const w = 1 - Math.exp(-dt * 4.5); o.x = lerp(c.at[0], o.x, w); o.z = lerp(c.at[1], o.z, w); o.y = deck(o.x, o.z) + .02; } c.at = [o.x, o.z];
      const hop = free && e < .35 ? Math.sin(e * 9) * .3 : 0; c.place(o.x, o.y + hop, o.z, ry, dt, fade); act[id] = o.act;
    }
    for (const h of hearts) { if (h.t > 2.6) { h.m.visible = false; continue; } h.t += dt; const t = h.t; h.m.visible = t > 0; const p = h.c.g.position; h.m.position.set(p.x + h.o[0] + Math.sin(t * 3 + h.o[0] * 5) * .12, p.y + 2 + t * 1.05, p.z + h.o[1]); h.m.scale.setScalar(.34 * sm(0, .3, t) * (1 - sm(1.7, 2.6, t))); h.m.rotation.y = Math.sin(t * 2) * .5 + h.c.ry; }
  }
  return {
    ...B, step, love, stage: v => { if (!v && stage) { last = Date.now() / 1000; for (const id in B) { B[id].at = null; B[id].ry = null; } } stage = v; }, staged: () => !!stage, alone: [...new Set([...HIS.bubu, ...HIS.dudu])].filter(x => !TOGETHER.includes(x)), doing: id => act[id] || 'walk', family: () => family(clock()),
    /* he answers: a hug, a wave, a dance, hearts */
    tap(id, what, ry) { const c = B[id]; seen[id] = { t: performance.now() / 1000, do: what, x: c.g.position.x, z: c.g.position.z, ry: ry ?? c.ry }; if (what === 'open') love(c); },
    /* bring them together now, only on this phone */
    call(scene) { const now = Date.now() / 1000; let n = Math.floor(now / DAY); own = { scene, off: n * DAY - now, from: now, until: now + MEET }; seen = {}; last = now + MEET; for (const id in B) B[id].ry = null; setTimeout(() => love(bubu, 9), calm ? 100 : 1700); },
    at: a => ({ bubu: where('bubu', a), dudu: where('dudu', a) }),
  };
}
