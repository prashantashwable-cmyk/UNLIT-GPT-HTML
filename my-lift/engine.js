/* engine.js: the rules about money, shares and stairs, in one place.
   The same file runs on the customer's phone, on the order server and in the tests, so all three always say the same number.
   It only knows the public price book: selling prices that are already worked out. Costs and profit stay on the server (server/orders/costs.mjs). */

import { STD, okDoor, doorOf, doorMore } from './doorway.js';

export const CAPS = [4, 6, 8, 10, 13];
export const CABINS = ['good', 'better', 'best'];
export const DEALS = ['fast', 'amc', 'two'];          // sign within 7 days, take the yearly service, a second lift in the same lane
export const MINSTOPS = 2, MAXSTOPS = 10;              // stops = ground floor + floors above it
export const LIFT = { for: 'home', stops: 4, cap: 6, cabin: 'good', shaft: 'yes', bld: 'new', door: STD, per: 4, gf: false, free: 0 };   // per = flats on one floor, gf = flats on the ground floor too, free = flats that pay nothing
export const flatsOf = l => l.per * (l.stops - 1 + (l.gf ? 1 : 0));

/* the names of the flats, top floor first: 301 302 303 … and G1 G2 on the ground floor */
export function flatNames(l) { const out = []; for (let f = l.stops - 1; f >= (l.gf ? 0 : 1); f--) out.push(Array.from({ length: l.per }, (_, i) => f ? String(f * 100 + i + 1) : 'G' + (i + 1))); return out; }

const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const down100 = n => Math.floor(n / 100 + 1e-9) * 100;

/* what is wrong with this lift, or null */
export function badLift(l) {
  if (!l || typeof l !== 'object') return 'lift';
  if (l.for !== 'home' && l.for !== 'soc') return 'for';
  if (!int(l.stops, MINSTOPS, MAXSTOPS)) return 'stops';
  if (!CAPS.includes(l.cap)) return 'cap';
  if (!CABINS.includes(l.cabin)) return 'cabin';
  if (!['yes', 'no', 'unk'].includes(l.shaft)) return 'shaft';
  if (l.bld !== 'new' && l.bld !== 'old') return 'bld';
  if (l.door !== undefined && !okDoor(l.door)) return 'door';
  if (l.for === 'soc' && !(int(l.per, 1, 12) && typeof l.gf === 'boolean' && flatsOf(l) >= 2)) return 'per';
  if (l.for === 'soc' && !(int(l.free, 0, 200) && l.free < flatsOf(l))) return 'free';
  return null;
}
/* only the fields we know, in one fixed order: nothing a stranger adds can travel further */
export const cleanLift = l => ({ for: l.for, stops: l.stops, cap: l.cap, cabin: l.cabin, shaft: l.shaft, bld: l.bld, door: doorOf(l), ...(l.for === 'soc' ? { per: l.per, gf: l.gf, free: l.free } : {}) });

export const withGst = (n, gst) => Math.round(n * (100 + gst) / 100);

/* the price of one lift out of the price book. deals = { fast, amc, two }.  extras = [{ k, n }] : selling prices of things found at the site check */
export function price(book, lift, deals = {}, extras = []) {
  const p = book.part, rows = [
    ['machine', p.base + p.stop * Math.max(0, lift.stops - 2) + p.cap[lift.cap]],
    ['cabin', p.cabin[lift.cabin]],
    ['rescue', p.rescue],
    ['fit', p.fit]
  ].filter(r => r[1] > 0);
  const doors = doorMore(p, doorOf(lift)) * lift.stops; if (doors) rows.splice(1, 0, ['doors', doors]);      // doors opened by hand cost less than the usual ones: then this row is a minus
  for (const x of extras) rows.push([x.k, x.n]);
  const full = rows.reduce((a, r) => a + r[1], 0), step = down100(full * book.dealPct / 100 / DEALS.length);
  const on = DEALS.filter(k => deals[k]), net = full - step * on.length, total = withGst(net, book.gst);
  return { rows, full, step, on, net, gst: total - net, total, fullTotal: withGst(full, book.gst), stepTotal: withGst(full, book.gst) - withGst(full - step, book.gst), lowTotal: withGst(full - step * DEALS.length, book.gst) };
}

/* building work that is not in the price: the pit and door frames when the shaft stands, the whole shaft when it does not */
export const building = (book, lift) => (lift.shaft === 'yes' ? book.civil : book.shaft).slice();

/* equal shares: every paying flat gives the same, rounded up to the rupee, and the last rupees stay with the society */
export function shares(total, flats, free = 0) { const n = flats - free, each = Math.ceil(total / n); return { n, each, over: each * n - total }; }

/* the four parts of the price. What was paid before (check fee, token) comes off the first part. The four always add up to the total. */
export function stages(total, pay, before = 0) {
  const a = pay.map((p, i) => i < pay.length - 1 ? Math.round(total * p / 100) : 0); a[a.length - 1] = total - a.reduce((x, y) => x + y, 0);
  let left = before; const due = a.map(n => { const c = Math.min(left, n); left -= c; return n - c; });
  return { parts: a, due };
}

/* may the customer leave without losing the check fee? */
export const mayLeave = (first, final, pct) => final > first * (100 + pct) / 100 + 1e-6;

/* how high somebody has climbed on the stairs of this house. A floor is 3 m, Everest is 8,849 m. */
export const FLOOR_M = 3, EVEREST_M = 8849;
export function stairs({ floor, trips, years }) { const m = Math.round(floor * FLOOR_M * trips * 365 * years); return { m, steps: Math.round(m / .15), times: m / EVEREST_M }; }
/* 22.3 → 22, 3.44 → 3.4, 0.62 → 0.6 : never more than what is true */
export const timesText = x => x >= 10 ? String(Math.floor(x)) : (Math.floor(x * 10 + 1e-9) / 10).toFixed(1).replace(/\.0$/, '');

/* a quotation keeps the prices of one moment (at) for so many days, to the end of the last Indian day. Its number: the day, and four letters */
const indian = ms => new Date(ms + 198e5).toISOString().slice(0, 10);
export const quoteEnd = (at, days) => indian(at + days * 864e5);
export const quoteHolds = (at, days, now) => at > 0 && at <= now && indian(now) <= quoteEnd(at, days);
export const quoteNo = q => { const [y, m, d] = indian(q.at).split('-'); return `AIEC-${d}${m}${y.slice(2)}-${q.no.toUpperCase()}`; };

/* rupees the Indian way */
export const inr = n => { const s = String(Math.abs(Math.round(n))), h = s.slice(0, -3), t = s.slice(-3); return (n < 0 ? '−' : '') + '₹' + (h ? h.replace(/\B(?=(\d\d)+$)/g, ',') + ',' : '') + t; };
/* 962880 → 9.63 (lakh) */
export const lakh = n => (Math.round(n / 1000) / 100).toFixed(2).replace(/\.?0+$/, '');

/* a lift in a few letters for a link: h4-6-good-yes-new, s4-6-good-no-old-4-1-0, and -d with the door's five letters when it is not the usual one. Whatever comes back is checked again. */
export const pack = l => (l.for === 'soc' ? 's' : 'h') + [l.stops, l.cap, l.cabin, l.shaft, l.bld, ...(l.for === 'soc' ? [l.per, l.gf ? 1 : 0, l.free] : []), ...(doorOf(l) === STD ? [] : ['d' + doorOf(l)])].join('-');
export function unpack(s) {
  const m = /^([hs])(.+)$/.exec(String(s || '')); if (!m) return null; const p = m[2].split('-'), door = p.length > 5 && p[p.length - 1][0] === 'd' ? p.pop().slice(1) : STD, [stops, cap, cabin, shaft, bld, per, gf, free] = p;
  const l = { ...LIFT, for: m[1] === 's' ? 'soc' : 'home', stops: +stops, cap: +cap, cabin, shaft, bld, door, ...(m[1] === 's' ? { per: +per, gf: gf === '1', free: +free } : {}) }; return badLift(l) ? null : l;
}
/* what the stairs have carried: water cans of 20 kg, gas cylinders of about 30 kg (14.2 kg gas and the steel), bags of 10 kg. An elephant weighs about 4,000 kg. */
export const CAN = 20, GAS = 30, BAG = 10, ELEPHANT = 4000;
export function carried({ cans, gas, bags, years }) { const kg = Math.round((cans * CAN * 52 + gas * GAS * 12 + bags * BAG * 52) * years); return { kg, elephants: kg / ELEPHANT }; }
/* what one ride costs a flat: its share and the yearly service over 20 years. Electricity is not in it, and the app says so. */
export function perRide({ share, service, flats, rides, years = 20 }) { return (share + service / flats * years) / (rides * 365 * years); }
