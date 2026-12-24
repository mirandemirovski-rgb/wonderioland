// Small stones for the big picture: a tiny copy of every photo he has seen, kept only on this device.
const KEY = 'wrl.tiles', MAX = 700; export const SIZE = 56;
let T = null, tm = 0;
export const tiles = () => { if (!T) { try { T = new Map(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { T = new Map(); } } return T; };
const save = () => { clearTimeout(tm); tm = setTimeout(() => { let l = [...tiles()].slice(-MAX); while (l.length) { try { localStorage.setItem(KEY, JSON.stringify(l)); return; } catch { l = l.slice(Math.ceil(l.length / 4)); } } }, 800); };
export const idOf = p => p.id || p.src;
/* i: a loaded image */
export function stone(p, i) {
  const id = idOf(p); if (tiles().has(id) || !i.naturalWidth) return;
  try { const c = document.createElement('canvas'), s = Math.min(i.naturalWidth, i.naturalHeight); c.width = c.height = SIZE; c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) * .35, s, s, 0, 0, SIZE, SIZE); tiles().set(id, c.toDataURL('image/jpeg', .72)); save(); } catch { /* a photo the canvas may not read */ }
}
