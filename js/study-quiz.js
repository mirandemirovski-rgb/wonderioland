// Rio asks what he loves: films, series, songs, places, books and all the rest. What he says changes the app at once on his device and goes to Dudu, and Rio says so openly.
import { $, el, esc, store, DATA, KINDS, retaste, call, tell, today, toast, chime, shuffle, plainName, popSpot } from './core.js';

const CATS = [['', 'Anything'], ['film', 'Films'], ['series', 'TV shows'], ['song', 'Music'], ['place', 'Places'], ['book', 'Books'], ['person', 'Stars'], ['show', 'Musicals'], ['food', 'Food'], ['drink', 'Drinks'], ['game', 'Games'], ['style', 'Style'], ['tradition', 'Feasts'], ['joy', 'Small joys'], ['animal', 'Animals'], ['word', 'Words'], ['idea', 'Ideas']];
const LINE = { film: ['Would you watch it again tonight?', 'Popcorn or no popcorn?'], series: ['One more episode, or never again?', 'Does it deserve the whole couch?'], song: ['Louder, or next?', 'Do you sing it when nobody is there?'], place: ['Would you pack a bag for it?', 'Window seat to here?'], book: ['Next to your bed, or on the top shelf?', 'Would you lend it, or hide it?'], person: ['Star, or just famous?', 'Would you give them your seat on the bus?'], food: ['Second plate?', 'Would you share it with me? Answer carefully.'], drink: ['Another one?', 'Yours, or for a guest?'], show: ['Standing ovation, or early taxi?'], animal: ['Friend, or lunch? I am asking for a cat.'], any: ['Yes, or no?', 'Tell me the truth. I can keep a face.'] };
const OWN = { film: 'Which film can you watch every year?', series: 'Which series would you start again tonight?', song: 'Which song do you never skip?', place: 'Where would you go tomorrow, if the bus went there?', book: 'Which book stayed with you?', person: 'Who is a real star?', food: 'What would you eat on your best day?', drink: 'What do you order without looking at the menu?', show: 'Which show should everybody see once?', game: 'Which game always wins you?', style: 'What always looks good?', any: 'What do you love that I forgot to ask?' };
const ANS = { love: ['Good taste. I was worried.', 'I knew it. I know everything.', 'It goes on the good shelf.', 'Finally, somebody with standards.'], no: ['Gone. We will not speak of it again.', 'I never liked it either.', 'Pushed off the table. My speciality.'], skip: ['Then it is something to discover.', 'Noted. Mysterious.'], own: ['I will tell Dudu to look for it.', 'Written down, with my own paw.'] };
const one = L => L[Math.floor(Math.random() * L.length)], said = () => store.get('taste', {});

/* one answer: kept here, shown at once, and sent. An older script does not know "taste", so it gets the same as an answer */
function save(x, says) {
  const t = said(); if (x.own) store.set('tasteown', [{ title: x.title, kind: x.kind }, ...store.get('tasteown', []).filter(o => plainName(o.title) !== plainName(x.title))].slice(0, 300)); else { t[x.id] = says; store.set('taste', t); } retaste();
  if (DATA.preview || store.get('guest', false) || says === 'skip') return; const plain = `Rio’s quiz, ${KINDS[x.kind]?.[0] || x.kind} → ${says === 'no' ? 'not for him' : 'he loves'}: ${x.title}${x.by ? `, ${x.by}` : ''}`;
  fetch(window.METRO.api, { method: 'POST', body: JSON.stringify({ k: store.get('word', ''), type: 'taste', text: JSON.stringify({ id: x.id || '', title: x.title, by: x.by || '', kind: x.kind, says }) }) }).then(r => r.json()).then(r => { if (r.error === 'unknown') tell('answer', plain); }).catch(() => {});
}

/* five small questions: three cards, one choice between two, and one in his own words */
export function quiz(root, end) {
  $('.card[data-quiz]', root)?.remove(); let kind = store.get('quizkind', ''), step = 0, round = [], n5 = 0, busy = false;
  const n = el('<div class="card small" data-quiz role="dialog" aria-label="Rio asks"><div><header><h2>Rio asks</h2><button class="ic" type="button" data-shut aria-label="Close"><svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="chips slide" role="group" aria-label="About"></div><div class="qz" aria-live="polite"></div><p class="note">I tell Dudu what you say. That is how the good things find you.</p></div></div>'), Q = $('.qz', n);
  const deal = () => { const done = said(), P = shuffle(DATA.loves.filter(x => !x.own && !(x.id in done) && (!kind || x.kind === kind))), a = P[3], b = a && P.slice(4).find(y => y.kind === a.kind); round = [...P.slice(0, 2).map(x => ({ x })), ...(a && b ? [{ a, b }] : []), ...P.slice(2, 3).map(x => ({ x })), { own: kind || one(['film', 'series', 'song', 'place', 'book', 'food', 'any']) }]; step = 0; draw(); };
  const chips = () => { $('.chips', n).innerHTML = CATS.map(([k, t]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === kind}">${t}</button>`).join(''); };
  const by = x => esc([x.by, x.year].filter(Boolean).join(', ')), pic = x => { const p = popSpot(x); return p ? `<div class="qp">${p}</div>` : ''; };
  function draw() {
    const q = round[step], bar = `<div class="qb" aria-label="Question ${Math.min(step + 1, round.length)} of ${round.length}">${round.map((_, i) => `<i class="${i < step ? 'on' : i === step ? 'now' : ''}"></i>`).join('')}</div>`;
    if (!q) { Q.innerHTML = `${bar}<h3>${n5 ? 'That is all. You were almost interesting.' : 'You skipped everything. I respect that.'}</h3><p>${n5 ? `${n5} ${n5 === 1 ? 'answer goes' : 'answers go'} to Dudu.` : ''}</p><div class="row"><button class="btn" type="button" data-again>Five more</button><button class="btn g" type="button" data-shut>Enough for today</button></div>`; $('[data-again]', Q).focus({ preventScroll: true }); return; }
    if (q.x) Q.innerHTML = `${bar}${pic(q.x)}<small>${KINDS[q.x.kind]?.[0] || CATS.find(c => c[0] === q.x.kind)?.[1] || ''}</small><h3>${esc(q.x.title)}</h3><p class="by">${by(q.x)}</p><p>${one(LINE[q.x.kind] || LINE.any)}</p><div class="row"><button class="btn" type="button" data-a="love">Love it</button><button class="btn g" type="button" data-a="no">Not for me</button><button class="btn g" type="button" data-a="skip">I don’t know it</button></div>`;
    else if (q.a) Q.innerHTML = `${bar}<p>Only one can stay on the couch.</p><div class="vs">${[q.a, q.b].map((x, i) => `<button type="button" data-v="${i}"><b>${esc(x.title)}</b><small>${by(x)}</small></button>`).join('<em>or</em>')}</div><div class="row"><button class="btn g" type="button" data-v="2">Both</button><button class="btn g" type="button" data-v="3">Neither</button></div>`;
    else Q.innerHTML = `${bar}<h3>${OWN[q.own] || OWN.any}</h3><form><input name="t" maxlength="120" aria-label="Your answer" placeholder="Write it here" autocomplete="off"><div class="row"><button class="btn">Tell Rio</button><button class="btn g" type="button" data-a="skip">Skip</button></div></form>`;
  }
  const next = (t, count) => { if (count) n5 += count; busy = true; Q.innerHTML = `<h3 class="qs">${t}</h3>`; chime(); setTimeout(() => { busy = false; if (!n.isConnected) return; step++; draw(); }, 1050); };
  n.addEventListener('click', e => {
    const d = e.target.closest('button')?.dataset; if (e.target === n || d && 'shut' in d) { n.remove(); store.set('quizday', today()); return end && end(n5); } if (!d || busy) return;
    if (d.k != null) { kind = d.k; store.set('quizkind', kind); chips(); deal(); } if ('again' in d) deal(); const q = round[step];
    if (d.a) { if (q.x) save(q.x, d.a); next(one(ANS[d.a]), d.a === 'skip' ? 0 : 1); }
    if (d.v) { const L = [q.a, q.b], v = +d.v; if (v < 2) save(L[v], 'love'); else L.forEach(x => save(x, v === 2 ? 'love' : 'no')); next(one(ANS[v === 3 ? 'no' : 'love']), v < 2 ? 1 : 2); }
  });
  n.addEventListener('submit', e => { e.preventDefault(); const f = e.target.elements.t, t = f.value.trim(), q = round[step]; if (!t) return f.focus(); save({ own: true, title: t, kind: q.own === 'any' ? 'joy' : q.own }, 'love'); next(one(ANS.own), 1); });
  chips(); deal(); root.append(n); $('[data-shut]', n).focus({ preventScroll: true });
}
