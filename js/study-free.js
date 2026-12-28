// The free places of the studio: objects with no work yet. He says what he needs there, and Dudu reads it.
import { $, el, esc, store, tell, toast, DATA, chime, niceDate, today } from './core.js';

/* [what stands there, ideas he can ask for with one touch] */
export const FREE = {
  live: ['The microphone', ['Write what I say in class', 'Live subtitles for my lecture']], mind: ['The blackboard', ['Small experiments for the class', 'A poll for my students']], scan: ['The old camera', ['A photo of a page becomes text', 'Scan papers into one file']],
  air: ['The glass dome', ['Something calm to look at', 'A timer that lets me rest']], sky: ['The star lamp', ['See all my notes as stars', 'Remind me of old ideas']], chair: ['The armchair', ['A quiet corner after work', 'Read an essay aloud to me']],
};
export function freeCard(root, id) {
  $('.card[data-free]', root)?.remove(); const [name, ideas] = FREE[id] || ['This place', []], asked = () => store.get('studiowish', []);
  const n = el(`<div class="card small" data-free role="dialog" aria-label="A free place"><div><header><h2>${name} is free</h2><button class="ic" type="button" data-shut aria-label="Close"><svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><p>It is waiting for a job. What would make your day easier? Dudu will read it.</p><div class="chips">${ideas.map(t => `<button class="chip" type="button" data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div><textarea rows="3" aria-label="What you need" placeholder="In your own words, in any language"></textarea><div class="row"><button class="btn" type="button" data-send>Tell Dudu</button></div><div class="asked"></div></div></div>`), T = $('textarea', n);
  const draw = () => { const L = asked(); $('.asked', n).innerHTML = L.length ? `<h3>You asked for</h3>${L.slice(0, 6).map(x => `<p><b>${esc(x.t)}</b><small>${esc(FREE[x.id]?.[0] || 'The studio')}, ${niceDate(x.d)}</small></p>`).join('')}` : ''; };
  n.addEventListener('click', e => { const i = e.target.closest('[data-idea]'); if (e.target === n || e.target.closest('[data-shut]')) return n.remove(); if (i) { T.value = i.dataset.idea; T.focus(); } if (e.target.closest('[data-send]')) { const t = T.value.trim(); if (!t) return T.focus(); wish(id, t); T.value = ''; draw(); } });
  draw(); root.append(n); $('[data-shut]', n).focus({ preventScroll: true });
}
export function wish(id, t) {
  store.set('studiowish', [{ id, t: t.slice(0, 400), d: today() }, ...store.get('studiowish', [])].slice(0, 40)); if (DATA.preview || store.get('guest', false)) return toast('Kept here. On this device nothing is sent'); tell('answer', `Wish for the studio, ${FREE[id]?.[0] || 'anywhere'} → ${t.slice(0, 1500)}`); chime(); toast('On its way to Dudu');
}
