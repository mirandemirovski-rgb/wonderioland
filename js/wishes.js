// Midnight. The last seconds of the old year, the new number in the sky, and seven wishes. The pictures are private: they come from the Drive folder "2027" and are never in this code.
import { $, el, esc, calm, buzz, chime, DATA, photoSrc } from './core.js';
import { tune } from './enter.js';
import { air } from './fx.js';
import { fill, nameFor } from './guests.js';
import { WISHES, BLOOD } from './nanny.js';

const NIGHT = Date.parse('2027-01-01T00:00:00+02:00'), wait = ms => new Promise(r => setTimeout(r, ms));
export const toGo = () => NIGHT - Date.now();
/* an old Scottish song that belongs to everybody: [note, how long] */
const SONG = [[262, 1], [349, 1.5], [349, .5], [349, 1], [440, 1], [392, 1.5], [349, .5], [392, 1], [440, 1], [349, 1.5], [349, .5], [440, 1], [523, 1], [587, 3], [587, 1], [523, 1.5], [440, .5], [440, 1], [349, 1], [392, 1.5], [349, .5], [392, 1], [440, 1], [349, 1.5], [294, .5], [294, 1], [262, 1], [349, 3]];
const grid = SONG.flatMap(([f, n]) => [f, ...Array(Math.round(n * 2) - 1).fill(0)]);

/* the count. On the night itself it waits for the real midnight, at any other time it counts from ten */
export async function count(box, st) {
  // the pictures are asked for early, so that they are there in time
  DATA.wish.forEach(p => photoSrc(p).catch(() => {})); const real = toGo() > 0 && toGo() < 6e5 && !st.trying, end = real ? NIGHT : Date.now() + 10900, n = el(`<div class="cnt" aria-live="off"><small>2026</small><b></b><p>${real ? 'Stay here. It comes by itself.' : 'Ten, nine, eight…'}</p></div>`); box.append(n); const b = $('b', n); let was = '';
  while (box.isConnected && Date.now() < end) { const s = Math.ceil((end - Date.now()) / 1000), t = s > 59 ? `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : String(s); if (t !== was) { was = t; b.textContent = t; if (s <= 10) { n.classList.add('ten'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); buzz(14); tune([s === 1 ? 784 : 523], .2, 'sine', .12); st.pose(s); } } await wait(80); }
  if (!box.isConnected) return; $('small', n).textContent = 'Happy New Year'; $('p', n).textContent = ''; b.textContent = '2027'; n.classList.add('new'); buzz([30, 50, 30, 50, 120]); chime(); st.party(); const word = air(document.body, 'fireword', { word: '2027' }); document.body.lastElementChild.classList.add('over'); st.sky(word); tune(grid, .21, 'triangle', .11); tune(grid.map(f => f / 2), .21, 'sine', .07);
  await wait(calm ? 500 : 2600); n.classList.add('off'); await wait(700); n.remove(); await wait(calm ? 200 : 2200); await st.card('Hello, 2027'); await wait(1600);
}
/* seven wishes. A picture with each, when there is one */
export async function film(box, begin) {
  const P = DATA.wish, L = WISHES, N = Math.max(L.length, P.length), f = el('<div class="film" aria-live="polite"><figure></figure><div class="dots"></div></div>'), fig = $('figure', f); box.append(f); await wait(30); f.classList.add('on'); begin?.(); let skip = null;
  f.onclick = e => { e.stopPropagation(); skip?.(); };
  for (let i = 0; i < N && box.isConnected; i++) {
    const [who, text] = L[i % L.length], p = P[i]; let src = ''; if (p) src = await Promise.race([photoSrc(p).catch(() => ''), wait(9000).then(() => '')]);
    fig.classList.remove('on'); await wait(calm ? 0 : 380); if (!box.isConnected) break; fig.innerHTML = `${src ? `<img alt="" src="${src}" style="--r:${(i % 2 ? 1 : -1) * (1 + i % 3 * .5)}deg">` : ''}<figcaption class="${src ? '' : 'solo'}">${esc(fill(text))}<small>${esc(who === 'all' ? 'From everybody' : `From ${st_(who)}`)}</small></figcaption>`; $('.dots', f).innerHTML = Array.from({ length: N }, (_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join(''); const im = $('img', fig); if (im) await im.decode().catch(() => im.remove());
    fig.classList.add('on'); await new Promise(r => { const t = setTimeout(r, 7500); skip = () => { clearTimeout(t); buzz(6); r(); }; });
  }
  f.classList.remove('on'); await wait(450); f.remove();
}
const st_ = id => BLOOD(id) || nameFor(id);
