// Two photo rooms: the years in order, and one picture made of all the others.
import { $, $$, el, esc, store, calm, today, dayNo, DATA, img, photos, photoSrc, toast, phone } from './core.js';
import { room, app, lightbox } from './kit.js';
import { tiles, stone, idOf, SIZE } from './tiles.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const good = d => /^\d{4}-\d\d-\d\d$/.test(d || '');

room('years', 'gardens', 'The Long Story', 'Your photos in order, from the first to today', b => {
  let L = DATA.photos.filter(p => good(p.date)), demo = false; const rest = DATA.photos.length - L.length;
  if (!L.length && DATA.preview) { demo = true; L = DATA.photos.map((p, i) => ({ ...p, date: `${2023 + (i >> 2) % 4}-${String(1 + i * 5 % 12).padStart(2, '0')}-${String(1 + i * 7 % 27).padStart(2, '0')}` })); }
  if (!L.length) { b.innerHTML = '<p class="big">The story has no dates yet.</p><p class="lead" style="margin-top:12px">Photos taken with a phone often have the day in their name. They come here by themselves.</p>'; return; }
  L.sort((a, z) => a.date.localeCompare(z.date)); const by = new Map(); for (const p of L) { const k = p.date.slice(0, 7); if (!by.has(k)) by.set(k, []); by.get(k).push(p); } const K = [...by.keys()];
  const same = L.filter(p => p.date.slice(5) === today().slice(5) && p.date < today()), name = k => `${MONTHS[k.slice(5) - 1]} ${k.slice(0, 4)}`;
  b.innerHTML = `${demo ? '<p class="note">Example days, only to show the room. The real days come from your photos.</p>' : ''}<div class="scrub"><output>${name(K.at(-1))}</output><input type="range" min="0" max="${K.length - 1}" value="${K.length - 1}" aria-label="Month"></div>
    ${same.length ? `<h3>This day, before</h3><div class="yr" data-same></div>` : ''}<div data-all></div>${rest && !demo ? `<p class="note" style="margin-top:20px">${rest} more photos wait without a day.</p>` : ''}`;
  const box = $('[data-all]', b), seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); const p = e.target.photo; e.target.prepend(img(p)); }), { root: b, rootMargin: '300px' });
  const pic = (p, list) => { const n = el(`<button type="button" class="yp" aria-label="${esc(p.caption || p.date)}"><span>${+p.date.slice(8)} ${MONTHS[p.date.slice(5, 7) - 1].slice(0, 3)}${p.caption ? `, ${esc(p.caption)}` : ''}</span></button>`); n.photo = p; n.onclick = () => lightbox(p, list); seen.observe(n); return n; };
  if (same.length) same.forEach(p => $('[data-same]', b).append(pic(p, same)));
  let year = ''; for (const k of [...K].reverse()) {
    if (k.slice(0, 4) !== year) { year = k.slice(0, 4); box.append(el(`<h2 class="yh">${year}</h2>`)); }
    const M = by.get(k), s = el(`<section data-k="${k}"><h3>${MONTHS[k.slice(5) - 1]}</h3><div class="yr"></div></section>`), g = $('.yr', s); M.slice(0, 12).forEach(p => g.append(pic(p, M)));
    if (M.length > 12) { const m = el(`<button class="btn g" type="button">All ${M.length} from this month</button>`); m.onclick = () => { m.remove(); M.slice(12).forEach(p => g.append(pic(p, M))); }; s.append(m); } box.append(s);
  }
  const R = $('.scrub input', b), O = $('.scrub output', b); let own = 0;
  R.oninput = () => { own = performance.now(); O.textContent = name(K[R.value]); const s = $(`[data-k="${K[R.value]}"]`, b); b.scrollTop += s.getBoundingClientRect().top - b.getBoundingClientRect().top - 76; };
  b.onscroll = () => { if (performance.now() - own < 250) return; const y = b.getBoundingClientRect().top + 90, s = $$('[data-k]', b).findLast(x => x.getBoundingClientRect().top <= y) || $('[data-k]', b); R.value = K.indexOf(s.dataset.k); O.textContent = name(s.dataset.k); };
  return () => { seen.disconnect(); b.onscroll = null; };
}, { w: 920, h: 760, find: 'timeline years dates memories history', when: () => DATA.photos.length > 0 });

/* ---------- one picture from all the others ---------- */
room('mosaic', 'gardens', 'The Big Picture', 'One photo of you two, made of all the others', b => {
  const us = photos('us').length ? photos('us') : DATA.photos; let k = store.get('mosk', dayNo()) % us.length, gone = false, cells = [], cols = 0, z = 1, x = 0, y = 0, run = 0;
  b.innerHTML = `<p class="lead">Come close: every small square is one of your photos. Tap one to open it.</p><div class="mos" tabindex="0" role="img" aria-label="One big photo made of many small ones"><canvas></canvas><p role="status"></p></div><div class="row" style="margin-top:12px;justify-content:center"><button class="btn g" type="button" data-z="-1" aria-label="Further away">−</button><button class="btn g" type="button" data-z="1" aria-label="Closer">+</button><button class="btn" type="button" data-n>Another photo</button><button class="btn g" type="button" data-save>Save the picture</button></div><p class="note" data-c style="margin-top:12px;text-align:center"></p>`;
  const box = $('.mos', b), C = $('canvas', b), say = t => { const s = $('.mos p', b); s.textContent = t; s.hidden = !t; }, load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const place = () => { const r = box.getBoundingClientRect(), lim = (v, w, W) => W * z <= w ? (w - W * z) / 2 : Math.min(0, Math.max(w - W * z, v)); x = lim(x, r.width, C.offsetWidth); y = lim(y, r.height, C.offsetHeight); C.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
  const zoom = (f, cx, cy) => { const r = box.getBoundingClientRect(); cx = cx ?? r.width / 2; cy = cy ?? r.height / 2; const q = Math.min(14, Math.max(1, z * f)); x = cx - (cx - x) * q / z; y = cy - (cy - y) * q / z; z = q; place(); };
  /* nine colours describe a square; the photo with the nearest nine is chosen */
  const nine = (g, sx, sy, s) => { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const n = (sy + j) * s + (sx + i); o.push(g[n * 4], g[n * 4 + 1], g[n * 4 + 2]); } return o; };
  async function make() {
    const me = ++run; say('Collecting the small photos…'); z = 1; x = y = 0; const need = DATA.photos.filter(p => !tiles().has(idOf(p))).slice(0, 48); let done = 0;
    const work = async () => { while (need.length && me === run && !gone) { const p = need.shift(); try { stone(p, await load(await photoSrc(p))); } catch { /* the next one */ } say(`Collecting the small photos… ${++done}`); } }; await Promise.all([work(), work(), work(), work()]); if (me !== run || gone) return;
    say('Placing them…'); let I; try { I = await load(await photoSrc(us[k])); } catch { return say('This photo did not arrive. Try another one.'); }
    const here = new Set(DATA.photos.map(idOf)), S = (await Promise.all([...tiles()].filter(([id]) => here.has(id)).map(async ([id, d]) => { try { return { id, i: await load(d) }; } catch { return null; } }))).filter(Boolean); if (me !== run || gone) return; if (!S.length) return say('There are no photos yet.');
    const t = document.createElement('canvas'); t.width = t.height = 3; const q = t.getContext('2d', { willReadFrequently: true }), V = []; // each photo also counts in two closer cuts and as in a mirror
    S.forEach(s => { for (const [cx, cy, w] of S.length > 250 ? [[0, 0, 1]] : [[0, 0, 1], [.1, .05, .6], [.32, .3, .6]]) for (const m of [0, 1]) { q.save(); if (m) { q.translate(3, 0); q.scale(-1, 1); } q.drawImage(s.i, cx * SIZE, cy * SIZE, w * SIZE, w * SIZE, 0, 0, 3, 3); q.restore(); V.push({ s, cx, cy, w, m, v: nine(q.getImageData(0, 0, 3, 3).data, 0, 0, 3), n: 0 }); } });
    const asp = Math.min(1.5, Math.max(.67, I.naturalWidth / I.naturalHeight)); cols = Math.round(46 * Math.sqrt(asp)); const rows = Math.round(cols / asp), W = cols * SIZE, H = rows * SIZE; C.width = W; C.height = H;
    const small = document.createElement('canvas'); small.width = cols * 3; small.height = rows * 3; const sg = small.getContext('2d', { willReadFrequently: true }), sc = Math.max(cols * 3 / I.naturalWidth, rows * 3 / I.naturalHeight); sg.drawImage(I, (cols * 3 - I.naturalWidth * sc) / 2, (rows * 3 - I.naturalHeight * sc) / 2, I.naturalWidth * sc, I.naturalHeight * sc);
    const D = sg.getImageData(0, 0, cols * 3, rows * 3).data, g = C.getContext('2d'); cells = []; const r0 = box.clientWidth, r1 = box.clientHeight, f = Math.min(r0 / W, r1 / H); C.style.width = W * f + 'px'; C.style.height = H * f + 'px'; place();
    const order = Array.from({ length: cols * rows }, (_, i) => i).sort((a, c) => ((a * 7919) % 104729) - ((c * 7919) % 104729)), step = calm ? order.length : Math.ceil(order.length / 70); let at = 0;
    await new Promise(end => { const go = () => { if (me !== run || gone) return end(); for (let c = 0; c < step && at < order.length; c++, at++) {
      const n = order[at], cx = n % cols, cy = n / cols | 0, v = nine(D, cx * 3, cy * 3, cols * 3), nb = [n - 1, n + 1, n - cols, n + cols, n - cols - 1, n - cols + 1, n + cols - 1, n + cols + 1].map(q => cells[q]?.id); let best = V[0], bd = 1e12;
      for (const w of V) { let d = 0; for (let i = 0; i < 27; i++) { const e = w.v[i] - v[i]; d += e * e; } d += w.n * 900 + (nb.includes(w.s.id) ? 30000 : 0); if (d < bd) { bd = d; best = w; } }
      best.n++; cells[n] = best.s; const X = cx * SIZE, Y = cy * SIZE; g.save(); g.translate(X + (best.m ? SIZE : 0), Y); if (best.m) g.scale(-1, 1); g.drawImage(best.s.i, best.cx * SIZE, best.cy * SIZE, best.w * SIZE, best.w * SIZE, 0, 0, SIZE, SIZE); g.restore();
      g.globalAlpha = .56; g.imageSmoothingEnabled = true; g.drawImage(small, cx * 3, cy * 3, 3, 3, X, Y, SIZE, SIZE); g.globalAlpha = 1; }
      if (at < order.length) requestAnimationFrame(go); else end(); }; go(); });
    if (me !== run || gone) return; say(''); $('[data-c]', b).textContent = `${cells.length} squares from ${S.length} photos. ${S.length < 150 ? 'Every photo you look at makes the picture richer.' : ''}`; C.dataset.ready = 1;
  }
  const P = new Map(); let moved = 0, pin = 0; box.oncontextmenu = e => e.preventDefault();
  box.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); moved = P.size > 1 ? 99 : 0; pin = 0; box.setPointerCapture(e.pointerId); };
  box.onpointermove = e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (P.size === 1) { x += dx; y += dy; place(); } else { const [a, c] = [...P.values()], d = Math.hypot(a[0] - c[0], a[1] - c[1]), r = box.getBoundingClientRect(); if (pin) zoom(d / pin, (a[0] + c[0]) / 2 - r.left, (a[1] + c[1]) / 2 - r.top); pin = d; } };
  box.onpointercancel = e => { P.delete(e.pointerId); pin = 0; };
  box.onpointerup = e => { const had = P.delete(e.pointerId); pin = 0; if (!had || moved > 8 || !cells.length) return; const r = C.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * cols), j = Math.floor((e.clientY - r.top) / r.height * (C.height / SIZE)), s = i >= 0 && i < cols && j >= 0 && cells[j * cols + i]; if (z < 2.5) { const q = box.getBoundingClientRect(); return zoom(3.2, e.clientX - q.left, e.clientY - q.top); } const p = s && DATA.photos.find(p => idOf(p) === s.id); if (p) lightbox(p, [p]); };
  box.addEventListener('wheel', e => { e.preventDefault(); const r = box.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  box.onkeydown = e => { if (e.key === '+' || e.key === '=') zoom(1.4); if (e.key === '-') zoom(.7); const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (m) { e.preventDefault(); x += m[0]; y += m[1]; place(); } };
  b.onclick = e => { const q = e.target.closest('[data-z]'); if (q) zoom(+q.dataset.z > 0 ? 1.7 : .58); if (e.target.closest('[data-n]')) { k = (k + 1) % us.length; store.set('mosk', k); delete C.dataset.ready; make(); } if (e.target.closest('[data-save]')) { if (!C.dataset.ready) return toast('Wait until it is finished.'); C.toBlob(o => { const a = document.createElement('a'), u = URL.createObjectURL(o); a.href = u; a.download = 'the-big-picture.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'image/jpeg', .86); } };
  make(); return () => { gone = true; };
}, { w: 860, h: 860, find: 'mosaic zoom giant photo', when: () => DATA.photos.length > 3 });
