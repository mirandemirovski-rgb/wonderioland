// The 3D land: light, weather, water, camera. The shape is in land.js, the worlds in worlds.js. No models, no downloaded textures.
import * as T from 'three';
import { DISTRICTS, RAIL, SPAN, TAU, clamp, coast, groundKind, height, inland, lerp, paint, pathDist, PATHS, riverW, riverX, rnd, rr, sm } from './land.js';
import { Builder, addCat, buildFinds, buildWorlds, plant } from './worlds.js';
import { KIND, createFlora, createGrass } from './flora.js';
import { ENV, NOISE, cityFrag, cityVert, groundVert, landFrag, skyFrag, waterFrag } from './light.js';
import { createLiving } from './living.js';
export { DISTRICTS };

const ptVert = `
attribute vec3 aC;attribute vec2 aS;uniform float uT,uPx,uNight,uLit;varying vec3 vC;varying float vA;
void main(){vec4 m=modelViewMatrix*vec4(position,1.);vC=aC;float d=-m.z;
vA=(.8+.2*sin(uT*1.7+aS.y*40.))*uNight*uLit*exp(-pow(d*.0021,2.));
gl_PointSize=clamp(aS.x*uPx/d,1.2,64.);if(aS.x*uPx/d<1.2)vA*=max(.25,aS.x*uPx/d/1.2);gl_Position=projectionMatrix*m;}`;
const ptFrag = `varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*5.)-.007;if(a<0.)discard;gl_FragColor=vec4(vC*a*vA*1.6,1.);}`;

/* ---------- light through the day (Athens sun) ---------- */
function sunAlt(date) {   // returns {alt, az} in radians
  const start = Date.UTC(date.getUTCFullYear(), 0, 0), day = (date - start) / 864e5;
  const dec = -23.44 * Math.cos(TAU / 365 * (day + 10)) * Math.PI / 180, lat = 37.98 * Math.PI / 180;
  const b = TAU * (day - 81) / 364, eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const ut = date.getUTCHours() + date.getUTCMinutes() / 60, H = ((ut + 23.73 / 15 + eot / 60) - 12) * Math.PI / 12;
  return { alt: Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)), H };
}
const L = (o) => { for (const k of ['top', 'mid', 'low', 'fog', 'key', 'amb']) o[k] = new T.Color(o[k]); return o; };
const PAL = [
  L({ a: -14, top: '#080b20', mid: '#1b1c44', low: '#6a3a5c', fog: '#241f42', key: '#8fa6e8', ki: .5, amb: '#2c3163', n: 1 }),
  L({ a: -6, top: '#141f4c', mid: '#584a8c', low: '#f0846a', fog: '#5b426f', key: '#ff9d86', ki: .5, amb: '#4b4a88', n: .96 }),
  L({ a: 2, top: '#3b5796', mid: '#b98a9e', low: '#ffb877', fog: '#b98793', key: '#ff9f5e', ki: 1.35, amb: '#6b6f9c', n: .55 }),
  L({ a: 11, top: '#1f6fd0', mid: '#6fbaf0', low: '#ffe6bd', fog: '#a9d3ea', key: '#ffd592', ki: 1.75, amb: '#7189bd', n: .03 }),
  L({ a: 28, top: '#1666d2', mid: '#58b2f2', low: '#d4effb', fog: '#9fd2ee', key: '#ffe9bd', ki: 2.05, amb: '#6f8fc4', n: 0 }),
];

/* ---------- the city itself ---------- */
export function createCity(canvas, { onTap, onLabels, onDoors, onTravel, calm = false, quality = 'auto', light = false, xmas = false }) {
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
  R.outputColorSpace = T.LinearSRGBColorSpace; R.info.autoReset = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 3, 9000), mir = new T.PerspectiveCamera();
  const U = { uT: { value: 0 }, uNight: { value: 1 }, uSnow: { value: 0 }, uWet: { value: .7 }, uFD: { value: 1 }, uSpec: { value: new T.Vector3(0, 1, 0) }, uLit: { value: 1 }, uKey: { value: new T.Color() }, uAmb: { value: new T.Color() }, uFog: { value: new T.Color() }, uLow: { value: new T.Color() }, uDir: { value: new T.Vector3(0, 1, 0) }, uTint: { value: new T.Color(1, 1, 1) }, uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uMoon: { value: new T.Vector3(-.24, .078, -.95).normalize() }, uCloud: { value: .2 }, uMir: { value: 0 }, uRM: { value: new T.Matrix4() }, uRef: { value: null }, uHasRef: { value: 0 }, uPx: { value: 1000 }, uSh: { value: null }, uSM: { value: new T.Matrix4() }, uShK: { value: 0 }, uSh2: { value: null }, uSM2: { value: new T.Matrix4() }, uShN: { value: 0 }, uHgt: { value: null } };
  const small = light || quality === 'low' || Math.min(screen.width, screen.height) < 700;
  const mat = new T.ShaderMaterial({ vertexShader: cityVert, fragmentShader: cityFrag, uniforms: U });
  const noMirror = [], { B, dry, onBridge, doors, plants, lights, lamps, keep, signs, chimneys, fields, mills, TW, deck } = buildWorlds({ xmas, thin: quality === 'low' || light || small });
  { // far islets, so the sea is not empty
    for (const [x, z, r] of [[124, 58, 7], [-128, -40, 9], [-118, 82, 5]]) { B.raw(new T.IcosahedronGeometry(1, 2), B.at(x, -1.6, z, r, 2.6, r * .8), '#ecd9a0'); B.raw(new T.IcosahedronGeometry(1, 1), B.at(x, -.9, z, r * .7, 2.9, r * .55), '#6fb04c'); for (let i = 0; i < 4; i++) plant(B, 'palm', x + (i - 1.5) * r * .24, z + (i % 2 - .5) * r * .3, 1.2, { y: 1.5 }); } }

  /* the buildings, cut into squares, so only the squares in view are drawn */
  const chunks = B.chunks(38).map(g => { const m = new T.Mesh(g, mat); m.layers.enable(1); scene.add(m); return m; });

  /* rotating wheel */
  const WB = new Builder(); const cabinGlow = [];
  for (const q of [-1, 1]) { WB.raw(new T.TorusGeometry(9.6, .17, 6, 60), WB.at(0, 0, q * 1), '#fff0dc', { glow: .5 }); WB.raw(new T.TorusGeometry(6, .09, 5, 48), WB.at(0, 0, q * 1), '#ff9a4a', { glow: .6 }); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, cx = Math.cos(a), cy = Math.sin(a); for (const q of [-1, 1]) WB.tube([[0, 0, q], [cx * 9.6, cy * 9.6, q]], .07, '#f2dcc4', { n: 2, rs: 4, glow: .25 }); WB.sph(cx * 9.6, cy * 9.6, 0, 1.05, 1.05, .85, i % 2 ? '#e8742c' : '#fff3e4', { seg: 10, glow: .35 }); WB.sph(cx * 9.6, cy * 9.6, .5, .62, .62, .5, '#ffe2b0', { seg: 8, glow: 1 }); }
  const wheel = new T.Mesh(WB.geo(), mat); wheel.position.set(...TW.wheel.p); wheel.scale.setScalar(TW.wheel.s); scene.add(wheel);

  /* train, coaster cars, boats */
  const mk = f => { const b = new Builder(); f(b); return new T.Mesh(b.geo(), mat); };
  const cars = []; for (let i = 0; i < 5; i++) { const c = ['#c0303f', '#2f7f86', '#e8a63a', '#7a4f9a', '#e0702e'][i], m = mk(b => { b.box(0, .25, 0, 1.2, .3, 2.6, '#3a3540'); if (!i) { b.cyl(0, .95, -1.1, .5, .5, 1.9, 12, c, { rx: Math.PI / 2 }); b.box(0, .5, .75, 1.2, 1.5, 1, c); b.box(0, 1.98, .75, 1.4, .16, 1.3, '#e8c878'); b.box(0, 1.1, .75, 1.24, .5, .7, '#ffe7bd', { glow: 1.1 }); b.cyl(0, 1.3, -1.55, .16, .3, .8, 8, '#3a3540'); b.sph(0, .95, -2.1, .2, .2, .12, '#fff0c8', { seg: 8, glow: 2 }); } else { b.box(0, .5, 0, 1.2, 1.05, 2.5, c); b.box(0, .85, 0, 1.24, .45, 2.1, '#ffe7bd', { glow: 1 }); b.box(0, 1.55, 0, 1.4, .16, 2.7, '#fff3e0'); } }); scene.add(m); cars.push(m); }
  const coaster = []; for (let i = 0; i < 4; i++) { const m = mk(b => { b.box(0, .1, 0, .8, .6, 1, i ? '#fff0dc' : '#e8742c', { glow: .4 }); }); scene.add(m); coaster.push(m); }
  const trackCurve = new T.CatmullRomCurve3(TW.track.map(p => new T.Vector3(...p)), true);
  const boats = []; const boatGeo = big => { const b = new Builder(); if (big) { b.box(0, -.3, 0, 2.6, 1.3, 9, '#e9e4da'); b.box(0, 1, -.4, 2.1, 1.1, 6, '#e9e4da', { win: 3 }); b.box(0, 2.1, -.8, 1.6, .9, 3.6, '#f5f1e8', { win: 3 }); b.cyl(0, 3, -1.2, .4, .4, 1.3, 10, '#2f63a8'); } else { b.sph(0, 0, 0, .75, .5, 1.9, '#d8c3ae', { seg: 10 }); b.cyl(0, .2, .1, .06, .04, 4.2, 5, '#e9dccb'); const s = new T.Shape([new T.Vector2(0, 0), new T.Vector2(1.6, 0), new T.Vector2(0, 3.3)]); const g = new T.ShapeGeometry(s); b.raw(g, b.at(0, .8, 0, 1, 1, 1, Math.PI / 2), '#fff4e6', { glow: .12 }); b.raw(g, b.at(.02, .8, 0, -1, 1, 1, Math.PI / 2), '#fff4e6', { glow: .12 }); } return b.geo(); };
  const g0 = boatGeo(0), g1 = boatGeo(1); for (let i = 0; i < 13; i++) { const m = new T.Mesh(i < 2 ? g1 : g0, mat); m.userData = i < 2 ? { r: 135 + i * 34, a: 1.2 + i * 2.6, v: .006 - i * .013 } : i < 5 ? { canal: 1, v: .9 + i * .25, o: i * 47 } : { r: 116 + (i * 37 % 60), a: i * .9, v: (i % 2 ? 1 : -1) * .006 }; scene.add(m); boats.push(m); }

  /* things that fly: three balloons, a small house with a hundred balloons, birds; and the sails of the windmills */
  const flyers = [['#e0526b', '#fff0da', 1], ['#4aa3a0', '#ffd98a', .85], ['#8a6cc8', '#ffc4dc', .75]].map(([c1, c2, k], i) => { const m = mk(b => { for (let j = 0; j < 10; j++) b.raw(new T.SphereGeometry(3 * k, 3, 14, j / 10 * TAU, TAU / 10), b.at(0, 5 * k, 0, 1, 1.12, 1), j % 2 ? c1 : c2, { glow: .16 }); b.cyl(0, 1 * k, 0, .7 * k, 1.35 * k, 1.1 * k, 10, c1); b.box(0, -.9 * k, 0, 1 * k, .8 * k, 1 * k, '#a8743f'); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.cyl(x * .45 * k, -.2 * k, z * .45 * k, .04, .04, 1.4 * k, 4, '#5a3d2e'); b.sph(0, .5 * k, 0, .22, .3, .22, '#ffd08a', { seg: 7, glow: 2 }); }); m.userData = { a: i * 2.3 + 1.1, r: 60 + i * 13, y: 30 + i * 6, v: .008 }; scene.add(m); return m; });
  const house = mk(b => { b.box(0, 0, 0, 3, 2, 2.6, '#9fd0c4', { win: 3 }); b.prism(0, 2, 0, 3.7, 1.7, 3.1, '#c9743f'); b.box(.9, 2.4, -.3, .5, 1.6, .5, '#b5563c'); b.box(0, -.25, 1.6, 3.2, .25, .9, '#fff3e0'); b.box(-.6, 0, 1.32, .7, 1.3, .06, '#c0303f'); const cs = ['#ff5f7a', '#ffd24a', '#4aa3df', '#8fd06a', '#c78bf0', '#ff9d4d', '#ff9fc4']; for (let i = 0; i < 70; i++) { const u = (i + .5) / 70, p = Math.acos(1 - 1.5 * u), a = i * 2.4, r = 2.5, x = Math.sin(p) * Math.cos(a) * r, y = 8.3 + Math.cos(p) * r * 1.15, z = Math.sin(p) * Math.sin(a) * r; b.sph(x, y, z, .52, .62, .52, cs[i % 7], { seg: 7, glow: .1 }); if (i % 7 === 0) b.tube([[.9, 4, -.3], [x, y - .6, z]], .025, '#fff', { n: 2, rs: 3 }); } }); scene.add(house);
  const sails = mills.map(([x, y, z, f]) => { const m = mk(b => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.box(-Math.sin(a) * 1.7, Math.cos(a) * 1.7 - 1.6, 0, .14, 3.2, .1, '#8a5d43', { rz: a }); b.box(-Math.sin(a) * 1.9 + Math.cos(a) * .36, Math.cos(a) * 1.9 + Math.sin(a) * .36 - 1.2, 0, .62, 2.4, .05, '#fff6e6', { rz: a }); } b.sph(0, 0, .1, .22, .22, .22, '#8a5d43', { seg: 7 }); }); m.position.set(x, y, z); m.rotation.y = f; scene.add(m); return m; });
  const birds = []; { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.35, 0, 0, .35, 1.3, .25, .1], 3)); g.computeVertexNormals(); const bm = new T.MeshBasicMaterial({ color: '#f6f3ee', side: T.DoubleSide }); for (let i = 0; i < 12; i++) { const o = new T.Group(); for (const q of [1, -1]) { const w = new T.Mesh(g, bm); w.scale.x = q; o.add(w); } o.userData = { r: 26 + (i * 17 % 60), a: i * 1.9, y: 15 + (i * 7 % 13), v: .07 + (i % 4) * .02, cx: (i % 3 - 1) * 40, cz: 30 - (i % 2) * 60 }; scene.add(o); birds.push(o); noMirror.push(o); } }

  /* the small discoveries */
  const finds = buildFinds(TW).map(f => { const m = new T.Mesh(f.geo, mat); m.position.set(f.x, f.y, f.z); m.scale.setScalar(.82); m.layers.enable(1); scene.add(m); return { ...f, m, got: false, pop: 0, pt: lights.length }; });

  /* the places where Rio likes to sleep */
  const on = (x, z, a, up = 0) => [x, height(x, z) + up, z, a];

  /* how high something stands at each place, so nobody sits inside a tree and the camera can find a free view */
  const TN = 400, TS = .6, tops = new Float32Array(TN * TN).fill(-9), cellOf = v => clamp(Math.floor(v / TS + TN / 2), 0, TN - 1);
  for (const m of chunks) { const A = m.geometry.attributes.position.array, I = m.geometry.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, y = Math.max(A[a + 1], A[b + 1], A[c + 1]), x1 = cellOf(Math.max(A[a], A[b], A[c])), z1 = cellOf(Math.max(A[a + 2], A[b + 2], A[c + 2])), x0 = cellOf(Math.min(A[a], A[b], A[c])), z0 = cellOf(Math.min(A[a + 2], A[b + 2], A[c + 2])); if (x1 - x0 > 30 || z1 - z0 > 30) continue; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (tops[z * TN + x] < y) tops[z * TN + x] = y; } }
  const topAt = (x, z) => tops[cellOf(z) * TN + cellOf(x)];

  /* the ground: one soft mesh with hills. Its colour, its paths and its night light are painted; stones and grass are drawn on top by light.js and flora.js */
  const art = paint(quality === 'low' ? 1024 : 1536, { fields, keep, lamps, lights, xmas });
  const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const data = (a, n, fmt, type, srgb) => { const t = new T.DataTexture(a, n, n, fmt, type); t.minFilter = t.magFilter = T.LinearFilter; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return { value: t }; };
  const KN = small ? 768 : 1024, gk = groundKind(KN, (x, z) => topAt(x, z) > height(x, z) + .2, fields), maskT = { value: tex(art.mask) }, GU = { uAlb: { value: tex(art.albedo, 1) }, uLight: { value: tex(art.light, 1) }, uKind: data(gk.kind, KN, T.RGBAFormat, T.UnsignedByteType), uPave: data(gk.pave, gk.m, T.RGBAFormat, T.UnsignedByteType, 1) };
  const landMat = new T.ShaderMaterial({ vertexShader: groundVert, fragmentShader: landFrag, uniforms: { ...U, ...GU, uMask: maskT } });
  { const N = 250, D = 228, g = new T.PlaneGeometry(D, D, N, N).rotateX(-Math.PI / 2), P = g.attributes.position, Q = g.attributes.normal, H = new Float32Array(P.count), st = D / N, keepI = [];
    for (let i = 0; i < P.count; i++) { H[i] = height(P.getX(i), P.getZ(i)); P.setY(i, H[i]); }
    U.uHgt.value = data(Uint16Array.from(H, T.DataUtils.toHalfFloat), N + 1, T.RedFormat, T.HalfFloatType).value;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, dx = H[j * (N + 1) + Math.min(N, i + 1)] - H[j * (N + 1) + Math.max(0, i - 1)], dz = H[Math.min(N, j + 1) * (N + 1) + i] - H[Math.max(0, j - 1) * (N + 1) + i], l = Math.hypot(dx, 2 * st, dz); Q.setXYZ(k, -dx / l, 2 * st / l, -dz / l); }
    const I = g.index; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (Math.max(H[a], H[b], H[c]) > -2) keepI.push(a, b, c); } g.setIndex(keepI);
    const land = new T.Mesh(g, landMat); land.layers.enable(1); scene.add(land); noMirror.push(land); }
  const flora = createFlora({ scene, plants, mat, phone: small, noMirror }), grass = createGrass({ scene, U, G: GU, env: NOISE + ENV, phone: small, noMirror });
  for (const p of plants) { const k = KIND[p.k]; if (!k[2]) continue; const r = k[1] * p.s * .85, y = p.y + k[0] * p.s; for (let z = cellOf(p.z - r); z <= cellOf(p.z + r); z++) for (let x = cellOf(p.x - r); x <= cellOf(p.x + r); x++) if (tops[z * TN + x] < y) tops[z * TN + x] = y; }
  const water = new T.Mesh(new T.CircleGeometry(7000, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ vertexShader: groundVert, fragmentShader: waterFrag, uniforms: { ...U, uMask: maskT } })); water.position.y = -.9; scene.add(water); noMirror.push(water);
  const sky = new T.Mesh(new T.SphereGeometry(8000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFrag })); sky.renderOrder = -1; scene.add(sky);

  /* neon letters */
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
    const gs = []; signs.forEach((s, i) => { const v = s.vert, y = i * 128; g.save(); g.fillStyle = s.col; const t = v ? s.txt.split('') : [s.txt]; g.font = `${v ? 84 : 92}px "GFS Didot", Georgia, serif`; g.shadowColor = s.col; g.shadowBlur = 16; if (v) t.forEach((q, j) => { g.save(); g.translate(1024 * (j + .5) / t.length, y + 64); g.rotate(-Math.PI / 2); g.fillText(q, 0, 4); g.restore(); }); else { const w = g.measureText(s.txt).width; g.translate(512, y + 68); g.scale(Math.min(1.6, 970 / w), 1); g.fillText(s.txt, 0, 0); } g.restore();
      const q = new T.PlaneGeometry(s.w, s.h), uv = q.attributes.uv, v0 = 1 - (y + 128) / 1024, v1 = 1 - y / 1024; if (v) { [[0, v1], [0, v0], [1, v1], [1, v0]].forEach(([a, b], j) => uv.setXY(j, a, b)); } else [[0, v1], [1, v1], [0, v0], [1, v0]].forEach(([a, b], j) => uv.setXY(j, a, b));
      if (v) [[0, v0], [0, v1], [1, v0], [1, v1]].forEach(([a, b], j) => uv.setXY(j, a, b));
      const mm = new T.Mesh(q, null); mm.position.set(s.x, s.y, s.z); mm.rotation.y = s.ry; gs.push(mm); });
    const t = tex(c, 1); const sm_ = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...U, uM: { value: t } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D uM;uniform float uT,uNight,uLit;varying vec2 vU;void main(){vec3 c=texture2D(uM,vU).rgb;float f=.92+.08*sin(uT*31.)*step(.97,sin(uT*.7+floor(vU.y*8.)));gl_FragColor=vec4(c*f*mix(.8,2.4,uNight)*uLit,1.);}' }); gs.forEach(q => { q.material = sm_; scene.add(q); }); }

  /* glow points: lamps, cars, and falling weather */
  const ptMat = new T.ShaderMaterial({ vertexShader: ptVert, fragmentShader: ptFrag, uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const mkPts = arr => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr.flatMap(p => [p[0], p[1], p[2]]), 3)); g.setAttribute('aC', new T.Float32BufferAttribute(arr.flatMap(p => [p[3], p[4], p[5]]), 3)); g.setAttribute('aS', new T.Float32BufferAttribute(arr.flatMap(p => [p[6], rnd()]), 2)); const q = new T.Points(g, ptMat); q.frustumCulled = false; scene.add(q); return q; };
  mkPts(lights);
  const traf = [], tp = []; const WAY = PATHS.slice(0, 3).map(l => { const q = l.p, d = [0]; for (let i = 1; i <= q.length; i++) { const a = q[i - 1], b = q[i % q.length]; d.push(d[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } return { q, d, len: d[q.length] }; });
  const along = (w, u) => { u = ((u % w.len) + w.len) % w.len; let a = 0, b = w.q.length; while (b - a > 1) { const m = (a + b) >> 1; if (w.d[m] <= u) a = m; else b = m; } const p = w.q[a], q = w.q[(a + 1) % w.q.length], t = (u - w.d[a]) / (w.d[a + 1] - w.d[a] || 1); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; };
  for (let i = 0; i < 70; i++) { const k = i % 3; tp.push({ k, u: rnd() * WAY[k].len, v: (i % 2 ? 1 : -1) * rr(.5, 1.1) }); traf.push([0, .5, 0, 1, .72, .42, 1.9]); }
  const traffic = mkPts(traf);
  /* what stands low on the ground, in small squares: walls, posts, trunks. Nobody may step in there */
  const LN = 600, LS = .4, low_ = new Uint8Array(LN * LN), lc = v => clamp(Math.floor(v / LS + LN / 2), 0, LN - 1), mark = (g, dx = 0, dy = 0, dz = 0, s = 1) => { const A = g.attributes.position.array, I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, X = [A[a], A[b], A[c]].map(v => v * s + dx), Y = [A[a + 1], A[b + 1], A[c + 1]].map(v => v * s + dy), Z = [A[a + 2], A[b + 2], A[c + 2]].map(v => v * s + dz), x0 = lc(Math.min(...X)), x1 = lc(Math.max(...X)), z0 = lc(Math.min(...Z)), z1 = lc(Math.max(...Z)); if (x1 - x0 > 45 || z1 - z0 > 45) continue; const g0 = deck((X[0] + X[1] + X[2]) / 3, (Z[0] + Z[1] + Z[2]) / 3); if (Math.min(...Y) > g0 + 1.9 || Math.max(...Y) < g0 + .4) continue; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) low_[z * LN + x] = 1; } };
  for (const m of chunks) mark(m.geometry); for (const f of finds) mark(f.geo, f.x, f.y, f.z, .82); for (const p of plants) { const r = Math.max(KIND[p.k][2] * p.s, 0); if (r > .1) for (let z = lc(p.z - r); z <= lc(p.z + r); z++) for (let x = lc(p.x - r); x <= lc(p.x + r); x++) low_[z * LN + x] = 1; }
  for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) if (low_[j * LN + i] && onBridge((i + .5 - LN / 2) * LS, (j + .5 - LN / 2) * LS)) low_[j * LN + i] = 0;
  const clear = (x, z, r = .32) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (low_[lc(z + b) * LN + lc(x + a)] || !dry(x + a, z + b)) return false; return true; };
  const roomy = (x, z, r = .7) => { const y = deck(x, z) + .45; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (topAt(x + a, z + b) > y) return false; return clear(x, z, r); };
  /* how much of the line from him to the camera is free (1 = all of it) */
  const free = (x, y, z, az, pol, d) => { const sp = Math.sin(pol); for (let q = 1.2; q < d; q += .5) { const X = x + Math.sin(az) * sp * q, Z = z + Math.cos(az) * sp * q, Y = y + Math.cos(pol) * q; if (Math.max(topAt(X, Z), height(X, Z)) > Y - .25) return q / d; } return 1; };
  const bestView = (c, az, d) => { let best = null, bs = -9; for (const pol of [1.16, 1, .84, .66, .45]) for (let i = 0; i < 16; i++) { const a = az + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, f = free((c.mid || c.g.position).x, c.g.position.y + .6, (c.mid || c.g.position).z, a, pol, d + .8), s = f * 3 - Math.ceil(i / 2) * .14 - (1.16 - pol) * .9 + (f === 1 ? 1.4 : 0); if (s > bs) { bs = s; best = [a, pol]; } } return best; };
  let lookT = 0, wasMid = false;
  const calm_ = (x, z, a) => { for (let i = 0; i < 300; i++) { const r = .3 * Math.sqrt(i), X = x + Math.cos(i * 2.4) * r, Z = z + Math.sin(i * 2.4) * r; if ([[-1, 0], [0, 0], [1.3, .1], [0, 1.2], [-1, 1], [1.3, 1.3]].every(([u, v]) => clear(X + u, Z + v, .4)) && pathDist(X, Z) > 2 && free(X, height(X, Z) + .6, Z, a + .3, 1.1, 12) === 1) return on(X, Z, a); } return on(x, z, a); }; const SPOTS = [[-17, TW.bubu.g + (TW.bubu.y - TW.bubu.g) * .305 + 1.6, 3.7, 0], [17, TW.dudu.g + (TW.dudu.y - TW.dudu.g) * .305 + 1.6, 3.7, 0], calm_(-9.5, 82, .4), [riverX(28.6), 2.1, 28.6, .6], calm_(56, 7.5, .4)];
  const pets = createLiving({ roomy: (x, z, r) => roomy(x, z, r) && clear(x, z, .45), clear, open: (x, y, z, az) => [1.16, 1, .84].some(p => free(x, y + .6, z, az, p, 16) === 1), mk, mat, scene, deck, along, WAY, cars, spots: SPOTS, noMirror, calm });
  // a small sparkle over everything that is not found yet
  const spark = finds.map(f => [f.x, f.y + 3.1, f.z, 1, .92, .6, 4.4]), sparkG = new T.BufferGeometry(); sparkG.setAttribute('position', new T.Float32BufferAttribute(spark.flatMap(p => p.slice(0, 3)), 3)); sparkG.setAttribute('k', new T.Float32BufferAttribute(spark.map((_, i) => i * .37), 1));
  const sparkA = new Float32Array(finds.length).fill(1); sparkG.setAttribute('on', new T.BufferAttribute(sparkA, 1));
  const sparks = new T.Points(sparkG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uNear: { value: 0 } }, vertexShader: 'attribute float k,on;uniform float uT,uPx,uNear;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position+vec3(0.,sin(uT*1.6+k*9.)*.25,0.),1.);vA=on*uNear*(.55+.45*sin(uT*2.4+k*17.));gl_PointSize=clamp(2.3*uPx/-m.z,8.,54.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float vA;void main(){vec2 p=(gl_PointCoord-.5)*2.;float r=length(p);float s=exp(-abs(p.x)*9.)*exp(-abs(p.y)*2.4)+exp(-abs(p.y)*9.)*exp(-abs(p.x)*2.4);gl_FragColor=vec4(vec3(1.,.9,.55)*(s*1.5+exp(-r*r*14.)*1.2)*smoothstep(1.,.6,r)*vA,1.);}' })); sparks.frustumCulled = false; scene.add(sparks); noMirror.push(sparks);
  // bursts of light when something is found
  const BN = 80, burst = mkPts(Array.from({ length: BN }, (_, i) => { const c = new T.Color(['#ffd24a', '#ff8fb0', '#8fd6ff', '#b5f08a'][i % 4]); return [0, -60, 0, c.r, c.g, c.b, 3.2]; })); burst.visible = false; const bst = { t: -1, p: [0, 0, 0], v: Array.from({ length: BN }, (_, i) => { const a = i * 2.4, u = i / BN; return [Math.cos(a) * (2 + u * 4), 5 + 6 * ((i * 7 % 10) / 10), Math.sin(a) * (2 + u * 4)]; }) };
  const NF = 2600, fg = new T.BufferGeometry(), fp = new Float32Array(NF * 3); for (let i = 0; i < NF; i++) { fp[i * 3] = rr(-120, 120); fp[i * 3 + 1] = rr(0, 90); fp[i * 3 + 2] = rr(-120, 120); } fg.setAttribute('position', new T.BufferAttribute(fp, 3));
  const fallU = { ...U, uRain: { value: 0 }, uC: { value: new T.Vector3() } };
  const snow = new T.Points(fg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: fallU, vertexShader: 'uniform float uT,uPx;uniform vec3 uC;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*(2.2+fract(p.x)*1.6),90.);p.x+=sin(uT*.6+p.z)*1.6;p.xz+=uC.xz*.6;vec4 m=viewMatrix*vec4(p,1.);vA=smoothstep(0.,6.,p.y)*smoothstep(8.,30.,-m.z);gl_PointSize=clamp(.34*uPx/-m.z,1.5,9.);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uAmb;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,.8,.95)+uAmb*.3,smoothstep(1.,.2,r)*vA*.75);}' })); snow.frustumCulled = false; snow.visible = false; scene.add(snow); noMirror.push(snow);
  const rg = new T.BufferGeometry(), rp = [], re = []; for (let i = 0; i < 2600; i++) { const x = rr(-110, 110), y = rr(0, 90), z = rr(-110, 110); rp.push(x, y, z, x, y, z); re.push(0, 1); } rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('e', new T.Float32BufferAttribute(re, 1));
  const rain = new T.LineSegments(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: fallU, vertexShader: 'attribute float e;uniform float uT;uniform vec3 uC;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*(52.+fract(p.x)*14.),90.)+e*2.6;p.x+=e*.25;p.xz+=uC.xz*.6;vec4 m=viewMatrix*vec4(p,1.);vA=e*.32;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uFog;varying float vA;void main(){gl_FragColor=vec4(uFog*.7+vec3(.35,.38,.45),vA);}' })); rain.frustumCulled = false; rain.visible = false; scene.add(rain); noMirror.push(rain);

  /* the big windows of the two towers, the light bridge, the comet, the beam, today's light */
  const add = (geo, vs, fs, u) => { const q = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U, ...u }, vertexShader: vs || 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: fs })); scene.add(q); return q; };
  const lamp = {}; for (const k of ['bubu', 'dudu']) { const t = TW[k], u = { uCol: { value: new T.Color('#ffc27a') }, uOn: { value: 0 } }; const q = add(new T.PlaneGeometry(6.4, 7.8), null, 'uniform vec3 uCol;uniform float uOn,uT,uNight;varying vec2 vU;void main(){vec2 p=(vU-.5)*vec2(9.,11.);float b=length(max(abs(p)-vec2(1.15,1.75),0.));float w=smoothstep(.06,0.,b);float bar=smoothstep(.04,.09,abs(p.x))*smoothstep(.04,.09,abs(p.y-.3));float g=exp(-b*1.15)*.5*smoothstep(4.4,1.5,length(p*vec2(1.,.8)));gl_FragColor=vec4(uCol*uOn*(w*bar*2.6+g*(.45+.55*uNight)*(.93+.07*sin(uT*2.))),1.);}', u); q.position.set(t.x, t.g + 1.3 + (t.y - t.g) * .7, t.z + 3.4); q.rotation.y = k === 'bubu' ? .12 : -.12; lamp[k] = { q, u, col: new T.Color('#ffc27a'), on: 0 }; t.wy = q.position.y; }
  const arc = (h0, h1, up) => new T.QuadraticBezierCurve3(new T.Vector3(-17, h0, 2.4), new T.Vector3(0, up, 8), new T.Vector3(17, h1, 2.4));
  const brU = { uOn: { value: 0 } }; const lightBridge = add(new T.TubeGeometry(arc(TW.bubu.wy, TW.dudu.wy, TW.bubu.wy + 9), 80, .3, 8), null, 'uniform float uOn,uT;varying vec2 vU;void main(){float s=.55+.45*sin(vU.x*60.-uT*5.);float e=smoothstep(uOn*1.02,uOn*1.02-.08,abs(vU.x-.5)*2.);vec3 c=mix(vec3(1.,.55,.62),vec3(1.,.82,.5),vU.x);gl_FragColor=vec4(c*e*(.7+.9*s)*step(.001,uOn),1.);}', brU);
  const comet = { t: -1, curve: arc(TW.bubu.wy, TW.dudu.wy, 62), rev: arc(TW.dudu.wy, TW.bubu.wy, 62) }; const cp = []; for (let i = 0; i < 46; i++) cp.push([0, -50, 0, 1, .55 + .35 * (1 - i / 46), .5 + .2 * (1 - i / 46), 11 * Math.pow(1 - i / 46, 1.4) + .8]); const cometPts = mkPts(cp); cometPts.visible = false;
  const beam = add(new T.ConeGeometry(5.5, 90, 20, 1, true).translate(0, -45, 0).rotateZ(Math.PI / 2), null, 'uniform float uNight,uLit;varying vec2 vU;void main(){gl_FragColor=vec4(vec3(1.,.93,.75)*pow(vU.y,3.)*.2*uNight*uLit,1.);}', {}); beam.position.set(TW.light.x, TW.light.y, TW.light.z);
  const beaconSpots = [[-60, -22], [22, -34], [-30, -14], [76, 20], [-34, 44], [22, 50], [16, -60], [-84, 14]].map(([x, z]) => [x, height(x, z) + 4, z]);
  const beacon = add(new T.CylinderGeometry(.35, 1.1, 60, 14, 1, true).translate(0, 30, 0), 'varying vec2 vU;varying float vF;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=pow(abs(n.z),2.)*smoothstep(35.,150.,-m.z);gl_Position=projectionMatrix*m;}', 'uniform float uT,uOn;varying vec2 vU;varying float vF;void main(){float a=pow(1.-vU.y,1.8)*(.7+.3*sin(uT*2.2));gl_FragColor=vec4(vec3(1.,.78,.5)*a*uOn*.6*vF,1.);}', { uOn: { value: 1 } }); beacon.position.set(0, -100, 0);
  const SMK = []; for (let i = 0; i < 90; i++) SMK.push(i); const sg_ = new T.BufferGeometry(); { const p = [], s = []; for (const i of SMK) { const c = chimneys[i % chimneys.length] || [0, -9, 0]; p.push(...c); s.push(i / 90 * 7 % 1); } sg_.setAttribute('position', new T.Float32BufferAttribute(p, 3)); sg_.setAttribute('s', new T.Float32BufferAttribute(s, 1)); }
  const smoke = new T.Points(sg_, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'attribute float s;uniform float uT,uPx;varying float vA;void main(){float t=fract(s+uT*.07);vec3 p=position+vec3(t*t*3.,t*6.,sin(t*5.+s*9.)*.4);vec4 m=viewMatrix*vec4(p,1.);vA=sin(t*3.14)*.2;gl_PointSize=(.8+t*3.2)*uPx/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uFog,uAmb;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uFog*.8+uAmb*.5,smoothstep(1.,0.,r)*vA);}' })); scene.add(smoke); noMirror.push(smoke);

  /* ---------- tap targets ---------- */
  const hits = []; for (const id in DISTRICTS) { const d = DISTRICTS[id], q = new T.Mesh(new T.CylinderGeometry(d.r * .92, d.r, d.top, 12), new T.MeshBasicMaterial()); q.position.set(d.x, d.top / 2, d.z); q.userData.id = id; q.updateMatrixWorld(); hits.push(q); }
  const hBea = new T.Mesh(new T.CylinderGeometry(3, 3, 44), new T.MeshBasicMaterial()); hBea.userData.id = 'today';
  const ray = new T.Raycaster();
  function hit(cx, cy) { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); const t = ray.intersectObjects([hBea, ...hits])[0]; return t && t.object.userData.id; }
  /* the cats are small and they move, so a finger may miss them by a little. When they are far, their real size counts */
  const who = id => pets[id] || pets.guests.find(g => g.id === id);
  function hitCat(cx, cy) { const b = canvas.getBoundingClientRect(); let best = null, bd = 1e9; for (const id of ['rio', 'paris', 'bubu', 'dudu', ...pets.guests.map(g => g.id)]) { const c = who(id), r = c.tall ? c.tall * .5 : c.r * 2.1; v3.copy(c.g.position); v3.y += c.tall ? c.tall * .5 : c.r * 1.5; const d = v3.distanceTo(cam.position); v3.project(cam); if (v3.z > 1 || c.k < .4) continue; const px = r * b.height / (2 * Math.tan(cam.fov * Math.PI / 360) * d); const D = Math.hypot((v3.x * .5 + .5) * b.width + b.left - cx, (.5 - v3.y * .5) * b.height + b.top - cy); if (D < Math.max(px, near() || id !== 'paris' ? 24 : 0) && D < bd) { bd = D; best = id; } } return best; }
  /* a discovery can be tapped when the camera is near enough: a finger is wider than a teacup */
  const near = () => S.d < 175 * fit;
  /* the doors he can go through: where each one stands on the screen, and a finger on it */
  const doorAt = o => { v3.set(o.x, o.y + 1.3 * o.s, o.z); const far = v3.distanceTo(cam.position); v3.project(cam); return { x: (v3.x * .5 + .5) * W, y: (.5 - v3.y * .5) * H, z: v3.z, far, px: 1.7 * o.s * H / (2 * Math.tan(cam.fov * Math.PI / 360) * far) }; };
  const doorHid = o => { const dx = cam.position.x - o.x, dy = cam.position.y - o.y - 1.4 * o.s, dz = cam.position.z - o.z, l = Math.hypot(dx, dy, dz); for (let q = 3.4 * o.s; q < Math.min(l, 46); q += .7) { const x = o.x + dx * q / l, z = o.z + dz * q / l; if (topAt(x, z) > o.y + 1.4 * o.s + dy * q / l) return true; } return false; };
  function hitDoor(cx, cy) { const b = canvas.getBoundingClientRect(); let best = null, bd = 1e9; for (const o of doors) { const p = doorAt(o); if (p.z > 1 || p.px < 9 || doorHid(o)) continue; const D = Math.hypot(p.x + b.left - cx, p.y + b.top - cy); if (D < Math.max(p.px, 22) && D < bd) { bd = D; best = o.id; } } return best; }
  function hitFind(cx, cy) { if (!near()) return null; const b = canvas.getBoundingClientRect(); let best = null, bd = 34; for (const f of finds) { v3.set(f.x, f.y + 1.3, f.z); if (v3.distanceTo(cam.position) > 230) continue; v3.project(cam); if (v3.z > 1) continue; const d = Math.hypot((v3.x * .5 + .5) * b.width + b.left - cx, (.5 - v3.y * .5) * b.height + b.top - cy); if (d < bd) { bd = d; best = f.id; } } return best; }

  /* ---------- post: glow, miniature blur, film colour ---------- */
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad); quad.frustumCulled = false;
  const QV = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (f, u) => new T.ShaderMaterial({ vertexShader: QV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  const rtS = new T.WebGLRenderTarget(4, 4, { ...opt, samples: 4 }), rtM = new T.WebGLRenderTarget(4, 4, opt), b1 = new T.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }), b2 = b1.clone(), c1 = b1.clone(), c2 = b1.clone();
  const pBright = pass('uniform sampler2D t;uniform vec2 px;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,v+o*px).rgb,vec3(6.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.62,1.5,l),1.);}', { t: { value: null }, px: { value: new T.Vector2() } });
  const pCopy = pass('uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}', { t: { value: null } });
  const pBlur = pass('uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.19;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.13;c+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.08;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new T.Vector2() } });
  const pOut = pass(`uniform sampler2D t,b,c;uniform vec2 px;uniform float uT,uF,uTS,uN,uDim,uBl;varying vec2 v;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){float k=smoothstep(.12,.52,abs(v.y-uF))*uTS;vec3 s=texture2D(t,v).rgb;
  if(k>.02){float w=1.;for(int i=1;i<15;i++){float f=float(i);float a=f*2.39996,r=sqrt(f/14.)*k*7.;s+=min(texture2D(t,v+vec2(cos(a),sin(a))*r*px).rgb,vec3(4.));w+=1.;}s/=w;}
  float bl=mix(.3,1.,uN);s+=(texture2D(b,v).rgb*.55+texture2D(c,v).rgb*.62)*bl*uBl;
  s*=mix(.62,1.06,uN);s=aces(s);s=pow(s,vec3(1./2.2));
  float vg=smoothstep(1.25,.35,length((v-.5)*vec2(1.05,1.15)));s*=mix(.72,1.,vg);
  s=mix(s,s*s*(3.-2.*s),.3);float lu=dot(s,vec3(.3,.59,.11));s=max(mix(vec3(lu),s,1.06),0.);s*=1.-uDim;
  float g=fract(sin(dot(v*vec2(913.,717.)+fract(uT)*7.,vec2(12.9898,78.233)))*43758.5453);s+=(g-.5)*.022;gl_FragColor=vec4(s,1.);}`, { t: { value: null }, b: { value: null }, c: { value: null }, px: { value: new T.Vector2() }, uT: U.uT, uF: { value: .47 }, uTS: { value: 1 }, uN: U.uNight, uDim: { value: 0 }, uBl: { value: 1 } });
  const run = (mt, to) => { quad.material = mt; R.setRenderTarget(to); R.render(qs, qc); };

  /* ---------- camera ---------- */
  const HOME = { x: 0, y: 4, z: 4, az: .1, pol: 1.12, d: 300 };
  let fol = null; const S = { ...HOME, d: 520, pol: .8, az: -.6 }, G = { ...HOME }; let W = 1, H = 1, pr = 1, low = quality === 'low', lvl = low ? 2 : 0, fit = 1, shift = 0, shiftG = 0, where = null, idle = 0, active = true, slow = false, asleep = 0, sleepG = 0;
  const place = o => { G.x = o.x; G.y = o.y; G.z = o.z; G.az = G.az + Math.atan2(Math.sin(o.az - G.az), Math.cos(o.az - G.az)); G.pol = o.pol; G.d = o.d * (o === HOME ? fit : Math.min(fit, 1.55)); };
  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; const mx = lvl > 2 ? .8 : low ? 1 : Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 1.5); pr = Math.min(mx, 2100 / W); const w = Math.round(W * pr), h = Math.round(H * pr);
    R.setPixelRatio(1); R.setSize(w, h, false); rtS.samples = low ? 2 : 4; rtS.setSize(w, h); rtM.setSize(w >> (low ? 2 : 1), h >> (low ? 2 : 1)); const f = 4; b1.setSize(w / f | 0, h / f | 0); b2.setSize(w / f | 0, h / f | 0); c1.setSize(w / 14 | 0, h / 14 | 0); c2.setSize(w / 14 | 0, h / 14 | 0);
    cam.aspect = W / H; fit = cam.aspect > 1.35 ? 1 : Math.pow(1.35 / cam.aspect, .5); HOME.pol = cam.aspect < .8 ? .98 : 1.1; HOME.y = cam.aspect < .8 ? 0 : 6; U.uFD.value = lerp(.3, .72, U.uNight.value) / Math.pow(fit, 1.6); cam.updateProjectionMatrix(); U.uPx.value = h / (2 * Math.tan(cam.fov * Math.PI / 360)); if (!where && !fol && !roam) place(HOME); dirty = 3;
  }
  let dirty = 3, tris = 0;

  /* pointer: like a map. One finger or the mouse travels, two fingers or the right button turn, pinch or wheel comes closer, a tap visits */
  const P = new Map(); let moved = 0, pinch = null, downAt = 0, turning = false, roam = false;
  // whoever travels has left the place, or the friend, he was looking at
  const leave = () => { const was = fol || where; roam = true; if (fol || (where && Math.hypot(G.x - DISTRICTS[where].x, G.z - DISTRICTS[where].z) > DISTRICTS[where].r * (W < 700 ? .4 : 1) + 6)) { fol = null; where = null; } if (was && !where) onTravel && onTravel(); };
  const go = (x, z, soft) => { const r = Math.hypot(x, z), far = coast(Math.atan2(z, x)) + 2; if (r > far) { x *= far / r; z *= far / r; } if (!soft) { S.x += x - G.x; S.z += z - G.z; } G.x = x; G.z = z; G.y = Math.max(height(x, z), 0) + clamp(G.d * .02, 1.5, 6); G.d = Math.max(G.d, 34); leave(); };
  const slide = (dx, dy, soft) => { const u = 2 * G.d * Math.tan(cam.fov * Math.PI / 360) / H, v = u / Math.max(Math.cos(S.pol), .42), c = Math.cos(S.az), n = Math.sin(S.az); go(G.x - c * dx * u - n * dy * v, G.z + n * dx * u - c * dy * v, soft); };
  const spin = (dx, dy) => { G.az -= dx * .0045; G.pol = clamp(G.pol - dy * .003, .3, 1.42); };
  // closer, toward the place under the pointer
  const zoom = (f, cx, cy) => { const d = clamp(G.d * f, fol ? 8 : 34, 460 * fit), k = 1 - d / G.d; if (!fol && k > 0) { const b = canvas.getBoundingClientRect(), n = v3.set((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2, .5).unproject(cam).sub(cam.position).normalize(), t = (G.y - cam.position.y) / n.y; if (n.y < -.05) { const x = cam.position.x + n.x * t, z = cam.position.z + n.z * t; G.d = d; go(G.x + (x - G.x) * k, G.z + (z - G.z) * k, true); return; } } G.d = d; };
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let word = null; const down = e => { word = null; if (!P.size) moved = 0; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size > 1) moved = 99; pinch = null; turning = e.button > 0 || e.shiftKey || e.ctrlKey; downAt = performance.now(); idle = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} }; canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); idle = 0;
    if (P.size === 1) { if (moved > 9) { canvas.classList.add('drag'); turning ? spin(dx, dy) : slide(dx, dy); } return; }
    const [a, b] = [...P.values()], q = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, t: Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
    if (pinch) { const w = Math.atan2(Math.sin(q.t - pinch.t), Math.cos(q.t - pinch.t)); spin(q.x - pinch.x, q.y - pinch.y); G.az += w; zoom(pinch.d / q.d, q.x, q.y); } pinch = q;
  });
  const up = e => { const had = P.delete(e.pointerId); pinch = null; if (!P.size) canvas.classList.remove('drag'); if (e.type === 'pointerup' && had && !turning && moved <= 9 && performance.now() - downAt < 600) { if (word) { const w = word; word = null; w.click(); return; } const c = hitCat(e.clientX, e.clientY), id = c || hit(e.clientX, e.clientY), f = !c && hitFind(e.clientX, e.clientY), dr = !c && !f && hitDoor(e.clientX, e.clientY); if (dr) onTap('door:' + dr); else if (f) onTap('find:' + f); else if (id) onTap(id); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); idle = 0; zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .001), e.clientX, e.clientY); }, { passive: false });

  /* ---------- shadows: drawn once, again only when the sun has moved ---------- */
  const SHN = quality === 'low' ? 1024 : 2048, rtH = new T.WebGLRenderTarget(SHN, SHN, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rtH.depthTexture = new T.DepthTexture(SHN, SHN, T.UnsignedIntType); rtH.depthTexture.minFilter = rtH.depthTexture.magFilter = T.NearestFilter;
  const shCam = new T.OrthographicCamera(-112, 112, 112, -112, 20, 420), shMat = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }); shCam.layers.set(1); let shOld = new T.Vector3();
  function shadows() { const d = U.uDir.value; if (shOld.distanceTo(d) < .012) return; shOld.copy(d); shCam.position.copy(d).multiplyScalar(210); shCam.up.set(0, 1, .01); shCam.lookAt(0, 0, 0); shCam.updateMatrixWorld(); U.uSh.value = null; U.uShK.value = 0; scene.overrideMaterial = shMat; R.setRenderTarget(rtH); R.clear(); R.render(scene, shCam); scene.overrideMaterial = null; U.uSM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(shCam.projectionMatrix).multiply(shCam.matrixWorldInverse); U.uSh.value = rtH.depthTexture; }

  /* the second, sharp picture: only the place in view, drawn again when the camera has moved on */
  const NHN = small ? 1024 : 2048, rtN = new T.WebGLRenderTarget(NHN, NHN, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rtN.depthTexture = new T.DepthTexture(NHN, NHN, T.UnsignedIntType); rtN.depthTexture.minFilter = rtN.depthTexture.magFilter = T.NearestFilter;
  const nCam = new T.OrthographicCamera(-1, 1, 1, -1, 20, 420); nCam.layers.set(1); let nx = 1e9, nz = 0, nr = 0;
  function closeShadow() {
    const far = S.d > 130 || lvl > 1; if (far) { U.uShN.value = 0; nx = 1e9; return; } const r = clamp(S.d * .8, small ? 15 : 20, 62), f = Math.min(r * .3, 10), x = S.x - Math.sin(S.az) * f, z = S.z - Math.cos(S.az) * f; if (Math.hypot(x - nx, z - nz) < r * .14 && Math.abs(r / nr - 1) < .2) return;
    nx = x; nz = z; nr = r; const d = U.uDir.value; Object.assign(nCam, { left: -r, right: r, top: r, bottom: -r }); nCam.updateProjectionMatrix(); nCam.position.copy(d).multiplyScalar(210).add(v3.set(x, 0, z)); nCam.up.set(0, 1, .01); nCam.lookAt(x, 0, z); nCam.updateMatrixWorld();
    const k = U.uShK.value; U.uSh2.value = null; U.uSh.value = null; scene.overrideMaterial = shMat; R.setRenderTarget(rtN); R.clear(); R.render(scene, nCam); scene.overrideMaterial = null; U.uShK.value = k; U.uSh.value = rtH.depthTexture;
    U.uSM2.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(nCam.projectionMatrix).multiply(nCam.matrixWorldInverse); U.uSh2.value = rtN.depthTexture; U.uShN.value = small ? 2 : 1;
  }

  /* ---------- weather and hour ---------- */
  let wx = { snow: 0, rain: 0, cloud: .2, wet: .75 }, wxG = { ...wx };
  const colA = new T.Color();
  function setTime(date) {
    const s = sunAlt(date), deg = s.alt * 180 / Math.PI; let i = 0; while (i < PAL.length - 2 && deg > PAL[i + 1].a) i++;
    const p = PAL[i], q = PAL[i + 1], t = clamp((deg - p.a) / (q.a - p.a), 0, 1), mx = (k, u) => u.value.copy(p[k]).lerp(q[k], t);
    mx('top', U.uTop); mx('mid', U.uMid); mx('low', U.uLow); mx('fog', U.uFog); mx('amb', U.uAmb); mx('key', U.uKey); U.uKey.value.multiplyScalar(lerp(p.ki, q.ki, t)); U.uNight.value = lerp(p.n, q.n, t);
    if (deg > -4) { const el = Math.max(s.alt, .1) * 1.5, h = s.H * .8; U.uDir.value.set(Math.sin(h) * -1 * Math.cos(el) * -1, Math.sin(el), Math.cos(el) * .62).normalize(); } else U.uDir.value.set(-.5, .62, .55).normalize();
    base = { fog: U.uFog.value.clone(), key: U.uKey.value.clone(), top: U.uTop.value.clone(), mid: U.uMid.value.clone(), low: U.uLow.value.clone() }; tone(); U.uFD.value = lerp(.3, .72, U.uNight.value) / Math.pow(fit, 1.6); shadows(); nx = 1e9; U.uShK.value = lerp(.95, .6, U.uNight.value) * sm(0, 1, Math.abs(deg + 2) / 3); U.uSpec.value.copy(U.uNight.value > .9 ? U.uMoon.value : U.uDir.value); dirty = 3; return { deg };
  }
  let base = null; function tone() { if (!base) return; const g = wx.cloud, m = colA.copy(base.fog).multiplyScalar(.95); U.uKey.value.copy(base.key).multiplyScalar(1 - .5 * g); U.uTop.value.copy(base.top).lerp(m, .55 * g); U.uMid.value.copy(base.mid).lerp(m, .5 * g); }

  /* ---------- draw ---------- */
  const v3 = new T.Vector3(), pos = new T.Vector3(), tgt = new T.Vector3(); let last = 0, tAll = 0, frames = 0, acc = 0, visited = false;
  function step(dt) {
    tAll += dt; U.uT.value = tAll; idle += dt;
    if (!calm && idle > 6 && !where && !roam) G.az += dt * .012; else if (!calm && idle > 8 && where) G.az += dt * .006;
    const k = 1 - Math.exp(-dt * (where ? 2.1 : 1.8)); for (const q of ['x', 'y', 'z', 'az', 'pol', 'd']) S[q] += (G[q] - S[q]) * (calm ? 1 : k); shift += (shiftG - shift) * (calm ? 1 : k);
    for (const q of ['snow', 'rain', 'cloud', 'wet']) wx[q] += (wxG[q] - wx[q]) * (1 - Math.exp(-dt * .9)); U.uSnow.value = wx.snow; U.uCloud.value = wx.cloud; U.uWet.value = wx.wet; snow.visible = wx.snow > .1 && wxG.fall !== 0; rain.visible = wx.rain > .1; tone();
    asleep += (sleepG - asleep) * (1 - Math.exp(-dt * .8)); U.uLit.value = 1 - asleep; pOut.uniforms.uDim.value = asleep * .35;
    for (const q in lamp) { const l = lamp[q]; l.u.uOn.value += (l.on * (1 - asleep) - l.u.uOn.value) * (1 - Math.exp(-dt * 2)); l.u.uCol.value.lerp(l.col, 1 - Math.exp(-dt * 2)); } brU.uOn.value += ((lamp.bubu.on && lamp.dudu.on ? 1 : 0) * (1 - asleep) - brU.uOn.value) * (1 - Math.exp(-dt * 1.1)); lightBridge.visible = brU.uOn.value > .01;
    const mt = calm ? 0 : dt;
    wheel.rotation.z += mt * .09; const tt = calm ? 3 : tAll;
    cars.forEach((c, i) => { const a = tt * .055 - i * 2.95 / RAIL; c.position.set(Math.cos(a) * RAIL, 4.3, Math.sin(a) * RAIL); c.rotation.y = Math.PI - a; });
    flyers.forEach((f, i) => { const u = f.userData, a = u.a + tt * u.v; f.position.set(Math.cos(a) * u.r, u.y + Math.sin(tt * .3 + i * 2) * 1.4, Math.sin(a) * u.r); f.rotation.y = tt * .05; });
    { const a = -tt * .011 + 5.55; house.position.set(Math.cos(a) * 54, 25 + Math.sin(tt * .4) * .8, Math.sin(a) * 54); house.rotation.set(Math.sin(tt * .5) * .04, -.3 + Math.sin(tt * .1) * .4, Math.sin(tt * .37) * .05); }
    sails.forEach(q => { q.rotation.z = tt * .5; });
    birds.forEach((b, i) => { const u = b.userData, a = u.a + tt * u.v; b.visible = U.uNight.value < .7; b.position.set(u.cx + Math.cos(a) * u.r, u.y + Math.sin(tt * .5 + i) * 1.2, u.cz + Math.sin(a) * u.r); b.rotation.y = -a; const f = Math.sin(tt * 7 + i * 2) * .5; b.children[0].rotation.z = f; b.children[1].rotation.z = -f; });
    finds.forEach((f, i) => { if (f.pop > 0) f.pop = Math.max(0, f.pop - dt * .7); const p = f.pop, w = Math.sin(p * Math.PI); f.m.position.y = f.y + w * 1.5 + (f.id === 'swan' || f.id === 'crab' ? Math.sin(tt * 1.4) * .05 : 0); f.m.rotation.y = p * p * TAU * 1.5; f.m.scale.setScalar(.82 * (1 + w * .3)); sparkA[i] += ((f.got ? 0 : 1) - sparkA[i]) * Math.min(1, dt * 3); }); sparkG.attributes.on.needsUpdate = true; { const n = sparks.material.uniforms.uNear; n.value += ((near() ? 1 : .0) * (1 - asleep) - n.value) * (1 - Math.exp(-dt * 2)); sparks.visible = n.value > .02; }
    if (bst.t >= 0) { bst.t += dt; const A = burst.geometry.attributes.position, q = bst.t; bst.v.forEach((v, i) => A.setXYZ(i, bst.p[0] + v[0] * q, bst.p[1] + v[1] * q - 4.2 * q * q, bst.p[2] + v[2] * q)); A.needsUpdate = true; if (q > 2.6) { bst.t = -1; burst.visible = false; } }
    coaster.forEach((c, i) => { const u = ((tt * .045 - i * .013) % 1 + 1) % 1; trackCurve.getPointAt(u, c.position); trackCurve.getTangentAt(u, v3); c.lookAt(c.position.x + v3.x, c.position.y + v3.y, c.position.z + v3.z); });
    boats.forEach((b, i) => { const u = b.userData, bob = Math.sin(tt * 1.3 + i) * .06; if (u.canal) { const z = ((tt * u.v + u.o) % 34) + 92; b.position.set(riverX(88) - 10 + i * 9, -.62 + bob, z + 18); b.rotation.y = 0; } else { const a = u.a + tt * u.v; b.position.set(Math.cos(a) * u.r, (i < 2 ? -.4 : -.6) + bob, Math.sin(a) * u.r); b.rotation.y = -a + (u.v < 0 ? Math.PI : 0); } b.rotation.z = Math.sin(tt * .9 + i) * .03; });
    const tpA = traffic.geometry.attributes.position; tp.forEach((c, i) => { c.u += mt * c.v; const q = along(WAY[c.k], c.u); tpA.setXYZ(i, q[0] + Math.sin(i) * .6, deck(q[0], q[1]) + .75, q[1] + Math.cos(i * 3) * .6); }); tpA.needsUpdate = true;
    beam.rotation.y = tt * .35; pets.step(dt, tt);
    if (fol && !who(fol)) { fol = null; roam = true; } if (fol) { const c = who(fol); const m = c.mid || c.g.position; G.x = m.x; G.z = m.z; G.y = c.g.position.y + (c.tall ? c.tall * .55 : c.r * 1.8); lookT += dt; if (c.r < .8 && idle > 1.5 && lookT > .6) { lookT = 0; const turned = !!c.mid !== wasMid; wasMid = !!c.mid; if (turned || free(G.x, G.y - .4, G.z, G.az, G.pol, G.d) < 1) [G.az, G.pol] = bestView(c, turned && c.mid ? c.face + .25 : G.az, G.d); } }
    if (comet.t >= 0) { comet.t += dt / 3.4; const A = cometPts.geometry.attributes.position; for (let i = 0; i < 46; i++) { const u = clamp(comet.t * 1.12 - i * .0075, 0, 1); (comet.dir > 0 ? comet.curve : comet.rev).getPoint(u * u * (3 - 2 * u), v3); A.setXYZ(i, v3.x + Math.sin(i * 2 + tAll * 4) * i * .008, v3.y, v3.z); } A.needsUpdate = true; cometPts.visible = true; if (comet.t > 1.15) { comet.t = -1; cometPts.visible = false; comet.done && comet.done(); } }
    // camera
    const sp = Math.sin(S.pol); tgt.set(S.x, S.y, S.z); pos.set(S.x + Math.sin(S.az) * sp * S.d, Math.max(2.2, S.y + Math.cos(S.pol) * S.d), S.z + Math.cos(S.az) * sp * S.d); cam.position.copy(pos); cam.lookAt(tgt); if (Math.abs(shift) > .002) cam.setViewOffset(W, H, shift * W, 0, W, H); else if (cam.view) cam.clearViewOffset(); cam.updateMatrixWorld(); fallU.uC.value.copy(tgt);
  }
  const bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function draw() {
    if (flora.update(S.x, S.z, S.d)) nx = 1e9; grass.update(S.x - Math.sin(S.az) * Math.min(S.d * .12, 8), S.z - Math.cos(S.az) * Math.min(S.d * .12, 8), S.d); closeShadow();
    ['rio', 'paris', 'bubu', 'dudu'].forEach((id, i) => { const c = pets[id], p = c.g.position; grass.who[i].set(p.x, p.z, c.r < .9 && p.y < height(p.x, p.z) + .6 ? 1.1 : -1); });
    // mirror image of the city for the water and wet streets
    mir.copy(cam, false); mir.position.set(pos.x, -pos.y, pos.z); mir.up.set(0, -1, 0); mir.lookAt(tgt.x, -tgt.y, tgt.z); mir.updateMatrixWorld(); mir.projectionMatrix.copy(cam.projectionMatrix); mir.matrixWorldInverse.copy(mir.matrixWorld).invert();
    U.uRM.value.copy(bias).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    const vis = noMirror.map(q => q.visible); noMirror.forEach(q => q.visible = false); U.uHasRef.value = 0; U.uRef.value = null; U.uMir.value = 1; sky.position.copy(mir.position); R.setRenderTarget(rtM); R.render(scene, mir); sky.position.copy(pos); U.uMir.value = 0; noMirror.forEach((q, i) => q.visible = vis[i]);
    U.uRef.value = rtM.texture; U.uHasRef.value = 1; R.setRenderTarget(rtS); R.render(scene, cam); tris = R.info.render.triangles;
    pBright.uniforms.t.value = rtS.texture; pBright.uniforms.px.value.set(1.2 / rtS.width, 1.2 / rtS.height); run(pBright, b1);
    const bl = (s, d, x, y) => { pBlur.uniforms.t.value = s.texture; pBlur.uniforms.d.value.set(x / s.width, y / s.height); run(pBlur, d); };
    bl(b1, b2, 1, 0); bl(b2, b1, 0, 1); pCopy.uniforms.t.value = b1.texture; run(pCopy, c1); bl(c1, c2, 1, 0); bl(c2, c1, 0, 1);
    const o = pOut.uniforms; o.t.value = rtS.texture; o.b.value = b1.texture; o.c.value = c1.texture; o.px.value.set(1 / rtS.width * pr, 1 / rtS.height * pr); o.uTS.value = low ? 0 : lerp(.12, .7, sm(60, 260, S.d)); run(pOut, null);
  }
  function labels() { if (!onLabels) return; const out = []; for (const id in DISTRICTS) { const d = DISTRICTS[id]; v3.set(d.x, d.top + 3, d.z).project(cam); out.push({ id, x: (v3.x * .5 + .5) * W, y: (.5 - v3.y * .5) * H, z: v3.z, on: !fol && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 }); } for (const id of ['rio', 'bubu', 'dudu', ...pets.guests.map(g => g.id).filter(id => id[0] !== 's')]) { const c = who(id); v3.copy(c.g.position); v3.y += c.tall ? c.tall + .6 : c.r * 5.2; v3.project(cam); out.push({ id, name: c.name?.(), x: (v3.x * .5 + .5) * W, y: (.5 - v3.y * .5) * H, z: v3.z, on: c.k > .5 && !fol && v3.z < 1 && Math.abs(v3.x) < .97 && Math.abs(v3.y) < .97 }); } onLabels(out, where); if (onDoors) onDoors(doors.map(o => { v3.set(o.x, o.y + 4.3 * o.s, o.z); const far = v3.distanceTo(cam.position); v3.project(cam); return { id: o.id, x: (v3.x * .5 + .5) * W, y: (.5 - v3.y * .5) * H, far: far / fit, on: !fol && v3.z < 1 && Math.abs(v3.x) < .98 && Math.abs(v3.y) < .98 }; })); }
  function tick(now) {
    if (dead) return; requestAnimationFrame(tick); if (!active || document.hidden) { last = now; return; }
    const gap = now - last; if (slow && gap < 30) return; const dt = Math.min(.06, gap / 1000 || .016); last = now;
    step(dt); draw(); labels();
    // step down, one step at a time, if the device struggles: first softer edges, then less grass and no close shadows, then no grass at all
    if (quality === 'auto' && lvl < 3) { acc += gap; if (++frames === 70) { if (acc / 70 > (lvl ? 40 : 30) && !slow) { lvl++; low = true; resize(); grass.less(lvl); } acc = 0; frames = 0; } }
  }
  if (lvl) grass.less(lvl); let dead = false; const ro = new ResizeObserver(resize); ro.observe(canvas); resize(); setTime(new Date());

  return {
    start() { requestAnimationFrame(t => { last = t; tick(t); }); },
    still(t = 0, dt = .016) { resize(); Object.assign(S, G); shift = shiftG; Object.assign(wx, wxG); for (let i = 0; i < 3; i++) step(dt); for (const q in lamp) lamp[q].u.uOn.value = lamp[q].on; brU.uOn.value = lamp.bubu.on && lamp.dudu.on ? 1 : 0; tAll += t; step(dt); draw(); labels(); },
    fly(id) { fol = null; where = id; const d = DISTRICTS[id]; idle = 0; place({ x: d.x, z: d.z, ...d.view }); },
    /* the arrow keys and the small buttons */
    nudge(dx, dy, turn = 0, f = 1) { idle = 0; if (turn) G.az += turn; if (f !== 1) { const b = canvas.getBoundingClientRect(); zoom(f, b.left + b.width / 2, b.top + b.height / 2); } if (dx || dy) slide(dx, dy, true); }, eye: () => ({ x: G.x, z: G.z, d: G.d, az: G.az, pol: G.pol }),
    /* put the camera somewhere by hand, for checks */
    stand(o) { fol = null; where = null; roam = true; idle = 0; Object.assign(G, o); if (o.y == null) G.y = Math.max(height(G.x, G.z), 0) + 1.5; Object.assign(S, G); },
    /* right in front of a door; in = true: through it */
    door(id, inn) { const o = doors.find(q => q.id === id); if (!o) return; fol = null; where = null; roam = true; idle = 0; place({ x: o.x + Math.sin(o.ry) * (inn ? -.5 : 1), z: o.z + Math.cos(o.ry) * (inn ? -.5 : 1), y: o.y + 1.5 * o.s, az: o.ry, pol: inn ? 1.5 : 1.3, d: (inn ? 6 : 26) * o.s }); },
    home() { roam = false; fol = null; where = null; idle = 0; place(HOME); },
    where: () => where, finds: () => finds.map(f => ({ id: f.id, d: f.d })),
    map: () => art.albedo, shore: n => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = coast(a) - .5; return [Math.cos(a) * r, Math.sin(a) * r]; }), river: () => Array.from({ length: 60 }, (_, i) => { const z = -62 + i * 2.8; return [riverX(z), z]; }),
    got(ids) { finds.forEach(f => { f.got = ids.includes(f.id); }); },
    pop(id) { const f = finds.find(q => q.id === id); if (!f) return; f.got = true; if (!calm) f.pop = 1; bst.p = [f.x, f.y + 1.2, f.z]; if (!calm) { bst.t = 0; burst.visible = true; } },
    look(id) { const f = finds.find(q => q.id === id); if (!f) return; fol = null; where = f.d; idle = 0; place({ x: f.x, z: f.z, y: f.y + 1, az: DISTRICTS[f.d].view.az, pol: 1.12, d: 46 }); },
    shift(v) { shiftG = v; }, active(v) { active = v; }, slow(v) { slow = v; },
    setTime, weather(k) { wxG = { clear: { snow: 0, rain: 0, cloud: .15, wet: .5 }, clouds: { snow: 0, rain: 0, cloud: .75, wet: .55 }, rain: { snow: 0, rain: 1, cloud: .9, wet: 1 }, snow: { snow: 1, rain: 0, cloud: .55, wet: .8 } }[k] || wxG; },
    lamp(k, on, col) { lamp[k].on = on ? 1 : 0; if (col) lamp[k].col.set(col); },
    comet(dir = 1) { return new Promise(r => { comet.dir = dir; comet.t = 0; comet.done = r; }); },
    sleep(v) { sleepG = v ? 1 : 0; pets.sleep(v); },
    beacon(i) { const b = i == null ? [0, -200, 0] : beaconSpots[i % beaconSpots.length]; beacon.position.set(b[0], b[1] - 4, b[2]); hBea.position.set(b[0], b[1] + 16, b[2]); hBea.updateMatrixWorld(); },
    night: () => U.uNight.value, who, ctx: { mk, mat, scene, deck, along, WAY, noMirror, clear, roomy, free, pets, doors, cam, calm, spots: SPOTS, U }, pets, clear, /* a finger that starts on a name can still travel; a short touch opens the name */ grab(e, w) { down(e); word = w; },
    follow(id) { where = null; idle = 0; fol = id; const c = who(id), big = c.r > 4, near = c.r < .8, v = near && bestView(c, c.mid ? c.face + .25 : c.g.rotation.y + .4, 11 * Math.min(fit, 1.55)); place({ x: c.g.position.x, y: c.g.position.y + (c.tall ? c.tall * .55 : c.r * 1.8), z: c.g.position.z, az: big ? S.az : near ? v[0] : c.g.rotation.y + .7, pol: big ? 1.3 : near ? v[1] : 1.2, d: big ? 150 : near ? 11 : 24 + c.r * 11 }); }, following: () => fol,
    /* the camera of a scene */
    /* the picture as it is now, for a postcard: f gets the canvas right after the drawing */
    snap(f) { draw(); f(canvas); },
    haze(v) { pOut.uniforms.uBl.value = v; }, shot(o) { fol = null; where = null; roam = true; idle = 0; place({ pol: 1.36, ...o }); }, sparkle(x, y, z) { bst.p = [x, y, z]; if (!calm) { bst.t = 0; burst.visible = true; } },
    rioHome(v) { if (v && fol === 'rio') { fol = null; roam = true; } pets.home(v, G.x, G.z); },
    rio: () => ({ act: pets.doing(), play: pets.play, tap: pets.tap }), paris: () => pets.walks(),
    bear: id => ({ act: pets.bears.doing(id), tap: what => pets.bears.tap(id, what, G.az), call: pets.bears.call, love: () => pets.bears.love(pets[id]) }),
    info: () => ({ lvl, tris, calls: R.info.programs.length, low }), destroy() { dead = true; ro.disconnect(); R.dispose(); }
  };
}
