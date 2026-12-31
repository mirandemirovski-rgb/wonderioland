// Small shared tools: saving, dates, making elements, talking to the sheet.
import { stone } from './tiles.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const store = {
  get(k, d) { try { const v = localStorage.getItem('metro.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('metro.' + k, JSON.stringify(v)); return true; } catch { toast('This browser is not saving. Copy anything important.'); return false; } },
  all() { const o = {}; try { for (const k of Object.keys(localStorage)) if (k.startsWith('metro.') && !['metro.word', 'metro.cache', 'metro.guest', 'metro.slock', 'metro.slockt'].includes(k)) o[k] = localStorage.getItem(k); } catch {} return o; },
  restore(text) { // brings back a copy made with all(); false when the text is not a whole copy
    try { const o = JSON.parse(text), ks = Object.keys(o).filter(k => k.startsWith('metro.') && !k.startsWith('metro.slock') && typeof o[k] === 'string'); if (!ks.length) return false; ks.forEach(k => JSON.parse(o[k])); ks.forEach(k => localStorage.setItem(k, o[k])); return true; } catch { return false; }
  }
};
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = () => innerWidth < 760;

/* seeded chance, so "today" is the same all day */
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rng = seed => { let a = hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

/* Athens time, wherever the device is */
export function athens(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, wd: p.weekday, key: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
}
export const today = () => athens().key;
export const dayNo = (k = today()) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const season = (m = athens().m, d = athens().d) => m === 12 || (m === 1 && d < 7) ? 'christmas' : m < 3 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : m < 12 ? 'autumn' : 'winter';
export const niceDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); };

/* a special day from the sheet: it comes back every year */
export const bigDay = () => DATA.big.find(x => x.title && x.date && x.date <= today() && x.date.slice(5) === today().slice(5));

/* small message at the bottom */
let tt; export function toast(msg, undo) {
  let t = $('#toast'); t.textContent = msg; if (undo) { const b = el('<button type="button">Undo</button>'); b.onclick = () => { undo(); t.classList.remove('on'); }; t.append(b); }
  t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), undo ? 6500 : 3200);
}
export async function copy(text, html) {
  try { if (html && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]); else await navigator.clipboard.writeText(text); toast('Copied'); }
  catch { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy is blocked here. Select the text and copy it.'); } }
}

/* ---------- content: files now, the private sheet later ---------- */
export const DATA = { wish: [], loves: [], quiz: [], families: [], photos: [], now: {}, daily: [], hugs: [], answers: [], letters: [], words: [], big: [], me: {}, pals: [], pop: [], surprises: [], comic: [], books: [], comicInfo: { parts: [], next: '' }, preview: true };
const j = async (u, d) => { try { const r = await fetch(u); if (!r.ok) throw 0; return await r.json(); } catch { return d; } };
const api = () => (window.METRO && window.METRO.api) || '';
export async function call(action, params = {}) {
  const u = new URL(api()); u.searchParams.set('a', action); u.searchParams.set('k', store.get('word', '')); for (const k in params) u.searchParams.set(k, params[k]);
  const r = await fetch(u); return r.json();
}
export async function loadAll() {
  [DATA.loves, DATA.quiz, DATA.families] = await Promise.all([j('loves/loves.json', []), j('loves/quiz.json', []), j('loves/families.json', [])]);
  DATA.preview = !api(); if (DATA.preview) { [DATA.photos, DATA.me] = await Promise.all([j('photos.json', []), j('private.json', {})]); ownLoves(DATA.mine || []); sortPals(); return true; }
  return refresh();
}
/* What Dudu adds in Backstage gets its own shelf in the right room. The kind decides where it goes. */
export const KINDS = { film: ['Film', 'screen', 'Screen'], series: ['Series', 'screen', 'Screen'], person: ['Star or artist', 'screen', 'Screen'], song: ['Song', 'stage', 'Music and stage'], show: ['Stage show', 'stage', 'Music and stage'], food: ['Food', 'taste', 'Taste'], drink: ['Drink', 'taste', 'Taste'], place: ['Place', 'places', 'Places'], book: ['Book', 'mind', 'Mind and style'], word: ['Word', 'mind', 'Mind and style'], style: ['Style', 'mind', 'Mind and style'], game: ['Game', 'mind', 'Mind and style'], joy: ['Something else', 'joys', 'You two'] };
const seek = { film: [1, ' trailer'], series: [1, ' best moments'], person: [1, ' interview'], song: [1, ''], show: [1, ' theatre'], food: [0, ' recipe'], place: [2, ''] };
const findIt = x => { const [w, more] = seek[x.kind] || [0, '']; return x.kind === 'joy' ? '' : ['https://www.google.com/search?q=', 'https://www.youtube.com/results?search_query=', 'https://www.google.com/maps/search/?api=1&query='][w] + encodeURIComponent(`${x.title} ${x.by || ''}`.trim() + more); };
let base = null, shelves = null, lastRows = [];
/* what he told Rio in a quiz counts at once on his device; the lines of the sheet come after it and win */
const toldRio = () => [...Object.entries(store.get('taste', {})).filter(([, v]) => v !== 'skip').map(([id, v]) => ({ id, status: v === 'no' ? 'no' : 'loves' })), ...store.get('tasteown', []).map(x => ({ title: x.title, kind: x.kind, text: 'You told Rio about this one.' }))];
export const retaste = () => { ownLoves(lastRows); matchPop(); };
export function ownLoves(rows) {
  lastRows = rows; rows = [...toldRio(), ...rows];
  base ||= DATA.loves; shelves ||= DATA.families; const by = new Map(base.map(x => [x.id, x])), used = new Set();
  for (const f of rows) {
    const id = f.id || 'own-' + hash(f.title), old = by.get(id); if (/^no$/i.test(f.status || '')) { by.delete(id); continue; } if (!old && !f.title) continue;
    const said = Object.fromEntries(['title', 'by', 'year', 'text', 'url', 'kind', 'added'].filter(k => f[k]).map(k => [k, f[k]]));
    if (old) by.set(id, { ...old, ...said, kind: old.kind, sure: true });
    else { const kind = KINDS[f.kind] ? f.kind : 'joy', K = KINDS[kind], x = { by: '', year: '', text: 'Dudu put this here for you.', mood: 'happy', season: 'all', ...said, id, kind, cat: 'own-' + K[1], group: K[2], sure: true, own: true }; if (!/^https:/.test(x.url || '')) x.url = findIt(x); by.set(id, x); used.add(K[1] + '|' + K[2]); }
  }
  DATA.loves = [...by.values()]; DATA.families = [...shelves, ...[...used].map(u => { const [c, group] = u.split('|'); return { cat: 'own-' + c, name: 'From Dudu', group }; })];
}
/* the newest things from Dudu, for three weeks */
export const fromDudu = () => { const min = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10); return DATA.loves.filter(x => x.added && x.added >= min).sort((a, b) => b.added.localeCompare(a.added)); };
export async function refresh() {
  let d = null; try { d = await call('data'); } catch { d = store.get('cache', null); }
  if (!d || d.error) return false; store.set('cache', d);
  for (const k of ['now', 'daily', 'hugs', 'answers', 'letters', 'words', 'big', 'photos', 'me']) if (d[k]) DATA[k] = d[k];
  ownLoves(d.favorites || lastRows); if (d.surprises) DATA.surprises = d.surprises;
  if (d.comic) DATA.comicInfo = d.comic;
  if (d.books) DATA.books = d.books; if (d.photos) sortPals();
  return true;
}
/* The two characters (album "duo") and the pop culture pictures (album "pop") come from the private folder too. */
function sortPals() { DATA.photos.forEach(p => { if (p.album === 'paris') p.album = 'rio'; }); /* the two cats share one shelf */ DATA.wish = DATA.photos.filter(p => p.album === 'duo' && /^\s*2027\s*$/.test(p.folder || '')).sort((x, y) => String(x.file).localeCompare(String(y.file), 'en', { numeric: true })); /* kept for midnight, shown nowhere else */ DATA.pals = DATA.photos.filter(p => p.album === 'duo' && !DATA.wish.includes(p)); DATA.pop = DATA.photos.filter(p => p.album === 'pop'); DATA.comic = bind(DATA.photos.filter(p => p.album === 'comic')); DATA.photos = DATA.photos.filter(p => p.album === 'us' || p.album === 'rio'); matchPop(); }
/* The comic: one folder is one part, and the file names put the pages in order. A PDF stands here as its cover until he opens it. */
function bind(pages) {
  const by = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
  return DATA.comicInfo.parts.map(c => ({ ...c, pages: [...pages.filter(p => p.folder === c.part), ...DATA.books.filter(k => k.part === c.part).map(k => ({ id: k.id, file: k.name, caption: k.name, book: k.id }))].sort((a, b) => by(a.file, b.file)) })).filter(c => c.pages.length).sort((a, b) => by(a.date, b.date) || by(a.part, b.part));
}
export const comicNew = () => DATA.comic.find(c => !(c.part in store.get('comic', {})));

/* A name in one simple form: no accents, Greek letters in Latin ones, spelling differences gone. "Άννα Βίσση" and "anna_vissi-2" become the same. */
const GR = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'i', φ: 'f', χ: 'h', ψ: 'ps', ω: 'o' };
export const plainName = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ου/g, 'u').replace(/αι/g, 'e').replace(/ει|οι/g, 'i').replace(/μπ/g, 'b').replace(/ντ/g, 'd').replace(/[α-ω]/g, c => GR[c]).replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/ou/g, 'u').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/ch/g, 'h').replace(/([a-z])\1/g, '$1').trim().replace(/^the /, '').replace(/\bahs\b/, 'american horor stori');
/* The names a picture carries: its file name without numbers at the end, its folder, its caption. */
export const picNames = p => [String(p.file || p.src?.split('/').pop() || '').replace(/\.\w{2,5}$/, ''), p.folder, p.caption].map(plainName).map(n => n.replace(/^(img|image|photo|picture|screenshot|download|images|unnamed) /, '').replace(/( \d+)+$/, '')).filter(n => n.length > 2 && !/^[\d ]+$/.test(n));
const inside = (a, b) => ` ${b} `.includes(` ${a} `);
/* How well a picture name fits a thing: its title is best, its artist comes after. 0 = no. */
export function fits(name, title, by) {
  if (title === name) return 5; if (by && by === name) return 3;
  if (title.length > 4 && title.includes(' ') && inside(title, name)) return 4; if (name.length > 4 && inside(name, title)) return 3.5;
  if (by && by.length > 4 && inside(by, name)) return 2; if (by && name.length > 4 && name.includes(' ') && inside(name, by)) return 2; if (by && name.length > 3 && !name.includes(' ') && (by.startsWith(name + ' ') || by.endsWith(' ' + name))) return 1; return 0;
}
let popMap = new Map(), popLabel = new Map(), popSeen = '';
function matchPop() {
  const sig = DATA.pop.map(p => p.id || p.src).join() + DATA.loves.length + DATA.loves.filter(x => x.own).map(x => x.title).join(); if (sig === popSeen) return; popSeen = sig; popMap = new Map(); popLabel = new Map(); if (!DATA.pop.length) return;
  const L = DATA.loves.map(x => ({ x, t: plainName(x.title), b: plainName(x.by) })), best = new Map();
  for (const p of DATA.pop) {
    let top = 0;
    for (const n of picNames(p)) for (const o of L) {
      const f = fits(n, o.t, o.b); if (!f) continue;
      if (f > top) { top = f; popLabel.set(p, f === 3 || f === 2 ? o.x.by : o.x.title); }
      const now = best.get(o.x.id) || 0; if (f > now) { best.set(o.x.id, f); popMap.set(o.x.id, [p]); } else if (f === now && !popMap.get(o.x.id).includes(p)) popMap.get(o.x.id).push(p);
    }
  }
}
export const popName = p => popLabel.get(p) || '';
export const popFor = x => { const l = popMap.get(x.id); return l ? l[hash(x.id + today()) % l.length] : null; };
export const popSpot = x => { const p = popFor(x); if (!p) return ''; setTimeout(watchPop); return `<span class="pp" data-pop="${esc(p.id || p.src)}"></span>`; };
/* A picture is asked for only when its card comes into view. */
const eye = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const p = DATA.pop.find(x => (x.id || x.src) === e.target.dataset.pop); if (p && !e.target.firstChild) e.target.append(img(p, '', '')); }), { rootMargin: '200px' });
export const watchPop = () => $$('[data-pop]:empty').forEach(n => eye.observe(n));

/* The file name says the mood: "sleep-1.gif", "hug.png". */
export const MOODS = { sleep: /sleep|night|bed|tired|yawn/i, love: /love|hug|kiss|heart|cuddl/i, happy: /happy|dance|laugh|party|yay|win/i, work: /work|read|study|laptop|desk|write/i, eat: /eat|food|chocolate|cake|coffee|snack/i, sad: /sad|cry|miss|sorry|rain/i, hello: /hello|hi\b|wave|morning/i, angry: /angry|mad|drama/i };
/* An empty string until there are pictures, so no place ever looks unfinished. The same place keeps its picture for the day. */
export function pal(mood, size = 150) {
  const L = DATA.pals; if (!L.length) return '';
  const name = p => `${p.file || ''} ${p.folder || ''} ${p.caption || ''} ${p.src || ''}`, fit = L.filter(p => MOODS[mood]?.test(name(p))), from = fit.length ? fit : L, p = from[hash(today() + mood + size) % from.length];
  setTimeout(fillPals); return `<span class="pal" data-pal="${esc(p.id || p.src)}" style="--s:${size}px" aria-hidden="true"></span>`;
}
export const fillPals = () => $$('[data-pal]:empty').forEach(n => { const p = DATA.pals.find(x => (x.id || x.src) === n.dataset.pal); if (p) n.append(img(p, '', '')); });
/* A short tap that the finger can feel, on phones that have it. */
export const buzz = (ms = 12) => { try { if (store.get('buzz', true) && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); } catch {} };

/* photos from the private Drive come one by one, only when they are seen */
const pc = new Map();
export function photoSrc(p) { if (p.src) return Promise.resolve(p.src); if (!pc.has(p.id)) pc.set(p.id, call('photo', { id: p.id }).then(r => { if (!r.data) throw 0; return `data:${r.type};base64,${r.data}`; }).catch(e => { pc.delete(p.id); throw e; })); return pc.get(p.id); }
export function img(p, cls = '', alt) { const i = el(`<img class="${cls}" alt="${esc(alt ?? p.caption ?? ({ rio: 'Rio, maybe with Paris', us: 'The two of us' }[p.album] || popName(p)))}" draggable="false">`); if (['us', 'rio'].includes(p.album)) i.addEventListener('load', () => stone(p, i), { once: true }); photoSrc(p).then(s => i.src = s).catch(() => i.classList.add('missing')); return i; }
export const photos = a => DATA.photos.filter(p => !a || p.album === a);
export const photoOfDay = (a, k = 0) => { const p = photos(a); return p.length ? p[(dayNo() * 7 + k) % p.length] : null; };
/* On the owner's own device nothing is told: a try must not look like him. */
export function tell(type, text) { if (!api() || store.get('guest', false)) return; fetch(api(), { method: 'POST', body: JSON.stringify({ k: store.get('word', ''), type, text }) }).catch(() => {}); }

/* Eight different families a day. Families with only a few things for this season wait for their season, so nothing comes back too soon. */
export function todayEight(n = dayNo()) {
  const now = season(), fits = x => x.season === 'all' || x.season === now || (now === 'christmas' && x.season === 'winter');
  const shelves = DATA.families.map(f => DATA.loves.filter(x => x.cat === f.cat && fits(x))).filter(l => l.length);
  const full = shelves.filter(l => l.length >= 14), use = shuffle(full.length >= 8 ? full : shelves, rng('families')), N = use.length, out = [];
  for (let i = 0; i < Math.min(8, N); i++) { const c = n * 8 + i, l = shuffle(use[c % N], rng('order' + use[c % N][0].cat)); out.push(l[Math.floor(c / N) % l.length]); }
  const own = DATA.loves.filter(x => x.own); if (own.length && out.length) { const x = shuffle(own, rng('own'))[n % own.length]; if (!out.includes(x)) out[out.length - 1] = x; }
  return out;
}
export const kept = () => store.get('kept', []);
export function keep(id) { const k = kept(), i = k.indexOf(id); if (i < 0) { k.push(id); tell('heart', id); } else k.splice(i, 1); store.set('kept', k); return i < 0; }

/* ---------- sound made by the app itself ---------- */
let ac, master, playing = null;
export function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; }
const SCALES = { home: [220, 261.6, 329.6, 392, 493.9], towers: [196, 246.9, 293.7, 370, 440], station: [174.6, 220, 261.6, 349.2, 392], university: [146.8, 220, 277.2, 329.6, 440], harbour: [164.8, 196, 246.9, 329.6, 392], velvet: [155.6, 185, 233.1, 277.2, 370], chocolate: [174.6, 220, 261.6, 329.6, 440], park: [196, 246.9, 293.7, 392, 493.9], gardens: [130.8, 196, 261.6, 329.6, 392] };
export function radio(where = 'home') {
  audio(); if (playing && playing.where === where) return; stopRadio(); const out = ac.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(.5, ac.currentTime + 3); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; const dl = ac.createDelay(2), fb = ac.createGain(); dl.delayTime.value = .61; fb.gain.value = .46; out.connect(lp); lp.connect(master); lp.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(master);
  const S = SCALES[where] || SCALES.home; let on = true; const note = (f, t, len, g, type) => { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + len * .3); e.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(e); e.connect(out); o.start(t); o.stop(t + len + .1); };
  const loop = () => { if (!on) return; const t = ac.currentTime + .05; note(S[0] / 2, t, 9, .13, 'triangle'); note(pick(S.slice(1, 4)), t, 8, .06, 'sine'); note(S[2], t + .3, 8, .045, 'sine'); for (let i = 0; i < 4; i++) if (Math.random() < .62) note(pick(S) * (Math.random() < .4 ? 2 : 1), t + i * 1.6 + Math.random() * .4, 2.6, .05, 'sine'); playing.tm = setTimeout(loop, 6600); };
  playing = { where, stop() { on = false; clearTimeout(this.tm); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .6); setTimeout(() => { out.disconnect(); lp.disconnect(); dl.disconnect(); fb.disconnect(); }, 4000); } }; loop();
}
export function stopRadio() { if (playing) { playing.stop(); playing = null; } }
export function noise(kind) { // rain, sea, purr: returns a stop function
  audio(); const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = kind === 'rain' ? w : (l + .02 * w) / 1.02; d[i] = kind === 'rain' ? w * .35 : l * 3.2; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); s.buffer = b; s.loop = true; f.type = kind === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'rain' ? 1600 : kind === 'sea' ? 620 : 190; g.gain.value = 0; const top = kind === 'purr' ? .8 : kind === 'sea' ? .45 : .16; g.gain.linearRampToValueAtTime(top, ac.currentTime + 1.5);
  lfo.frequency.value = kind === 'purr' ? 25 : kind === 'sea' ? .11 : .3; lg.gain.value = kind === 'purr' ? .7 : kind === 'sea' ? .3 : .03; lfo.connect(lg); const am = ac.createGain(); am.gain.value = kind === 'purr' ? .6 : 1; lg.connect(am.gain); s.connect(f); f.connect(am); am.connect(g); g.connect(master); s.start(); lfo.start(); return () => { g.gain.setTargetAtTime(0, ac.currentTime, .4); setTimeout(() => { try { s.stop(); lfo.stop(); } catch {} }, 2000); };
}
export function chime(up = true) { buzz(up ? [12, 60, 18] : 30); if (!store.get('sound', true)) return; audio(); (up ? [523, 659, 784] : [392, 330]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + .7); o.connect(g); g.connect(master); o.start(t); o.stop(t + .8); }); }
