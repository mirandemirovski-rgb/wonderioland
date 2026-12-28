// The visitors of the special evenings, drawn in the same way as the people of the places (figures.js). Our own cartoon figures: a type, a silhouette, a way to stand.
import * as T from 'three';
import { TAU, V, taper, curl, body, limb, eyes, lids, lips, shade, pearls, skull, blink, mouth } from './figures.js';

/* two legs that can walk: thigh, knee, foot. shoe: 'heel', 'flat' or 'trainer' */
function legs(q, S, { y = .84, x = .078, r = .075, skin, mat = 'satin', shoe = 'heel', col, sole = '#fff', wide = 1 }) {
  S.legs = []; for (const e of [-1, 1]) { const g = new T.Group(); g.position.set(e * x, y, 0); S.g.add(g); S.legs.push([g, e]); q.mover(0, 0, 0, k => {
    const lift = shoe === 'heel' ? .07 : .035; k.turn(mat, 0, -y + lift, 0, [[r * .42, 0], [r * .5, .1], [r * .74, .27], [r * .62, .4], [r * .9, .62], [r * 1.05, y - lift - .02], [0, y - lift]].map(([a, b]) => [a * wide, b]), skin);
    if (shoe === 'heel') { k.ball('gloss', 0, -y + .04, .075, [.036, .034, .07], col); k.ball('gloss', 0, -y + .075, .0, [.034, .035, .045], col); k.turn('gloss', 0, -y, -.03, [[.008, 0], [.011, .04], [.02, .085]], col); k.ball('gloss', 0, -y + .018, .13, [.02, .015, .03], col); }
    else { k.ball(shoe === 'trainer' ? 'cloth' : 'gloss', 0, -y + .055, .045, [.052, .05, .105], col); k.ball('matte', 0, -y + .02, .045, [.057, .022, .112], sole); if (shoe === 'trainer') for (let i = 0; i < 3; i++) k.rod('matte', [[-.022, -y + .095 - i * .008, .045 + i * .025], [.022, -y + .095 - i * .008, .045 + i * .025]], .005, '#ff6fa8'); }
  }, g); }
}
/* the face everybody shares, with their own measures */
function face(q, S, { SK, blush, w = .11, h = .145, d = .12, y = .143, jaw = .8, chin, ex = .046, ey = .15, ez = .104, es = .94, eye, sh, lash = 1.2, brow, by = .056, tilt = .1, lip, my = .064, mz = .117, mw = .029, nose = 1, lid }, more) {
  q.mover(0, 0, 0, k => { skull(k, { w, h, d, y, jaw, chin, col: SK, blush }); for (const e of [-1, 1]) k.ball('matte', e * w * 1.0, .13, 0, [.014, .028, .02], SK); taper(k, 'matte', [[0, .15, d * .93], [0, .122, d * 1.06], [0, .107, d * 1.09]], .009 * nose, .0135 * nose, SK, 8); if (eye) eyes(k, { x: ex, y: ey, z: ez, s: es, c: eye, sh, lash, brow, by, tilt, soft: 1 }); more?.(k); }, S.hd);
  const L = lids(q, S.hd, lid || sh || SK, { x: ex, y: ey, z: ez, s: es }), M = lips(q, S.hd, lip, my, mz, mw); S.more = (dt, t) => { if (eye) blink(S, L, t); mouth(S, M, t); };
}
const neck = (k, y, SK, r = .042) => k.turn('matte', 0, y - .1, 0, [[r * 1.7, 0], [r, .05], [r * .95, .17]], SK);

export const VISIT = {
  /* ---------- the nanny: hair, a red suit, and a voice one can see ---------- */
  nanny(q, p) {
    const SK = '#f3cdb2', RD = '#d8203a', BK = '#1a1518', HR = '#38231f', H2 = '#4b2f28', H3 = '#643f33'; shade(q, p, .42); const S = body(q, p, { h: 1.84, neck: 1.41, head: .15, sh: [.155, 1.285], arm: .26, fore: .24, hipY: .88 });
    legs(q, S, { y: .86, r: .07, skin: '#2a2028', col: BK });
    q.mover(0, 0, 0, k => {
      k.turn('cloth', 0, .66, 0, [[0, .02], [.158, 0], [.165, .1], [.16, .19], [.118, .3], [.11, .33]], RD, { s: [1, 1, .8], seg: 40 }); k.turn('cloth', 0, .92, 0, [[.128, 0], [.15, -.02], [.118, .06], [.125, .16], [.152, .27], [.15, .33], [.09, .38], [0, .39]], RD, { s: [1, 1, .78], seg: 40 });
      for (const e of [-1, 1]) { k.ball('cloth', e * .062, 1.2, .07, [.064, .06, .054], RD); taper(k, 'cloth', [[e * .06, 1.315, .06], [e * .075, 1.24, .118], [e * .02, 1.12, .112]], .024, .012, '#b0142c', 7); }
      k.turn('cloth', 0, 1.29, 0, [[.085, 0], [.05, .045], [.045, .13], [.048, .135]], BK); k.ball('cloth', 0, 1.24, .085, [.045, .085, .03], BK); for (let i = 0; i < 3; i++) k.ball('brass', .002, 1.09 - i * .062, .107 - i * .003, .0125, '#f4cf6a'); k.turn('gloss', 0, .955, 0, [[.13, 0], [.132, .028]], BK, { s: [1, 1, .8] }); k.box('brass', 0, .95, .103, .046, .04, .012, '#f4cf6a', { r: .008 });
      for (const e of [-1, 1]) k.box('cloth', e * .085, 1.0, .092, .058, .018, .012, '#b0142c', { ry: e * .5, r: .006 });
    }, S.up);
    face(q, S, { SK, blush: '#ef8a80', w: .108, jaw: .76, eye: '#4a2f22', sh: '#a98a9a', lash: 1.7, brow: '#22171a', by: .058, lip: '#d3122e', mw: .033, my: .062, nose: 1.12 }, k => {
      // hair: high at the top, wide at the sides, turned up at the ends
      k.ball('satin', 0, .2, -.04, [.15, .15, .135], HR); k.ball('satin', 0, .325, -.035, [.125, .085, .115], HR);
      for (let i = 0; i < 40; i++) { const e = i % 2 ? 1 : -1, u = (i >> 1) / 19, a = 1.0 + u * 2.1, x = e * Math.sin(a), z = Math.cos(a), m = i % 3 ? 1 : .88, c = [HR, HR, H2, HR, H3][i % 5]; taper(k, 'satin', [[x * .05, .41 - (1 - m) * .12, z * .05 - .02], [x * .15 * m, .385 * m, z * .13 * m - .03], [x * .225 * m, .24, z * .18 * m - .035], [x * .205 * m, .1, z * .16 - .045], [x * .185, .015, z * .15 - .05], [x * .235 * m, -.055, z * .19 - .05], [x * .3 * m, -.045 + (1 - m) * .2, z * .24 - .045]], .044, .014, c, 8); }
      // the front: one big wave from the side parting, and a smaller one
      for (let i = 0; i < 6; i++) taper(k, 'satin', [[-.045, .4 - i * .008, .03 - i * .004], [.02 + i * .008, .415 - i * .014, .1 - i * .004], [.095 + i * .008, .345 - i * .012, .115 - i * .01], [.142 + i * .006, .25 - i * .008, .075 - i * .012], [.165 + i * .006, .13, .05 - i * .014]], .034, .014, [HR, H2, HR, H3, HR, H2][i], 8);
      for (let i = 0; i < 5; i++) taper(k, 'satin', [[-.045, .4 - i * .008, .03 - i * .005], [-.09 - i * .005, .39 - i * .012, .085 - i * .008], [-.138 - i * .005, .3, .075 - i * .012], [-.165 - i * .005, .17, .045 - i * .014]], .034, .015, [H2, HR, H3, HR, HR][i], 8);
      for (const e of [-1, 1]) { k.add('brass', new T.TorusGeometry(.024, .0055, 8, 22), e * .118, .062, .01, '#f4cf6a', { ry: Math.PI / 2 - e * .4 }); }
    });
    for (const n of ['R', 'L']) limb(q, S.arms[n], { len: .26, fore: .22, r: .046, r2: .035, skin: SK, sleeve: RD, cuff: RD, nails: '#d3122e' });
    S.far = 2.1; S.rest = { R: [.1, .85, -.1, -1.75], L: [-.1, .4, -1.5, -.5] }; return S;
  },

  /* ---------- her mother: a coat full of flowers, gold, and something to eat ---------- */
  mother(q, p) {
    const SK = '#f1c8ac', K1 = '#c81f7e', K2 = '#17a3a6', K3 = '#f4b62e', BK = '#241a26', H1 = '#d9a25c', H2 = '#c0864a'; shade(q, p, .5); const S = body(q, p, { h: 1.72, neck: 1.3, head: .16, sh: [.205, 1.17], arm: .235, fore: .215, hipY: .8 });
    legs(q, S, { y: .76, x: .1, r: .1, mat: 'cloth', skin: BK, shoe: 'flat', col: '#c81f7e', sole: '#3a2230' });
    q.mover(0, 0, 0, k => {
      k.turn('cloth', 0, .52, 0, [[0, .03], [.27, 0], [.285, .1], [.27, .26], [.235, .4], [.24, .52], [.235, .62], [.17, .7], [0, .73]], K1, { s: [1, 1, .84], seg: 44 }); for (const e of [-1, 1]) k.ball('cloth', e * .095, 1.02, .12, [.115, .1, .09], K1);
      // big flowers all over the coat
      for (let i = 0; i < 26; i++) { const a = i * 2.4 + 1.3, y = .58 + (i * 7 % 26) / 26 * .54, R = .262 - Math.max(0, y - .85) * .1, x = Math.sin(a) * R, z = Math.cos(a) * R * .86, c = [K2, K3, '#ffffff', '#7a3fb0'][i % 4]; for (let j = 0; j < 5; j++) { const b = j / 5 * TAU; k.ball('cloth', x * 1.02 + Math.cos(a) * Math.cos(b) * .026, y + Math.sin(b) * .026, z * 1.02 - Math.sin(a) * Math.cos(b) * .026, [.018, .018, .012], c, { ry: a, seg: 7 }); } k.ball('cloth', x * 1.06, y, z * 1.06, .012, c === K3 ? '#fff' : K3, { seg: 7 }); }
      k.turn('cloth', 0, 1.19, 0, [[.105, 0], [.052, .05], [.05, .15]], SK); k.ball('matte', 0, 1.19, .03, [.13, .05, .09], SK); pearls(k, 17, .15, 1.235, .02, .017, '#f4cf6a', 'brass', .075); pearls(k, 13, .105, 1.25, .02, .013, '#ffe08a', 'brass', .03);
    }, S.up);
    face(q, S, { SK, blush: '#f0857a', w: .126, h: .15, d: .126, y: .148, jaw: 1.0, eye: '#4d3a2c', sh: '#4ab0c4', lash: 1.5, brow: '#8a5a30', ex: .05, ey: .158, ez: .108, lip: '#e0305a', my: .066, mz: .121, mw: .034, nose: 1.15 }, k => {
      k.ball('matte', 0, .01, .035, [.07, .045, .062], SK); k.ball('satin', 0, .215, -.04, [.158, .15, .14], H2);
      for (let i = 0; i < 40; i++) { const e = i % 2 ? 1 : -1, u = (i >> 1) / 19, a = .72 + u * 2.4, x = e * Math.sin(a), z = Math.cos(a), r = i % 4 < 2 ? 1 : .82; taper(k, 'satin', [[x * .03, .375 - (1 - r) * .1, z * .03 - .02], [x * .13 * r, .35 * r + .03, z * .125 * r - .02], [x * .19 * r, .22, z * .165 * r - .03], [x * .175, .1 + (1 - r) * .1, z * .15 - .035], [x * .13, .075, z * .12 - .03]], .044, .026, i % 3 ? H1 : H2, 8); }
      for (let i = 0; i < 6; i++) { const a = -.75 + i * .3; taper(k, 'satin', [[Math.sin(a) * .04, .37, .02], [Math.sin(a) * .1 + .015, .35, .09], [Math.sin(a) * .135 + .03, .28, .105]], .036, .018, i % 2 ? H1 : '#e8bd7a', 8); }
      for (const e of [-1, 1]) { k.ball('brass', e * .137, .09, .012, [.02, .02, .016], '#f4cf6a'); k.ball('gloss', e * .139, .052, .012, [.017, .024, .014], K2); }
    });
    for (const n of ['R', 'L']) limb(q, S.arms[n], { len: .235, fore: .2, r: .068, r2: .046, skin: SK, sleeve: K1, cuff: K1, nails: '#e0305a', ring: k => { k.add('brass', new T.TorusGeometry(.04, .009, 8, 20), 0, -.185, 0, '#f4cf6a', { rx: Math.PI / 2 }); } });
    // the handbag, always on the left arm, and a slice of cake in the right hand
    q.mover(0, 0, 0, k => { k.box('gloss', .07, -.36, 0, .2, .16, .09, '#7a1f4f', { r: .03, ry: .3 }); k.rod('brass', [[.0, -.205, 0], [.02, -.1, 0], [.1, -.1, 0], [.14, -.205, -.03]], .008, '#f4cf6a'); k.ball('brass', .075, -.22, .055, .014, '#f4cf6a'); }, S.arms.L.f);
    const cake = q.mover(0, -.29, .045, k => { k.box('cloth', 0, -.03, 0, .1, .035, .075, '#5a2f1c', { r: .008 }); k.box('cloth', 0, .005, 0, .1, .014, .075, '#fff1df', { r: .005 }); k.box('cloth', 0, .019, 0, .1, .03, .075, '#5a2f1c', { r: .008 }); k.box('cloth', 0, .049, 0, .104, .014, .079, '#ff9fc0', { r: .006 }); k.ball('gloss', 0, .075, 0, .017, '#d3122e'); }, S.arms.R.f); S.cake = v => { cake.visible = v; };
    S.far = 2.1; S.rest = { R: [-.55, .1, -1.45], L: [-.35, .22, -1.5] }; return S;
  },

  /* ---------- her grandmother: sequins, big glasses, white trainers ---------- */
  grandma(q, p) {
    const SK = '#f0cdb6', SQ = '#3fb8c0', LI = '#8f6fd0', H1 = '#efe4ee', H2 = '#d9c4e0'; shade(q, p, .4); const S = body(q, p, { h: 1.5, neck: 1.12, head: .15, sh: [.15, 1.01], arm: .21, fore: .195, hipY: .7 });
    legs(q, S, { y: .66, x: .075, r: .08, mat: 'cloth', skin: LI, shoe: 'trainer', col: '#ffffff', sole: '#ffd0e4' });
    q.mover(0, 0, 0, k => {
      k.turn('satin', 0, .5, 0, [[0, .03], [.19, 0], [.195, .1], [.165, .26], [.165, .4], [.155, .5], [.1, .56], [0, .58]], SQ, { s: [1, 1, .84], seg: 40 }); // sequins: small mirrors in rows
      for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) { const a = (i + j % 2 * .5) / 26 * TAU, y = .52 + j * .052, R = [.197, .199, .194, .183, .175, .17, .171, .17, .163][j]; k.ball(i % 3 ? 'gloss' : 'steel', Math.sin(a) * R, y, Math.cos(a) * R * .845, [.0135, .0135, .005], ['#6fe0e2', '#bff6f4', '#2b9aa6'][(i + j) % 3], { ry: a, seg: 6 }); }
      k.turn('cloth', 0, 1.02, 0, [[.09, 0], [.044, .04], [.042, .13]], SK); k.rod('satin', [[-.09, 1.05, .05], [-.03, 1.02, .105], [.05, 1.02, .1], [.1, 1.06, .03]], .022, '#ff7fb0'); k.ball('satin', .04, 1.01, .115, [.03, .035, .02], '#ff7fb0'); taper(k, 'satin', [[.04, 1.0, .118], [.06, .93, .145], [.05, .87, .15]], .02, .026, '#ff7fb0', 7);
    }, S.up);
    face(q, S, { SK, blush: '#f4949a', w: .108, jaw: .86, eye: '#4a6fa0', sh: '#b9a0dc', lash: .8, brow: '#cdb6c6', es: 1.02, ey: .148, lip: '#e8508a', mw: .028, my: .06, nose: 1.2 }, k => {
      for (const e of [-1, 1]) { k.add('gloss', new T.TorusGeometry(.05, .0085, 9, 34), e * .055, .15, .128, '#e23c7c', { ry: e * .2 }); for (let i = 0; i < 4; i++) k.ball('light', e * (.09 + i * .006), .188 + i * .008, .118 - i * .004, .005, '#fff', { seg: 6 }); k.rod('gloss', [[e * .104, .155, .115], [e * .118, .155, .06], [e * .116, .14, 0]], .0055, '#e23c7c'); k.ball('gloss', e * .117, .085, .012, .015, '#ff7fb0'); } k.rod('gloss', [[-.012, .155, .137], [0, .16, .14], [.012, .155, .137]], .006, '#e23c7c');
      k.ball('cloth', 0, .21, -.03, [.128, .12, .12], H2); for (let i = 0; i < 64; i++) { const u = (i + .5) / 64, b = Math.acos(1 - u * 1.25), a = i * 2.39996, x = Math.sin(b) * Math.sin(a), z = Math.sin(b) * Math.cos(a), y = Math.cos(b); if (z > .3 && y < .52) continue; k.add('cloth', new T.TorusGeometry(.024, .0155, 7, 12), x * .138, .205 + y * .135, z * .128 - .028, i % 3 ? H1 : H2, { ry: Math.atan2(x, z), rx: -Math.asin(y) }); }
    });
    for (const n of ['R', 'L']) limb(q, S.arms[n], { len: .21, fore: .18, r: .048, r2: .036, skin: SK, sleeve: SQ, cuff: SQ, nails: '#e8508a' });
    S.far = 1.9; S.rest = { R: [-.6, .02, -1.35], L: [-.6, .02, -1.35] }; return S;
  },
};
