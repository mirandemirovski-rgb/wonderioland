// The Mega Park.
import { ACTS } from './living.js';
import { $, el, esc, store, calm, rng, shuffle, today, dayNo, copy, img, photos, photoOfDay } from './core.js';
import * as C from './content.js';
import { room, app, lightbox } from './kit.js';

const TAU = Math.PI * 2;
room('wheel', 'park', 'The Big Wheel', 'Every cabin is a photo. Turn it', b => {
  const N = 10, L = shuffle(photos('rio'), rng(today()));
  b.innerHTML = '<div class="whl" tabindex="0" aria-label="Big wheel. Drag it, or use the left and right arrows"></div><p class="lead" style="margin-top:14px">Spin it with your finger. Tap a cabin to look inside.</p>';
  const W = $('.whl', b), svg = el('<svg width="800" height="800" viewBox="-400 -400 800 800" style="margin:-400px" aria-hidden="true"></svg>');
  let R = 150, a = 0, v = .12, grab = null, last = performance.now(), moved = 0, raf;
  const cabs = Array.from({ length: N }, (_, i) => {
    const c = el(`<button type="button" class="cab" aria-label="Cabin ${i + 1}"></button>`), p = L[i % L.length];
    if (p) { c.append(img(p)); c.onclick = () => { if (moved < 8) lightbox(p, L); }; }
    return c;
  });
  W.append(svg, ...cabs);
  const paint = () => {
    R = Math.min(W.clientWidth, W.clientHeight) / 2 - 60;
    svg.innerHTML = `<path d="M-60 400L0 0L60 400" fill="none" stroke="#8a3d12" stroke-width="14"/><g><circle r="${R}" fill="none" stroke="#fff8ee" stroke-width="10"/><circle r="${R * .62}" fill="none" stroke="#d3551a" stroke-width="5"/>${cabs.map((_, i) => `<path d="M0 0L${Math.cos(i / N * TAU) * R} ${Math.sin(i / N * TAU) * R}" stroke="#fff8ee" stroke-width="5"/>`).join('')}</g><circle r="24" fill="#d3551a"/><circle r="10" fill="#fff8ee"/>`;
  };
  const frame = t => {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!grab) { a += v * dt; v += ((calm ? 0 : .12) - v) * dt * .7; }
    cabs.forEach((c, i) => { const q = a + i / N * TAU; c.style.transform = `translate(${Math.cos(q) * R}px,${Math.sin(q) * R}px)`; });
    $('g', svg)?.setAttribute('transform', `rotate(${a * 360 / TAU})`);
  };
  const ro = new ResizeObserver(paint); ro.observe(W); paint(); raf = requestAnimationFrame(frame);
  const angle = e => { const r = W.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  W.onpointerdown = e => { grab = { q: angle(e), t: performance.now() }; moved = 0; };
  W.onpointermove = e => {
    if (!grab) return;
    const q = angle(e), t = performance.now(), d = Math.atan2(Math.sin(q - grab.q), Math.cos(q - grab.q));
    a += d; moved += Math.abs(d) * 100; v = Math.max(-6, Math.min(6, d / Math.max(.008, (t - grab.t) / 1000))); grab = { q, t };
    if (moved > 8 && !W.hasPointerCapture(e.pointerId)) W.setPointerCapture(e.pointerId);
  };
  W.onpointerup = W.onpointercancel = W.onpointerleave = () => grab = null;
  W.onkeydown = e => { if (e.key === 'ArrowRight') v = 2; if (e.key === 'ArrowLeft') v = -2; };
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}, { w: 680, h: 720, find: 'rio photos cat' });

room('hide', 'park', 'The Rio Files', 'Where he is now, and what he has been up to', (b, w) => {
  const draw = () => {
    const c = app().city, seen = store.get('rioseen', []), p = photoOfDay('rio', 5), A = c && ACTS.find(a => a[0] === c.rio().act);
    b.innerHTML = `${p ? '<div class="hero" style="min-height:240px"><p>The subject, sometimes seen with a colleague in black.</p></div>' : ''}
      ${c ? `<div class="row sp" style="margin:16px 0"><p class="big">${esc(A[1])}</p><button class="btn" type="button" data-s>Take me to him</button></div>` : '<p class="empty">This phone cannot draw the city, so Rio is only here in photos.</p>'}
      <p class="lead">${seen.length === ACTS.length ? 'The file is complete. He denies all of it.' : `${seen.length} of ${ACTS.length} adventures on file. Tap Rio in the city when he is busy with something new. It changes every minute or two.`}</p>
      <div class="g3">${ACTS.map(([id, t, x]) => seen.includes(id) ? `<div class="panel"><h4 style="font:400 22px/1.15 var(--did);margin-bottom:6px">${esc(t)}</h4><p>${esc(x)}</p>${c ? `<button class="btn g" type="button" data-again="${id}" style="margin-top:12px">Do it again</button>` : ''}</div>` : '<div class="panel" style="opacity:.7"><span class="note">No evidence yet</span></div>').join('')}</div>
      <p class="note" style="margin-top:18px">Paris also lives here. He walks alone. Sometimes he sits near Rio, by coincidence. There is no file, because he did not agree to one.</p>`;
    if (p) $('.hero', b).prepend(img(p));
  };
  draw(); w.arg = w.wake = draw;
  b.onclick = e => { if (e.target.closest('[data-s]')) app().meet('rio'); const g = e.target.closest('[data-again]'); if (g) app().again(g.dataset.again); };
}, { w: 860, h: 700, find: 'find rio cat hide seek paris' });

const PAW = '<svg viewBox="0 0 60 56" width="74" role="img" aria-label="Paw stamp" fill="#d3551a"><ellipse cx="30" cy="39" rx="15" ry="12"/><ellipse cx="10" cy="26" rx="6" ry="8"/><ellipse cx="23" cy="12" rx="6" ry="8.5"/><ellipse cx="38" cy="12" rx="6" ry="8.5"/><ellipse cx="50" cy="26" rx="6" ry="8"/></svg>';
room('hall', 'park', 'City Hall', 'Today’s law, signed with a paw', b => {
  let back = 0; const law = () => C.LAWS[(dayNo() - back) % C.LAWS.length];
  const draw = () => b.innerHTML = `<div class="decree"><p>By order of Mayor Rio, law number ${(dayNo() - back) % 997 + 1}</p><p class="big">${law()}</p>${PAW}<p style="margin-top:10px">Valid at once. Complaints are not read.</p></div><div class="row" style="justify-content:center;margin-top:18px"><button class="btn g" type="button" data-p>The law before</button>${back ? '<button class="btn g" type="button" data-n>The next law</button>' : ''}<button class="btn" type="button" data-c>Copy it for a colleague</button></div>`;
  draw();
  b.onclick = e => { if (e.target.closest('[data-p]')) { back++; draw(); } if (e.target.closest('[data-n]')) { back--; draw(); } if (e.target.closest('[data-c]')) copy(`By order of the Mayor: ${law()}`); };
}, { w: 660, h: 600, find: 'mayor law rio' });

/* ---------- the arcade: a small catch game on a canvas ---------- */
const TREAT = 0, STAR = 1, VACUUM = 2;
function drawCat(g, x, y, bite) {
  const oval = (cx, cy, rx, ry) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill(); };
  g.save(); g.translate(x, y); g.scale(1 + bite * .12, 1 - bite * .12); g.fillStyle = '#d9772f'; oval(0, 0, 64, 50);
  for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 54, -22); g.lineTo(q * 50, -80); g.lineTo(q * 14, -46); g.fill(); }
  g.fillStyle = '#fff3e4'; oval(0, 20, 36, 26); oval(0, -22, 9, 26);
  g.fillStyle = '#25130a'; oval(-26, -8, 7, 10); oval(26, -8, 7, 10); g.fillStyle = '#e88a86'; oval(0, 8, 7, 5);
  g.strokeStyle = '#25130a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 20, 12, 3 + bite * 14, 0, 0, Math.PI); g.stroke(); g.restore();
}
function drawItem(g, o) {
  g.save(); g.translate(o.x, o.y); g.rotate(o.r);
  if (o.k === TREAT) {
    g.lineCap = 'round'; g.lineWidth = 15; g.strokeStyle = '#a8562a'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#e79a63'; for (const x of [-18, -6, 6, 18]) { g.beginPath(); g.moveTo(x - 3, 5); g.lineTo(x + 3, -5); g.stroke(); }
  } else if (o.k === STAR) {
    g.fillStyle = '#ffcf4a'; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU, r = i % 2 ? 11 : 25; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.fill();
  } else {
    g.fillStyle = '#23233a'; g.fillRect(-26, -12, 52, 26); g.fillStyle = '#e23b4e'; g.fillRect(-26, -30, 22, 20);
    g.strokeStyle = '#23233a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -28); g.lineTo(18, -58); g.stroke();
  }
  g.restore();
}
room('arcade', 'park', 'Treat Arcade', 'Catch the treat sticks. Avoid the vacuum', (b, w) => {
  b.innerHTML = '<div style="position:relative;width:fit-content;margin-inline:auto"><canvas class="jig" style="background:#331a0b;touch-action:none" height="640" width="900"></canvas><div data-ov style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:12px;color:#fff3e6;padding:20px"></div></div><p class="note" style="margin-top:10px">Finger, mouse or arrow keys.</p>';
  const c = $('canvas', b), g = c.getContext('2d'), ov = $('[data-ov]', b), G = g.createLinearGradient(0, 0, 0, 640); G.addColorStop(0, '#5a2a4a'); G.addColorStop(1, '#e27a3c');
  let x = 450, to = 450, items = [], score = 0, lives = 3, run = false, raf, last = 0, time = 0, wait = 0, bite = 0;
  const say = (h, k) => { ov.hidden = false; ov.style.display = 'grid'; ov.innerHTML = `<p class="big">${h}</p><p>Best score: ${store.get('arcade', 0)}</p><div><button class="btn" type="button">${k}</button></div>`; };
  const over = () => { run = false; const best = store.get('arcade', 0); if (score > best) store.set('arcade', score); say(score > best ? `${score}. A new record!` : `${score} treats.`, 'Again'); };
  const play = dt => {
    time += dt; wait -= dt;
    if (wait <= 0) { wait = Math.max(.26, .85 - time * .011); const r = Math.random(); items.push({ x: 50 + Math.random() * 800, y: -40, v: 210 + time * 5 + Math.random() * 90, k: r < .08 ? STAR : r < .3 ? VACUUM : TREAT, r: 0, w: Math.random() * 4 - 2 }); }
    for (const o of items) {
      o.y += o.v * dt; if (o.k !== VACUUM) o.r += o.w * dt;
      if (o.y > 500 && o.y < 590 && Math.abs(o.x - x) < 72) { o.gone = true; bite = 1; if (o.k === VACUUM) { if (--lives <= 0) return over(); } else score += o.k === STAR ? 5 : 1; }
    }
    items = items.filter(o => !o.gone && o.y < 680);
  };
  const draw = () => {
    g.fillStyle = G; g.fillRect(0, 0, 900, 640); g.fillStyle = '#ffd9a0'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(30 + i * 56, 34 + Math.sin(i * .8) * 14, 6, 0, TAU); g.fill(); }
    g.fillStyle = '#4a200c'; g.fillRect(0, 602, 900, 38); items.forEach(o => drawItem(g, o)); drawCat(g, x, 556, bite);
    g.fillStyle = '#fff3e6'; g.font = '40px "GFS Didot",Georgia'; g.textAlign = 'left'; g.fillText(score, 24, 92); g.textAlign = 'right'; g.fillText('♥'.repeat(lives), 876, 92);
  };
  const frame = n => { raf = requestAnimationFrame(frame); const dt = Math.min(.04, (n - last) / 1000 || 0); last = n; bite *= .9; x += (to - x) * Math.min(1, dt * 14); if (run) play(dt); draw(); };
  const clamp = v => Math.max(50, Math.min(850, v)), kd = e => { if (run && e.key === 'ArrowLeft') to = clamp(to - 90); if (run && e.key === 'ArrowRight') to = clamp(to + 90); };
  say('Rio heard the treat sticks.', 'Play'); raf = requestAnimationFrame(frame); addEventListener('keydown', kd);
  c.onpointermove = c.onpointerdown = e => { const r = c.getBoundingClientRect(); to = clamp((e.clientX - r.left) / r.width * 900); };
  ov.onclick = e => { if (e.target.closest('button')) { ov.style.display = 'none'; score = time = 0; lives = 3; items = []; run = true; } };
  w.rest = () => { if (run) { run = false; say('Paused', 'New game'); } };
  return () => { cancelAnimationFrame(raf); removeEventListener('keydown', kd); };
}, { w: 700, h: 640, find: 'game rio' });
