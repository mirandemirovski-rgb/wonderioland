// Nobody walks through anybody. Whoever walks steps aside, whoever sits or sleeps stays where he is.
import { clamp, sm } from './land.js';

/* each one: { c, r: how wide, still, rank, ry, friends }. c.g is moved, and his shade with him */
export function keepApart(list, dt, { clear, deck }) {
  const P = list.filter(a => a.on).map(a => ({ ...a, x: a.c.g.position.x, z: a.c.g.position.z, y: a.c.g.position.y, tx: 0, tz: 0, hx: Math.sin(a.ry), hz: Math.cos(a.ry) }));
  const alone = (a, b) => Math.abs(a.y - b.y) > 1.4 || (a.group && a.group === b.group), yields = (a, b) => a.still !== b.still ? !a.still : a.still ? a.rank < b.rank : true;
  P.forEach((a, i) => P.forEach((b, j) => {
    if (i === j || alone(a, b) || !yields(a, b)) return; const dx = b.x - a.x, dz = b.z - a.z, R = a.r + b.r, d = Math.hypot(dx, dz); if (d > R * 2.8) return;
    if (a.still) { if (d < R) { const k = (R - d) / (d || 1); a.tx -= (dx || .01) * k; a.tz -= dz * k; } return; }
    const sx = a.hz, sz = -a.hx, on = dx * a.hx + dz * a.hz, same = a.hx * b.hx + a.hz * b.hz > 0 && !b.still, lat = dx * sx + dz * sz + (same && i > j ? -.002 : .002), need = R * 1.08 * (1 - sm(R * .8, R * 2.6, Math.abs(on))) - Math.abs(lat);
    if (need > 0) { const o = -Math.sign(lat) * need * (b.still ? 1 : .56); a.tx += sx * o; a.tz += sz * o; }
  }));
  const k = 1 - Math.exp(-dt * 5);
  for (const a of P) { const c = a.c, m = Math.hypot(a.tx, a.tz), q = m > 1.7 ? 1.7 / m : 1; if (c.ox == null || a.fresh) { c.ox = a.tx * q; c.oz = a.tz * q; } c.ox += (a.tx * q - c.ox) * k; c.oz += (a.tz * q - c.oz) * k;
    let f = 1; if (Math.hypot(c.ox, c.oz) > .02) for (f of [1, .75, .5, .25, 0]) if (clear(a.x + c.ox * f, a.z + c.oz * f, .32)) break; a.x += c.ox * f; a.z += c.oz * f; }
  // the last word: if two still touch, the one who can move goes back a little
  for (let n = 0; n < 3; n++) for (const a of P) for (const b of P) { if (a === b || alone(a, b) || !yields(a, b)) continue; const dx = a.x - b.x, dz = a.z - b.z, R = (a.r + b.r) * .92, d = Math.hypot(dx, dz) || .001; if (d >= R) continue; const w = (R - d) * (yields(b, a) ? .5 : 1), ux = dx / d, uz = dz / d; for (const [ex, ez] of [[ux, uz], [uz, -ux], [-uz, ux]]) if (clear(a.x + ex * w, a.z + ez * w, .3)) { a.x += ex * w; a.z += ez * w; break; } }
  for (const a of P) { const g = a.c.g.position, dx = a.x - g.x, dz = a.z - g.z; if (!dx && !dz) continue; const y = deck(a.x, a.z) - deck(g.x, g.z); g.x += dx; g.z += dz; g.y += clamp(y, -.6, .6); const s = a.c.shade; if (s) { s.position.x += dx; s.position.z += dz; s.position.y += clamp(y, -.6, .6); } if (a.with) { a.with.position.x += dx; a.with.position.z += dz; } }
}
