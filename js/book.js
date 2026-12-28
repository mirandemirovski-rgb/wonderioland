// A comic that is one PDF: it comes from the private folder, and its pages become pictures here, on his own device.
import { call } from './core.js';

const open = new Map();
let lib = null;
const reader = () => lib ||= import('./vendor/pdf.min.mjs').then(P => { P.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href; return P; }).catch(e => { lib = null; throw e; });

/* the pages of one book, each with its shape, so the reader knows how tall it is before it is drawn */
export function book(id) {
  if (!open.has(id)) open.set(id, (async () => {
    const [P, r] = await Promise.all([reader(), call('book', { id })]); if (!r.data) throw new Error(r.error || 'no book');
    const doc = await P.getDocument({ data: Uint8Array.from(atob(r.data), c => c.charCodeAt(0)), isEvalSupported: false }).promise, out = [];
    for (let n = 1; n <= doc.numPages; n++) { const page = await doc.getPage(n), v = page.getViewport({ scale: 1 }); out.push({ id: `${id}-${n}`, caption: `Page ${n}`, shape: v.width / v.height, paint: () => paint(page, v.width) }); }
    return out;
  })().catch(e => { open.delete(id); throw e; }));
  return open.get(id);
}
let turn = Promise.resolve();
/* one page at a time, wide enough for "Bigger", and kept as a light picture instead of a heavy canvas */
const paint = (page, w) => turn = turn.catch(() => {}).then(async () => {
  const v = page.getViewport({ scale: Math.min(1500, Math.max(1000, innerWidth * Math.min(2, devicePixelRatio) * 1.3)) / w }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
  await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; page.cleanup();
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); c.width = c.height = 0; return URL.createObjectURL(b);
});
