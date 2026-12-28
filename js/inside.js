// Walking inside a building. One small engine for every place he can enter: light, floors that mirror, walking, looking, touching.
// What stands in each place is in places-*.js. A place is a function that receives the toolbox q (props.js) and returns { step, hour }.
import * as T from 'three';
import { calm } from './core.js';
import { Kit, paint } from './build.js';
import { toolbox, skins, outlook } from './props.js';

const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const EYE = 1.62, BODY = .34;

/* onTap(id): he touched something with a name. onLabels(list): where the names stand on the screen. time(): the hour, 0 to 24 */
export function createInside(canvas, { onTap, onLabels, onWalk, time, weak = false, xmas = false }) {
  const G = new T.WebGLRenderer({ canvas, antialias: !weak, powerPreference: 'high-performance' }); G.toneMapping = T.AgXToneMapping; G.shadowMap.enabled = true; G.shadowMap.type = T.PCFSoftShadowMap; G.shadowMap.autoUpdate = false;
  const cam = new T.PerspectiveCamera(58, 1, .05, 120), mir = new T.PerspectiveCamera();
  /* a small painted room for the reflections on brass, glass and glaze */
  const env = (() => { const s = new T.Scene(), q = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = new T.Color('#1d1712'); q(0, 1, -5, 4, 3, '#dfe8ff', 2.5); q(-4, 2, 2, 2, 2, '#ffb770', 5); q(4, 3, 1, 2, 1.5, '#ffcf95', 4); q(0, 5, 0, 3, 3, '#ffe0b0', 3); q(0, 1, 5, 5, 1, '#ffca90', 1.2); q(0, -4, 0, 6, 6, '#5a3a24', .8); const p = new T.PMREMGenerator(G), t = p.fromScene(s, .03).texture; p.dispose(); return t; })();
  /* the floor remembers the room upside down */
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), RU = { tRef: { value: rt.texture }, uRM: { value: new T.Matrix4() }, uRk: { value: weak ? 0 : 1 }, uPx: { value: new T.Vector2() } };
  const mirrored = (m, k, blur) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, RU); s.vertexShader = 'uniform mat4 uRM;varying vec4 vRf;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvRf=uRM*(modelMatrix*vec4(transformed,1.));'); s.fragmentShader = 'uniform sampler2D tRef;uniform float uRk;uniform vec2 uPx;varying vec4 vRf;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `if(uRk>0.){vec2 ru=vRf.xy/vRf.w+normal.xy*.0;vec3 rf=vec3(0.);float rw=0.;for(int i=0;i<12;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*${blur.toFixed(1)};vec2 o=vec2(cos(a),sin(a)*1.7)*r*uPx;float w=1.-.5*r/${blur.toFixed(1)};rf+=min(texture2D(tRef,ru+o).rgb,vec3(3.))*w;rw+=w;}rf/=rw;float fz=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.5);outgoingLight=mix(outgoingLight,rf*mix(vec3(1.),diffuseColor.rgb*1.6,.45),clamp(${k.toFixed(2)}*(.32+.95*fz)*(1.-roughnessFactor*.55),0.,.8));}\n#include <opaque_fragment>`); }; return m; };
  const mats = skins(mirrored), view = outlook();

  let P = null, W = 1, H = 1, on = false, dead = false, last = 0, tAll = 0, low = weak, slowN = 0, slowT = 0;
  const eye = V(0, EYE, 0), look = V(0, 0, 0), pos = { x: 0, z: 0 }, tmp = V(0, 0, 0); let yaw = 0, pitch = 0, gy = 0, gp = 0, aim = null, trip = null, at = null, px = 0, py = 0, bob = 0, keyF = 0, keyT = 0, stuck = 0;
  const dirOf = (y, p) => V(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));

  /* ---------- a place is built when he opens its door, and thrown away when he opens another one ---------- */
  function load(id, build, extra) {
    if (P?.id === id) return P; drop();
    const scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = .4; const K = new Kit(), acts = [], solid = [], loose = [];
    const place = { id, scene, acts, solid, loose, start: [0, 3, 0], fov: 1, exposure: 1.2, bounds: null, who: null, lamps: [], glows: [] };
    view.snow(false); const q = toolbox({ K, scene, mats, place, weak, xmas, view, time }); const made = build(q) || {}; extra?.(q);
    place.step = made.step; place.hourly = made.hour; place.play = made.play || {}; K.build(mats, scene);
    const ring = new T.Mesh(new T.RingGeometry(.17, .21, 40), new T.MeshBasicMaterial({ color: '#ffe2b0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .015; scene.add(ring); place.ring = ring; P = place; hour(); return P;
  }
  function drop() { if (!P) return; const keep = new Set(Object.values(mats)); P.scene.traverse(o => { o.geometry?.dispose(); if (o.shadow?.map) o.shadow.map.dispose(); for (const m of [o.material].flat()) if (m && !keep.has(m)) { if (m.map && !m.map.shared) m.map.dispose(); m.dispose(); } }); P = null; }
  function hour() {
    if (!P) return; const h = time(), day = clamp(Math.min((h - 6.5) / 1.6, (18.2 - h) / 1.6), 0, 1), dusk = clamp(1 - Math.abs(h - 17.8) / 1.5, 0, 1) + clamp(1 - Math.abs(h - 7.3) / 1.2, 0, 1); view.paint(h, day, dusk);
    if (P.sun) { P.sun.color.set(dusk > .3 ? '#ffab70' : day > .4 ? '#fff1da' : '#90a8ee'); P.sun.intensity = (P.sun.k || 1) * (.45 + day * 2.9 + dusk * 1.2); } if (P.hemi) { P.hemi.intensity = P.hemi.k * (.8 + day * .7); } for (const l of P.lamps) l.intensity = l.k * (l.on ?? 1) * (1.05 - day * .35);
    G.toneMappingExposure = P.exposure * (1.12 + day * .12); P.scene.environmentIntensity = .3 + day * .18; P.hourly?.(h, day, dusk); shadow();
  }
  const shadow = () => { G.shadowMap.needsUpdate = true; };

  /* ---------- size ---------- */
  function resize() { W = innerWidth; H = innerHeight; const r = Math.min(devicePixelRatio || 1, low ? 1.1 : 1.75); G.setPixelRatio(r); G.setSize(W, H, false); cam.aspect = W / H; cam.fov = clamp(2 * Math.atan(.52 / Math.max(.6, Math.min(1.15, cam.aspect))) * 57.3, 52, 74); cam.updateProjectionMatrix(); rt.setSize(W * r * .5 | 0, H * r * .5 | 0); RU.uPx.value.set(1 / (W * .5), 1 / (H * .5)); RU.uRk.value = low ? 0 : 1; }

  /* ---------- walking: he never goes through a table ---------- */
  function free(x, z) {
    const b = P.bounds; for (let n = 0; n < 3; n++) {
      for (const s of P.solid) { if (s.length === 3) { const dx = x - s[0], dz = z - s[1], d = Math.hypot(dx, dz) || .001, r = s[2] + BODY; if (d < r) { x = s[0] + dx / d * r; z = s[1] + dz / d * r; } } else { const a = s[0] - s[2] / 2 - BODY, c = s[0] + s[2] / 2 + BODY, e = s[1] - s[3] / 2 - BODY, f = s[1] + s[3] / 2 + BODY; if (x > a && x < c && z > e && z < f) { const m = [x - a, c - x, z - e, f - z], i = m.indexOf(Math.min(...m)); if (i === 0) x = a; else if (i === 1) x = c; else if (i === 2) z = e; else z = f; } } }
      if (b.r) { const d = Math.hypot(x, z); if (d > b.r) { x *= b.r / d; z *= b.r / d; } } else { x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); }
    } return [x, z];
  }
  function walk(x, z, face) { if (!P) return; [x, z] = free(x, z); aim = { x, z, face }; stuck = 0; P.ring.position.x = x; P.ring.position.z = z; P.ring.k = 1; onWalk && onWalk(); }
  function move(dt) {
    if (keyT) gy += keyT * dt * 1.7; let vx = 0, vz = 0; const sp = 2.7;
    if (keyF) { aim = null; vx = Math.sin(yaw) * keyF * sp; vz = -Math.cos(yaw) * keyF * sp; } else if (aim) { const dx = aim.x - pos.x, dz = aim.z - pos.z, d = Math.hypot(dx, dz), s = Math.min(sp, .35 + d * 2.4); if (d < .04) { aim = null; } else { vx = dx / d * s; vz = dz / d * s; } }
    if (!vx && !vz) { bob *= .9; return; } const ox = pos.x, oz = pos.z; let [x, z] = free(ox + vx * dt, oz + vz * dt); const went = Math.hypot(x - ox, z - oz), want = Math.hypot(vx, vz) * dt;
    if (aim && went < want * .35) { stuck += dt; /* round the corner of a table */ const s = P.side || (P.side = 1); [x, z] = free(ox - vz * dt * s, oz + vx * dt * s); if (stuck > .9) P.side = -s; if (stuck > 2) { aim = null; stuck = 0; } } pos.x = x; pos.z = z; bob += went * 5.2;
  }
  function placeCam(dt) {
    if (trip) { trip.t = Math.min(1, trip.t + dt / trip.d); const e = ease(trip.t); eye.lerpVectors(trip.e0, trip.e1, e); look.lerpVectors(trip.l0, trip.l1, e); cam.position.copy(eye); cam.lookAt(look); if (trip.t === 1) { const f = trip.end; trip = null; f && f(); } return; }
    if (at) return; move(dt); const k = calm ? 1 : 1 - Math.exp(-dt * 9); yaw += (gy - yaw) * k; pitch += (gp - pitch) * k;
    const c = Math.cos(yaw), s = Math.sin(yaw), sx = calm ? 0 : px * .05, by = calm ? 0 : Math.sin(bob) * .018; eye.set(pos.x + c * sx, (P.eye || EYE) + by, pos.z + s * sx); cam.position.copy(eye); look.copy(eye).add(dirOf(yaw, pitch)); cam.lookAt(look);
  }
  const go = (e1, l1, d, end) => { trip = { t: calm ? .99 : 0, d, e0: eye.clone(), e1, l0: at ? look.clone() : eye.clone().add(dirOf(yaw, pitch).multiplyScalar(3)), l1, end }; };

  /* ---------- drawing ---------- */
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); if (!on || !P || document.hidden) { last = now; return; } const gap = now - last; if (gap < (low ? 24 : 12)) return; const dt = Math.min(.05, gap / 1000); last = now; tick(dt); draw();
    if (!low) { slowT += gap; if (++slowN === 60) { if (slowT / 60 > 34) { low = true; resize(); } slowN = slowT = 0; } }
  }
  function tick(dt) { tAll += dt; placeCam(dt); if (!P) return; P.step?.(calm ? 0 : dt, calm ? 1 : tAll, cam); P.after?.(dt, tAll, cam); for (const g of P.glows) if (g.flick) g.material.opacity = g.o * (.86 + .14 * Math.sin(tAll * 9 + g.flick) * Math.sin(tAll * 5.3 + g.flick * 2)); const r = P.ring; if (r.k > 0) { r.k = Math.max(0, r.k - dt * .8); r.material.opacity = r.k * .85; r.scale.setScalar(1.6 - r.k * .6); } }
  const bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function draw() {
    cam.updateMatrixWorld();
    if (!low) { tmp.copy(cam.position); mir.position.set(tmp.x, -tmp.y, tmp.z); mir.up.set(0, -1, 0); mir.lookAt(look.x, -look.y, look.z); mir.updateMatrixWorld(); mir.projectionMatrix.copy(cam.projectionMatrix); mir.matrixWorldInverse.copy(mir.matrixWorld).invert(); RU.uRM.value.copy(bias).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse); const F = P.scene.children.filter(m => m.isMesh && m.material.userData.floor || m.userData.flat); F.forEach(m => m.visible = false); G.setRenderTarget(rt); G.clear(); G.render(P.scene, mir); G.setRenderTarget(null); F.forEach(m => m.visible = true); }
    G.render(P.scene, cam); labels();
  }
  function labels() {
    if (!onLabels) return; onLabels(P.acts.filter(a => a.name).map(a => { tmp.set(...a.tag).applyMatrix4(cam.matrixWorldInverse); const z = -tmp.z; tmp.applyMatrix4(cam.projectionMatrix); return { id: a.id, name: a.name, x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, z, on: z > .3 && !trip && !at }; }));
  }

  /* ---------- hands ---------- */
  const ray = new T.Raycaster(), bx = new T.Box3(), flat = new T.Plane(V(0, 1, 0), 0);
  const point = (x, y) => ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
  function hit(x, y) { point(x, y); let best = null, bd = 1e9; for (const a of P.acts) { bx.set(V(a.at[0] - a.half[0], a.at[1] - a.half[1], a.at[2] - a.half[2]), V(a.at[0] + a.half[0], a.at[1] + a.half[1], a.at[2] + a.half[2])); const p = ray.ray.intersectBox(bx, tmp); if (p) { const d = p.distanceTo(ray.ray.origin) + Math.hypot(...a.half) * .3; if (d < bd) { bd = d; best = a; } } } return best; }
  let dn = null; canvas.addEventListener('pointerdown', e => { if (at || trip) return; dn = { x: e.clientX, y: e.clientY, gy, gp, m: 0, t: performance.now() }; try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer made by a test */ } });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; } if (!P) return; if (!dn) { if (e.pointerType === 'mouse' && on && !at && !trip) canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; } const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.m = Math.max(dn.m, Math.hypot(dx, dy)); if (dn.m < 7) return; const f = cam.fov / 57.3 / H * 1.35; gy = dn.gy - dx * f; gp = clamp(dn.gp + dy * f, -.75, P.up || .75); });
  const up = e => { if (!dn) return; const d = dn; dn = null; if (d.m >= 9 || e.type !== 'pointerup' || !P) return; const a = hit(e.clientX, e.clientY); if (a) return onTap(a.id); point(e.clientX, e.clientY); const p = ray.ray.intersectPlane(flat, tmp); if (p) { const dx = p.x - pos.x, dz = p.z - pos.z, l = Math.hypot(dx, dz), k = Math.min(1, 9 / l); walk(pos.x + dx * k, pos.z + dz * k); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (at || trip || !P) return; const d = clamp(-e.deltaY * .006, -1, 1); walk(pos.x + Math.sin(yaw) * d * 1.4, pos.z - Math.cos(yaw) * d * 1.4); }, { passive: true });
  addEventListener('resize', () => { if (on) resize(); }); resize(); requestAnimationFrame(frame); const hourly = setInterval(() => { if (on) hour(); }, 60000);

  return {
    load, hour, on(v) { on = v; keyF = keyT = 0; if (v) { resize(); hour(); } }, has: () => P?.id,
    /* he comes in through the door */
    in(end) { at = null; aim = null; const s = P.start; pos.x = s[0]; pos.z = s[1]; yaw = gy = s[2] || 0; pitch = gp = s[3] ?? -.02; const d = dirOf(yaw, 0), e1 = V(pos.x, P.eye || EYE, pos.z); eye.copy(e1).addScaledVector(d, -1.5); go(e1, e1.clone().add(dirOf(yaw, pitch).multiplyScalar(3)), 1.5, end); trip.l0 = eye.clone().add(dirOf(yaw, pitch).multiplyScalar(3)); },
    /* go closer to something; end() opens what it has */
    to(id, end) { const a = P.acts.find(q => q.id === id); if (!a?.cam) return end && end(); aim = null; go(V(...a.cam), V(...a.look), .95, () => { at = id; end && end(); }); },
    back(end) { if (!at) return; const a = P.acts.find(q => q.id === at); let [x, z] = free(a.cam[0], a.cam[2]); pos.x = x; pos.z = z; const d = V(...a.look).sub(V(x, P.eye || EYE, z)); yaw = gy = Math.atan2(d.x, -d.z); pitch = gp = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.4, .5); const e1 = V(x, P.eye || EYE, z); go(e1, e1.clone().add(dirOf(yaw, pitch).multiplyScalar(3)), .7, end); at = null; },
    turn(v) { gy += v; }, key(f, t) { if (f != null) keyF = f; if (t != null) keyT = t; }, walk, at: () => at, busy: () => !!trip, play: (id, v) => P?.play[id]?.(v), shadow,
    who: () => P?.who, place: () => P, where: () => ({ ...pos, yaw, pitch }), acts: () => P.acts.map(a => a.id),
    /* for checks: stand somewhere, look somewhere, draw one picture */
    still(o = {}) { if (trip) { trip.t = .9999; placeCam(.05); } if (o.x != null) { pos.x = o.x; pos.z = o.z; yaw = gy = o.yaw || 0; pitch = gp = o.pitch || 0; at = null; aim = null; } for (let i = 0; i < (o.n || 2); i++) tick(o.dt || .05); if (o.y != null) { cam.position.set(o.x, o.y, o.z); eye.copy(cam.position); look.copy(eye).add(dirOf(yaw, pitch)); cam.lookAt(look); } draw(); return { calls: G.info.render.calls, tris: G.info.render.triangles, low }; },
    free, solid: () => P.solid, destroy() { dead = true; clearInterval(hourly); drop(); G.dispose(); }
  };
}
