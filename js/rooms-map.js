// The Map Room: what was found in each world, and small hints for the rest. No hurry, no score.
import { $, esc, store, pal } from './core.js';
import { room, app } from './kit.js';
import { DISTRICTS, SPAN } from './land.js';
import { FOUND } from './content-finds.js';

export const found = () => store.get('finds', []);
export const WORLD = { towers: 'A park, a lake and a row of brownstones', station: 'Snow, desert and jungle around one station', university: 'An old castle in a deep forest', harbour: 'White houses, painted fronts and a singing reef', velvet: 'Autumn, old cinemas and a crooked house', chocolate: 'Pastry shops, sugar roofs and very large cups', park: 'A big wheel, a larger king and a lookout rock', gardens: 'Blossom, bamboo and a house of glass' };

room('map', 'station', 'The Map Room', 'Twenty-four details that most people walk past', (b, w) => {
  let at = '';
  const draw = () => {
    const got = found(), F = app().city?.finds() || Object.keys(FOUND).map(id => ({ id })), of = d => F.filter(f => f.d === d), n = got.length;
    b.innerHTML = `<p class="lead">${n === 24 ? 'You have seen everything. Very few people look this well.' : 'Visit a district, come closer, and tap what shines. There is no hurry.'}</p>
      ${app().city ? `<div class="mapw"><canvas width="900" height="900" role="img" aria-label="Map of the land. ${n} of 24 found"></canvas>${Object.keys(DISTRICTS).map(d => { const D = DISTRICTS[d], k = of(d).filter(f => got.includes(f.id)).length; return `<button type="button" class="pin" data-d="${d}" aria-pressed="${at === d}" style="left:${(D.x / 218 + .5) * 100}%;top:${(D.z / 218 + .5) * 100}%"><b>${esc(D.name)}</b><span>${k} of 3</span></button>`; }).join('')}</div>` : ''}
      <div data-l></div>`;
    const c = $('canvas', b), m = app().city?.map(); if (c && m) { const g = c.getContext('2d'), q = m.width * (218 / SPAN), o = (m.width - q) / 2; g.fillStyle = '#4fb6c8'; g.fillRect(0, 0, 900, 900); g.save(); g.beginPath(); app().city.shore(260).forEach(([x, z]) => g.lineTo((x / 218 + .5) * 900, (z / 218 + .5) * 900)); g.closePath(); g.shadowColor = '#fff8'; g.shadowBlur = 24; g.fillStyle = '#f0dba6'; g.fill(); g.clip(); g.drawImage(m, o, o, q, q, 0, 0, 900, 900); g.strokeStyle = '#3f9fc4'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); app().city.river().forEach(([x, z]) => g.lineTo((x / 218 + .5) * 900, (z / 218 + .5) * 900)); g.stroke(); g.fillStyle = '#3f9fc4'; g.beginPath(); g.ellipse(450, 454, 33, 60, 0, 0, 7); g.fill(); g.restore(); }
    list();
  };
  const list = () => {
    if (!app().city) { $('[data-l]', b).innerHTML = '<p class="empty">This phone cannot show the 3D land, so the hidden things cannot be found here. All the rooms still work.</p>'; return; }
    const got = found(), F = app().city?.finds() || [], show = at ? [at] : Object.keys(DISTRICTS);
    $('[data-l]', b).innerHTML = show.map(d => `<h3>${esc(DISTRICTS[d].name)}</h3><p>${WORLD[d]}.</p><div class="g3" style="margin:12px 0 22px">${F.filter(f => f.d === d).map(f => got.includes(f.id) ? `<div class="panel"><h4 style="font:400 22px/1.15 var(--did);margin-bottom:6px">${esc(FOUND[f.id][0])}</h4><p>${esc(FOUND[f.id][1])}</p><button class="btn g" type="button" data-go="${f.id}" style="margin-top:12px">See it again</button></div>` : `<div class="panel" style="opacity:.86"><span class="note">Not found yet</span><p style="font:400 20px/1.3 var(--did);margin-top:4px">${esc(FOUND[f.id][2])}</p></div>`).join('')}</div>${at ? `<button class="btn" type="button" data-v="${d}">Go to this world</button> <button class="btn g" type="button" data-all>Show all worlds</button>` : ''}`).join('') + (got.length === 24 ? pal('happy', 150) : '');
  };
  draw(); w.wake = draw; w.arg = d => { at = d; draw(); };
  b.onclick = e => { const p = e.target.closest('[data-d]'), g = e.target.closest('[data-go]'), v = e.target.closest('[data-v]'); if (p) { at = at === p.dataset.d ? '' : p.dataset.d; b.querySelectorAll('.pin').forEach(x => x.setAttribute('aria-pressed', x.dataset.d === at)); list(); $('[data-l]', b).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } if (e.target.closest('[data-all]')) { at = ''; draw(); } if (v) app().visit(v.dataset.v); if (g) app().look(g.dataset.go); };
}, { w: 900, h: 780, find: 'explore discover hidden secrets worlds land map places' });
