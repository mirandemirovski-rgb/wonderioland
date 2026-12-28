// The Newsstand: a comic in parts. The pages come from the private folder, never from the code.
import { $, $$, el, esc, store, calm, niceDate, buzz, DATA, img, pal, chime, toast } from './core.js';
import { room, app } from './kit.js';
import { book } from './book.js';

/* Empty pages in three shapes, so the reader can be tried before the first drawing exists. Preview only. */
const blank = (n, w, h) => ({ id: 'blank' + n, caption: `Empty page ${n}`, src: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#fffaf0"/><rect x="40" y="40" width="${w - 80}" height="${h - 80}" fill="none" stroke="#2a1b2e" stroke-width="5" stroke-dasharray="22 16"/><g text-anchor="middle" fill="#2a1b2e" font-family="sans-serif"><text x="50%" y="${h / 2 - 10}" font-size="64" font-weight="700">Page ${n}</text><text x="50%" y="${h / 2 + 56}" font-size="34">Your drawing goes here</text></g></svg>`) });
const SAMPLE = { part: 'Test part', title: 'Only to try the reader', sample: true, pages: [blank(1, 900, 1300), blank(2, 900, 600), blank(3, 900, 1300), blank(4, 900, 900)] };
const shelf = () => DATA.comic.length ? DATA.comic : DATA.preview ? [SAMPLE] : [];
/* how many pages a part has: for a PDF this is known after he has opened it once */
const size = c => c.pages.some(p => p.book) ? store.get('comicsize', {})[c.part] || 0 : c.pages.length;
const seen = () => store.get('comic', {}), mark = (part, page) => store.set('comic', { ...seen(), [part]: page });

room('comic', 'velvet', 'The Newsstand', 'A story in parts, made only for you', (b, w) => {
  const draw = () => {
    const L = shelf(), at = seen(), next = DATA.comicInfo.next;
    b.innerHTML = `<p class="lead">${L.length && !L[0].sample ? 'Every part waits here. Read it again whenever you like.' : 'The first part is being drawn. This is only an empty shelf with good light.'}</p>
      <div class="posters">${L.map((c, i) => `<button type="button" data-i="${i}" aria-label="Read ${esc(c.part)}"><span class="pp" data-cover="${i}"></span><b>${esc(c.part)}${c.title ? `<small>${esc(c.title)}</small>` : ''}<small>${c.sample ? 'Test pages' : !(c.part in at) ? 'New' : at[c.part] >= size(c) - 1 ? 'Read' : `Page ${at[c.part] + 1} of ${size(c)}`}</small></b></button>`).join('')}</div>
      ${next ? `<p class="big" style="margin-top:22px">The next part arrives on ${niceDate(next)}.</p>` : ''}${L.length ? '' : pal('work', 150)}`;
    $$('[data-cover]', b).forEach(n => n.append(img(L[+n.dataset.cover].pages[0], '', '')));
  };
  draw(); w.wake = draw; b.onclick = e => { const i = e.target.closest('[data-i]'); if (i) read(+i.dataset.i, draw); };
}, { w: 860, find: 'comic story parts read drawings pages' });

/* A PDF comes from far: he sees that it is on its way, and he can change his mind. */
async function unfold(c) {
  const n = el(`<div class="cmc" role="dialog" aria-label="${esc(c.part)}"><header><h2>${esc(c.part)}</h2><button class="ic" type="button" data-x aria-label="Close">${app().ico('x')}</button></header><p class="big wait" role="status">Opening the pages. A big comic takes a few seconds.</p></div>`); $('[data-x]', n).onclick = () => n.remove(); document.body.append(n);
  try {
    const pages = (await Promise.all(c.pages.map(p => p.book ? book(p.book) : [p]))).flat(); if (!n.isConnected) return null;
    store.set('comicsize', { ...store.get('comicsize', {}), [c.part]: pages.length }); return { ...c, pages };
  } catch (e) { console.error(e); if (n.isConnected) toast('This comic did not open. Try again in a minute.'); return null; } finally { n.remove(); }
}

/* The reader: pages one under the other, as a phone likes it. It opens where he stopped. */
async function read(k, done) {
  const L = shelf(); let c = L[k]; if (!c || $('.cmc')) return;
  if (c.pages.some(p => p.book)) { c = await unfold(c); if (!c) return; }
  let big = false, now = -1, cur = Math.min(seen()[c.part] || 0, c.pages.length - 1); if (cur === c.pages.length - 1) cur = 0;
  const n = el(`<div class="cmc" role="dialog" aria-label="${esc(c.part)}"><header><h2>${esc(c.part)}</h2><output aria-live="off"></output><button class="chip" type="button" data-big aria-pressed="false">Bigger</button><button class="ic" type="button" data-x aria-label="Close">${app().ico('x')}</button></header><div class="pages" tabindex="0">${c.pages.map((p, i) => `<div class="pg" data-p="${i}"></div>`).join('')}<div class="end"><p class="big">${c.sample ? 'The end of the test.' : 'To be continued.'}</p><div class="row">${L[k + 1] ? '<button class="btn" type="button" data-next>Next part</button>' : ''}<button class="btn g" type="button" data-x>Back to the kiosk</button></div></div></div></div>`);
  const box = $('.pages', n), P = $$('.pg', n), made = []; c.pages.forEach((p, i) => { if (p.shape) P[i].style.aspectRatio = p.shape; });
  // a page counts only when he stays on it, so a jump while the size changes is not remembered
  let wait = 0; const keep = () => { clearTimeout(wait); if (!c.sample && now >= 0) mark(c.part, Math.max(now, seen()[c.part] || 0)); };
  const page = i => { if (i === now) return; now = i; $('output', n).textContent = `${i + 1} of ${P.length}`; clearTimeout(wait); wait = setTimeout(keep, 500); };
  const load = i => { const d = P[i]; if (!d || d.firstChild) return; const p = c.pages[i], m = p.paint ? el(`<img alt="${esc(p.caption)}" draggable="false">`) : img(p, '', p.caption || `Page ${i + 1}`); m.onload = () => { d.classList.add('in'); d.style.aspectRatio = ''; }; d.append(m); if (p.paint) p.paint().then(u => { made.push(u); if (n.isConnected) m.src = u; else URL.revokeObjectURL(u); }).catch(() => m.classList.add('missing')); };
  // two pages ahead are asked for, so the story does not wait
  const see = () => {
    const mid = box.scrollTop + box.clientHeight * .5; let i = P.findIndex(d => d.offsetTop + d.offsetHeight > mid); if (i < 0) i = P.length - 1;
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4 && P[P.length - 1].firstChild) i = P.length - 1;
    page(i); for (let j = i; j <= i + 2; j++) load(j); load(i - 1);
  };
  const end = () => { keep(); n.remove(); made.forEach(u => URL.revokeObjectURL(u)); removeEventListener('keydown', key, true); done && done(); };
  const step = d => box.scrollBy({ top: d * box.clientHeight * .85, behavior: calm ? 'auto' : 'smooth' });
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } if (e.key === 'ArrowRight' || e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') step(-1); };
  addEventListener('keydown', key, true); box.addEventListener('scroll', see, { passive: true });
  n.onclick = e => {
    if (e.target.closest('[data-x]')) return end();
    if (e.target.closest('[data-next]')) { end(); chime(); return read(k + 1, done); }
    if (e.target.closest('[data-big]')) { const at = now; big = !big; n.classList.toggle('big2', big); $('[data-big]', n).setAttribute('aria-pressed', big); P[at].scrollIntoView({ block: 'start' }); buzz(); }
  };
  document.body.append(n); load(cur); if (cur) { load(cur - 1); P[cur].scrollIntoView({ block: 'start' }); } see(); box.focus({ preventScroll: true });
}
