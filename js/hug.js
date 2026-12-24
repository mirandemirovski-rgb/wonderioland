// "Hug me": one button for the heavy moments. Hold it, then one warm thing opens. No counting, no goals.
import { $, el, esc, store, calm, hash, today, season, shuffle, pick, photos, img, DATA, pal, fillPals, buzz, chime, tell, toast, noise, popSpot, watchPop } from './core.js';
import { art } from './art.js';
import { link, app } from './kit.js';
import * as C from './content.js';

/* Only examples, to show how a line looks. The real ones come from the "Hugs" tab of the private sheet. */
const EXAMPLES = ['You do not have to be brilliant right now. Sit down first.', 'Put the bag down. The day can carry itself for five minutes.', 'Whatever they said today, I am on your side.', 'You made it through this day. That is enough for one day.', 'Close your eyes. I am hugging you. Slowly. Very professionally.', 'The essays will still be there tomorrow. Sadly. But so will I.'];
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.3-8.5 11.3z"/></svg>';

const music = () => DATA.loves.filter(x => x.kind === 'song' && x.sure && ['calm', 'romantic', 'happy', 'cozy'].includes(x.mood) && (x.season === 'all' || x.season === season()));
const joys = () => DATA.loves.filter(x => x.cat === 'small-joys' && (x.season === 'all' || x.season === season()));
const lines = () => DATA.hugs.map(x => x.text).filter(Boolean);
const rioFree = () => photos('rio').length > 0;

const KINDS = {
  photo: { can: () => photos('us').length, show: b => { const p = fresh('photo', photos('us'), x => x.id || x.src); const f = el('<figure class="hp"></figure>'); f.append(img(p)); if (p.caption) f.append(el(`<figcaption>${esc(p.caption)}</figcaption>`)); b.append(f, el('<h2>This happened. And it was good.</h2>')); } },
  line: { can: () => lines().length || DATA.preview, show: b => { const own = lines(), t = fresh('line', own.length ? own : EXAMPLES, x => x); b.append(el(`<blockquote>${esc(t)}</blockquote>`), el(`<p class="note">${own.length ? 'Dudu' : 'An example line. The real ones will come from Dudu.'}</p>`)); } },
  song: { can: () => music().length, show: b => { const x = fresh('song', music(), q => q.id); b.append(el(`<div class="hs"><div class="art">${art(x)}${popSpot(x)}</div><h2>${esc(x.title)}</h2><p>${esc(x.by)}</p>${link(x, 'btn')}<p class="note">One song. Nothing else for four minutes.</p></div>`)); watchPop(); } },
  breathe: { can: () => true, show: breathe },
  law: { can: rioFree, show: b => { b.append(el(`<p>By order of Mayor Rio</p>`), el(`<blockquote>${esc(fresh('law', C.LAWS, x => x))}</blockquote>`), el('<p class="note">Valid at once. Complaints are not read.</p>')); } },
  joy: { can: () => joys().length, show: b => { const x = fresh('joy', joys(), q => q.id); b.append(el(`<div class="hs"><div class="art">${art(x)}</div><h2>${esc(x.title)}</h2><p>${esc(x.text)}</p></div>`)); } },
};
/* every photo, line and song comes once before any comes back */
function fresh(kind, list, key) {
  const all = store.get('hugseen', {}); let seen = all[kind] || [], left = list.filter(x => !seen.includes(hash(key(x)))); if (!left.length) { left = list; seen = seen.slice(-1); if (list.length > 1) left = list.filter(x => !seen.includes(hash(key(x)))); }
  const x = pick(left); store.set('hugseen', { ...all, [kind]: [...seen, hash(key(x))] }); return x;
}
function nextKind() {
  let bag = store.get('hugbag', []); const last = store.get('huglast', ''); let i = bag.findIndex(k => KINDS[k]?.can());
  if (i < 0) { bag = shuffle(Object.keys(KINDS)); if (bag[0] === last) bag.push(bag.shift()); i = bag.findIndex(k => KINDS[k].can()); }
  const k = bag.splice(i, 1)[0]; store.set('hugbag', bag); store.set('huglast', k); return k;
}

function breathe(b, clean) {
  const rio = rioFree() && Math.random() < .6;
  const n = el(`<div class="hb"><div class="ball"></div><h2 aria-live="polite">Breathe in</h2><p class="note">${rio ? 'Breathe with Rio, four times.' : 'Four slow breaths, together.'}</p><button class="btn g" type="button" aria-pressed="false">${rio ? 'With a soft purr' : 'With soft rain'}</button></div>`), ball = $('.ball', n), h = $('h2', n), s = $('button', n); let off = null, tm, k = 0;
  if (rio) ball.append(img(pick(photos('rio')))); else ball.innerHTML = pal('love', 230); b.append(n); fillPals();
  const step = () => {
    if (k === 8) { h.textContent = 'Good. That is all.'; ball.style.transitionDuration = '1.5s'; ball.style.transform = 'scale(.9)'; return; }
    const inn = k % 2 === 0; h.textContent = inn ? 'Breathe in' : 'Breathe out'; ball.style.transitionDuration = (inn ? 4 : 6) + 's'; if (!calm) ball.style.transform = inn ? 'scale(1)' : 'scale(.74)'; if (inn) buzz(25); k++; tm = setTimeout(step, inn ? 4000 : 6000);
  };
  tm = setTimeout(step, 60);
  s.onclick = () => { if (off) { off(); off = null; } else off = noise(rio ? 'purr' : 'rain'); s.setAttribute('aria-pressed', !!off); };
  clean(() => { clearTimeout(tm); off && off(); });
}

export function hug() {
  if ($('.hug')) return;
  const face = pal('love', 260), n = el(`<section class="hug" role="dialog" aria-label="A hug" tabindex="-1"><button class="ic" type="button" data-x aria-label="Close">${app().ico('x')}</button><div class="hin"></div></section>`), box = $('.hin', n);
  let ends = [], raf = 0, beat = 0; const wipe = () => { ends.forEach(f => f()); ends = []; cancelAnimationFrame(raf); clearInterval(beat); box.innerHTML = ''; };
  const quit = () => { wipe(); n.classList.remove('on'); setTimeout(() => n.remove(), calm ? 0 : 450); };

  const hold = () => {
    wipe(); n.style.setProperty('--g', 0);
    box.innerHTML = `<div class="hf"><i></i><i></i><i></i>${face || `<span class="hh">${HEART}</span>`}</div><h1>Come here.</h1><p>Press the heart and stay a moment.</p><button class="hold" type="button" aria-label="Hold for a hug">${HEART}</button>`; fillPals();
    const b = $('.hold', box); let g = 0, on = false, down = false, last = 0;
    const pulse = () => buzz([28, 110, 45]);
    const tick = t => { const d = Math.min(.05, (t - last) / 1000 || 0); last = t; g += d / (down ? 2.6 : 3.4); n.style.setProperty('--g', Math.min(1, g).toFixed(3)); if (g >= 1) { clearInterval(beat); chime(); gift(); } else raf = requestAnimationFrame(tick); };
    const go = () => { if (on) return; on = true; last = performance.now(); $('h1', box).textContent = 'I have you.'; $('p', box).textContent = 'Shoulders down. Jaw soft.'; pulse(); beat = setInterval(pulse, 950); raf = requestAnimationFrame(tick); };
    b.onpointerdown = () => { down = true; go(); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { down = false; }; b.onclick = go; b.oncontextmenu = e => e.preventDefault(); // letting go early still ends in a hug
    b.focus({ preventScroll: true });
  };
  const gift = () => {
    wipe(); n.style.setProperty('--g', 1); const k = nextKind(), g = el(`<div class="gift" data-k="${k}"></div>`); box.append(g);
    try { KINDS[k].show(g, f => ends.push(f)); } catch (e) { console.error(e); g.innerHTML = '<blockquote>Just a hug, then. The best kind.</blockquote>'; }
    box.append(el(`<div class="row"><button class="btn" type="button" data-q>I feel better</button><button class="btn g" type="button" data-m>One more hug</button></div>`), el('<button class="tl2" type="button" data-t>Tell Dudu I needed a hug</button>')); box.scrollTop = 0;
  };
  n.addEventListener('click', e => {
    if (e.target.closest('[data-x],[data-q]')) quit();
    if (e.target.closest('[data-m]')) hold();
    const t = e.target.closest('[data-t]'); if (t) { t.disabled = true; if (DATA.preview) toast('Not sent. This starts working with the private sheet.'); else { tell('hug', 'He needed a hug'); toast('Dudu will see it'); } }
  });
  document.body.append(n); hold(); n.offsetWidth; n.classList.add('on');
}
