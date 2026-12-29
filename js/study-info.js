// The guide of the studio: what he can do here, for each kind of day, his accounts, what stays private, and the long list of things he can wish for.
// Everything on these pages must be true today. When a tool or something that is sent changes, change the words here too.
import { $, $$, el, store, toast, buzz, chime, copy, DATA } from './core.js';
import { ROOMS } from './rooms.js';
import { LIKES } from './study-likes.js';
import { lockPage, hasLock } from './study-lock.js';

const X = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const TABS = [['guide', 'What you can do'], ['day', 'For your day'], ['accounts', 'Accounts'], ['privacy', 'Privacy'], ['lock', 'Your lock'], ['likes', 'What would you like?']];
const room = id => ROOMS.find(r => r.id === id), go = (id, t, s) => `<button type="button" data-go="${id}"><b>${t || room(id)?.name}</b><small>${s || room(id)?.what}</small></button>`;
const list = L => `<div class="glist">${L.join('')}</div>`, para = L => `<ul class="gul">${L.map(t => `<li>${t}</li>`).join('')}</ul>`;

const PAGE = {
  guide: () => `<p class="lead">This is your place, Bubu. Touch a sign in the room and the tool opens. Nothing here can break.</p>
    <h3>Your working day</h3>${list([go('desk', '', 'Your classes, the weather and your reminders'), go('week', '', 'Your week. Drag a class to another day'), go('marking', '', 'The pile of essays, ready comments in Greek'), go('mail', '', 'Twelve ready replies in Greek and English'), go('pocket', '', 'Quick notes, by hand or by voice')])}
    <h3>Teaching</h3>${list([go('lecture', '', 'Plan a class by minutes and show slides'), go('openers', '', 'Ways to start and end a class, in Greek'), go('refs', '', 'APA 7 references, ready to copy'), go('lab', '', 'Which statistical test, and how many people'), go('lessons', '', 'Your private pupils: what you did, what is next'), go('english', '', 'Ready activities for the two girls')])}
    <h3>Draw, write, listen</h3>${list([go('draw', '', 'A paper without edges. You can send a drawing to Dudu'), go('write', '', 'Write or speak, make slides or a Word file'), go('record', '', 'Music that plays while you work'), go('wall', '', 'Keep videos and links you like')])}
    <h3>Find your way</h3>${para(['Look around: slide with your finger, or use the two buttons at the bottom.', '“All tools” shows everything in one list.', 'The magnifying glass finds anything by its name, in Greek too.', 'With a tool open, “Studio” brings you back to the room, and the buttons next to it take you to the neighbours. On a laptop you can put two tools side by side.', 'The small lights in the room are free places. Touch one and ask for what is missing.'])}
    <h3>Rio helps</h3>${list(['<button type="button" data-act="rio"><b>Ask Rio</b><small>Touch him or his face at the top. Write “essays”, “music” or “bus”, and he takes you there</small></button>', '<button type="button" data-act="shelf"><b>Your shelf</b><small>Your own apps, one touch away. “More” adds and arranges them</small></button>', '<button type="button" data-act="claude"><b>To Claude</b><small>Takes your text to Claude with a ready request</small></button>'])}`,
  day: () => `<p class="lead">Start from what you need right now.</p>
    <h3>Before a class</h3>${list([go('lecture', 'Plan the hour', 'Parts, minutes and slides'), go('openers', 'Find a good opening', 'Questions and activities, ready to use')])}
    <h3>A pile of essays</h3>${list([go('marking', 'Work through the pile', 'One essay at a time, with ready comments'), '<button type="button" data-act="claude"><b>Ask Claude to help</b><small>Copies your text and opens Claude. Take out the student’s name first</small></button>'])}
    <h3>Many emails</h3>${list([go('mail', 'Take a ready reply', 'Change two words and copy it'), '<button type="button" data-act="shelf"><b>Open your mail</b><small>Gmail and Yahoo Mail are on the shelf</small></button>'])}
    <h3>On the bus</h3>${list([go('pocket', 'Catch an idea', 'Say it, and it is written'), '<button type="button" data-act="shelf"><b>When does it come?</b><small>OASA is on the shelf, with live times</small></button>'])}
    <h3>Private lessons</h3>${list([go('lessons', 'Remember each pupil', 'What you did, what is next, what is paid'), go('english', 'English with the girls', 'Games and story dice')])}
    <h3>Something of your own</h3>${list([go('write', 'Write', 'Your text is kept while you write'), go('draw', 'Draw', 'With your finger, a pen or the mouse'), go('record', 'Put music on', 'It plays while you work')])}
    <h3>A hard day</h3>${list(['<button type="button" data-act="hug"><b>Hug me</b><small>The heart at the top. Dudu sees that you needed one</small></button>', '<button type="button" data-act="rio"><b>Tell Rio</b><small>He is a good listener. He is also asleep sometimes</small></button>'])}`,
  accounts: () => `<p class="lead">You never give a password to this app. There is no place here that asks for one of your accounts.</p>
    <h3>How it works today</h3>${para(['No account is connected. The shelf only opens your apps, like icons on your phone.', 'You sign in inside each app, with Google, Microsoft or Yahoo themselves. What you do there does not come back here.', 'The secret word of this app is not one of your passwords. This device remembers it, so you don’t have to type it each time.'])}
    <h3>Easy and safe, on your own phone and laptop</h3>${para(['Sign in once in the real app and stay signed in there. The shelf then opens it.', 'Keep a lock on the phone: a PIN or your finger.', 'Keep passwords in the password manager of your phone or browser, or use a passkey. Never in Pocket, in the Writing Room or in a message.', 'Turn on two-step sign-in for Google, Microsoft and Yahoo. A stolen password alone is then not enough.'])}
    <h3>On a computer at the college</h3>${para(['Use a private window (Incognito) for your mail and for this place.', 'If the browser asks to save a password, say no.', 'Close all private windows when you leave. Save your work somewhere else first: a private window forgets everything.'])}
    <p class="note">If one day you want an account connected, for example your calendar, it will be your choice, on Google’s own page, and you will see first what it can read.</p>`,
  privacy: () => `<p class="lead">Your studio is yours. Dudu does not see what you write, draw or keep here.</p>
    <div class="row"><button class="btn" type="button" data-p2="lock">${hasLock() ? 'Your lock' : 'Lock it with a password'}</button></div>
    <h3>Stays on this device</h3>${para(['Your notes, texts, drawings, lecture plans, marking, pupils, references and changes to your week.', 'The links on your wall, your music and your shelf.', 'It is not on your other devices, and there is no copy anywhere else.'])}
    <h3>Goes to Dudu</h3>${para(['What you send yourself: a drawing or a link “to Dudu”, a wish, and the answers on the last page here.', 'Your answers to Rio’s questions and to the question of the day.', 'Small signs: a hug you asked for, your lamp, “good night”, a photo you keep with a heart, and when you open or answer something Dudu sent you.', 'It goes into a private Google Sheet that Dudu owns.'])}
    <h3>Other services</h3>${para(['When you speak instead of typing, Chrome sends the sound to Google to make the text.', 'Songs and videos come from YouTube, Spotify, Instagram or TikTok. They see what you play, as always.', 'Google Translate and Claude get a text only when you send it there.', 'The weather is for Athens. This place does not ask where you are.'])}
    <h3>So that nothing is lost</h3>${para(['Clearing the data of the browser, or losing the phone, also loses what is only on it.', 'Pocket can copy your notes, plans and lists. Paste the copy in an email to yourself now and then.', 'Texts from the Writing Room and drawings are not in that copy. Save the important ones as files.'])}
    <div class="row"><button class="btn" type="button" data-go="pocket">Open Pocket</button></div>`,
};

/* ---------- what would you like: three stars and a comment for each ---------- */
const HOW = ['', 'a little', 'yes', 'very much'], STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200l2.700 5.700 6.200.8-4.500 4.300 1.100 6.200L12 17.200l-5.500 3 1.100-6.200L3.100 9.700l6.200-.8z"/></svg>', TALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500h16v11h-9l-4.500 4v-4H4z"/></svg>';
/* the first form of this page knew only "yes" (1) and "very much" (2) */
const got = () => { const n = store.get('likestars', null); if (n) return n; const o = store.get('likes', {}), g = {}; for (const k in o) g[k] = o[k] > 1 ? 3 : 2; store.set('likestars', g); return g; };
const said = () => store.get('likesaid', {}), notes = () => store.get('likenotes', {});
const lines = () => { const g = got(), s = said(), c = notes(); return LIKES.map(([id, name, , L]) => { const v = t => g[id + ':' + t] || 0, w = t => (c[id + ':' + t] || '').trim(), t = L.filter(t => v(t) || w(t)).sort((x, y) => v(y) - v(x)).map(t => `${v(t) ? '★'.repeat(v(t)) + ' ' : ''}${t}${w(t) ? ` (“${w(t)}”)` : ''}`); if (s[id]?.trim()) t.push(`“${s[id].trim()}”`); return t.length ? { id, name, t } : null; }).filter(Boolean); };
/* one message holds 2000 letters, so a long part becomes two */
const letters = () => lines().flatMap(({ id, name, t }) => { const out = []; let m = ''; for (const x of t) { if (m && (m + '; ' + x).length > 1700) { out.push(m); m = ''; } m += (m ? '; ' : '') + x; } out.push(m); return out.map((m, i) => ({ key: id + i, text: `What he would like, ${name} → ${m}` })); });
async function send(text) {
  for (let i = 0; i < 4; i++) { const r = await fetch(window.METRO.api, { method: 'POST', body: JSON.stringify({ k: store.get('word', ''), type: 'answer', text }) }).then(r => r.json()); if (r.ok) return true; if (r.error !== 'busy') return false; await new Promise(q => setTimeout(q, 1500)); } return false;
}
function likes(B) {
  B.innerHTML = `<p class="lead">Give stars to what you would like to have here. Leave the rest empty. The small bubble is for a comment.</p><p class="how"><span>${STAR}a little</span><span>${STAR}${STAR}yes</span><span>${STAR}${STAR}${STAR}very much</span></p><p>These are wishes, not promises. Dudu reads them and you choose together.</p>
    <div class="chips jump">${LIKES.map(([id, n]) => `<button class="chip" type="button" data-to="${id}">${n}<i></i></button>`).join('')}</div>
    ${LIKES.map(([id, n, q, L]) => `<section id="lk-${id}"><h3>${n}</h3><p>${q}</p><div class="likes">${L.map((t, i) => `<div class="wish" data-like="${id}:${i}" role="group" aria-label="${t}"><span>${t}</span><div class="wstar">${[1, 2, 3].map(v => `<button type="button" data-v="${v}" aria-label="${HOW[v]}" title="${HOW[v]}">${STAR}</button>`).join('')}</div><button class="wtalk" type="button" data-cm aria-label="A comment" title="A comment">${TALK}</button></div>`).join('')}</div><textarea rows="2" maxlength="1500" data-said="${id}" aria-label="${n}, in your own words" placeholder="Something else, in your own words"></textarea></section>`).join('')}
    <div class="lkend"><p role="status"></p><div class="row"><button class="btn" type="button" data-give>Give it to Dudu</button><button class="btn g" type="button" data-copy>Copy my list</button></div></div>`;
  const by = Object.fromEntries(LIKES.map(l => [l[0], l[3]])), key = d => { const [id, i] = d.split(':'); return id + ':' + by[id][i]; }, P = $('.lkend p', B);
  const draw = () => {
    const g = got(), c = notes(); $$('.wish', B).forEach(b => { const k = key(b.dataset.like), v = g[k] || 0; b.classList.toggle('on', !!v); $$('[data-v]', b).forEach(x => { x.classList.toggle('on', x.dataset.v <= v); x.setAttribute('aria-pressed', +x.dataset.v === v); }); $('.wtalk', b).classList.toggle('on', !!c[k]?.trim()); });
    $$('.jump i', B).forEach((n, i) => { const c = LIKES[i][3].filter(t => g[LIKES[i][0] + ':' + t]).length; n.textContent = c || ''; });
    const n = Object.values(g).filter(Boolean).length, s = Object.values(g).filter(v => v > 2).length, m = Object.values(c).filter(t => t.trim()).length; P.textContent = [n && `${n} with stars`, s && `${s} very much`, m && `${m} comment${m > 1 ? 's' : ''}`].filter(Boolean).join(', ') || 'No stars yet';
  };
  $$('[data-said]', B).forEach(t => { t.value = said()[t.dataset.said] || ''; t.oninput = () => store.set('likesaid', { ...said(), [t.dataset.said]: t.value }); });
  /* the comment opens under its line, and an opened one stays open */
  const comment = (r, focus) => {
    const k = key(r.dataset.like); let t = $('textarea', r);
    if (!t) { t = el('<textarea rows="1" maxlength="300" aria-label="Your comment" placeholder="Your comment"></textarea>'); t.value = notes()[k] || ''; t.oninput = () => { store.set('likenotes', { ...notes(), [k]: t.value }); draw(); }; r.append(t); }
    if (focus) t.focus();
  };
  $$('.wish', B).forEach(r => { if (notes()[key(r.dataset.like)]) comment(r); });
  B.onclick = async e => {
    const q = s => e.target.closest(s), k = q('.wish [data-v]'), j = q('[data-to]'), give = q('[data-give]');
    if (k) { const g = got(), id = key(q('.wish').dataset.like), v = +k.dataset.v; g[id] = g[id] === v ? 0 : v; store.set('likestars', g); buzz(8); draw(); }
    if (q('[data-cm]')) comment(q('.wish'), true);
    if (j) $('#lk-' + j.dataset.to, B).scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (q('[data-copy]')) { const L = lines(); if (!L.length) return toast('Give a star first'); copy(L.map(l => `${l.name}\n${l.t.map(t => '- ' + t).join('\n')}`).join('\n\n')); }
    if (give) {
      const L = letters(), sent = store.get('likesent', {}), todo = L.filter(l => sent[l.key] !== l.text); if (!L.length) return toast('Give a star first');
      if (DATA.preview || store.get('guest', false)) { P.textContent = 'On this device nothing is sent. The list is kept here, and you can copy it.'; return; }
      if (!todo.length) { P.textContent = 'Dudu already has this list.'; return; }
      give.disabled = true; P.textContent = 'On its way…'; let ok = true;
      for (const l of todo) { try { if (!await send(l.text)) { ok = false; break; } sent[l.key] = l.text; store.set('likesent', sent); } catch { ok = false; break; } }
      give.disabled = false; P.textContent = ok ? 'Dudu has your list. You can change it and give it again.' : 'It did not go through. Your list is safe here. Try again in a moment.'; if (ok) chime();
    }
  };
  draw();
}

/* do: what the buttons inside can open */
export function infoCard(root, act, tab = 'guide') {
  $('.card[data-info]', root)?.remove(); store.set('infoseen', true);
  const n = el(`<div class="card" data-info role="dialog" aria-label="Your guide"><div><div class="ghead"><header><h2>Your guide</h2><button class="ic" type="button" data-shut aria-label="Close">${X}</button></header><nav class="gtabs" aria-label="Pages">${TABS.map(([k, t]) => `<button class="chip" type="button" data-p="${k}">${t}</button>`).join('')}</nav></div><div class="gbody"></div></div></div>`), B = $('.gbody', n);
  const show = k => { $$('[data-p]', n).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k)); const t = $(`[data-p="${k}"]`, n); t.parentNode.scrollLeft = t.offsetLeft - 60; B.onclick = null; if (k === 'likes') likes(B); else if (k === 'lock') lockPage(B, { lockNow: act.lockNow }); else B.innerHTML = PAGE[k]() + (k === 'guide' ? '<div class="row"><button class="btn" type="button" data-p2="likes">Tell us what you would like</button></div>' : ''); n.firstElementChild.scrollTop = 0; };
  n.addEventListener('click', e => {
    const q = s => e.target.closest(s); if (e.target === n || q('[data-shut]')) return n.remove(); const p = q('[data-p]')?.dataset.p || q('[data-p2]')?.dataset.p2; if (p) show(p);
    const g = q('[data-go]')?.dataset.go, a = q('[data-act]')?.dataset.act; if (g) { n.remove(); act.room(g); } if (a) { n.remove(); act[a](); }
  });
  root.append(n); show(tab); $('[data-shut]', n).focus({ preventScroll: true }); return n;
}
