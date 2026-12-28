// Who is in the land today. The ones who work in the places go out for a walk one by one, and on special evenings there are visitors.
// Everything follows the clock in Athens, so every phone sees the same. No drawing here: other parts of the app can read this file cheaply.
import { DATA } from './core.js';

/* the special evenings. from and to are written with the hour of Athens in winter (+02:00) */
export const EVENINGS = [
  { id: 'nanny', ready: true, from: '2026-12-31T18:00:00+02:00', to: '2027-01-01T00:00:00+02:00', title: 'Three ladies on vacation', hint: 'Three ladies from far away are here until midnight. They brought eleven suitcases and a sandwich.' },
  { id: 'rhs', from: '2027-01-03T18:00:00+02:00', to: '2027-01-04T00:00:00+02:00', title: 'RHS', hint: 'Something is wrong with the lights tonight. Rio says it is not him.' },
];
let rehearse = null;                                                         // an evening tried from Backstage, only on this device, only until the page closes
export const tryEvening = id => { rehearse = id || null; dispatchEvent(new CustomEvent('evening')); };
export const trying = () => rehearse;
/* the evening that is on now, or null */
export const evening = (now = Date.now()) => rehearse ? EVENINGS.find(e => e.id === rehearse) || null : EVENINGS.find(e => now >= Date.parse(e.from) && now < Date.parse(e.to)) || null;
/* the next one, for whoever wants to announce it. days: how many days before */
export const coming = (now = Date.now(), days = 2) => EVENINGS.find(e => Date.parse(e.from) > now && Date.parse(e.from) - now < days * 864e5) || null;
/* a name can come from the sheet, tab "His day" */
export const called = (key, plain) => String(DATA.me?.[key] || '').trim() || plain;
/* who stays after an evening, and who comes back for a visit. day: the first day they live here */
const NANNY_OVER = Date.parse(EVENINGS[0].to);
/* the visitors in the land now: id of the figure, the door near which they walk */
export function visitors(now = Date.now()) {
  const e = evening(now); if (e?.id === 'nanny') return [['nanny', 'posthall'], ['mother', 'bakery'], ['grandma', 'glasshouse']];
  const L = now >= NANNY_OVER ? [['mother', 'bakery'], ['grandma', 'glasshouse']] : [];
  // the nanny comes back often: every third day, from five in the afternoon until ten
  const d = Math.floor((now + 72e5) / 864e5), h = new Date(now + 72e5).getUTCHours(); if (now >= NANNY_OVER + 864e5 && d % 3 === 0 && h >= 17 && h < 22) L.push(['nanny', 'posthall']); return L;
}
export const NAMES = { nanny: ['nanny', 'The Nanny'], mother: ['mother', 'Her Mother'], grandma: ['grandma', 'Her Grandmother'], boss: ['boss', 'Mister S'] };
export const nameFor = id => NAMES[id] ? called(...NAMES[id]) : { bubu: 'Bubu', dudu: 'Dudu', rio: 'Rio', paris: 'Paris' }[id] || id;
/* {nanny} in a text becomes the name */
export const fill = t => String(t).replace(/\{(\w+)\}/g, (_, k) => nameFor(k));
