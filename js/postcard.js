// Postcards: a moment in the land becomes a card with a white edge, a title and a postmark. They stay on this device, in the quiet drawer (shelf.js), until he saves or deletes them.
import { $, el, esc, buzz, chime, toast, today } from './core.js';
import { getAt, keepAt, save } from './shelf.js';

const MOST = 60, DATE = d => new Date(d).toLocaleDateString('en-GB', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', year: 'numeric' }), HOUR = d => new Date(d).toLocaleTimeString('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit' });
export const cards = () => getAt('postcards', []);

/* the drawing: the land as it is now, then the lights in the air over it, then paper and words */
function paint(city, title, at) {
  const tall = innerWidth < innerHeight, W = tall ? 1080 : 1500, H = tall ? 1440 : 1080, m = 44, w = W - m * 2, h = H - m - 176, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fffaf1'; g.fillRect(0, 0, W, H); const put = s => { const k = Math.max(w / s.width, h / s.height), a = w / k, b = h / k; g.drawImage(s, (s.width - a) / 2, Math.max(0, (s.height - b) * .42), a, b, m, m, w, h); };
  city.snap(put); for (const o of document.querySelectorAll('canvas.fx.over')) if (o.width) put(o);
  g.strokeStyle = '#5a10301f'; g.lineWidth = 2; g.strokeRect(m, m, w, h); const y = H - 92; g.fillStyle = '#5a1030'; g.textBaseline = 'middle'; let s = tall ? 56 : 62; const room = w - 190; do g.font = `${s}px "GFS Didot",Georgia,serif`; while (g.measureText(title).width > room && (s -= 2) > 24); g.fillText(title, m + 4, y - 16); g.font = '27px Commissioner,system-ui,sans-serif'; g.fillStyle = '#7a4a5a'; g.fillText(`WondeRioLand, ${DATE(at)}, ${HOUR(at)}`, m + 5, y + 34);
  // the postmark: two rings, a small cat
  g.save(); g.translate(W - m - 74, y); g.rotate(-.16); g.strokeStyle = g.fillStyle = '#c2571b'; g.lineWidth = 4; for (const r of [66, 54]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-30, -6); g.lineTo(-28, -36); g.lineTo(-9, -21); g.lineTo(9, -21); g.lineTo(28, -36); g.lineTo(30, -6); g.bezierCurveTo(30, 36, -30, 36, -30, -6); g.fill(); g.fillStyle = '#fffaf1'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * 12, -2, 4, 6, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-5, 10); g.lineTo(5, 10); g.lineTo(0, 16); g.fill(); g.restore(); return c;
}
/* takes one. quiet: nobody asked for it, the story did */
let busy = false;
export async function take(city, title, { quiet = false } = {}) {
  if (busy) return null; busy = true;
  try {
    try { await document.fonts.load('50px "GFS Didot"', title); } catch {} const at = Date.now(), c = paint(city, title, at), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); c.width = c.height = 0; if (!blob) return null;
    let L = (await cards()).slice(); if (quiet) L = L.filter(o => !(o.auto && o.title === title)); L.unshift({ id: at.toString(36), at, title, blob, auto: quiet }); while (L.length > MOST) L.pop(); await keepAt('postcards', L);
    if (!quiet) { chime(); buzz([10, 30, 10]); } fly(blob); return blob;
  } catch (e) { console.warn(e); return null; } finally { busy = false; }
}
function fly(blob) { const u = URL.createObjectURL(blob), n = el(`<div class="pcfly" role="status"><img alt="" src="${u}"><span>Postcard kept</span></div>`); document.body.append(n); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('on'))); setTimeout(() => n.classList.remove('on'), 2300); setTimeout(() => { n.remove(); URL.revokeObjectURL(u); }, 2900); }

/* all of them */
export async function album() {
  $('.pop')?.remove(); const L = (await cards()).slice(), U = new Map(L.map(o => [o.id, URL.createObjectURL(o.blob)])), p = el('<div class="pop fnd eve cards" role="dialog" aria-label="Postcards"></div>'), name = o => `WondeRioLand ${o.title.replace(/[^\p{L}\p{N} ]/gu, '')} ${today()}.jpg`; let one = null;
  const draw = () => { const o = L.find(q => q.id === one); p.innerHTML = `<button class="ic" type="button" data-x aria-label="Close">✕</button>${o ? `<span class="note">${esc(DATE(o.at))}</span><h3>${esc(o.title)}</h3><img class="big" src="${U.get(o.id)}" alt="Postcard: ${esc(o.title)}"><div class="row"><button class="btn" type="button" data-s>Save to my phone</button><button class="btn g" type="button" data-b>All postcards</button><button class="btn g" type="button" data-d>Delete</button></div>` : `<span class="note">They stay on this device</span><h3>Postcards</h3>${L.length ? `<div class="pcg">${L.map(q => `<button type="button" data-o="${q.id}"><img src="${U.get(q.id)}" alt=""><span>${esc(q.title)}</span></button>`).join('')}</div>` : '<p>No postcards yet. They come by themselves in the scenes. You can also take your own with the camera.</p>'}`}`; };
  const shut = () => { p.remove(); U.forEach(u => URL.revokeObjectURL(u)); };
  p.onclick = async e => { const t = s => e.target.closest(s), o = L.find(q => q.id === one); if (t('[data-x]')) return shut(); if (t('[data-o]')) { one = t('[data-o]').dataset.o; draw(); p.scrollTop = 0; } else if (t('[data-b]')) { one = null; draw(); } else if (t('[data-s]')) { const r = await save(o.blob, name(o)); if (r) toast(r === 'shared' ? 'Sent' : 'Saved with your downloads'); } else if (t('[data-d]')) { L.splice(L.indexOf(o), 1); await keepAt('postcards', L); one = null; draw(); } };
  draw(); document.body.append(p);
}
