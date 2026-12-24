// A quiet drawer on this device for things too big for the small store: drawings, texts, scans, pins.
let db = null; const mem = {};
const open = () => db ||= new Promise(r => { try { const q = indexedDB.open('wonderioland', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const run = async (mode, f) => { const d = await open(); if (!d) return; return new Promise((r, x) => { const t = d.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => x(t.error); }); };
export const keepAt = async (k, v) => { mem[k] = v; try { await run('readwrite', s => s.put(v, k)); return true; } catch { return false; } };
export const getAt = async (k, or = null) => { if (k in mem) return mem[k]; try { const v = await run('readonly', s => s.get(k)); return v === undefined ? or : v; } catch { return or; } };
export const dropAt = async k => { delete mem[k]; try { await run('readwrite', s => s.delete(k)); } catch { /* it was not there */ } };
export async function save(blob, name) { // a file for the phone: the share sheet when there is one, otherwise a download
  const f = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return ''; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'saved';
}
/* a small zip without compression: enough for a real Word file */
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export function zip(files, type) {
  const E = new TextEncoder(), out = [], dir = []; let at = 0; const n16 = v => [v & 255, v >> 8 & 255], n32 = v => [...n16(v & 65535), ...n16(v >>> 16)];
  for (const [name, text] of files) { const n = E.encode(name), d = typeof text === 'string' ? E.encode(text) : text, h = [...n16(20), ...n16(2048), ...n16(0), ...n16(0), ...n16(0x5A21), ...n32(crc(d)), ...n32(d.length), ...n32(d.length), ...n16(n.length), ...n16(0)]; out.push(new Uint8Array([80, 75, 3, 4, ...h]), n, d); dir.push(new Uint8Array([80, 75, 1, 2, ...n16(20), ...h, ...n16(0), ...n16(0), ...n16(0), ...n32(0), ...n32(at)]), n); at += 30 + n.length + d.length; }
  const size = dir.reduce((s, x) => s + x.length, 0); return new Blob([...out, ...dir, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...n16(files.length), ...n16(files.length), ...n32(size), ...n32(at), 0, 0])], { type });
}
/* photos (JPEG) become a PDF, one page each. pages: [{ jpg: Uint8Array, w, h }] */
export function pdf(pages) {
  const E = new TextEncoder(), parts = [], off = []; let at = 0; const put = x => { const b = typeof x === 'string' ? E.encode(x) : x; parts.push(b); at += b.length; }, obj = (n, s) => { off[n] = at; put(`${n} 0 obj\n${s}\nendobj\n`); }; put('%PDF-1.4\n%\u00e2\u00e3\n'); const N = pages.length;
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  pages.forEach((p, i) => { const a = 3 + i * 3, W = p.w > p.h ? 842 : 595, H = p.w > p.h ? 595 : 842, k = Math.min(W / p.w, H / p.h), w = p.w * k, h = p.h * k, c = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((W - w) / 2).toFixed(2)} ${((H - h) / 2).toFixed(2)} cm /I Do Q`; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${a + 1} 0 R/Resources<</XObject<</I ${a + 2} 0 R>>>>>>`); obj(a + 1, `<</Length ${c.length}>>\nstream\n${c}\nendstream`); off[a + 2] = at; put(`${a + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>\nstream\n`); put(p.jpg); put('\nendstream\nendobj\n'); });
  const x = at, n = 3 + N * 3; put(`xref\n0 ${n}\n0000000000 65535 f \n${Array.from({ length: n - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
}
export const jpeg = (c, q = .86) => new Promise(r => c.toBlob(async b => r({ jpg: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height }), 'image/jpeg', q));
export const png = c => new Promise(r => c.toBlob(r, 'image/png'));
