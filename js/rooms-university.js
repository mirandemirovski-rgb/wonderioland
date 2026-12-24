// University Hill: teaching, marking, references, research.
import { mic } from './dictate.js';
import { $, $$, el, esc, store, hash, shuffle, athens, today, toast, copy, chime, dayNo, pal } from './core.js';
import * as C from './content.js';
import { CRITERIA_GR, BANDS_GR, OWN_WORK, OPENERS_GR } from './content-life.js';
import { room, app, lovesRoom } from './kit.js';

/* ---------- lecture ---------- */
const PLANS = {
  '50 minutes': [['Opening question', 5, 'Talk'], ['Main idea', 15, 'Talk'], ['Pairs', 8, 'Activity'], ['Second idea', 12, 'Talk'], ['Discussion', 7, 'Activity'], ['Exit question', 3, 'Talk']],
  '90 minutes': [['Opening question', 5, 'Talk'], ['Theory', 20, 'Talk'], ['Small groups', 15, 'Activity'], ['Break', 10, 'Break'], ['A famous study', 15, 'Talk'], ['Discussion', 15, 'Activity'], ['Questions', 7, 'Talk'], ['Exit question', 3, 'Talk']],
  '3 hours': [['Opening', 10, 'Talk'], ['Theory', 35, 'Talk'], ['Activity', 20, 'Activity'], ['Break', 15, 'Break'], ['Method', 30, 'Talk'], ['Practice', 35, 'Activity'], ['Break', 10, 'Break'], ['Discussion', 20, 'Activity'], ['Close', 5, 'Talk']]
};
const COL = { Talk: '#8fcdb0', Activity: '#ffd27d', Break: '#c9d6e4' };
const fromPlan = p => PLANS[p].map(([n, m, k]) => ({ n, m, k }));
const pad = n => String(n).padStart(2, '0');

room('lecture', 'university', 'Lecture Room', 'Plan by minutes, then open the curtain', b => {
  let L = store.get('lecture', null) || fromPlan('90 minutes');
  const total = () => L.reduce((s, x) => s + (+x.m || 0), 0);
  const set = (l, msg) => { const old = L; L = l; store.set('lecture', L); draw(); if (msg) toast(msg, () => set(old)); };
  const bar = () => {
    $('.bar', b).innerHTML = L.map(x => `<span style="flex:${Math.max(.5, x.m)};background:${COL[x.k]}">${x.m >= 7 ? x.m : ''}</span>`).join('');
    const a = athens(), e = a.h * 60 + a.min + total();
    $('[data-total]', b).textContent = `${total()} minutes. If you start now, you finish at ${pad(Math.floor(e / 60) % 24)}:${pad(e % 60)}.`;
  };
  const draw = () => {
    b.innerHTML = `<div class="chips">${Object.keys(PLANS).map(t => `<button class="chip" type="button" data-t="${t}">${t}</button>`).join('')}</div><div class="bar"></div><p data-total style="margin:10px 0 14px;font-weight:600"></p>
      ${L.map((x, i) => `<div class="blk" data-i="${i}"><input aria-label="Part ${i + 1}" data-f="n" value="${esc(x.n)}"><select aria-label="Kind of part ${i + 1}" data-f="k">${Object.keys(COL).map(k => `<option ${k === x.k ? 'selected' : ''}>${k}</option>`).join('')}</select><input aria-label="Minutes of part ${i + 1}" data-f="m" type="number" min="1" max="180" value="${x.m}" style="padding-inline:8px"><button class="ic" type="button" data-x aria-label="Remove ${esc(x.n)}">${app().ico('x')}</button></div>`).join('')}
      <div class="row sp" style="margin-top:14px"><button class="btn g" type="button" data-add>Add a part</button><div class="row"><button class="btn g" type="button" data-qr>QR code for the class</button><button class="btn" type="button" data-go>Open the curtain</button></div></div><div data-qrbox></div>`;
    bar();
  };
  draw();
  b.oninput = e => {
    const i = e.target.closest('.blk')?.dataset.i, f = e.target.dataset.f; if (i == null || !f) return;
    L[i][f] = f === 'm' ? Math.max(0, Math.min(180, +e.target.value || 0)) : e.target.value; store.set('lecture', L); bar();
  };
  b.onclick = e => {
    const t = e.target.closest('[data-t]'), x = e.target.closest('[data-x]');
    if (t) set(fromPlan(t.dataset.t), 'New plan');
    if (x) { const i = +x.closest('.blk').dataset.i; set(L.filter((_, k) => k !== i), 'Part removed'); }
    if (e.target.closest('[data-add]')) set([...L, { n: 'New part', m: 10, k: 'Talk' }]);
    if (e.target.closest('[data-go]') && total() > 0) stage(L.filter(p => p.m > 0));
    if (e.target.closest('[data-qr]')) qr($('[data-qrbox]', b));
  };
}, { w: 800, find: 'timer class qr code presentation break' });

function stage(L) {
  let i = 0, left = L[0].m * 60, run = true, last = Date.now();
  const n = el(`<div class="stagefs" role="dialog" aria-label="Class timer"><div class="row sp" style="align-items:start"><div><div class="what"></div><p data-next style="font-size:20px;margin-top:8px;opacity:.8"></p></div><button class="btn g" style="--soft:#ffffff1f" type="button" data-q>Leave</button></div><div class="clock" role="timer"></div><div><div class="prog"><i></i></div><div class="row" style="justify-content:center;margin-top:20px;--soft:#ffffff1f;--acc:#e9c983;--on:#1a1606"><button class="btn g" type="button" data-p>Back</button><button class="btn" type="button" data-r>Pause</button><button class="btn g" type="button" data-more>One minute more</button><button class="btn g" type="button" data-n>Next</button></div></div><div class="curtain a"></div><div class="curtain b"></div></div>`);
  let lock = null; navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); // the phone stays awake in class
  document.body.append(n); n.requestFullscreen?.().catch(() => {}); setTimeout(() => n.classList.add('open'), 500);
  const draw = () => {
    const over = left < 0, s = Math.abs(Math.round(left)), c = $('.clock', n), p = $('.prog i', n);
    $('.what', n).textContent = L[i].n; $('[data-next]', n).textContent = L[i + 1] ? `Next: ${L[i + 1].n}, ${L[i + 1].m} min` : 'The last part';
    c.textContent = `${over ? '+' : ''}${Math.floor(s / 60)}:${pad(s % 60)}`; c.style.color = over ? '#ff9b80' : '';
    p.style.width = Math.min(100, 100 - left / (L[i].m * 60) * 100) + '%'; p.style.background = COL[L[i].k];
    $('[data-r]', n).textContent = run ? 'Pause' : 'Go on';
  };
  const go = k => { if (k >= 0 && k < L.length) { i = k; left = L[i].m * 60; draw(); } }, flip = () => { run = !run; draw(); };
  const t = setInterval(() => { const d = Date.now(); if (run) { const was = left; left -= (d - last) / 1000; if (was > 0 && left <= 0) chime(); draw(); } last = d; }, 250);
  const end = () => { clearInterval(t); lock?.release(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); n.remove(); removeEventListener('keydown', kd, true); };
  const kd = e => {
    if (e.key === 'Escape') { e.stopPropagation(); end(); }
    if (e.key === ' ') { e.preventDefault(); flip(); }
    if (e.key === 'ArrowRight') go(i + 1);
    if (e.key === 'ArrowLeft') go(i - 1);
  };
  addEventListener('keydown', kd, true); draw();
  n.onclick = e => { const d = e.target.dataset; if ('q' in d) end(); if ('r' in d) flip(); if ('n' in d) go(i + 1); if ('p' in d) go(i - 1); if ('more' in d) { left += 60; draw(); } };
}

async function qr(box) {
  if (!window.qrcode) {
    try { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/qrcode.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); }
    catch { return toast('The QR tool did not load'); }
  }
  box.innerHTML = `<div class="panel" style="margin-top:16px"><label class="f">Link or short text for the class<input value="${esc(store.get('qr', 'https://'))}"></label><div data-out style="margin:16px auto 0;max-width:320px;background:#fff;color:#111;border-radius:12px;padding:10px"></div><button class="btn g" type="button" style="margin-top:12px">Show it on the full screen</button></div>`;
  const inp = $('input', box), out = $('[data-out]', box);
  const make = () => {
    const v = inp.value.trim() || ' '; store.set('qr', v);
    try { const q = window.qrcode(0, 'M'); q.addData(v, 'Byte'); q.make(); out.innerHTML = q.createSvgTag({ scalable: true, margin: 2 }); } catch { out.textContent = 'Too long for a QR code.'; }
  };
  window.qrcode.stringToBytes = s => [...new TextEncoder().encode(s)];
  inp.oninput = make; make(); inp.scrollIntoView({ block: 'center' });
  $('button', box).onclick = () => { const n = el(`<div class="lbx" style="background:#fff"><button class="ic" type="button" aria-label="Close" style="color:#111">${app().ico('x')}</button><div style="width:min(82vw,82vh)">${out.innerHTML}</div></div>`); document.body.append(n); n.onclick = () => n.remove(); };
}

/* ---------- marking ---------- */
/* How many essays a day, so the pile ends in time. */
export function pilePlan({ n, done, by, min }, day = dayNo()) {
  const left = Math.max(0, n - done), days = by ? Math.max(1, dayNo(by) - day + 1) : 0, each = days ? Math.ceil(left / days) : 0;
  return { left, days, each, hours: Math.round(each * min / 30) / 2, late: !!by && dayNo(by) < day && left > 0 };
}
/* Words for Claude: the plan of the feedback, never the essay or a name. */
export function helperText(gr, rows, mark, comments) {
  const list = rows.map(r => `- ${r.name}: ${r.score}/100 (${r.weight}%)`).join('\n');
  return gr
    ? `Βοήθησέ με να γράψω σχόλια για μια φοιτητική εργασία ψυχολογίας.\n\nΤα κριτήρια και η δική μου βαθμολογία:\n${list}\nΣύνολο: ${mark}/100\n\nΟι παρατηρήσεις μου:\n${comments || '(τις γράφω εδώ)'}\n\nΓράψε στα ελληνικά, περίπου 180 λέξεις, με ζεστό και σαφή τόνο:\n1. Τι έγινε καλά, με συγκεκριμένα σημεία.\n2. Τα δύο ή τρία πιο σημαντικά πράγματα για βελτίωση.\n3. Ένα πρακτικό επόμενο βήμα.\n\nΧρησιμοποίησε μόνο τις παρατηρήσεις μου. Μην προσθέσεις κάτι που δεν έγραψα και μην αλλάξεις τον βαθμό. Αν λείπει κάτι, ρώτησέ με.`
    : `Help me write feedback for a student essay in psychology.\n\nThe criteria and my own marks:\n${list}\nTotal: ${mark}/100\n\nMy comments:\n${comments || '(I write them here)'}\n\nWrite in English, about 180 words, in a warm and clear tone:\n1. What went well, with specific points.\n2. The two or three most important things to improve.\n3. One practical next step.\n\nUse only my comments. Do not add anything I did not write, and do not change the mark. If something is missing, ask me.`;
}
room('marking', 'university', 'Marking Salon', 'The essay pile, Greek comments and a helper', b => {
  const st = store.get('mark', null) || { s: Object.fromEntries(C.CRITERIA.map(c => [c.id, 62])), w: Object.fromEntries(C.CRITERIA.map(c => [c.id, c.w])), t: '' };
  let gr = store.get('markgr', true); const mine = () => store.get('mycomments', []), save = () => store.set('mark', st), pile = () => store.get('pile', { n: 0, done: 0, by: '', min: 20 });
  const crit = c => gr ? { ...c, ...CRITERIA_GR[c.id] } : c;
  const mark = () => { const W = C.CRITERIA.reduce((s, c) => s + +st.w[c.id], 0) || 1; return Math.round(C.CRITERIA.reduce((s, c) => s + st.s[c.id] * st.w[c.id], 0) / W); };
  const bank = c => {
    const v = st.s[c.id], x = crit(c), base = v >= 65 ? [...x.good, ...x.next.slice(0, 1)] : v >= 50 ? [...x.good.slice(0, 2), ...x.next] : [...x.next, x.good[0]];
    return [...base, ...mine().filter(m => m.c === c.id).map(m => m.t)];
  };
  const sum = 'style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600"';
  b.innerHTML = `<div class="panel" data-pile style="margin-bottom:18px"></div>
    <div class="row sp"><p class="lead" style="margin:0">Move the sliders and tap the comments. No names and no essays in here, please.</p><div class="row"><button class="chip" type="button" data-lang="gr">Ελληνικά</button><button class="chip" type="button" data-lang="en">English</button></div></div>
    <div class="split"><div>${C.CRITERIA.map((c, i) => `<div class="crit" data-c="${c.id}"><div class="hd"><b></b><output></output></div><input type="range" min="0" max="100" value="${st.s[c.id]}" aria-label="${c.name}"><details ${i ? '' : 'open'}><summary ${sum}></summary><label class="f" style="max-width:160px">Weight in %<input type="number" min="0" max="100" data-w value="${st.w[c.id]}"></label><div class="cs"></div></details></div>`).join('')}</div>
    <div><div class="row" style="gap:20px;flex-wrap:nowrap"><div class="ring"><div><b></b><span></span></div></div><div class="grow"><p data-band style="font:400 24px/1.15 var(--did)"></p><p class="note">Common UK bands. Your module guide always wins.</p></div></div>
    <label class="f" style="margin-top:18px">Feedback<textarea data-fb style="min-height:230px"></textarea></label><div class="row" style="margin-top:10px"><button class="btn" type="button" data-copy>Copy feedback</button><button class="btn g" type="button" data-new>Done, next essay</button></div>
    <div class="panel" style="margin-top:16px"><h3>Let Claude polish it</h3><p>This copies a ready request with your marks and comments. Paste it in Claude and correct what comes back.</p><div class="row" style="margin-top:12px"><button class="btn" type="button" data-ask>Copy the request</button><a class="btn g" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></div></div>
    <details style="margin-top:10px"><summary ${sum}>Is it their own work? Eight friendly questions</summary><div data-own></div><p class="note" style="margin-top:8px">They start a talk. They prove nothing, and neither do AI detectors.</p></details>
    <details><summary ${sum}>Add your own comment</summary><form data-mine style="display:grid;gap:10px"><select name="c" aria-label="Criterion">${C.CRITERIA.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select><textarea name="t" aria-label="Your comment" required style="min-height:80px"></textarea><button class="btn">Save comment</button></form></details></div></div>`;
  const fb = $('[data-fb]', b); fb.value = st.t; const quiet = mic(fb, { lang: () => gr ? 'el' : 'en', note: 'Speak your comment. Please no names of students.' });
  const drawPile = edit => {
    const p = pile(), q = pilePlan(p), box = $('[data-pile]', b), today_ = store.get('papers', {})[today()] || 0;
    box.innerHTML = edit || !p.n
      ? `<h3>The pile</h3><p>Tell me about the mountain and I will cut it into small hills.</p><form data-pf class="row" style="align-items:end;margin-top:12px"><label class="f" style="flex:1 1 90px">Essays<input name="n" type="number" min="1" max="999" required value="${p.n || ''}"></label><label class="f" style="flex:1 1 90px">Already done<input name="done" type="number" min="0" max="999" value="${p.done}"></label><label class="f" style="flex:1 1 150px">Ready by<input name="by" type="date" value="${p.by}"></label><label class="f" style="flex:1 1 90px">Minutes each<input name="min" type="number" min="1" max="180" value="${p.min}"></label><button class="btn">Plan it</button></form>`
      : `<div class="row sp"><div class="grow"><p class="big">${q.left ? `${q.left} left${p.by ? `. ${q.each} a day.` : '.'}` : 'The pile is gone. Go and be adored.'}</p><p>${q.late ? 'The date has passed. No drama: change it and I plan again.' : q.left && p.by ? `That is about ${q.hours} hour${q.hours === 1 ? '' : 's'} a day, with ${q.days} day${q.days === 1 ? '' : 's'} to go. Done today: ${today_}.` : `Done today: ${today_}.`}</p></div>${pal(q.left ? 'work' : 'happy', 100)}<button class="btn g" type="button" data-edit>Change</button></div><div class="bar" style="margin-top:14px;height:14px"><span style="flex:${Math.max(.001, p.done)};background:var(--acc)"></span><span style="flex:${Math.max(.001, q.left)};background:var(--line)"></span></div>`;
    const f = $('[data-pf]', b); if (f) f.onsubmit = e => { e.preventDefault(); const n = Math.max(1, +f.n.value || 1); store.set('pile', { n, done: Math.min(n, Math.max(0, +f.done.value || 0)), by: f.by.value, min: Math.max(1, +f.min.value || 20) }); drawPile(); };
  };
  const upd = () => {
    const m = mark(), band = C.BANDS.find(x => m >= x[0])[1]; $('.ring', b).style.setProperty('--p', m); $('.ring b', b).textContent = m; $('[data-band]', b).textContent = gr ? `${BANDS_GR[band]} (${band})` : band;
    $$('[data-lang]', b).forEach(c => c.setAttribute('aria-pressed', (c.dataset.lang === 'gr') === gr));
    $$('.crit', b).forEach(n => {
      const c = C.CRITERIA.find(x => x.id === n.dataset.c); $('.hd b', n).textContent = crit(c).name; $('output', n).textContent = st.s[c.id]; $('summary', n).textContent = `Comments, weight ${st.w[c.id]}%`;
      $('.cs', n).innerHTML = bank(c).map(t => `<button type="button" class="cm ${fb.value.includes(t) ? 'used' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    });
    $('[data-own]', b).innerHTML = OWN_WORK.map(q => `<button type="button" class="cm" data-own1="${esc(q[+gr])}">${esc(q[+gr])}</button>`).join('');
  };
  upd(); drawPile();
  b.addEventListener('input', e => {
    const c = e.target.closest('.crit'); if (e.target === fb) { st.t = fb.value; save(); }
    if (c) { if ('w' in e.target.dataset) st.w[c.dataset.c] = Math.max(0, +e.target.value || 0); else st.s[c.dataset.c] = +e.target.value; upd(); save(); }
  });
  $('[data-mine]', b).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); store.set('mycomments', [...mine(), { c: f.get('c'), t: f.get('t').trim() }]); e.target.reset(); upd(); toast('Saved with your comments'); };
  b.addEventListener('click', e => {
    const hit = a => e.target.closest(`[data-${a}]`), t = e.target.closest('.cm[data-t]');
    if (t) { const x = t.dataset.t; fb.value = fb.value.includes(x) ? fb.value.replace(x, '').replace(/ {2,}/g, ' ').trim() : `${fb.value.trim()} ${x}`.trim(); st.t = fb.value; save(); upd(); }
    if (hit('own1')) copy(hit('own1').dataset.own1);
    if (hit('lang')) { gr = hit('lang').dataset.lang === 'gr'; store.set('markgr', gr); quiet(); upd(); }
    if (hit('edit')) drawPile(true);
    if (hit('ask')) copy(helperText(gr, C.CRITERIA.map(c => ({ name: crit(c).name, score: st.s[c.id], weight: st.w[c.id] })), mark(), fb.value.trim()));
    if (hit('copy')) { if (fb.value.trim()) copy(fb.value); else toast('Tap a comment first'); }
    if (hit('new')) {
      const old = fb.value, p = pile(), papers = store.get('papers', {}); store.set('papers', { [today()]: (papers[today()] || 0) + 1 }); if (p.n) store.set('pile', { ...p, done: Math.min(p.n, p.done + 1) }); st.t = fb.value = ''; save(); upd(); drawPile(); chime();
      toast('One less. You are doing well.', () => { st.t = fb.value = old; store.set('papers', papers); store.set('pile', p); save(); upd(); drawPile(); });
    }
  });
}, { w: 1000, h: 780, find: 'grade feedback rubric essay comments greek ελληνικά claude ai pile correct evaluate' });

/* ---------- references ---------- */
const FIELDS = {
  'Journal article': ['authors', 'year', 'title', 'journal', 'volume', 'issue', 'pages', 'doi'], Book: ['authors', 'year', 'title', 'edition', 'publisher', 'doi'],
  'Book chapter': ['authors', 'year', 'title', 'editors', 'book', 'pages', 'publisher', 'doi'], 'Web page': ['authors', 'date', 'title', 'site', 'url']
};
const LABEL = { authors: 'Authors, one per line: Surname, A. B.', year: 'Year', date: 'Date: 2024, March 5', title: 'Title', journal: 'Journal', volume: 'Volume', issue: 'Issue', pages: 'Pages: 12–34', doi: 'DOI or link', edition: 'Edition: 3rd', publisher: 'Publisher', editors: 'Editors, one per line: A. B. Surname', book: 'Book title', site: 'Website name', url: 'Link' };
const WIDE = ['authors', 'title', 'journal', 'editors', 'book', 'doi', 'url'];
const EXAMPLE = { authors: 'Zajonc, R. B.', year: '1968', title: 'Attitudinal effects of mere exposure', journal: 'Journal of Personality and Social Psychology', volume: '9', issue: '2, Pt. 2', pages: '1–27', doi: 'https://doi.org/10.1037/h0025848' };
const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const dot = s => s && !/[.?!]$/.test(s) ? s + '.' : s || '';
const amp = a => a.length < 2 ? a[0] || '' : a.length > 20 ? `${a.slice(0, 19).join(', ')}, . . . ${a[a.length - 1]}` : `${a.slice(0, -1).join(', ')}, & ${a[a.length - 1]}`;
const ital = s => s ? `<i>${esc(s)}</i>` : '';

export function apa(k, v) {
  const web = k === 'Web page', au = lines(v.authors), eds = lines(v.editors), when = (web ? v.date : v.year) || 'n.d.', title = v.title || 'Title';
  const pages = (v.pages || '').replace(/(\d)\s*-\s*(\d)/g, '$1–$2'), doi = (v.doi || '').trim() && esc(/^10\./.test(v.doi.trim()) ? 'https://doi.org/' + v.doi.trim() : v.doi.trim());
  const ed = v.edition && k === 'Book' ? ` (${esc(v.edition)} ed.)` : '';
  const head = web || k === 'Book' ? (ed ? `${ital(title)}${ed}.` : ital(dot(title))) : esc(dot(title));
  let rest = '';
  if (k === 'Journal article') rest = `${ital(v.journal)}${v.volume ? ', ' + ital(v.volume) : ''}${v.issue ? `(${esc(v.issue)})` : ''}${pages ? ', ' + esc(pages) : ''}. ${doi}`;
  if (k === 'Book') rest = `${esc(dot(v.publisher))} ${doi}`;
  if (k === 'Book chapter') rest = `In ${esc(eds.length === 2 ? eds.join(' & ') : amp(eds))}${eds.length ? ` (Ed${eds.length > 1 ? 's' : ''}.), ` : ''}${ital(v.book)}${pages ? ` (pp. ${esc(pages)})` : ''}. ${esc(dot(v.publisher))} ${doi}`;
  if (web) rest = `${v.site && v.site !== au[0] ? esc(dot(v.site)) : ''} ${esc(v.url || '')}`;
  const y = `(${esc(when)}).`, html = (au.length ? `${esc(dot(amp(au)))} ${y} ${head} ${rest}` : `${head} ${y} ${rest}`).replace(/\s{2,}/g, ' ').trim();
  const s = au.map(a => a.split(',')[0]), yr = when.split(',')[0], many = s.length > 2 && `${s[0]} et al.`;
  return { html, cite: `(${many || s.join(' & ') || `“${title}”`}, ${yr})`, told: `${many || s.join(' and ') || title} (${yr})` };
}

room('refs', 'university', 'Reference Desk', 'APA 7 references, saved on a shelf', b => {
  let k = 'Journal article', v = { ...EXAMPLE }, shown = null;
  const text = h => el(`<p>${h}</p>`).textContent, books = () => store.get('refs', []);
  b.innerHTML = `<div class="chips">${Object.keys(FIELDS).map(t => `<button class="chip" type="button" data-k="${t}" aria-pressed="${t === k}">${t}</button>`).join('')}</div>
    <div class="split"><div class="g2" data-form></div><div><div class="panel"><p class="ref" data-out></p></div><p style="margin:12px 0"><b>In the text:</b> <span data-cite></span></p><div class="row"><button class="btn" type="button" data-copy>Copy</button><button class="btn g" type="button" data-save>Put on the shelf</button><button class="btn g" type="button" data-clr>Clear</button></div><p class="note" style="margin-top:12px">In titles of articles, books and web pages, only the first word and names get a capital. The form starts with an example.</p></div></div>
    <h3>The shelf</h3><div class="shelf"></div><div data-one></div><div class="row" style="margin-top:12px"><button class="btn g" type="button" data-all>Copy the full list, A to Z</button><a class="btn g" href="https://apastyle.apa.org/style-grammar-guidelines/references/examples" target="_blank" rel="noopener">Official APA examples</a></div>`;
  const out = () => { const m = apa(k, v); $('[data-out]', b).innerHTML = m.html; $('[data-cite]', b).textContent = `${m.cite} or ${m.told}`; };
  const form = () => {
    $('[data-form]', b).innerHTML = FIELDS[k].map(f => `<label class="f" ${WIDE.includes(f) ? 'style="grid-column:1/-1"' : ''}>${LABEL[f]}${f === 'authors' || f === 'editors' ? `<textarea data-f="${f}" style="min-height:74px">${esc(v[f] || '')}</textarea>` : `<input data-f="${f}" value="${esc(v[f] || '')}">`}</label>`).join(''); out();
  };
  const shelf = () => {
    const l = books(), r = l[shown];
    $('.shelf', b).innerHTML = l.map((x, i) => `<button type="button" class="spine" data-s="${i}" title="${esc(x.text)}" style="--h:${100 + hash(x.text) % 46}px;--k:${['#7c2f3b', '#2d5a7b', '#3e6b4f', '#8b6428', '#5a4377', '#974a2e'][hash(x.text) % 6]}">${esc(x.text)}</button>`).join('') || '<p style="align-self:center;padding:20px">Saved sources become books on this shelf.</p>';
    $('[data-one]', b).innerHTML = r ? '<div class="panel" style="margin-top:12px"><p class="ref"></p><div class="row" style="margin-top:10px"><button class="btn" type="button" data-c1>Copy</button><button class="btn g" type="button" data-d1>Remove</button></div></div>' : '';
    if (r) $('[data-one] .ref', b).textContent = r.text;
  };
  form(); shelf();
  b.oninput = e => { if (e.target.dataset.f) { v[e.target.dataset.f] = e.target.value; out(); } };
  b.onclick = e => {
    const hit = s => e.target.closest(`[data-${s}]`), l = books();
    if (hit('k')) { k = hit('k').dataset.k; $$('[data-k]', b).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); form(); }
    if (hit('copy')) { const m = apa(k, v); copy(text(m.html), m.html); }
    if (hit('save')) { const m = apa(k, v), t = text(m.html); if (l.some(x => x.text === t)) return toast('Already on the shelf'); l.push({ text: t, html: m.html }); l.sort((x, y) => x.text.localeCompare(y.text)); store.set('refs', l); shown = null; shelf(); chime(); }
    if (hit('clr')) { const old = v; v = {}; form(); toast('Cleared', () => { v = old; form(); }); }
    if (hit('all')) { if (!l.length) return toast('The shelf is empty'); copy(l.map(x => x.text).join('\n\n'), l.map(x => `<p>${x.html || esc(x.text)}</p>`).join('')); }
    if (hit('s')) { shown = +hit('s').dataset.s; shelf(); }
    if (hit('c1')) copy(l[shown].text, l[shown].html);
    if (hit('d1')) { store.set('refs', l.filter((_, i) => i !== shown)); shown = null; shelf(); toast('Removed', () => { store.set('refs', l); shelf(); }); }
  };
}, { w: 960, find: 'apa citation bibliography sources' });

/* ---------- research lab ---------- */
function inverseNormal(p) { // Acklam's approximation
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p > .97575) return -inverseNormal(1 - p);
  if (p < .02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
export function sampleSize(test, effect, alpha, power) {
  const za = inverseNormal(1 - alpha / 2), zb = inverseNormal(power);
  if (test === 'ind') return Math.ceil(2 * ((za + zb) / effect) ** 2 + za * za / 4);
  if (test === 'pair') return Math.ceil(((za + zb) / effect) ** 2 + za * za / 2);
  return Math.ceil(((za + zb) / Math.atanh(effect)) ** 2 + 3);
}
room('lab', 'university', 'Research Lab', 'Which test? How many people?', b => {
  let path = [];
  const tree = () => {
    let n = C.TESTS; for (const p of path) n = n.o[p];
    $('[data-tree]', b).innerHTML = (path.length ? `<p class="note" style="margin-bottom:6px">Tap an answer to change it</p><div class="chips">${path.map((p, i) => `<button class="chip" type="button" data-b="${i}">${esc(p)}</button>`).join('')}</div>` : '') + (n.t
      ? `<div class="panel"><span class="note">Use this</span><p class="big" style="margin:4px 0 14px">${n.t}</p><p><b>Check first.</b> ${n.as}</p><p style="margin-top:8px"><b>If it does not fit.</b> ${n.alt}.</p><p style="margin-top:8px"><b>Effect size.</b> ${n.es}.</p><p style="margin-top:8px"><b>Write it like this.</b> <span style="user-select:text">${n.ap}</span></p><div class="row" style="margin-top:14px"><button class="btn" type="button" data-c="${esc(n.ap)}">Copy the pattern</button><button class="btn g" type="button" data-b="0">Start again</button></div></div>`
      : `<p class="big" style="margin-bottom:12px">${n.q}</p>${Object.keys(n.o).map(o => `<button class="opt" type="button" data-p="${esc(o)}">${esc(o)}</button>`).join('')}`);
  };
  b.innerHTML = `<div class="split"><div><h3>Which test?</h3><div data-tree></div></div><form class="panel"><h3>How many people?</h3><div style="display:grid;gap:12px"><label class="f">Study<select name="t"><option value="ind">Two groups, different people</option><option value="pair">Same people, twice</option><option value="cor">Correlation</option></select></label><label class="f"><span data-size></span><input name="e" type="range" min=".1" max="1.2" step=".05" value=".5"></label><div class="g2"><label class="f">Alpha<select name="a"><option>.05</option><option>.01</option></select></label><label class="f">Power<select name="p"><option>.80</option><option>.90</option><option>.95</option></select></label></div></div><p class="big" data-n style="margin:18px 0 6px"></p><p class="note">Two-sided, close estimate. Confirm the final number in G*Power, and add people for drop-outs.</p><div class="row" style="margin-top:12px"><a class="btn g" href="https://jasp-stats.org/" target="_blank" rel="noopener">JASP</a><a class="btn g" href="https://www.jamovi.org/" target="_blank" rel="noopener">jamovi</a><a class="btn g" href="https://www.psychologie.hhu.de/arbeitsgruppen/allgemeine-psychologie-und-arbeitspsychologie/gpower" target="_blank" rel="noopener">G*Power</a></div></form></div>`;
  const F = $('form', b), calc = () => {
    const cor = F.t.value === 'cor'; F.e.max = cor ? .9 : 1.2;
    const v = +F.e.value, [mid, big] = cor ? [.3, .5] : [.5, .8], n = sampleSize(F.t.value, v, +F.a.value, +F.p.value);
    $('[data-size]', b).textContent = `Expected effect: ${cor ? 'r' : 'd'} = ${v.toFixed(2)}, ${v < mid - .001 ? 'small' : v < big - .001 ? 'medium' : 'large'}`;
    $('[data-n]', b).textContent = F.t.value === 'ind' ? `${n} in each group, ${n * 2} in total` : `${n} people`;
  };
  tree(); calc(); F.oninput = calc; F.onsubmit = e => e.preventDefault();
  b.onclick = e => {
    const p = e.target.closest('[data-p]'), k = e.target.closest('[data-b]'), c = e.target.closest('[data-c]');
    if (p) { path.push(p.dataset.p); tree(); } if (k) { path = path.slice(0, +k.dataset.b); tree(); } if (c) copy(c.dataset.c);
  };
}, { w: 960, find: 'statistics test power sample size anova regression' });

/* ---------- openers ---------- */
room('openers', 'university', 'Opening Lines', 'Openings, activities and exit questions, in Greek', b => {
  let s = 'All', k = 'All', gr = store.get('opengr', true); const L = shuffle(C.OPENERS.map((x, i) => [...x, OPENERS_GR[i]])), say = x => x[gr ? 3 : 2], S = ['All', ...new Set(L.map(x => x[0]))], K = ['All', ...new Set(L.map(x => x[1]))];
  const chips = (l, on, a) => `<div class="chips" style="margin-bottom:10px">${l.map(x => `<button class="chip" type="button" data-${a}="${esc(x)}" aria-pressed="${x === on}">${esc(x)}</button>`).join('')}</div>`;
  const draw = () => {
    const l = L.filter(x => (s === 'All' || x[0] === s) && (k === 'All' || x[1] === k));
    b.innerHTML = `<div class="chips" style="margin-bottom:10px"><button class="chip" type="button" data-lang="gr" aria-pressed="${gr}">Ελληνικά</button><button class="chip" type="button" data-lang="en" aria-pressed="${!gr}">English</button></div>` + chips(S, s, 's') + chips(K, k, 'k') + `<div style="display:grid;gap:12px">${l.map(x => `<div class="panel"><p style="font:400 23px/1.3 var(--did)">${esc(say(x))}</p><div class="row sp" style="margin-top:10px"><span class="note">${esc(x[0])}, ${esc(x[1].toLowerCase())}</span><button class="btn g" type="button" data-c="${esc(say(x))}">Copy</button></div></div>`).join('') || '<p class="empty">Nothing in this corner yet.</p>'}</div>`;
  };
  draw();
  b.onclick = e => { const a = e.target.closest('[data-s]'), c = e.target.closest('[data-k]'), y = e.target.closest('[data-c]'), l = e.target.closest('[data-lang]'); if (l) { gr = l.dataset.lang === 'gr'; store.set('opengr', gr); draw(); } if (a) { s = a.dataset.s; draw(); } if (c) { k = c.dataset.k; draw(); } if (y) copy(y.dataset.c); };
}, { find: 'activity icebreaker discussion class ideas' });

room('reading', 'university', 'The Reading Room', 'Great minds, books, style and beautiful words', lovesRoom('Mind and style'), { w: 1000 });
