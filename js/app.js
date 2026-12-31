// The shell: the city, the street signs, the windows, the search, the hour and the weather.
import { $, $$, el, esc, store, calm, phone, athens, today, dayNo, hash, DATA, loadAll, refresh, radio, stopRadio, audio, toast, call, buzz, pal, chime, season, bigDay, noise } from './core.js';
import { ROOMS } from './rooms.js';
import { DISTRICTS } from './land.js';
import { FOUND, SHELF } from './content-finds.js';
import { found as finds } from './rooms-map.js';
import { link } from './kit.js';
import { hug } from './hug.js';
import { ACTS } from './living.js';
import { SAYS } from './bears.js';
import { visitor } from './visitor.js';
import { parcel } from './surprises.js';
import { createStudy, isWork, TABS } from './study.js';
import { locked, others, doorOff } from './study-lock.js';
import { createEnter, doorIcon } from './enter.js';
import { fresh, atDoor } from './fresh.js';
import { PLACES } from './places.js';

const I = { // one-line icons
  towers: '<path d="M7 21V8l2-2V3M11 21V8L9 6M13.5 21v-9l2-2V7M17.5 21v-9l-2-2M4 21h16M9 10v7M15.5 14v4"/>', station: '<path d="M3 20v-7a9 9 0 0 1 18 0v7zM8 20v-6M12 20V4M16 20v-6M3.5 13h17"/>', university: '<path d="M3 9l9-5 9 5zM5 9v9M9.7 9v9M14.3 9v9M19 9v9M3 20h18"/>', harbour: '<path d="M12 3v18M12 7l6 6H6zM4 16c1 4 4 5 8 5s7-1 8-5M9 5h6"/>', velvet: '<path d="M4 4h16v3c-1 6-3 9-3 14M4 7c1 6 3 9 3 14M12 4v6M8 5c0 4 4 4 4 0 0 4 4 4 4 0"/>', chocolate: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 6c-1-1 1-2 0-3M12 6c-1-1 1-2 0-3M4 21h13"/>', park: '<path d="M5 20V5l4 4h6l4-4v15M9 14v.5M15 14v.5M12 16.5l-1.2 1h2.4zM5 20h14"/>', gardens: '<path d="M4 20v-7a8 8 0 0 1 16 0v7zM4 13h16M12 5v15M12 5V2.5M8 20c-1-7 0-12 4-15M16 20c1-7 0-12-4-15"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', max: '<rect x="5" y="5" width="14" height="14" rx="2"/>', min: '<path d="M6 17h12"/>', go: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>' };
export const ico = n => `<svg class="l" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const COL = { towers: '#ffa9b4', station: '#ff8469', university: '#8fd3b3', harbour: '#8fc0ff', velvet: '#ff8094', chocolate: '#e7a07e', park: '#ffa253', gardens: '#ffd79c' };
const SHORT = { towers: 'Lights', station: 'Departures', university: 'Scholar’s', harbour: 'Babel', velvet: 'Velvet', chocolate: 'Bittersweet', park: 'Estate', gardens: 'Evergreen' };
const SAY = { towers: 'Two homes, two lamps, one lake between them.', station: 'Trains to everywhere. Snow, sand and rainforest, one platform apart.', university: 'A castle for tired minds. Good books, and one question a day.', harbour: 'Three languages, one harbour, and no hurry to be understood.', velvet: 'Music, cinema, and a hotel that never asks questions.', chocolate: 'Dark chocolate, strong coffee, and a quiet table for one.', park: 'Private property. The owner is asleep and cannot be disturbed.', gardens: 'Blossom, bamboo and glass. The place where good things stay.' };

const FACE = { towers: 'love', station: 'hello', university: 'work', harbour: 'hello', velvet: 'happy', chocolate: 'eat', park: 'happy', gardens: 'love' };

let city = null; const backstage = async leave => (await import('./backstage.js')).backstage(leave);
const app = { city: null, open, close, home, visit, ico, roomFor: x => roomFor(x), study: (id, arg) => study.show(id, arg), desk3d: () => study.room(), leaveStudy: () => study.leave(), wins: new Map(), refreshDock: () => dock() };
window.metro = app;

/* ---------- the two sides: the city for the heart, the Study for work ---------- */
const DESK = '<path d="M3 13h18M5 13v7M19 13v7M8 13V9M5.5 9h5L9.5 5h-3zM14 13v-3h4v3"/>';
const touch = matchMedia('(pointer: coarse)').matches, weak = touch && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
const study = createStudy({
  weak, xmas: season() === 'christmas',
  enter: () => { $('.pop')?.remove(); $('#seek')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); if (city) city.home(); $('#street').hidden = true; city && city.shift(0); dock(); stopRadio(); },
  view: v => { if (!city) return; clearTimeout(app.rest); city.slow(true); city.active(true); if (!v || weak) app.rest = setTimeout(() => { if (study.on) city.active(false); }, 1500); }, // the city moves behind the window; on a weak phone it stands still
  leave: () => { clearTimeout(app.rest); pace(); dock(); hum(); setTimeout(hint, 1500); }, find: () => find(), hug,
});

/* ---------- the buildings he can go into ---------- */
const inside = createEnter({
  weak, xmas: season() === 'christmas', city: () => city, roomName: id => ROOMS.find(r => r.id === id)?.name || id, time: () => { if (look.hour != null) return look.hour; const a = athens(); return a.h + a.min / 60; }, grab: (e, n) => city?.grab(e, n),
  enter: () => { if (study.on) study.leave(); $('.pop')?.remove(); $('#seek')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); $('#street').hidden = true; city && city.shift(0); dock(); }, open: id => open(id), leave: () => { pace(); dock(); hum(); },
});
app.enter = id => inside.open(id); app.inside = inside;
const inPlaces = d => Object.entries(PLACES).filter(([, p]) => p.d === d);

/* ---------- districts ---------- */
function home() { doorOff(); if (study.on) study.leave(); inside.leave(true); $('.pop.fnd')?.remove(); city && city.home(); $('#street').hidden = true; city && city.shift(0); dock(); hum(); }
function visit(d) {
  if (!DISTRICTS[d]) return; doorOff(); if (study.on) study.leave(); inside.leave(true); $('.pop.fnd')?.remove(); const v = store.get('stamps', {}); if (!v[d]) { v[d] = today(); store.set('stamps', v); }
  for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); city && city.fly(d); city && city.shift(phone() ? 0 : -.13);
  const s = $('#street'), rooms = ROOMS.filter(r => r.d === d && !isWork(r.id) && (!r.when || r.when())); s.style.setProperty('--c', COL[d]); s.hidden = false; s.style.animation = 'none'; s.offsetWidth; s.style.animation = '';
  s.innerHTML = `${pal(FACE[d], 96)}<h2>${DISTRICTS[d].name}</h2><p>${SAY[d]}</p>${city ? `<button class="trail" type="button" data-map="${d}">${foundIn(d)}</button>` : ''}<ul>${inPlaces(d).map(([id, p]) => `<li class="into"><button type="button" data-in="${id}">${doorIcon}<b>${p.name}</b><small>${p.line}</small><em>Go in</em></button></li>`).join('')}${rooms.map(r => `<li><button type="button" data-r="${r.id}"><b>${r.name}</b><small>${r.what}</small>${ico('go')}</button></li>`).join('')}${['station', 'university', 'harbour'].includes(d) ? `<li><button type="button" data-study><b>The Studio</b><small>Your work tools, on the quiet side</small>${ico('go')}</button></li>` : ''}</ul>`; dock(); hum();
}
$('#street').onclick = e => { const i = e.target.closest('[data-in]'); if (i) return inside.open(i.dataset.in); if (e.target.closest('[data-study]')) return study.show(); const m = e.target.closest('[data-map]'); if (m && phone()) { $('#street').hidden = true; return toast('Move around and tap the small sparkles.'); } if (m) return open('map', m.dataset.map); const b = e.target.closest('[data-r]'); if (b) open(b.dataset.r); };
/* the owner's way in: hold the name for two seconds, or the small key on a device marked as the owner's */
let hold = 0, held = false, downAt = 0; const way = () => { clearTimeout(hold); downAt = 0; held = true; backstage(); };
$('#brand').addEventListener('pointerdown', () => { held = false; clearTimeout(hold); downAt = performance.now(); hold = setTimeout(way, 1500); });
// a busy phone may hear the finger go up before its own timer: the length of the press decides
$('#brand').addEventListener('pointerup', () => { clearTimeout(hold); if (downAt && performance.now() - downAt > 1400) way(); downAt = 0; });
for (const k of ['pointerleave', 'pointercancel']) $('#brand').addEventListener(k, () => { clearTimeout(hold); downAt = 0; }); $('#brand').addEventListener('contextmenu', e => e.preventDefault());
const KEY = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/></svg>';
app.owner = () => { $('#bKey')?.remove(); document.body.classList.toggle('notbubu', others()); if (!others()) return; if (study.on) study.leave(); const b = el(`<button class="ic" id="bKey" type="button" aria-label="Backstage" title="Backstage">${KEY}</button>`); b.onclick = () => backstage(); $('#tools').append(b); };
$('#brand').onclick = () => { if (held) { held = false; return; } for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); home(); };
function hum() { if (store.get('radio', false) && heard) radio(city?.where() || 'home'); }

/* ---------- windows ---------- */
let Z = 1; const PLACE = [[0, 0], [-46, 34], [38, -26], [-80, 60]];
function open(id, arg) {
  if (isWork(id)) { inside.leave(true); return study.show(id, arg); } doorOff(); if (study.on) study.leave();
  const r = ROOMS.find(x => x.id === id); if (!r) return; let w = app.wins.get(id);
  if (w) { w.el.classList.remove('min'); front(w); dock(); if (arg !== undefined && w.arg) w.arg(arg); w.wake && w.wake(); pace(); return w; }
  const n = el(`<section class="win in" data-d="${r.d}" ${r.skin ? `data-skin="${r.skin}"` : ''} role="dialog" aria-label="${esc(r.name)}" tabindex="-1"><header><h2>${r.name}</h2><button class="ic" type="button" data-a="min" aria-label="Minimise">${ico('min')}</button><button class="ic" type="button" data-a="max" aria-label="Full size">${ico('max')}</button><button class="ic" type="button" data-a="x" aria-label="Close">${ico('x')}</button></header><div class="body"></div></section>`);
  const W = innerWidth, H = innerHeight, ww = Math.min(r.w || 760, W - 48), hh = Math.min(r.h || 720, H - 130), k = PLACE[app.wins.size % PLACE.length], side = $('#street').hidden ? (W - ww) / 2 : Math.max(24, W - ww - 36);
  n.style.setProperty('--hh', hh + 'px'); Object.assign(n.style, { width: ww + 'px', height: hh + 'px', left: Math.min(Math.max(12, side + k[0]), Math.max(12, W - ww - 12)) + 'px', top: Math.min(Math.max(12, (H - hh) / 2 - 20 + k[1]), Math.max(12, H - hh - 12)) + 'px' });
  if (phone()) for (const o of app.wins.values()) o.el.classList.add('min');
  $('#wins').append(n); w = { id, r, el: n, body: $('.body', n) }; app.wins.set(id, w); front(w);
  try { const c = r.open(w.body, w, arg); w.end = typeof c === 'function' ? c : null; } catch (err) { console.error(err); w.body.innerHTML = '<p class="empty">This room did not open. Close it and try again.</p>'; }
  if (!phone()) { n.style.top = Math.max(12, (H - n.offsetHeight) / 2 - 30 + k[1]) + 'px'; n.addEventListener('pointerdown', e => { const q = n.getBoundingClientRect(); if (e.clientX > q.right - 22 && e.clientY > q.bottom - 22) { n.style.height = n.offsetHeight + 'px'; n.classList.add('sized'); } }); }
  requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('in'))); setTimeout(() => n.classList.remove('in'), 80); n.focus({ preventScroll: true });
  n.addEventListener('pointerdown', () => front(w), true); $('header', n).addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'x') close(id); if (a === 'min') minimise(w); if (a === 'max') { n.classList.toggle('max'); pace(); window.dispatchEvent(new Event('resize')); } });
  $('header', n).addEventListener('dblclick', e => { if (!e.target.closest('button')) { n.classList.toggle('max'); pace(); } }); drag(n, $('header', n)); dock(); pace(); return w;
}
function drag(n, h) {
  let s = null; h.addEventListener('pointerdown', e => { if (e.target.closest('button') || n.classList.contains('max')) return; s = [e.clientX, e.clientY, n.offsetLeft, n.offsetTop, n.offsetHeight]; h.setPointerCapture(e.pointerId); n.style.transition = 'none'; });
  h.addEventListener('pointermove', e => { if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (phone()) { n.style.transform = `translateY(${Math.max(0, dy)}px)`; return; } n.style.left = Math.min(Math.max(s[2] + dx, 120 - n.offsetWidth), innerWidth - 120) + 'px'; n.style.top = Math.min(Math.max(s[3] + dy, 0), innerHeight - 60) + 'px'; });
  const up = e => { if (!s) return; const dy = e.clientY - s[1]; s = null; n.style.transition = ''; if (phone()) { n.style.transform = ''; if (dy > 130) minimise([...app.wins.values()].find(w => w.el === n)); } }; h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
}
function front(w) { w.el.style.zIndex = ++Z; }
function minimise(w) { w.el.classList.add('min'); w.rest && w.rest(); dock(); pace(); }
function close(id) { const w = app.wins.get(id); if (!w) return; try { w.end && w.end(); } catch (e) { console.error(e); } app.wins.delete(id); w.el.classList.add('in'); setTimeout(() => w.el.remove(), 320); dock(); pace(); }
function pace() { // let the city rest when it is covered
  if (inside.on) return inside.cover([...app.wins.values()].some(w => !w.el.classList.contains('min')));
  const up = [...app.wins.values()].filter(w => !w.el.classList.contains('min')); if (!city || study.on) return; city.active(!up.some(w => w.el.classList.contains('max')) && !(phone() && up.length)); city.slow(up.length > 0); $('#labels').classList.toggle('off', up.length > 0 || !$('#street').hidden);
}

/* ---------- dock ---------- */
function dock() {
  const D = $('#dock'), at = !$('#street').hidden && city?.where(), mins = [...app.wins.values()].filter(w => w.el.classList.contains('min')); if (!$('.row', D)) { D.innerHTML = `<div id="mins"></div><div class="row">${Object.keys(DISTRICTS).map(d => `<button class="dk" type="button" data-d="${d}" style="--c:${COL[d]}" aria-label="${DISTRICTS[d].name}">${ico(d)}<span>${SHORT[d]}</span></button>`).join('')}</div><div class="pills"><button class="goin hugb" type="button" data-hug><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.3-8.5 11.3z"/></svg><span>Hug me</span></button><button class="goin" type="button" data-study><svg class="l" viewBox="0 0 24 24" aria-hidden="true">${DESK}</svg><span>The Studio</span></button></div>`; D.onclick = e => { if (e.target.closest('[data-hug]')) return hug(); if (e.target.closest('[data-study]')) return study.show(); const b = e.target.closest('[data-d]'), m = e.target.closest('[data-m]'); if (m) open(m.dataset.m); else if (b) { if (city?.where() === b.dataset.d && !$('#street').hidden && ![...app.wins.values()].some(w => !w.el.classList.contains('min'))) home(); else visit(b.dataset.d); } }; }
  $$('.dk', D).forEach(b => b.setAttribute('aria-current', b.dataset.d === at)); guard(); $('#mins').innerHTML = mins.slice(-4).map(w => `<button type="button" data-m="${w.id}">${w.r.name}</button>`).join(''); $('#labels').classList.toggle('off', !!at || [...app.wins.values()].some(w => !w.el.classList.contains('min')));
}

/* ---------- travelling ---------- */
/* a mouse gets four small buttons, a keyboard the arrow keys, and the first visit one line that goes away by itself */
const STEER = { left: ['Turn left', 'M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2', 0, 0, -.5], right: ['Turn right', 'M15 7l4 4-4 4M19 11h-9a5 5 0 0 0 0 10h2', 0, 0, .5], near: ['Closer', 'M12 5v14M5 12h14', 0, 0, 0, .7], far: ['Further away', 'M5 12h14', 0, 0, 0, 1.43] };
{ const n = el(`<div id="steer" role="group" aria-label="Move the view">${Object.entries(STEER).map(([k, [t, d]]) => `<button class="ic" type="button" data-k="${k}" aria-label="${t}" title="${t}"><svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join('')}</div>`); n.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) city?.nudge(...STEER[k].slice(2)); }; $('#labels').after(n); }
addEventListener('keydown', e => { const k = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key]; if (!k || !city || study.on || inside.on || e.ctrlKey || e.metaKey || e.altKey || ![document.body, $('#city')].includes(document.activeElement) || [...app.wins.values()].some(w => !w.el.classList.contains('min')) || $('.sup,.hug,.find,#backstage')) return; e.preventDefault(); city.nudge(...k); });
for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if (inside.key(e, t === 'keydown')) e.preventDefault(); });
function hint() { if (!city || study.on || inside.on || store.get('travelled', false) || $('.tip')) return; const n = el(`<div class="tip" role="note"><svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V10m0-1a1.500 1.500 0 0 1 3 0v1.500m0-.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6h-1c-2 0-3.300-.8-4.300-2.300L4.300 15a1.500 1.500 0 0 1 2.400-1.800L9 15.500V11"/></svg><p><b>Drag to travel</b><span>${touch ? 'Two fingers turn and come closer' : 'The right button turns, the wheel comes closer'}</span></p></div>`); document.body.append(n); const c = $('#city'); let far = 0, x = null; const off = () => { n.classList.add('bye'); setTimeout(() => n.remove(), 500); c.removeEventListener('pointermove', mv); }; const mv = e => { if (!e.buttons) { x = null; return; } if (x) far += Math.hypot(e.clientX - x[0], e.clientY - x[1]); x = [e.clientX, e.clientY]; if (far > 90) { store.set('travelled', true); off(); } }; c.addEventListener('pointermove', mv); setTimeout(off, 14000); }

/* ---------- top tools ---------- */
let heard = false; const look = { hour: null, wx: null };
const T = $('#tools'); T.innerHTML = `<time aria-label="Time in Athens"></time><button class="ic" id="bFind" type="button" aria-label="Find anything">${ico('search')}</button><button class="ic" id="bRadio" type="button" aria-label="Radio" aria-pressed="false">${ico('sound')}</button><button class="ic" id="bLook" type="button" aria-label="Hour and weather">${ico('sun')}</button>`;
const clock = () => { const a = athens(); $('time', T).innerHTML = `${a.hm}<small>${app.sky ? esc(app.sky) : 'Athens'}</small>`; }; setInterval(clock, 10000); clock(); app.owner();
$('#bRadio').onclick = () => { heard = true; const on = !store.get('radio', false) || $('#bRadio').getAttribute('aria-pressed') !== 'true'; store.set('radio', on); $('#bRadio').setAttribute('aria-pressed', on); if (on) { radio(city?.where() || 'home'); toast('The radio is on. Every district has its own station.'); } else stopRadio(); };
$('#bLook').onclick = () => { const o = $('.pop'); if (o) return o.remove(); const a = athens(), p = el(`<div class="pop" role="dialog" aria-label="Hour and weather"><b class="big" style="font-size:26px">The light</b><label class="f">Hour in the city: <span id="hrv"></span><input id="hr" type="range" min="0" max="23.75" step=".25" value="${look.hour ?? a.h + a.min / 60}"></label><div class="chips" style="margin:0">${['clear', 'clouds', 'rain', 'snow'].map(w => `<button class="chip" type="button" data-w="${w}" aria-pressed="${wxNow() === w}">${w[0].toUpperCase() + w.slice(1)}</button>`).join('')}</div><label class="row" style="min-height:44px"><input type="checkbox" id="lite" style="width:24px;height:24px" ${store.get('light', weak) ? 'checked' : ''}> Simpler drawing, saves battery</label><button class="btn g" type="button" id="real">Back to the real hour</button></div>`);
  const v = () => { const h = +$('#hr', p).value; $('#hrv', p).textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`; }; v(); $('#hr', p).oninput = e => { look.hour = +e.target.value; v(); light(); }; p.onclick = e => { const w = e.target.closest('[data-w]'); if (w) { look.wx = w.dataset.w; $$('.chip', p).forEach(c => c.setAttribute('aria-pressed', c === w)); light(); } if (e.target.id === 'real') { look.hour = look.wx = null; light(); p.remove(); } }; $('#lite', p).onchange = e => { store.set('light', e.target.checked); toast('It changes the next time you open the city'); }; document.body.append(p); setTimeout(() => document.addEventListener('pointerdown', function f(e) { if (!p.contains(e.target) && !e.target.closest('#bLook')) p.remove(); if (!p.isConnected) document.removeEventListener('pointerdown', f); }), 0); };
const wxNow = () => { if (look.wx) return look.wx; return app.wx || (hash(today()) % 5 === 0 ? 'clouds' : 'clear'); };
function light() { if (!city) return; let d = new Date(); if (look.hour != null) { const a = athens(d); d = new Date(d.getTime() + (look.hour - a.h - a.min / 60) * 36e5); } city.setTime(d); city.weather(wxNow()); }
setInterval(light, 60000);
export async function weather() { try { const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.98&longitude=23.73&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FAthens&forecast_days=1'); const j = await r.json(), c = j.current.weather_code; app.meteo = { t: Math.round(j.current.temperature_2m), hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]), rain: j.daily.precipitation_probability_max[0], code: c }; app.wx = c >= 71 && c <= 77 || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c >= 3 ? 'clouds' : 'clear'; app.sky = `${app.meteo.t}° Athens`; clock(); light(); } catch { /* no weather here: the city makes its own */ } }

/* ---------- find anything ---------- */
$('#bFind').onclick = () => find(); addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); find(); } if (e.key === 'Escape') { const q = $('.hug [data-x]'); if (q) return q.click(); const f = $('.find') || $('.pop'); if (f) return f.remove(); if ($('.stagefs') || $('.lbx') || $('.cmc') || $('.sup')) return; const w = [...app.wins.values()].filter(w => !w.el.classList.contains('min')).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; if (w) minimise(w); else if (inside.on) { if (!inside.back()) inside.leave(); } else if (study.on) study.back(); else if (!$('#street').hidden) home(); } });
function find() {
  if ($('.find')) return; const n = el('<div class="find" role="dialog" aria-label="Find anything"><div><input id="q" type="search" placeholder="Find anything" autocomplete="off" aria-label="Find anything"><ul></ul></div></div>'); document.body.append(n); const q = $('#q', n), ul = $('ul', n); let res = [], at = 0;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), pool = [...ROOMS.filter(r => (!r.when || r.when()) && !(others() && isWork(r.id))).map(r => ({ t: r.name, s: isWork(r.id) ? 'The Studio' : DISTRICTS[r.d].name, k: r.name + ' ' + r.what + ' ' + (r.find || ''), go: () => { if (!isWork(r.id) && city?.where() !== r.d) visit(r.d); open(r.id); }, w: 3 })), ...Object.entries(PLACES).map(([id, p]) => ({ t: p.name, s: 'Go in', k: `${p.name} ${p.line} ${p.find || ''} enter building inside`, go: () => inside.open(id), w: 3 })), { t: 'Hug me', s: 'For heavy moments', k: 'Hug me sad stress tired bad day love', go: hug, w: 3 }, ...(others() ? [] : [{ t: 'The Studio', s: 'Work', k: 'The Studio work office desk ' + TABS.map(t => t[1]).join(' '), go: () => study.show(), w: 2 }]), ...Object.keys(DISTRICTS).map(d => ({ t: DISTRICTS[d].name, s: 'District', k: DISTRICTS[d].name, go: () => visit(d), w: 2 })), ...(locked() || others() ? [] : store.get('notes', [])).map(x => ({ t: x.t.slice(0, 60), s: 'Note', k: x.t, go: () => open('pocket'), w: 1 })), ...(locked() || others() ? [] : store.get('refs', [])).map(x => ({ t: x.text.slice(0, 70), s: 'Source', k: x.text, go: () => open('refs'), w: 1 })), ...DATA.loves.map(x => ({ t: x.title, s: (DATA.families.find(f => f.cat === x.cat) || {}).name || x.group, k: x.title + ' ' + x.by + ' ' + x.text, go: () => open(roomFor(x), x.id), w: 0 }))].map(p => ({ ...p, k: norm(p.k), n: norm(p.t) }));
  const draw = () => { const v = norm(q.value.trim()), parts = v.split(/\s+/); res = v === 'backstage' ? [{ t: 'Backstage', s: 'Opens with a private word', n: v, k: v, go: () => backstage() }] : v ? pool.filter(p => parts.every(z => p.k.includes(z))).sort((a, b) => (b.n.startsWith(v) - a.n.startsWith(v)) || b.w - a.w).slice(0, 30) : pool.filter(p => p.w === 3); at = 0; ul.innerHTML = res.map((p, i) => `<li class="${i ? '' : 'on'}"><button type="button" data-i="${i}"><span>${esc(p.t)}</span><small>${esc(p.s)}</small></button></li>`).join('') || '<li style="padding:14px">Nothing with that name in the city.</li>'; };
  q.oninput = draw; draw(); q.focus(); const go = i => { const p = res[i]; n.remove(); p && p.go(); }; n.onclick = e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); else if (e.target === n) n.remove(); }; q.onkeydown = e => { if (e.key === 'Enter') go(at); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, Math.min(res.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); $$('li', ul).forEach((l, i) => l.classList.toggle('on', i === at)); $$('li', ul)[at]?.scrollIntoView({ block: 'nearest' }); } };
}
export const roomFor = x => ({ 'Music and stage': 'stage', Screen: 'screen', Taste: 'taste', Places: 'travel', 'Mind and style': 'reading', 'You two': 'joys' }[x.group] || 'joys');

/* ---------- the small discoveries ---------- */
const foundIn = d => { const n = city.finds().filter(f => f.d === d && finds().includes(f.id)).length; return n === 3 ? 'All 3 hidden things found' : phone() ? `${n} of 3 found. Look around` : `${n} of 3 found. Tap the sparkles`; };
app.discover = id => discover(id);
app.look = id => { const d = city?.finds().find(f => f.id === id)?.d; if (!d) return; visit(d); city.look(id); city.shift(phone() ? 0 : -.13); $('#street').hidden = true; card(id); };
function discover(id) {
  const l = finds(), first = !l.includes(id); if (first) { l.push(id); store.set('finds', l); chime(); } else buzz(8);
  city.pop(id); const d = city.finds().find(f => f.id === id).d, t = $('#street [data-map]'); if (t && city.where() === d) t.textContent = foundIn(d); card(id, first);
}
function card(id, first) {
  $('.pop')?.remove(); const [name, text, , go] = FOUND[id], d = city.finds().find(f => f.id === id).d, fam = SHELF[d], L = DATA.loves.filter(x => fam.includes(x.cat) && (x.season === 'all' || x.season === season())), x = L.length && L[hash(today() + id) % L.length], r = ROOMS.find(q => q.id === go);
  const p = el(`<div class="pop fnd" role="dialog" aria-label="${esc(name)}"><button class="ic" type="button" data-x aria-label="Close">${ico('x')}</button><span class="note">${first ? `Found. ${finds().length} of 24` : 'Found before'}</span><h3>${esc(name)}</h3><p>${esc(text)}</p>${x ? `<div class="near"><span class="note">Goes well with</span><p><b>${esc(x.title)}</b>${x.by ? `, ${esc(x.by)}` : ''}</p>${link(x, 'btn g')}</div>` : ''}<div class="row">${r ? `<button class="btn" type="button" data-r>${r.name}</button>` : ''}<button class="btn g" type="button" data-m>The map</button></div></div>`);
  p.onclick = e => { if (e.target.closest('[data-x]')) p.remove(); if (e.target.closest('[data-r]')) { p.remove(); open(go); } if (e.target.closest('[data-m]')) { p.remove(); open('map', d); } }; document.body.append(p); guard();
}

/* ---------- Rio, Paris, Bubu and Dudu ---------- */
const PET = { rio: 'Rio', bubu: 'Bubu', dudu: 'Dudu' };
/* a tap on Rio: the camera goes to him, a card says what he is up to, and the adventure is written in his file */
function meet(id) {
  if (id === 'bubu' || id === 'dudu') return meetBear(id); if (id.includes('-')) return meetGuest(id); if (!city) return; $('.pop')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); if (study.on) study.leave(); inside.leave(true);
  $('#street').hidden = true; city.shift(0); city.follow(id); chime(); let act = '', p;
  const draw = () => {
    const paris = id === 'paris', r = city.rio(); act = paris ? city.paris() : r.act; const A = ACTS.find(a => a[0] === act) || (act === 'arrive' ? ['', 'On his way', 'He came with you. He was only behind you for a second, and only on purpose.'] : ['family', 'In the middle', 'He sits between Bubu and Dudu, where the hands are.']), seen = store.get('rioseen', []), first = !paris && act !== 'family' && act !== 'arrive' && !seen.includes(act); if (first) store.set('rioseen', [...seen, act]);
    const say = { walk: 'He is going somewhere. It is not your business.', sit: 'He is looking at something important. It is not you.', sleep: 'He is asleep. He was not waiting for anybody.', near: 'He is sitting next to Rio. He says it is a coincidence.' }[act];
    p.innerHTML = `<button class="ic" type="button" data-x aria-label="Close">${ico('x')}</button><span class="note">${paris ? 'Paris, on his own' : first ? 'New in his file' : 'Rio, right now'}</span><h3>${paris ? 'Not interested' : esc(A[1])}</h3><p>${paris ? say : esc(A[2])}</p><div class="row">${paris ? '' : '<button class="btn" type="button" data-pet>Stroke him</button>'}<button class="btn g" type="button" data-f>${paris ? 'Leave him in peace' : 'His file'}</button></div>`;
  };
  p = el(`<div class="pop fnd" role="dialog" aria-label="${id === 'rio' ? 'Rio' : 'Paris'}" aria-live="polite"></div>`); draw(); if (id === 'rio') { city.rio().tap(); if (store.get('rioout', 0)) { store.set('rioout', 0); $('.note', p).textContent = 'You found me'; } }
  const tm = setInterval(() => { if (!p.isConnected || city.following() !== id) return clearInterval(tm); if ((id === 'rio' ? city.rio().act : city.paris()) !== act) draw(); }, 1000);
  p.onclick = e => { if (e.target.closest('[data-x]')) { p.remove(); home(); } if (e.target.closest('[data-pet]')) { city.rio().tap(); buzz([20, 40, 20, 40, 20]); purr(); } if (e.target.closest('[data-f]')) { p.remove(); if (id === 'rio') open('hide'); else home(); } };
  document.body.append(p); guard(); dock();
}
/* Bubu and Dudu live here too. A tap: he stops, turns round and answers */
function meetBear(id) {
  if (!city) return; $('.pop')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); if (study.on) study.leave(); inside.leave(true);
  $('#street').hidden = true; city.shift(0); city.follow(id); chime(); const me = id === 'bubu' ? 'Bubu' : 'Dudu', other = id === 'bubu' ? 'Dudu' : 'Bubu'; let act = '', p, n = 0;
  const draw = () => { act = city.bear(id).act; const [h, t] = SAYS[act] || SAYS.walk; p.innerHTML = `<button class="ic" type="button" data-x aria-label="Close">${ico('x')}</button><span class="note">${me}, right now</span><h3>${esc(h)}</h3><p>${esc(t)}</p><div class="row"><button class="btn" type="button" data-do="open">Hug him</button><button class="btn g" type="button" data-do="dance">Dance</button><button class="btn g" type="button" data-call>Call ${other}</button></div>`; };
  p = el(`<div class="pop fnd" role="dialog" aria-label="${me}" aria-live="polite"></div>`); draw(); city.bear(id).tap('wave');
  const tm = setInterval(() => { if (!p.isConnected || city.following() !== id) return clearInterval(tm); if (city.bear(id).act !== act) draw(); }, 1000);
  p.onclick = e => { const d = e.target.closest('[data-do]'); if (e.target.closest('[data-x]')) { p.remove(); home(); } if (d) { city.bear(id).tap(d.dataset.do); buzz([20, 40, 20, 40, 60]); chime(); } if (e.target.closest('[data-call]')) { city.bear(id).call(['family', 'dance', 'nap', 'coffee', 'stars'][n++ % 5]); buzz([20, 40, 20]); chime(); setTimeout(() => city.following() === id && city.follow(id), 500); } };
  document.body.append(p); guard(); dock();
}
/* one of the five who is out for a walk, or a visitor. They stop, turn round and say something */
function meetGuest(id) {
  const c = city?.who(id); if (!c) return; $('.pop')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); if (study.on) study.leave(); inside.leave(true);
  $('#street').hidden = true; city.shift(0); city.follow(id); chime(); buzz([12, 40, 12]); c.tap('wave', 4); let n = 0; const W = { ...c.words, acts: [...c.words.acts, ...(app.after?.(id) || [])] }, p = el(`<div class="pop fnd" role="dialog" aria-label="${esc(c.name())}" aria-live="polite"></div>`);
  const draw = () => { const l = W.say[n++ % W.say.length]; p.innerHTML = `<button class="ic" type="button" data-x aria-label="Close">${ico('x')}</button><span class="note">${esc(W.note)}</span><h3>${esc(c.name())}</h3><p>${esc(l)}</p><div class="row">${W.acts.map((a, i) => `<button class="btn ${i ? 'g' : ''}" type="button" data-i="${i}">${esc(a[0])}</button>`).join('')}</div>`; };
  draw(); const tm = setInterval(() => { if (!p.isConnected || city.following() !== id) { clearInterval(tm); p.remove(); } }, 1000);
  p.onclick = e => { if (e.target.closest('[data-x]')) { p.remove(); home(); return; } const b = e.target.closest('[data-i]'); if (!b) return; const a = W.acts[+b.dataset.i]; buzz(12); if (a[2]) { p.remove(); return a[2](); } chime(); c.tap(a[1], 3.4); draw(); };
  document.body.append(p); guard(); dock();
}
/* the walkers come a moment after the land: they are not needed for the first picture */
let made = null; const people = () => made ||= makePeople();
async function makePeople() {
  if (!city) return; const { createWalkers } = await import('./walkers.js'); const W = app.walkers = createWalkers(city.ctx); const look = () => { if (document.hidden) return; const c = W.check(); c.words ||= { ...W.words(c.place), note: 'Out for a walk' }; if (c.words.acts.length < 3) c.words.acts.push(['Visit the place', '', () => inside.open(c.place)]); };
  look(); setInterval(look, 3000); app.after = id => { if (id === 'v-mother' || id === 'v-grandma') return [['That evening', '', () => import('./evening.js').then(m => m.again('nanny'))]]; return []; }; addEventListener('evening', look); addEventListener('find-walker', () => { look(); const c = W.walker(); if (c) { inside.leave(true); setTimeout(() => meetGuest(c.id), 200); } });
  return W;
}
let hush = null; function purr() { if (hush || !store.get('sound', true)) return; hush = noise('purr'); setTimeout(() => { hush && hush(); hush = null; }, 2600); }
app.meet = meet; app.again = id => { if (!city) return; meet('rio'); city.rio().play(id); };

/* ---------- Android ---------- */
/* The phone's back gesture closes the top thing, not the app. */
let watcher = null, ready = false;
const layer = () => $('.sup [data-x]') || $('#slock [data-land]') || $('#study:not([hidden]) .card [data-shut]') || $('.hug [data-x]') || $('.stagefs [data-q]') || $('.cmc [data-x]') || $('.lbx') || $('.find') || $('.pop') || [...app.wins.values()].filter(w => !w.el.classList.contains('min')).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0] || (study.on ? study.tool() && 'study' : inside.on ? 'inside' : !$('#street').hidden ? 'street' : ready && city && !others() && 'land');
function guard() {
  if (!touch || !window.CloseWatcher) return; const top = layer();
  if (top && !watcher) { try { watcher = new CloseWatcher(); } catch { return; } watcher.onclose = () => { watcher = null; const t = layer(); if (t === 'study') study.back(); else if (t === 'land') study.show(); else if (t === 'inside') { if (!inside.back()) inside.leave(); } else if (t === 'street') home(); else if (t?.el) minimise(t); else if (t?.matches?.('.find,.pop')) t.remove(); else t?.click?.(); guard(); }; }
  if (!top && watcher) { watcher.destroy(); watcher = null; }
}
new MutationObserver(guard).observe(document.body, { childList: true });
document.addEventListener('click', e => { if (touch && e.target.closest('button,.dk')) { buzz(8); setTimeout(guard, 60); } });

/* ---------- start ---------- */
app.lamps = () => { if (!city) return; const me = store.get('lamp', { on: true, col: '#ffc27a' }), d = DATA.preview ? store.get('demoDudu', { on: true, col: '#ff9db0' }) : { on: /^(on|yes|1|true)$/i.test(DATA.now.light || '') || (DATA.now.seen && Date.now() - Date.parse(DATA.now.seen) < 3e5), col: DATA.now.colour || '#ff9db0' }; city.lamp('bubu', me.on, me.col); city.lamp('dudu', d.on, d.col); };
$('#labels').before(el('<div id="doors"></div>'));
const door = $('#door');
/* the line on the door: the first one is Dudu's and comes most often, the others take turns */
{ const L = ['One moment. Rio is making everything Riolicious.', 'Rio is fluffing the clouds. Almost Riolicious.', 'Wipe your paws. You are entering a Riolicious place.'], n = store.get('doorline', 0); store.set('doorline', (n + 1) % 6); if (n % 2) $('#doorline').textContent = L[(n - 1) / 2]; }
 // until the door opens, a room in the address waits for start()
async function start() {
  if (location.hash === '#backstage') await new Promise(res => backstage(res)); // the owner's room opens before the city is drawn
  const t0 = performance.now(), ok = loadAll();
  if (window.METRO?.api) fresh(); // DATA.preview is known only after loadAll
  try { await Promise.race([document.fonts.load('90px "GFS Didot"', 'THE STAGE'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  try {
    const { createCity } = await import('./city.js'); const s = athens(); const L = new Map();
    $('#labels').addEventListener('pointerdown', e => { const w = e.target.closest('.lab'); if (w && city) city.grab(e, w); });
    city = app.city = createCity($('#city'), { calm, quality: store.get('light', weak) ? 'low' : 'auto', light: touch, xmas: s.m === 12 || (s.m === 1 && s.d < 7), onTap: id => { if (id.startsWith('find:')) discover(id.slice(5)); else if (id.startsWith('door:')) inside.open(id.slice(5)); else if (['rio', 'paris', 'bubu', 'dudu'].includes(id) || /^[wv]-/.test(id)) meet(id); else if (id === 'today') open('today'); else visit(id); }, onDoors: list => inside.doors(list), onTravel: () => { $('.pop.fnd')?.remove(); $('#street').hidden = true; city.shift(0); dock(); }, onLabels: list => { const used = [], here = new Set(list.map(o => o.id)); for (const [k, n] of L) if (!here.has(k)) { n.remove(); L.delete(k); } for (const o of list.sort((a, b) => !!(PET[b.id] || b.name) - !!(PET[a.id] || a.name) || a.z - b.z)) { let n = L.get(o.id); if (!n) { n = el(PET[o.id] || o.name ? `<button class="lab cat" type="button" aria-label="See what ${esc(PET[o.id] || o.name)} is doing">${esc(PET[o.id] || o.name)}</button>` : `<button class="lab" type="button">${DISTRICTS[o.id].name}</button>`); n.onclick = () => PET[o.id] || o.name ? meet(o.id) : visit(o.id); n.dataset.id = o.id; $('#labels').append(n); L.set(o.id, n); n.w = n.offsetWidth; } const hw = n.w / 2, x = Math.min(innerWidth - hw - 4, Math.max(hw + 4, o.x)), y = o.y, hit = used.some(u => Math.abs(u[0] - x) < u[2] + hw - 6 && Math.abs(u[1] - y) < 34), on = o.on && !hit && y > 110 && y < innerHeight - 120; n.classList.toggle('on', on); if (on) used.push([x, y, hw]); n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } } });
    city.beacon(dayNo()); light(); app.lamps(); city.got(finds()); city.start();
  } catch (e) { console.error(e); document.body.style.background = 'linear-gradient(#141f4c,#6a3a5c 60%,#120f26)'; $('#doorline').textContent = 'This device cannot draw the city. Every room still works.'; }
  visitor(() => { study.on ? study.leave() : 0; meet('rio'); }); dock(); let good = await ok;
  if (!good) { $('#doorline').textContent = 'This door opens with the secret word.'; const f = el('<form><input id="word" type="password" aria-label="Secret word" autocomplete="current-password" style="width:200px;background:#ffffff1c"><button class="btn" style="background:#ffcf9d;color:#241a3a">Open</button></form>'); $('#door>div').append(f); await new Promise(res => f.onsubmit = async e => { e.preventDefault(); store.set('word', $('#word').value); $('#doorline').textContent = 'One moment…'; if (await refresh()) res(); else $('#doorline').textContent = 'Not that one. Try again.'; }); app.lamps(); }
  if (!DATA.preview) await atDoor(); // a new version comes in before the door opens
  const q = new URLSearchParams(location.search), shared = [q.get('su'), q.get('sx'), q.get('st')].filter(Boolean); if (shared.length) history.replaceState(null, '', location.pathname + location.hash);
  if (!shared.length && !location.hash.slice(1) && !others()) await study.warm().catch(console.error); // the studio is the first screen: it is built behind the door
  const loc = location.hash.slice(1), big = bigDay(); if (big) $('#doorline').textContent = big.title;
  setTimeout(() => { ready = true; door.classList.add('open'); if (big && big.loud) city?.comet(1); if (shared.length && !others()) study.show('wall', { link: shared.find(t => /https?:\/\//.test(t)) || shared[0], title: q.get('st') || '' }); else if (ROOMS.some(r => r.id === loc)) { if (!isWork(loc)) visit(ROOMS.find(r => r.id === loc).d); open(loc); } else if (loc === 'study') study.show(); else if (loc === 'hug') hug(); else if (PLACES[loc]) inside.open(loc); else if (DISTRICTS[loc]) visit(loc); else if (loc !== 'land' && !others()) study.show(); }, Math.max(0, (calm ? 300 : 2300) - (performance.now() - t0)));
  setTimeout(() => people().catch(() => {}), 2500); if (city) setTimeout(() => import('./evening.js').then(m => m.createEvening({ city: () => city, walkers: people, home, clear: async () => { $('.pop')?.remove(); for (const w of app.wins.values()) if (!w.el.classList.contains('min')) minimise(w); inside.leave(true); doorOff(); $('#street').hidden = true; await new Promise(r => { if (study.on) study.leave(r); else r(); }); city.shift(0); city.active(true); } })).catch(() => {}), 1800); setTimeout(hint, 4200); setTimeout(parcel, 5200); addEventListener('surprise-new', () => setTimeout(parcel, 1200));
  weather(); if (!DATA.preview) setInterval(async () => { if (!document.hidden) { await refresh(); app.lamps(); parcel(); } }, 120000);
}
document.addEventListener('pointerdown', () => { if (!heard) { heard = true; if (store.get('radio', false)) { $('#bRadio').setAttribute('aria-pressed', true); radio(city?.where() || 'home'); } } }, { once: true });
addEventListener('hashchange', () => { if (!ready) return; const h = location.hash.slice(1); if (ROOMS.some(r => r.id === h)) open(h); else if (h === 'study') study.show(); else if (h === 'hug') hug(); else if (h === 'backstage') backstage(); else if (PLACES[h]) inside.open(h); else if (DISTRICTS[h]) visit(h); });
start();
