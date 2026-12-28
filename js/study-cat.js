// Rio and Paris seen from very near, sitting: made after their photos, with real fur. The land uses js/cat.js for the same two cats far away.
// One unit is ten centimetres here; the room makes them smaller by ten, so they are as big as real cats.
import * as T from 'three';
import { ball, carve, limb, melt, skin } from './sculpt.js';
import { clamp, noise, sm } from './land.js';

const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => { t = clamp(t, 0, 1); return a.map((v, i) => v + (b[i] - v) * t); }, mul = (a, k) => a.map(v => v * k);
const EX = .245, EY = .5, NECK = [0, 3.1, .38];

/* the length of the fur at each point goes into a list next to its colour */
function furred(f, lo, hi, step, paint) {
  const g = skin(f, lo, hi, step, (x, y, z, n) => paint(x, y, z, n)[0]), P = g.attributes.position, N = g.attributes.normal, L = new Float32Array(P.count), D = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const [, l, d] = paint(P.getX(i), P.getY(i), P.getZ(i), [N.getX(i), N.getY(i), N.getZ(i)]); L[i] = l * .68; D.set(d, i * 3); }
  g.setAttribute('color', g.attributes.aC); for (const k of ['aC', 'aF', 'aW']) g.deleteAttribute(k); g.setAttribute('aL', new T.BufferAttribute(L, 1)); g.setAttribute('aD', new T.BufferAttribute(D, 3)); return g;
}

function shapes(paris) {
  const O = rgb(paris ? '#08080a' : '#c4570f'), D = rgb(paris ? '#050506' : '#7c3206'), W = rgb(paris ? '#0a0a0c' : '#fbf4ea'), PINK = rgb(paris ? '#2a2024' : '#e9b3a4'), RIM = rgb(paris ? '#060507' : '#7a4a2c'), thin = .87, fur = paris ? .62 : 1;
  const coat = (q, w, k = .5) => mix(mul(O, .9 + .24 * w), D, sm(.1, .85, Math.sin(q)) * k);
  /* ---- the body, sitting ---- */
  const bodyF = melt([ball([0, 1, -.95], [1.02 * thin, 1, 1.05]), limb([0, 1.15, -.7], [0, 2.55, .16], .93 * thin, .6 * thin), ball([0, 2.1, .32], [.66 * thin, .85, .52]), limb([0, 2.5, .16], [0, 3.42, .38], .55 * thin, .4 * thin), ball([.34, 2.2, .2], [.33 * thin, .55, .42]), ball([-.34, 2.2, .2], [.33 * thin, .55, .42]),
    ...[-1, 1].flatMap(s => [limb([s * .33 * thin, 1.85, .44], [s * .27 * thin, .28, .72], .3 * thin, .165), ball([s * .27 * thin, .15, .88], [.2, .15, .29]), ball([s * .27 * thin + .085, .12, 1.06], [.075, .1, .11]), ball([s * .27 * thin - .085, .12, 1.06], [.075, .1, .11]), ball([s * .72 * thin, .82, -.42], [.42 * thin, .74, .78]), ball([s * .74 * thin, .15, .3], [.2, .15, .46])])], .2);
  const body = furred(bodyF, [-1.35, -.08, -2.15], [1.35, 3.75, 1.3], .078, (x, y, z, n) => {
    const w = noise(z * 1.7 + 4, y * 1.7 + x * 1.3 + 9), v = noise(z * 4 + 1, y * 4 + x * 3), ax = Math.abs(x), front = z - (y < 1.6 ? .02 : -.14 + (y - 1.6) * .16), low = sm(.5, .2, y);
    let c = coat((y * .8 - z) * 5.6 + Math.sin(ax * 2.4) * 1.3 + w * 3.4, w, .72);
    const chest = sm(-.12, .16, front + .3 * (w - .5) - Math.max(0, ax - .4) * .75), foot = Math.max(low, z > .1 && y < .62 ? sm(.62, .4, y) : 0), /* on his right a white patch low on the thigh; on his left a white band over the thigh, and white under it */
      thigh = sm(.42, .56, ax), patch = thigh * (x < 0 ? sm(.5, .3, Math.hypot((z + .02) * .8, y - .5) + .3 * (w - .5)) : Math.max(sm(.2, .09, Math.abs(Math.hypot(z + .45, (y - .72) * 1.05) - .66) + .16 * (w - .5)) * sm(-1.0, -.6, z), sm(.62, .42, y + .2 * (w - .5)) * sm(-.75, -.4, z)));
    c = mix(c, mul(W, .93 + .1 * v), Math.max(chest, foot * (z > -.9 ? 1 : 0), patch));
    const paw = z > .05 && y < .5, l = (paw ? .055 : mixn(.16, .3, sm(1.4, 2.4, y) * sm(-.1, .3, front)) * (y < .3 ? .6 : 1)) * fur;
    return [c, l, [n[0] * .1, -.75, z > .2 ? .16 : -.4]];
  });
  /* ---- the head; its own zero is the top of the neck ---- */
  const eh = paris ? 1.2 : 1, ears = [-1, 1].map(s => { const f = paris ? limb([s * .36, .82, .02], [s * .53, 1.33 * eh, -.03], .27, .03) : limb([s * .33, .78, .0], [s * .66, 1.33, -.04], .31, .075), g = (x, y, z) => f(x, y, .02 + (z - .02) * 1.7) * .75; g.k = .1; return g; }), holes = [-1, 1].map(s => paris ? ball([s * .435, 1.06, .17], [.15, .27 * eh, .15]) : limb([s * .41, .92, .2], [s * .61, 1.25, .1], .16, .07));
  const skull = carve(melt([ball([0, .5, .04], [paris ? .56 : .5, .49, .55]), ...[-1, 1].map(s => ball([s * (paris ? .29 : .25), .34, .2], [paris ? .29 : .26, .26, .32])), limb([0, .68, .42], [0, .4, .75], .16, .1), ball([.095, .265, .7], [.135, .11, .135]), ball([-.095, .265, .7], [.135, .11, .135]), ball([0, .15, .6], [.13, .09, .13]), ball([0, .02, -.06], [.42, .38, .42]), ...ears], .16), [...holes, ...[-1, 1].map(s => ball([s * EX, EY, .6], [.125, .112, .12]))], .045);
  const on = (x, y) => { let z = 1.3; for (let i = 0; i < 90; i++) { const d = skull(x, y, z); if (d < .002) break; z -= Math.max(.002, d * .6); } return z; };
  const head = furred(skull, [-.95, -.42, -.66], [.95, 1.68, 1.0], .041, (x, y, z, n) => {
    const w = noise(x * 3 + 5, y * 3 + z), v = noise(x * 9 + 2, y * 9), ax = Math.abs(x), dh = Math.min(...holes.map(h => h(x, y, z))), hole = dh < .03 && y > .74 && n[2] > -.35, eye = Math.hypot(ax - EX, (y - EY) * 1.15), rim = z > .3 ? sm(.19, .16, eye) : 0;
    const down = [x * .7, y > .62 ? .75 : -.55, z > .5 ? -.35 : -.8]; if (hole) return [mix(mul(PINK, .8 + .3 * sm(1.25, .8, y)), W, sm(.1, .4, Math.abs(ax - .3) < .06 ? 1 : 0) * .5), .03, [0, .5, .2]];
    let c = coat((ax > .3 ? y * 26 - ax * 14 : ax * 34 + y * 2) + w * 2, w, y > .62 ? 1 : .8); if (ax > .3 && y > .8) c = mul(c, .94);
    /* the white line is not in the middle: it runs beside the bridge of the nose, a little crooked, and the bridge stays orange down to the nose.
       Under it the white opens over the mouth, and the orange reaches round and under both eyes */
    const q = .035 * (w - .5), mid = .098 + .02 * Math.sin(y * 9) - .035 * sm(.7, 1.0, y), wide = .052 * sm(.96, .62, y) + .06 * sm(.5, .4, y), stripe = sm(wide + .02, wide - .02, Math.abs(x - mid) + q) * sm(.93, .8, y), front = sm(.2, .4, z);
    const top = x < 0 ? .3 + .12 * Math.exp(-(((x + .15) / .07) ** 2)) - .1 * sm(-.3, -.5, x) : .3 + .16 * Math.exp(-(((x - .13) / .08) ** 2)) - .1 * sm(.32, .5, x), under = sm(top + .03, top - .03, y + q) * (Math.abs(x) < .075 && y > .36 ? sm(.05, .075, Math.abs(x)) : 1);
    const white = Math.max(stripe * front, under * front, sm(.24, .06, y + .22 * (w - .5) + ax * .18));
    c = mix(c, mul(W, .94 + .1 * v), white); c = mix(c, RIM, rim * .7); if (z > .66 && ax > .06 && ax < .2 && y > .2 && y < .32 && v > .66) c = mix(c, RIM, .25);
    const l = (y > .84 && ax > .2 ? .045 : z > .56 ? .028 : z > .3 ? .055 : .12) * (eye < .24 && z > .3 ? .12 : 1) * (ax > .4 && y < .5 && z < .3 ? 1.5 : 1) * (.75 + .25 * fur);
    return [c, l, down];
  });
  /* ---- the tail lies round him, with rings ---- */
  const way = new T.CatmullRomCurve3([[.1, .42, -1.7], [.75, .25, -1.95], [1.22, .2, -1.2], [1.3, .19, -.3], [1.2, .19, .5], [.86, .2, 1.12], [.4, .24, 1.42]].map(p => new T.Vector3(...p))), R = 14, M = 70, tail = new T.TubeGeometry(way, M, .165, R), P = tail.attributes.position, N = tail.attributes.normal, C = new Float32Array(P.count * 3), L = new Float32Array(P.count), A = new Float32Array(P.count), DD = new Float32Array(P.count * 3), p = new T.Vector3();
  for (let i = 0; i <= M; i++) for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j, t = i / M, s = (1 - .3 * t) * (t > .95 ? Math.sqrt(Math.max(.02, 1 - ((t - .95) / .05) ** 2)) : 1); way.getPointAt(t, p); P.setXYZ(k, p.x + (P.getX(k) - p.x) * s, p.y + (P.getY(k) - p.y) * s, p.z + (P.getZ(k) - p.z) * s); const c = paris ? O : mix(mul(O, 1.05 + .2 * noise(t * 30, j)), D, sm(-.1, .5, Math.sin(t * 52)) * .6); C.set(c, k * 3); L[k] = .12 * fur * (t > .97 ? .6 : 1); A[k] = t; way.getTangentAt(t, p); DD.set([p.x * .9, p.y * .9, p.z * .9], k * 3); }
  tail.setAttribute('color', new T.BufferAttribute(C, 3)); tail.setAttribute('aL', new T.BufferAttribute(L, 1)); tail.setAttribute('aT', new T.BufferAttribute(A, 1)); tail.setAttribute('aD', new T.BufferAttribute(DD, 3));
  return { body, head, tail, on, PINK, O, D };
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
      transformed.xz*=1.+uBreath*smoothstep(.6,1.6,position.y)*smoothstep(2.9,1.9,position.y);
      float tk=aT*aT;transformed.x+=sin(uSway)*tk*.16;transformed.y+=max(0.,sin(uSway*1.7))*tk*tk*tk*.3;`);
    s.fragmentShader = `varying float vH;varying vec3 vQ;${HAIR}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vQ*${dense}.;vec3 ce=floor(q);float r=hs(ce),r2=hs(ce+7.);
      ${base ? 'diffuseColor.rgb*=.82;' : `vec3 f=fract(q)-.5-(vec3(r2,r,fract(r*7.3))-.5)*.4;float d=length(f);if(vH>.35+.65*r||d>.62*(1.-vH*.72))discard;diffuseColor.rgb*=mix(.74,1.1,vH)*(.92+.16*r2);`}`);
  };
  m.customProgramCacheKey = () => `fur${base}${shells}${dense}`; return m;
}

export function sitter({ paris = false, shells = 14 } = {}) {
  const S = shapes(paris), g = new T.Group(), hd = new T.Group(), uni = { sway: { value: 0 }, breath: { value: 0 } }; hd.position.set(...NECK); g.add(hd);
  const kinds = [23, 34, 23].map(d => [furMat(true, 1, d, uni), furMat(false, shells, d, uni)]), I = new T.Matrix4();
  for (const [geo, to, [inner, outer]] of [[S.body, g, kinds[0]], [S.head, hd, kinds[1]], [S.tail, g, kinds[2]]]) { if (!geo.attributes.aT) geo.setAttribute('aT', new T.BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); const a = new T.Mesh(geo, inner), b = new T.InstancedMesh(geo, outer, shells); for (let i = 0; i < shells; i++) b.setMatrixAt(i, I); a.castShadow = a.receiveShadow = b.receiveShadow = true; b.frustumCulled = false; to.add(a, b); }
  /* eyes: glass with an iris that opens in the dark, and lids that close */
  const eyeU = { uP: { value: .5 } }, eyeM = new T.ShaderMaterial({ uniforms: eyeU, vertexShader: 'varying vec3 o,w;void main(){o=position;w=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uP;varying vec3 o,w;void main(){vec3 n=normalize(o);float r=length(n.xy),a=atan(n.y,n.x);vec3 A=vec3(${paris ? '.55,.72,.2' : '.72,.6,.2'}),B=vec3(${paris ? '.2,.34,.06' : '.3,.25,.05'});float st=.5+.5*sin(a*46.+sin(a*17.)*2.);vec3 c=mix(A,B,smoothstep(.42,.86,r))*(.78+.3*st)*(.75+.5*smoothstep(.5,-.6,n.y));float pw=length(vec2(n.x/uP,n.y/max(uP,.56)));c=mix(vec3(.008),c,smoothstep(.93,1.05,pw));c=mix(c,vec3(.01),smoothstep(.8,.9,r));if(n.z<0.)c=vec3(.01);vec3 h=normalize(vec3(-.3,.5,.85)),h2=normalize(vec3(.35,-.3,.9));c+=vec3(1.,.95,.86)*smoothstep(.975,.988,dot(w,h))*.95+vec3(.6,.7,1.)*smoothstep(.985,.995,dot(w,h2))*.3;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
  const lidC = new T.Color(...(paris ? S.O : S.D)), lidM = new T.MeshStandardMaterial({ color: lidC, roughness: 1, side: T.DoubleSide }), eyes = [-1, 1].map(s => { const e = new T.Group(), z = S.on(s * (EX + .1), EY + .02) - .055; e.position.set(s * EX, EY, z); e.rotation.y = s * .2; e.add(new T.Mesh(new T.SphereGeometry(.138, 32, 24), eyeM)); const q = new T.SphereGeometry(.146, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), up = new T.Mesh(q, lidM), dn = new T.Mesh(q, lidM); e.add(up, dn); e.up = up; e.dn = dn; e.rotation.z = s * .12; hd.add(e); return e; });
  /* nose, mouth, whiskers */
  const flesh = new T.MeshStandardMaterial({ color: paris ? '#17141a' : '#e08377', roughness: .42 }), dark = new T.MeshStandardMaterial({ color: paris ? '#050506' : '#9a5b50', roughness: .8 }), nz = S.on(0, .37), nose = new T.Mesh(new T.SphereGeometry(1, 20, 14), flesh); { const P = nose.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * (1 + P.getY(i) * .5)); nose.geometry.computeVertexNormals(); } nose.scale.set(.062, .046, .04); nose.position.set(0, .375, nz - .006); hd.add(nose);
  const line = (pts, r, m, n = 10) => { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 5), m); hd.add(t); return t; }, at = (x, y, o = .012) => [x, y, S.on(x, y) + o]; line([[0, .335, nz], at(0, .27, .012)], .008, dark, 4); for (const s of [-1, 1]) line([at(0, .278, .008), at(s * .045, .232, .008), at(s * .1, .222, .006), at(s * .15, .236, .002)], .0065, dark);
  const wm = new T.MeshBasicMaterial({ color: paris ? '#8d8a96' : '#fff8ee', transparent: true, opacity: .8 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = .315 - i * .026, x = .13 + (i % 2) * .045; line([at(s * x, y, .01), [s * (.5 + i * .02), y + .1 - i * .05, .82 - i * .05], [s * (1.24 - Math.abs(i - 2) * .1), y + .1 - i * .115, .6 - i * .06]], .0042, wm, 12); } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line([at(s * (.2 + i * .05), .68, 0), [s * (.3 + i * .12), .95, .66], [s * (.36 + i * .2), 1.16, .54]], .0035, wm, 8);
  /* pink light through the ears is in the paint; the collar is Paris's */
  if (paris) { const c = new T.Mesh(new T.TorusGeometry(.5, .05, 10, 40), new T.MeshStandardMaterial({ color: '#eab21c', roughness: .6 })); c.rotation.x = 1.32; c.position.set(0, 2.84, .3); c.scale.set(1, .95, 1); g.add(c); }
  const st = { yaw: 0, nod: 0, tilt: 0, ty: 0, tn: 0, tt: 0, shut: 0, blink: 2, sleepy: 0, joy: 0, t: 0 };
  return { g, head: hd, look(y, n = 0, tilt = 0) { st.ty = clamp(y, -1.1, 1.1); st.tn = clamp(n, -.5, .45); st.tt = tilt; }, joy() { st.joy = 2.6; }, sleepy(v) { st.sleepy = v; }, pupil(v) { eyeU.uP.value = v; },
    step(dt, still) {
      st.t += dt; const k = 1 - Math.exp(-dt * 4.2); st.yaw += (st.ty - st.yaw) * k; st.nod += (st.tn - st.nod) * k; st.tilt += (st.tt - st.tilt) * k; st.joy = Math.max(0, st.joy - dt); st.blink -= dt; if (st.blink < -.16) st.blink = 2.5 + Math.random() * 4;
      const goal = still ? 0 : st.joy > 0 ? .93 : st.blink < 0 ? 1 : st.sleepy; st.shut += (goal - st.shut) * (1 - Math.exp(-dt * (goal > st.shut ? 26 : 12))); if (still) st.shut = goal;
      hd.rotation.set(-st.nod + (still ? 0 : Math.sin(st.t * 1.1) * .012), st.yaw, st.tilt + (st.joy > 0 ? Math.sin(st.t * 5) * .05 : 0), 'YXZ'); for (const e of eyes) { e.up.rotation.x = -.72 + st.shut * 1.82; e.dn.rotation.x = Math.PI + .6 - st.shut * .16; }
      uni.breath.value = still ? 0 : Math.sin(st.t * 1.9) * .012; uni.sway.value = still ? 0 : st.t * 1.25;
    } };
}
