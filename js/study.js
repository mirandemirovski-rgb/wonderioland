// The studio: his first screen. A 3D room (js/study-room.js) where every object is a tool with a sign, WondeRioLand lives behind the window,
// his apps stand on the shelf in front (study-apps.js), Rio brings the news (study-rio.js), and some places wait for his wishes (study-free.js).
import { $, $$, el, esc, store, calm, athens, today, niceDate, plainName, toast, buzz, noise, photos, photoSrc, shuffle } from './core.js';
import { ROOMS } from './rooms.js';
import { shelf, claudeCard, claudeFor } from './study-apps.js';
import { FREE, freeCard } from './study-free.js';
import { createRio, FACE } from './study-rio.js';
import { infoCard } from './study-info.js';
import { locked, others, askDoor, doorOff, onAway, shut } from './study-lock.js';

/* shelves: the list for a day without patience, and the neighbours on top of an open tool */
export const TABS = [
  ['today', 'The working day', ['desk', 'week', 'marking', 'mail', 'pocket']],
  ['teaching', 'Teaching', ['lecture', 'openers', 'refs', 'lab', 'lessons', 'english']],
  ['make', 'Draw and write', ['draw', 'write']],
  ['world', 'Music and people', ['record', 'wall']],
];
const ALL = TABS.flatMap(t => t[2]), tabOf = id => TABS.find(t => t[2].includes(id)), roomOf = id => ROOMS.find(r => r.id === id);
/* other words he may say or type */
const SAY = { desk: 'morning laptop start πρωι γραφειο λαπτοπ', week: 'calendar programme ημερολογιο εβδομαδα', marking: 'essays correct grade διορθωσ εργασι βαθμ', mail: 'mail letter μειλ email αλληλογραφια', pocket: 'note idea σημειωσ', lecture: 'slides class timer διαλεξη μαθημα', openers: 'opening activity δραστηριοτητ', refs: 'reference apa book βιβλι πηγ', lab: 'statistic sample στατιστικ ερευνα', lessons: 'pupil payment ιδιαιτερ', english: 'english girls αγγλικ', draw: 'draw paint sketch ζωγραφ σχεδι', write: 'write text type γραψ γραφω κειμενο', record: 'music song play vissi madonna μουσικη τραγουδι βισση παιξε', wall: 'instagram tiktok youtube messenger social τοιχ' };
/* the second line of each sign: what it is for */
const SIGN = { desk: 'start the day', week: 'your classes', marking: 'essays', mail: 'ready replies', pocket: 'quick notes', lecture: 'plan and slides', openers: 'ideas for class', refs: 'APA sources', lab: 'statistics', lessons: 'your pupils', english: 'for the girls', draw: 'draw by hand', write: 'your own texts', record: 'music while you work', wall: 'links and friends' };
/* what is where, from left to right: the arrows say it */
const PARTS = [[-.92, 'Draw, write'], [-.48, 'Books'], [0, 'Your day'], [.46, 'Research'], [.96, 'Class, music']];
const svg = p => `<svg class="l" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = { info: '<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>', back: '<path d="M15 5l-7 7 7 7"/>', list: '<path d="M4 6h7v5H4zM13 6h7v5h-7zM4 14h7v5H4zM13 14h7v5h-7z"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>', lamp: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', city: '<path d="M3 20h18M5 20V9l4-3v14M9 20h6V4l-3-1.500V20M15 20V9h4v11"/>' };
export const isWork = id => ALL.includes(id);

/* hooks: enter() rests the city's own controls, leave() gives them back, view(v) lets the city move behind the window, find() opens the search */
export function createStudy({ enter, leave, view, find, hug, xmas, weak }) {
  const panes = new Map(); let root = null, cur = '', R = null, plain = false, coming = null, timer = 0;
  const S = { on: false, show, leave: out, back, el: () => root, tool: () => cur, room: () => R, warm, has: id => ALL.includes(id) && !!roomOf(id), go: id => go(id), ask: q => rio?.ask(q), guide: t => guide(t) }; let rio = null, bar = null, part = 2;


  const lamp = () => { const s = store.get('studylamp', ''), h = athens().h; return s || (h >= 19 || h < 7 ? 'night' : 'day'); };
  const paint = () => { const v = lamp(); root.dataset.lamp = v; $('[data-lampb]', root).setAttribute('aria-label', v === 'night' ? 'Lighter page' : 'Darker page'); };
  const wide = () => innerWidth >= 1180;
  const pair = () => wide() ? store.get('studypair', {})[cur] ?? (cur === 'desk' ? 'week' : '') : '';

  function build() {
    root = el(`<section id="study" aria-label="The Studio" hidden><canvas class="r3" aria-hidden="true"></canvas><div class="tags"></div><button class="gate" type="button" data-city><b>WondeRioLand</b><span>Come in</span></button><div class="dim"></div>
      <header class="sbar"><div class="who"><h1>Bubu’s Studio</h1><p class="date"></p></div><button class="btn back" type="button" data-room>${svg(I.back)}<span>Studio</span></button><button class="btn cl" type="button" data-claude>To Claude</button><div class="sub" role="group" aria-label="Neighbours"></div><label class="two"><span>Next to it</span> <select aria-label="A second tool"></select></label>
        <div class="tl"><button class="ic riof" type="button" data-rio aria-label="Ask Rio" title="Ask Rio">${FACE}</button><button class="ic gd" type="button" data-guide aria-label="Your guide" title="Your guide">${svg(I.info)}</button><button class="ic" type="button" data-find aria-label="Find anything" title="Find anything">${svg(I.find)}</button><button class="ic" type="button" data-hug aria-label="Hug me" title="Hug me">${svg(I.heart)}</button><button class="ic lampb" type="button" data-lampb>${svg(I.lamp)}</button></div></header>
      <div class="sheet"></div>
      <footer class="sfoot"><button class="btn g turn" type="button" data-turn="-1">${svg(I.l)}<span></span></button><button class="btn" type="button" data-all>${svg(I.list)}All tools</button><button class="btn g turn" type="button" data-turn="1"><span></span>${svg(I.r)}</button></footer>
      <div class="drawer" role="dialog" aria-label="All tools" hidden></div><p class="heard" role="status" hidden></p></section>`);
    document.body.append(root); bar = shelf(root); rio = createRio({ root, room: () => R, studio: S, travel, shelf: () => bar.open(), claude: () => claudeCard(root, cur || 'any', cur && panes.get(cur)?.body), hug, SAY }); turned(2); $('.gd', root).classList.toggle('new', !store.get('infoseen', false));
    root.addEventListener('click', e => {
      const q = s => e.target.closest(s), t = q('[data-tool]'), n = q('[data-turn]');
      if (t) { drawer(false); go(t.dataset.tool); } if (n) { const k = Math.min(PARTS.length - 1, Math.max(0, part + +n.dataset.turn)); R?.aim(PARTS[k][0]); turned(k); }
      const fr = q('[data-free-id]'); if (fr) freeCard(root, fr.dataset.freeId); if (q('[data-rio]')) rio.ask(); if (q('[data-guide]')) guide(); if (q('[data-claude]')) claudeCard(root, cur, panes.get(cur)?.body);
      if (q('[data-room]')) back(); if (q('[data-all]')) drawer($('.drawer', root).hidden); if (q('[data-shut]') || e.target.matches('.drawer')) drawer(false);
      if (q('[data-city]')) out(); if (q('[data-find]')) find(); if (q('[data-hug]')) hug();
      if (q('[data-lampb]')) { store.set('studylamp', lamp() === 'night' ? 'day' : 'night'); paint(); }
    });
    root.addEventListener('keydown', e => { const c = e.key === 'Escape' && $$('.card', root).pop(); if (c) { e.stopPropagation(); return $('[data-shut]', c).click(); } if (e.key === 'Escape' && !$('.drawer', root).hidden) { e.stopPropagation(); drawer(false); } if (!cur && !$('.drawer:not([hidden]),.card', root) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) R?.turn(e.key === 'ArrowLeft' ? -.4 : .4); });
    $('.two select', root).onchange = e => { store.set('studypair', { ...store.get('studypair', {}), [cur]: e.target.value }); lay(); };
    addEventListener('resize', () => { if (S.on && cur) lay(); });
  }
  /* his guide, his accounts, what stays private, and his wishes */
  function guide(tab) { drawer(false); $('.gd', root).classList.remove('new'); infoCard(root, { room: id => ALL.includes(id) ? go(id) : travel(() => window.metro.open(id)), shelf: () => bar.open(), rio: () => rio.ask(), land: () => out(), hug, claude: () => claudeCard(root, 'any', null), lockNow }, tab); }
  const list = () => TABS.map(([, name, ids]) => `<section><h3>${name}</h3>${ids.map(id => roomOf(id)).filter(Boolean).map(r => `<button type="button" data-tool="${r.id}"><b>${r.name}</b><small>${r.what}</small></button>`).join('')}</section>`).join('');
  function drawer(v) { const d = $('.drawer', root); d.hidden = !v; if (v) { d.innerHTML = `<div><header><h2>All tools</h2><button class="ic" type="button" data-shut aria-label="Close">${svg(I.x)}</button></header><div class="shelves">${list()}</div></div>`; $('[data-shut]', d).focus({ preventScroll: true }); } }

  const turned = k => { part = k; const t = $$('.turn', root), L = PARTS[k - 1], N = PARTS[k + 1]; [L, N].forEach((x, i) => { t[i].disabled = !x; t[i].setAttribute('aria-label', x ? `Look ${i ? 'right' : 'left'}: ${x[1]}` : 'The end of the room'); $('span', t[i]).textContent = x ? x[1] : ''; }); };
  const dateLine = () => { const m = window.metro?.meteo; $('.date', root).textContent = `${innerWidth < 760 ? new Date(today() + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : niceDate(today())}, ${athens().hm}${m ? `, ${m.t}°` : ''}`; };
  /* out through the window together with Rio, and then to the exact place */
  function travel(then) { out(then); }

  /* ---------- the 3D room, with the labels on its objects ---------- */
  async function room3d() {
    if (R || plain) return; try {
      const [{ createRoom }] = await Promise.all([import('./study-room.js'), document.fonts.load('60px "Noto Serif Display"', 'Aμ').catch(() => {})]), L = new Map();
      R = createRoom($('.r3', root), { weak, xmas, onTap: id => { if (id === 'window') out(); else if (id === 'rio') rio.tap(); else if (id === 'paris') { R.wink(); toast('Paris closed his eyes. You were not here.'); } else if (FREE[id]) { buzz(8); freeCard(root, id); } else if (roomOf(id)) { buzz(8); go(id); } }, words: () => store.get('lasttext', ''),
        onLabels: (all, win, cat) => {
          if (win) frame(win); rio.place(cat); const W = innerWidth, H = innerHeight, G = $('.gate', root), used = [], floor = H - (bar.el.offsetHeight || 90) - 58, top = H * .1 + 40;
          const gx = win && (win.l + win.r) / 2, gate = win && gx > 40 && gx < W - 40; G.classList.toggle('on', !!gate); if (gate) { const w = G.w ||= G.offsetWidth, h = G.h ||= G.offsetHeight, y = Math.max(74, win.t - h * .42), x = Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, gx)); G.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${y.toFixed(1)}px)`; used.push([x, y + h, w / 2, h]); }
          const b = rio.box(); if (b) used.push([b[0] + b[2] / 2, b[1] + b[3], b[2] / 2, b[3]]); if (cat.here && cat.on) used.push([cat.x, cat.y + cat.u * .4, cat.r * .8, cat.u * .6]);
          const yaw = R?.yaw() || 0, k = PARTS.reduce((m, p, i) => Math.abs(p[0] - yaw) < Math.abs(PARTS[m][0] - yaw) ? i : m, 0); if (k !== part && !R?.turning()) turned(k);
          for (const o of all.filter(o => roomOf(o.id) || FREE[o.id]).sort((a, b) => !!FREE[a.id] - !!FREE[b.id] || Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))) {
            let n = L.get(o.id); const f = FREE[o.id]; if (!n) { n = el(f ? `<button type="button" class="tag vac" data-free-id="${o.id}" aria-label="${f[0]}, a free place"><span>Free place</span></button>` : `<button type="button" class="tag" data-tool="${o.id}">${roomOf(o.id).name}<small>${SIGN[o.id] || ''}</small></button>`); $('.tags', root).append(n); n.w = n.offsetWidth / 2; n.h = n.offsetHeight; L.set(o.id, n); }
            let y = Math.max(top + n.h, o.y), ox = Math.min(W - n.w - 6, Math.max(n.w + 6, o.x)), on = o.on && o.x > (f ? n.w + 4 : 14) && o.x < W - (f ? n.w + 4 : 14) && y < floor; for (let k = 0; on && k < 4; k++) { const q = used.find(u => Math.abs(u[0] - ox) < u[2] + n.w + 2 && y > u[1] - u[3] - 4 && y - n.h < u[1] + 4); if (!q) break; y = q[1] - q[3] - 5; if (y < top + n.h || k === 3 || o.y - y > 130) on = false; }
            n.classList.toggle('on', on); n.tabIndex = on ? 0 : -1; if (on) used.push([ox, y, n.w, n.h]); n.style.transform = `translate(${ox.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; n.style.setProperty('--h', Math.min(120, o.y - y + 12).toFixed(0) + 'px');
          }
        } });
      hang();
    } catch (e) { console.error(e); plain = true; }
  }
  /* photos from the private Drive in the five frames, new ones every day */
  async function hang() { const P = shuffle([...photos('us'), ...photos('rio')]).slice(0, 5), L = (await Promise.all(P.map(p => photoSrc(p).catch(() => '')))).filter(Boolean); if (L.length) R?.frames(L); }
  /* the real city, exactly behind the window */
  function frame(q) {
    if (!S.on) return; const c = $('#city'), W = innerWidth, H = innerHeight, s = Math.min(1, Math.max((q.r - q.l) / W, (q.b - q.t) / H)), l = Math.max(0, q.l), r = Math.min(W, q.r), t = Math.max(0, q.t), b = Math.min(H, q.b), x = Math.min(l, Math.max(r - s * W, (q.l + q.r) / 2 - s * W / 2)), y = Math.min(t, Math.max(b - s * H, (q.t + q.b) / 2 - s * H * .47)); c.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }

  /* ---------- tools ---------- */
  function pane(id) {
    let w = panes.get(id); if (w) return w;
    const r = roomOf(id), n = el(`<section class="win pane min" data-d="${r.d}" data-tool-is="${id}" aria-label="${esc(r.name)}" tabindex="-1"><header><h2>${r.name}</h2></header><div class="body"></div></section>`);
    $('.sheet', root).append(n); w = { id, r, el: n, body: $('.body', n), fresh: true }; panes.set(id, w); return w;
  }
  const hide = w => { if (!w.el.classList.contains('min')) { w.el.classList.add('min'); w.rest && w.rest(); } };
  function lay(arg) {
    let two = pair(); if (two === cur || !roomOf(two)) two = ''; const show = two ? [cur, two] : [cur];
    for (const w of panes.values()) if (!show.includes(w.id)) hide(w);
    show.forEach((id, i) => {
      const w = pane(id), was = w.el.classList.contains('min'); w.el.style.order = i; w.el.classList.remove('min');
      if (w.fresh) { w.fresh = false; try { const c = w.r.open(w.body, w, i ? undefined : arg); if (typeof c === 'function') w.end = c; } catch (err) { console.error(err); w.body.innerHTML = '<p class="empty">This tool did not open. Choose it again.</p>'; w.fresh = true; } }
      else { if (!i && arg !== undefined && w.arg) w.arg(arg); if (was && w.wake) w.wake(); }
    });
    root.classList.toggle('duo', !!two); $('.cl', root).hidden = !claudeFor(cur);
    const T = tabOf(cur); $('.sub', root).innerHTML = T[2].map(id => roomOf(id)).filter(Boolean).map(r => `<button class="chip" type="button" data-tool="${r.id}" aria-pressed="${r.id === cur}">${r.name}</button>`).join(''); const on = $('.sub [aria-pressed=true]', root); if (on) { const q = on.parentNode; q.scrollLeft = on.offsetLeft + on.offsetWidth + 60 > q.clientWidth ? on.offsetLeft - 60 : 0; }
    $('.two select', root).innerHTML = `<option value="">${innerWidth < 1501 ? "One tool" : "Nothing"}</option>${ALL.filter(id => id !== cur && roomOf(id)).map(id => `<option value="${id}" ${id === two ? 'selected' : ''}>${roomOf(id).name}</option>`).join('')}`;
  }
  function open(id, arg) { cur = id; rio.tool(); root.classList.add('open'); lay(arg); view(false); setTimeout(() => { if (cur && R) R.on(false); }, 60); pane(id).el.focus({ preventScroll: true }); dispatchEvent(new CustomEvent('study-tool', { detail: id })); return pane(id); }
  function go(id, arg) {
    if (!roomOf(id)) return; if (cur || !R || R.busy()) { if (R && !R.busy()) R.jump(id); return open(id, arg); }
    root.classList.add('fly'); R.to(id, () => { root.classList.remove('fly'); if (S.on) open(id, arg); });
  }
  function back() {
    if (!S.on || !cur) return false; if (plain) { return false; } for (const w of panes.values()) hide(w); const was = cur; cur = ''; root.classList.remove('open', 'duo'); view(true); if (R) { R.on(true); R.hour(); R.back(() => { $(`.tag[data-tool="${was}"]`, root)?.focus({ preventScroll: true }); rio.room(); }); } return true;
  }

  /* ---------- in and out ---------- */
  /* made ready behind the door, so the first look is not a wait */
  async function warm() { if (!root) build(); await room3d(); }
  /* the lock: nothing of the room is shown before the password. On Dudu's own device there is no studio at all */
  const land = () => { if (S.on) out(); else window.metro.home(); };
  const lockNow = () => { shut(); for (const c of $$('.card', root)) c.remove(); drawer(false); if (S.on) askDoor(() => {}, land); };
  onAway(() => { if (S.on) askDoor(() => {}, land); });
  function show(id, arg) {
    if (others()) { land(); return toast('The Studio is only Bubu’s. The land is open for you.'); }
    if (locked()) return askDoor(() => show(id, arg), land);
    if (!root) build(); const first = !S.on; if (id && !roomOf(id)) id = '';
    if (first) { enter(); S.on = true; clearTimeout(timer); root.hidden = false; root.classList.toggle('plain', plain); root.classList.remove('open', 'fly', 'duo'); cur = ''; dateLine(); paint(); bar.draw(); document.body.classList.add('st'); $('#city').classList.add('now'); }
    if (id) { const w = open(id, arg); if (first) room3d().then(() => { if (!S.on) return; ready(); if (R && cur) { R.on(true); R.jump(cur); R.on(false); } rio.enter(); }); else if (R) R.jump(id); return w; }
    if (first) coming = room3d().then(() => { if (!S.on) return; ready(); if (plain) return drawerPage(); if (cur) return; view(true); R.on(true); R.in(() => rio.enter()); }); else back();
  }
  const ready = () => { root.classList.add('ready'); root.classList.toggle('plain', plain); };
  function drawerPage() { root.classList.add('plain'); if (!cur) go(store.get('studylast', 'desk')); }
  function out(then) {
    doorOff(); if (typeof then !== 'function') then = null; if (!S.on) return then?.(); for (const c of $$('.card', root)) c.remove(); const end = () => { S.on = false; cur = ''; document.body.classList.remove('st'); const c = $('#city'); c.style.transform = ''; c.classList.remove('now'); timer = setTimeout(() => { if (!S.on) { root.hidden = true; root.classList.remove('open', 'fly', 'ready'); } }, 420); R?.on(false); leave(); then?.(); };
    for (const w of panes.values()) hide(w); drawer(false); if (R && !cur && !calm && root.classList.contains('ready') && !R.busy()) { root.classList.add('fly'); rio.leave(() => R.out(end)); } else { if (R && !root.classList.contains('plain')) rio.gone(); end(); }
  }
  setInterval(() => { if (S.on) { paint(); dateLine(); } }, 30000);
  return S;
}
