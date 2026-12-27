/* rules.js: how costs and sliders become a price book. Only formulas stand here, no numbers of ours: the owner's page and the order server fill them in.
   The owner's phone gets the costs after the PIN; a customer's phone never does. */
import { CAPS, CABINS, DEALS, price } from '../engine.js';
import { doorOf, doorMore } from '../doorway.js';

/* the sliders: name, from, to, step. Anything outside is refused by the server, whatever the page sends. */
export const SLIDERS = { first: [115, 250, 1], low: [105, 250, 1], fee: [0, 2000, 1], token: [0, 25000, 500], leave: [0, 15, 1], maxOpen: [0, 50, 1], amc: [0, 60000, 500] };

/* a door against the usual one, for one floor: k = what the whole door costs by its way of opening, f and g = what metal and glass cost more. Settings from before the doors have none of it */
const apart = c => c.door && { door: { k: Object.fromEntries(Object.entries(c.door.k).map(([w, n]) => [w, n - c.door.k.c])), f: c.door.f, g: c.door.g } };
export function cost(cfg, lift, extras = []) {
  const c = cfg.cost;
  return c.auto + Math.max(0, lift.stops - 2) * c.stop + c.cap[lift.cap] + c.cabin[lift.cabin] + doorMore(apart(c), doorOf(lift)) * lift.stops + c.install + c.transport + c.rescue + extras.reduce((a, k) => a + cfg.extra[k], 0);
}
const up100 = n => Math.ceil(n / 100 - 1e-9) * 100, sell = (cfg, n) => up100(n * cfg.first / 100);
export const extraRows = (cfg, keys) => keys.map(k => ({ k, n: sell(cfg, cfg.extra[k]) }));

/* the price book for the phones. Every part is rounded up and every price cut is rounded down, so a price can never fall under cost × lowest slider. */
export function book(cfg, more = {}) {
  const c = cfg.cost, s = n => sell(cfg, n), map = (o, ks) => Object.fromEntries(ks.map(k => [k, s(o[k])])), all = o => map(o, Object.keys(o)), d = apart(c);
  return {
    part: { base: s(c.auto), stop: s(c.stop), cap: map(c.cap, CAPS), cabin: map(c.cabin, CABINS), rescue: s(c.rescue), fit: s(c.install + c.transport), ...(d ? { door: { k: all(d.door.k), f: all(d.door.f), g: all(d.door.g) } } : {}) },
    dealPct: Math.max(0, (cfg.first - cfg.low) / cfg.first * 100), gst: cfg.gst, show: cfg.show, fee: cfg.fee, token: cfg.token, tokenWhen: cfg.tokenWhen, leave: cfg.leave,
    pay: cfg.pay.slice(), warranty: cfg.warranty, amc: cfg.amc, visits: cfg.visits, valid: cfg.valid, fastDays: cfg.fastDays, civil: cfg.civil.slice(), shaft: cfg.shaft.slice(), ...more
  };
}
/* what is left for us, before GST */
export const profit = (cfg, lift, deals, extras = []) => price(book(cfg), lift, deals, extraRows(cfg, extras)).net - cost(cfg, lift, extras);

/* a change by the owner: gives back the new settings or the reason why not */
export function change(cfg, d) {
  const n = structuredClone(cfg); const bad = why => ({ err: why });
  for (const [k, v] of Object.entries(d || {})) {
    if (Object.hasOwn(SLIDERS, k)) { const [a, b] = SLIDERS[k]; if (typeof v !== 'number' || !Number.isInteger(v) || v < a || v > b) return bad(k); n[k] = v; }
    else if (k === 'show') { if (v !== 'exact' && v !== 'range') return bad(k); n.show = v; }
    else if (k === 'tokenWhen') { if (v !== 'sign' && v !== 'check') return bad(k); n.tokenWhen = v; }
    else if (k === 'open') { if (typeof v !== 'boolean') return bad(k); n.open = v; }
    else if (k === 'cost' || k === 'extra') {
      const put = (o, w) => { for (const [i, x] of Object.entries(w)) { if (!(Object.hasOwn(o, i))) return false; if (o[i] && typeof o[i] === 'object') { if (!x || typeof x !== 'object' || !put(o[i], x)) return false; } else { if (!Number.isInteger(x) || x < 0 || x > 5e6) return false; o[i] = x; } } return true; };
      if (!v || typeof v !== 'object' || !put(n[k], v)) return bad(k); if (k === 'cost') n.sample = false;
    } else if (k === 'civil' || k === 'shaft') { if (!Array.isArray(v) || v.length !== 2 || !v.every(x => Number.isInteger(x) && x >= 0 && x <= 5e6) || v[0] > v[1]) return bad(k); n[k] = v.slice(); }
    else return bad(k);
  }
  if (n.low > n.first) return bad('low');              // the lowest price can never stand above the first price
  return { cfg: n };
}
