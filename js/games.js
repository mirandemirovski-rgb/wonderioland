// The Games Club. Each game is play(box, { won }) and may return a clean-up function.
import { $, $$, el, esc, store, rng, shuffle, pick, today, dayNo, toast, chime, DATA, photoSrc, img, calm, pal } from './core.js';
import * as G from './content-games.js';
import { buildCrossword, scoreFive, makeSudoku, runs, makeCase } from './puzzles.js';

const SASS = ['Free hint. No judgement. A little judgement.', 'I will tell nobody. Except everybody.', 'Take it, darling. Life is short.', 'Even geniuses use the back door.', 'I saw that. Lovely technique.'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function finish(box, msg, again) {
  $('.fin', box)?.remove();
  const n = el(`<div class="panel fin" role="status" style="margin-top:16px;text-align:center">${pal('happy', 120)}<p class="big">${esc(msg)}</p>${again ? '<button class="btn" type="button" style="margin-top:12px">Another one</button>' : ''}</div>`);
  if (again) $('button', n).onclick = again;
  box.append(n); n.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
}
const keyboard = (cls = () => '', enter = false) => `<div class="kb">${ROWS.map((r, i) => `<div>${enter && i === 2 ? '<button class="wd" type="button" data-l="ok">Enter</button>' : ''}${[...r].map(c => `<button type="button" data-l="${c}" class="${cls(c)}">${c}</button>`).join('')}${i === 2 ? '<button class="wd" type="button" data-l="back">Delete</button>' : ''}</div>`).join('')}</div>`;
/* Real keyboard: letters, Backspace and Enter, only while the window is open. */
function typing(box, type, other) {
  const kd = e => {
    if (!box.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select') || box.closest('.win')?.classList.contains('min')) return;
    if (/^[a-z]$/i.test(e.key)) type(e.key.toUpperCase());
    else if (e.key === 'Backspace') { e.preventDefault(); type('back'); }
    else other?.(e);
  };
  addEventListener('keydown', kd); return () => removeEventListener('keydown', kd);
}

/* ---------- crossword ---------- */
function crossword(box, { won }) {
  let kind = 'day', X, V, sel, dir, checked;
  const save = () => store.set('xw.' + kind, { seed: X.seed, v: V });
  const load = () => {
    const seed = kind === 'day' ? 'd' + today() : kind === 'big' ? 'b' + Math.floor((dayNo() + 3) / 7) : store.get('xwfree', 'f0'), old = store.get('xw.' + kind, {});
    X = kind === 'big' ? buildCrossword(G.CLUES, seed, 14, 26) : buildCrossword(G.CLUES, seed); X.seed = seed; V = old.seed === seed ? old.v : {};
    sel = [X.words[0].x, X.words[0].y]; dir = X.words[0].d; checked = false; draw();
  };
  const cells = p => [...p.w].map((_, i) => p.d ? [p.x, p.y + i] : [p.x + i, p.y]);
  const wordAt = ([x, y], d) => X.words.find(p => p.d === d && (d ? p.x === x && y >= p.y && y < p.y + p.w.length : p.y === y && x >= p.x && x < p.x + p.w.length));
  const cur = () => wordAt(sel, dir) || wordAt(sel, 1 - dir), full = p => cells(p).every(c => V[c]), done = () => X.words.every(p => cells(p).every((c, i) => V[c] === p.w[i]));
  const clue = p => `<button type="button" class="clue" data-c="${X.words.indexOf(p)}"><b>${p.n}</b> ${esc(p.c)} (${p.w.length})</button>`;
  const draw = () => {
    box.innerHTML = `<div class="chips">${[['day', 'Today'], ['big', 'The big weekly one'], ['free', 'One more']].map(k => `<button class="chip" type="button" data-k="${k[0]}" aria-pressed="${k[0] === kind}">${k[1]}</button>`).join('')}</div><div class="curclue" aria-live="polite"></div>
      <div class="split"><div><div class="xw" style="--n:${X.w}">${X.grid.map((r, y) => r.map((c, x) => c ? `<button type="button" class="xc" data-x="${x}" data-y="${y}" aria-label="Row ${y + 1}, column ${x + 1}">${X.numbers[[x, y]] ? `<small>${X.numbers[[x, y]]}</small>` : ''}<span></span></button>` : '<div class="xb"></div>').join('')).join('')}</div>${keyboard()}
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn g" type="button" data-hint>Hint</button><button class="btn g" type="button" data-check>Check</button><button class="btn g" type="button" data-clear>Clear</button></div></div>
      <div><h3>Across</h3>${X.words.filter(p => !p.d).map(clue).join('')}<h3>Down</h3>${X.words.filter(p => p.d).map(clue).join('')}</div></div>`;
    paint(); if (done()) finish(box, 'Finished. Elegant work, Professor.');
  };
  const paint = () => {
    const p = cur(), S = new Set(cells(p).map(String));
    $$('.xc', box).forEach(n => {
      const k = `${n.dataset.x},${n.dataset.y}`, v = V[k] || ''; $('span', n).textContent = v;
      n.className = `xc${S.has(k) ? ' w' : ''}${k === String(sel) ? ' s' : ''}${checked && v ? (v === X.grid[n.dataset.y][n.dataset.x] ? ' ok' : ' bad') : ''}`;
    });
    $('.curclue', box).textContent = `${p.n} ${p.d ? 'down' : 'across'}: ${p.c} (${p.w.length})`;
    $$('.clue', box).forEach(n => { const q = X.words[n.dataset.c]; n.classList.toggle('on', q === p); n.classList.toggle('dn', q !== p && full(q)); });
  };
  const goTo = p => { dir = p.d; sel = cells(p).find(c => !V[c]) || [p.x, p.y]; };
  const type = l => {
    if (done()) return;
    const p = cur(), C = cells(p), i = C.findIndex(c => String(c) === String(sel)); dir = p.d; checked = false;
    if (l === 'back') { if (!V[sel] && i > 0) sel = C[i - 1]; delete V[sel]; }
    else { V[sel] = l; if (i < C.length - 1) sel = C[i + 1]; else { const o = X.words.indexOf(p), next = [...X.words.slice(o + 1), ...X.words.slice(0, o)].find(q => !full(q)); if (next) goTo(next); } }
    save(); paint(); if (done()) { won(); finish(box, 'Finished. Elegant work, Professor.'); }
  };
  const arrows = e => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!m) return;
    const n = [sel[0] + m[0], sel[1] + m[1]]; if (X.grid[n[1]]?.[n[0]]) { e.preventDefault(); sel = n; dir = m[1] ? 1 : 0; paint(); }
  };
  box.onclick = e => {
    const c = e.target.closest('.xc'), l = e.target.closest('[data-l]'), q = e.target.closest('.clue'), k = e.target.closest('[data-k]');
    if (c) { const n = [+c.dataset.x, +c.dataset.y]; if ((String(n) === String(sel) && wordAt(n, 1 - dir)) || !wordAt(n, dir)) dir = 1 - dir; sel = n; paint(); }
    if (l) type(l.dataset.l);
    if (q) { goTo(X.words[q.dataset.c]); paint(); $('.curclue', box).scrollIntoView({ block: 'nearest' }); }
    if (k) { if (k.dataset.k === 'free') store.set('xwfree', 'f' + Date.now()); kind = k.dataset.k; load(); }
    if (e.target.closest('[data-check]')) { checked = true; paint(); }
    if (e.target.closest('[data-hint]') && !done()) { type(X.grid[sel[1]][sel[0]]); toast(pick(SASS)); }
    if (e.target.closest('[data-clear]')) { const old = V; V = {}; save(); draw(); toast('Cleared', () => { V = old; save(); draw(); }); }
  };
  load(); return typing(box, type, arrows);
}

/* ---------- five letters ---------- */
function five(box, { won }) {
  const list = shuffle(G.FIVE, rng('five')); let free = false, W, tries, typed = '';
  const start = () => {
    typed = ''; if (free) { W = pick(G.FIVE); tries = []; } else { W = list[dayNo() % list.length]; const s = store.get('five', {}); tries = s.d === today() ? s.t : []; } draw();
  };
  const over = () => tries.includes(W) || tries.length >= 6;
  const draw = () => {
    const known = {}; for (const g of tries) scoreFive(g, W).forEach((s, i) => { if ('nyg'.indexOf(s) > 'nyg'.indexOf(known[g[i]] || ' ')) known[g[i]] = s; });
    const cell = (r, i) => { const g = tries[r]; return `<i class="${g ? scoreFive(g, W)[i] : ''}">${g ? g[i] : r === tries.length ? typed[i] || '' : ''}</i>`; };
    box.innerHTML = `<p class="lead" style="text-align:center;margin-inline:auto">Find the word in six tries. Green: right place. Gold: right letter, wrong place.</p><div class="fv">${[0, 1, 2, 3, 4, 5].map(r => `<div>${[0, 1, 2, 3, 4].map(i => cell(r, i)).join('')}</div>`).join('')}</div>${keyboard(c => known[c] || '', true)}`;
    if (over()) finish(box, tries.includes(W) ? ['Psychic.', 'Suspiciously good.', 'Very elegant.', 'Solid.', 'Dramatic, but yes.', 'At the last second. Cinema.'][tries.length - 1] : `It was ${W}. We never speak of it.`, () => { free = true; start(); });
  };
  const type = l => {
    if (over()) return;
    if (l === 'back') typed = typed.slice(0, -1);
    else if (l === 'ok') { if (typed.length < 5) return toast('Five letters, please'); tries.push(typed); typed = ''; if (!free) store.set('five', { d: today(), t: tries }); if (tries.includes(W)) won(); }
    else if (typed.length < 5) typed += l;
    draw();
  };
  box.onclick = e => { const l = e.target.closest('[data-l]'); if (l) type(l.dataset.l); };
  start(); return typing(box, type, e => { if (e.key === 'Enter' && !over()) { e.preventDefault(); type('ok'); } });
}

/* ---------- four groups ---------- */
function four(box, { won }) {
  const COL = ['#f3cf6b', '#8fcfa9', '#9cc3ef', '#e6a5c9']; let k = dayNo() % G.GROUPS4.length, P, left, picked, solved, lives;
  const start = () => { P = G.GROUPS4[k]; left = shuffle(P.flatMap(g => g.w)); picked = []; solved = []; lives = 4; draw(); };
  const draw = msg => {
    box.innerHTML = `<p class="lead">Sixteen words, four hidden groups of four. Choose four and check.</p><div class="g4">${solved.map(i => `<div class="sv" style="background:${COL[i]}"><b>${esc(P[i].n)}</b><br>${P[i].w.map(esc).join(', ')}</div>`).join('')}${left.map(w => `<button type="button" data-w="${esc(w)}" aria-pressed="${picked.includes(w)}">${esc(w)}</button>`).join('')}</div>
      <div class="row sp" style="margin-top:14px"><span aria-live="polite">${msg || `${lives} mistake${lives === 1 ? '' : 's'} left`}</span><div class="row"><button class="btn g" type="button" data-mix>Shuffle</button><button class="btn" type="button" data-ok ${picked.length === 4 ? '' : 'disabled'}>Check</button></div></div>`;
    if (solved.length === 4) finish(box, lives > 0 ? 'Four out of four. Naturally.' : 'Now we all know.', () => { k = (k + 1) % G.GROUPS4.length; start(); });
  };
  const check = () => {
    const hits = P.map(g => g.w.filter(x => picked.includes(x)).length), i = hits.indexOf(4);
    if (i >= 0) { solved.push(i); left = left.filter(x => !picked.includes(x)); picked = []; if (solved.length === 4) won(); return draw('Yes.'); }
    lives--; if (lives <= 0) { solved = [0, 1, 2, 3]; left = []; picked = []; return draw(); }
    draw(`${Math.max(...hits) === 3 ? 'So close. One word is wrong.' : 'No. Confident, but no.'} ${lives} left.`);
  };
  box.onclick = e => {
    const w = e.target.closest('[data-w]')?.dataset.w;
    if (w) { picked = picked.includes(w) ? picked.filter(x => x !== w) : picked.length < 4 ? [...picked, w] : picked; draw(); }
    if (e.target.closest('[data-mix]')) { left = shuffle(left); draw(); }
    if (e.target.closest('[data-ok]') && picked.length === 4) check();
  };
  start();
}

/* ---------- sudoku ---------- */
function sudoku(box, { won }) {
  const LEVEL = { Easy: 38, Normal: 46, Cruel: 54 }, ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9]; let lv = store.get('sdl', 'Easy'), Q, V, N, s, note = false, undo, k;
  const row = i => i / 9 | 0, sq = i => (i / 27 | 0) * 3 + (i % 9 / 3 | 0), save = () => store.set('sd.' + lv, { k, d: today(), v: V, n: N });
  const load = nth => {
    const old = store.get('sd.' + lv, {}), mine = old.d === today() && (nth == null || nth === old.k); k = nth ?? (mine ? old.k : 0);
    Q = makeSudoku(lv + today() + k, LEVEL[lv]); V = mine ? old.v : [...Q.g]; N = mine ? old.n : {}; s = null; undo = []; draw();
  };
  const cls = (v, i) => [Q.g[i] ? 'g' : v && v !== Q.S[i] ? 'e' : '', i === s ? 's' : s != null && (row(i) === row(s) || i % 9 === s % 9 || sq(i) === sq(s) || (v && v === V[s])) ? 'p' : '', i % 9 === 2 || i % 9 === 5 ? 'r' : '', row(i) === 2 || row(i) === 5 ? 'b' : ''].join(' ');
  const draw = () => {
    box.innerHTML = `<div class="chips">${Object.keys(LEVEL).map(x => `<button class="chip" type="button" data-k="${x}" aria-pressed="${x === lv}">${x}</button>`).join('')}<button class="chip" type="button" data-new>Another grid</button></div>
      <div class="sd">${V.map((v, i) => `<button type="button" data-i="${i}" aria-label="Row ${row(i) + 1}, column ${i % 9 + 1}, ${v || 'empty'}" class="${cls(v, i)}">${v || (N[i]?.length ? `<small>${ALL.map(x => `<span>${N[i].includes(x) ? x : '&nbsp;'}</span>`).join('')}</small>` : '')}</button>`).join('')}</div>
      <div class="np">${ALL.map(x => `<button type="button" data-v="${x}" ${V.filter(y => y === x).length >= 9 ? 'style="opacity:.35"' : ''}>${x}</button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn g" type="button" data-v="0">Erase</button><button class="btn g" type="button" data-note aria-pressed="${note}">Notes: ${note ? 'on' : 'off'}</button><button class="btn g" type="button" data-undo>Undo</button><button class="btn g" type="button" data-h>Hint</button></div>`;
    if (V.every((v, i) => v === Q.S[i])) finish(box, 'Every number in its place.', () => load(k + 1));
  };
  const put = v => {
    if (s == null) return toast('Choose a square first'); if (Q.g[s]) return;
    undo.push([[...V], structuredClone(N)]);
    if (note && v) { const a = N[s] || []; N[s] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; V[s] = 0; } else { V[s] = v === V[s] ? 0 : v; delete N[s]; }
    save(); if (V.every((x, i) => x === Q.S[i])) won(); draw();
  };
  box.onclick = e => {
    const at = a => e.target.closest(`[data-${a}]`);
    if (at('i')) { s = +at('i').dataset.i; draw(); }
    if (at('v')) put(+at('v').dataset.v);
    if (at('k')) { lv = at('k').dataset.k; store.set('sdl', lv); load(); }
    if (at('new')) load(k + 1);
    if (at('note')) { note = !note; draw(); }
    if (at('undo') && undo.length) { [V, N] = undo.pop(); save(); draw(); }
    if (at('h')) { if (s == null || V[s] === Q.S[s]) s = V.findIndex((x, j) => x !== Q.S[j]); if (s < 0) { s = null; return; } note = false; V[s] = 0; put(Q.S[s]); toast(pick(SASS)); }
  };
  load();
  return typing(box, l => { if (l === 'back') put(0); }, e => {
    if (/^[0-9]$/.test(e.key)) put(+e.key);
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key]; if (m && s != null && V[s + m] != null) { e.preventDefault(); s += m; draw(); }
  });
}

/* ---------- hidden picture ---------- */
function picture(box, { won }) {
  let k = dayNo() % G.PICTURES.length, P, V, mode = 1, brush = null, solved;
  const col = (g, x) => g.map(r => r[x]), filled = a => a.map(v => v === 1), same = (a, b) => String(runs(a)) === String(runs(b));
  const ok = () => P.g.every((r, y) => same(filled(V[y]), r)) && P.g[0].every((_, x) => same(filled(col(V, x)), col(P.g, x)));
  const start = () => { P = G.PICTURES[k]; V = P.g.map(r => r.map(() => 0)); solved = false; draw(); };
  const nums = a => runs(a).map(n => `<span>${n}</span>`).join('');
  const draw = () => {
    box.innerHTML = `<p class="lead">The numbers say how many squares are filled in each line, in order. Fill them and a picture appears.</p>
      <div class="no_" style="grid-template-columns:auto repeat(${P.g[0].length},auto)"><span></span>${P.g[0].map((_, x) => `<div class="h v" data-col="${x}">${nums(col(P.g, x))}</div>`).join('')}${P.g.map((r, y) => `<div class="h o" data-row="${y}">${nums(r)}</div>${r.map((_, x) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="Row ${y + 1}, column ${x + 1}"></button>`).join('')}`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:16px"><button class="chip" type="button" data-m="1">Fill</button><button class="chip" type="button" data-m="2">Mark as empty</button><button class="btn g" type="button" data-h>Hint</button><button class="btn g" type="button" data-n>Another picture</button></div>`;
    paint();
  };
  const paint = () => {
    $$('.no_ button', box).forEach(b => { const v = V[b.dataset.y][b.dataset.x]; b.className = v === 1 ? 'f' : ''; b.textContent = v === 2 ? '×' : ''; });
    $$('[data-row]', box).forEach(h => h.classList.toggle('k', same(filled(V[h.dataset.row]), P.g[h.dataset.row]))); $$('[data-col]', box).forEach(h => h.classList.toggle('k', same(filled(col(V, h.dataset.col)), col(P.g, h.dataset.col))));
    $$('[data-m]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === mode));
    if (!solved && ok()) { solved = true; brush = null; won(); finish(box, P.n + '. Of course.', () => { k = (k + 1) % G.PICTURES.length; start(); }); }
  };
  const set = b => { if (!solved && V[b.dataset.y][b.dataset.x] !== brush) { V[b.dataset.y][b.dataset.x] = brush; paint(); } }, begin = b => { brush = V[b.dataset.y][b.dataset.x] === mode ? 0 : mode; set(b); };
  box.onpointerdown = e => { const b = e.target.closest('.no_ button'); if (b) begin(b); };
  box.onpointermove = e => { if (brush == null) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.no_ button'); if (b && box.contains(b)) set(b); };
  box.onclick = e => {
    const m = e.target.closest('[data-m]'), c = e.target.closest('.no_ button');
    if (c && e.detail === 0) { begin(c); brush = null; } // keyboard press
    if (m) { mode = +m.dataset.m; paint(); }
    if (e.target.closest('[data-n]')) { k = (k + 1) % G.PICTURES.length; start(); }
    if (e.target.closest('[data-h]')) { const y = P.g.findIndex((r, i) => r.some((v, x) => !!v !== (V[i][x] === 1))); if (y >= 0) { V[y] = P.g[y].map(v => v ? 1 : 2); toast(pick(SASS)); paint(); } }
  };
  const up = () => brush = null; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  start(); return () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}

/* ---------- quizzes ---------- */
const quiz = (name, pool) => (box, { won }) => {
  let L, i, right, O;
  const start = () => {
    const all = pool(), seen = store.get('seen.' + name, []), fresh = all.filter(q => !seen.includes(q.id)); if (fresh.length < 10) store.set('seen.' + name, []);
    L = shuffle(fresh.length >= 10 ? fresh : all).slice(0, 10); i = right = 0; draw();
  };
  const draw = () => {
    const q = L[i]; if (!q) { won(); box.innerHTML = ''; return finish(box, `${right} of ${L.length}. ${right > 8 ? 'Unbearable. Congratulations.' : right > 5 ? 'Very good, darling.' : 'The questions were rude.'}`, start); }
    O = shuffle(q.options.map((t, k) => ({ t, ok: k === q.answer })));
    box.innerHTML = `<div class="row sp"><span>Question ${i + 1} of ${L.length}</span><span>${right} right</span></div><p class="big" style="margin:14px 0 18px">${esc(q.q)}</p>${O.map((o, k) => `<button class="opt" type="button" data-k="${k}">${esc(o.t)}</button>`).join('')}<div data-why aria-live="polite"></div>`;
  };
  box.onclick = e => {
    const b = e.target.closest('[data-k]'), why = $('[data-why]', box);
    if (e.target.closest('[data-next]')) { i++; return draw(); }
    if (!b || why.innerHTML) return;
    const o = O[+b.dataset.k], q = L[i]; if (o.ok) { right++; chime(); }
    $$('.opt', box).forEach((n, k) => { n.disabled = true; if (O[k].ok) n.classList.add('g'); else if (n === b) n.classList.add('r'); });
    store.set('seen.' + name, [...store.get('seen.' + name, []), q.id]);
    why.innerHTML = `<div class="panel" style="margin-top:14px"><p><b>${o.ok ? 'Yes.' : 'No.'}</b> ${esc(q.why || '')}</p><button class="btn" type="button" data-next style="margin-top:12px">Next</button></div>`;
    $('[data-next]', why).focus({ preventScroll: true }); why.scrollIntoView({ block: 'nearest' });
  };
  start();
};

/* ---------- name the year ---------- */
function years(box, { won }) {
  let left, line, now, misses;
  const start = () => {
    const pool = DATA.loves.filter(x => +x.year > 1200 && ['song', 'film', 'series', 'show', 'book'].includes(x.kind));
    left = shuffle(pool).filter((x, i, a) => a.findIndex(y => +y.year === +x.year) === i).slice(0, 9); line = [left.shift()].filter(Boolean); now = left.shift(); misses = 0; draw();
  };
  const slot = (i, t) => `<button class="opt" type="button" data-p="${i}" style="text-align:center;min-height:44px;padding:8px;margin:0">${t}</button>`;
  const draw = msg => {
    box.innerHTML = `<p class="lead">What came first? Put the new card in the right place on the line.</p>${now ? `<div class="panel" style="text-align:center"><p class="big">${esc(now.title)}</p><p>${esc(now.by)}</p></div>` : ''}<p style="min-height:28px;margin:10px 0;text-align:center" aria-live="polite">${msg || ''}</p>
      <div style="display:grid;gap:6px">${now ? slot(0, 'Before all of these') : ''}${line.map((x, i) => `<div class="panel row sp" style="padding:10px 16px;flex-wrap:nowrap"><span>${esc(x.title)}<br><small style="font-size:14px;opacity:.8">${esc(x.by)}</small></span><b style="font:400 27px var(--did)">${x.year}</b></div>${now ? slot(i + 1, i === line.length - 1 ? 'After all of these' : 'Here') : ''}`).join('')}</div>`;
    if (!now) finish(box, misses ? `Done, with ${misses} small time-travel accident${misses > 1 ? 's' : ''}.` : 'A perfect timeline.', start);
  };
  box.onclick = e => {
    const b = e.target.closest('[data-p]'); if (!b || !now) return;
    const i = +b.dataset.p, y = +now.year, ok = (!i || +line[i - 1].year < y) && (i === line.length || +line[i].year > y);
    if (ok) chime(); else misses++;
    line = [...line, now].sort((a, c) => a.year - c.year); now = left.shift(); if (!now) won(); draw(ok ? `Yes, ${y}.` : `Not quite. It was ${y}.`);
  };
  start();
}

/* ---------- crack the letter ---------- */
function letter(box, { won }) {
  let k = dayNo() % G.CRYPTO.length, T, code, V, s, gift;
  const start = () => {
    T = G.CRYPTO[k]; const L = [...new Set(T.replace(/ /g, ''))], n = shuffle(Array.from({ length: 26 }, (_, i) => i + 1), rng('c' + k));
    code = Object.fromEntries(L.map((c, i) => [c, n[i]])); gift = shuffle(L, rng('h' + k)).slice(0, 3); V = {}; gift.forEach(c => V[code[c]] = c); s = order().find(x => !V[x]); draw();
  };
  const order = () => [...T.replace(/ /g, '')].map(c => code[c]), done = () => Object.keys(code).every(c => V[code[c]] === c);
  const draw = () => {
    const used = new Set(Object.values(V));
    box.innerHTML = `<p class="lead">Each number is always the same letter. Three letters are a gift.</p><div class="cry">${T.split(' ').map(w => `<span>${[...w].map(c => `<button type="button" data-n="${code[c]}" class="${code[c] === s ? 's' : ''}" aria-label="Number ${code[c]}, ${V[code[c]] || 'empty'}">${V[code[c]] || '&nbsp;'}<small>${code[c]}</small></button>`).join('')}</span>`).join('')}</div>${keyboard(c => used.has(c) ? 'n' : '')}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn g" type="button" data-h>Hint</button><button class="btn g" type="button" data-a>Another letter</button></div>`;
    if (done()) finish(box, 'The letter is open.', () => { k = (k + 1) % G.CRYPTO.length; start(); });
  };
  const type = l => {
    if (done() || s == null) return; if (gift.some(c => code[c] === s)) return toast('That one is a gift. It is right.');
    if (l === 'back') delete V[s];
    else {
      if (gift.includes(l)) return toast('That letter is already placed');
      for (const n in V) if (V[n] === l) delete V[n];
      V[s] = l; if (done()) won(); else { const o = order(), i = o.indexOf(s); s = [...o.slice(i + 1), ...o].find(n => !V[n]) ?? s; }
    }
    draw();
  };
  box.onclick = e => {
    const n = e.target.closest('[data-n]'), l = e.target.closest('[data-l]');
    if (n) { s = +n.dataset.n; draw(); } if (l) type(l.dataset.l);
    if (e.target.closest('[data-h]')) { const L = Object.keys(code), c = L.find(x => code[x] === s && V[s] !== x) || L.find(x => V[code[x]] !== x); if (c) { s = code[c]; type(c); toast(pick(SASS)); } }
    if (e.target.closest('[data-a]')) { k = (k + 1) % G.CRYPTO.length; start(); }
  };
  start(); return typing(box, type);
}

/* ---------- murder at the metropolis ---------- */
function murder(box, { won }) {
  let q = 0, K, marks, accused, closed;
  const start = () => { K = makeCase('m' + today() + q, G.SUSPECTS, G.CASES); marks = {}; accused = null; closed = false; draw(); };
  const draw = msg => {
    box.innerHTML = `<p class="big">${esc(K.scene[0])}</p><p class="lead" style="margin-top:8px">${esc(K.scene[1])} Five suspects. Exactly ${K.lies === 1 ? 'one of them lies' : 'two of them lie'}. The others tell the truth. Who did it?</p>
      ${K.who.map((s, i) => `<div class="panel" style="margin-top:8px;${accused === i ? 'box-shadow:inset 0 0 0 2px var(--acc)' : ''}"><div class="row sp"><b style="font:400 21px var(--did)">${cap(s)}</b><div class="row"><button class="chip" type="button" data-t="${i}" aria-pressed="${!!marks[i]}">${marks[i] || 'Mark'}</button><button class="chip" type="button" data-s="${i}" aria-pressed="${accused === i}">Accuse</button></div></div><p style="margin-top:4px">“${K.says[i].text}”</p></div>`).join('')}
      <div class="row sp" style="margin-top:14px"><span aria-live="polite">${msg || 'Imagine each person did it, and count the lies.'}</span><div class="row"><button class="btn g" type="button" data-h>Hint</button><button class="btn" type="button" data-ok ${accused == null ? 'disabled' : ''}>Close the case</button></div></div>`;
  };
  box.onclick = e => {
    if (closed) return; const t = e.target.closest('[data-t]')?.dataset.t, s = e.target.closest('[data-s]');
    if (t) { marks[t] = !marks[t] ? 'Honest?' : marks[t] === 'Honest?' ? 'Liar?' : ''; draw(); }
    if (s) { accused = +s.dataset.s; draw(); }
    if (e.target.closest('[data-h]')) { const o = pick([0, 1, 2, 3, 4].filter(i => i !== K.guilty)); draw(`If it was ${K.who[o]}, there would be ${K.says.filter(x => !x.holds(o)).length} liars. So, no.`); }
    if (e.target.closest('[data-ok]') && accused != null) {
      if (accused !== K.guilty) return draw(`${cap(K.who[accused])} is deeply offended. Try again.`);
      won(); draw('Case closed.'); closed = true; finish(box, `${cap(K.who[K.guilty])}. Everybody suspected the hat.`, () => { q++; start(); });
    }
  };
  start();
}

/* ---------- jigsaw ---------- */
function jigsaw(box, { won }) {
  const P = DATA.photos; if (!P.length) { box.innerHTML = '<p class="empty">The puzzle needs a photo first.</p>'; return; }
  const W = 1000, H = 1010, F = { x: 240, y: 24, w: 520, h: 650 }, rows = n => Math.round(n * 1.25), I = new Image();
  let n = store.get('jn', 4), k = dayNo() % P.length, T = [], drag = null, w, h, fit, gone = false;
  box.innerHTML = `<div class="row sp" style="margin-bottom:12px"><div class="row">${[3, 4, 6, 8].map(x => `<button class="chip" type="button" data-n="${x}">${x * rows(x)} pieces</button>`).join('')}</div><button class="btn g" type="button" data-p>Another photo</button></div><canvas class="jig" width="${W}" height="${H}" style="touch-action:none"></canvas><p class="note" style="margin-top:10px">Drag the pieces into the frame. They click when they are right.</p>`;
  const C = $('canvas', box), g = C.getContext('2d'), id = () => `${P[k % P.length].id}-${n}`;
  // one side of a piece, with a round tab when s is 1 or -1
  const side = (c, x0, y0, x1, y1, s) => {
    if (!s) return c.lineTo(x1, y1);
    const at = (t, o) => [x0 + (x1 - x0) * t - (y1 - y0) * o * s, y0 + (y1 - y0) * t + (x1 - x0) * o * s];
    c.bezierCurveTo(...at(.3, .02), ...at(.45, .04), ...at(.4, .11)); c.bezierCurveTo(...at(.32, .26), ...at(.68, .26), ...at(.6, .11)); c.bezierCurveTo(...at(.55, .04), ...at(.7, .02), ...at(1, 0));
  };
  const piece = (x, y, up, right, down, left) => {
    const m = Math.max(w, h) * .3, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w + m * 2; c.height = h + m * 2;
    q.beginPath(); q.moveTo(m, m); side(q, m, m, m + w, m, -up); side(q, m + w, m, m + w, m + h, -right); side(q, m + w, m + h, m, m + h, down); side(q, m, m + h, m, m, left); q.closePath();
    q.save(); q.clip(); q.drawImage(I, m - x * w + fit.x, m - y * h + fit.y, fit.w, fit.h); q.restore(); q.strokeStyle = '#ffffff70'; q.lineWidth = 1.6; q.stroke();
    return { c, m };
  };
  const cut = () => {
    const X = n, Y = rows(n), r = rng(id()), tab = () => r() < .5 ? 1 : -1, old = store.get('jig', {}), saved = old.id === id() && old.t.length === X * Y ? old.t : null;
    const V = Array.from({ length: Y }, () => Array.from({ length: X + 1 }, (_, i) => i && i < X ? tab() : 0)), E = Array.from({ length: Y + 1 }, (_, i) => Array.from({ length: X }, () => i && i < Y ? tab() : 0));
    w = F.w / X; h = F.h / Y; const s = Math.max(F.w / I.naturalWidth, F.h / I.naturalHeight); fit = { w: I.naturalWidth * s, h: I.naturalHeight * s }; fit.x = (F.w - fit.w) / 2; fit.y = (F.h - fit.h) * .3;
    T = [];
    for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
      const i = T.length, beside = r() < .5, px = beside ? (r() < .5 ? 10 : 770) + r() * Math.max(0, 215 - w) : 20 + r() * (960 - w), py = beside ? 40 + r() * 560 : 690 + r() * Math.max(0, 300 - h);
      T.push({ i, ...piece(x, y, E[y][x], V[y][x + 1], E[y + 1][x], V[y][x]), X: F.x + x * w, Y: F.y + y * h, x: saved ? saved[i][0] : px, y: saved ? saved[i][1] : py, ok: saved ? !!saved[i][2] : false });
    }
    T.sort((a, b) => b.ok - a.ok); $('.fin', box)?.remove(); $$('[data-n]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); draw();
  };
  const load = () => photoSrc(P[k % P.length]).then(s => { I.onload = () => { if (!gone) cut(); }; I.src = s; }).catch(() => toast('The photo did not arrive. Try another one.'));
  const save = () => store.set('jig', { id: id(), t: [...T].sort((a, b) => a.i - b.i).map(p => [Math.round(p.x), Math.round(p.y), +p.ok]) });
  const draw = () => {
    g.fillStyle = '#0a1f18'; g.fillRect(0, 0, W, H); g.fillStyle = '#123529'; g.fillRect(F.x, F.y, F.w, F.h);
    g.save(); g.globalAlpha = .1; g.beginPath(); g.rect(F.x, F.y, F.w, F.h); g.clip(); g.drawImage(I, F.x + fit.x, F.y + fit.y, fit.w, fit.h); g.restore();
    g.strokeStyle = '#e6bd75'; g.lineWidth = 3; g.strokeRect(F.x - 2, F.y - 2, F.w + 4, F.h + 4);
    for (const p of T) { g.shadowColor = p === drag?.p ? '#000' : 'transparent'; g.shadowBlur = p === drag?.p ? 26 : 0; g.drawImage(p.c, p.x - p.m, p.y - p.m); }
    g.shadowColor = 'transparent';
  };
  const at = e => { const r = C.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  C.onpointerdown = e => {
    const [x, y] = at(e), p = T.findLast(q => !q.ok && x > q.x && x < q.x + w && y > q.y && y < q.y + h); if (!p) return;
    T.splice(T.indexOf(p), 1); T.push(p); drag = { p, dx: x - p.x, dy: y - p.y }; C.setPointerCapture(e.pointerId); draw();
  };
  C.onpointermove = e => { if (!drag) return; const [x, y] = at(e); drag.p.x = Math.max(0, Math.min(W - w, x - drag.dx)); drag.p.y = Math.max(0, Math.min(H - h, y - drag.dy)); draw(); };
  C.onpointerup = C.onpointercancel = () => {
    if (!drag) return; const p = drag.p; drag = null;
    if (Math.hypot(p.x - p.X, p.y - p.Y) < Math.min(w, h) * .32) { p.x = p.X; p.y = p.Y; p.ok = true; T.splice(T.indexOf(p), 1); T.unshift(p); if (T.every(q => q.ok)) { won(); finish(box, 'Complete. Look at that.'); } }
    save(); draw();
  };
  box.onclick = e => { const a = e.target.closest('[data-n]'); if (a) { n = +a.dataset.n; store.set('jn', n); cut(); } if (e.target.closest('[data-p]')) { k++; load(); } };
  load(); return () => gone = true;
}

/* ---------- guess the photo ---------- */
function guess(box, { won }) {
  const P = DATA.photos; if (P.length < 4) { box.innerHTML = '<p class="empty">This game needs at least four photos.</p>'; return; }
  const STEPS = [5, 8, 12, 18, 28, 46], ROUNDS = 8; let round = 0, score = 0, step = 0, open = true, right = null, L = [], I = null, gone = false, bag = shuffle(P);
  box.innerHTML = '<div class="row sp"><p class="big" data-h></p><p data-s></p></div><canvas class="blr" width="640" height="640" role="img" aria-label="A photo, still very blurred"></canvas><p class="lead" data-m aria-live="polite" style="margin:12px 0"></p><div class="g4p"></div><div class="row" style="margin-top:14px"><button class="btn g" type="button" data-clear>A little clearer</button><button class="btn" type="button" data-next hidden>Next photo</button></div>';
  const C = $('canvas', box), g = C.getContext('2d'), msg = t => { $('[data-m]', box).textContent = t; };
  const draw = full => { const w = I.naturalWidth, h = I.naturalHeight, s = Math.min(w, h), sx = (w - s) / 2, sy = (h - s) * .35; if (full) { g.imageSmoothingEnabled = true; return g.drawImage(I, sx, sy, s, s, 0, 0, 640, 640); } const n = STEPS[step], t = document.createElement('canvas'); t.width = t.height = n; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(I, sx, sy, s, s, 0, 0, n, n); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, 640, 640); };
  const head = () => { $('[data-h]', box).textContent = `Photo ${round + 1} of ${ROUNDS}`; $('[data-s]', box).textContent = `${score} points`; };
  async function start() {
    step = 0; open = false; head(); msg('One moment…'); $('[data-next]', box).hidden = true; $('[data-clear]', box).hidden = false; if (!bag.length) bag = shuffle(P); right = bag.shift(); L = shuffle([right, ...shuffle(P.filter(p => p !== right)).slice(0, 3)]);
    const now = right, G = $('.g4p', box); G.innerHTML = ''; L.forEach((p, i) => { const b = el(`<button type="button" data-i="${i}" aria-label="Photo ${i + 1}"></button>`); b.append(img(p)); G.append(b); });
    try { const src = await photoSrc(right), i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = src; }); if (gone || now !== right) return; I = i; draw(); open = true; msg('Which one is it? Fewer steps, more points.'); } catch { msg('This photo did not arrive.'); $('[data-next]', box).hidden = false; }
  }
  const reveal = t => { open = false; draw(true); msg(t); $('[data-clear]', box).hidden = true; $(`[data-i="${L.indexOf(right)}"]`, box).classList.add('yes'); head(); if (round + 1 < ROUNDS) $('[data-next]', box).hidden = false; else { won(); finish(box, `${score} of ${ROUNDS * STEPS.length} points. ${score > ROUNDS * 4 ? 'You know every one of them.' : 'A good reason to look at them again.'}`, () => { round = score = 0; $('.fin', box).remove(); start(); }); } };
  box.onclick = e => {
    const a = e.target.closest('[data-i]'); if (a && open) { if (L[a.dataset.i] === right) { const p = STEPS.length - step; score += p; chime(); reveal(`Yes. ${p} point${p > 1 ? 's' : ''}.${right.caption ? ' ' + right.caption : ''}`); } else { a.classList.add('no'); a.disabled = true; if (step < STEPS.length - 1) { step++; draw(); msg('Not that one. Look again.'); } else reveal('It was this one.'); } }
    if (e.target.closest('[data-clear]') && open) { if (step < STEPS.length - 1) { step++; draw(); } else msg('It does not get clearer than this. Trust yourself.'); }
    if (e.target.closest('[data-next]')) { round++; if (round < ROUNDS) start(); }
  };
  start(); return () => { gone = true; };
}

const LINE = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
export const GAMES = [
  { id: 'crossword', name: 'The Daily Crossword', what: 'A new grid every day and a big one each week', c: '#7a2435', bus: 1, play: crossword, i: `<g ${LINE}><path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/><path d="M18 18h12v12H18zM30 6h12v12H30zM6 30h12v12H6z" fill="currentColor"/></g>` },
  { id: 'five', name: 'Five Letters', what: 'Six tries to find the word of the day', c: '#2f7a58', bus: 1, play: five, i: `<g ${LINE}><rect x="3" y="16" width="12" height="16" rx="2" fill="currentColor"/><rect x="18" y="16" width="12" height="16" rx="2"/><rect x="33" y="16" width="12" height="16" rx="2" fill="currentColor"/></g>` },
  { id: 'four', name: 'Four Groups', what: 'Sixteen words, four secrets', c: '#a56c1f', bus: 1, play: four, i: `<g ${LINE}><circle cx="15" cy="15" r="8" fill="currentColor"/><circle cx="33" cy="15" r="8"/><circle cx="15" cy="33" r="8"/><circle cx="33" cy="33" r="8" fill="currentColor"/></g>` },
  { id: 'murder', name: 'Murder in WondeRioLand', what: 'Five suspects, some lies, one answer', c: '#3a2448', bus: 1, play: murder, i: `<g ${LINE}><circle cx="20" cy="20" r="12"/><path d="M29 29l13 13M15 20a5 5 0 0 1 5-5"/></g>` },
  { id: 'quiz', name: 'Quiz Night', what: 'Music, films, series, food and places', c: '#1f5f86', bus: 1, play: quiz('night', () => DATA.quiz.filter(q => q.cat !== 'psychology')), i: `<g ${LINE}><path d="M16 17a8 8 0 1 1 11 8c-3 1-3 3-3 5"/><circle cx="24" cy="38" r="1.5" fill="currentColor"/></g>` },
  { id: 'chair', name: 'The Professor’s Chair', what: 'Hard psychology questions. Also good for class', c: '#22604a', bus: 1, play: quiz('chair', () => [...G.PSYQ, ...DATA.quiz.filter(q => q.cat === 'psychology')]), i: `<g ${LINE}><path d="M14 6h20v20H14zM11 26h26v6H11zM14 32v10M34 32v10M20 12v8M28 12v8"/></g>` },
  { id: 'years', name: 'Name the Year', what: 'Songs, films and books in the right order', c: '#93412c', bus: 1, play: years, i: `<g ${LINE}><circle cx="24" cy="24" r="17"/><path d="M24 13v11l8 5"/></g>` },
  { id: 'letter', name: 'Crack the Letter', what: 'Every number is a letter', c: '#5a3a78', bus: 1, play: letter, i: `<g ${LINE}><path d="M6 12h36v25H6zM6 13l18 14 18-14"/></g>` },
  { id: 'sudoku', name: 'Sudoku', what: 'Easy, normal and cruel', c: '#23486f', bus: 1, play: sudoku, i: `<g ${LINE}><path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/></g>` },
  { id: 'picture', name: 'Hidden Picture', what: 'Fill the squares, find the picture', c: '#b0501f', bus: 1, play: picture, i: '<path fill="currentColor" d="M10 8h8v8h-8zM30 8h8v8h-8zM2 16h44v8H2zM10 24h28v8H10zM18 32h12v8H18z"/>' },
  { id: 'guess', name: 'Guess the Photo', what: 'Six blurred steps. How few do you need?', c: '#37508f', play: guess, i: `<g ${LINE}><rect x="8" y="8" width="32" height="32" rx="3"/><path d="M8 19h32M8 29h32M19 8v32M29 8v32"/></g><path d="M8 8h11v11H8zM29 19h11v10H29zM19 29h10v11H19z" fill="currentColor"/>` },
  { id: 'jigsaw', name: 'The Big Jigsaw', what: 'Your own photos, up to 80 pieces', c: '#8a2f55', play: jigsaw, i: `<g ${LINE}><path d="M8 14h9c-3-7 9-7 6 0h9v9c7-3 7 9 0 6v9h-9c3-7-9-7-6 0H8v-9c7 3 7-9 0-6z"/></g>` }
];
