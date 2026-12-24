// The Study: the calm side of the app. His work tools live here, in tabs, and the city waits in a small window.
import { $, $$, el, esc, store, phone, athens, today, niceDate } from './core.js';
import { ROOMS } from './rooms.js';

export const TABS = [
  ['today', 'Today', ['desk', 'week'], '<path d="M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7M8.5 14h3"/>'],
  ['marking', 'Marking', ['marking'], '<path d="M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3M13 20h6"/>'],
  ['teaching', 'Teaching', ['lecture', 'openers', 'refs', 'lab'], '<path d="M4 4h16v11H4zM12 15v3M8 21l4-3 4 3M8 11l3-3 2 2 3-3"/>'],
  ['mail', 'Email', ['mail'], '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>'],
  ['lessons', 'Lessons', ['lessons', 'english'], '<path d="M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13"/>'],
  ['notes', 'Notes', ['pocket'], '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/>'],
];
const ALL = TABS.flatMap(t => t[2]), tabOf = id => TABS.find(t => t[2].includes(id)), roomOf = id => ROOMS.find(r => r.id === id);
const svg = p => `<svg class="l" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
export const isWork = id => ALL.includes(id);

/* hooks: enter() rests the city, leave() wakes it, find() opens the search */
export function createStudy({ enter, leave, find, hug }) {
  const panes = new Map(), last = {}; let root = null, tab = 'today', timer = 0;
  const S = { on: false, show, leave: out, el: () => root };

  const lamp = () => { const s = store.get('studylamp', ''), h = athens().h; return s || (h >= 19 || h < 7 ? 'night' : 'day'); };
  const paint = () => { const v = lamp(); root.dataset.lamp = v; const b = $('[data-lampb]', root); b.setAttribute('aria-label', v === 'night' ? 'Lighter page' : 'Darker page'); };
  const wide = () => innerWidth >= 1180;
  const pair = () => { const p = store.get('studypair', {}); return wide() ? (tab in p ? p[tab] : tab === 'today' ? 'week' : '') : ''; };

  function build() {
    root = el(`<section id="study" aria-label="The Study" hidden>
      <aside><button class="port" type="button" data-city><span>Back to the city</span></button><h1>The Study</h1><p class="date"></p>
        <nav aria-label="Work tools">${TABS.map(([id, name, , p]) => `<button type="button" data-t="${id}">${svg(p)}<span>${name}</span></button>`).join('')}</nav>
        <div class="tl"><button class="ic" type="button" data-hug aria-label="Hug me">${svg('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>')}</button><button class="ic" type="button" data-find aria-label="Find anything">${svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>')}</button><button class="ic" type="button" data-lampb>${svg('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>')}</button></div></aside>
      <div class="desk"><div class="tb"><div class="sub" role="group" aria-label="Tools"></div><label class="two">Side by side <select></select></label></div><div class="sheet"></div></div></section>`);
    document.body.append(root);
    root.addEventListener('click', e => {
      const t = e.target.closest('nav [data-t]'), s = e.target.closest('.sub [data-s]');
      if (t) go(t.dataset.t); if (s) go(tab, s.dataset.s);
      if (e.target.closest('[data-city]')) out();
      if (e.target.closest('[data-find]')) find();
      if (e.target.closest('[data-hug]')) hug();
      if (e.target.closest('[data-lampb]')) { store.set('studylamp', lamp() === 'night' ? 'day' : 'night'); paint(); }
    });
    $('.two select', root).onchange = e => { store.set('studypair', { ...store.get('studypair', {}), [tab]: e.target.value }); lay(); };
    addEventListener('resize', () => { if (S.on) { lay(); shrink(false); } });
  }

  /* a pane keeps its state while another tool is open */
  function pane(id) {
    let w = panes.get(id); if (w) return w;
    const r = roomOf(id), n = el(`<section class="win pane min" data-d="${r.d}" aria-label="${esc(r.name)}" tabindex="-1"><header><h2>${r.name}</h2></header><div class="body"></div></section>`);
    $('.sheet', root).append(n); w = { id, r, el: n, body: $('.body', n) }; panes.set(id, w); w.fresh = true; return w;
  }
  function lay(arg) {
    const T = TABS.find(t => t[0] === tab), main = last[tab] || T[2][0]; let two = pair(); if (two === main) two = '';
    const show = two ? [main, two] : [main];
    for (const w of panes.values()) if (!show.includes(w.id) && !w.el.classList.contains('min')) { w.el.classList.add('min'); w.rest && w.rest(); }
    show.forEach((id, i) => {
      const w = pane(id), was = w.el.classList.contains('min'); w.el.style.order = i; w.el.classList.remove('min');
      if (w.fresh) { w.fresh = false; try { const c = w.r.open(w.body, w, i ? undefined : arg); w.end = typeof c === 'function' ? c : null; } catch (err) { console.error(err); w.body.innerHTML = '<p class="empty">This tool did not open. Choose it again.</p>'; w.fresh = true; } }
      else { if (!i && arg !== undefined && w.arg) w.arg(arg); if (was && w.wake) w.wake(); }
    });
    root.classList.toggle('duo', !!two);
    $$('nav [data-t]', root).forEach(b => b.setAttribute('aria-current', b.dataset.t === tab));
    $('.sub', root).innerHTML = T[2].length > 1 ? T[2].map(id => `<button class="chip" type="button" data-s="${id}" aria-pressed="${id === main}">${roomOf(id).name}</button>`).join('') : '';
    $('.two select', root).innerHTML = `<option value="">One tool</option>${ALL.filter(id => id !== main).map(id => `<option value="${id}" ${id === two ? 'selected' : ''}>${roomOf(id).name}</option>`).join('')}`;
    $('.date', root).textContent = niceDate(today());
  }
  function go(t, id, arg) { tab = t; if (id) last[t] = id; store.set('studytab', tab); lay(arg); }

  /* the city itself becomes the picture in the small window */
  function shrink(soft = true) {
    const c = $('#city'), q = $('.port', root).getBoundingClientRect(), W = innerWidth, H = innerHeight, s = Math.max(q.width / W, q.height / H), ix = Math.max(0, (W - q.width / s) / 2), iy = Math.max(0, (H - q.height / s) / 2), rad = parseFloat(getComputedStyle($('.port', root)).borderTopLeftRadius) / s;
    c.classList.toggle('now', !soft);
    c.style.transform = `translate(${q.left - ix * s}px,${q.top - iy * s}px) scale(${s})`; c.style.clipPath = `inset(${iy}px ${ix}px round ${rad}px)`;
  }
  function show(id, arg) {
    if (!root) build();
    const t = id && tabOf(id), first = !S.on;
    if (first) { enter(); S.on = true; root.hidden = false; document.body.classList.add('st'); paint(); clearTimeout(timer); }
    if (t) go(t[0], id, arg); else go(TABS.some(x => x[0] === store.get('studytab', '')) ? store.get('studytab') : 'today');
    if (first) { const c = $('#city'); c.classList.remove('now'); c.style.clipPath = 'inset(0px 0px round 0px)'; c.style.transform = 'none'; c.offsetWidth; shrink(); }
    const w = panes.get(last[tab] || TABS.find(x => x[0] === tab)[2][0]); w && w.el.focus({ preventScroll: true }); return w;
  }
  function out() {
    if (!S.on) return; S.on = false; document.body.classList.remove('st'); for (const w of panes.values()) if (!w.el.classList.contains('min')) { w.rest && w.rest(); w.el.classList.add('min'); }
    const c = $('#city'); c.classList.remove('now'); c.style.transform = 'none'; c.style.clipPath = 'inset(0px 0px round 0px)';
    timer = setTimeout(() => { if (!S.on) { root.hidden = true; c.style.transform = c.style.clipPath = ''; } }, 750); leave();
  }
  setInterval(() => { if (S.on) paint(); }, 60000);
  return S;
}
