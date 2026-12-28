// The people who work in the places. They are our own cartoon figures, drawn here with simple shapes. The real names never stand in this file:
// the sheet can give them one (tab "His day": mouse, witch, dancer, sea witch, singer). One of them at a time is out for a walk, chosen by the clock.
import * as T from 'three';
import { esc, $, calm, buzz, chime, store, today, DATA } from './core.js';
import { FIGURES } from './figures.js';

export const FOLK = {
  bakery: { id: 'mouse', name: 'The Little Mouse', key: 'mouse', hi: 'You came! I kept the warm one for you. Later you can kiss me goodnight.' },
  works: { id: 'witch', name: 'The Lady of Potions', key: 'witch', hi: 'Pull the lever! … Wrong lever! Why do we even have that lever?' },
  circus: { id: 'dancer', name: 'The Queen of the Floor', key: 'dancer', hi: 'Strike a pose. Good. Now a better one.' },
  glasshouse: { id: 'sea', name: 'The Sea Witch', key: 'sea witch', hi: 'Poor unfortunate soul! Come closer. The water does not bite. I might.' },
  workshop: { id: 'singer', name: 'The High Note', key: 'singer', hi: 'It’s time! In here it is always time, dahling.' },
};
const WALK = 10, ORDER = Object.keys(FOLK);
/* who is out in the land now, and until when */
export const away = (now = Date.now()) => { const n = Math.floor(now / 6e4 / WALK); return { place: ORDER[n % ORDER.length], until: (n + 1) * WALK * 6e4 }; };
export const nameOf = p => String(DATA.me?.[FOLK[p].key] || '').trim() || FOLK[p].name;
const hm = t => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit' }).format(t);

let F = null, home = true;
/* put the one who works here on the free spot, or the card when they are out */
export function staff(place, q) {
  F = null; const w = FOLK[place]; if (!w) return; home = away().place !== place; const p = q.place.who;
  if (!home) { if (q.place.card) q.card(...q.place.card); q.act('who', `${nameOf(place)} is out`, [p.x, p.y + 1, p.z], [.4, .8, .3]); return; }
  for (const m of q.place.fountain || []) m.visible = false; F = FIGURES[w.id](q, p); const h = F.h, s = Math.sin(p.ry), c = Math.cos(p.ry), D = F.far || 2.1; q.act('who', nameOf(place), [p.x, p.y + h * .55, p.z], [.36, h * .5, .3], [p.x + s * D, p.y + h * .9, p.z + c * D], [p.x, p.y + h * .8, p.z], [p.x, p.y + h + .16, p.z]);
  q.place.after = (dt, t, cam) => F.step(dt, t, cam);
}
export function hello(place, t) { if (!FOLK[place]) return; if (!home) return; const k = `hi-${place}`, first = store.get(k, '') !== today(); F?.pose('wave', 2.2); if (first) { store.set(k, today()); t.say(nameOf(place), `<p>${esc(FOLK[place].hi)}</p>`, 5200); } }
export const fig = () => F;
export function bell(place) { F?.pose('wave', 1.6); }

/* ---------- a touch ---------- */
export function meet(place, t) {
  const n = nameOf(place), E = t.engine();
  if (!home) { t.say(n, `<p>Out for a walk until ${hm(away().until)}. Everything here still works.</p><div class="row"><button class="btn" type="button" data-find>Find ${esc(n)} in the land</button></div>`, 0).onclick = e => { if (e.target.closest('[data-find]')) dispatchEvent(new CustomEvent('find-walker', { detail: place })); }; return; }
  buzz([12, 40, 12]); chime(); E.to('who', () => { if (t.on()) PLAY[place](t, n); });
}
const talk = (t, n, p, btns = '') => t.say(n, `<p>${p}</p>${btns ? `<div class="row">${btns}</div>` : ''}`, 0), B = (id, txt, g) => `<button class="btn ${g ? 'g' : ''}" type="button" data-b="${id}">${txt}</button>`, on = (box, f) => { box.onclick = e => { const b = e.target.closest('[data-b]'); if (b) { buzz(8); f(b.dataset.b, b); } }; }, any = a => a[Math.floor(Math.random() * a.length)];

const PLAY = {
  /* the mouse bakes one thing, only for him */
  bakery(t, n) {
    const L = [['Koulouri', 'Round, warm, sesame everywhere. Especially on me.'], ['Melomakarono', 'Honey on top. I walked through it. You are welcome.'], ['Cornetto', 'Empty in the middle, like me before breakfast.'], ['Chocolate bread', 'The chocolate is still moving. Wait one second. Two. Fine, eat it.']];
    on(talk(t, n, 'What shall I bake for you?', L.map((x, i) => B(i, x[0], i)).join('')), i => {
      if (i === 'kiss') { F?.pose('kiss', 2.4); t.tune([784, 988], .16); on(talk(t, n, 'Now you may go to sleep. Or to work. I am not your mother.', B('again', 'Bake again', 1)), () => PLAY.bakery(t, n)); return; }
      if (i === 'again') return PLAY.bakery(t, n); F?.pose('work', 2.6); t.tune([392, 440, 494, 587], .2); on(talk(t, n, 'In the oven it goes…'), () => {}); setTimeout(() => { if (!t.on() || t.engine().at() !== 'who') return; F?.show(L[i][0]); F?.pose('give', 5); chime(); on(talk(t, n, `<b>${L[i][0]}.</b> ${L[i][1]}`, B('again', 'Something else') + B('kiss', 'A kiss goodnight', 1)), b => { F?.show(null); if (b === 'again') PLAY.bakery(t, n); else { F?.pose('kiss', 2.4); t.tune([784, 988], .16); on(talk(t, n, '“Kiss me goodnight!” That is my line. Now go to sleep. Or to work. Not both.', B('again', 'Bake again', 1)), () => PLAY.bakery(t, n)); } }); }, calm ? 400 : 2200);
    });
  },
  /* two bottles, one result */
  works(t, n) {
    const C = [['Pink', '#ff5fa0'], ['Green', '#5fd06a'], ['Blue', '#4aa3f0'], ['Gold', '#ffc23a']], R = { '01': 'You are now a flea. A small, harmless flea. With a very good salary.', '02': 'Your voice is lovely and low. It lasts until lunch.', '03': 'You are irresistible. So, no change. A waste of gold.', '12': 'You are a cat. Rio has been told. He has questions.', '13': 'You will win every argument today. Use it on the bus.', '23': 'All your students have read the text. It is dark magic, I know.' }; let a = null;
    const ask = p => on(talk(t, n, p, C.map((c, i) => `<button class="btn g" type="button" data-b="${i}" ${a === String(i) ? 'aria-pressed="true" style="outline:3px solid #8a3416"' : ''}><i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${c[1]};margin-right:7px;vertical-align:-2px"></i>${c[0]}</button>`).join('')), i => {
      if (a === null) { a = i; F?.mix(C[i][1]); t.tune([330], .2); return ask('Good. And the second one?'); } if (i === a) return ask('The same one twice? How brave. Take another.');
      const k = [a, i].sort().join(''); F?.mix(C[i][1], true); F?.pose('laugh', 3); t.tune([330, 415, 523, 698, 880], .09, 'sawtooth', .04); a = null; on(talk(t, n, R[k], B('x', 'Mix again')), () => ask('Choose two bottles. What is the worst that can happen?')); });
    ask('Choose two bottles. What is the worst that can happen?');
  },
  /* follow the steps: one more each time */
  circus(t, n) {
    const M = [['up', 'Up', 392], ['side', 'Side', 494], ['spin', 'Spin', 587], ['point', 'Point', 740]]; let seq = [], at = 0, ok = false;
    const row = d => M.map((m, i) => `<button class="btn ${d ? 'g' : ''}" type="button" data-b="${i}" ${d ? 'disabled' : ''}>${m[1]}</button>`).join(''), step = i => { F?.pose(M[i][0], .62, true); t.tune([M[i][2], M[i][2] / 2], .1, 'triangle', .13); };
    const show = async () => { ok = false; on(talk(t, n, seq.length === 1 ? 'Watch me. Then you.' : `${seq.length} steps. Watch.`, row(true)), () => {}); await new Promise(r => setTimeout(r, 800)); for (const i of seq) { if (!t.on() || t.engine().at() !== 'who') return; step(i); const b = $(`.talk [data-b="${i}"]`); b?.classList.remove('g'); await new Promise(r => setTimeout(r, 480)); b?.classList.add('g'); await new Promise(r => setTimeout(r, 220)); } if (!t.on() || t.engine().at() !== 'who') return; at = 0; ok = true; on(talk(t, n, 'Now you.', row()), press); };
    const press = i => { if (i === 'go') { seq = [Math.random() * 4 | 0]; return show(); } if (!ok) return; i = +i; step(i); if (seq[at] !== i) { ok = false; const best = Math.max(store.get('steps', 0), seq.length - 1), rec = best > store.get('steps', 0); store.set('steps', best); return on(talk(t, n, `${any(['Wrong foot. It happens to everybody, except me.', 'That was a step. Not the step.', 'We call that jazz.'])} ${seq.length - 1 ? `You followed ${seq.length - 1}.` : ''} ${rec ? 'Your best so far.' : `Your best is ${best}.`}`, B('go', 'Again')), press); } if (++at === seq.length) { ok = false; if (seq.length % 4 === 0) { chime(); t.engine().play('lights'); } seq.push(Math.random() * 4 | 0); setTimeout(() => { if (t.on() && t.engine().at() === 'who') show(); }, 700); } };
    on(talk(t, n, 'Can you follow my steps? I will be kind. For the first three.', B('go', 'Dance')), press);
  },
  /* a worry goes into the shell. It is not kept anywhere */
  glasshouse(t, n) {
    const box = t.say(n, '<p>Give me one worry. I put it in my shell, and it stays there. No contract, no small letters. This time.</p><form><input maxlength="140" aria-label="One worry" placeholder="Write it here" autocomplete="off"><div class="row"><button class="btn" type="submit">Take it</button><button class="btn g" type="button" data-b="no">I have none</button></div></form>', 0);
    on(box, () => { F?.pose('laugh', 2.4); talk(t, n, 'None at all? Then sit, dear, and tell me how you do it.'); }); $('form', box).onsubmit = e => { e.preventDefault(); const i = $('input', box); if (!i.value.trim()) return i.focus(); i.value = ''; F?.pose('take', 3.2); F?.shell(); t.tune([660, 587, 494, 392, 330, 262], .16, 'sine', .14); on(talk(t, n, `${any(['Gone. It was small once I held it.', 'Delicious. A little salty.', 'It is mine now. You would not get it back if you begged.'])} <small>Nobody can read it. It was not saved.</small>`, B('x', 'I have another one', 1)), () => PLAY.glasshouse(t, n)); };
  },
  /* hold the button, hold the note */
  workshop(t, n) {
    const N = ['C', 'C sharp', 'D', 'E flat', 'E', 'F', 'F sharp', 'G', 'A flat', 'A', 'B flat', 'B'], box = talk(t, n, 'Hold the button and I hold the note. Do not let go too early. I certainly will not.', '<button class="btn" type="button" data-hold style="touch-action:none;user-select:none;min-width:190px">Hold the note</button>'); let o = null, g = null, t0 = 0, tm = 0;
    const b = $('[data-hold]', box), stop = () => { if (!t0) return; const s = Math.min(5.2, (performance.now() - t0) / 1000); t0 = 0; clearTimeout(tm); if (o) { const c = o.context.currentTime; g.gain.cancelScheduledValues(c); g.gain.setTargetAtTime(0, c, .12); o.stop(c + .7); o = null; } F?.pose('bow', 1.8); F?.sing(0); const k = 60 + Math.round(s / 5.2 * 43), best = Math.max(k, store.get('note', 0)), rec = k > store.get('note', 0); store.set('note', best); $('p', box).textContent = `${N[k % 12]} ${Math.floor(k / 12) - 1}. ${k > 100 ? 'Only dogs and Rio heard the end of it.' : k > 84 ? 'The glasses are still shaking.' : k > 72 ? 'A pretty note. I have higher ones.' : 'That was me breathing in.'}${rec ? ' Your highest so far.' : ''}`; b.textContent = 'Hold it again'; if (k > 84) chime(); };
    const start = e => { e.preventDefault(); if (t0) return; t0 = performance.now(); try { b.setPointerCapture(e.pointerId); } catch {} b.textContent = 'Let go at the top'; F?.pose('sing', 9); F?.sing(1); if (store.get('sound', true)) { const ac = t.noteCtx(), c = ac.currentTime; o = ac.createOscillator(); g = ac.createGain(); const v = ac.createOscillator(), vg = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; o.type = 'triangle'; const f0 = 261.6; o.frequency.setValueAtTime(f0, c); o.frequency.exponentialRampToValueAtTime(f0 * 2 ** (43 / 12), c + 5.2); v.frequency.value = 6; vg.gain.value = 14; v.connect(vg); vg.connect(o.detune); g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(.13, c + .1); g.gain.linearRampToValueAtTime(.05, c + 5); o.connect(lp); lp.connect(g); g.connect(ac.destination); o.start(); v.start(); o.onended = () => v.stop(); } tm = setTimeout(stop, 5300); };
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); }); b.addEventListener('keyup', stop); box.end = stop;
  },
};
