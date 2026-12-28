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
/* The people of the land who have no building of their own. To add somebody: one line here, a figure in figures-visit.js (or another file), words in nanny.js.
   near: the door where they walk. from / until: the days they are here ("until" = sent on a trip). evening: they are here only during that evening.
   visits: they come back often: every so many days, between two hours (Athens). */
const NANNY_OVER = EVENINGS.find(e => e.id === 'nanny').to;
export const PEOPLE = [
  { id: 'mother', near: 'bakery', evening: 'nanny', from: NANNY_OVER },
  { id: 'grandma', near: 'glasshouse', evening: 'nanny', from: NANNY_OVER },
  { id: 'nanny', near: 'posthall', evening: 'nanny', visits: { from: '2027-01-02T00:00:00+02:00', every: 3, hours: [17, 22] } },
];
/* who is in the land now: [id, door] */
export function visitors(now = Date.now()) {
  const e = evening(now)?.id, [y, m, d, h] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).format(now).split(/\D+/).map(Number), day = Date.UTC(y, m - 1, d) / 864e5;
  return PEOPLE.filter(p => p.evening === e && e || (p.from && now >= Date.parse(p.from) && !(p.until && now >= Date.parse(p.until))) || (p.visits && now >= Date.parse(p.visits.from) && day % p.visits.every === 0 && h >= p.visits.hours[0] && h < p.visits.hours[1])).map(p => [p.id, p.near]);
}
export const NAMES = { nanny: ['nanny', 'The Nanny'], mother: ['mother', 'Her Mother'], grandma: ['grandma', 'Her Grandmother'], boss: ['boss', 'Mister S'] };
export const nameFor = id => NAMES[id] ? called(...NAMES[id]) : { bubu: 'Bubu', dudu: 'Dudu', rio: 'Rio', paris: 'Paris' }[id] || id;
/* {nanny} in a text becomes the name */
export const fill = t => String(t).replace(/\{(\w+)\}/g, (_, k) => nameFor(k));
