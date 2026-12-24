// Shared pieces for the rooms: one card of the collection, a full shelf room, the photo viewer.
import { $, $$, el, esc, store, hash, rng, shuffle, pick, today, season, toast, DATA, img, keep, kept, chime, pal, popSpot } from './core.js';
import { art } from './art.js';

export const ROOMS = [];
export const room = (id, d, name, what, open, o = {}) => ROOMS.push({ id, d, name, what, open, ...o });
export const app = () => window.metro;
export const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const minimised = w => w.el.classList.contains('min');

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/></svg>';
const VERB = { song: 'Listen', show: 'Watch', film: 'Trailer', series: 'Watch', place: 'See it', food: 'Recipe' };
export const heart = x => `<button class="heart" type="button" aria-label="Keep ${esc(x.title)}" aria-pressed="${kept().includes(x.id)}">${HEART}</button>`;
// songs open in YouTube Music, the app they really use
const door = x => x.kind === 'song' ? x.url.replace('https://www.youtube.com/results?search_query=', 'https://music.youtube.com/search?q=') : x.url;
export const link = (x, cls = '') => /^https:/.test(x.url || '') ? `<a ${cls ? `class="${cls}"` : ''} href="${esc(door(x))}" target="_blank" rel="noopener">${VERB[x.kind] || 'More'}</a>` : '<span></span>';
const credit = x => esc([x.by, x.year].filter(Boolean).join(', '));

export const thing = x => `<article class="thing" data-id="${esc(x.id)}"><div class="art">${art(x)}${popSpot(x)}</div><div class="t"><h4>${esc(x.title)}</h4><div class="by">${credit(x)}</div><p class="tx">${esc(x.text)}</p><div class="ft">${link(x)}${heart(x)}</div></div></article>`;

export function hearts(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.heart'); if (!b) return;
    const on = keep(b.closest('[data-id]').dataset.id);
    b.setAttribute('aria-pressed', on); if (on) chime();
    toast(on ? 'Kept in The Collection' : 'Taken out of The Collection');
  });
}

/* A room that shows one group of the collection, with search, shelves and moods. */
export const lovesRoom = (group, extra = () => '') => (b, w, arg) => {
  const all = () => DATA.loves.filter(x => x.group === group);
  const st = { f: '', m: '', q: '', n: 18, keep: false };
  const fams = DATA.families.filter(f => f.group === group && all().some(x => x.cat === f.cat));
  const moods = [...new Set(all().map(x => x.mood).filter(Boolean))].sort();
  const fit = all().filter(x => x.season === 'all' || x.season === season());
  let top = all().find(x => x.id === arg) || (fit.length ? fit[hash(today() + group) % fit.length] : null);
  b.innerHTML = `<div class="spot"></div>
    <div class="row"><input type="search" placeholder="Search ${all().length} things" aria-label="Search" style="flex:1 1 200px;width:auto"><select aria-label="Mood" style="width:auto"><option value="">Any mood</option>${moods.map(m => `<option>${esc(m)}</option>`).join('')}</select></div>
    <div class="chips slide" style="margin-top:12px"><button class="chip" type="button" data-f="" aria-pressed="true">Everything</button>${fams.map(f => `<button class="chip" type="button" data-f="${esc(f.cat)}" aria-pressed="false">${esc(f.name)}</button>`).join('')}<button class="chip" type="button" data-kept aria-pressed="false">Kept</button></div>
    <div class="things"></div><div class="row" style="justify-content:center;margin-top:18px"><button class="btn g" type="button" data-more>Show more</button></div>`;
  const spot = $('.spot', b), grid = $('.things', b), more = $('[data-more]', b);
  const drawTop = () => {
    spot.innerHTML = top ? `<div class="art">${art(top)}${popSpot(top)}</div><div data-id="${esc(top.id)}"><span class="note">${top.own ? 'From Dudu, for you' : top.sure ? 'One of yours, for today' : 'Something for today'}</span><h3>${esc(top.title)}</h3><p>${esc(top.text)}</p><p class="note" style="margin:10px 0 14px">${credit(top)}</p><div class="row">${link(top, 'btn')}<button class="btn g" type="button" data-again>Surprise me</button>${heart(top)}</div>${extra(top)}</div>` : '<p class="empty">The shelves are still empty.</p>';
  };
  const list = () => {
    const k = kept(), q = st.q.toLowerCase();
    return shuffle(all(), rng(today() + group)).filter(x => (!st.f || x.cat === st.f) && (!st.m || x.mood === st.m) && (!st.keep || k.includes(x.id)) && (!q || `${x.title} ${x.by} ${x.text}`.toLowerCase().includes(q)));
  };
  const draw = () => {
    const l = list(); more.hidden = l.length <= st.n;
    grid.innerHTML = l.slice(0, st.n).map(thing).join('') || `<p class="empty" style="grid-column:1/-1">${st.keep ? 'Nothing kept here yet. Press a heart and it stays.' + pal('sad') : 'Nothing like that. Try another word.'}</p>`;
  };
  drawTop(); draw(); hearts(b);
  w.arg = id => { const x = all().find(y => y.id === id); if (x) { top = x; drawTop(); b.scrollTop = 0; } };
  $('input', b).oninput = e => { st.q = e.target.value; st.n = 18; draw(); };
  $('select', b).onchange = e => { st.m = e.target.value; st.n = 18; draw(); };
  b.addEventListener('click', e => {
    const f = e.target.closest('[data-f]'), k = e.target.closest('[data-kept]');
    if (f) { st.f = f.dataset.f; st.n = 18; $$('[data-f]', b).forEach(c => c.setAttribute('aria-pressed', c === f)); draw(); }
    if (k) { st.keep = !st.keep; k.setAttribute('aria-pressed', st.keep); draw(); }
    if (e.target.closest('[data-more]')) { st.n += 24; draw(); }
    if (e.target.closest('[data-again]')) { const l = list(); if (l.length) top = pick(l); drawTop(); }
  });
};

/* Full-screen photo. Tap for the next one, swipe right for the one before. */
export function lightbox(p, L) {
  let i = Math.max(0, L.indexOf(p)), sx = 0;
  const n = el(`<div class="lbx" role="dialog" aria-label="Photo"><button class="ic" type="button" aria-label="Close">${app().ico('x')}</button></div>`);
  const step = d => { i = (i + d + L.length) % L.length; show(); };
  const show = () => { $('img', n)?.remove(); $('.cap', n)?.remove(); n.append(img(L[i])); const t = [L[i].caption, L[i].story].filter(Boolean).join('. '); if (t) n.append(el(`<p class="cap">${esc(t)}</p>`)); };
  const end = () => { n.remove(); removeEventListener('keydown', kd, true); };
  const kd = e => {
    if (e.key === 'Escape') { e.stopPropagation(); end(); }
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  addEventListener('keydown', kd, true);
  n.onpointerdown = e => sx = e.clientX;
  n.onclick = e => { if (!e.target.closest('img')) return end(); step(e.clientX - sx > 30 ? -1 : 1); };
  document.body.append(n); show(); $('.ic', n).focus();
}
