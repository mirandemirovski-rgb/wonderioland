// Three districts: the Harbour (languages), Velvet Boulevard (going out), the Chocolate Quarter (comfort).
import { mic } from './dictate.js';
import { $, $$, esc, store, uid, rng, shuffle, today, dayNo, season, niceDate, toast, copy, audio, noise, chime, pal, img, popName, watchPop, DATA } from './core.js';
import * as C from './content.js';
import { ENGLISH_EASY } from './content-life.js';
import { GAMES } from './games.js';
import { room, lovesRoom, lightbox } from './kit.js';

/* ================= Harbour ================= */
const LANG = { en: 'English', el: 'Greek', it: 'Italian' };
room('words', 'harbour', 'Two Languages', 'Cards in Greek, English and Italian, and a translator', b => {
  const L = shuffle(C.TERMS, rng(today())); let i = 0, m = store.get('wm', 'en-el');
  const options = Object.entries(LANG).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  b.innerHTML = `<div class="split"><div><div class="chips">${['en-el', 'el-en', 'it-el', 'el-it'].map(k => `<button class="chip" type="button" data-m="${k}">${k.split('-').map(x => LANG[x]).join(' to ')}</button>`).join('')}</div><div data-card></div></div>
    <div class="panel"><h3>Translate a text</h3><label class="f">Text<textarea style="min-height:170px"></textarea></label><div class="g2" style="margin-top:10px"><label class="f">From<select data-from>${options}</select></label><label class="f">To<select data-to>${options}</select></label></div><div class="row" style="margin-top:12px"><a class="btn" data-deepl target="_blank" rel="noopener">Open in DeepL</a><a class="btn g" data-google target="_blank" rel="noopener">Google Translate</a></div><p class="note" style="margin-top:10px">Not for student papers or private data: the text goes to that website.</p></div></div>`;
  $('[data-to]', b).value = 'el';
  const card = () => {
    const [f, t] = m.split('-'), x = L[i], third = Object.keys(LANG).find(k => k !== f && k !== t);
    $$('[data-m]', b).forEach(c => c.setAttribute('aria-pressed', c.dataset.m === m));
    $('[data-card]', b).innerHTML = `<button class="flash" type="button" aria-label="Turn the card"><div><span lang="${f}">${esc(x[f])}<small lang="en">${LANG[f]}. Tap to turn</small></span><span lang="${t}">${esc(x[t])}<small>${LANG[third]}: ${esc(x[third])}</small></span></div></button><div class="row sp" style="margin-top:12px"><button class="btn g" type="button" data-say>Say it</button><span>${i + 1} of ${L.length}</span><button class="btn" type="button" data-next>Next</button></div>`;
  };
  const links = () => {
    const t = encodeURIComponent($('textarea', b).value.slice(0, 1800)), f = $('[data-from]', b).value, o = $('[data-to]', b).value;
    $('[data-deepl]', b).href = `https://www.deepl.com/translator#${f}/${o}/${t}`; $('[data-google]', b).href = `https://translate.google.com/?sl=${f}&tl=${o}&text=${t}&op=translate`;
  };
  const say = (text, l) => { try { const u = new SpeechSynthesisUtterance(text); u.lang = { en: 'en-GB', el: 'el-GR', it: 'it-IT' }[l]; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { toast('No voice on this device'); } };
  card(); links(); b.oninput = links;
  b.onclick = e => {
    const k = e.target.closest('[data-m]'), fl = $('.flash', b);
    if (k) { m = k.dataset.m; store.set('wm', m); card(); }
    if (e.target.closest('.flash')) fl.classList.toggle('f');
    if (e.target.closest('[data-next]')) { i = (i + 1) % L.length; card(); }
    if (e.target.closest('[data-say]')) { const l = m.split('-')[fl.classList.contains('f') ? 1 : 0]; say(L[i][l], l); }
  };
}, { w: 900, h: 620, find: 'translate dictionary flashcards deepl' });

room('english', 'harbour', 'English for the Girls', 'Ready activities and story dice', b => {
  let m = 0, k = 'All', easy = store.get('engeasy', true), dice; const pool = () => easy ? ENGLISH_EASY : C.ENGLISH; const roll = () => dice = C.DICE.map(x => x[Math.floor(Math.random() * x.length)]); roll();
  const kinds = ['All', ...new Set(C.ENGLISH.map(x => x.k))], used = () => store.get('engdone', {});
  const draw = () => {
    const D = used(), l = pool().filter(x => (!m || x.m <= m) && (k === 'All' || x.k === k));
    b.innerHTML = `<div class="panel"><h3>Story dice</h3><p class="big" aria-live="polite">Tell a story: ${dice.join(', ')}.</p><button class="btn" type="button" data-r style="margin-top:14px">Roll again</button></div><h3>Ready activities</h3><div class="chips" style="margin-bottom:8px"><button class="chip" type="button" data-e="1" aria-pressed="${easy}">Elementary</button><button class="chip" type="button" data-e="0" aria-pressed="${!easy}">Later, when they grow</button></div>
      <div class="chips" style="margin-bottom:8px">${[[0, 'Any length'], [5, '5 minutes'], [10, 'Up to 10 minutes']].map(x => `<button class="chip" type="button" data-m="${x[0]}" aria-pressed="${x[0] === m}">${x[1]}</button>`).join('')}</div>
      <div class="chips">${kinds.map(x => `<button class="chip" type="button" data-k="${esc(x)}" aria-pressed="${x === k}">${esc(x)}</button>`).join('')}</div>
      <div class="g2">${l.map(x => `<div class="panel"><h3>${esc(x.t)}</h3><p>${esc(x.x)}</p><div class="row sp" style="margin-top:12px"><span>${esc(x.k)}, ${x.m} min</span><button class="btn g" type="button" data-d="${esc(x.t)}">${D[x.t] ? `Used on ${D[x.t].slice(8)}/${D[x.t].slice(5, 7)}` : 'Mark as used'}</button></div></div>`).join('') || '<p class="empty" style="grid-column:1/-1">Nothing that short here. Try another kind.</p>'}</div>`;
  };
  draw();
  b.onclick = e => {
    const a = e.target.closest('[data-m]'), c = e.target.closest('[data-k]'), x = e.target.closest('[data-d]'), z = e.target.closest('[data-e]');
    if (z) { easy = z.dataset.e === '1'; store.set('engeasy', easy); } else if (e.target.closest('[data-r]')) roll(); else if (a) m = +a.dataset.m; else if (c) k = c.dataset.k;
    else if (x) { const D = used(), n = x.dataset.d; if (D[n]) delete D[n]; else D[n] = today(); store.set('engdone', D); } else return;
    draw();
  };
}, { w: 820, find: 'lesson children games teaching' });

const euro = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2));
room('lessons', 'harbour', 'Private Lessons', 'What we did, what is next, what is paid', b => {
  let ed = null; const get = () => store.get('pupils', []).map(p => ({ log: [], price: 0, stars: 0, c: 0, ...p })), save = l => { store.set('pupils', l); draw(); };
  const owed = p => p.log.filter(x => !x.paid), total = p => owed(p).reduce((s, x) => s + x.price, 0);
  const form = () => `<form class="panel" style="margin-bottom:16px;display:grid;gap:12px"><div class="g2"><label class="f">Nickname<input name="n" required maxlength="24" value="${esc(ed.n)}"></label><label class="f">Price of one lesson, €<input name="price" type="number" min="0" step="0.5" inputmode="decimal" value="${ed.price || ''}"></label></div><label class="f">What we did last time<textarea name="last" style="min-height:76px">${esc(ed.last)}</textarea></label><label class="f">Plan for next time<textarea name="next" style="min-height:76px">${esc(ed.next)}</textarea></label><div class="row"><button class="btn">Save</button><button class="btn g" type="button" data-no>Cancel</button>${ed.id ? '<button class="btn g" type="button" data-del>Delete</button>' : ''}</div></form>`;
  const card = p => `<div class="panel"><h3>${esc(p.n)}</h3><p><b>Last time.</b> ${esc(p.last || 'Not written yet')}</p><p style="margin-top:6px"><b>Next.</b> ${esc(p.next || 'Not planned yet')}</p><p style="margin-top:6px"><b>To be paid.</b> ${owed(p).length ? `${owed(p).length} lesson${owed(p).length > 1 ? 's' : ''}, ${euro(total(p))}` : 'Nothing. All clear.'}</p><p style="margin-top:10px;color:var(--acc);overflow-wrap:anywhere" role="img" aria-label="${p.stars} stars">${'★'.repeat(Math.min(p.stars, 40))}</p><div class="row" style="margin-top:10px"><button class="btn" type="button" data-done="${p.id}">Lesson done</button>${owed(p).length ? `<button class="btn g" type="button" data-paid="${p.id}">Paid</button>` : ''}<button class="btn g" type="button" data-star="${p.id}">Give a star</button><button class="btn g" type="button" data-e="${p.id}">Edit</button></div><p style="margin-top:8px">Lessons so far: ${p.c}</p></div>`;
  const draw = () => {
    b.innerHTML = `<div class="row sp" style="margin-bottom:14px"><p class="lead" style="margin:0">Nicknames only. It stays on this device.</p><div class="row"><a class="btn g" href="https://teams.microsoft.com/" target="_blank" rel="noopener">Teams</a><button class="btn" type="button" data-add>Add a pupil</button></div></div>${ed ? form() : ''}<div class="g2">${get().map(card).join('') || (ed ? '' : `<p class="empty" style="grid-column:1/-1">${pal('hello')}No pupils yet. Add the first one here.</p>`)}</div>${get().some(p => p.log.length) ? '<button class="btn g" type="button" data-xl style="margin-top:14px">Copy all lessons for Excel</button>' : ''}`;
    const f = $('form', b);
    if (f) f.onsubmit = e => {
      e.preventDefault(); const p = { stars: 0, c: 0, log: [], ...ed, ...Object.fromEntries(new FormData(f)) }, l = get(); p.price = Math.max(0, +p.price || 0);
      if (p.id) l[l.findIndex(x => x.id === p.id)] = p; else l.push({ ...p, id: uid() });
      ed = null; save(l);
    };
  };
  draw();
  b.onclick = e => {
    const at = a => { const n = e.target.closest(`[data-${a}]`); return n && get().find(p => p.id === n.dataset[a]); }, change = p => save(get().map(x => x.id === p.id ? p : x)); let p;
    if (e.target.closest('[data-add]')) { ed = { n: '', last: '', next: '', price: 0 }; draw(); $('[name=n]', b).focus(); }
    if (e.target.closest('[data-no]')) { ed = null; draw(); }
    if (e.target.closest('[data-del]')) { const old = get(), id = ed.id; ed = null; save(old.filter(x => x.id !== id)); return toast('Deleted', () => save(old)); }
    if (e.target.closest('[data-xl]')) copy(['Pupil\tDate\tPrice\tPaid', ...get().flatMap(x => x.log.map(y => [x.n.replace(/\s+/g, ' '), y.d, y.price, y.paid ? 'yes' : 'no'].join('\t')))].join('\n'));
    if (p = at('star')) { change({ ...p, stars: p.stars + 1 }); chime(); }
    if (p = at('done')) { const old = p; change({ ...p, c: p.c + 1, last: p.next || p.last, next: '', log: [...p.log, { d: today(), price: p.price, paid: !p.price }] }); toast('Done. The plan moved to “last time”.', () => change(old)); }
    if (p = at('paid')) { const old = p; change({ ...p, log: p.log.map(x => ({ ...x, paid: true })) }); toast('Paid. Lovely sound.', () => change(old)); }
    if (p = at('e')) { ed = { ...p }; draw(); b.scrollTop = 0; }
  };
}, { find: 'students pupils tutoring payments money excel teams' });

room('travel', 'harbour', 'The Travel Pier', 'Corners of Athens, islands and dream places', lovesRoom('Places'), { w: 1000 });

/* ================= Velvet Boulevard ================= */
room('stage', 'velvet', 'The Stage', 'Greek, Italian, pop, dance floor, musicals', lovesRoom('Music and stage'), { w: 1000, find: 'music songs' });
room('screen', 'velvet', 'The Cinema', 'What to watch tonight, by mood', lovesRoom('Screen', x => `<p class="note" style="margin:16px 0 6px">Look for it where you watch</p><div class="row"><a class="btn g" href="https://www.netflix.com/search?q=${encodeURIComponent(x.title)}" target="_blank" rel="noopener">Netflix</a><a class="btn g" href="https://www.disneyplus.com/" target="_blank" rel="noopener">Disney+</a><a class="btn g" href="https://www.hbomax.com/" target="_blank" rel="noopener">HBO Max</a></div>`), { w: 1000, find: 'film series movies tonight' });
room('club', 'velvet', 'The Games Club', 'Crosswords, puzzles and quizzes for clever people', (b, w, arg) => {
  let stop = null; const leave = () => { stop?.(); stop = null; };
  const menu = () => {
    leave(); const D = store.get('played', {});
    b.innerHTML = `<p class="lead">Dark wood, green lamps, no children. Stop and come back whenever you like. A hint is always free, but it may come with a comment.</p><div class="gl">${GAMES.map(g => `<button class="gm" type="button" data-g="${g.id}" style="--g:${g.c}"><span class="gi"><svg viewBox="0 0 48 48" aria-hidden="true">${g.i}</svg></span><b>${g.name}</b><small>${g.what}${D[g.id] === today() ? '. Finished today' : ''}</small></button>`).join('')}</div>`;
  };
  const play = id => {
    const g = GAMES.find(x => x.id === id); if (!g) return menu();
    leave(); b.innerHTML = `<div class="row sp" style="margin-bottom:12px"><button class="btn g" type="button" data-menu>All games</button><h3 style="margin:0">${g.name}</h3></div><div></div>`; b.scrollTop = 0;
    stop = g.play(b.lastElementChild, { won() { store.set('played', { ...store.get('played', {}), [id]: today() }); chime(); } });
  };
  b.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g) play(g.dataset.g); if (e.target.closest('[data-menu]')) menu(); });
  if (arg) play(arg); else menu();
  w.arg = play; return leave;
}, { w: 820, h: 800, skin: 'club', find: GAMES.map(g => g.name).join(' ') });

/* ================= Chocolate Quarter ================= */
const FRACTION = { .25: '¼', .5: '½', .75: '¾' };
const amount = x => { const v = x >= 20 ? Math.round(x / 5) * 5 : x >= 3 ? Math.round(x * 2) / 2 : Math.max(.25, Math.round(x * 4) / 4), w = Math.floor(v), f = FRACTION[v - w]; return f ? `${w || ''}${f}` : String(v); };
room('kitchen', 'chocolate', 'The Kitchen', 'Six recipes that behave', b => {
  let r = C.RECIPES[season() === 'christmas' ? 0 : dayNo() % C.RECIPES.length], n = r.y; const timers = new Map();
  const draw = () => {
    b.innerHTML = `<div class="chips slide">${C.RECIPES.map((x, i) => `<button class="chip" type="button" data-r="${i}" aria-pressed="${x === r}">${x.t}</button>`).join('')}</div><p class="big">${r.t}</p><p class="lead">${r.note}</p>
      <div class="split"><div class="panel"><div class="row sp" style="margin-bottom:10px"><b>For ${n} ${r.u}</b><span class="row"><button class="btn g" type="button" data-n="-1" aria-label="Less">−</button><button class="btn g" type="button" data-n="1" aria-label="More">+</button></span></div>${r.i.map(x => `<p style="padding:7px 0;border-top:1px solid var(--line)"><b>${amount(x[0] * n / r.y)} ${x[1]}</b> ${x[2]}</p>`).join('')}</div>
      <ol style="padding-left:1.3em">${r.s.map((s, i) => `<li style="padding:12px 0 12px 4px;border-top:1px solid var(--line);font-size:18px">${s[0]}${s[1] ? `<br><button class="btn g" type="button" data-t="${i}" style="margin-top:8px">${timers.has(r.t + i) ? 'Stop' : `Timer, ${s[1] >= 120 ? s[1] / 60 + ' hours' : s[1] + ' min'}`}</button> <b data-l="${i}" style="font-variant-numeric:tabular-nums"></b>` : ''}</li>`).join('')}</ol></div>`;
    tick();
  };
  const tick = () => {
    for (const t of timers.values()) if (!t.rang && Date.now() >= t.end) { t.rang = true; chime(); toast(`${t.name}: the timer is done`); }
    $$('[data-l]', b).forEach(x => { const t = timers.get(r.t + x.dataset.l), s = t && Math.max(0, Math.round((t.end - Date.now()) / 1000)); x.textContent = !t ? '' : s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Ready'; });
  };
  draw(); const iv = setInterval(tick, 500);
  b.onclick = e => {
    const a = e.target.closest('[data-r]'), m = e.target.closest('[data-n]'), t = e.target.closest('[data-t]');
    if (a) { r = C.RECIPES[+a.dataset.r]; n = r.y; draw(); }
    if (m) { const step = r.y >= 20 ? 10 : 1; n = Math.max(step, n + step * m.dataset.n); draw(); }
    if (t) { const k = r.t + t.dataset.t; audio(); if (!timers.delete(k)) timers.set(k, { name: r.t, end: Date.now() + r.s[+t.dataset.t][1] * 6e4 }); draw(); }
  };
  return () => clearInterval(iv);
}, { w: 860, find: 'recipe cooking ' + C.RECIPES.map(r => r.t).join(' ') });

room('taste', 'chocolate', 'Tasting Street', 'Greek, Italian, sweet and strong', lovesRoom('Taste'), { w: 1000, find: 'food drinks chocolate coffee' });

const BREATH = {
  'Slow, 4 and 6': [['Breathe in', 4], ['Breathe out', 6]], 'Box, 4 by 4': [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]], 'Before class': [['Breathe in', 3], ['Breathe out', 5]]
};
room('calm', 'chocolate', 'Calm Room', 'Breathe, listen, do nothing', b => {
  let k = Object.keys(BREATH)[0], on = false, tm, sound = null, playing = '';
  b.innerHTML = `<div class="chips">${Object.keys(BREATH).map(x => `<button class="chip" type="button" data-p="${x}" aria-pressed="${x === k}">${x}</button>`).join('')}</div><div class="breath" aria-live="polite">Ready</div><div class="row" style="justify-content:center"><button class="btn" type="button" data-go>Start</button></div><h3>A sound behind it</h3><div class="chips">${[['rain', 'Rain on the roof'], ['sea', 'Night sea'], ['purr', 'A soft purr']].map(x => `<button class="chip" type="button" data-s="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div><p class="note">If you feel dizzy, breathe normally. This is a small pause, not a treatment.</p>`;
  const o = $('.breath', b), go = $('[data-go]', b);
  const step = i => {
    const [t, s] = BREATH[k][i % BREATH[k].length]; o.textContent = t; o.style.transition = `transform ${s}s ease-in-out`;
    if (t === 'Breathe in') o.style.transform = 'scale(1)'; if (t === 'Breathe out') o.style.transform = 'scale(.62)';
    tm = setTimeout(() => step(i + 1), s * 1000);
  };
  const halt = () => { on = false; clearTimeout(tm); o.textContent = 'Ready'; o.style.transition = 'transform 1s'; o.style.transform = ''; go.textContent = 'Start'; };
  b.onclick = e => {
    const p = e.target.closest('[data-p]'), s = e.target.closest('[data-s]');
    if (p) { k = p.dataset.p; $$('[data-p]', b).forEach(x => x.setAttribute('aria-pressed', x === p)); halt(); }
    if (e.target.closest('[data-go]')) { if (on) halt(); else { on = true; go.textContent = 'Stop'; step(0); } }
    if (s) { sound?.(); playing = playing === s.dataset.s ? '' : s.dataset.s; sound = playing ? noise(playing) : null; $$('[data-s]', b).forEach(x => x.setAttribute('aria-pressed', x.dataset.s === playing)); }
  };
  return () => { halt(); sound?.(); };
}, { w: 600, h: 720, find: 'breathing relax rain sleep purr' });

room('pocket', 'chocolate', 'Pocket', 'Quick notes and private reminders', b => {
  let q = '', edit = null; const notes = () => store.get('notes', []), rem = () => store.get('rem', []);
  const setN = l => { store.set('notes', l); draw(); }, setR = l => { store.set('rem', l); draw(); };
  b.innerHTML = `<div class="split"><div><h3>Notes</h3><form data-nf><textarea name="t" aria-label="New note" placeholder="An idea, a line, a thing to buy" required></textarea><div class="row" style="margin-top:8px"><button class="btn">Keep it</button><input type="search" data-q placeholder="Search notes" aria-label="Search notes" style="flex:1 1 140px;width:auto"></div></form><div data-nl style="display:grid;gap:10px;margin-top:16px"></div></div>
    <div><h3>Do not forget</h3><form data-rf class="row"><input name="t" aria-label="Reminder" placeholder="Bill, renewal, appointment" required><input name="date" type="date" aria-label="Date" style="flex:1;width:auto"><button class="btn">Add</button></form><div data-rl style="margin-top:14px"></div></div></div>
    <h3>Safety copy</h3><p class="lead">Everything you write stays on this device. Copy it all once in a while and keep it somewhere safe.</p><div class="row"><button class="btn g" type="button" data-cp>Copy everything</button><button class="btn g" type="button" data-rs>Bring a copy back</button></div><div data-back></div>`;
  const draw = () => {
    const n = notes().filter(x => x.t.toLowerCase().includes(q)).sort((a, z) => (z.p || 0) - (a.p || 0) || (z.at || 0) - (a.at || 0));
    $('[data-nl]', b).innerHTML = n.map(x => `<div class="nt"><span style="white-space:pre-wrap">${esc(x.t)}</span><div class="row"><button type="button" data-pin="${x.id}">${x.p ? 'Unpin' : 'Pin'}</button><button type="button" data-cn="${x.id}">Copy</button><button type="button" data-ed="${x.id}">Edit</button><button type="button" data-dn="${x.id}">Delete</button></div></div>`).join('') || `<p class="empty">${q ? 'No note with that word.' : 'An empty pocket. Lovely.' + pal('happy', 110)}</p>`;
    const late = x => !x.done && x.date && x.date < today();
    $('[data-rl]', b).innerHTML = rem().sort((a, z) => !!a.done - !!z.done || (a.date || '9').localeCompare(z.date || '9')).map(x => `<div class="row" style="padding:8px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><input type="checkbox" data-ck="${x.id}" ${x.done ? 'checked' : ''} style="width:26px;height:26px;flex:none;accent-color:var(--acc)" aria-label="Done: ${esc(x.t)}"><span class="grow" style="${x.done ? 'opacity:.6;text-decoration:line-through' : ''}">${esc(x.t)}${x.date ? `<br><small style="font-size:14px;${late(x) ? 'color:var(--acc);font-weight:700' : ''}">${niceDate(x.date)}${late(x) ? ', the day has passed' : ''}</small>` : ''}</span><button type="button" class="btn g" data-dr="${x.id}">Remove</button></div>`).join('') || '<p class="empty">Nothing to remember.</p>';
  };
  draw(); const quiet = mic($('[data-nf] textarea', b));
  $('[data-nf]', b).onsubmit = e => {
    e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return; quiet();
    const l = notes(), old = edit && l.find(x => x.id === edit); if (old) old.t = t; else l.push({ id: uid(), t, at: Date.now() });
    edit = null; e.target.reset(); setN(l);
  };
  $('[data-rf]', b).onsubmit = e => { e.preventDefault(); const f = e.target; setR([...rem(), { id: uid(), t: f.t.value.trim(), date: f.date.value }]); f.reset(); };
  $('[data-q]', b).oninput = e => { q = e.target.value.toLowerCase(); draw(); };
  b.addEventListener('click', e => {
    const at = a => e.target.closest(`[data-${a}]`)?.dataset[a], one = (l, i) => l.find(x => x.id === i); let i;
    if (i = at('pin')) { const l = notes(), x = one(l, i); x.p = x.p ? 0 : 1; setN(l); }
    if (i = at('cn')) copy(one(notes(), i).t);
    if (i = at('ed')) { edit = i; const t = $('[data-nf] textarea', b); t.value = one(notes(), i).t; t.focus(); }
    if (i = at('dn')) { const l = notes(); setN(l.filter(x => x.id !== i)); toast('Note deleted', () => setN(l)); }
    if (i = at('dr')) { const l = rem(); setR(l.filter(x => x.id !== i)); toast('Removed', () => setR(l)); }
    if (i = at('ck')) { const l = rem(), x = one(l, i); x.done = !x.done; if (x.done) { chime(); toast('Done. The city applauds quietly.'); } setR(l); }
    if (e.target.closest('[data-cp]')) copy(JSON.stringify(store.all()));
    if (e.target.closest('[data-rs]')) $('[data-back]', b).innerHTML = '<label class="f" style="margin-top:12px">Paste your copy here. It replaces what is on this device.<textarea></textarea></label><button class="btn" type="button" data-ok style="margin-top:8px">Bring it back</button>';
    if (e.target.closest('[data-ok]')) { if (store.restore($('[data-back] textarea', b).value)) { $('[data-back]', b).innerHTML = ''; toast('Your things are back'); draw(); } else toast('That text is not a full copy'); }
  });
  return quiet;
}, { w: 900, find: 'notes todo reminders bills backup' });

/* Every pop culture picture, also the ones with no known name. */
room('posters', 'velvet', 'The Poster Wall', 'Every star, every film, one long wall', b => {
  let n = 24; const P = shuffle(DATA.pop, rng(today() + 'wall'));
  const draw = () => {
    b.innerHTML = `<p class="lead">The wall changes its order every night. Tap a poster to see it big.</p><div class="posters">${P.slice(0, n).map((p, i) => `<button type="button" data-i="${i}" aria-label="${esc(popName(p) || 'Poster')}"><span class="pp" data-pop="${esc(p.id || p.src)}"></span>${popName(p) ? `<b>${esc(popName(p))}</b>` : ''}</button>`).join('')}</div>${n < P.length ? '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn g" type="button" data-more>Show more</button></div>' : ''}`;
    setTimeout(watchPop);
  };
  draw(); b.onclick = e => { const i = e.target.closest('[data-i]'); if (i) lightbox(P[+i.dataset.i], P); if (e.target.closest('[data-more]')) { n += 24; draw(); } };
}, { w: 940, when: () => DATA.pop.length > 0, find: 'pop culture pictures artists films series posters' });
