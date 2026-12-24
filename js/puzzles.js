// The logic behind the games. No page code here, so every puzzle can be tested alone.
import { rng, shuffle } from './core.js';

/* Crossword: tries many layouts from the clue bank [[ANSWER, clue]] and keeps the fullest one. */
export function buildCrossword(clues, seed, n = 11, want = 15) {
  let best = null;
  for (let t = 0; t < 26; t++) { const c = layout(shuffle(clues.filter(c => c[0].length < n), rng(`${seed}-${t}`)).slice(0, 95), rng(`${seed}+${t}`), n, want); if (c && (!best || c.score > best.score)) best = c; }
  return trim(best, n);
}
function layout(bank, r, n, want) {
  bank.sort((a, b) => b[0].length - a[0].length);
  const g = Array.from({ length: n }, () => Array(n).fill('')), words = [], at = (x, y) => g[y]?.[x] || '';
  // how many letters a word would share here, or -1 when it cannot go here
  const crossings = (w, x, y, d) => {
    const dx = d ? 0 : 1, dy = d ? 1 : 0, end = w.length - 1; let c = 0;
    if (x < 0 || y < 0 || x + dx * end >= n || y + dy * end >= n || at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
    for (let i = 0; i < w.length; i++) {
      const X = x + dx * i, Y = y + dy * i, v = at(X, Y);
      if (v) { if (v !== w[i]) return -1; c++; } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1;
    }
    return c === w.length ? -1 : c;
  };
  const put = ([w, c], x, y, d) => { [...w].forEach((l, i) => g[y + (d ? i : 0)][x + (d ? 0 : i)] = l); words.push({ w, c, x, y, d }); };
  const first = bank.find(c => c[0].length >= 6 && c[0].length <= 8); if (!first) return null;
  put(first, Math.floor((n - first[0].length) / 2), Math.floor(n / 2), 0);
  for (let pass = 0; pass < 2; pass++) for (const c of bank) {
    if (words.length >= want) break; if (words.some(p => p.w === c[0])) continue;
    let spot = null;
    for (const p of words) for (let i = 0; i < p.w.length; i++) for (let k = 0; k < c[0].length; k++) {
      if (p.w[i] !== c[0][k]) continue;
      const d = 1 - p.d, x = p.d ? p.x - k : p.x + i, y = p.d ? p.y + i : p.y - k, s = crossings(c[0], x, y, d), v = s + r() * .5;
      if (s > 0 && (!spot || v > spot.v)) spot = { v, x, y, d };
    }
    if (spot) put(c, spot.x, spot.y, spot.d);
  }
  return { g, words, score: words.length * 10 + words.reduce((s, p) => s + p.w.length, 0) };
}
function trim({ g, words }, n) {
  const xs = [], ys = []; g.forEach((r, y) => r.forEach((c, x) => { if (c) { xs.push(x); ys.push(y); } }));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), grid = g.slice(y0, y1 + 1).map(r => r.slice(x0, x1 + 1)), numbers = {}; let k = 0;
  words.forEach(p => { p.x -= x0; p.y -= y0; });
  grid.forEach((r, y) => r.forEach((_, x) => { if (words.some(p => p.x === x && p.y === y)) numbers[[x, y]] = ++k; }));
  words.forEach(p => p.n = numbers[[p.x, p.y]]); words.sort((a, b) => a.d - b.d || a.n - b.n);
  return { grid, words, numbers, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/* Five letters: g right place, y wrong place, n not there. */
export function scoreFive(guess, word) {
  const out = Array(5).fill('n'), left = [...word];
  for (let i = 0; i < 5; i++) if (guess[i] === word[i]) { out[i] = 'g'; left[i] = 0; }
  for (let i = 0; i < 5; i++) if (out[i] === 'n' && left.includes(guess[i])) { out[i] = 'y'; left[left.indexOf(guess[i])] = 0; }
  return out;
}

/* Sudoku: counts solutions up to a limit, always filling the square with the fewest choices. */
export function solve(grid, limit = 2, r = null) {
  const g = [...grid], R = Array(9).fill(0), C = Array(9).fill(0), B = Array(9).fill(0), box = i => (i / 27 | 0) * 3 + (i % 9 / 3 | 0); let n = 0, out = null;
  const flip = (i, v) => { const b = 1 << v; R[i / 9 | 0] ^= b; C[i % 9] ^= b; B[box(i)] ^= b; };
  g.forEach((v, i) => { if (v) flip(i, v); });
  const go = () => {
    let at = -1, free = 0, few = 10;
    for (let i = 0; i < 81 && few > 1; i++) if (!g[i]) { const m = ~(R[i / 9 | 0] | C[i % 9] | B[box(i)]) & 1022; let c = 0; for (let t = m; t; t &= t - 1) c++; if (c < few) { few = c; at = i; free = m; } }
    if (at < 0) { n++; out = [...g]; return n >= limit; }
    let vs = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => free >> v & 1); if (r) vs = shuffle(vs, r);
    for (const v of vs) { g[at] = v; flip(at, v); if (go()) return true; g[at] = 0; flip(at, v); }
    return false;
  };
  go(); return { n, out };
}
export function makeSudoku(seed, holes) {
  const r = rng(seed), S = solve(Array(81).fill(0), 1, r).out, g = [...S]; let h = 0;
  for (const i of shuffle([...Array(81).keys()], r)) { if (h >= holes) break; g[i] = 0; if (solve(g).n === 1) h++; else g[i] = S[i]; }
  return { g, S };
}

/* Hidden picture: the lengths of the filled runs in a line. */
export function runs(line) {
  const o = []; let n = 0; for (const v of [...line, 0]) if (v) n++; else if (n) { o.push(n); n = 0; }
  return o.length ? o : [0];
}

/* Murder case: five statements, a known number of lies, exactly one person who fits. */
export function makeCase(seed, suspects, scenes) {
  const I = [0, 1, 2, 3, 4], cap = s => s[0].toUpperCase() + s.slice(1);
  for (let t = 0; t < 2000; t++) {
    const r = rng(`${seed}:${t}`), who = shuffle(suspects, r).slice(0, 5), lies = 1 + Math.floor(r() * 2);
    const says = I.map(i => {
      const [a, b] = shuffle(I.filter(x => x !== i), r);
      return [
        { text: 'It was not me.', holds: g => g !== i }, { text: `It was ${who[a]}.`, holds: g => g === a }, { text: `It was ${who[a]} or ${who[b]}.`, holds: g => g === a || g === b },
        { text: `${cap(who[a])} is innocent. I would bet my jewellery.`, holds: g => g !== a }, { text: `Neither ${who[a]} nor ${who[b]} did it.`, holds: g => g !== a && g !== b }
      ][Math.floor(r() * 5)];
    });
    const fits = I.filter(g => says.filter(s => !s.holds(g)).length === lies);
    if (fits.length === 1 && new Set(says.map(s => s.text)).size > 3) return { who, says, lies, guilty: fits[0], scene: scenes[Math.floor(r() * scenes.length)] };
  }
}
