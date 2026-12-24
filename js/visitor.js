// While a window or the Study covers the city, Rio still comes by, sometimes with Paris: he sits on the edge of the page for a moment, then he goes.
import { $, el, store, calm, buzz, noise, phone } from './core.js';

const SKIN = { rio: { O: '#e08a3c', D: '#b4551c', W: '#fff6ec', E: '#f2c25a', N: '#f09a94', M: '#5b3a24', I: '#eeb09a' }, paris: { O: '#1c1b20', D: '#111014', W: '#24232a', E: '#c6e59a', N: '#3a3840', M: '#77757f', I: '#2e272c' } };
const forms = who => {
  const { O, D, W, E, N, M, I } = SKIN[who], rio = who === 'rio';
  const eyes = `<g class="ey"><ellipse cx="41" cy="33" rx="4" ry="5" fill="${E}"/><ellipse cx="59" cy="33" rx="4" ry="5" fill="${E}"/><ellipse cx="41" cy="33" rx="1.5" ry="4.4" fill="#0d0805"/><ellipse cx="59" cy="33" rx="1.5" ry="4.4" fill="#0d0805"/></g>`, shut = `<path d="M36 34q5 4 10 0M54 34q5 4 10 0" stroke="${rio ? '#1a0d05' : M}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  const head = e => `<path d="M27 26L${rio ? '27 3' : '30 -3'}l18 14zM73 26L${rio ? '73 3' : '70 -3'} 55 17z" fill="${O}"/><path d="M31 21l0-11 8 7zM69 21l0-11-8 7z" fill="${I}"/><ellipse cx="50" cy="32" rx="${rio ? 25 : 22}" ry="21" fill="${O}"/>${rio ? `<path d="M50 12c-3 7-4 14-4 20h8c0-6-1-13-4-20z" fill="${W}"/><path d="M34 16l5 7M66 16l-5 7M28 29h6M66 29h6" stroke="${D}" stroke-width="2.4" stroke-linecap="round"/>` : ''}<ellipse cx="50" cy="42" rx="13" ry="9" fill="${W}"/><path d="M46.5 37h7L50 41z" fill="${N}"/><path d="M50 41v3m0 0c-2 3-6 3-7 0m7 0c2 3 6 3 7 0M31 40l-13-3M31 44l-13 2M69 40l13-3M69 44l13 2" stroke="${M}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${e}`;
  const collar = rio ? '' : '<path d="M37 57q13 8 26 0" stroke="#f2b823" stroke-width="5" fill="none" stroke-linecap="round"/>';
  return { // sitting on the edge, lying on it, only the eyes above it
    sit: [104, 128, `<g class="tl"><path d="M76 108c22 4 24 16 16 32" stroke="${D}" stroke-width="9" fill="none" stroke-linecap="round"/></g><path d="M${rio ? '24 116c-3-34 8-62 26-62s29 28 26 62' : '28 116c-2-34 7-64 22-64s24 30 22 64'}z" fill="${O}"/><path d="M37 116c-4-26-1-50 13-50s17 24 13 50z" fill="${W}"/><ellipse cx="39" cy="114" rx="10" ry="6" fill="${W}"/><ellipse cx="61" cy="114" rx="10" ry="6" fill="${W}"/>${collar}<g class="hd">${head(eyes)}</g>`, 118],
    loaf: [150, 92, `<g class="tl"><path d="M138 66c16 2 12 26 0 26" stroke="${D}" stroke-width="9" fill="none" stroke-linecap="round"/></g><path d="M34 76c0-30 22-44 58-44 32 0 52 18 52 44z" fill="${O}"/>${rio ? `<path d="M34 76c0-16 6-28 16-35 14 6 20 20 20 35z" fill="${W}"/>` : ''}<path d="M88 34l3 15M104 33l2 15M120 38v14" stroke="${D}" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="73" rx="18" ry="6" fill="${W}"/><g class="hd" transform="translate(-4 16)">${head(rio ? shut : eyes)}</g>`, 78],
    peek: [100, 60, `<g class="hd" transform="translate(0 6)">${head(eyes)}</g><ellipse cx="24" cy="54" rx="9" ry="7" fill="${W}"/><ellipse cx="76" cy="54" rx="9" ry="7" fill="${W}"/>`, 56],
  };
};
const RIO = forms('rio'), PARIS = forms('paris');
/* go(): what happens when somebody follows him back to the city */
export function visitor(go) {
  let n = null, mate = null, last = '', wait = 0;
  const away = () => { if (mate) { const m = mate; mate = null; m.classList.remove('on'); setTimeout(() => m.remove(), 900); } if (!n) return; const o = n; n = null; o.classList.remove('on'); setTimeout(() => o.remove(), 600); };
  const busy = () => document.hidden || $('.stagefs,.lbx,.cmc,.hug,#backstage,.find,.pop') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
  const edge = () => { // the page he may sit on
    if (document.body.classList.contains('st')) { const s = $('#study .win.pane:not(.min)'); return s && { r: s.getBoundingClientRect(), work: true }; }
    const w = [...document.querySelectorAll('#wins .win:not(.min):not(.max)')].sort((a, b) => b.style.zIndex - a.style.zIndex)[0]; return w && { r: w.getBoundingClientRect() };
  };
  function come(pair) {
    if (n || busy()) return; const e = edge(); if (!e) return; if (!e.work && !phone() && e.r.top < 110) e.r = $('#dock .row').getBoundingClientRect(); /* no room above the window: the dock is fine too */ const low = phone() && !e.work, k = e.work ? 'loaf' : low ? (last === 'peek' ? 'loaf' : 'peek') : ['sit', 'peek', 'loaf'].filter(x => x !== last)[Math.floor(Math.random() * 2)]; last = k;
    const [w, h, art, foot] = RIO[k], z = phone() ? .56 : .8, x = e.r.left + (e.r.width - w * z) * (e.work ? .97 : .2 + Math.random() * .4), y = e.r.top - foot * z; if (y < 2 || e.r.top < 30) return;
    // never on top of something he may want to press
    const free = (l, r) => ![...document.querySelectorAll('#study .sub .chip,#study .two')].some(c => { const q = c.getBoundingClientRect(); return q.width && q.right > l && q.left < r && q.bottom > y; }); if (e.work && !free(x, x + w * z)) return;
    n = el(`<button class="vis" type="button" tabindex="-1" aria-label="Rio" style="left:${x}px;top:${y}px;width:${w * z}px;height:${(foot + 4) * z}px"><svg viewBox="0 0 ${w} ${foot + 4}" aria-hidden="true">${art}</svg></button>`); document.body.append(n); n.offsetWidth; n.classList.add('on'); const me = n;
    if (Math.random() < .4 || pair) { // Paris comes too. He sits a little apart, and a touch changes nothing
      const [a, , art2, f2] = low ? PARIS.peek : PARIS.sit, x2 = x > e.r.left + e.r.width / 2 ? x - a * z - 8 : x + w * z + 8; mate = el(`<button class="vis" type="button" tabindex="-1" aria-label="Paris" style="left:${x2}px;top:${e.r.top - f2 * z}px;width:${a * z}px;height:${(f2 + 4) * z}px"><svg viewBox="0 0 ${a} ${f2 + 4}" aria-hidden="true">${art2}</svg></button>`);
      const m = mate; m.onclick = () => { m.classList.add('bored'); setTimeout(() => m.classList.remove('bored'), 2500); }; if (e.r.top - f2 * z > 2 && (!e.work || free(x2, x2 + a * z))) { document.body.append(m); setTimeout(() => m.classList.add('on'), 900); } else mate = null;
    }
    let taps = 0; me.onclick = () => { taps++; buzz([20, 40, 20]); me.classList.remove('hop'); me.offsetWidth; me.classList.add('hop'); if (taps === 1 && store.get('sound', true)) { const off = noise('purr'); setTimeout(off, 1800); } if (taps === 3) { away(); go(); } };
    const pos = q => JSON.stringify([q.r.left, q.r.top]), was = pos(edge()), watch = setInterval(() => { const q = edge(); if (n !== me) return clearInterval(watch); if (!q || busy() || pos(q) !== was) { clearInterval(watch); away(); } }, 250);
    setTimeout(() => { if (n === me) away(); }, e.work ? 40000 : 16000);
  }
  /* first after some seconds, then about every minute and a half; quieter while he works */
  setInterval(() => { const e = edge(); if (!e) { wait = 0; return; } wait++; if (wait === (e.work ? 40 : 7) || (wait > 60 && wait % (e.work ? 400 : 85) === 0)) come(); }, 1000);
  window.metro.visit2d = come;
}
