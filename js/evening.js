// A special evening: the opening, the programme, and the parts. It works when he comes at six and also when he comes at eleven: the parts that are open wait for him.
import { $, el, esc, store, calm, buzz, chime, toast, DATA } from './core.js';
import { evening, fill, trying, EVENINGS } from './guests.js';
import { tune } from './enter.js';

let hooks = null, busy = false;
const parts = async id => (await import('./nanny.js')).PARTS, rehearsal = {}, seen = id => trying() ? rehearsal[id] ||= [] : store.get('eve-' + id, []), mark = (id, p) => { const l = seen(id); if (trying()) { l.push(p); return; } if (!l.includes(p)) store.set('eve-' + id, [...l, p]); };
/* when a part opens. An hour that is earlier than the start belongs to the day after */
const DAY = 864e5, opens = (e, p) => { const m = Date.parse(e.from), t = Date.parse(`${e.from.slice(0, 10)}T${p.at}:00+02:00`); return t < m ? t + DAY : t; }, open = (e, p) => trying() || Date.now() >= opens(e, p);

/* ---------- the opening of the ladies: a door, too many suitcases, and hair ---------- */
const CASE = (x, y, w, h, c, d, i, sp = '') => `<g class="cs" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${sp || c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="none" stroke="${d}" stroke-width="5"/><path d="M${x + w * .38} ${y}v-9h${w * .24}v9M${x + w * .22} ${y}v${h}M${x + w * .78} ${y}v${h}" fill="none" stroke="${d}" stroke-width="5"/></g>`;
const LADY = `<g class="lady"><g fill="#2f1b17"><circle cx="225" cy="112" r="58"/><circle cx="176" cy="126" r="34"/><circle cx="274" cy="126" r="34"/><circle cx="160" cy="166" r="32"/><circle cx="290" cy="166" r="32"/><circle cx="158" cy="206" r="28"/><circle cx="292" cy="206" r="28"/><circle cx="186" cy="82" r="30"/><circle cx="264" cy="82" r="30"/><circle cx="225" cy="66" r="32"/><circle cx="178" cy="232" r="20"/><circle cx="272" cy="232" r="20"/></g><path d="M190 132c0-30 16-44 35-44s36 14 36 44c0 34-14 56-36 56s-35-22-35-56z" fill="#f3cdb2"/><path d="M184 130c2-34 22-52 46-50 24 0 40 18 40 48-14-4-26-14-32-28-10 16-30 26-54 30z" fill="#4b2f28"/><path d="M172 104c14-34 34-44 54-44s40 10 52 44" fill="none" stroke="url(#leo)" stroke-width="15" stroke-linecap="round"/><path d="M203 128q8-7 16 0M233 128q8-7 16 0" stroke="#22171a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M196 117q10-7 20-2M236 115q10-5 20 2" stroke="#22171a" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M211 160q7-6 14-2 8-4 15 2-14 16-29 0z" fill="#d3122e"/><circle cx="184" cy="158" r="8" fill="none" stroke="#f4cf6a" stroke-width="4"/><circle cx="268" cy="158" r="8" fill="none" stroke="#f4cf6a" stroke-width="4"/><path d="M150 330c0-70 20-104 50-116h50c30 12 52 46 52 116z" fill="url(#leo)"/><path d="M207 206h37l-6 42h-26z" fill="#1a1518"/></g>`;
function curtain(e) {
  return new Promise(done => {
    const n = el(`<div id="opening" class="nn" role="dialog" aria-label="${esc(e.title)}"><svg viewBox="0 0 450 430" aria-hidden="true"><defs><pattern id="leo" width="34" height="30" patternUnits="userSpaceOnUse"><rect width="34" height="30" fill="#dfa94e"/><path d="M6 6q6-5 9 1t-5 6q-6 0-4-7zM22 16q7-4 9 2t-6 6-3-8zM8 22q4-3 6 1t-4 4z" fill="#5a3014"/></pattern></defs><circle class="sun" cx="225" cy="190" r="170" fill="#ffd9e6"/>${LADY}${CASE(60, 318, 150, 92, '', '#5a3014', 0, 'url(#leo)')}${CASE(222, 330, 168, 80, '#2f8f96', '#17474d', 1)}${CASE(84, 248, 112, 62, '#ff8fc0', '#a8336f', 2)}${CASE(244, 262, 128, 60, '', '#5a3014', 3, 'url(#leo)')}${CASE(20, 352, 40, 58, '#7a3fb0', '#3f1d63', 4)}${CASE(392, 340, 44, 70, '#e9c23f', '#8a6a14', 5)}</svg><div class="ttl"><span>Tonight in WondeRioLand</span><h1>${esc(fill(e.title))}</h1><p>From eight until one, through midnight</p></div><button class="btn" type="button">Let them in</button></div>`);
    let out = false; const go = () => { if (out) return; out = true; n.classList.add('bye'); setTimeout(() => { n.remove(); done(); }, calm ? 0 : 700); }; $('.btn', n).onclick = () => { buzz([12, 40, 12]); go(); }; document.body.append(n); requestAnimationFrame(() => n.classList.add('on')); $('.btn', n).focus({ preventScroll: true });
    // a small tune of our own, brass and a little cheeky
    try { const G = [392, 0, 466, 494, 0, 587, 494, 392, 440, 0, 466, 494, 659, 0, 587]; if (navigator.userActivation?.hasBeenActive) { tune(G, .15, 'triangle', .12); tune([196, 0, 0, 147, 0, 0, 196, 0, 0, 220, 0, 0, 147, 0, 196], .15, 'sawtooth', .035); } } catch {}
  });
}

/* ---------- the programme: the big parts, and the little scenes that are open ---------- */
const sorted = (e, L) => [...L].sort((a, b) => opens(e, a) - opens(e, b));
async function programme(e) {
  const qs = (await import('./quiz-show.js')).state(); $('.pop')?.remove(); const L = sorted(e, await parts(e.id)), S = seen(e.id), now = Date.now() < Date.parse(e.to) || trying(), big = L.filter(q => !q.small), little = L.filter(q => q.small && open(e, q)), next = L.find(q => q.small && !open(e, q)), night = big.find(q => q.night && open(e, q) && !S.includes(q.id) && !trying()), n = night || big.find(q => open(e, q) && !S.includes(q.id)) || null;
  const fresh = trying() || night ? null : little.filter(q => !S.includes(q.id) && now).at(-1), row = q => `<li><button type="button" data-p="${q.id}" ${open(e, q) ? '' : 'disabled'} class="${S.includes(q.id) ? 'sn' : ''} ${q === (fresh && !night ? fresh : n) ? 'nx' : ''}"><time>${q.at}</time><b>${esc(fill(q.title))}</b><span>${open(e, q) ? esc(fill(q.what)) : `Opens at ${q.at}`}</span></button></li>`;
  const p = el(`<div class="pop fnd eve" role="dialog" aria-label="${esc(e.title)}"><button class="ic" type="button" data-x aria-label="Close">✕</button><span class="note">${now ? 'Tonight, until one' : 'That evening'}</span><h3>${esc(fill(e.title))}</h3><button class="nqz" type="button" data-quiz><b>The big quiz</b><span>${qs ? qs.done >= qs.all ? 'See the winner, or play again' : `Go on at question ${qs.done + 1} of ${qs.all}` : '100 questions for Bubu and Dudu, one each in turn'}</span></button>${trying() ? `<p class="note">Pictures for midnight: ${DATA.wish.length} found</p>` : ''}${fresh && !night ? `<p class="note">Happening now</p><ol>${row(fresh)}</ol><p class="note">The programme</p>` : ''}<ol>${big.map(row).join('')}</ol><h4>Here and there</h4>${little.length ? `<ol>${little.filter(q => q !== fresh).map(row).join('')}</ol>` : ''}${next ? `<p class="note">Something small happens at ${next.at}.</p>` : ''}<div class="row"><button class="btn g" type="button" data-cards>Postcards</button></div></div>`);
  p.onclick = ev => { if (ev.target.closest('[data-x]')) return p.remove(); if (ev.target.closest('[data-quiz]')) { p.remove(); return void quiz(e); } if (ev.target.closest('[data-cards]')) return void import('./postcard.js').then(m => m.album()); const b = ev.target.closest('[data-p]'); if (b) { p.remove(); run(e, L.find(q => q.id === b.dataset.p)); } }; document.body.append(p);
}
async function run(e, q) {
  if (busy) return; busy = true; document.body.classList.add('evb');
  try { const W = await hooks.walkers(), { perform } = await import('./stage.js'); await hooks.clear(); const ok = await perform(q, { city: hooks.city(), walkers: W, hide: v => document.body.classList.toggle('playing', v) }); if (ok) mark(e.id, q.id); busy = false; hooks.home(); refresh?.(); if (ok && !q.small) programme(e); else if (ok) toast('There is more in the programme'); } finally { busy = false; document.body.classList.remove('evb'); }
}
/* the quiz lies over the land. When it is over, the ending is played outside like a part */
const quiz = async e => { if (busy) return; const m = await import('./quiz-show.js'); m.open(P => run(e, m.ending(P)), v => hooks.city()?.active(!v)); };
export const again = async id => { const e = EVENINGS.find(q => q.id === id); programme(e); };

/* ---------- small talk: the ladies walk with somebody, and one hears them ---------- */
let chatting = false;
async function chat() {
  if (chatting || busy || document.hidden || document.body.matches('.st,.ins,.playing,.quizzing')) return; const W = await hooks.walkers(), { CHAT } = await import('./nanny.js'), lab = id => [...document.querySelectorAll('#labels .lab.on')].find(n => n.dataset.id === id), pairs = [];
  for (const [id, w] of W?.mates || []) if (w && lab('v-' + id)) CHAT.forEach(c => { if (c[0] === id && c[2] === w && lab(w)) pairs.push(c); }); if (!pairs.length) return; chatting = true;
  const say = (id, t) => { const l = lab(id); if (!l) return; $('.bub', l)?.remove(); const b = el(`<span class="bub">${esc(fill(t))}</span>`); l.append(b); setTimeout(() => b.remove(), 3600); }; const [a, t, b, u] = pairs[Math.floor(Math.random() * pairs.length)]; say('v-' + a, t); setTimeout(() => say(b, u), 2100); setTimeout(() => { chatting = false; }, 6500);
}

/* ---------- the small sign on the first screen ---------- */
let refresh = null;
export function createEvening(h) {
  hooks = h; let cur = null, sign = null, told = null, call = null, called = false;
  /* what the sign says: the newest thing that is open and not seen yet */
  refresh = async () => { const e = evening(); if (!e || !sign) return; const S = seen(e.id), L = sorted(e, await parts(e.id)).filter(q => open(e, q)), n = trying() ? null : L.filter(q => !S.includes(q.id)).at(-1), t = $('span', sign); if (!t) return; t.innerHTML = `<small>${n ? 'Happening now' : 'Tonight'}</small>${esc(fill(n ? n.title : e.title))}`; if (n && told && !told.includes(n.id) && !busy && !document.body.matches('.st,.ins,.playing,.quizzing')) toast(`${fill(n.title)}. Tap the sign to go there.`); told = [...(told || []), ...L.map(q => q.id)]; };
  const look = async first => {
    const e = evening(); if (e && !e.ready) return; if ((e?.id || null) === cur && !first) return void refresh(); cur = e?.id || null; sign?.remove(); sign = null; told = null; if (!e) return;
    sign = el(`<div id="tonight" class="${e.id}"><button type="button" data-go><i></i><span><small>Tonight</small>${esc(fill(e.title))}</span></button><button type="button" class="cam" data-cam aria-label="Take a postcard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></button><button type="button" class="qzb" data-quiz>The big quiz</button></div>`); sign.onclick = ev => { buzz(10); if (ev.target.closest('[data-cam]')) import('./postcard.js').then(m => m.take(hooks.city(), 'An evening in WondeRioLand')); else if (ev.target.closest('[data-quiz]')) quiz(e); else programme(e); }; document.body.append(sign); refresh();
    const k = `open-${e.id}-${e.from.slice(0, 10)}`; if (trying() || !store.get(k, false)) { if (!trying()) store.set(k, true); const c = curtain(e); await new Promise(r => setTimeout(r, 900)); await hooks.clear(); await c; chime(); if (toGo() > 0 && toGo() < 9e4 && !trying()) return; programme(e); }
  };
  /* midnight does not wait: one minute before, a call comes, wherever he is in the app. In the open land it begins by itself */
  const NIGHT = Date.parse('2027-01-01T00:00:00+02:00'), toGo = () => NIGHT - Date.now(), go = async () => { call?.remove(); call = null; called = true; const e = evening(); if (!e || e.id !== 'nanny') return; if ($('#nq')) { (await import('./quiz-show.js')).close(); toast('The quiz keeps your place. Midnight first.'); } if (busy) { $('.play [data-out]')?.click(); await new Promise(r => setTimeout(r, 700)); } $('#opening')?.remove(); run(e, (await parts(e.id)).find(q => q.night)); };
  setInterval(() => {
    const e = evening(), t = toGo(); if (e?.id !== 'nanny' || trying() || document.hidden || called) return; if (t > 6e4 || t < -3e5 || seen(e.id).includes('wishes')) { call?.remove(); call = null; return; } if ($('.play .cnt,.play .film')) { called = true; return; }
    if (!call) { call = el('<button id="midcall" type="button"><b></b><span>Everybody is waiting. Come and count with us.</span></button>'); call.onclick = () => { buzz(20); go(); }; document.body.append(call); chime(); } $('b', call).textContent = t > 0 ? `${Math.ceil(t / 1000)} seconds to midnight` : 'Happy New Year';
    if (t < 4e4 && t > 0 && !busy && !document.body.matches('.st,.ins') && !$('.win:not(.min)') && !$('#opening') && !$('#backstage')) go();
  }, 1000);
  setInterval(() => { if (cur) chat(); }, 5000);
  addEventListener('evening', () => { cur = null; look(true); }); setInterval(() => { if (!document.hidden && !busy) look(); }, 20000); look(true); return { look };
}
