// The Two Towers: staying close, from two homes.
import { $, el, pick, copy, esc, store, calm, today, dayNo, niceDate, toast, DATA, img, photoOfDay, tell, todayEight, chime, pal, comicNew, bigDay, fromDudu } from './core.js';
import * as C from './content.js';
import { SLEEP } from './content-life.js';
import { room, app, thing, hearts } from './kit.js';

export const lineOfDay = () => {
  const own = DATA.daily.find(x => x.date === today())?.text; if (own) return own;
  // lines with no date take turns with the city's own lines
  const free = DATA.daily.filter(x => !x.date && x.text), n = dayNo(); return free.length && n % 2 ? free[(n >> 1) % free.length].text : C.LINES[n % C.LINES.length];
};

room('today', 'towers', 'Today’s Light', 'Eight new things and one photo, every day', b => {
  const p = photoOfDay('us');
  b.innerHTML = `${bigDay() ? `<p class="big" style="margin-bottom:14px">${esc(bigDay().title)}</p>` : ''}<div class="hero"><p>${esc(lineOfDay())}</p></div><div class="row sp"><h3>${niceDate(today())}</h3>${pal('hello', 90)}</div>${comicNew() ? `<div class="panel row sp" style="margin:12px 0"><p class="grow"><b>${esc(comicNew().part)}</b> of the comic is here.</p><button class="btn" type="button" data-comic>Read it</button></div>` : ''}${fromDudu().length ? `<h3>New from Dudu</h3><div class="things" style="margin-bottom:20px">${fromDudu().slice(0, 4).map(thing).join('')}</div>` : ''}<p class="lead">Eight things from eight different shelves. Tomorrow there are eight others.</p><div class="things">${todayEight().map(thing).join('')}</div>`;
  if (p) { const h = $('.hero', b); h.classList.add('duo'); h.prepend(img(p, 'bgp', ''), img(p, 'fgp')); }
  hearts(b); const go = $('[data-comic]', b); if (go) go.onclick = () => app().open('comic');
}, { w: 980, find: 'daily surprise photo of the day' });

const MOODS = [['#ffc27a', 'Calm'], ['#ff8f7a', 'Warm'], ['#ff8fc0', 'In love'], ['#9fc6ff', 'Tired'], ['#a6f0cf', 'Proud'], ['#d7a6ff', 'Dramatic']];
room('windows', 'towers', 'Two Windows', 'Your light, his light and the bridge between', b => {
  const me = store.get('lamp', { on: true, col: '#ffc27a' }), du = store.get('demoDudu', { on: true, col: '#ff9db0' });
  const dudu = () => DATA.preview
    ? `<p>In the finished app this follows Dudu’s sheet. Here you can try it.</p><button class="btn g" type="button" data-du style="margin-top:12px">${du.on ? 'Turn Dudu’s light off' : 'Turn Dudu’s light on'}</button>`
    : `<p>${esc(DATA.now.line || 'His light shows when he turns it on.')}</p>${DATA.now.song ? `<p style="margin-top:10px">Dudu is listening to <b>${esc(DATA.now.song)}</b></p>` : ''}`;
  const draw = () => {
    b.innerHTML = `<p class="lead">Two towers, two homes. When both windows are lit, a bridge of light joins them over the city.</p>
      <div class="g2"><div class="panel"><h3>Bubu’s window</h3><p>The colour says how you feel. No words needed.</p><div class="chips" style="margin-top:12px">${MOODS.map(([c, n]) => `<button class="chip" type="button" data-c="${c}" aria-pressed="${me.on && me.col === c}"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c};margin-right:7px;box-shadow:0 0 0 2px #0003"></span>${n}</button>`).join('')}</div><button class="btn g" type="button" data-me>${me.on ? 'Turn my light off' : 'Turn my light on'}</button></div>
      <div class="panel"><h3>Dudu’s window</h3>${dudu()}</div></div>
      <h3>Send something small</h3><div class="row"><button class="btn" type="button" data-s>Thinking of you</button><button class="btn g" type="button" data-s>Busy day, still love you</button></div>
      <h3>Or say it properly</h3><div class="row">${C.CHATS.slice(0, 2).map(l => `<a class="btn g" href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>${pal('love', 170)}<p class="note" style="margin-top:14px">${DATA.preview ? 'Preview: nothing leaves this device yet.' : 'Your light, its colour and these two buttons reach Dudu. Turn your light off and he sees nothing.'}</p>`;
  };
  draw();
  b.onclick = async e => {
    const c = e.target.closest('[data-c]'), s = e.target.closest('[data-s]'), mine = e.target.closest('[data-me]');
    if (s) {
      tell('light', s.textContent); chime();
      const city = app().city; if (!city) return toast(DATA.preview ? 'Preview: nothing was sent' : 'Sent');
      for (const x of app().wins.values()) if (!x.el.classList.contains('min')) $('[data-a=min]', x.el)?.click();
      city.fly('towers'); await new Promise(r => setTimeout(r, calm ? 100 : 1500));
      await city.comet(1); return toast(DATA.preview ? 'A light crossed the city' : 'It is on its way to Dudu');
    }
    if (c) { me.on = true; me.col = c.dataset.c; }
    if (mine) me.on = !me.on;
    if (c || mine) { store.set('lamp', me); tell('lamp', me.on ? me.col : 'off'); }
    else if (e.target.closest('[data-du]')) { du.on = !du.on; store.set('demoDudu', du); }
    else return;
    app().lamps(); draw();
  };
}, { w: 760, h: 620, find: 'lamp mood thinking of you signal' });

room('question', 'university', 'One Question a Day', 'You both answer. Nobody peeks first', b => {
  const A = store.get('answers', {}); let off = 0, editing = '';
  const draw = () => {
    const n = dayNo() - off, k = 'q' + n, q = C.QUESTIONS[n % C.QUESTIONS.length], mine = A[k], his = DATA.answers.find(x => x.date === new Date(n * 864e5).toISOString().slice(0, 10))?.text;
    b.innerHTML = `<span class="note">${off ? `${off} day${off > 1 ? 's' : ''} ago` : 'Today'}</span><p class="big" style="margin:8px 0 20px">${esc(q)}</p>
      ${mine ? `<div class="panel"><p style="white-space:pre-wrap">${esc(mine)}</p></div>${his ? `<div class="panel" style="margin-top:10px"><b>Dudu</b><p>${esc(his)}</p></div>` : '<p class="note" style="margin-top:12px">Dudu’s answer opens here when he has written his.</p>'}<button class="btn g" type="button" data-ed style="margin-top:12px">Change my answer</button>`
        : `<label class="f">Your answer<textarea>${esc(editing)}</textarea></label><button class="btn" type="button" data-ok style="margin-top:12px">Put it in the envelope</button>`}
      <div class="row sp" style="margin-top:30px"><button class="btn g" type="button" data-p>The day before</button>${off ? '<button class="btn g" type="button" data-n>The next one</button>' : ''}</div>`;
    b.onclick = e => {
      if (e.target.closest('[data-ok]')) {
        const v = $('textarea', b).value.trim(); if (!v) return $('textarea', b).focus();
        A[k] = v; editing = ''; store.set('answers', A); tell('answer', `${q} → ${v}`); chime(); draw();
      }
      if (e.target.closest('[data-ed]')) { editing = mine; delete A[k]; draw(); }
      if (e.target.closest('[data-p]')) { off++; editing = ''; draw(); }
      if (e.target.closest('[data-n]')) { off--; editing = ''; draw(); }
    };
  };
  draw();
}, { w: 600, h: 560 });

room('letters', 'harbour', 'Letters', 'Open the one that fits the moment', b => {
  const opened = store.get('opened', []);
  const draw = i => {
    const l = DATA.letters[i];
    if (l && !opened.includes(l.title)) { opened.push(l.title); store.set('opened', opened); }
    b.innerHTML = l
      ? `<button class="btn g" type="button" data-b>All letters</button><h3 style="font-size:34px;margin-top:20px">${esc(l.title)}</h3><p style="white-space:pre-wrap;font:400 21px/1.6 var(--did);max-width:34em">${esc(l.text)}</p>`
      : `<div class="gl">${DATA.letters.map((x, k) => `<button class="gm" type="button" data-i="${k}" style="background:var(--soft)"><b>${esc(x.title)}</b><small>${opened.includes(x.title) ? 'Opened' : 'Sealed'}</small></button>`).join('')}</div>`;
  };
  draw();
  b.onclick = e => { const i = e.target.closest('[data-i]'); if (i) draw(+i.dataset.i); if (e.target.closest('[data-b]')) draw(); };
}, { when: () => DATA.letters.length > 0 });

room('night', 'towers', 'Good Night', 'Sleep like a… and turn off the whole city', b => {
  const words = () => `Sleep like a ${pick(SLEEP[0])} ${pick(SLEEP[1])}.`; let wish = words();
  b.innerHTML = `<div class="panel" style="margin-bottom:22px"><p class="big" data-wish aria-live="polite">${wish}</p><div class="row" style="margin-top:14px"><button class="btn" type="button" data-copy>Copy it for Dudu</button><button class="btn g" type="button" data-more>Invent another</button><a class="btn g" href="${C.CHATS[0][1]}" target="_blank" rel="noopener">Messenger</a></div></div>${pal('sleep', 170)}<p class="big" style="margin:6px 0 14px">Ready to turn off the lights?</p><p class="lead">Every window goes dark, one photo stays for ten seconds, and then it is only the moon.</p><button class="btn" type="button" data-night>Good night, city</button>`;
  $('[data-more]', b).onclick = () => $('[data-wish]', b).textContent = wish = words();
  $('[data-copy]', b).onclick = () => copy(wish);
  $('[data-night]', b).onclick = () => {
    app().close('night');
    for (const x of app().wins.values()) $('[data-a=min]', x.el)?.click();
    app().home(); app().city?.sleep(true); tell('night', 'Good night');
    const p = photoOfDay('us', 3), n = el('<div class="lbx" role="button" tabindex="0" aria-label="Wake the city" style="background:none;cursor:pointer"><div style="text-align:center;transition:opacity 3s;opacity:0"><p class="big" style="text-shadow:0 2px 20px #000">${wish}</p><p style="margin-top:14px;text-shadow:0 1px 10px #000">Tap anywhere when you want the lights back.</p></div></div>');
    if (p) {
      const i = img(p); i.style.cssText = 'max-height:46vh;margin:0 auto 22px;border-radius:14px;transition:opacity 3s';
      $('div', n).prepend(i); setTimeout(() => i.style.opacity = 0, 10000);
    }
    document.body.append(n); setTimeout(() => $('div', n).style.opacity = 1, 1600);
    const wake = () => { n.remove(); removeEventListener('keydown', wake); app().city?.sleep(false); };
    setTimeout(() => { n.onclick = wake; addEventListener('keydown', wake); }, 1200);
  };
}, { w: 560, h: 560, find: 'sleep lights off' });
