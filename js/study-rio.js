// Rio in the studio: he brings the news from WondeRioLand, answers "where is…?", goes there with him, and sometimes goes alone.
// He invites once and takes a no for an answer. He only talks about things that are really there, and a surprise stays a surprise.
import { $, $$, el, esc, store, DATA, athens, today, dayNo, photos, comicNew, fromDudu, plainName, noise, toast, buzz } from './core.js';
import { ROOMS } from './rooms.js';
import { DISTRICTS } from './land.js';
import { waiting } from './surprises.js';
import { found as finds } from './rooms-map.js';
import { app } from './kit.js';
import { findApp, toClaude } from './study-apps.js';
import { wish } from './study-free.js';
import { quiz } from './study-quiz.js';

const one = L => L[Math.floor(Math.random() * L.length)], X = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export const FACE = '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M10 26L9 3l17 11zM54 26l1-23-17 11z" fill="#d9772a"/><path d="M13 20l-1-11 8 6zM51 20l1-11-8 6z" fill="#efb3a4"/><ellipse cx="32" cy="33" rx="25" ry="22" fill="#d9772a"/><path d="M32 11c-3 9-4 14-9 20-6 7-9 9-7 15 3 7 10 9 16 9s13-2 16-9c2-6-1-8-7-15-5-6-6-11-9-20z" fill="#fff6ec"/><ellipse cx="21" cy="30" rx="4.600" ry="5.400" fill="#c98a1e"/><ellipse cx="43" cy="30" rx="4.600" ry="5.400" fill="#c98a1e"/><ellipse cx="21" cy="30" rx="2.200" ry="4.400" fill="#120a04"/><ellipse cx="43" cy="30" rx="2.200" ry="4.400" fill="#120a04"/><path d="M28.500 39h7L32 43z" fill="#e08377"/><path d="M32 43v2.500m0 0c-1.500 2.500-5 2.500-6 .3m6-.3c1.500 2.500 5 2.500 6 .3" stroke="#7a4a2c" stroke-width="1.300" fill="none" stroke-linecap="round"/></svg>';

/* the other files of the land may not be there yet: then he simply says nothing about them */
let guests = null, folk = null; import('./guests.js').then(m => guests = m).catch(() => {}); import('./folk.js').then(m => folk = m).catch(() => {});
const roomOf = id => ROOMS.find(r => r.id === id), open = r => r && (!r.when || r.when());
/* go to the exact place: its district first, then its room */
const place = (id, arg) => () => { const r = roomOf(id); if (!r) return; if (app().city?.where() !== r.d) app().visit(r.d); app().open(id, arg); };

/* ---------- hello: they are old friends. By the hour, and by how long Bubu was away ---------- */
export function hello(h, away) {
  const H = 36e5, by = h < 5 ? ['Still awake, Bubu? Me too. Come here.', 'Hi Bubu. It is very late. I like you anyway.'] : h < 11 ? ['Good morning, Bubu! I missed you!', 'You are up, Bubu! Best part of my morning.', 'Morning, Bubu. I kept your chair warm.'] : h < 18 ? ['Hi Bubu! I missed you!', 'Bubu! Finally somebody with taste.', 'There you are, Bubu. Now it is a good day.'] : ['Hi Bubu! I missed you!', 'You are here, Bubu! Shoes off, it is evening.', 'Bubu! I heard you coming from the stairs.'];
  if (away == null) return 'Hi Bubu! I missed you!';
  if (away < .4 * H) return one(['You again, Bubu. I love it.', 'Back already? Good choice.', 'Hi again, Bubu.']);
  if (away > 60 * H) return one(['Bubu!!! I missed you so much!', 'Look who is here! Come, Bubu, sit with me.', 'Bubu! I told everybody you were coming. I was right.']);
  return one(by);
}

/* ---------- what is new, the most important first ---------- */
export function news(d = new Date()) {
  const L = [], a = athens(d), add = (id, say, b, go) => L.push({ id, say, b, go }), day = today(), free = ['Sat', 'Sun'].includes(a.wd) || a.h >= 18;
  try {
    const now = guests?.evening?.(d); if (now) add('ev-' + now.id, `${(now.hint || now.title).replace('Rio says it is not him', 'It was not me')} It is happening right now, Bubu. Shoes on.`, 'Let’s go', () => app().home());
    else { const next = (guests?.EVENINGS || []).map(e => ({ ...e, ms: new Date(e.from) - d })).filter(e => e.ms > 0 && e.ms < 4 * 864e5).sort((x, y) => x.ms - y.ms)[0]; if (next) { const on = athens(new Date(next.from)); add('soon-' + next.id + day, `${on.key === day ? 'Tonight' : on.wd === 'Sun' ? 'On Sunday' : on.wd === 'Sat' ? 'On Saturday' : 'On ' + new Date(next.from).toLocaleDateString('en-GB', { timeZone: 'Europe/Athens', weekday: 'long' })} at ${on.hm} somebody is coming to WondeRioLand. I know who. Don’t look at me like that, I promised Dudu.`, 'Look around first', () => app().home()); } }
  } catch (e) { console.error(e); }
  if (waiting().length) add('sur-' + waiting()[0].id, waiting().length > 1 ? 'A few things came for you, Bubu. I sat on them, so they are warm.' : 'Something came for you, Bubu. I did not open it. I only smelled it. Twice.', 'Show me', () => app().home());
  const c = comicNew(); if (c && roomOf('comic')) add('comic-' + c.part, 'New part at The Newsstand! Read it to me? I do the voices.', 'Read it', place('comic'));
  const seenL = store.get('riolet', null), nL = DATA.letters.length; if (nL > (seenL ?? 0)) add('let-' + nL, 'There is a letter for you at the harbour. It smells like Dudu.', 'Open it', () => { store.set('riolet', nL); place('letters')(); });
  const f = fromDudu()[0]; if (f) add('love-' + f.id, 'Dudu left something for you on a shelf in the land. It is so you, Bubu.', 'Which shelf?', () => app().open(app().roomFor(f), f.id));
  const nP = photos().length, was = store.get('riopics', null); if (was == null) store.set('riopics', nP); else if (nP > was) add('pic-' + nP, nP - was === 1 ? 'There is a new picture in the museum. Come and see it with me.' : `${nP - was} new pictures in the museum, Bubu! I look good in at least one.`, 'See them', () => { store.set('riopics', nP); place('museum')(); });
  /* every day of the year has these; one after the other, never the same first */
  const E = [], put = (id, say, b, go) => E.push({ id: id + '-' + day, say, b, go }), F = finds().length, out = folk?.away?.(), who = Array.isArray(out) ? out[0] : out;
  if (who) put('walk', 'Bubu, look down there. Somebody famous is out for a walk. Act normal.', 'Where?', () => app().home());
  if (!store.get('answers', {})['q' + dayNo()]) put('question', 'I have today’s question for you, and Dudu gets the same one. I bet I know what you will both say.', 'Ask me', place('question'));
  if (F < 24) put('finds', F ? `You found ${F} of the 24 hidden things. I am proud of you. I also know where number ${F + 1} is.` : 'We hid 24 small things in the land for you. I helped. I mostly slept, but I helped.', 'I want to look', () => app().home());
  put('eight', 'I picked eight things and a photo for you today. They leave at midnight, so hurry.', 'Show me', place('today'));
  put('museum', 'Come to the museum with me? You look at us, I look at you.', 'To the museum', place('museum')); put('club', 'One crossword, you and me? You write, I sit on the solution.', 'One game', place('club'));
  put('files', 'You know they keep a file about me? Read it, Bubu. I need a good lawyer.', 'The Rio Files', place('hide')); put('wheel', 'One round on the Big Wheel, Bubu? Every cabin is a photo. I sit on your side.', 'One round', place('wheel')); put('arcade', 'Treats are falling from the sky at the arcade! Bubu, I need your hands.', 'I have hands', place('arcade'));
  if (DATA.comic.length) put('comicagain', 'Read me the comic again, Bubu? I can’t turn the pages.', 'Read', place('comic'));
  if (a.h >= 21 || a.h < 2) E.unshift({ id: 'night-' + day, say: 'It is late, Bubu. Shall we turn off the land together? That is our part.', b: 'Good night', go: place('night') });
  put('quiz', 'Quick, Bubu, five questions. Films, songs, food. I love it when you get serious about it.', 'Ask me', 'quiz');
  const k = dayNo() % E.length, told = store.get('riotold', []); return [...L, ...E.slice(k), ...E.slice(0, k)].sort((x, y) => told.includes(x.id) - told.includes(y.id)).filter(x => free || x.id.split('-')[0] !== 'arcade');
}

/* ---------- where is it, how does it work ---------- */
const HELP = [
  ['How do I lock my studio?', 'lock password close private key κλειδωμα κλειδωνω κωδικος', 'With a password only you know. I will not tell anyone. I am a cat.', 'Your lock', 'guide:lock'],
  ['What can I do here?', 'guide help studio how use what οδηγος βοηθεια', 'Everything is in your guide, Bubu. I helped. I sat on it.', 'Open the guide', 'guide:guide'],
  ['Who sees what I write?', 'privacy private password account safe sees δεδομενα κωδικος ιδιωτικ', 'Your work stays on this device. The guide says exactly what goes to Dudu.', 'Show me', 'guide:privacy'],
  ['I want to ask for something new', 'wish want new idea like questionnaire θελω ιδεα', 'There is a long list in your guide. Touch all you like. I am in it too.', 'The list', 'guide:likes'],
  ['Ask me something, Rio', 'quiz question ask film κουιζ', 'Five questions, Bubu. I already know I will like the answers.', 'Start', 'quiz'],
  ['How do I go to WondeRioLand?', 'land wonderioland city go μερος πολη', 'Touch the big window, Bubu. I am coming too.', 'Take me', 'land'],
  ['How do I move in the land?', 'move travel drag zoom turn κινηθω', 'One finger travels. Two fingers turn it and bring it closer. Touch a building and it opens.', 'Try it', 'land'],
  ['Where are my surprises?', 'surprise gift present letter δωρο εκπληξη γραμμα', 'New ones wait in the land as a small red parcel. The ones you opened are all in “From Dudu”.', 'Show me', 'room:dudu'],
  ['How do I play music?', 'music song play youtube μουσικη τραγουδι', 'The Record Player plays here while you work. With the phone in your pocket, use YouTube Music on the shelf.', 'The Record Player', 'room:record'],
  ['How do I take a text to Claude?', 'claude text correct κειμενο διορθωσε', 'Open a tool, for example Marking or Email, and touch “To Claude” at the top. It takes your text with it.', 'Try with a text', 'claude'],
  ['How do I put an app on the shelf?', 'app add shelf put εφαρμογη προσθηκη ραφι', 'Go to the end of the shelf and touch “More”. You can put anything there that has a web address.', 'Open the shelf', 'shelf'],
  ['How do I put this on my phone?', 'install phone download icon home εγκατασταση κινητο', 'In Chrome, open the menu with the three dots and choose “Add to Home screen”. Then it opens like any other app.', '', ''],
  ['Is my writing saved?', 'save saved lost backup σωσω χαθηκε', 'Yes, on this phone or laptop, while you write. Pocket can copy your notes and lists. Save important texts and drawings as files.', 'Open Pocket', 'room:pocket'],
  ['What is a free place?', 'free empty place wish need ελευθερο χρειαζομαι', 'An object with no job yet. Touch it, say what you need, and Dudu reads it.', '', ''],
  ['When does my bus come?', 'bus oasa stop λεωφορειο σταση', 'The live times are on OASA, on your shelf. The Bus Office in the land has a story and a song for the ride.', 'The Bus Office', 'room:bus'],
  ['I am sad', 'sad tired stress bad hug λυπη κουραση αγκαλια στεναχωρ', 'Come here, Bubu. I am not going anywhere. And Dudu left something for you.', 'Hug me', 'hug'],
  ['Where is Paris?', 'paris παρις', 'On top of the books, as always. He heard you. You know how he is.', '', ''],
];
const CITY = { desk: '', bus: 'λεωφορειο', museum: 'photo photos picture φωτογραφια φωτογραφιες', club: 'game crossword sudoku puzzle παιχνιδι σταυρολεξο', screen: 'film series movie netflix ταινια σειρα', stage: 'music song μουσικη', kitchen: 'recipe cook συνταγη μαγειρεψω', calm: 'breathe relax rest ηρεμια χαλαρωσω', night: 'sleep good night καληνυχτα υπνος', words: 'translate translation language μεταφραση ιταλικα', comic: 'comic κομικ', letters: 'letter γραμμα', places: 'map trip ταξιδι χαρτης', hide: 'rio cat γατα' };
/* finds the best answer among the help, the rooms and his apps */
export function answer(t, SAY = {}) {
  const v = plainName(t).split(' ').filter(x => x.length > 2 && !/^(the|where|what|how|can|you|for|and|does|pu|ine|pos|den|mu|tha|thelo|open|show|need|want)$/.test(x)); if (!v.length) return [];
  const score = (words, w = 1) => { const W = plainName(words).split(' '); return v.reduce((s, q) => s + Math.max(0, ...W.map(k => k === q ? 3 : k.length > 3 && q.length > 3 && (k.startsWith(q.slice(0, 6)) || q.startsWith(k)) ? 2 : 0)), 0) * w; };
  const L = [...HELP.map(h => ({ s: score(h[0] + ' ' + h[1]), t: h[0], say: h[2], b: h[3], go: h[4] })), ...ROOMS.filter(open).map(r => ({ s: score(`${r.name} ${r.find || ''} ${CITY[r.id] || ''} ${SAY[r.id] || ''}`, 1.1) || score(r.what, .6), t: r.name, say: `${r.what}. It is ${SAY[r.id] ? 'here in the studio' : 'in the land, at ' + DISTRICTS[r.d].name}.`, b: 'Take me there', go: 'room:' + r.id }))], A = findApp(v.join(' ')); if (A) L.push({ s: A.score, t: A.app.n, say: 'On your shelf, or one step away from it.', b: 'Open ' + A.app.n, url: A.app.u });
  const top = Math.max(...L.map(x => x.s)); return top < 1 ? [] : L.filter(x => x.s >= top * .6 && x.s > 1).sort((a, b) => b.s - a.s).slice(0, 4);
}

/* ---------- his bubble and his place in the room ---------- */
export function createRio({ root, room, studio, travel, shelf, claude, hug, SAY }) {
  const n = el('<div class="riob" role="status" aria-live="polite" hidden></div>'); root.append(n); let what = null, tour = -1, quiet = false, tm = 0, back = 0, box = null, first = true, spot = null, nap = 0, i = 0;
  const R = () => room()?.rio, here = () => !!R()?.here(), free = () => studio.on && !studio.tool() && !$('.card,.drawer:not([hidden])', root) && !document.hidden;
  const purr = () => { R()?.joy(); buzz([20, 40, 20]); if (store.get('sound', true)) { const off = noise('purr'); setTimeout(off, 2200); } };
  const shut = () => { n.hidden = true; what = null; root.classList.remove('tour1', 'tour2', 'tour3', 'tour4'); };
  const show = (html, w) => { what = w; n.innerHTML = html; n.hidden = false; n.style.animation = 'none'; n.offsetWidth; n.style.animation = ''; root.dispatchEvent(new Event('riobubble')); };
  const btn = (k, t, c = '') => `<button class="btn ${c}" type="button" data-b="${k}">${t}</button>`;
  /* the first visit: five short lines, and he is gone from the way */
  const TOUR = ['Hi Bubu! I missed you! Look what Dudu made. It is your own studio. I tested all the soft parts.', 'See the window? That is WondeRioLand. Touch the name, and we go together.', 'I put your apps here in front, so you don’t have to look for them. Claude is first. I know you.', 'Everything with a name is a tool for you. There is more on the left and on the right, use the arrows.', 'And if you can’t find something, poke me. I like it. That was all, Bubu. Come, sit.'];
  const guide = k => { tour = k; root.classList.remove('tour1', 'tour2', 'tour3', 'tour4'); if (k >= TOUR.length) { store.set('riotour', true); tour = -1; shut(); return say(); } if (k) root.classList.add('tour' + k); show(`<p>${TOUR[k]}</p><div class="row">${btn('next', k === TOUR.length - 1 ? 'I love it' : 'And then?')}${k < TOUR.length - 1 ? btn('skip', 'Let me look', 'g') : ''}</div>`, 'tour'); };
  function say(more, hi = '') { const L = news(); i = more ? i + 1 : 0; const x = L[i % L.length]; store.set('riotold', [...store.get('riotold', []).filter(q => q !== x.id), x.id].slice(-60)); show(`<button class="ic" type="button" data-b="no" aria-label="Not now">${X}</button>${hi ? `<p class="hi">${esc(hi)}</p>` : ''}<p>${esc(x.say)}</p><div class="row">${btn('go', esc(x.b))}${btn('more', 'What else?', 'g')}${innerWidth < 760 ? '' : btn('ask', 'Ask Rio', 'g')}</div>`, x); }
  const note = () => show(`<p class="nt">Bubu, I am in WondeRioLand. Come and find me when you want. Kisses, R.</p><div class="row">${btn('find', 'Go and find him')}${btn('call', 'Call him back', 'g')}</div>`, 'note');
  n.addEventListener('click', e => {
    const b = e.target.closest('[data-b]')?.dataset.b, x = what; if (!b) return; nap = 0;
    if (b === 'next') guide(tour + 1); if (b === 'skip') guide(99); if (b === 'more') say(true); if (b === 'ask') ask(); if (b === 'call') { shut(); come(true); }
    if (b === 'no') { quiet = true; show(`<p>${one(['Okay, Bubu. I just sit here with you.', 'Then work, Bubu. I watch you. It is my favourite show.', 'Fine by me. Scratch my chin later.'])}</p>`, 'bye'); setTimeout(() => what === 'bye' && shut(), 2600); }
    if (b === 'go') { shut(); x.go === 'quiz' ? ask5() : travel(x.go); } if (b === 'find') { shut(); travel(() => { app().home(); setTimeout(() => toast('He is somewhere down there. Orange, and very pleased with himself.'), 900); }); }
  });
  const ask5 = () => quiz(root, k => { if (k) purr(); });

  /* asking him */
  function ask(q = '') {
    $('.card[data-ask]', root)?.remove(); shut(); if (!here() && root.classList.contains('ready')) come(true);
    const c = el(`<div class="card small" data-ask role="dialog" aria-label="Ask Rio"><div><header><i class="rf">${FACE}</i><h2>Ask Rio</h2><button class="ic" type="button" data-shut aria-label="Close">${X}</button></header><form class="onebox"><input type="search" name="q" placeholder="Where is…? How do I…?" aria-label="Your question" autocomplete="off"><div class="row"><button class="btn">Ask</button><button class="btn g" type="button" data-mic>Speak</button></div></form><div class="ra" aria-live="polite"></div></div></div>`), I = $('input', c), A = $('.ra', c); let res = [];
    const list = () => { A.innerHTML = `<div class="rq">${HELP.map((h, k) => `<button type="button" data-h="${k}">${h[0]}</button>`).join('')}</div>`; };
    const put = L => { res = L; A.innerHTML = L.length ? L.map((x, k) => `<article><h3>${esc(x.t)}</h3><p>${esc(x.say)}</p>${x.url ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.b)}</a>` : x.b ? `<button class="btn" type="button" data-r="${k}">${esc(x.b)}</button>` : ''}</article>`).join('') + '<button class="tx" type="button" data-all>All questions</button>' : `<article><h3>I don’t have that here</h3><p>I looked everywhere, Bubu, even under the rug. Ask Claude, or I tell Dudu to put it here.</p><div class="row"><button class="btn" type="button" data-c>Ask Claude</button><button class="btn g" type="button" data-w>Tell Dudu I need it</button></div></article>`; };
    const go = t => { if (t.trim()) put(answer(t, SAY)); else list(); };
    c.addEventListener('submit', e => { e.preventDefault(); go(I.value); }); I.oninput = () => { if (!I.value.trim()) list(); };
    c.addEventListener('click', e => {
      const d = s => e.target.closest(s)?.dataset; let x; if (e.target === c || d('[data-shut]')) return c.remove(); if (d('[data-all]')) { I.value = ''; list(); } if (d('[data-mic]')) listen(t => { I.value = t; go(t); });
      if (x = d('[data-h]')) { const h = HELP[x.h]; I.value = h[0]; put([{ t: h[0], say: h[2], b: h[3], go: h[4] }]); } if (d('[data-c]')) toClaude(I.value.trim()); if (d('[data-w]')) { wish('rio', I.value.trim()); }
      if (x = d('[data-r]')) { c.remove(); const g = res[x.r].go; if (g === 'land') travel(() => app().home()); else if (g === 'shelf') shelf(); else if (g === 'claude') claude(); else if (g === 'hug') hug(); else if (g === 'quiz') ask5(); else if (g.startsWith('guide:')) studio.guide(g.slice(6)); else { const id = g.slice(5); studio.has(id) ? studio.go(id) : travel(roomOf(id) && open(roomOf(id)) ? place(id) : () => { app().home(); toast('Nothing there yet. It comes when there is something.'); }); } }
    });
    root.append(c); q ? (I.value = q, go(q)) : list(); if (matchMedia('(pointer:fine)').matches) I.focus(); else $('[data-shut]', c).focus({ preventScroll: true });
  }
  function listen(end) { const Rec = window.SpeechRecognition || window.webkitSpeechRecognition; if (!Rec) return toast('This browser cannot listen. Chrome can.'); const r = new Rec(), h = $('.heard', root); let t = ''; r.lang = store.get('miclang', 'el') === 'el' ? 'el-GR' : 'en-GB'; r.interimResults = true; h.hidden = false; h.textContent = 'I am listening…'; buzz(20); r.onresult = e => { t = [...e.results].map(x => x[0].transcript).join(' '); h.textContent = t; }; r.onerror = e => { if (e.error === 'not-allowed') toast('The microphone is blocked here. Allow it in the browser and try again.'); }; r.onend = () => { h.hidden = true; if (t) end(t); }; try { r.start(); } catch { h.hidden = true; } }

  /* coming and going. There is only one Rio: when he is here, he is not in the land */
  const land = v => { try { app().city?.rioHome?.(v); } catch (e) { console.error(e); } };
  function come(now) { clearTimeout(back); if (!R() || here() || R().busy()) return; store.set('rioout', 0); back = setTimeout(() => { if (!studio.on) return; land(true); if (what === 'note') shut(); if (studio.tool()) return R().set(true); R().jump(true, () => { if (!studio.on || !free()) return; if (!store.get('riotour', false)) return guide(0); if (!quiet) say(false, one(now ? ['You called? I ran.', 'Here I am, Bubu.'] : ['Wait for me! You walk fast, Bubu.', 'Home again. That was fun, Bubu.', 'I am back too. Did you miss me?'])); }); }, now ? 250 : 4200); }
  function alone() { if (!here() || R().busy()) return; const go = () => { if (studio.tool()) { R().set(false); land(false); toast('Rio went down to WondeRioLand. He hopes you come and find him.'); } else { shut(); R().jump(false, () => { land(false); if (free()) note(); }); } store.set('rioout', Date.now()); }; if (studio.tool()) return go(); show('<p>You are busy, Bubu, so I go down for a bit. Come and find me when you want, yes?</p>', 'bye'); setTimeout(() => { if (studio.on && here()) go(); }, 3000); }
  let went = false; const tick = () => { if (document.hidden) return; store.set('riolast', Date.now()); if (!studio.on) return; nap++; if (!went && here() && nap >= (studio.tool() ? 28 : 12) && tour < 0 && !$('.card', root)) { went = true; nap = 0; alone(); } }; tm = setInterval(tick, 15000); for (const e of ['pointerdown', 'keydown']) root.addEventListener(e, () => { if (!studio.tool()) nap = 0; }, true);
  return {
    ask, purr, quiz: ask5, box: () => box, spot: () => spot,
    /* he comes in: at the first opening he is already there, later he follows some seconds after him */
    enter() { nap = 0; if (first) { first = false; const last = store.get('riolast', 0), hi = hello(athens().h, last ? Date.now() - last : null); store.set('riolast', Date.now()); R()?.set(true); land(true); setTimeout(() => { if (free()) store.get('riotour', false) ? say(false, hi) : guide(0); }, 700); } else if (here()) { land(true); } else come(); },
    leave(end) { clearTimeout(back); shut(); quiet = false; if (here()) { R().jump(false, () => { land(false); }); setTimeout(end, 420); } else { if (R()?.busy()) R().set(false); land(false); end(); } },
    gone() { clearTimeout(back); shut(); if (here()) R().set(false); land(false); }, /* he was taken away through a search, not through the window */
    room() { nap = 0; if (!here() && store.get('rioout', 0) && !R()?.busy()) note(); }, tool() { nap = 0; if (tour < 0) shut(); },
    tap() { if (!here()) return; purr(); if (tour >= 0) return; if (n.hidden || what === 'bye') say(); else ask(); },
    place(p) { spot = p; if (n.hidden) { box = null; return; } const W = innerWidth, w = n.offsetWidth, h = n.offsetHeight, foot = ($('.shelfbar', root)?.offsetHeight || 90) + 66; let x, y, side = 'none'; if (p.on && p.x > -20 && p.x < W + 20) { const right = W - p.x - p.r * 1.25 > w + 20; side = right ? 'l' : 'r'; x = right ? p.x + p.r * 1.25 : p.x - p.r * 1.02 - w; y = p.y - h * .5; if (x < 10) { x = 10; y = p.y - p.u * .22 - h; side = 'b'; } } else { x = (W - w) / 2; y = innerHeight - foot - h; } y = Math.min(Math.max(90, y), innerHeight - foot - h); x = Math.min(Math.max(10, x), W - w - 10); n.dataset.side = side; n.style.setProperty('--tx', Math.min(w - 26, Math.max(26, p.x - x)) + 'px'); n.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; box = [x, y, w, h]; }
  };
}
