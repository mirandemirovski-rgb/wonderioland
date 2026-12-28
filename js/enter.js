// Going into a building. The door is on the map (houses.js), the walking is in inside.js, the rooms in places-*.js, the people in folk.js.
// Here: the names on the map, the way in and out, the names inside, and what a touch does.
import { el, esc, $, $$, calm, buzz, chime, store, DATA, audio } from './core.js';
import { PLACES } from './places.js';

const DOOR = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V10a6 6 0 0 1 12 0v11M4 21h16M14.500 14v1.500"/></svg>', GO = d => `<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const doorIcon = DOOR;

/* a few soft notes, for music boxes and drums */
export function tune(list, step = .22, kind = 'triangle', vol = .11) { if (!store.get('sound', true)) return; const ac = audio(); list.forEach((f, i) => { if (!f) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .05 + i * step; o.type = kind; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0004, t + step * 3.2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + step * 3.4); }); }

/* hooks: city(), open(room), leave(), enter(), roomName(id), time(), weak, xmas */
export function createEnter(hooks) {
  const S = { on: false, id: null, open: go, leave: out, back, cover, key, still: () => R }; let root = null, R = null, busy = false, covered = false, card = 0, folk = null; const tags = new Map(), marks = new Map();

  /* ---------- the doors on the map ---------- */
  function doors(list) {
    const box = $('#doors'), used = []; for (const o of list.sort((a, b) => a.far - b.far)) {
      let n = marks.get(o.id); if (!n) { const p = PLACES[o.id]; n = el(`<button type="button" class="mark" data-door="${o.id}" aria-label="Go into ${esc(p.name)}">${DOOR}<span>${esc(p.name)}</span></button>`); n.onclick = () => go(o.id); box.append(n); marks.set(o.id, n); n.addEventListener('pointerdown', e => hooks.grab(e, n)); }
      const near = o.far < 128, hw = near ? n.offsetWidth / 2 : 17, x = o.x, hit = used.some(u => Math.abs(u[0] - x) < u[2] + hw && Math.abs(u[1] - o.y) < 34), on = o.on && !hit && o.y > 90; n.classList.toggle('on', on); n.classList.toggle('near', near); n.tabIndex = on ? 0 : -1; if (on) used.push([x, o.y, hw]); n.style.transform = `translate(${x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  }

  /* ---------- the page around the room ---------- */
  function build() {
    root = el(`<section id="inside" aria-label="Inside" hidden><canvas class="r3" tabindex="0" aria-label="The room. Tap the floor to walk, drag to look around."></canvas><div class="tags"></div>
      <header class="ihead"><h2></h2><p></p></header><div class="talk" role="status" hidden></div><p class="ihint" hidden>Tap the floor to walk. Drag to look around.</p>
      <footer class="ifoot"><button class="btn" type="button" data-out>${GO('M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9')}Outside</button><button class="ic" type="button" data-turn="-1" aria-label="Turn left">${GO('M15 5l-7 7 7 7')}</button><button class="ic" type="button" data-turn="1" aria-label="Turn right">${GO('M9 5l7 7-7 7')}</button></footer><div class="veil"></div></section>`);
    $('#wins').before(root); root.addEventListener('click', e => { if (e.target.closest('[data-out]')) return out(); const t = e.target.closest('[data-turn]'); if (t) { R?.turn(t.dataset.turn * .7); return; } const g = e.target.closest('.tag'); if (g) return touch(g.dataset.act); });
  }
  async function engine() {
    if (R) return R; const { createInside } = await import('./inside.js');
    return R = createInside($('canvas', root), { weak: hooks.weak, xmas: hooks.xmas, time: hooks.time, onTap: touch, onWalk: () => { hush(); store.set('walked', true); $('.ihint', root).hidden = true; }, onLabels: names });
  }
  function names(list) {
    const used = [], W = innerWidth, H = innerHeight; for (const [k, n] of tags) if (!list.some(o => o.id === k)) { n.remove(); tags.delete(k); }
    for (const o of list.sort((a, b) => a.z - b.z)) { let n = tags.get(o.id); if (!n) { n = el(`<button type="button" class="tag ${o.id === 'who' ? 'folk' : ''}" data-act="${o.id}">${esc(o.name)}</button>`); $('.tags', root).append(n); n.w = n.offsetWidth / 2; tags.set(o.id, n); }
      let y = Math.max(108, o.y), on = o.on && o.x > n.w + 4 && o.x < W - n.w - 4 && y < H - 92; for (let k = 0; on && k < 4; k++) { const q = used.find(u => Math.abs(u[0] - o.x) < u[2] + n.w - 2 && Math.abs(u[1] - y) < 34); if (!q) break; y = q[1] - 35; if (y < 90 || k === 3) on = false; }
      n.classList.toggle('on', on); n.tabIndex = on ? 0 : -1; if (on) used.push([o.x, y, n.w]); n.style.transform = `translate(${o.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
  }

  /* ---------- in ---------- */
  async function go(id) {
    const p = PLACES[id]; if (!p || busy) return; if (S.on && S.id === id) return; busy = true; if (!root) build(); const was = S.on; clearTimeout(card); hush();
    hooks.enter(p.d, id); buzz(14); root.hidden = false; root.classList.remove('off'); root.offsetWidth; const t0 = performance.now(); if (!was) hooks.city()?.door(id, true);
    S.on = true; S.id = id; const data = Promise.all([engine(), p.from(), import('./folk.js').then(m => folk = m)]);
    await wait(was || calm ? 60 : 850); root.classList.add('dark'); await wait(380);
    try {
      const [E, make] = await data; for (const n of tags.values()) n.remove(); tags.clear(); await wait(20); E.load(id, make, q => folk.staff(id, q)); E.on(true); hooks.city()?.active(false); document.body.classList.add('ins'); $('.ihead h2', root).textContent = p.name; $('.ihead p', root).textContent = p.line; root.classList.add('ready');
      const seen = store.get('entered', {}); if (!seen[id]) { seen[id] = new Date().toISOString().slice(0, 10); store.set('entered', seen); }
      await wait(Math.max(0, 200 - (performance.now() - t0))); root.classList.remove('dark'); busy = false; $('.ihint', root).hidden = !!store.get('walked', false); $('canvas', root).focus({ preventScroll: true }); chime(); E.in(() => { if (S.on && !covered) folk.hello(id, tools); });
    } catch (e) { // the room could not be drawn: what it has still opens
      console.error(e); busy = false; root.classList.remove('dark'); root.classList.add('ready', 'plain'); document.body.classList.add('ins'); $('.ihead h2', root).textContent = p.name; $('.ihead p', root).textContent = 'This device cannot draw the inside. Everything it has opens from here.';
      const L = Object.values(p.acts).filter(a => a.room).map(a => `<button class="btn g" type="button" data-room="${a.room}">${esc(hooks.roomName(a.room))}</button>`).join(''); say('', `<div class="row">${L}</div>`, false); $('.talk', root).onclick = ev => { const b = ev.target.closest('[data-room]'); if (b) hooks.open(b.dataset.room); };
    }
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- touch ---------- */
  function touch(id) {
    if (busy || !R || R.busy() || covered) return; if (id === 'exit') return out(); hush(); buzz(10);
    if (id === 'who') return folk.meet(S.id, tools);
    const a = PLACES[S.id].acts[id] || {}; if (R.at() === id && !a.room) return R.back();
    R.to(id, () => { if (!S.on) return; if (a.room) { cover(true); return hooks.open(a.room); } if (a.bell) { chime(); folk.bell?.(S.id, tools); } const t = R.play(id); if (t && typeof t === 'object') { if (t.tune) tune(t.tune, t.step); if (t.say) say('', esc(t.say)); } else if (t) say('', esc(t)); card = setTimeout(() => { if (R.at() === id) R.back(); }, a.play || a.bell ? 5200 : 3200); });
  }
  /* a card with words at the bottom; html is written by us, never by the sheet */
  function say(who, html, away = 6500) { const t = $('.talk', root); t.onclick = null; t.innerHTML = `${who ? `<b>${esc(who)}</b>` : ''}<div>${html}</div>`; t.hidden = false; clearTimeout(t.tm); if (away) t.tm = setTimeout(() => { t.hidden = true; }, away); return t; }
  function hush() { if (!root) return; clearTimeout(card); const t = $('.talk', root); if (root.classList.contains('plain')) return; t.hidden = true; t.end?.(); t.end = null; clearTimeout(t.tm); if (R?.at() && !R.busy() && !covered) R.back(); }
  const tools = { say, hush, tune, noteCtx: audio, engine: () => R, root: () => root, me: () => DATA.me || {}, on: () => S.on && !covered, id: () => S.id };

  /* a window stands over the room, or is gone again */
  function cover(v) { if (!S.on || v === covered) return; covered = v; if (!R) return; if (v) setTimeout(() => { if (covered) R.on(false); }, 80); else { R.on(true); if (R.at()) R.back(); $('canvas', root).focus({ preventScroll: true }); } }
  function back() { if (!S.on) return false; const t = $('.talk', root); if ((!t.hidden || R?.at()) && !root.classList.contains('plain')) { hush(); return true; } return false; }

  /* ---------- out ---------- */
  function out(quick) {
    if (!S.on) return; const id = S.id; hush(); root.classList.add('dark'); buzz(10); const end = () => { S.on = false; S.id = null; covered = false; R?.on(false); document.body.classList.remove('ins'); const c = hooks.city(); if (c) { c.active(true); if (quick !== true) { c.door(id, true); c.still?.(); c.door(id); } } root.classList.add('off'); setTimeout(() => { if (!S.on) { root.hidden = true; root.classList.remove('dark', 'ready', 'plain', 'off'); $('.talk', root).hidden = true; } }, 420); hooks.leave(quick === true, id); };
    quick === true ? end() : setTimeout(end, 340);
  }
  function key(e, down) { if (!S.on || covered || !R) return false; const k = { ArrowUp: [1, null], ArrowDown: [-1, null], ArrowLeft: [null, -1], ArrowRight: [null, 1], w: [1, null], s: [-1, null], a: [null, -1], d: [null, 1] }[e.key]; if (!k || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || e.ctrlKey || e.metaKey || e.altKey) return false; R.key(k[0] == null ? null : down ? k[0] : 0, k[1] == null ? null : down ? k[1] : 0); if (down) hushSoft(); return true; }
  const hushSoft = () => { store.set('walked', true); $('.ihint', root).hidden = true; if (R.at()) hush(); };
  return Object.assign(S, { doors, tools, touch });
}
