// Ink: how a line is drawn, how a drawing becomes a short text that can travel through the sheet, and how it draws itself again.
import { calm } from './core.js';
export const INKS = ['#1d1a26', '#fdf8ec', '#c9213b', '#e8622a', '#f2b52e', '#2e8b5c', '#157a7a', '#2b5fc4', '#6b3fb0', '#d4508f', '#7a4a2a', '#8c8f98', '#ff7ab8', '#58e0d0'];
export const PAPERS = { white: ['White', '#fffdf6'], squared: ['Squared', '#fffdf6'], lined: ['Lined', '#fffaf0'], dots: ['Dots', '#fbf7ee'], black: ['Blackboard', '#17332b'], night: ['Night', '#12101f'] };
export const dark = p => p === 'black' || p === 'night';
let chalk = null; const chalky = c => { if (!chalk) { chalk = document.createElement('canvas'); chalk.width = chalk.height = 64; } const x = chalk.getContext('2d'); x.clearRect(0, 0, 64, 64); x.fillStyle = c; for (let i = 0; i < 2600; i++) { x.globalAlpha = .35 + (i * 37 % 60) / 100; x.fillRect((i * 97.3) % 64, (i * 61.7) % 64, 1.3, 1.3); } return x.createPattern(chalk, 'repeat'); };

/* one thing on the paper; upto: how many points (for the replay) */
export function drawItem(x, s, upto = Infinity) {
  if (s.t === 'img') { if (s.im?.complete && s.im.naturalWidth) x.drawImage(s.im, s.x, s.y, s.w, s.h); return; }
  if (s.t === 'txt') { x.fillStyle = s.c; x.font = `${s.w}px "GFS Didot",Georgia,serif`; x.textBaseline = 'top'; s.s.split('\n').forEach((l, i) => x.fillText(l, s.x, s.y + i * s.w * 1.2)); return; }
  const P = s.p, n = Math.min(P.length / 3, upto); if (n < 1) return; x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = s.t === 'chalk' ? chalky(s.c) : s.c;
  const path = () => { x.beginPath(); x.moveTo(P[0], P[1]); if (n === 1) x.lineTo(P[0] + .01, P[1]); for (let i = 1; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 - 3], d = P[i * 3 - 2]; x.quadraticCurveTo(c, d, (a + c) / 2, (b + d) / 2); } if (n > 1) x.lineTo(P[n * 3 - 3], P[n * 3 - 2]); };
  if (s.t === 'mark') { x.globalAlpha = .34; x.lineCap = 'butt'; x.lineWidth = s.w * 3.4; path(); x.stroke(); }
  else if (s.t === 'neon') { x.globalCompositeOperation = 'lighter'; x.shadowColor = s.c; for (const [w, a, b] of [[2.6, .18, 18], [1.25, .6, 9], [.5, 1, 0]]) { x.lineWidth = s.w * w; x.globalAlpha = a; x.shadowBlur = b * x.getTransform().a; if (!b) x.strokeStyle = '#fff'; path(); x.stroke(); } }
  else if (s.t === 'chalk') { x.lineWidth = s.w * 1.5; path(); x.stroke(); }
  else { // ink: the width follows the pressure and the speed
    let px = P[0], py = P[1], mx = px, my = py; if (n === 1) { x.beginPath(); x.arc(px, py, s.w * P[2] * .55, 0, 7); x.fill(); }
    for (let i = 1; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 1], q = (P[i * 3 + 2] + P[i * 3 - 1]) / 2, nx = (px + a) / 2, ny = (py + b) / 2; x.lineWidth = Math.max(.4, s.w * q); x.beginPath(); x.moveTo(mx, my); x.quadraticCurveTo(px, py, nx, ny); if (i === n - 1) x.lineTo(a, b); x.stroke(); mx = nx; my = ny; px = a; py = b; }
  } x.restore();
}
export function drawPaper(x, kind, l, t, w, h, k) { // only the part that is seen
  x.fillStyle = PAPERS[kind]?.[1] || '#fffdf6'; x.fillRect(l, t, w, h); const g = 40; if (g * k < 7) return; x.lineWidth = 1 / k; x.strokeStyle = x.fillStyle = kind === 'squared' ? '#2b5fc42e' : kind === 'lined' ? '#2b5fc43a' : kind === 'black' ? '#ffffff10' : '#1d1a2638';
  const a = Math.floor(l / g) * g, b = Math.floor(t / g) * g; x.beginPath(); if (kind === 'dots') { for (let i = a; i < l + w; i += g) for (let j = b; j < t + h; j += g) x.fillRect(i - 1.2, j - 1.2, 2.4, 2.4); return; }
  if (['squared', 'lined', 'black'].includes(kind)) { for (let j = b; j < t + h; j += g) { x.moveTo(l, j); x.lineTo(l + w, j); } if (kind !== 'lined') for (let i = a; i < l + w; i += g) { x.moveTo(i, t); x.lineTo(i, t + h); } x.stroke(); }
}
export function bounds(L) { let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const s of L) { if (s.p) { const m = s.w * 1.6; for (let i = 0; i < s.p.length; i += 3) { l = Math.min(l, s.p[i] - m); r = Math.max(r, s.p[i] + m); t = Math.min(t, s.p[i + 1] - m); b = Math.max(b, s.p[i + 1] + m); } } else { const w = s.t === 'img' ? s.w : Math.max(...s.s.split('\n').map(q => q.length)) * s.w * .52, h = s.t === 'img' ? s.h : s.s.split('\n').length * s.w * 1.2; l = Math.min(l, s.x); t = Math.min(t, s.y); r = Math.max(r, s.x + w); b = Math.max(b, s.y + h); } } return l > r ? { l: 0, t: 0, w: 400, h: 300 } : { l, t, w: r - l, h: b - t }; }
export function picture(L, paper, size = 1600, pad = 40) { const b = bounds(L), w = b.w + pad * 2, h = b.h + pad * 2, k = Math.min(3, size / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.scale(k, k); x.translate(pad - b.l, pad - b.t); drawPaper(x, paper, b.l - pad, b.t - pad, w, h, k); L.forEach(s => drawItem(x, s)); return c; }

/* fewer points, same line */
export function thin(p, e) { const n = p.length / 3; if (n < 3) return p; const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]]; while (st.length) { const [a, b] = st.pop(), ax = p[a * 3], ay = p[a * 3 + 1], dx = p[b * 3] - ax, dy = p[b * 3 + 1] - ay, L = Math.hypot(dx, dy); let m = 0, at = 0; for (let i = a + 1; i < b; i++) { const d = L ? Math.abs((p[i * 3] - ax) * dy - (p[i * 3 + 1] - ay) * dx) / L : Math.hypot(p[i * 3] - ax, p[i * 3 + 1] - ay); if (d > m) { m = d; at = i; } } if (m > e) { keep[at] = 1; st.push([a, at], [at, b]); } } const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); return o; }

/* a drawing as a line of plain letters. Every step is one letter, so 2,000 letters carry about 900 points. */
const A = 35, B = 92, one = v => String.fromCharCode(A + v), KIND = ['ink', 'mark', 'neon', 'chalk'], PK = Object.keys(PAPERS), G = 400;
const near = c => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = f(c); let b = 0, d = 1e9; INKS.forEach((k, i) => { const q = f(k), e = q.reduce((s, v, j) => s + (v - a[j]) ** 2, 0); if (e < d) { d = e; b = i; } }); return b; };
export function pack(items, paper, max) {
  const L = items.filter(s => s.p), b = bounds(L); if (!L.length) return ''; const k = G / Math.max(b.w, b.h); const X = v => Math.max(0, Math.min(G, Math.round(v)));
  for (let e = 1; e < 40; e *= 1.35) {
    let o = '✎1' + one(PK.indexOf(paper)) + one(Math.min(91, Math.round(b.w * k / G * 90))) + one(Math.min(91, Math.round(b.h * k / G * 90)));
    for (const s of L) { const p = thin(s.p, e / k); let x = X((p[0] - b.l) * k), y = X((p[1] - b.t) * k); o += ' ' + one(Math.max(0, KIND.indexOf(s.t))) + one(near(s.c)) + one(Math.max(1, Math.min(91, Math.round(s.w * k * 2)))) + one(Math.floor(x / B)) + one(x % B) + one(Math.floor(y / B)) + one(y % B); for (let i = 3; i < p.length; i += 3) { const nx = X((p[i] - b.l) * k), ny = X((p[i + 1] - b.t) * k), n = Math.max(1, Math.ceil(Math.max(Math.abs(nx - x), Math.abs(ny - y)) / 45)); for (let q = 1; q <= n; q++) { const tx = Math.round(x + (nx - x) / (n - q + 1)), ty = Math.round(y + (ny - y) / (n - q + 1)); o += one(tx - x + 45) + one(ty - y + 45); x = tx; y = ty; } } }
    if (o.length <= max) return o;
  } return '';
}
export const isInk = t => /^✎1/.test(String(t || ''));
export function unpack(t) {
  const v = c => c.charCodeAt(0) - A, [h, ...S] = String(t).split(' '); const paper = PK[v(h[2])] || 'white', w = v(h[3]) / 90 * G, hh = v(h[4]) / 90 * G, items = [];
  for (const q of S) { if (q.length < 7) continue; let x = v(q[3]) * B + v(q[4]), y = v(q[5]) * B + v(q[6]); const p = [x, y, .8]; for (let i = 7; i + 1 < q.length; i += 2) { x += v(q[i]) - 45; y += v(q[i + 1]) - 45; p.push(x, y, 0); } const n = p.length / 3; for (let i = 1; i < n; i++) { const d = Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2]); p[i * 3 + 2] = Math.max(.45, Math.min(1.15, 1.15 - d / 70)) * (i > n - 3 ? .7 : 1); } items.push({ t: KIND[v(q[0])] || 'ink', c: INKS[v(q[1])] || INKS[0], w: v(q[2]) / 2, p }); }
  return { paper, w, h: hh, items };
}
/* the drawing draws itself on a canvas; returns a stop function */
export function perform(c, D, { ms = 5200, end, pad = 26, fit = true } = {}) {
  const b = bounds(D.items), dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth || 600; if (fit) c.style.aspectRatio = `${Math.round(b.w + pad * 2)}/${Math.round(b.h + pad * 2)}`; const H = c.clientHeight || W * .7; c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'), k = Math.min(W / (b.w + pad * 2), H / (b.h + pad * 2)), all = D.items.reduce((s, i) => s + (i.p ? i.p.length / 3 : 12), 0), t0 = performance.now(); let stop = false;
  const base = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.scale(dpr * k, dpr * k); x.translate((W / k - b.w) / 2 - b.l, (H / k - b.h) / 2 - b.t); }; const lay = document.createElement('canvas'); lay.width = c.width; lay.height = c.height; const y = lay.getContext('2d'); let done = 0;
  base(); y.setTransform(x.getTransform()); drawPaper(y, D.paper, b.l - W / k, b.t - H / k, W / k * 3, H / k * 3, k);
  const g = now => { const total = calm ? all : Math.min(all, all * (now - t0) / ms); let left = total; for (let i = 0; i < done; i++) left -= D.items[i].p ? D.items[i].p.length / 3 : 12; while (done < D.items.length) { const s = D.items[done], m = s.p ? s.p.length / 3 : 12; if (left < m) break; left -= m; drawItem(y, s); done++; } if (stop || !c.isConnected) return; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(lay, 0, 0); base(); if (done < D.items.length) { if (D.items[done].p) drawItem(x, D.items[done], Math.max(1, left | 0)); requestAnimationFrame(g); } else end && end(); };
  requestAnimationFrame(g); return () => { stop = true; };
}
/* a small pad for the owner: one finger, one pen */
export function pad(c, { paper = 'white', color = INKS[2], width = 5, onChange = () => {} } = {}) {
  const S = { items: [], paper, color, width, tool: 'ink' }, dpr = Math.min(2, devicePixelRatio || 1); let cur = null, lt = 0; const x = c.getContext('2d');
  const draw = () => { const W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } x.setTransform(dpr, 0, 0, dpr, 0, 0); drawPaper(x, S.paper, 0, 0, W, H, 1); S.items.forEach(s => drawItem(x, s)); if (cur) drawItem(x, cur); };
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; c.style.touchAction = 'none';
  c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch { /* test pointer */ } lt = e.timeStamp; cur = { t: S.tool, c: S.color, w: S.width, p: [...at(e), .8] }; draw(); }; c.onpointermove = e => { if (!cur) return; const [a, b] = at(e), n = cur.p.length, d = Math.hypot(a - cur.p[n - 3], b - cur.p[n - 2]); if (d < 1.5) return; const v = d / Math.max(4, e.timeStamp - lt); lt = e.timeStamp; cur.p.push(a, b, cur.p[n - 1] * .7 + Math.max(.45, 1.2 - v * .35) * .3); draw(); };
  c.onpointerup = c.onpointercancel = () => { if (!cur) return; S.items.push(cur); cur = null; draw(); onChange(); }; S.draw = draw; S.undo = () => { S.items.pop(); draw(); onChange(); }; S.clear = () => { S.items = []; draw(); onChange(); }; setTimeout(draw, 30); return S;
}
