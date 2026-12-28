// Rio and Paris seen from very near, sitting: made after their photos, with real fur. The land uses js/cat.js for the same two cats far away.
// One unit is ten centimetres here; the room makes them smaller by ten, so they are as big as real cats.
import * as T from 'three';
import { ball, carve, limb, melt, skin } from './sculpt.js';
import { clamp, noise, sm } from './land.js';

const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => { t = clamp(t, 0, 1); return a.map((v, i) => v + (b[i] - v) * t); }, mul = (a, k) => a.map(v => v * k);
const EX = .4, EY = .76, NECK = [0, 2.02, .3];

/* the length of the fur at each point goes into a list next to its colour */
function furred(f, lo, hi, step, paint) {
  const g = skin(f, lo, hi, step, (x, y, z, n) => paint(x, y, z, n)[0]), P = g.attributes.position, N = g.attributes.normal, L = new Float32Array(P.count), D = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const [, l, d] = paint(P.getX(i), P.getY(i), P.getZ(i), [N.getX(i), N.getY(i), N.getZ(i)]); L[i] = l * .68; D.set(d, i * 3); }
  g.setAttribute('color', g.attributes.aC); for (const k of ['aC', 'aF', 'aW']) g.deleteAttribute(k); g.setAttribute('aL', new T.BufferAttribute(L, 1)); g.setAttribute('aD', new T.BufferAttribute(D, 3)); return g;
}

/* Drawn like a cat in an animated film: a big round head with full cheeks, large dark eyes, a tiny muzzle, a small soft body. Rio keeps his own marks. */
function shapes(paris) {
  const O = rgb(paris ? '#0b0b10' : '#d2641a'), D = rgb(paris ? '#070709' : '#a04510'), W = rgb(paris ? '#0e0e13' : '#fff8ef'), PINK = rgb(paris ? '#3a2c34' : '#f3b7a8'), RIM = rgb(paris ? '#050507' : '#5e2f16'), slim = paris ? .9 : 1, fur = paris ? .75 : 1;
  const coat = (q, w, k = .5) => mix(mul(O, .95 + .14 * w), D, sm(0, .95, Math.sin(q)) * k);
  /* ---- the body, sitting: a soft pear ---- */
  const soft = f => { f.k = .1; return f; }, bodyF = melt([ball([0, .86, -.4], [.92 * slim, .86, .95]), limb([0, 1, -.15], [0, 1.95, .18], .74 * slim, .5 * slim), ball([0, 1.42, .4], [.56 * slim, .6, .42]),
    ...[-1, 1].flatMap(s => [soft(limb([s * .33 * slim, 1.2, .52], [s * .27 * slim, .3, .82], .26 * slim, .19)), soft(ball([s * .27 * slim, .18, .98], [.24, .185, .29])), ball([s * .7 * slim, .62, -.02], [.4 * slim, .58, .66]), soft(ball([s * .76 * slim, .16, .52], [.225, .165, .36]))])], .24);
  const body = furred(bodyF, [-1.35, -.1, -1.6], [1.35, 2.7, 1.4], .075, (x, y, z, n) => {
    const w = noise(z * 1.7 + 4, y * 1.7 + x * 1.3 + 9), v = noise(z * 4 + 1, y * 4 + x * 3), ax = Math.abs(x), front = z - .12 + (w - .5) * .22;
    let c = coat((y * .8 - z) * 5 + Math.sin(ax * 2.4) * 1.2 + w * 3, w, .7);
    const chest = sm(-.1, .2, front - Math.max(0, ax - .42) * .8), feet = sm(.42, .26, y + .1 * (w - .5)) * sm(-.35, .05, z), patch = sm(.5, .62, ax) * (x < 0 ? sm(.4, .2, Math.hypot(z - .15, y - .45) + .2 * (w - .5)) : sm(.24, .08, Math.abs(y - .62 + .25 * z) + .12 * (w - .5)) * sm(-.6, -.2, z));
    c = mix(c, mul(W, .95 + .06 * v), Math.max(chest, feet, patch * .95));
    c = mul(c, 1 - .3 * Math.exp(-((x / .07) ** 2)) * sm(1, .5, y) * sm(.4, .6, z)); for (const s of [-1, 1]) for (const t of [-.075, .075]) c = mul(c, 1 - .28 * Math.exp(-(((x - s * .27 * slim - t) / .022) ** 2)) * sm(.24, .1, y) * sm(1.1, 1.2, z));
    const paw = z > .4 && y < .45, bib = sm(.9, 1.7, y) * sm(.1, .4, front), l = (paw ? .06 : mixn(.12, .19, bib) * (y < .3 ? .7 : 1)) * fur;
    return [c, l, [n[0] * .15, -.7, z > .2 ? .1 : -.35]];
  });
  /* ---- the head; its own zero is the top of the neck ---- */
  const eh = paris ? 1.08 : 1, ears = [-1, 1].map(s => { const f = limb([s * .45 * slim, 1.3, .0], [s * .8 * slim, 1.98 * eh, -.02], .36, .07), g = (x, y, z) => f(x, y, .02 + (z - .02) * 1.75) * .72; g.k = .16; return g; }), holes = [-1, 1].map(s => limb([s * .56 * slim, 1.5, .2], [s * .76 * slim, 1.83 * eh, .11], .165, .045));
  const skull = carve(melt([ball([0, .86, .06], [.94 * slim, .9, .85]), ...[-1, 1].map(s => ball([s * .5 * slim, .5, .3], [.52 * slim, .4, .48])), limb([0, .84, .72], [0, .56, .9], .2, .12), ball([.12, .455, .9], [.18, .135, .15]), ball([-.12, .455, .9], [.18, .135, .15]), ball([0, .33, .8], [.17, .11, .15]), ball([0, .1, 0], [.5, .4, .46]), ...ears], .22), [...holes, ...[-1, 1].map(s => ball([s * EX * slim, EY, .94], [.225, .235, .2]))], .07);
  const on = (x, y) => { let z = 1.5; for (let i = 0; i < 90; i++) { const d = skull(x, y, z); if (d < .002) break; z -= Math.max(.002, d * .6); } return z; };
  const head = furred(skull, [-1.35, -.45, -1], [1.35, 2.3 * eh, 1.3], .05, (x, y, z, n) => {
    const w = noise(x * 2.4 + 5, y * 2.4 + z), v = noise(x * 8 + 2, y * 8), ax = Math.abs(x), dh = Math.min(...holes.map(h => h(x, y, z))), hole = dh < .03 && y > 1.12 && n[2] > -.35, eye = Math.hypot((ax - EX * slim) / 1, (y - EY) * .95), rim = z > .4 ? sm(.29, .245, eye) : 0;
    if (hole) return [mix(mul(PINK, .86 + .2 * sm(1.8, 1.3, y)), W, sm(1.5, 1.25, y) * .55), y < 1.5 ? .11 : .04, [-Math.sign(x) * .1, .9, .5]];
    const down = [x * .6, y > .95 ? .55 : -.35, z > .7 ? -.25 : -.7];
    let c = coat((ax > .5 ? y * 13 - ax * 8 : ax * 17 + 1.4) + w * 2, w, y > 1.05 ? .85 : .6);
    /* his white line runs beside the bridge of the nose, a little crooked, and opens softly into the white mouth and chin */
    const q = .05 * (w - .5), mid = .1 + .025 * Math.sin(y * 6) - .05 * sm(1.0, 1.4, y), wide = .03 + .075 * sm(1.4, .75, y) + .05 * sm(.8, .55, y), front = sm(.2, .5, z), stripe = sm(wide + .035, wide - .035, Math.abs(x - mid) + q) * sm(1.42, 1.2, y);
    const top = .47 + .12 * Math.exp(-(((ax - .15) / .13) ** 2)) - .3 * sm(.3, .8, ax), under = sm(top + .045, top - .045, y + q), bridge = sm(.085, .05, Math.abs(x + .012)) * sm(.5, .56, y);
    const white = Math.max(stripe, under * (1 - bridge)) * front;
    c = mix(c, mul(W, .97 + .04 * v), Math.max(white, sm(.26, .14, y + ax * .12) * sm(-.1, .2, z)));
    if (!paris) c = mix(c, PINK, .16 * sm(.26, .05, Math.hypot(ax - .56, (y - .5) * 1.3)) * front); c = mix(c, RIM, rim * .45);
    const l = (y > 1.35 && ax > .35 ? .055 : z > .86 ? .035 : z > .5 ? .06 : .11) * (z > .4 ? mixn(.15, 1, sm(.26, .36, eye)) : 1) * (ax > .6 && y < .75 ? 1.5 : 1) * fur;
    return [c, l, down];
  });
  /* ---- the tail lies round him and ends at his paws, with soft rings ---- */
  const way = new T.CatmullRomCurve3([[.1, .34, -1.1], [.75, .24, -1.3], [1.24, .22, -.75], [1.38, .22, .05], [1.2, .22, .75], [.78, .23, 1.2], [.3, .25, 1.34]].map(p => new T.Vector3(...p))), R = 18, M = 80, tail = new T.TubeGeometry(way, M, .19, R), P = tail.attributes.position, C = new Float32Array(P.count * 3), L = new Float32Array(P.count), A = new Float32Array(P.count), DD = new Float32Array(P.count * 3), p = new T.Vector3();
  for (let i = 0; i <= M; i++) for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j, t = i / M, s = (1 - .16 * t) * (t > .92 ? Math.sqrt(Math.max(.01, 1 - ((t - .92) / .08) ** 2)) : 1); way.getPointAt(t, p); P.setXYZ(k, p.x + (P.getX(k) - p.x) * s, p.y + (P.getY(k) - p.y) * s, p.z + (P.getZ(k) - p.z) * s); const c = paris ? O : mix(mul(O, 1.02), D, sm(-.4, .8, Math.sin(t * 36)) * .72); C.set(c, k * 3); L[k] = .13 * fur; A[k] = t; way.getTangentAt(t, p); DD.set([p.x * .8, p.y * .8, p.z * .8], k * 3); }
  tail.setAttribute('color', new T.BufferAttribute(C, 3)); tail.setAttribute('aL', new T.BufferAttribute(L, 1)); tail.setAttribute('aT', new T.BufferAttribute(A, 1)); tail.setAttribute('aD', new T.BufferAttribute(DD, 3));
  return { body, head, tail, on, PINK, O, D, slim };
}
const mixn = (a, b, t) => a + (b - a) * t;

/* fur: the same skin many times, each a little further out, with holes between the hairs */
const HAIR = `
float hs(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
`;
function furMat(base, shells, dense, uni) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: base ? 1 : .86, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    s.uniforms.uSway = uni.sway; s.uniforms.uBreath = uni.breath;
    s.vertexShader = `attribute float aL;attribute vec3 aD;attribute float aT;uniform float uSway,uBreath;varying float vH;varying vec3 vQ;\n` + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vQ=position;
      vH=${base ? '0.' : `(float(gl_InstanceID)+1.)/${shells}.`};
      transformed+=normalize(normal+aD*vH*.95)*aL*vH;
      transformed.xz*=1.+uBreath*smoothstep(.4,1.1,position.y)*smoothstep(2.1,1.5,position.y);
      float tk=aT*aT;transformed.x+=sin(uSway)*tk*.16;transformed.y+=max(0.,sin(uSway*1.7))*tk*tk*tk*.3;`);
    s.fragmentShader = `varying float vH;varying vec3 vQ;${HAIR}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vQ*${dense}.;vec3 ce=floor(q);float r=hs(ce),r2=hs(ce+7.);
      ${base ? 'diffuseColor.rgb*=.88;' : `vec3 f=fract(q)-.5-(vec3(r2,r,fract(r*7.3))-.5)*.4;float d=length(f);if(vH>.35+.65*r||d>.62*(1.-vH*.72))discard;diffuseColor.rgb*=mix(.8,1.12,vH)*(.92+.16*r2);`}`);
  };
  m.customProgramCacheKey = () => `fur${base}${shells}${dense}`; return m;
}

export function sitter({ paris = false, shells = 14 } = {}) {
  const S = shapes(paris), g = new T.Group(), hd = new T.Group(), uni = { sway: { value: 0 }, breath: { value: 0 } }; hd.position.set(...NECK); g.add(hd);
  const kinds = [40, 52, 40].map(d => [furMat(true, 1, d, uni), furMat(false, shells, d, uni)]), I = new T.Matrix4();
  for (const [geo, to, [inner, outer]] of [[S.body, g, kinds[0]], [S.head, hd, kinds[1]], [S.tail, g, kinds[2]]]) { if (!geo.attributes.aT) geo.setAttribute('aT', new T.BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); const a = new T.Mesh(geo, inner), b = new T.InstancedMesh(geo, outer, shells); for (let i = 0; i < shells; i++) b.setMatrixAt(i, I); a.castShadow = a.receiveShadow = b.receiveShadow = true; b.frustumCulled = false; to.add(a, b); }
  /* eyes: big and dark, with a thin ring of greenish gold, a soft light from below and two small windows in them; the lids close to a smile */
  const eyeU = { uP: { value: .76 }, uG: { value: new T.Vector2() } }, eyeM = new T.ShaderMaterial({ uniforms: eyeU, vertexShader: 'varying vec3 o,w;void main(){o=position;w=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uP;uniform vec2 uG;varying vec3 o,w;void main(){vec3 n=normalize(o);vec2 q=n.xy-uG;float r=length(q),a=atan(q.y,q.x);vec3 A=vec3(${paris ? '.62,.68,.16' : '.50,.40,.09'}),B=vec3(${paris ? '.2,.27,.04' : '.2,.15,.03'});float st=.5+.5*sin(a*38.+sin(a*13.)*2.);
    vec3 c=mix(A,B,smoothstep(uP,.98,r))*(.9+.14*st)*(.7+.75*smoothstep(.45,-.7,n.y));c=mix(vec3(.012,.008,.008)+vec3(.05,.03,.016)*smoothstep(.1,-.6,n.y),c,smoothstep(uP-.05,uP+.05,r));c*=1.-.9*smoothstep(.86,.98,r);if(n.z<0.)c=vec3(.01);c*=mix(1.,.5,smoothstep(.35,.9,n.y));
    c+=vec3(1.,.98,.94)*(1.-smoothstep(.17,.23,length((n.xy-vec2(-.26,.34))*vec2(1.,.92))))*.97+vec3(1.,.96,.9)*(1.-smoothstep(.06,.11,length(n.xy-vec2(.27,-.34))))*.5;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
  const lidF = [furMat(true, 1, 14, uni), furMat(false, 7, 14, uni)], lash = new T.MeshStandardMaterial({ color: paris ? '#040406' : '#4a2412', roughness: .9 }), ball1 = new T.SphereGeometry(1, 40, 30), half = new T.SphereGeometry(1.02, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), edge = new T.TorusGeometry(1.03, .055, 8, 48).rotateX(Math.PI / 2);
  lidF[0].side = T.DoubleSide; { const n = half.attributes.position.count, fill = (k, v) => half.setAttribute(k, new T.BufferAttribute(new Float32Array(n * v.length).map((_, i) => v[i % v.length]), v.length)); fill('color', mul(S.O, .97)); fill('aL', [paris ? .14 : .2]); fill('aD', [0, .5, 0]); fill('aT', [0]); }
  /* the lids wear the same fur, so closed eyes sink into the face like a real cat's */
  const lid = () => { const q = new T.Group(), b = new T.InstancedMesh(half, lidF[1], 7); for (let i = 0; i < 7; i++) b.setMatrixAt(i, I); b.frustumCulled = false; q.add(new T.Mesh(half, lidF[0]), b); return q; };
  const eyes = [-1, 1].map(s => { const e = new T.Group(), x = s * EX * S.slim; e.position.set(x, EY, S.on(x * 1.5, EY) - .02); e.rotation.set(-.04, s * .36, -s * .16, 'YXZ'); e.scale.set(.262, .275, .17); const up = lid(), dn = lid(); const rim = new T.Mesh(edge, lash), arc = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([-.66, -.4, 0, .4, .66].map(u => { const v = .16 - .82 * u * u; return new T.Vector3(u, v, Math.sqrt(1 - u * u - v * v) * 1.42); })), 24, .05, 8), lash); arc.visible = false; up.add(rim); e.add(arc); e.rim = rim; e.arc = arc; e.add(new T.Mesh(ball1, eyeM), up, dn); e.up = up; e.dn = dn; hd.add(e); return e; });
  /* nose, mouth, whiskers */
  const flesh = new T.MeshStandardMaterial({ color: paris ? '#1d1920' : '#ee8f86', roughness: .38 }), dark = new T.MeshStandardMaterial({ color: paris ? '#050506' : '#a9665a', roughness: .8 }), nz = S.on(0, .57), nose = new T.Mesh(new T.SphereGeometry(1, 24, 18), flesh); { const P = nose.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * (1 + P.getY(i) * .45)); nose.geometry.computeVertexNormals(); } nose.scale.set(.085, .058, .05); nose.position.set(0, .575, nz + .012); hd.add(nose);
  const line = (pts, r, m, n = 10) => { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 6), m); hd.add(t); return t; }, at = (x, y, o = .03) => [x, y, S.on(x, y) + o]; line([at(0, .53, .03), at(0, .455, .034)], .011, dark, 4); for (const s of [-1, 1]) line([at(0, .46, .034), at(s * .06, .412, .034), at(s * .12, .406, .034), at(s * .17, .432, .032)], .0105, dark, 16);
  const wm = new T.MeshBasicMaterial({ color: paris ? '#8d8a96' : '#fffaf2', transparent: true, opacity: .6 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = .5 - i * .035, x = .2 + (i % 2) * .05; line([at(s * x, y, .02), [s * (.7 + i * .02), y + .1 - i * .04, .98 - i * .05], [s * (1.3 - Math.abs(i - 1) * .08), y + .05 - i * .1, .72 - i * .06]], .005, wm, 14); }
  /* pink light through the ears is in the paint; the collar is Paris's */
  if (paris) { const c = new T.Mesh(new T.TorusGeometry(.6, .055, 10, 44), new T.MeshStandardMaterial({ color: '#eab21c', roughness: .6 })); c.rotation.x = 1.32; c.position.set(0, 1.98, .26); c.scale.set(1, .95, 1); g.add(c); }
  const LID = paris ? -.72 : -1.08, TILT = paris ? .03 : .085;
  const st = { yaw: 0, nod: 0, tilt: 0, ty: 0, tn: 0, tt: 0, shut: 0, blink: 2, sleepy: 0, joy: 0, t: 0 };
  return { g, head: hd, look(y, n = 0, tilt = 0) { st.ty = clamp(y, -1.1, 1.1); st.tn = clamp(n, -.5, .45); st.tt = tilt; }, joy() { st.joy = 2.6; }, sleepy(v) { st.sleepy = v; }, pupil(v) { eyeU.uP.value = v; },
    step(dt, still) {
      st.t += dt; const k = 1 - Math.exp(-dt * 4.2); st.yaw += (st.ty - st.yaw) * k; st.nod += (st.tn - st.nod) * k; st.tilt += (st.tt - st.tilt) * k; st.joy = Math.max(0, st.joy - dt); st.blink -= dt; if (st.blink < -.16) st.blink = 2.5 + Math.random() * 4;
      const goal = still ? 0 : st.joy > 0 ? .93 : st.blink < 0 ? 1 : st.sleepy; st.shut += (goal - st.shut) * (1 - Math.exp(-dt * (goal > st.shut ? 26 : 12))); if (still) st.shut = goal;
      hd.rotation.set(-st.nod + (still ? 0 : Math.sin(st.t * 1.1) * .012), st.yaw, TILT + st.tilt + (st.joy > 0 ? Math.sin(st.t * 5) * .05 : 0), 'YXZ'); eyeU.uG.value.set(-clamp(st.yaw, -.5, .5) * .1, -clamp(st.nod, -.4, .4) * .12); for (const e of eyes) { e.up.rotation.x = LID + st.shut * (.55 - LID); e.dn.rotation.x = Math.PI + .82 - st.shut * .66; const c = sm(.5, .85, st.shut), w = 1 + .16 * c; e.dn.visible = st.shut > .3; e.rim.visible = c < .6; e.arc.visible = c >= .6; e.up.scale.setScalar(w); e.dn.scale.setScalar(w); e.scale.z = .17 - .07 * c; }
      uni.breath.value = still ? 0 : Math.sin(st.t * 1.9) * .012; uni.sway.value = still ? 0 : st.t * 1.25;
    } };
}
