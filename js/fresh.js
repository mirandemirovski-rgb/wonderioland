// The newest version by itself: looks for one at the opening and when he comes back, and changes only when he is not in the middle of something.
import { $, $$ } from './core.js';
import { trying } from './guests.js';

const can = 'serviceWorker' in navigator, had = can && !!navigator.serviceWorker.controller, KEY = 'fresh-at';
let reg = null, on = false, going = false, door = true, touched = false, last = 0, ready = null;

/* an open tool, room, card or game, music, a field with words in it */
const typing = () => { const a = document.activeElement; return !!a && (a.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !!a.value)); };
const seen = n => n.checkVisibility ? n.checkVisibility() : !n.hidden;
export const busy = () => typing() || !!document.fullscreenElement || !!$('#wins .win:not(.min),#study:not([hidden]).open,#backstage,#turn:not([hidden]),#inside:not([hidden]),#opening,.pop,[data-busy],body.playing,body.ins') || trying() || $$('[role=dialog],#study .card').some(seen);

/* the new version takes over, and the page loads once more. Never twice in a row */
function change() {
  if (going || !had || !reg?.waiting) return false;
  let t = 0; try { t = +sessionStorage.getItem(KEY) || 0; } catch { /* closed */ }
  if (Date.now() - t < 60000) return false;
  going = true; try { sessionStorage.setItem(KEY, Date.now()); } catch { /* closed */ }
  reg.waiting.postMessage('go'); return true;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const settled = w => new Promise(res => { if (!w || w.state !== 'installing') return res(); w.addEventListener('statechange', () => { if (w.state !== 'installing') res(); }); });
async function look() { last = Date.now(); try { await reg.update(); } catch { return; } await settled(reg.installing); }

/* begins with the page */
export function fresh() {
  if (!can || on) return; on = true;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (going) location.reload(); });
  /* register() and update() wait in one queue behind a loading version, so the open door asks the registration itself */
  const sign = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  ready = (async () => {
    reg = had ? await navigator.serviceWorker.getRegistration() : await sign; if (!reg) return; last = Date.now();
    let done = false; reg.update().catch(() => {}).then(() => { done = true; }); while (!done && !reg.installing && !reg.waiting) await wait(40);
  })().catch(() => {});
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { touched = true; }, true);
  document.addEventListener('visibilitychange', async () => {
    if (door || !reg) return;
    if (document.hidden) { if (!busy()) change(); return; }
    touched = false; if (Date.now() - last > 60000) await look(); if (!touched && !busy()) change();
  });
  setInterval(() => { if (reg && !document.hidden && Date.now() - last > 1200000) look(); }, 60000);
}
/* the door waits a moment for a new version, so it opens on the new one */
export async function atDoor() {
  if (had) { await Promise.race([ready, wait(2000)]); if (reg?.installing) await Promise.race([settled(reg.installing), wait(9000)]); if (change()) { await wait(5000); going = false; } }
  door = false;
}
