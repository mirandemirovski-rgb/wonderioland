// Small plays in the land. A place with room is looked for, everybody walks to their mark, the camera goes from one to the next, and he reads at his own speed.
import * as T from 'three';
import { $, el, esc, calm, store, buzz, chime } from './core.js';
import { TAU, clamp, height } from './land.js';
import { VISIT } from './figures-visit.js';
import { FIGURES } from './figures.js';
import { tune } from './enter.js';
import { air } from './fx.js';
import { fill, nameFor, trying } from './guests.js';
import { nameOf, FOLK } from './folk.js';
import { take } from './postcard.js';

const BEAR = { point: 'wave', shrug: 'open', laugh: 'open', rest: 'stand' }, PETS = ['bubu', 'dudu', 'rio', 'paris'], TINT = { nanny: '#c4122e', mother: '#b01a70', grandma: '#1f7f86', bubu: '#8a6a3a', dudu: '#95552a', rio: '#c2571b', mouse: '#8a5a2a', witch: '#5a2a8a', dancer: '#a01f6e', sea: '#6a3f96', singer: '#b01a30' };
/* how each one sounds: a few notes, no words */
const VOICE = { nanny: [[523, 659, 494, 587, 440], .075, 'sawtooth', .032], mother: [[294, 330, 262, 294], .1, 'sawtooth', .034], grandma: [[587, 523, 622, 554], .12, 'triangle', .07], bubu: [[392, 440], .11, 'sine', .11], dudu: [[262, 220], .13, 'sine', .13], mouse: [[880, 988, 784], .08, 'triangle', .07], rio: [[740, 988, 660], .14, 'sine', .08], witch: [[659, 622, 587, 311], .1, 'sawtooth', .03], dancer: [[440, 440, 659], .1, 'square', .025], sea: [[220, 262, 208], .15, 'sawtooth', .035], singer: [[784, 988, 1175, 1568], .13, 'sine', .09] };

/* a flat, free place near a point, and the side from which one sees it best */
const found = new Map();
function place(ctx, near) {
  const key = String(near); if (found.has(key)) return found.get(key); let x, z; if (Array.isArray(near)) [x, z] = near; else { const d = ctx.doors.find(o => o.id === near) || ctx.doors[0]; x = d.x + Math.sin(d.ry) * 7; z = d.z + Math.cos(d.ry) * 7; }
  let best = null, bs = -1e9; for (let i = 0; i < 170; i++) { const r = 1.15 * Math.sqrt(i), a = i * 2.39996, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y0 = ctx.deck(X, Z);
    for (let j = 0; j < 12; j++) { const az = j / 12 * TAU, c = Math.cos(az), s = Math.sin(az); let ok = 0, flat = 0; for (const u of [-4.4, -3.2, -2, -.8, .4, 1.6, 2.8, 4]) for (const v of [-.3, 1.2]) { const px = X + c * u + s * v, pz = Z - s * u + c * v; if (ctx.clear(px, pz, .4)) ok++; flat = Math.max(flat, Math.abs(ctx.deck(px, pz) - y0)); } if (ok < 14) continue;
      let see = 0; for (const u of [-3, 0, 3]) see += ctx.free(X + c * u, y0 + 1, Z - s * u, az, 1.36, 15); const v = ok * 2 + see * 9 - flat * 7 - r * .35 + Math.cos(az) * 1.2; if (v > bs) { bs = v; best = { x: X, z: Z, y: y0, az }; } } }
  best ||= { x, z, y: ctx.deck(x, z), az: 0 }; found.set(key, best); return best;
}
export const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>';
/* suitcases, a plate, a trail of crumbs */
function things(ctx, P, part) {
  const m = ctx.mk(b => { const at = (u, v) => [P.x + Math.cos(P.az) * u + Math.sin(P.az) * v, P.z - Math.sin(P.az) * u + Math.cos(P.az) * v], bag = (u, v, y, w, h, d, c, c2, spots) => { const [x, z] = at(u, v), Y = ctx.deck(x, z) + y, ry = P.az; b.box(x, Y, z, w, h, d, c, { ry }); for (const e of [-.3, .3]) { const [px, pz] = at(u + w * e, v); b.box(px, Y - .005, pz, .07, h + .02, d + .03, c2, { ry, flat: 1 }); } const [hx, hz] = at(u, v); b.box(hx, Y + h, hz, w * .3, .06, .08, c2, { ry, flat: 1 }); if (spots) for (let i = 0; i < 16; i++) { const [sx, sz] = at(u + ((i * .57) % 1 - .5) * w * .88, v + d / 2 + .004); b.sph(sx, Y + h * (.12 + (i * .755 % 1) * .76), sz, .055, .045, .012, '#3a2010', { seg: 7, ry }); } };
    if (part.bags) { bag(-4.7, -.5, 0, 1.2, .75, .5, '#d9a24a', '#5a3318', 1); bag(-4.65, -.5, .77, 1, .6, .45, '#d8203a', '#7a1020'); bag(-4.75, -.5, 1.39, .8, .45, .4, '#ff8fc0', '#b03a78'); bag(-5.9, -.7, 0, .9, 1.0, .5, '#2f8f96', '#174a50'); bag(-5.95, -.7, 1.02, .75, .5, .42, '#e9c23f', '#8a6a14'); bag(4.6, -.6, 0, 1.0, .7, .5, '#7a3fb0', '#3f1d63'); bag(4.65, -.6, .72, .8, .5, .42, '#f2efe6', '#8a7a5a'); bag(-.9, 1.1, 0, .95, .5, .5, '#d9a24a', '#5a3318', 1); }
    if (part.id === 'crime') { const [x, z] = at(-1.1, 1.75), y = ctx.deck(x, z); b.cyl(x, y, z, .16, .1, .42, 16, '#a8743f'); b.cyl(x, y + .42, z, .42, .46, .05, 26, '#fffaf0', { glow: .15 }); for (let i = 0; i < 9; i++) b.sph(x + Math.cos(i * 2.4) * .06 * i ** .8, y + .485, z + Math.sin(i * 2.4) * .06 * i ** .8, .026, .02, .026, '#5a2f1c', { seg: 6 }); }
    if (part.crumbs) for (let i = 0; i < 46; i++) { const u = -5 + i * .155, v = 1.0 + Math.sin(i * .5) * .35, [x, z] = at(u, v); b.sph(x + Math.sin(i * 7) * .08, ctx.deck(x, z) + .05, z + Math.cos(i * 5) * .08, .06, .045, .055, i % 3 ? '#8a5128' : '#fff1df', { seg: 7, glow: .1 }); } });
  ctx.scene.add(m); return m;
}

/* plays one part. resolves true when it was seen to the end */
export function perform(part, { city, walkers, hide }) {
  return new Promise(done => {
    const ctx = city.ctx, P = part.spot ? { x: part.spot[0], z: part.spot[1], az: part.spot[2], y: ctx.deck(part.spot[0], part.spot[1]) } : place(ctx, part.near), pets = ctx.pets, marks = {}, cast = {}, c = Math.cos(P.az), s = Math.sin(P.az), world = (u, v) => [P.x + c * u + s * v, P.z - s * u + c * v]; let over = false, party = false, hold = !!part.night, snap = null, props = null, sky = null, t0 = performance.now(), hug = false;
    const set = (id, [u, v, turn = 0, pose, up = 0], from) => { const [x, z] = world(u, v), m = marks[id] ||= { k: 1 }; Object.assign(m, { tx: x, tz: z, try: P.az + turn, base: pose, up }); if (from != null) { const [a, b] = world(from, v - .2); m.x = a; m.z = b; m.ry = m.try; } };
    hide(true); walkers.quiet(true); city.haze(.42); const E = Object.entries(part.cast); for (const [id, m] of E) set(id, m, m[0] + (m[0] < -.2 ? -2.6 : 2.6)); if (part.paris) { const [u, v] = part.paris; if (part.paris[3]) set('paris', part.paris, u); else { set('paris', [v, -1.7, 0, 'stand'], u); marks.paris.v = .42; } }
    // everybody moves to their mark; whoever arrives looks at the others
    const go = (id, dt) => { const m = marks[id]; if (!m) return null; const dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz), v = m.v || 2.1; if (d > .05) { const q = Math.min(1, v * dt / d); m.x += dx * q; m.z += dz * q; m.ry = Math.atan2(dx, dz); m.amp = 1; } else { m.amp = 0; m.ry = m.try; } return m; };
    const S = {}; const tick = dt => { for (const id in marks) { const m = go(id, dt); if (!PETS.includes(id)) continue; const moving = m.amp > 0, pose = moving ? 'stand' : m.pose || m.base || (id === 'rio' ? 'sit' : 'stand'); S[id] = { x: m.x, z: m.z, ry: m.ry, amp: m.amp, y: m.up || 0, k: 1, roll: 0, pose: id === 'rio' || id === 'paris' ? pose : BEAR[pose] || pose }; if (party && (id === 'bubu' || id === 'dudu')) S[id].pose = 'dance'; if (hug && (id === 'bubu' || id === 'dudu')) { const e = id === 'bubu' ? 1 : -1; S[id].pose = 'hug'; S[id].ry = P.az + e * .36; S[id].roll = -e * .2; } } };
    let lt = performance.now(); const plan = id => () => { const m = marks[id]; return { x: m.x, z: m.z, y: 0, ry: m.ry, amp: m.amp, pose: m.amp ? 'rest' : party ? ['up', 'side', 'laugh', 'spin'][(Math.floor((performance.now() - t0) / 1100) + id.length) % 4] : m.pose || m.base || 'rest', k: 1 }; };
    for (const [id] of E) if (!PETS.includes(id)) cast[id] = walkers.person({ id: 's-' + id, make: VISIT[id] || FIGURES[id], name: () => '', plan: a => { if (id === E.find(([q]) => !PETS.includes(q))[0]) { const n = performance.now(); tick(Math.min(.25, (n - lt) / 1000)); lt = n; } return plan(id)(); }, ...(id === 'mouse' ? { size: 1.02, lift: -.3 } : id === 'sea' ? { size: .95 } : {}) });
    tick(0); pets.stage(S); if (part.bags || part.crumbs || part.id === 'crime') { props = things(ctx, P, part); }

    /* the camera */
    const tall = id => cast[id]?.tall || (id === 'rio' || id === 'paris' ? 1 : 1.9), tight = innerWidth < innerHeight;
    const cam = (id, wide) => { const m = marks[id]; let x = P.x, z = P.z, y = P.y + 1.1, d = part.d?.[tight ? 0 : 1] || (tight ? 17 : 13); if (m && !wide) { [x, z] = [m.tx * .82 + P.x * .18, m.tz * .82 + P.z * .18]; if (id === 'paris') [x, z] = [m.x, m.z]; d = tight ? 6.2 : 8.2; y = P.y + tall(id) * .62 + (m.up || 0); } y -= d * (tight ? .075 : .055) * (part.night && (!m || wide) ? -1.1 : 1); city.shot({ x, z, y, az: P.az + (m && !wide ? clamp((m.tx - P.x) * c - (m.tz - P.z) * s, -3, 3) * (part.night && m.tz !== undefined && !PETS.includes(id) ? .2 : -.05) : 0), pol: 1.4, d }); };
    /* the words */
    const box = el(`<div class="play" role="dialog" aria-label="${esc(fill(part.title))}"><div class="bar"><span>${esc(fill(part.title))}</span><button class="ic cam" type="button" data-cam aria-label="Take a postcard">${CAM}</button><button class="ic" type="button" data-out aria-label="Leave the scene">✕</button></div><div class="say" aria-live="polite"></div></div>`), say = $('.say', box); document.body.append(box); document.body.classList.add('staged'); requestAnimationFrame(() => box.classList.add('on'));
    /* a postcard: a moment after the camera has arrived, or at the latest when he goes on */
    const shoot = () => { if (!snap) return Promise.resolve(); const s = snap; snap = null; clearTimeout(s.t); return take(city, fill(s.title), { quiet: true }); };
    const end = ok => { if (over) return; if (ok) shoot(); over = true; clearInterval(chk); removeEventListener('keydown', key, true); sky?.(); box.classList.remove('on'); document.body.classList.remove('staged'); setTimeout(() => box.remove(), 350); for (const id in cast) cast[id].gone(); pets.stage(null); if (props) { ctx.scene.remove(props); props.geometry.dispose(); } walkers.quiet(false); city.haze(1); hide(false); done(ok); };
    const place_ = id => Object.keys(FOLK).find(k => FOLK[k].id === id), who = id => place_(id) ? nameOf(place_(id)) : nameFor(id), queue = [...part.lines]; let wait = 0;
    const next = () => {
      shoot(); const l = queue.shift(); if (!l) return end(true); const [id, text, pose, o = {}] = l; wait = performance.now() + 350; const story = id === 'all'; for (const k in marks) if (k !== id) marks[k].pose = null; if (!story && marks[id]) marks[id].pose = pose;
      if (o.rio === 'bag') { const m = marks.rio, [x, z] = world(-.9, 1.1); m.tx = x; m.tz = z; m.up = .56; } if (o.rio === 'in') { set('rio', [0, 1.7, 0, 'sit']); marks.rio.v = 1.9; } $('.board', box)?.remove(); if (o.board) box.append(el(`<div class="board">${o.board.map(([n, p]) => `<div><b>${p}</b><small>${esc(n)}</small></div>`).join('')}</div>`)); if (o.hug) { hug = true; const [hu, hv] = part.night ? [0, .35] : [-1.25, .2]; set('bubu', [hu - .3, hv + .12, 0]); set('dudu', [hu + .3, hv - .1, 0]); if (part.night) set('rio', [-1.5, .8, .5, 'sit']); pets.bears.love(pets.dudu, 9); } if (o.party != null) party = o.party; if (o.card) snap = { title: o.card, t: setTimeout(shoot, calm ? 300 : 2600) };
      cam(o.near || (story ? null : id), (story && !o.near) || o.party); const V = VOICE[id]; if (V) tune(...V);
      if (o.fx === 'sparkle') { const m = marks[o.near || id]; if (m) city.sparkle(m.tx, P.y + 2, m.tz); chime(); } if (o.fx === 'love') chime(); if (o.fx === 'fireworks' && !sky) { sky = air(document.body, 'fireworks'); document.body.lastElementChild.classList.add('over'); chime(); }
      say.innerHTML = `${story ? '' : `<b style="color:${TINT[id] || '#7a3416'}">${esc(who(id))}</b>`}<p class="${story ? 'st' : ''}">${esc(fill(text))}</p><div class="row">${o.ask ? o.ask.map((a, i) => `<button class="btn" type="button" data-a="${i}">${esc(fill(a[0]))}</button>`).join('') : `<button class="btn" type="button" data-next>${queue.length ? 'Next' : 'The end'}</button>`}</div>`; say.ask = o.ask; if (!('ontouchstart' in window)) $('.btn', say)?.focus({ preventScroll: true });
    };
    box.onclick = e => { if (e.target.closest('[data-out]')) return end(false); if (e.target.closest('[data-cam]')) return void take(city, fill(part.title)); if (hold) return; const a = e.target.closest('[data-a]'); if (a) { buzz(12); queue.unshift(...say.ask[+a.dataset.a][1]); return next(); } if (!say.ask && performance.now() > wait) { buzz(6); next(); } };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); } }; addEventListener('keydown', key, true); const chk = setInterval(() => { if (!document.body.contains(box)) end(false); }, 1000);
    cam(null, true);
    if (part.night) { say.hidden = true; import('./wishes.js').then(async m => {
      const keep = f => { if (over) return f(); sky?.(); sky = f; }; await new Promise(r => setTimeout(r, calm ? 0 : 1200));
      await m.count(box, { trying: !!trying(), sky: keep, party: () => { party = true; }, pose: n => { for (const k in marks) if (k !== 'rio' && k !== 'paris') marks[k].pose = n % 2 ? 'wave' : PETS.includes(k) ? 'open' : 'up'; }, card: t => over ? null : take(city, t, { quiet: true }) });
      if (!over) await m.film(box, () => { const f = air(document.body, 'fireworks'); document.body.lastElementChild.classList.add('over'); keep(f); }); if (over) return; hold = false; say.hidden = false; next();
    }).catch(e => { console.warn(e); hold = false; say.hidden = false; if (!over) next(); }); } else setTimeout(next, calm ? 0 : 1500); say.innerHTML = `<p class="st">${esc(fill(part.what))}</p>`;
  });
}
