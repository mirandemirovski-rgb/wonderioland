// Memory Gardens: photos, cards, Christmas, small joys.
import { $, $$, esc, store, calm, hash, rng, shuffle, athens, today, season, toast, DATA, img, photoSrc, photos, keep, kept, chime } from './core.js';
import { art } from './art.js';
import { room, app, thing, hearts, lovesRoom, lightbox, minimised } from './kit.js';

const TAU = Math.PI * 2;
const TITLES = {
  us: ['Two Men, One Mood', 'Study in Closeness', 'Portrait With No Regrets', 'The Golden Afternoon', 'Untitled (Very Cute)', 'Composition for Two', 'After the Joke'],
  rio: ['Sleeping Nobleman', 'The Critic', 'Study in Orange', 'Landlord at Rest', 'He Knows What He Did']
};
const NOTES = ['Artist unknown. Value: priceless.', 'Do not touch. Do not even breathe.', 'On permanent loan to the heart.', 'Experts still argue about who is cuter.', 'Light, skin, laughter. Mixed media.'];

room('museum', 'gardens', 'Museum of Us', 'Your photos, with very serious labels', b => {
  let al = 'us';
  const frame = (p, i) => `<figure class="fr" style="margin:0"><div class="p" role="button" tabindex="0" aria-label="Open photo ${i + 1}" data-i="${i}"></div><figcaption class="plaque"><b>${esc(p.caption || TITLES[al][i % TITLES[al].length])}</b>${esc(p.story || NOTES[(i + (al === 'us' ? 0 : 2)) % NOTES.length])}</figcaption></figure>`;
  const draw = () => {
    const P = photos(al);
    b.innerHTML = `<div class="row sp" style="margin-bottom:12px"><div class="chips" style="margin:0">${[['us', 'Us'], ['rio', 'Rio, by his court painters']].map(x => `<button class="chip" type="button" data-a="${x[0]}" aria-pressed="${x[0] === al}">${x[1]}</button>`).join('')}</div><button class="btn g" type="button" data-dark>Darkroom</button></div>
      <div class="wall" tabindex="0" aria-label="Gallery wall, move sideways">${P.map(frame).join('')}<figure class="fr" style="margin:0"><div class="p"><div class="no">This frame waits for the next photo</div></div><figcaption class="plaque"><b>Coming Soon</b>Date: whenever you two take it.</figcaption></figure></div>`;
    $$('.p[data-i]', b).forEach(n => {
      const p = P[+n.dataset.i]; n.append(img(p));
      n.onpointermove = e => { if (calm) return; const r = n.getBoundingClientRect(); n.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg'); n.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg'); };
      n.onpointerleave = () => { n.style.removeProperty('--rx'); n.style.removeProperty('--ry'); };
      n.onclick = () => lightbox(p, P); n.onkeydown = e => { if (e.key === 'Enter') lightbox(p, P); };
    });
  };
  draw();
  b.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) { al = a.dataset.a; draw(); } if (e.target.closest('[data-dark]')) app().open('dark'); });
}, { w: 1000, h: 700, find: 'photos gallery pictures' });

room('dark', 'gardens', 'The Darkroom', 'A photo that develops in your hands', b => {
  let v = 0, hold = false, raf, last = 0, k = store.get('dk', 0);
  const draw = () => {
    const P = DATA.photos; if (!P.length) { b.innerHTML = '<p class="empty">No photo in the tray yet.</p>'; return; }
    v = 0; hold = false;
    b.innerHTML = '<div class="tray" role="button" tabindex="0" aria-label="Hold to develop the photo"><p>Press and hold to move the tray</p></div><div class="row" style="justify-content:center;margin-top:16px"><button class="btn g" type="button" data-n>Another negative</button></div>';
    const T = $('.tray', b); T.style.setProperty('--v', 0); T.prepend(img(P[k % P.length], '', 'A photo, not developed yet'));
    T.onpointerdown = e => { hold = true; T.setPointerCapture(e.pointerId); }; T.onpointerup = T.onpointercancel = T.onkeyup = () => hold = false;
    T.oncontextmenu = e => e.preventDefault(); T.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold = true; } };
  };
  const frame = t => {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000), T = $('.tray', b); last = t;
    if (!hold || v >= 1 || !T) return;
    v = Math.min(1, v + dt / 4.2); T.style.setProperty('--v', v.toFixed(3)); if (!calm) $('img', T).style.transform = `rotate(${-2 + Math.sin(t / 160) * 1.6}deg)`;
    if (v >= 1) { T.classList.add('done'); $('p', T).textContent = 'There you are.'; chime(); }
  };
  draw(); raf = requestAnimationFrame(frame);
  b.addEventListener('click', e => { if (e.target.closest('[data-n]')) { store.set('dk', ++k); draw(); } });
  return () => cancelAnimationFrame(raf);
}, { w: 640, h: 640, find: 'photo develop' });

const CREST = '<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 52V20l5-6V6M40 52V20l-5-6V6M20 36q10-12 20 0M12 52h36"/><circle cx="30" cy="30" r="27"/></svg>';
const RARITY = x => { const n = hash('r' + x.id) % 9; return n === 0 ? ['Very rare', '#e06a9a'] : n < 3 ? ['Rare', '#6fa8c9'] : ['Classic', '#d9a55f']; };
room('collection', 'gardens', 'The Collection', 'Three cards a day, and all that you keep', b => {
  const fit = shuffle(DATA.loves.filter(x => x.season === 'all' || x.season === season()), rng('cards' + today()));
  const D = fit.filter((x, i, a) => a.findIndex(y => y.group === x.group) === i).slice(0, 3);
  const turned = () => { const o = store.get('cards', {}); return o.d === today() ? o.o : []; };
  const card = (x, i) => { const [r, c] = RARITY(x); return `<button type="button" class="card3 ${turned().includes(i) ? 'f' : ''}" data-i="${i}" aria-label="Turn card ${i + 1}" style="--k:${c}"><div class="bk">${CREST}</div><div class="ft_"><div class="art">${art(x)}</div><div><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p><p style="font-weight:700;margin-top:5px">${r}</p></div></div><div class="sh"></div></button>`; };
  const album = () => {
    const l = kept().map(id => DATA.loves.find(x => x.id === id)).filter(Boolean).reverse();
    $('[data-al]', b).innerHTML = l.length ? `<div class="things">${l.map(thing).join('')}</div>` : '<p class="empty">Your album is empty. Press a heart anywhere in the city and that thing comes to live here.</p>';
    $('[data-count]', b).textContent = `${l.length} of ${DATA.loves.length}`;
  };
  b.innerHTML = `<p class="lead" style="text-align:center;margin-inline:auto">Three cards for today. Turn them slowly.</p><div class="deck">${D.map(card).join('')}</div><div class="row" style="justify-content:center"><button class="btn" type="button" data-keep>Keep today’s cards</button></div><div class="row sp" style="margin-top:20px"><h3>My album</h3><span data-count></span></div><div data-al></div>`;
  album(); hearts(b);
  b.addEventListener('pointermove', e => { const c = e.target.closest('.card3'); if (!c || calm) return; const q = c.getBoundingClientRect(); $('.sh', c).style.setProperty('--sx', (e.clientX - q.left) / q.width * 100 + '%'); });
  b.addEventListener('click', e => {
    const c = e.target.closest('.card3');
    if (c) { const i = +c.dataset.i, o = turned(); if (c.classList.toggle('f') && !o.includes(i)) { store.set('cards', { d: today(), o: [...o, i] }); chime(); } }
    if (e.target.closest('[data-keep]')) { D.filter(x => !kept().includes(x.id)).forEach(x => keep(x.id)); $$('.card3', b).forEach(x => x.classList.add('f')); store.set('cards', { d: today(), o: [0, 1, 2] }); album(); toast('All three are in the album'); }
    if (e.target.closest('.heart')) album();
  });
}, { w: 900, h: 780, find: 'cards album kept favourites' });

/* ---------- the snow globe ---------- */
function snowGlobe(c, resting) {
  const g = c.getContext('2d'), I = new Image(); let raf, grab = null;
  const flakes = Array.from({ length: 260 }, () => { const q = Math.random() * TAU, r = Math.sqrt(Math.random()) * 285; return { x: Math.cos(q) * r, y: Math.sin(q) * r, vx: 0, vy: 0, s: 1.5 + Math.random() * 4 }; });
  const shake = n => { for (const f of flakes) { f.vx += (Math.random() - .5) * n; f.vy -= Math.random() * n; } };
  const sky = g.createLinearGradient(0, -300, 0, 300); sky.addColorStop(0, '#16264f'); sky.addColorStop(1, '#7b5a86');
  const glass = g.createRadialGradient(-110, -130, 10, 0, 0, 305); [[0, '#ffffff55'], [.35, '#ffffff0a'], [.88, '#ffffff05'], [1, '#cfe6ff77']].forEach(s => glass.addColorStop(...s));
  const disc = r => { g.beginPath(); g.arc(0, 0, r, 0, TAU); };
  const picture = () => {
    const s = Math.max(390 / I.naturalWidth, 430 / I.naturalHeight), w = I.naturalWidth * s, h = I.naturalHeight * s;
    g.save(); g.beginPath(); g.moveTo(-180, 260); g.lineTo(-180, -30); g.arc(0, -30, 180, Math.PI, 0); g.lineTo(180, 260); g.closePath(); g.lineWidth = 14; g.strokeStyle = '#e2bd7c'; g.stroke(); g.clip();
    g.drawImage(I, -w / 2, -215 + Math.min(0, (430 - h) * .2), w, h); g.restore();
  };
  const tree = (x, s) => { g.fillStyle = '#1e5a49'; for (let i = 0; i < 3; i++) { const y = 60 + i * 42, d = (28 + i * 13) * s; g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x - d, y + 70); g.lineTo(x + d, y + 70); g.fill(); } };
  const snow = p => {
    p.vx *= .97; p.vy = p.vy * .97 + .0072 * p.s; p.x += p.vx + Math.sin(p.y * .03 + p.s) * .25; p.y += p.vy;
    const r = Math.hypot(p.x, p.y); if (r > 292) { p.x *= 291 / r; p.y *= 291 / r; p.vx *= -.3; p.vy *= .2; }
    if (p.y > 222 && Math.abs(p.vy) < 1) { p.vy = 0; p.vx *= .8; if (!calm && Math.random() < .002) { p.y = -260; p.x = (Math.random() - .5) * 200; } }
    g.beginPath(); g.arc(p.x, p.y, p.s, 0, TAU); g.fill();
  };
  const frame = () => {
    raf = requestAnimationFrame(frame); if (resting()) return;
    g.clearRect(0, 0, 720, 760); g.save(); g.translate(360, 330); g.save(); disc(300); g.clip(); g.fillStyle = sky; g.fillRect(-300, -300, 600, 600);
    if (I.complete && I.naturalWidth) picture();
    g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(0, 300, 330, 90, 0, 0, TAU); g.fill(); tree(-228, 1); tree(232, 1.15); tree(-262, .7);
    g.fillStyle = '#ffffffe6'; flakes.forEach(snow); g.restore();
    g.fillStyle = glass; disc(300); g.fill(); g.strokeStyle = '#ffffffb0'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 268, 3.6, 4.3); g.stroke();
    g.fillStyle = '#7a1f2e'; g.beginPath(); g.moveTo(-205, 262); g.quadraticCurveTo(0, 330, 205, 262); g.lineTo(250, 400); g.quadraticCurveTo(0, 450, -250, 400); g.fill();
    g.fillStyle = '#e2bd7c'; g.font = '38px "GFS Didot",Georgia'; g.textAlign = 'center'; g.fillText('Bubu & Dudu', 0, 378); g.restore();
  };
  c.onpointerdown = e => { grab = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointerup = c.onpointercancel = () => grab = null;
  c.onpointermove = e => { if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; for (const p of flakes) { p.vx += dx * .06 * Math.random(); p.vy += dy * .06 * Math.random(); } grab = [e.clientX, e.clientY]; };
  frame(); return { shake, show: s => I.src = s, stop: () => cancelAnimationFrame(raf) };
}
room('globe', 'gardens', 'The Christmas Wing', 'Shake the snow globe', (b, w) => {
  const P = photos('us'), a = athens(), left = a.m === 12 && a.d <= 25 ? 25 - a.d : null, shelf = shuffle(DATA.loves.filter(x => x.season === 'christmas'), rng(today() + 'x')).slice(0, 6); let k = 0;
  b.innerHTML = `<div class="split" style="align-items:center"><canvas width="720" height="760" role="img" style="width:100%;touch-action:none;cursor:grab" aria-label="Snow globe with a photo inside"></canvas><div><p class="big">${left === 0 ? 'Merry Christmas, Bubu.' : left ? `${left} night${left > 1 ? 's' : ''} until Christmas.` : 'A little snow is always allowed.'}</p><p class="lead" style="margin-top:12px">Shake it with your finger and watch the snow come down.</p><div class="row"><button class="btn" type="button" data-s>Shake</button><button class="btn g" type="button" data-p>Another photo inside</button></div></div></div>${shelf.length ? `<h3>From the Christmas shelf</h3><div class="things">${shelf.map(thing).join('')}</div>` : ''}`;
  hearts(b); const G = snowGlobe($('canvas', b), () => minimised(w)), load = () => P.length && photoSrc(P[k % P.length]).then(G.show).catch(() => {});
  load(); setTimeout(() => G.shake(16), 400);
  b.addEventListener('click', e => { if (e.target.closest('[data-s]')) G.shake(26); if (e.target.closest('[data-p]')) { k++; load(); G.shake(12); } });
  return G.stop;
}, { w: 860, h: 760, find: 'christmas snow globe' });

room('joys', 'gardens', 'Small Joys', 'Feasts, animals and little pleasures', lovesRoom('You two'), { w: 1000, find: 'christmas easter animals nature joy' });
