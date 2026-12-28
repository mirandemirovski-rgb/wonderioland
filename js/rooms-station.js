// Central Station: the morning, the week and the bus.
import { $, $$, esc, store, uid, calm, rng, shuffle, pick, athens, today, DAYS, niceDate, toast, DATA, pal, buzz, copy } from './core.js';
import { MAILS } from './content-mail.js';
import * as C from './content.js';
import { BUS_LINES, STORIES } from './content-life.js';
import { GAMES } from './games.js';
import { room, app, mins, minimised, link } from './kit.js';
import { lineOfDay } from './rooms-towers.js';

const KIND = { Class: '#ffb59c', Lesson: '#ffe08a', Meeting: '#a9d3ff', Bus: '#b9ebc6', Me: '#f3b8dc' };
const SAMPLE = [
  ['Mon', '10:00', 'Social Psychology', 'Room 4', 'Class'], ['Mon', '13:00', 'Research Methods', 'Lab 1', 'Class'], ['Mon', '18:00', 'English lesson', 'Private', 'Lesson'],
  ['Tue', '09:30', 'Research Methods', 'Lab 1', 'Class'], ['Tue', '13:00', 'Programme meeting', 'Office', 'Meeting'],
  ['Wed', '10:00', 'Developmental Psych', 'Room 2', 'Class'], ['Wed', '14:00', 'Social Psychology', 'Room 4', 'Class'], ['Wed', '17:00', 'Student meetings', 'Office', 'Meeting'],
  ['Thu', '11:00', 'Research Methods', 'Lab 1', 'Class'], ['Thu', '15:00', 'Marking', 'Anywhere', 'Me'],
  ['Fri', '09:30', 'Social Psychology', 'Room 4', 'Class'], ['Fri', '14:00', 'Coffee, alone', 'Anywhere', 'Me'],
  ['Sat', '11:00', 'Nothing important', 'Sofa', 'Me'], ['Sun', '12:00', 'Sunday', 'All day', 'Me']
].map(([day, time, what, where, kind], i) => ({ id: 's' + i, day, time, what, where, kind }));
const week = () => store.get('week', null) || SAMPLE;
const isSample = () => !store.get('week', null);
const byTime = (a, b) => mins(a.time) - mins(b.time);

/* the split-flap letters */
const flap = (t, n) => `<span class="fl" role="img" data-t="${esc(String(t).toUpperCase().slice(0, n).padEnd(n))}" aria-label="${esc(t)}">${'<i></i>'.repeat(n)}</span>`;
function flip(root) {
  const timers = [], ABC = 'ΑΒΓΔEFGHIΛMNOPΣTUΦXΨΩ0123456789';
  $$('.fl', root).forEach((f, r) => [...f.children].forEach((c, i) => {
    const to = f.dataset.t[i] || ' '; if (calm) { c.textContent = to; return; }
    let k = 4 + (i * 3 + r * 5) % 13;
    const t = setInterval(() => { c.textContent = --k <= 0 ? to : ABC[Math.floor(Math.random() * ABC.length)]; if (k <= 0) clearInterval(t); }, 45);
    timers.push(t);
  }));
  return () => timers.forEach(clearInterval);
}

room('desk', 'station', 'Morning Desk', 'Classes, weather and reminders in 30 seconds', (b, w) => {
  let stop = () => {};
  const draw = quiet => {
    stop();
    const a = athens(), now = a.h * 60 + a.min, wide = b.clientWidth > 600, n = wide ? 19 : Math.max(9, Math.floor((b.clientWidth - 190) / 14)), m = app().meteo;
    const L = week().filter(x => x.day === a.wd).sort(byTime);
    const rem = store.get('rem', []).filter(r => !r.done).sort((x, y) => (x.date || '9').localeCompare(y.date || '9')).slice(0, 3);
    let next = false; const late = a.h >= 18 || a.h < 5;
    const rows = L.map(x => {
      const d = mins(x.time) - now; let s = 'On time', c = '';
      if (d < -60) { s = 'Gone'; c = 'done'; } else if (d <= 0) { s = 'Now'; c = 'now'; } else if (!next) { next = true; s = d < 60 ? `${d} min` : `${Math.floor(d / 60)}h ${d % 60}`; }
      return `<div class="brow ${c}">${flap(x.time, 5)}${flap(x.what, n)}${wide ? flap(x.where, 8) + flap(s, 7) : `<span>${esc(x.where)}</span><span class="st">${s}</span>`}</div>`;
    }).join('');
    b.innerHTML = `<div class="row sp" style="align-items:end;margin-bottom:16px"><p class="big">${a.h < 5 ? 'Still awake' : a.h < 12 ? 'Good morning' : a.h < 18 ? 'Good afternoon' : 'Good evening'}, Bubu.</p><p>${niceDate(today())}</p></div>${late ? '<p class="lead">The desk says enough for today. The couch is officially open.</p>' : a.h < 9 ? '<p class="lead">Filter coffee first, medium sweet. Then the emails.</p>' : ''}
      <div class="board"><div class="brow h"><span>Time</span><span>Departure</span><span>Platform</span><span>Status</span></div>${rows || `<div class="brow" style="grid-template-columns:1fr">${flap('Nothing today. Enjoy.', wide ? 28 : 21)}</div>`}</div>
      ${isSample() ? '<p class="note" style="margin-top:8px">These are examples. Put the real ones in The Week.</p>' : ''}
      <div class="g3" style="margin-top:16px">
        <div class="panel"><h3>Sky</h3>${m ? `<p class="big">${m.t}°</p><p>${m.lo}° to ${m.hi}°. Chance of rain ${m.rain}%.${m.rain > 45 ? ' Take the umbrella.' : ''}</p>` : '<p>No weather from Athens right now. The window knows more than I do.</p>'}</div>
        <div class="panel"><h3>Do not forget</h3>${rem.map(r => `<p>${esc(r.t)}${r.date ? `, <b>${niceDate(r.date)}</b>` : ''}</p>`).join('') || '<p>No reminders. Suspicious, but nice.</p>'}<button class="btn g" type="button" data-o="pocket" style="margin-top:10px">Pocket</button></div>
        <div class="panel"><h3>From Dudu</h3><p>${esc(lineOfDay())}</p></div></div>
      ${pal(late ? 'sleep' : 'work', 120)}<h3>Quick doors</h3><div class="row">${[...(/^https:/.test(DATA.me['college portal'] || '') ? [['College portal', DATA.me['college portal']]] : []), ...C.LINKS].map(l => `<a class="btn g" href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>
      <h3>And the nice ones</h3><div class="row">${C.CHATS.map(l => `<a class="btn g" href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>
      <div class="row" style="margin-top:20px"><button class="btn" type="button" data-o="marking">The essay pile</button><button class="btn g" type="button" data-o="week">Open The Week</button><button class="btn g" type="button" data-o="today">Today’s Light</button></div>`;
    if (quiet) $$('.fl', b).forEach(f => [...f.children].forEach((c, i) => c.textContent = f.dataset.t[i] || ' ')); else stop = flip(b);
  };
  draw(); w.wake = () => draw();
  b.onclick = e => { const o = e.target.closest('[data-o]'); if (o) app().open(o.dataset.o); };
  const t = setInterval(() => { if (!minimised(w) && !b.contains(document.activeElement)) draw(true); }, 60000);
  return () => { stop(); clearInterval(t); };
}, { w: 900, h: 760, find: 'weather today agenda timetable portal outlook moodle' });

room('week', 'station', 'The Week', 'Drag a class to another day', b => {
  let ed = null, drag = null, moved = false;
  const save = l => { store.set('week', l); draw(); };
  const form = () => `<form class="panel" style="margin-bottom:16px"><div class="g3"><label class="f">What<input name="what" required maxlength="40" value="${esc(ed.what)}"></label><label class="f">Time<input name="time" type="time" required value="${esc(ed.time)}"></label><label class="f">Where<input name="where" maxlength="20" value="${esc(ed.where)}"></label><label class="f">Day<select name="day">${DAYS.map(d => `<option ${d === ed.day ? 'selected' : ''}>${d}</option>`).join('')}</select></label><label class="f">Kind<select name="kind">${Object.keys(KIND).map(k => `<option ${k === ed.kind ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div><div class="row" style="margin-top:12px"><button class="btn">Save</button><button class="btn g" type="button" data-no>Cancel</button>${ed.id ? '<button class="btn g" type="button" data-del>Delete</button>' : ''}</div></form>`;
  const draw = () => {
    const L = week(), wd = athens().wd;
    b.innerHTML = `<div class="row sp" style="margin-bottom:14px"><p class="lead" style="margin:0">${isSample() ? 'Examples for now. Clear them, then add the real week.' : 'It repeats every week, and the Morning Desk reads it.'}</p><div class="row">${isSample() ? '<button class="btn g" type="button" data-clear>Clear examples</button>' : ''}<button class="btn" type="button" data-add>Add</button></div></div>${ed ? form() : ''}
      <div class="wk">${DAYS.map(d => `<div data-day="${d}" class="${d === wd ? 't' : ''}"><h4>${d}</h4>${L.filter(x => x.day === d).sort(byTime).map(x => `<button type="button" class="ev" data-id="${x.id}" style="--k:${KIND[x.kind]}"><b>${x.time}</b>${esc(x.what)}</button>`).join('')}</div>`).join('')}</div>`;
    const f = $('form', b);
    if (f) f.onsubmit = e => {
      e.preventDefault(); const x = { id: ed.id || uid(), ...Object.fromEntries(new FormData(f)) };
      ed = null; save([...week().filter(y => y.id !== x.id), x]);
    };
  };
  draw();
  b.addEventListener('click', e => {
    if (moved) { moved = false; return; }
    const v = e.target.closest('.ev');
    if (v) { ed = week().find(x => x.id === v.dataset.id); draw(); b.scrollTop = 0; }
    if (e.target.closest('[data-add]')) { ed = { what: '', time: '10:00', where: '', day: athens().wd, kind: 'Class' }; draw(); $('[name=what]', b).focus(); }
    if (e.target.closest('[data-no]')) { ed = null; draw(); }
    if (e.target.closest('[data-clear]')) { save([]); toast('Examples cleared', () => save(SAMPLE)); }
    if (e.target.closest('[data-del]')) { const old = week(), id = ed.id; ed = null; save(old.filter(x => x.id !== id)); toast('Deleted', () => save(old)); }
  });
  // dragging: mouse everywhere, finger only when the seven days stand side by side
  b.addEventListener('pointerdown', e => {
    const v = e.target.closest('.ev'); if (!v || (e.pointerType === 'touch' && b.clientWidth < 760)) return;
    drag = { v, x: e.clientX, y: e.clientY, r: v.getBoundingClientRect() }; moved = false;
  });
  const move = e => {
    const g = drag; if (!g) return;
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 7) { g.on = g.v.cloneNode(true); g.on.classList.add('drag'); g.on.style.width = g.r.width + 'px'; document.body.append(g.on); g.v.style.opacity = .3; }
    if (!g.on) return;
    g.on.style.left = g.r.left + e.clientX - g.x + 'px'; g.on.style.top = g.r.top + e.clientY - g.y + 'px';
    g.over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-day]');
    $$('.wk>div', b).forEach(d => d.classList.toggle('over', d === g.over));
  };
  const up = () => {
    const g = drag; drag = null; if (!g?.on) return;
    moved = true; setTimeout(() => moved = false, 60); g.on.remove();
    if (!g.over) return draw();
    const old = week(); save(old.map(x => x.id === g.v.dataset.id ? { ...x, day: g.over.dataset.day } : x)); toast('Moved to ' + g.over.dataset.day, () => save(old));
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}, { w: 1060, h: 640, find: 'timetable schedule calendar plan' });

/* night lights and rain on a bus window */
function busWindow(c) {
  const g = c.getContext('2d'), W = c.width = (c.clientWidth || 600) * 1.5, H = c.height = 285; let raf;
  const lights = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: H * (.3 + Math.random() * .5), z: .3 + Math.random(), c: pick(['#ffb469', '#ffd9a8', '#ff6a5a', '#8fd0ff', '#ffe9c9']), r: 7 + Math.random() * 25 }));
  const drops = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 3 }));
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0c1230'); sky.addColorStop(1, '#3a2147');
  const frame = () => {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34;
    for (const p of lights) { p.x -= p.z * 2.4; if (p.x < -40) p.x = W + 40; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * p.z, 0, 7); g.fill(); }
    g.globalAlpha = .3; g.strokeStyle = '#cfe0ff';
    for (const d of drops) { d.x -= .5 * d.s; d.y += .22 * d.s; if (d.y > H) { d.y = -8; d.x = Math.random() * W * 1.2; } g.lineWidth = d.s * .6; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + 11, d.y - 5); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#17191d'; g.fillRect(W * .62, 0, 16, H);
    if (!calm && c.isConnected) raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
}

const RIDES = [15, 30, 50, 70];
room('bus', 'station', 'Bus Office', 'A joke, a story and a song for this ride', b => {
  const me = DATA.me, usual = +me['ride minutes'] || 30; let n = RIDES.reduce((a, x) => Math.abs(x - usual) < Math.abs(a - usual) ? x : a), seed = 0, stop = () => {}, open = false;
  const stops = () => store.get('stops', []), lines = String(me['bus lines'] || '').split(',').map(x => x.trim()).filter(Boolean);
  const pack = () => {
    const r = rng(today() + seed), L = shuffle(DATA.loves, r), songs = L.filter(x => x.kind === 'song'), sure = songs.filter(x => x.sure), g = shuffle(GAMES.filter(x => x.bus), r);
    return { joke: pick(BUS_LINES, r), story: STORIES[Math.floor(r() * STORIES.length)], song: (sure.length > 5 ? sure : songs)[0], reads: L.filter(x => x.kind !== 'song').slice(0, n > 40 ? 3 : n > 20 ? 2 : 1), games: g.slice(0, n > 40 ? 2 : 1) };
  };
  const draw = () => {
    stop(); const p = pack();
    b.innerHTML = `<canvas class="busw" role="img" aria-label="Night lights passing a bus window"></canvas>
      <p class="big" style="margin:18px 0 4px">${esc(p.joke)}</p>
      <div class="row sp" style="margin:14px 0 10px"><h3 style="margin:0">${me['ride from'] ? `${esc(me['ride from'])} to ${esc(me['ride to'])}` : 'How long is the ride?'}</h3><div class="row">${RIDES.map(m => `<button class="chip" type="button" data-n="${m}" aria-pressed="${m === n}">${m} min</button>`).join('')}</div></div>
      ${p.song ? `<div class="panel row sp"><div class="grow"><span class="note">A song for the headphones</span><p style="font:400 25px/1.15 var(--did)">${esc(p.song.title)}</p><p>${esc(p.song.by)}</p></div>${link(p.song, 'btn')}</div>` : ''}
      <div class="panel" style="margin-top:10px"><span class="note">A story, about one minute</span><p style="font:400 25px/1.15 var(--did);margin:2px 0 8px">${esc(p.story[0])}</p>${open ? `<p style="font-size:18px;line-height:1.6;max-width:62ch">${esc(p.story[1])}</p>` : '<button class="btn g" type="button" data-story>Read it</button>'}</div>
      ${p.reads.map(x => `<button class="opt" type="button" data-l="${esc(x.id)}"><b>${esc(x.title)}</b><br>${esc(x.text)}</button>`).join('')}${p.games.map(x => `<button class="opt" type="button" data-g="${x.id}"><b>Play: ${x.name}</b><br>${x.what}</button>`).join('')}
      <button class="btn g" type="button" data-mix style="margin-top:12px">Mix another ride</button>${pal('happy', 120)}
      <h3>When does it come?</h3>${lines.length ? `<p class="lead">Your lines: <b>${lines.map(esc).join(', ')}</b>. The live times are on the official page.</p>` : ''}<div class="row"><a class="btn" href="https://telematics.oasa.gr/en/" target="_blank" rel="noopener">OASA Telematics</a><a class="btn g" href="https://www.stasy.gr/en/" target="_blank" rel="noopener">Metro and tram</a></div>
      <h3>My stops</h3>${stops().map((s, i) => `<div class="row sp panel" style="margin-bottom:6px;padding:10px 16px"><span><b>${esc(s.n)}</b> ${esc(s.l)}</span><button class="btn g" type="button" data-x="${i}" aria-label="Remove ${esc(s.n)}">Remove</button></div>`).join('')}
      <form class="row"><input name="n" placeholder="Stop name" aria-label="Stop name" required style="flex:1 1 150px;width:auto"><input name="l" placeholder="Lines" aria-label="Lines" style="flex:1 1 90px;width:auto"><button class="btn">Add stop</button></form>`;
    $('form', b).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); store.set('stops', [...stops(), { n: f.get('n').trim(), l: f.get('l').trim() }]); draw(); };
    stop = busWindow($('canvas', b));
  };
  draw();
  b.addEventListener('click', e => {
    const at = k => e.target.closest(`[data-${k}]`)?.dataset[k]; let v;
    if (v = at('n')) { n = +v; draw(); }
    if (e.target.closest('[data-story]')) { open = true; buzz(); draw(); }
    if (e.target.closest('[data-mix]')) { seed++; open = false; buzz(); draw(); }
    if (v = at('g')) app().open('club', v);
    if (v = at('l')) app().open(app().roomFor(DATA.loves.find(x => x.id === v)), v);
    if (v = at('x')) { const old = stops(); store.set('stops', old.filter((_, i) => i !== +v)); draw(); toast('Removed', () => { store.set('stops', old); draw(); }); }
  });
  return () => stop();
}, { w: 720, find: 'oasa stops transport ride metro tram story joke song' });

room('mail', 'station', 'The Email Desk', 'Twelve ready replies, in Greek and English', b => {
  const T = [...new Set(MAILS.map(m => m[0]))]; let t = T[0], i = 0, gr = store.get('mailgr', true);
  const now = () => MAILS.filter(m => m[0] === t)[i];
  const draw = () => {
    const L = MAILS.filter(m => m[0] === t);
    b.innerHTML = `<p class="lead">Pick a reply, fill the dots, copy it. Nothing you write here is saved.</p>
      <div class="row sp"><div class="row">${T.map(x => `<button class="chip" type="button" data-t="${x}" aria-pressed="${x === t}">${x}</button>`).join('')}</div><div class="row"><button class="chip" type="button" data-lang="gr" aria-pressed="${gr}">Ελληνικά</button><button class="chip" type="button" data-lang="en" aria-pressed="${!gr}">English</button></div></div>
      <div class="split" style="margin-top:16px"><div>${L.map((m, k) => `<button class="opt" type="button" data-i="${k}" aria-pressed="${k === i}"><b>${esc(m[1])}</b></button>`).join('')}</div>
      <div><label class="f">${esc(L[i][1])}<textarea style="min-height:280px" lang="${gr ? 'el' : 'en'}">${esc(L[i][gr ? 2 : 3])}</textarea></label><div class="row" style="margin-top:10px"><button class="btn" type="button" data-copy>Copy the reply</button><a class="btn g" href="https://outlook.office.com/mail/" target="_blank" rel="noopener">Open Outlook</a></div></div></div>`;
  };
  draw();
  b.onclick = e => {
    const x = a => e.target.closest(`[data-${a}]`)?.dataset[a]; let v;
    if (v = x('t')) { t = v; i = 0; draw(); }
    if (v = x('i')) { i = +v; draw(); if (innerWidth < 760) $('textarea', b).scrollIntoView({ block: 'center' }); }
    if (v = x('lang')) { gr = v === 'gr'; store.set('mailgr', gr); draw(); }
    if (e.target.closest('[data-copy]')) copy($('textarea', b).value);
  };
}, { w: 900, find: 'email reply outlook students colleagues greek απάντηση' });
