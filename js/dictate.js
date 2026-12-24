// He speaks, the app writes. Uses the browser's own speech service (in Chrome the sound goes to Google), so the page says so.
import { $, el, store, toast, buzz } from './core.js';

const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></svg>';
const LANG = { el: ['el-GR', 'Ελληνικά'], en: ['en-GB', 'English'] };
let stopOther = null;                                     // only one microphone at a time

/* "new line" and "new paragraph" are commands; the first letter of a sentence becomes big */
export function tidy(before, said) {
  let t = said.trim().replace(/\s*(?:νέα παράγραφος|new paragraph)[.,]?\s*/gi, '\n\n').replace(/\s*(?:νέα γραμμή|new line)[.,]?\s*/gi, '\n');
  if (!t) return ''; const start = !before.trim() || /[.!?;…\n]\s*$/.test(before); if (start) t = t.replace(/^(\n*)(\p{L})/u, (_, n, c) => n + c.toLocaleUpperCase('el'));
  return (before && !/\s$/.test(before) && !t.startsWith('\n') ? ' ' : '') + t;
}

/* puts a microphone under a text box; returns a function that stops it */
export function mic(area, { lang = () => null, note = '' } = {}) {
  const key = () => lang() || store.get('miclang', 'el');
  const n = el(`<div class="mic"><button class="btn g" type="button" data-mic aria-pressed="false">${MIC}<span>Speak</span></button>${lang() ? '' : `<button class="chip" type="button" data-l aria-label="Language you speak"></button>`}<span class="live" aria-live="polite"></span><p class="note">${note || 'Say “new line” or «νέα γραμμή» for a new line.'} In Chrome your voice goes to Google to become text.</p></div>`);
  const b = $('[data-mic]', n), L = $('[data-l]', n), live = $('.live', n); let r = null, on = false, fails = 0; area.after(n);
  const face = () => { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Stop' : 'Speak'; n.classList.toggle('on', on); if (L) L.textContent = LANG[key()][1]; if (!on) live.textContent = ''; };
  const stop = () => { on = false; if (stopOther === stop) stopOther = null; try { r && r.stop(); } catch { /* it had stopped already */ } face(); };
  const put = said => { const at = area.selectionStart ?? area.value.length, a = area.value.slice(0, at), z = area.value.slice(area.selectionEnd ?? at), t = tidy(a, said); if (!t) return; area.value = a + t + (z && !/^\s/.test(z) ? ' ' : '') + z; area.selectionStart = area.selectionEnd = (a + t).length; area.dispatchEvent(new Event('input', { bubbles: true })); area.scrollTop = area.scrollHeight; };
  const listen = () => { // one sentence at a time: Android repeats words when it listens without a pause
    if (!on || !area.offsetParent) return stop(); r = new Rec(); r.lang = LANG[key()][0]; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; let text = '', born = Date.now();
    r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' '); live.textContent = text; };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast('The microphone is blocked here. Allow it in the browser and try again.'); stop(); } else if (e.error === 'network') { toast('No connection for speech right now.'); stop(); } else if (e.error === 'audio-capture' || e.error === 'language-not-supported') { toast(e.error === 'audio-capture' ? 'I cannot find a microphone.' : 'This phone does not know that language yet.'); stop(); } };
    r.onend = () => { if (text) { put(text); fails = 0; } else fails++; live.textContent = ''; if (on && (fails >= 4 || (Date.now() - born < 300 && fails > 1))) { toast('I stopped listening. Press Speak to go on.'); stop(); } else if (on) setTimeout(listen, 120); };
    try { r.start(); } catch { stop(); }
  };
  b.onclick = () => { if (!Rec) return toast('This browser cannot listen. Chrome can.'); if (on) return stop(); stopOther && stopOther(); stopOther = stop; on = true; fails = 0; buzz(20); face(); listen(); };
  if (L) L.onclick = () => { store.set('miclang', key() === 'el' ? 'en' : 'el'); const was = on; if (on) stop(); face(); if (was) toast('Language changed. Press Speak.'); };
  n.sync = face; face(); return Object.assign(stop, { sync: face });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && stopOther) stopOther(); });
