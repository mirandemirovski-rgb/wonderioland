// The Study: a 3D room where every object is a tool (js/study-room.js draws it). The tools open over the room; the city stays alive behind the window.
import { $, $$, el, esc, store, calm, athens, today, niceDate, plainName, toast, buzz, noise, photos, photoSrc, shuffle } from './core.js';
import { ROOMS } from './rooms.js';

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
const svg = p => `<svg class="l" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = { back: '<path d="M15 5l-7 7 7 7"/>', list: '<path d="M4 6h7v5H4zM13 6h7v5h-7zM4 14h7v5H4zM13 14h7v5h-7z"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>', lamp: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', city: '<path d="M3 20h18M5 20V9l4-3v14M9 20h6V4l-3-1.500V20M15 20V9h4v11"/>' };
export const isWork = id => ALL.includes(id);

/* hooks: enter() rests the city's own controls, leave() gives them back, view(v) lets the city move behind the window, find() opens the search */
export function createStudy({ enter, leave, view, find, hug, xmas, weak }) {
  const panes = new Map(); let root = null, cur = '', R = null, plain = false, coming = null, timer = 0;
  const S = { on: false, show, leave: out, back, el: () => root, tool: () => cur, room: () => R };


  const lamp = () => { const s = store.get('studylamp', ''), h = athens().h; return s || (h >= 19 || h < 7 ? 'night' : 'day'); };
  const paint = () => { const v = lamp(); root.dataset.lamp = v; $('[data-lampb]', root).setAttribute('aria-label', v === 'night' ? 'Lighter page' : 'Darker page'); };
  const wide = () => innerWidth >= 1180;
  const pair = () => wide() ? store.get('studypair', {})[cur] ?? (cur === 'desk' ? 'week' : '') : '';

  function build() {
    root = el(`<section id="study" aria-label="The Study" hidden><canvas class="r3" aria-hidden="true"></canvas><div class="tags"></div><div class="dim"></div>
      <header class="sbar"><div class="who"><h1>The Study</h1><p class="date"></p></div><button class="btn back" type="button" data-room>${svg(I.back)}<span>The room</span></button><div class="sub" role="group" aria-label="Neighbours"></div><label class="two">Next to it <select aria-label="A second tool"></select></label>
        <div class="tl"><button class="ic" type="button" data-say aria-label="Say what you need">${svg(I.mic)}</button><button class="ic" type="button" data-find aria-label="Find anything">${svg(I.find)}</button><button class="ic" type="button" data-hug aria-label="Hug me">${svg(I.heart)}</button><button class="ic" type="button" data-lampb>${svg(I.lamp)}</button></div></header>
      <div class="sheet"></div>
      <footer class="sfoot"><button class="ic turn" type="button" data-turn="-1" aria-label="Look left">${svg(I.l)}</button><button class="btn" type="button" data-all>${svg(I.list)}All tools</button><button class="btn g" type="button" data-city>${svg(I.city)}The city</button><button class="ic turn" type="button" data-turn="1" aria-label="Look right">${svg(I.r)}</button></footer>
      <div class="drawer" role="dialog" aria-label="All tools" hidden></div><p class="heard" role="status" hidden></p></section>`);
    document.body.append(root);
    root.addEventListener('click', e => {
      const q = s => e.target.closest(s), t = q('[data-tool]'), n = q('[data-turn]');
      if (t) { drawer(false); go(t.dataset.tool); } if (n) R?.turn(+n.dataset.turn * .62);
      if (q('[data-room]')) back(); if (q('[data-all]')) drawer($('.drawer', root).hidden); if (q('[data-shut]') || e.target.matches('.drawer')) drawer(false);
      if (q('[data-city]')) out(); if (q('[data-find]')) find(); if (q('[data-hug]')) hug(); if (q('[data-say]')) listen();
      if (q('[data-lampb]')) { store.set('studylamp', lamp() === 'night' ? 'day' : 'night'); paint(); }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.drawer', root).hidden) { e.stopPropagation(); drawer(false); } if (!cur && !$('.drawer:not([hidden])', root) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) R?.turn(e.key === 'ArrowLeft' ? -.4 : .4); });
    $('.two select', root).onchange = e => { store.set('studypair', { ...store.get('studypair', {}), [cur]: e.target.value }); lay(); };
    addEventListener('resize', () => { if (S.on && cur) lay(); });
  }
  const list = () => TABS.map(([, name, ids]) => `<section><h3>${name}</h3>${ids.map(id => roomOf(id)).filter(Boolean).map(r => `<button type="button" data-tool="${r.id}"><b>${r.name}</b><small>${r.what}</small></button>`).join('')}</section>`).join('');
  function drawer(v) { const d = $('.drawer', root); d.hidden = !v; if (v) { d.innerHTML = `<div><header><h2>All tools</h2><button class="ic" type="button" data-shut aria-label="Close">${svg(I.x)}</button></header><div class="shelves">${list()}</div></div>`; $('[data-shut]', d).focus({ preventScroll: true }); } }

  /* ---------- the 3D room, with the labels on its objects ---------- */
  async function room3d() {
    if (R || plain) return; try {
      const [{ createRoom }] = await Promise.all([import('./study-room.js'), document.fonts.load('60px "GFS Didot"').catch(() => {})]), L = new Map();
      R = createRoom($('.r3', root), { weak, xmas, onTap: id => { if (id === 'window') out(); else if (!roomOf(id)) { if (id === 'ontop') { toast('Rio is asleep. He heard you, and decided.'); if (store.get('sound', true)) { const off = noise('purr'); setTimeout(off, 2200); } } } else if (id === 'paris') { R.wink(); toast('Paris closed his eyes. You were not here.'); } else { buzz(8); go(id); } }, words: () => store.get('lasttext', ''),
        onLabels: (all, win) => {
          if (win) frame(win); const used = [], W = innerWidth, H = innerHeight;
          for (const o of all.filter(o => roomOf(o.id)).sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))) {
            let n = L.get(o.id); if (!n) { n = el(`<button type="button" class="tag" data-tool="${o.id}">${roomOf(o.id).name}</button>`); $('.tags', root).append(n); n.w = n.offsetWidth / 2; L.set(o.id, n); }
            let y = Math.max(H * .13 + 34, o.y), on = o.on && o.x > n.w + 4 && o.x < W - n.w - 4 && y < H - 96; for (let k = 0; on && k < 4; k++) { const q = used.find(u => Math.abs(u[0] - o.x) < u[2] + n.w - 4 && Math.abs(u[1] - y) < 32); if (!q) break; y = q[1] - 33; if (y < H * .09 + 30 || k === 3) on = false; }
            n.classList.toggle('on', on); n.tabIndex = on ? 0 : -1; if (on) used.push([o.x, y, n.w]); n.style.transform = `translate(${o.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; n.style.setProperty('--h', Math.min(60, o.y - y + 12).toFixed(0) + 'px');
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
    root.classList.toggle('duo', !!two); $('.date', root).textContent = niceDate(today());
    const T = tabOf(cur); $('.sub', root).innerHTML = T[2].map(id => roomOf(id)).filter(Boolean).map(r => `<button class="chip" type="button" data-tool="${r.id}" aria-pressed="${r.id === cur}">${r.name}</button>`).join(''); const on = $('.sub [aria-pressed=true]', root); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
    $('.two select', root).innerHTML = `<option value="">Nothing</option>${ALL.filter(id => id !== cur && roomOf(id)).map(id => `<option value="${id}" ${id === two ? 'selected' : ''}>${roomOf(id).name}</option>`).join('')}`;
  }
  function open(id, arg) { cur = id; root.classList.add('open'); lay(arg); view(false); setTimeout(() => { if (cur && R) R.on(false); }, 60); pane(id).el.focus({ preventScroll: true }); dispatchEvent(new CustomEvent('study-tool', { detail: id })); return pane(id); }
  function go(id, arg) {
    if (!roomOf(id)) return; if (cur || !R || R.busy()) { if (R && !R.busy()) R.jump(id); return open(id, arg); }
    root.classList.add('fly'); R.to(id, () => { root.classList.remove('fly'); if (S.on) open(id, arg); });
  }
  function back() {
    if (!S.on || !cur) return false; if (plain) { return false; } for (const w of panes.values()) hide(w); const was = cur; cur = ''; root.classList.remove('open', 'duo'); view(true); if (R) { R.on(true); R.hour(); R.back(() => $(`.tag[data-tool="${was}"]`, root)?.focus({ preventScroll: true })); } return true;
  }

  /* ---------- he says what he needs ---------- */
  function listen() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, n = $('.heard', root); if (!Rec) return toast('This browser cannot listen. Chrome can.');
    const r = new Rec(), words = ALL.map(id => [id, plainName(`${roomOf(id)?.name} ${SAY[id]}`).split(/\s+/)]); let said = ''; r.lang = store.get('miclang', 'el') === 'el' ? 'el-GR' : 'en-GB'; r.interimResults = true; n.hidden = false; n.textContent = 'I am listening. Say the name of a tool, “Rio”, “hug” or “the city”.'; buzz(20);
    r.onresult = e => { said = [...e.results].map(x => x[0].transcript).join(' '); n.textContent = said; }; r.onerror = e => { if (e.error === 'not-allowed') toast('The microphone is blocked here. Allow it in the browser and try again.'); };
    r.onend = () => { setTimeout(() => { n.hidden = true; }, 900); if (!said) return; obey(said); }; S.obey = obey; try { r.start(); } catch { n.hidden = true; }
    function obey(t) { const v = plainName(t).split(/\s+/).filter(x => x.length > 2), best = words.map(([id, L]) => [id, v.reduce((s, q) => s + Math.max(0, ...L.map(k => k.length > 2 && (q === k ? 3 : q.startsWith(k) || (q.length > 3 && k.startsWith(q)) ? 2 : 0))), 0)]).sort((a, b) => b[1] - a[1])[0]; const has = re => re.test(plainName(t)); if (has(/\bhug|αγκαλι|agkali/)) return hug(); if (has(/\bcity|πολη|\bpoli\b/)) return out(); if (best[1]) go(best[0], best[0] === 'record' ? { say: t } : undefined); else { store.set('notes', [{ id: Date.now().toString(36), t, at: Date.now() }, ...store.get('notes', [])]); toast('I do not know that tool, so I kept it in Pocket'); } }
  }

  /* ---------- in and out ---------- */
  function show(id, arg) {
    if (!root) build(); const first = !S.on; if (id && !roomOf(id)) id = '';
    if (first) { enter(); S.on = true; clearTimeout(timer); root.hidden = false; root.classList.toggle('plain', plain); root.classList.remove('open', 'fly', 'duo'); cur = ''; $('.date', root).textContent = niceDate(today()); paint(); document.body.classList.add('st'); $('#city').classList.add('now'); }
    if (id) { const w = open(id, arg); if (first) room3d().then(() => { if (!S.on) return; ready(); if (R && cur) { R.on(true); R.jump(cur); R.on(false); } }); else if (R) R.jump(id); return w; }
    if (first) coming = room3d().then(() => { if (!S.on) return; ready(); if (plain) return drawerPage(); if (cur) return; view(true); R.on(true); R.in(() => { if (!store.get('seenstudy', false)) { store.set('seenstudy', true); toast('Everything here can be touched. Drag to look around.'); } }); }); else back();
  }
  const ready = () => { root.classList.add('ready'); root.classList.toggle('plain', plain); };
  function drawerPage() { root.classList.add('plain'); if (!cur) go(store.get('studylast', 'desk')); }
  function out() {
    if (!S.on) return; const end = () => { S.on = false; cur = ''; document.body.classList.remove('st'); const c = $('#city'); c.style.transform = ''; c.classList.remove('now'); timer = setTimeout(() => { if (!S.on) { root.hidden = true; root.classList.remove('open', 'fly', 'ready'); } }, 420); R?.on(false); leave(); };
    for (const w of panes.values()) hide(w); drawer(false); if (R && !cur && !calm && root.classList.contains('ready') && !R.busy()) { root.classList.add('fly'); R.out(end); S.on = true; } else end();
  }
  setInterval(() => { if (S.on) paint(); }, 60000);
  return S;
}
