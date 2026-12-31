// Backstage: the owner's room. It opens with a second word, which only the script in the private sheet can check.
// Nothing private is in this file: without that word the script sends nothing.
import { EVENINGS, trying, tryEvening } from './guests.js';
import { $, $$, el, esc, athens, dayNo, today, niceDate, copy, toast, DATA, ownLoves, store } from './core.js';
import { QUESTIONS } from './content.js';
import { more } from './backstage-more.js';
import { guide } from './guide.js';
import { LIST } from './surprise-list.js';
import { isInk, unpack, perform } from './ink.js';

const api = () => (window.METRO && window.METRO.api) || '', KEY = 'backstage.word';
let word = '', D = null;
const box = k => { try { return window[k]; } catch { return null; } };
const saved = () => box('sessionStorage')?.getItem(KEY) || box('localStorage')?.getItem(KEY) || '';
const forget = () => { word = ''; box('sessionStorage')?.removeItem(KEY); box('localStorage')?.removeItem(KEY); };
const remember = long => { try { sessionStorage.setItem(KEY, word); if (long) localStorage.setItem(KEY, word); } catch { /* the word is asked again next time */ } };
const qOf = n => QUESTIONS[n % QUESTIONS.length], keyOf = n => new Date(n * 864e5).toISOString().slice(0, 10);

const SAY = {
  word: 'This is not the word.', wait: 'Too many wrong words. Wait ten minutes, then try again.', 'no word yet': 'There is no private word yet. Write one of at least 6 letters in the Settings tab of the sheet, next to “my private word”.',
  'same word': 'Your private word must be different from his word. Change it in the Settings tab.', moved: 'The sheet was changed meanwhile. I loaded it again. Please try once more.', busy: 'The sheet is busy. Try again in a moment.', full: 'This tab of the sheet is full.', 'not here': 'This picture is not in the list any more.', 'no preview yet': 'Google has no small copy of this picture yet.', unknown: 'The sheet has an older script. Paste the new one and make a new version of the web app.', offline: 'No answer from the sheet. Check the internet and try again.'
};
async function ask(act, o = {}) {
  if (!api()) return demo(act, o);
  try { const r = await fetch(api(), { method: 'POST', body: JSON.stringify({ ...o, mine: true, k: word, act }) }); return await r.json(); } catch { return { error: 'offline' }; }
}
const why = r => r.said && r.error === 'failed' ? r.said : SAY[r.error] || 'This did not work. Try again.';

/* ---------- what can be written, and how it is explained ---------- */
const F = { text: ['Text', 'area'], date: ['Day', 'date'], title: ['Title', 'text'], loud: ['With a comet over the city', 'check'], part: ['Part', 'fixed'], done: ['Done', 'check'] };
const LISTS = {
  Hugs: ['Hug lines', 'One of these can open when he presses “Hug me”.', ['text'], 'You did enough today.'],
  Daily: ['Lines of the day', 'He sees one line a day. With a day, it opens on that day. Without a day, it takes its turn.', ['text', 'date'], 'Good morning, professor.'],
  Letters: ['Letters', 'They wait in the Letters room, sealed. The title says when to open them. With a day, a letter stays hidden until that day.', ['title', 'text', 'date'], 'Open when Monday is too long'],
  'Big days': ['Special days', 'On that day, the title welcomes him. It comes back every year.', ['date', 'title', 'loud'], 'His birthday'],
  Comic: ['Comic', 'Each folder inside “Comic” is one part. A part stays hidden until its day. No day means hidden.', ['part', 'title', 'date'], 'Title of this part'],
  Wishes: ['Ideas for changes', 'Write here what you want to add, remove or change in WondeRioLand. Then copy the list and send it to Claude.', ['text', 'done'], 'I would like…'],
};
const ALBUM = { us: 'Us', rio: 'Rio', paris: 'Paris', duo: 'Bubu Dudu', pop: 'Pop Culture', comic: 'Comic' };
const SENT = { hug: 'Needed a hug', heart: 'Kept something', answer: 'Answered', lamp: 'His lamp', light: 'His light', night: 'Good night', reply: 'Wrote back' };

/* ---------- a rehearsal, while there is no sheet yet ---------- */
let S = null;
async function demo(act, o) {
  if (!S) {
    const P = await fetch('photos.json').then(r => r.json()).catch(() => []);
    S = { pics: P.map((p, i) => ({ id: p.src, album: p.album, date: '', caption: '', story: '', star: false, hide: false, place: '', file: p.src.split('/').pop(), folder: '', i })), now: { light: 'on', colour: '#ff9db0', line: '', song: '' }, lists: Object.fromEntries(Object.keys(LISTS).concat('Answers', 'Surprises', 'Favorites').map(k => [k, []])) };
    S.lists.Hugs = [{ text: 'An example line. Change it or remove it.', line: 2 }]; S.lists.Comic = [{ part: 'Part 1', title: '', date: '', line: 2 }];
  }
  const num = t => S.lists[t].forEach((r, i) => r.line = i + 2), L = S.lists[o.tab], at = L ? L.findIndex(r => r.line === o.line) : -1, copyOf = x => JSON.parse(JSON.stringify(x));
  if (act === 'add') { const row = { ...o.row }; if (o.tab === 'Surprises') { row.id = 'demo-' + Date.now(); if (!row.date) { row.date = today(); row.time = athens().hm; } } L.push(row); num(o.tab); } if (act === 'change') Object.assign(L[at], o.row); if (act === 'remove') { L.splice(at, 1); num(o.tab); }
  if (o.tab === 'Surprises') DATA.surprises = copyOf(L).filter(x => `${x.date} ${x.time}` <= `${today()} ${athens().hm}`); // in the rehearsal the parcel really comes, on this device only
  if (o.tab === 'Favorites') { DATA.mine = copyOf(L); if (DATA.loves.length) ownLoves(DATA.mine); }
  if (L) return { ok: true, list: copyOf(L) };
  if (act === 'now') { Object.assign(S.now, o.row); return { ok: true, now: { ...S.now } }; }
  if (act === 'mark') { Object.assign(S.pics.find(p => p.id === o.id), o.row); if (o.row.place) Object.assign(DATA.photos.find(p => p.src === o.id) || {}, { place: o.row.place }); return { ok: true }; }
  if (act === 'pictures') { const l = S.pics.filter(p => p.album === o.album && p.hide === !!o.hidden); return { all: l.length, from: 0, list: copyOf(l) }; }
  if (act === 'find') return { said: 'Rehearsal: with the real sheet, this looks into your Drive folders now.' };
  if (act === 'test') return { said: 'Rehearsal: with the real sheet, this tries your big and iPhone pictures.' };
  if (act === 'unlock') return { ok: true };
  const albums = {}; for (const p of S.pics) { const a = albums[p.album] ||= { all: 0, shown: 0, hidden: 0, gone: 0, star: 0, waiting: 0 }; a.all++; a[p.hide ? 'hidden' : 'shown']++; if (p.star) a.star++; }
  const t = `${today()} 08:10`, n = dayNo();
  return { time: `${today()} ${athens().hm}`, now: { ...S.now }, lists: copyOf(S.lists), albums, day: {}, sentAll: 3, sent: [{ time: t, type: 'answer', text: `${qOf(n)} → An example answer.` }, { time: t, type: 'lamp', text: '#ffc27a' }, { time: `${keyOf(n - 1)} 21:40`, type: 'hug', text: '' }], last: null, folder: false, hourly: false, word: false, waiting: false, demo: true };
}

/* ---------- the room ---------- */
export async function backstage(onLeave) {
  if ($('#backstage')) return;
  const n = el(`<section id="backstage" role="dialog" aria-label="Backstage" tabindex="-1"><header><div><h1>Backstage</h1><p>Only for you</p></div><button class="btn g" type="button" data-out>Leave</button></header><nav aria-label="Backstage" hidden></nav><div class="bs"></div></section>`);
  document.body.append(n); n.focus({ preventScroll: true }); const B = $('.bs', n), N = $('nav', n), pics = new Map(); let tab = 'today', list = 'Hugs', album = 'us', hidden = false, from = 0, edit = null, said = '', busy = false, page = null, some = null;
  const TABS = { today: 'Today', surprise: 'Surprise', loves: 'Loves', write: 'Write', pictures: 'Pictures', checks: 'Checks', guide: 'Guide' };
  const quit = () => { n.remove(); if (location.hash === '#backstage') history.replaceState(null, '', location.pathname + location.search); onLeave && onLeave(); };
  $('[data-out]', n).onclick = quit; n.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); if (edit) { edit = null; draw(); } else quit(); } });

  const door = msg => {
    N.hidden = true; B.innerHTML = `<form class="gate"><h2>Your private word</h2><p>His word does not open this room.</p><label class="f">Private word<input type="password" autocomplete="off" required></label><label class="ck"><input type="checkbox"> This is my own device. It stays open, and a small key appears next to the clock.</label><button class="btn">Open</button><p role="alert">${esc(msg || '')}</p></form>`;
    const f = $('form', B); $('input', f).focus();
    f.onsubmit = async e => { e.preventDefault(); word = $('input', f).value.trim(); const b = $('.btn', f); b.disabled = true; b.textContent = 'Opening…'; const r = await ask('look'); if (r.error) { word = ''; return door(why(r)); } const own = $('[type=checkbox]', f).checked; remember(own); if (own) { store.set('guest', true); window.metro?.owner?.(); } D = r; draw(); };
  };
  const load = async () => { const r = await ask('look'); if (r.error) { if (['word', 'wait', 'no word yet', 'same word'].includes(r.error)) { forget(); door(why(r)); } else { B.innerHTML = `<p class="empty">${esc(why(r))}</p><button class="btn" type="button" data-again>Try again</button>`; } return false; } D = r; return true; };
  /* every change goes to the sheet first; the page shows it only when the sheet said yes */
  const send = async (act, o, ok) => {
    if (busy) return null; busy = true; n.classList.add('busy'); const r = await ask(act, o); busy = false; n.classList.remove('busy');
    if (r.error) { toast(why(r)); if (r.error === 'moved' && await load()) { edit = null; draw(); } return null; }
    if (r.list && o.tab) D.lists[o.tab] = r.list; if (r.now) D.now = r.now; if (ok) toast(ok); return r;
  };

  const M = more({ B, D: () => D, send, ask, src: p => src(p), draw: k => draw(k), root: n, ALBUM });
  const V = {
    surprise: M.surprises, loves: M.loves,
    today() {
      const w = D.now, on = /^(on|yes|1|true)$/i.test(w.light || ''), k = dayNo(), mine = D.lists.Answers.find(a => a.date === keyOf(k)), his = D.sent.find(m => m.type === 'answer' && m.time.startsWith(keyOf(k)) && m.text.startsWith(qOf(k)));
      const msg = m => { if (m === his && !mine) return 'He answered today’s question. Write yours, then his opens.'; if (m.type === 'lamp') return m.text === 'off' ? 'Turned his lamp off' : 'Turned his lamp on'; if (m.type === 'heart') return 'Kept something he likes'; if (m.type === 'hug') return 'He needed a hug'; if (isInk(m.text)) return 'He sent you a drawing'; return m.text; };
      const show = m => isInk(m.text) ? `<button class="btn g" type="button" data-ink="${D.sent.indexOf(m)}">See it draw itself</button>` : esc(msg(m)).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
      B.innerHTML = `<div class="two"><section class="card"><h2>Your light</h2><p>He sees it in “Two Windows”.</p><button class="sw" type="button" role="switch" aria-checked="${on}" data-light>${on ? 'Your light is on' : 'Your light is off'}</button>
          <form data-now><label class="f">Colour<input type="color" name="colour" value="${/^#[0-9a-f]{6}$/i.test(w.colour) ? w.colour : '#ff9db0'}"></label><label class="f">A line for him<input name="line" maxlength="300" value="${esc(w.line)}"></label><label class="f">The song you are hearing<input name="song" maxlength="200" value="${esc(w.song)}"></label><button class="btn">Save</button></form></section>
        <section class="card"><h2>Question of the day</h2><p class="q">${esc(qOf(k))}</p>${mine ? `<p><b>You</b><br>${esc(mine.text)}</p>${his ? `<p><b>He</b><br>${esc(his.text.slice(qOf(k).length).replace(/^\s*→\s*/, ''))}</p>` : '<p class="note">He has not answered yet.</p>'}` : `<form data-answer><label class="f">Your answer<textarea name="text" required maxlength="2000"></textarea></label><button class="btn">Send it</button></form>`}</section></div>
        <section class="card"><h2>Special evenings</h2><p>Try one before he sees it. It runs only on this device, and nothing is counted.</p><ul class="log">${EVENINGS.map(e => `<li><time>${esc(new Date(e.from).toLocaleString('en-GB', { timeZone: 'Europe/Athens', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))}, until ${esc(new Date(e.to).toLocaleTimeString('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit' }))}</time><b>${esc(e.title)}</b><span>${e.ready ? `<button class="btn" type="button" data-try="${e.id}">Try it now</button>` : 'Not ready yet'}</span></li>`).join('')}</ul>${trying() ? '<button class="btn g" type="button" data-try="">Stop trying</button>' : ''}</section>
        <section class="card"><h2>What he sent</h2>${D.sent.length ? `<ul class="log">${D.sent.slice(0, 40).map(m => `<li><time>${esc(when(m.time))}</time><b>${esc(SENT[m.type] || m.type)}</b><span>${show(m)}</span></li>`).join('')}</ul>${D.full ? '<p>The “From Bubu” tab is full. Delete old lines in the sheet.</p>' : ''}` : '<p class="empty">Nothing yet. His hugs, answers and lights appear here.</p>'}</section>`;
    },
    write() {
      const [name, help, cols, ex] = LISTS[list], L = D.lists[list], add = list !== 'Comic', open = list === 'Wishes' && L.some(r => !r.done);
      const field = (c, r) => { const [lab, kind] = F[c], v = r[c] || ''; return kind === 'area' ? `<label class="f">${lab}<textarea name="${c}" required maxlength="8000" placeholder="${list === 'Letters' ? '' : esc(ex)}">${esc(v)}</textarea></label>` : kind === 'fixed' ? `<p><b>${esc(v)}</b></p>` : kind === 'check' ? `<label class="ck"><input type="checkbox" name="${c}" ${v ? 'checked' : ''}> ${lab}</label>` : `<label class="f">${lab}${kind === 'date' && list !== 'Big days' ? ' (not needed)' : ''}<input type="${kind}" name="${c}" maxlength="300" value="${esc(v)}" ${kind === 'text' ? `placeholder="${esc(ex)}"` : ''} ${list === 'Big days' || (list === 'Letters' && c === 'title') ? 'required' : ''}></label>`; };
      const form = r => `<form class="card" data-line="${r ? r.line : ''}">${cols.filter(c => r || (c !== 'done')).map(c => field(c, r || {})).join('')}<div class="row"><button class="btn">${r ? 'Save' : 'Add'}</button>${r ? '<button class="btn g" type="button" data-stop>Cancel</button>' : ''}</div></form>`;
      B.innerHTML = `<div class="chips slide">${Object.keys(LISTS).map(k => `<button class="chip" type="button" data-list="${k}" aria-pressed="${k === list}">${LISTS[k][0]}</button>`).join('')}</div><h2>${name}</h2><p class="lead">${help}</p>${add ? form() : ''}${open ? '<button class="btn g" type="button" data-copyw>Copy the open ideas</button>' : ''}
        <div class="lines">${[...L].reverse().map(r => edit === r.line ? form(r) : `<article class="card ln ${r.done ? 'dn' : ''}"><div>${r.date ? `<time>${esc(niceDate(r.date))}</time>` : list === 'Comic' ? '<time>Hidden, no day yet</time>' : ''}${r.part ? `<b>${esc(r.part)}</b>` : ''}${r.title ? `<b>${esc(r.title)}</b>` : ''}${r.text ? `<p>${esc(r.text)}</p>` : ''}</div><div class="row"><button class="btn g" type="button" data-edit="${r.line}">Change</button>${add ? `<button class="btn g" type="button" data-del="${r.line}">Remove</button>` : ''}</div></article>`).join('') || `<p class="empty">${list === 'Comic' ? 'No comic parts yet. Make a folder inside “Comic” in Drive.' : 'Nothing here yet.'}</p>`}</div>`;
    },
    pictures() {
      const A = Object.keys(ALBUM).filter(a => a !== 'comic' || D.albums.comic);
      B.innerHTML = `<div class="chips slide">${A.map(a => `<button class="chip" type="button" data-album="${a}" aria-pressed="${a === album}">${ALBUM[a]} ${D.albums[a] ? D.albums[a][hidden ? 'hidden' : 'shown'] + (hidden ? 0 : D.albums[a].waiting) : 0}</button>`).join('')}</div><label class="ck"><input type="checkbox" data-hidden ${hidden ? 'checked' : ''}> Show the hidden ones</label><div class="row" style="margin-top:8px"><button class="btn g" type="button" data-some>${some ? 'Stop choosing' : 'Choose several'}</button><button class="btn g" type="button" data-allfx>All picture effects</button>${some ? '<button class="btn" type="button" data-them disabled>Tap the pictures</button>' : ''}</div><div class="pics" aria-busy="true"><p class="empty">Loading…</p></div>`; grid();
    },
    checks() {
      const c = (ok, yes, no) => `<li class="${ok ? 'ok' : 'no'}"><b>${ok ? 'Good' : 'To do'}</b><span>${ok ? yes : no}</span></li>`, shown = Object.values(D.albums).reduce((s, a) => s + a.shown, 0), L = D.lists;
      B.innerHTML = `<section class="card"><h2>Does everything work?</h2>${D.demo ? '<p class="lead">This is a rehearsal. The real answers come when your Google Sheet is connected.</p>' : ''}<ul class="ck2">
        ${c(D.word, 'His secret word is set.', 'Write a secret word for him in the Settings tab. At least 6 letters.')}${c(D.folder, 'The picture folder is linked.', 'Put the link of your app folder in the Settings tab.')}${c(D.hourly, 'New pictures are looked for every hour.', 'Run “setup” once in the script.')}
        ${c(shown > 0, `${shown} pictures are ready for him.`, 'No pictures yet. Add some to the folders in Drive.')}${c(D.albums.duo?.shown, 'Bubu Dudu pictures are in.', 'Add pictures to the “Bubu Dudu” folder.')}${c(L.Hugs.length > 5, `${L.Hugs.length} hug lines are yours.`, `You have ${L.Hugs.length} hug lines. With 6 or more they do not repeat so soon.`)}${c(L.Daily.length > 0, `${L.Daily.length} lines of the day are yours.`, 'No lines of the day from you yet. He sees the app’s own lines.')}${c(!D.waiting, 'His door is open.', 'Too many wrong words. His door is closed for some minutes.')}</ul>
        ${D.last ? `<p class="note">Last look into the folders: ${esc(when(D.last.time))}. ${esc(D.last.said)}</p>` : ''}</section>
        <section class="card"><h2>Do it now</h2><div class="row"><button class="btn" type="button" data-do="find">Look for new pictures</button><button class="btn g" type="button" data-do="test">Test big and iPhone pictures</button><button class="btn g" type="button" data-do="unlock">Open his door again</button><button class="btn g" type="button" data-do="fresh">Check everything again</button></div><p role="status" class="said">${esc(said)}</p></section>
        <section class="card"><h2>This device</h2><button class="sw" type="button" role="switch" aria-checked="${store.get('guest', false)}" data-guest>This is my device</button><p>When it is on, you can try everything in WondeRioLand here. Your hugs, lamps, answers and opened parcels do not count as his. The Studio is closed here, because it is only his. Never turn it on on his phone: his Studio would be closed for him too, until you turn it off.</p><p style="margin-top:18px">Close this room and forget the private word here.</p><button class="btn g" type="button" data-forget>Forget the word</button></section>`;
    },
    guide() { guide(B, { onTab: (t, l) => { tab = t; if (l) list = l; edit = null; some = null; from = 0; draw(); }, onRoom: id => { quit(); location.hash = id; } }); }
  };
  const when = t => { const [d, h] = String(t).split(' '); return (d === today() ? 'Today' : d === keyOf(dayNo() - 1) ? 'Yesterday' : /^\d{4}-\d\d-\d\d$/.test(d) ? niceDate(d) : d) + (h ? ', ' + h : ''); };
  const draw = keep => { const y = B.scrollTop; N.hidden = false; N.innerHTML = Object.entries(TABS).map(([k, t]) => `<button type="button" data-tab="${k}" aria-current="${k === tab}">${t}</button>`).join(''); $('[aria-current=true]', N)?.scrollIntoView({ block: 'nearest', inline: 'center' }); V[tab](); B.scrollTop = keep ? y : 0; };

  /* ---------- pictures ---------- */
  const src = p => { if (!api()) return Promise.resolve(p.id); if (!pics.has(p.id)) pics.set(p.id, ask('picture', { id: p.id }).then(r => { if (!r.data) { pics.delete(p.id); throw r; } return `data:${r.type};base64,${r.data}`; })); return pics.get(p.id); };
  let queue = [], going = 0; const next = () => { while (going < 3 && queue.length) { const [i, p] = queue.shift(); if (!i.isConnected) continue; going++; src(p).then(s => i.src = s).catch(() => i.classList.add('missing')).finally(() => { going--; next(); }); } };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); queue.push([e.target, e.target.pic]); next(); } }), { rootMargin: '200px' });
  async function grid() {
    const a = album, h = hidden, r = await ask('pictures', { album: a, from, hidden: h }), g = $('.pics', B); if (!g || a !== album || h !== hidden || tab !== 'pictures') return; g.removeAttribute('aria-busy');
    if (r.error) { g.innerHTML = `<p class="empty">${esc(why(r))}</p>`; return; } page = r; g.innerHTML = r.list.length ? '' : `<p class="empty">${h ? 'Nothing is hidden here.' : 'No pictures here yet. Add them to the folder in Drive.'}</p>`;
    r.list.forEach(p => { const b = el(`<button type="button" class="pc" aria-label="${esc(p.caption || p.file || 'Picture')}"><img alt="" draggable="false">${p.star ? '<i aria-hidden="true">★</i>' : ''}${p.place ? `<em>${esc(p.place.split('@')[0])}</em>` : ''}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</button>`), i = $('img', b); i.pic = p; seen.observe(i); b.onclick = () => { if (!some) return sheet(p); if (some.has(p.id)) some.delete(p.id); else some.set(p.id, p); b.setAttribute('aria-pressed', some.has(p.id)); const t = $('[data-them]', B); t.disabled = !some.size; t.textContent = some.size ? `Change them (${some.size})` : 'Tap the pictures'; }; if (some) b.setAttribute('aria-pressed', some.has(p.id)); g.append(b); });
    if (r.all > 40) g.append(el(`<div class="row more">${from ? '<button class="btn g" type="button" data-pg="-1">Newer</button>' : ''}<span>${from + 1} to ${Math.min(r.all, from + 40)} of ${r.all}</span>${from + 40 < r.all ? '<button class="btn g" type="button" data-pg="1">Older</button>' : ''}</div>`));
  }
  function sheet(p) {
    const s = el(`<div class="psheet" role="dialog" aria-label="Picture"><form class="card"><img alt="${esc(p.caption || p.file)}"><p class="note">${esc([p.folder, p.file].filter(Boolean).join(' / '))}</p><label class="f">Caption<input name="caption" maxlength="300" value="${esc(p.caption)}"></label><label class="f">Story<textarea name="story" maxlength="4000">${esc(p.story)}</textarea></label><label class="f">Day<input type="date" name="date" value="${esc(p.date)}"></label>${['us', 'rio', 'paris'].includes(p.album) ? M.placeField(p.place) : ''}<label class="ck"><input type="checkbox" name="star" ${p.star ? 'checked' : ''}> One of the best</label><div class="row"><button class="btn">Save</button><button class="btn g" type="button" data-h>${p.hide ? 'Show it to him' : 'Hide it'}</button><button class="btn g" type="button" data-c>Close</button></div>${p.hide || p.album === 'comic' ? '' : `<h3>Show it to him with an effect</h3><p class="note">Tap one. You add your words, see it first, and send it now or on a day.</p><div class="fxs">${LIST.filter(x => x[7] === 'photo').map(x => `<button type="button" data-fx="${x[0]}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span></button>`).join('')}</div>`}</form></div>`), f = $('form', s);
    src(p).then(u => $('img', s).src = u).catch(() => $('img', s).classList.add('missing')); n.append(s); $('.btn:not(.g)', s).focus({ preventScroll: true });
    const save = async (row, ok) => { if (!await send('mark', { id: p.id, row }, ok)) return; if ('hide' in row) { const a = D.albums[p.album]; a.hidden += row.hide ? 1 : -1; a.shown += row.hide ? -1 : 1; } Object.assign(p, row); s.remove(); draw(true); };
    const place = f.elements.place ? M.placeForm(f, p.place) : async () => undefined;
    f.onsubmit = async e => { e.preventDefault(); const q = await place(); if (q === null) return; save({ ...(q === undefined ? {} : { place: q }), caption: f.caption.value.trim(), story: f.story.value.trim(), date: f.date.value, star: f.star.checked }, 'Saved'); };
    s.onclick = e => { const fx = e.target.closest('[data-fx]'); if (fx) { s.remove(); return M.compose(fx.dataset.fx, { extra: p.id, album: p.album }); } if (e.target === s || e.target.closest('[data-c]')) s.remove(); if (e.target.closest('[data-h]')) save({ hide: !p.hide }, p.hide ? 'He can see it again' : 'Hidden from him'); };
    s.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); s.remove(); } });
  }

  /* ---------- taps and forms ---------- */
  N.onclick = e => { const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; edit = null; some = null; from = 0; draw(); } };
  B.onsubmit = async e => {
    const f = e.target; if (f.matches('.gate')) return; e.preventDefault(); if (await M.submit(e)) return;
    if (f.matches('[data-now]')) { if (await send('now', { row: { colour: f.colour.value, line: f.line.value.trim(), song: f.song.value.trim() } }, 'Saved. He sees it now.')) draw(true); }
    else if (f.matches('[data-answer]')) { if (await send('add', { tab: 'Answers', row: { date: today(), text: f.text.value.trim() } }, 'Sent')) draw(true); }
    else if (f.matches('[data-line]')) {
      const row = {}; for (const c of LISTS[list][2]) { const i = f.elements[c]; if (i) row[c] = i.type === 'checkbox' ? (i.checked ? 'x' : '') : i.value.trim(); }
      const was = D.lists[list].find(r => r.line === +f.dataset.line); if (list === 'Wishes' && !was) row.date = today();
      if (await send(was ? 'change' : 'add', { tab: list, row, ...(was ? { line: was.line, was } : {}) }, was ? 'Saved' : 'Added')) { edit = null; draw(!!was); }
    }
  };
  B.onchange = e => { if (e.target.matches('[data-hidden]')) { hidden = e.target.checked; from = 0; draw(); } };
  B.oninput = e => M.input(e);
  B.onclick = async e => {
    const q = s => e.target.closest(s); let t; if (q('[data-allfx]')) { M.shelfOf('f'); tab = 'surprise'; some = null; return draw(); } M.click(e);
    if (q('[data-some]')) { some = some ? null : new Map(); draw(true); }
    if (q('[data-them]')) M.several([...some.values()], () => { some = null; draw(true); });
    if (q('[data-light]')) { const on = q('[data-light]').getAttribute('aria-checked') === 'true'; if (await send('now', { row: { light: on ? 'off' : 'on' } }, on ? 'Your light is off' : 'He sees your light')) draw(true); }
    if (t = q('[data-list]')) { list = t.dataset.list; edit = null; draw(); }
    if (t = q('[data-album]')) { album = t.dataset.album; from = 0; draw(); }
    if (t = q('[data-pg]')) { from = Math.max(0, from + 40 * t.dataset.pg); draw(); }
    if (t = q('[data-edit]')) { edit = +t.dataset.edit; draw(true); $(`form[data-line="${edit}"] :is(textarea,input)`, B)?.focus(); }
    if (q('[data-stop]')) { edit = null; draw(true); }
    if (t = q('[data-del]')) { const was = D.lists[list].find(r => r.line === +t.dataset.del), tb = list; if (await send('remove', { tab: tb, line: was.line, was })) { draw(true); const { line, ...row } = was; toast('Removed', async () => { if (await send('add', { tab: tb, row }, 'It is back')) draw(true); }); } }
    if (q('[data-copyw]')) copy('Ideas for WondeRioLand:\n' + D.lists.Wishes.filter(r => !r.done).map(r => '- ' + r.text).join('\n'));
    if (t = q('[data-do]')) { const k = t.dataset.do; said = k === 'find' ? 'Looking. This can take one minute.' : 'One moment.'; $('.said', B).textContent = said; const r = k === 'fresh' ? { said: 'Checked again.' } : await send(k); said = r ? r.said || 'His door is open.' : ''; if (await load() && tab === 'checks') draw(true); }
    if (t = q('[data-ink]')) { const s = el('<div class="psheet" role="dialog" aria-label="His drawing"><div class="card"><canvas style="width:100%;border-radius:14px"></canvas><div class="row"><button class="btn" type="button" data-r>Again</button><button class="btn g" type="button" data-c>Close</button></div></div></div>'), d = unpack(D.sent[+t.dataset.ink].text); n.append(s); let off = perform($('canvas', s), d); s.onclick = e => { if (e.target === s || e.target.closest('[data-c]')) { off(); s.remove(); } if (e.target.closest('[data-r]')) { off(); off = perform($('canvas', s), d); } }; }
    if (t = q('[data-try]')) { const id = t.dataset.try; if (!id) { tryEvening(null); return draw(true); } quit(); setTimeout(() => tryEvening(id), 500); return; }
    if (t = q('[data-guest]')) { const on = !store.get('guest', false); store.set('guest', on); window.metro?.owner?.(); t.setAttribute('aria-checked', on); toast(on ? 'What you tap here does not count as his' : 'What is tapped here counts as his'); }
    if (q('[data-forget]')) { forget(); D = null; quit(); toast('The word is forgotten on this device'); }
    if (q('[data-again]')) { B.innerHTML = '<p class="empty">Opening…</p>'; if (await load()) draw(); }
  };

  word = saved(); if (api() && !word) return door(); B.innerHTML = '<p class="empty">Opening…</p>'; if (await load()) draw();
}
