// The houses he can walk into, and the one entrance they all share: an open lit door, two lanterns, a carpet and a round sign.
// Called from worlds.js with its own tools. What is behind each door is in places.js.
import * as T from 'three';
const TAU = Math.PI * 2, GOLD = '#e8b64c', CREAM = '#fff3dc';

export function houseKit({ B, frame, keep, plant, chimneys, doors, skins: { STONE, PLANK, BRICK, PLASTER, SLATE, TILE, CAKE } }) {
  const M = (F, a, b, y) => { const p = F.at(a, b); return B.at(p[0], F.y0 + y, p[1], 1, 1, 1, F.f); };
  const disc = (F, a, b, y, r, d, col, o) => B.raw(new T.CylinderGeometry(r, r, d, 30).rotateX(Math.PI / 2), M(F, a, b, y), col, o);
  const ring = (F, a, b, y, r, t, col, o, arc = TAU) => B.raw(new T.TorusGeometry(r, t, 7, 30, arc), M(F, a, b, y), col, o);

  /* the small picture on the round sign */
  const ICON = {
    bakery: (F, a, b, y, s) => { F.sp(a, b, y - .03 * s, .36 * s, .2 * s, .09 * s, '#c97f36', { seg: 12 }); for (const e of [-1, 0, 1]) F.bx(a + e * .17 * s, b + .08 * s, y - .06 * s, .05 * s, .19 * s, .04 * s, '#ffe3ad', { rz: -.5, flat: 1 }); },
    works: (F, a, b, y, s) => { for (let i = 0; i < 6; i++) F.bx(a + (i % 3 - 1) * .2 * s, b, y - .22 * s + (i > 2 ? .22 * s : 0), .17 * s, .19 * s, .1 * s, '#6b3a22', { flat: 1 }); },
    circus: (F, a, b, y, s) => { const g = new T.Shape(); for (let i = 0; i < 10; i++) { const t = i / 10 * TAU + Math.PI / 2, r = (i % 2 ? .17 : .4) * s; g[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } B.raw(new T.ExtrudeGeometry(g, { depth: .06 * s, bevelEnabled: false }), M(F, a, b - .02, y), '#ffd23f', { glow: .4 }); },
    lamphall: (F, a, b, y, s) => { F.bx(a, b, y - .3 * s, .3 * s, .07 * s, .08 * s, '#3a3546', { flat: 1 }); F.sp(a, b, y, .19 * s, .26 * s, .08 * s, '#ffd98a', { seg: 10, glow: 1 }); F.bx(a, b, y + .22 * s, .3 * s, .07 * s, .08 * s, '#3a3546', { flat: 1 }); },
    posthall: (F, a, b, y, s) => { F.bx(a, b, y - .2 * s, .62 * s, .42 * s, .06 * s, '#fffaf0', { flat: 1 }); for (const e of [-1, 1]) F.bx(a + e * .15 * s, b + .04 * s, y - .01 * s, .36 * s, .04 * s, .04 * s, '#b3283f', { rz: e * .62, flat: 1 }); F.sp(a, b + .05 * s, y - .02 * s, .07 * s, .07 * s, .04 * s, '#b3283f', { seg: 8 }); },
    glasshouse: (F, a, b, y, s) => { for (const e of [-1, 1]) F.sp(a + e * .15 * s, b, y + .06 * s, .1 * s, .27 * s, .06 * s, '#4aa34a', { seg: 9, rz: -e * .6 }); F.bx(a, b, y - .32 * s, .04 * s, .34 * s, .05 * s, '#3a7a3c', { flat: 1 }); },
    workshop: (F, a, b, y, s) => { ring(F, a, b, y, .22 * s, .08 * s, '#8a5d33'); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; F.bx(a + Math.cos(t) * .33 * s, b, y + Math.sin(t) * .33 * s - .06 * s, .11 * s, .12 * s, .09 * s, '#8a5d33', { flat: 1 }); } },
  };

  /* the entrance. a, b, y: the middle of the doorstep in the frame of the house. o.s: size, o.leaf: colour of the doors, o.carpet: how long, o.post: where the lanterns stand (height) */
  function entrance(F, a, b, y, id, { s = 1, leaf = '#7a2b34', wall = CREAM, carpet = 2.6, post = y, gap = .85, sign = 1 } = {}) {
    const w = 1.5 * s, h = 1.75 * s, W = w / 2, p = F.at(a, b), t = { flat: 1 };
    doors.push({ id, x: p[0], y: F.y0 + y, z: p[1], ry: F.f, s });
    F.bx(a, b + .03, y, w, h, .1, '#ffbf62', { glow: .75, flat: 1 }); B.raw(new T.CircleGeometry(W, 22, 0, Math.PI), M(F, a, b + .085, y + h), '#ffbf62', { glow: .75 });   // the light inside
    F.bx(a, b + .07, y, w * .56, h * .92, .06, '#ffe6ac', { glow: 1.05, flat: 1 }); B.raw(new T.CircleGeometry(W * .56, 18, 0, Math.PI), M(F, a, b + .105, y + h * .92), '#ffe6ac', { glow: 1.05 });
    for (const e of [-1, 1]) {
      F.bx(a + e * (W + .16 * s), b + .16 * s, y, .32 * s, h, .5 * s, wall, { m: STONE }); F.bx(a + e * (W + .16 * s), b + .2 * s, y, .42 * s, .2 * s, .56 * s, wall); F.bx(a + e * (W + .16 * s), b + .2 * s, y + h - .08 * s, .42 * s, .14 * s, .56 * s, GOLD, { k: 20 });
      // the doors stand open, a little outward
      F.bx(a + e * (W + .06 * s), b + .42 * s + w * .24, y + .02, w * .48, h + .1 * s, .08 * s, leaf, { m: PLANK, ry: Math.PI / 2 - e * .16 }); F.sp(a + e * (W - .02 * s), b + .42 * s + w * .4, y + h * .48, .06 * s, .06 * s, .06 * s, GOLD, { seg: 7, k: 20 });
      // two lanterns
      const X = a + e * (W + gap * s), Y = b + 1.05 * s; F.cy(X, Y, post, .22 * s, .17 * s, .2 * s, 8, '#3a3230'); F.cy(X, Y, post + .18 * s, .06 * s, .05 * s, 1.15 * s, 6, '#3a3230'); F.cy(X, Y, post + 1.32 * s, .17 * s, .23 * s, .42 * s, 6, '#ffd98f', { glow: 1.15 }); F.cy(X, Y, post + 1.74 * s, .32 * s, .03 * s, .24 * s, 6, GOLD, { k: 20 }); F.sp(X, Y, post + 2.02 * s, .06 * s, .08 * s, .06 * s, GOLD, { seg: 6, k: 20 }); F.gl(X, Y, post + 1.52 * s, '#ffb45e', 4.6 * s); keep.push([...F.at(X, Y), .5 * s]);
    }
    ring(F, a, b + .16 * s, y + h, W + .16 * s, .17 * s, wall, {}, Math.PI); ring(F, a, b + .4 * s, y + h, W + .17 * s, .05 * s, GOLD, { k: 20 }, Math.PI);
    for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; F.sp(a + Math.cos(q) * (W + .17 * s), b + .46 * s, y + h + Math.sin(q) * (W + .17 * s), .065 * s, .065 * s, .065 * s, '#fff0c4', { seg: 6, glow: 1.5 }); }
    if (sign) { const yy = y + h + W + .98 * s; disc(F, a, b + .34 * s, yy, .6 * s, .12 * s, CREAM); ring(F, a, b + .4 * s, yy, .6 * s, .075 * s, GOLD, { k: 20 }); ICON[id](F, a, b + .47 * s, yy, s); F.bx(a, b + .2 * s, yy - .7 * s, .1 * s, .3 * s, .2 * s, GOLD, t); }
    if (carpet) { const c = carpet * s; F.bx(a, b + .2 * s + c / 2, y + .015, 1.16 * s, .035, c, GOLD, { ...t, k: 20 }); F.bx(a, b + .2 * s + c / 2, y + .03, .94 * s, .035, c, '#b3122e', t); }
    F.gl(a, b + .9 * s, y + 1.1 * s, '#ffc06a', 7 * s); keep.push([...F.at(a, b + 1.5 * s), 1.5 * s], [...F.at(a, b + 3.4 * s), 1.2 * s]);
  }

  /* ---- the bakery on the quay: white walls, a round oven at the side, bread in the window ---- */
  function bakery(x, z, f) {
    const F = frame(x, z, f), BL = '#2a6fc0', WH = '#fffaf0', bread = ['#c97f36', '#dd9a4a', '#b86a2a', '#e8b566']; B.wm = PLASTER; B.rm = TILE; F.keep(0, 0, 4); F.keep(-3.6, -.4, 2); F.keep(2.4, 3.6, 1.6);
    F.bx(0, 0, 0, 6.2, 3.5, 4.6, WH, { m: PLASTER }); F.bx(0, 0, 0, 6.34, .4, 4.74, '#cfd8dc', { m: STONE }); B.wc = WH; B.wk = PLASTER; F.pr(0, 0, 3.5, 7, 2.3, 5.4, '#cf6a3e', 0);
    // the oven: a big round belly of bricks with a tall chimney
    F.cy(-3.7, -.3, 0, 1.75, 1.7, 1.5, 24, '#e6d3b2', { m: STONE }); F.sp(-3.7, -.3, 1.5, 1.7, 1.45, 1.7, '#c9714a', { half: 1, m: BRICK, fuv: [10, 4] }); F.cy(-3.7, -.3, 2.6, .5, .4, 2.9, 14, '#c9714a', { m: BRICK }); F.cy(-3.7, -.3, 5.4, .56, .56, .22, 14, WH); { const c = F.at(-3.7, -.3); chimneys.push([c[0], F.y0 + 5.8, c[1]]); }
    F.bx(-3.7, 1.36, .75, 1, .62, .2, '#3a2620', { flat: 1 }); F.bx(-3.7, 1.42, .78, .74, .4, .16, '#ff8a3c', { glow: 1.1, flat: 1 }); F.gl(-3.7, 1.9, 1, '#ff8a3c', 4);
    // the long window, full of bread
    F.bx(1.55, 2.32, .75, 2.5, 1.5, .1, '#fff', { win: 10, flat: 1, m: 0 }); for (const e of [.26, 1.12, 1.98, 2.84]) F.bx(e, 2.38, .7, .1, 1.6, .16, BL, { flat: 1 }); F.bx(1.55, 2.42, .52, 2.9, .2, .5, BL, { m: PLANK }); F.bx(1.55, 2.42, 1.42, 2.6, .05, .36, '#b0703c', { flat: 1 });
    for (let i = 0; i < 8; i++) F.sp(.45 + i * .31, 2.52, .83, .15, .11, .13, bread[i % 4], { seg: 8 }); for (let i = 0; i < 6; i++) F.sp(.5 + i * .42, 2.5, 1.55, .19, .1, .11, bread[(i + 1) % 4], { seg: 8 }); F.awn(1.55, 2.34, 2.95, 3, BL, WH, 1.05);
    entrance(F, -1.35, 2.3, 0, 'bakery', { leaf: BL, carpet: 1.9 });
    for (const q of [-.1, 1.3]) F.win(q + .5, 2.72 - .4, 3.75, .55, .7, { fr: WH, sh: BL }); const R = F.turn(Math.PI / 2); for (const q of [-1.1, 1.1]) R.win(q, 3.1, 1.2, .8, 1.2, { fr: WH, sh: BL, fl: ['#ff4f7f', '#fff', '#ff8fb0'] });
    F.table(1.5, 4.3, BL); F.table(3.3, 3.7, '#c96f3f'); for (const [a, b] of [[3.35, 2.5], [-2.55, 2.75]]) { F.cy(a, b, 0, .26, .36, .55, 12, '#c96f3f'); F.sp(a, b, .8, .4, .36, .4, '#5aa845', { seg: 9 }); } F.sp(3.1, 2.55, .9, .1, .1, .1, '#ff4f7f', { seg: 6 });
    for (const e of [0, 1, 2]) { F.cy(-3 + e * .26, 2.3 + e * .1, 0, .24, .2, .34, 9, '#c9a26a'); F.cy(-3 + e * .26, 2.3 + e * .1, .1, .05, .07, .75 + e * .12, 6, bread[e], { rz: .12 - e * .1 }); }
  }

  /* ---- the chocolate works: brown brick, cream icing, copper on the roof, two tall chimneys ---- */
  function works(x, z, f) {
    const F = frame(x, z, f), BR = '#8a5230', DK = '#5f3420', IC = '#fff6e6', CU = '#d98a52'; B.wm = BRICK; B.rm = SLATE; F.keep(0, 0, 5.2); F.keep(-4, 1, 3); F.keep(4, 1, 3); F.keep(3.4, 4.2, 1.8);
    F.bx(0, 0, 0, 9.4, 4.2, 5.4, BR, { m: BRICK }); F.bx(0, 0, 0, 9.6, .55, 5.6, DK, { m: STONE }); F.bx(0, 0, 4.2, 9.8, .3, 5.8, IC); for (let i = 0; i < 19; i++) F.sp(-4.7 + i * .522, 2.86, 4.2, .24, .22 + (i % 3) * .1, .13, IC, { seg: 8, k: 12 });
    // three roofs like a small factory, the glass side to the front
    for (let i = 0; i < 3; i++) { const a = -3.1 + i * 3.1; B.wc = IC; B.wk = PLASTER; F.pr(a, 0, 4.5, 3.05, 1.7, 5.5, ['#c0405f', '#7a4326', '#c0405f'][i], 0); F.win(a, 2.72, 4.85, .8, .55, { arch: 1, fr: IC }); }
    // the middle comes forward and carries the entrance
    F.bx(0, 2.8, 0, 3.6, 4.9, 1, BR, { m: BRICK }); F.bx(0, 2.85, 4.9, 3.9, .26, 1.3, IC); F.bx(0, 2.85, 0, 3.74, .5, 1.1, DK, { m: STONE }); entrance(F, 0, 3.32, 0, 'works', { leaf: DK, wall: IC, s: 1.15, carpet: 2 });
    for (const e of [-1, 1]) for (const q of [2.75, 4]) F.win(e * q, 2.7, 1.35, .82, 1.6, { arch: 1, fr: IC }); const R = F.turn(Math.PI / 2), L = F.turn(-Math.PI / 2); for (const q of [-1.6, 0, 1.6]) { R.win(q, 4.7, 1.35, .8, 1.6, { arch: 1, fr: IC }); L.win(q, 4.7, 1.35, .8, 1.6, { arch: 1, fr: IC }); }
    // chimneys with rings of icing, and a copper kettle between them
    for (const [a, h] of [[-3.9, 9.6], [-2.5, 8.2]]) { F.cy(a, -1.7, 4, .62, .46, h - 4, 18, '#a5613a', { m: BRICK }); for (let k = 0; k < 3; k++) F.cy(a, -1.7, 5.6 + k * (h - 6) / 3, .6 - k * .05, .58 - k * .05, .3, 18, IC); F.cy(a, -1.7, h, .5, .62, .34, 18, DK); const c = F.at(a, -1.7); chimneys.push([c[0], F.y0 + h + .5, c[1]]); }
    F.cy(2.6, -1.2, 4.4, 1.5, 1.5, 1.5, 26, CU, { k: 20 }); F.sp(2.6, -1.2, 5.9, 1.5, 1.1, 1.5, CU, { half: 1, k: 20 }); F.cy(2.6, -1.2, 6.9, .3, .2, .7, 12, '#b56a38', { k: 20 }); for (const y of [4.7, 5.8]) F.cy(2.6, -1.2, y, 1.56, 1.56, .14, 26, '#b56a38', { k: 20 });
    // a pipe that pours chocolate into a round tub beside the wall
    const P = [[2.6, .3, 5.4], [3.6, 1.6, 5.6], [5.2, 2.2, 5.2], [5.45, 2.4, 3.6], [5.45, 2.4, 2.5]].map(([a, b, y]) => { const p = F.at(a, b); return [p[0], F.y0 + y, p[1]]; }); B.tube(P, .26, CU, { n: 20, rs: 10, k: 20 }); F.cy(5.45, 2.4, .8, .15, .2, 1.8, 10, '#6b3a22', { k: 20 }); F.cy(5.45, 2.4, 0, 1.15, 1.25, .85, 24, '#b0703c', { m: PLANK }); for (const y of [.14, .6]) F.cy(5.45, 2.4, y, 1.27, 1.27, .1, 24, GOLD, { k: 20 }); F.cy(5.45, 2.4, .8, 1.12, 1.12, .08, 24, '#6b3a22', { k: 20 }); F.keep(5.45, 2.4, 1.6);
    // sacks of beans by the wall
    for (const [a, b, k] of [[-4.3, 3.2, 1], [-3.5, 3.45, .85], [-3.95, 3.95, .7]]) { F.sp(a, b, .4 * k, .46 * k, .5 * k, .42 * k, '#d9bd8c', { seg: 10 }); F.cy(a, b, .78 * k, .2 * k, .26 * k, .16 * k, 9, '#c9a76f'); F.sp(a, b, .93 * k, .2 * k, .08, .2 * k, DK, { seg: 8 }); } F.keep(-3.9, 3.6, 1.2); F.gl(-3.2, 3.3, 1.6, '#ffb064', 4); F.gl(3.4, 3.3, 1.6, '#ffb064', 4);
  }

  /* ---- the circus: one big top, two small ones, flags and lines of light ---- */
  function circus(x, z, f) {
    const F = frame(x, z, f), RD = '#b8203a', WH = '#fff0da', NV = '#2b2b5e', big = (a, b, r, h, top, n, c2) => { const p = F.at(a, b); for (let i = 0; i < n; i++) { const t0 = i / n * TAU, c = i % 2 ? WH : c2, at = y => B.at(p[0], F.y0 + y, p[1], 1, 1, 1, F.f);
      B.raw(new T.CylinderGeometry(r, r * 1.03, h, 3, 1, true, t0, TAU / n), at(h / 2), c); for (const [r1, r2, y1, y2] of [[r * 1.09, r * .52, h - .1, h + top * .42], [r * .52, r * .16, h + top * .42, h + top * .82], [r * .16, .05, h + top * .82, h + top]]) B.raw(new T.CylinderGeometry(r2, r1, y2 - y1, 3, 1, true, t0, TAU / n), at((y1 + y2) / 2), c);
      const m = t0 + TAU / n / 2; F.sp(a + Math.sin(m) * r * 1.09, b + Math.cos(m) * r * 1.09, h - .18, r * Math.sin(TAU / n / 2) * 1.05, .34, .1, c, { ry: m, seg: 8 }); }
      F.cy(a, b, h + top - .1, .07, .05, 1.5, 6, GOLD, { k: 20 }); F.sp(a, b, h + top + 1.4, .13, .13, .13, GOLD, { seg: 8, k: 20 }); F.bx(a + .52, b, h + top + .8, .95, .5, .05, NV, { flat: 1 }); F.gl(a, b, h + top + 1.4, '#ffd08a', 3); };
    F.keep(0, 0, 5.6); F.keep(-5.4, 1.6, 2.6); F.keep(5.4, 1.6, 2.6); F.keep(0, 5.8, 3); F.cy(0, 0, 0, 5.1, 5, .22, 40, '#8f7a96', { m: STONE });
    big(0, 0, 4.7, 2.5, 5, 24, RD); big(-5.5, 1.5, 1.8, 1.7, 2.2, 14, NV); big(5.5, 1.5, 1.8, 1.7, 2.2, 14, NV);
    for (let i = 0; i < 24; i++) { const t = (i + .5) / 24 * TAU; F.sp(Math.sin(t) * 5.18, Math.cos(t) * 5.18, 2.5, .09, .09, .09, '#ffe6a8', { seg: 6, glow: 1.4 }); if (i % 3 === 0) F.gl(Math.sin(t) * 5.3, Math.cos(t) * 5.3, 2.4, '#ffc06a', 2.6); }
    // the front: a painted porch with a small roof of its own
    F.bx(0, 4.7, 0, 3.4, 3.7, 1.5, NV, { m: PLANK }); for (const e of [-1, 1]) { F.bx(e * 1.62, 5.42, 0, .34, 3.9, .3, GOLD, { k: 20 }); F.sp(e * 1.62, 5.42, 4.05, .22, .22, .22, WH, { seg: 9, glow: .6 }); } F.bx(0, 5.42, 3.6, 3.6, .24, .3, GOLD, { k: 20 }); B.wc = NV; B.wk = PLANK; F.pr(0, 4.75, 3.8, 3.9, 1.1, 1.9, RD, 0);
    for (let i = 0; i < 12; i++) { const e = i % 2 ? 1 : -1, k = i >> 1; F.sp(e * 1.28, 5.48, .5 + k * .5, .05, .05, .05, '#ffe6a8', { seg: 5, glow: 1.2 }); } entrance(F, 0, 5.45, 0, 'circus', { leaf: RD, wall: WH, carpet: 2.4, gap: 1.35 });
    for (const e of [-1, 1]) { const P = Array.from({ length: 9 }, (_, i) => { const k = i / 8, p = F.at(e * (1.7 + k * 3.8), 5.4 - k * 3.8); return [p[0], F.y0 + 4.2 + (1.3 - 1) * k - Math.sin(k * Math.PI) * .7, p[1]]; }); B.tube(P, .025, '#4a3f4f', { n: 12, rs: 4 }); P.forEach((p, i) => { if (i && i < 8) { B.sph(p[0], p[1] - .1, p[2], .09, .11, .09, ['#ffd24a', '#ff6f7f', '#8fd0f0'][i % 3], { seg: 6, glow: 1 }); } }); }
    for (const [a, b, c, k] of [[-3.1, 6.6, '#ffd23f', .5], [3.2, 6.7, '#e8536a', .42]]) { F.sp(a, b, k, k, k, k, c, { seg: 16, k: 12 }); F.sp(a, b, k, k * 1.01, k * .22, k * 1.01, WH, { seg: 16, k: 12 }); F.keep(a, b, .8); }
  }

  /* ---- the winter workshop: logs, snow, a clock in the gable ---- */
  function workshop(x, z, f) {
    const F = frame(x, z, f), L1 = '#a5683c', L2 = '#8f5832', GN = '#2f6a5a', FR = '#f0dfbe'; B.wm = PLANK; F.keep(0, 0, 5); F.keep(0, 4, 2.4); F.keep(4, 0, 2.6);
    F.bx(0, 0, 0, 7, .8, 5.6, '#9a958e', { m: STONE }); F.bx(0, 0, .8, 6.3, 2.9, 4.9, L2, { m: PLANK }); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { if (e < 0 || i > 7) F.cy(0, e * 2.46, .95 + i * .33 - 3.4, .18, .18, 6.8, 8, i % 2 ? L1 : L2, { rz: Math.PI / 2 }); F.cy(e * 3.16, 0, .95 + i * .33 - 2.7, .18, .18, 5.4, 8, i % 2 ? L2 : L1, { rx: Math.PI / 2 }); }
    B.wc = L1; B.wk = PLANK; F.pr(0, 0, 3.75, 8.2, 3.5, 6.6, '#7a4a30', 0); F.pr(0, 0, 4.08, 7.9, 3.4, 6.2, '#fbfdff', 0); for (let i = -9; i <= 9; i++) if (i) F.cy(i * .42, 3.28, 3.72 + (9.6 - Math.abs(i)) * .355 - .55, .015, .06, .32 + (i * i % 3) * .12, 5, '#cfeeff', { k: 20 });
    // the clock
    disc(F, 0, 3.34, 5.15, .92, .16, FR); disc(F, 0, 3.44, 5.15, .76, .08, '#fffaf0', { glow: .35 }); ring(F, 0, 3.42, 5.15, .84, .09, GOLD, { k: 20 }); for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; F.bx(Math.sin(t) * .62, 3.49, 5.11 + Math.cos(t) * .62, .06, .09, .03, '#3a2a22', { flat: 1 }); } F.bx(.13, 3.51, 5.12, .06, .4, .03, '#3a2a22', { rz: -.7, flat: 1 }); F.bx(-.16, 3.52, 5.1, .05, .54, .03, '#3a2a22', { rz: .6, flat: 1 }); F.sp(0, 3.53, 5.15, .07, .07, .05, GOLD, { seg: 8 });
    F.bx(0, 2.75, .75, 2.6, 3, .5, L1, { m: PLANK }); F.steps(0, 2.8, 3, 3, '#e6edf4', .25, .36); entrance(F, 0, 3.02, .75, 'workshop', { leaf: GN, wall: FR, carpet: 0, post: 0, gap: 1.25, sign: 0 });
    for (const e of [-1, 1]) { F.win(e * 2.25, 2.68, 1.55, 1.15, 1.25, { sh: null, fr: FR, fl: ['#fff', '#e0384a'] }); F.bx(e * 2.25, 2.86, 2.86, 1.6, .14, .4, '#fbfdff'); for (let i = 0; i < 3; i++) F.sp(e * 2.25 - .35 + i * .35, 2.8, 1.72 + (i % 2) * .08, .12, .16, .06, ['#c0303f', '#e8a63a', '#2f7f86'][i], { seg: 7 }); } const R = F.turn(Math.PI / 2), L = F.turn(-Math.PI / 2); for (const S of [R, L]) for (const q of [-1.2, 1.2]) S.win(q, 3.36, 1.55, .95, 1.2, { fr: FR });
    // chimney, a wheel with teeth on the wall, firewood under its own small roof, a sledge
    F.bx(2, -1.2, 4.6, 1, 3.3, 1, '#8d8a83', { m: STONE }); F.bx(2, -1.2, 7.9, 1.2, .2, 1.2, '#fbfdff'); { const c = F.at(2, -1.2); chimneys.push([c[0], F.y0 + 8.3, c[1]]); }
    F.bx(4.2, -.4, 0, .14, 1.7, 2.6, L2, { m: PLANK }); for (const b of [-1.6, .8]) F.bx(4.9, b, 0, .14, 1.6, .14, L2, { flat: 1 }); F.bx(4.5, -.4, 1.62, 1.5, .1, 3, '#fbfdff'); for (let i = 0; i < 15; i++) F.cy(4.56, -1.35 + (i % 5) * .46, .2 + Math.floor(i / 5) * .36 - .3, .19, .19, .6, 8, i % 2 ? '#b98455' : '#a8743f', { rz: Math.PI / 2 });
    F.bx(-3.6, 3.1, .32, .6, .1, 1.7, '#c0303f', { ry: .4, flat: 1 }); for (const e of [-.22, .22]) F.bx(-3.6 + e, 3.1, .06, .06, .08, 1.9, '#5a3d2e', { ry: .4, flat: 1 }); F.keep(-3.6, 3.1, 1.2); F.gl(-2.3, 3.2, 2, '#ffb45e', 5); F.gl(2.3, 3.2, 2, '#ffb45e', 5); F.gl(0, 3.8, 5.2, '#ffe0a8', 4);
  }
  return { entrance, bakery, works, circus, workshop };
}
