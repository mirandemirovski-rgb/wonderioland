// The lock of the studio. He sets the password himself, on his own device. It is never sent, and only a fingerprint of it is kept here.
// It closes the door of the app. It does not scramble what is saved on the device: the lock of the phone protects that.
import { $, el, store, toast, copy, chime } from './core.js';

const KEY = 'slock', AWAY = 5 * 60000, X = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), salt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
async function print(word, s) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(word.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(s), iterations: 250000 }, k, 256)); }
const saved = () => store.get(KEY, null), tidy = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
/* no letters that look alike */
const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(12))].map(n => A[n % A.length]).join('').replace(/(.{4})(?=.)/g, '$1-'); };

let open = false, hid = 0;
export const hasLock = () => !!saved(), locked = () => hasLock() && !open, others = () => store.get('guest', false);
/* after five wrong ones, half a minute of rest */
const rest = () => { const t = store.get('slockt', { n: 0, at: 0 }); return t.n >= 5 ? Math.max(0, Math.ceil((t.at + 30000 - Date.now()) / 1000)) : 0; };
async function right(word, code) {
  const s = saved(); if (!s) return true; const ok = await print(code ? tidy(word) : word, s.s) === (code ? s.c : s.h);
  if (ok) store.set('slockt', { n: 0, at: 0 }); else store.set('slockt', { n: store.get('slockt', { n: 0 }).n + 1, at: Date.now() }); return ok;
}
async function set(word) { const s = salt(), c = newCode(), rec = { s, h: await print(word, s), c: await print(tidy(c), s) }; if (!store.set(KEY, rec)) return ''; open = true; return c; }

/* ---------- the closed door ---------- */
export const doorOff = () => $('#slock')?.remove();
/* then: what to do when it opens. land: the way out for everybody else */
export function askDoor(then, land) {
  doorOff(); let code = false;
  const n = el(`<section id="slock" aria-label="The studio is locked"><form><h1>Bubu’s Studio</h1><p class="say"></p><label class="f"><span></span><input name="w" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><p class="err" role="status"></p><div class="row"><button class="btn">Open</button><button class="btn g" type="button" data-land>To WondeRioLand</button></div><button class="tx" type="button" data-code></button></form></section>`), i = $('input', n), E = $('.err', n);
  const face = () => { $('.say', n).textContent = code ? 'Write the rescue code you kept when you made the password. Then you choose a new one.' : 'This room is private. Only Bubu has the password.'; $('label span', n).textContent = code ? 'Rescue code' : 'Password'; i.type = code ? 'text' : 'password'; $('[data-code]', n).textContent = code ? 'I remember the password' : 'I forgot it'; i.value = ''; E.textContent = ''; };
  $('[data-code]', n).onclick = () => { code = !code; face(); i.focus(); }; $('[data-land]', n).onclick = () => { doorOff(); land(); };
  $('form', n).onsubmit = async e => {
    e.preventDefault(); const r = rest(); if (r) { E.textContent = `Too many tries. Wait ${r} seconds.`; return; } const b = $('.btn', n); b.disabled = true; const ok = await right(i.value, code); b.disabled = false; if (!n.isConnected) return;
    if (!ok) { E.textContent = 'That is not it. Try again.'; i.select(); return; } open = true; doorOff(); then(); if (code) lockCard($('#study') || document.body, true);
  };
  face(); document.body.append(n); i.focus({ preventScroll: true });
}

/* ---------- his page: make it, change it, take it away ---------- */
export function lockPage(B, { fresh = false, lockNow } = {}) {
  const form = (title, old) => `<form class="lkf"><h3>${title}</h3>${old ? '<label class="f">Your password now<input name="o" type="password" autocomplete="off" required></label>' : ''}<label class="f">New password, 6 letters or numbers at least<input name="a" type="password" autocomplete="off" minlength="6" required></label><label class="f">The same again<input name="b" type="password" autocomplete="off" required></label><p class="err" role="status"></p><div class="row"><button class="btn">${old || fresh ? 'Change it' : 'Lock my studio'}</button></div></form>`;
  const show = () => {
    const on = hasLock();
    B.innerHTML = `<p class="lead">${fresh ? 'You are in. Now choose a new password.' : on ? 'Your studio has a lock.' : 'Lock your studio with a password that only you know. Choose it yourself, when nobody is looking.'}</p>
      ${on && !fresh ? '<div class="row"><button class="btn" type="button" data-now>Lock it now</button></div>' : ''}${form(on ? 'Change the password' : 'Your password', on && !fresh)}
      <h3>Good to know</h3><ul class="gul"><li>The password stays on this device. It is not sent anywhere. Dudu cannot see it or change it from another device.</li><li>The studio asks for it each time you open the app, and after five minutes away.</li><li>Without it, only WondeRioLand opens. Your notes also stay out of the search there.</li><li>Your notes, texts and drawings do not change when you add, change or remove the lock.</li><li>Choose one that you use nowhere else. If Chrome offers to save it, say no, or it may fill it in for somebody else.</li><li>It closes the door of this app. It does not encrypt what is saved, so a lock on the phone itself is still the most important one.</li><li>On another phone or laptop you make it again. Your things are not there anyway.</li></ul>
      ${on && !fresh ? '<h3>Take the lock away</h3><form class="lkx"><label class="f">Your password<input name="o" type="password" autocomplete="off" required></label><p class="err" role="status"></p><div class="row"><button class="btn g">Remove the lock</button></div></form>' : ''}`;
    const f = $('.lkf', B), x = $('.lkx', B); if ($('[data-now]', B)) $('[data-now]', B).onclick = () => lockNow?.();
    const old = async g => { const r = rest(), E = $('.err', g); if (r) { E.textContent = `Too many tries. Wait ${r} seconds.`; return false; } if (!await right(g.elements.o.value, false)) { E.textContent = 'Your password now is not right.'; return false; } return true; };
    f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements, E = $('.err', f); E.textContent = ''; if (v.a.value.length < 6) { E.textContent = 'At least 6 letters or numbers.'; return; } if (v.a.value !== v.b.value) { E.textContent = 'The two are not the same.'; return; }
      const b = $('.btn', f); b.disabled = true; if (v.o && !await old(f)) { b.disabled = false; return; } const c = await set(v.a.value); if (!c) { b.disabled = false; return; } fresh = false; chime(); code(c);
    };
    if (x) x.onsubmit = async e => { e.preventDefault(); if (!await old(x)) return; store.set(KEY, null); toast('The lock is off'); show(); };
  };
  const code = c => {
    B.innerHTML = `<p class="lead">The lock is on. One last thing, and it is important.</p><h3>Your rescue code</h3><p class="rcode">${c}</p><p>It opens the studio if you forget the password. You see it only now. Write it on paper, or keep it in your password manager. Not in this app, and don’t show it to Dudu.</p><p>Without the password and without this code, nobody can open the door again, not even Dudu. The only way is to clear the data of this app in the browser, and then your notes and drawings are gone too.</p><div class="row"><button class="btn" type="button" data-kept>I kept it</button><button class="btn g" type="button" data-cp>Copy it</button></div>`;
    $('[data-cp]', B).onclick = () => copy(c); $('[data-kept]', B).onclick = show; B.closest('.card > div')?.scrollTo(0, 0);
  };
  show();
}
/* after the rescue code: only this page, on its own */
function lockCard(root) {
  const n = el(`<div class="card" role="dialog" aria-label="A new password"><div><header><h2>A new password</h2><button class="ic" type="button" data-shut aria-label="Close">${X}</button></header><div class="gbody"></div></div></div>`);
  $('[data-shut]', n).onclick = () => n.remove(); root.append(n); lockPage($('.gbody', n), { fresh: true });
}
/* away: called when he was gone for more than five minutes */
export function onAway(f) { document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); return; } if (hid && Date.now() - hid > AWAY && hasLock() && open) { open = false; f(); } hid = 0; }); }
export const shut = () => { open = false; };
