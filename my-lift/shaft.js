/* shaft.js: the sizes of a lift: which cabin fits into which shaft, what the pit and the top need, how strong the motor, how heavy everything is.
   Only rules, no page: the drawings, the CAD file, the forms and the tests read the same numbers. All lengths in mm, all masses in kg.
   Usual sizes for lifts of 1 metre a second with automatic doors. They are samples: the licensed firm measures and confirms them for every site. */
import { motor, HOME_KG } from './power.js';
import { OPENS, beside } from './doorway.js';

/* persons: cabin inside (width, depth), usual shaft inside (width, depth), clear door, side of the counterweight */
export const USUAL = {
  4: { car: [1100, 700], shaft: [1900, 1300], door: 700, cw: 'side' }, 6: { car: [1100, 1000], shaft: [1900, 1700], door: 800, cw: 'side' }, 8: { car: [1300, 1100], shaft: [1900, 1900], door: 800, cw: 'back' },
  10: { car: [1300, 1350], shaft: [1900, 2100], door: 800, cw: 'back' }, 13: { car: [2000, 1100], shaft: [2500, 1900], door: 900, cw: 'back' }
};
export const PIT = 1500, HEAD = 4200, FLOOR = 3000, DOORH = 2000, CARH = 2300, WALL = 200, DOORS = [700, 800, 900, 1000], HOLE = 150, LADDER = 1500, HIGH = 24000;
/* room beside the cabin: rails and wall of the cabin (one side), the counterweight more, doors in front, air behind */
/* o.open = a name of OPENS: way and side of the door. pocket = room in the wall beside the opening for its panels, in mm: [left, right] */
export const pocket = o => beside(...OPENS[o.open]).map(k => k * o.door);
const SIDE = 200, CW = 200, FRONT = 280, BACK = 100, CWBACK = 250;
export const LIMIT = { w: [1000, 4000], d: [1000, 4000], pit: [300, 3000], head: [2600, 6000], fl: [2400, 6000], stops: [2, 20] };

/* what a person starts with: the usual sizes for so many people */
export const usual = (cap, stops = 4) => { const u = USUAL[cap]; return { cap, stops, w: u.shaft[0], d: u.shaft[1], pit: PIT, head: HEAD, fl: FLOOR, door: u.door, open: 'centre', cw: u.cw }; };
/* the biggest cabin that this shaft allows */
export const room = o => [o.w - 2 * SIDE - (o.cw === 'side' ? CW : 0), o.d - FRONT - BACK - (o.cw === 'back' ? CWBACK : 0)];
const down = n => Math.floor(n / 50) * 50, area = ([a, b]) => a * b;
/* the cabin for so many people in this shaft: the usual one when it fits, another shape of the same size when that fits, or null */
export function car(o, cap = o.cap) {
  const [w, d] = room(o).map(down), u = USUAL[cap].car, need = area(u); if (u[0] <= w && u[1] <= d) return [...u]; if (w < 800 || d < 700 || w * d < need) return null;
  const W = Math.min(w, Math.max(u[0], 800)), D = Math.ceil(need / W / 50) * 50; if (D <= d) return [W, Math.max(700, D)]; const D2 = d, W2 = Math.ceil(need / D2 / 50) * 50; return W2 <= w ? [Math.max(800, W2), D2] : null;
}
/* the most people this shaft can take, 0 = none */
export const most = o => [13, 10, 8, 6, 4].find(c => car(o, c)) || 0;
/* where everything stands, seen from above: x from the left wall, y from the back wall to the door. bad = the cabin is drawn, but it does not fit */
export function geo(o) {
  const own = car(o), c = own || USUAL[o.cap].car, x = SIDE + Math.max(0, (room(o)[0] - c[0]) / 2), y = o.d - FRONT - c[1], long = o.cw === 'side' ? Math.min(900, o.d - 400) : Math.min(900, c[0]);
  const [pl, pr] = pocket(o), m = Math.max(o.door / 2 + pl + 100, Math.min(o.w - o.door / 2 - pr - 100, x + c[0] / 2));
  return { bad: !own, car: [x, y, c[0], c[1]], cw: o.cw === 'side' ? [o.w - 170, y + c[1] / 2 - long / 2, 130, long] : [x + c[0] / 2 - long / 2, 50, long, 130], rails: [[x - 100, y + c[1] / 2], [x + c[0] + 100, y + c[1] / 2]], door: [m - o.door / 2, m + o.door / 2] };
}
/* does this door fit: its panels need room to slide, and it must open into the cabin */
export function doorOk(o) { const g = geo(o), [a, b] = g.door, [pl, pr] = pocket(o); return doorWide(o) <= o.w && a >= g.car[0] - 1 && b <= g.car[0] + g.car[2] + 1 && a - pl >= 99 && b + pr <= o.w - 99; }
/* the shaft width that a door needs by itself */
export const doorWide = o => Math.ceil((o.door + pocket(o)[0] + pocket(o)[1] + 200) / 10 - 1e-9) * 10;
/* the narrowest shaft in which it fits, 0 = none */
export function doorNeeds(o) { for (let w = LIMIT.w[0]; w <= LIMIT.w[1]; w += 50) if (car({ ...o, w }) && doorOk({ ...o, w })) return w; return 0; }
/* everything that is not usual, the worst first: 'no' = it does not fit, 'ask' = the firm must look at it */
export function warn(o) {
  const out = [], add = (k, kind, v = {}) => out.push({ k, kind, v });
  if (!car(o)) add('car', 'no', { n: most(o), c: o.cap }); else if (!doorOk(o)) add('door', 'no', { n: doorNeeds(o) });
  if (o.fl < DOORH + 500) add('floor', 'no', { n: DOORH + 500 }); if (o.pit < PIT) add('pit', 'ask', { n: PIT }); if (o.head < HEAD) add('head', 'ask', { n: HEAD }); if (o.pit > LADDER) add('ladder', 'ask'); if (travel(o) + o.fl > HIGH) add('high', 'ask');
  return out;
}
export const fits = o => !warn(o).some(q => q.kind === 'no');
/* sizes with which this lift fits: only what stands in the way changes */
export function fix(o) { const u = USUAL[o.cap], q = { ...o, fl: Math.max(o.fl, DOORH + 500) }; if (fits(q)) return q; q.w = Math.max(o.w, u.shaft[0]); q.d = Math.max(o.d, u.shaft[1]); if (fits(q)) return q; q.cw = u.cw; if (fits(q)) return q; q.door = u.door; q.open = 'centre'; return q; }
export const travel = o => (o.stops - 1) * o.fl, total = o => o.pit + travel(o) + o.head;
/* a shaft that is already there, inside w × d: the lift for the most people that goes in; null = none.
   sure = the shaft is at least the usual one for this lift. If not, the usual cabin goes in as it is with 50 mm to spare on both ways, but the firm must measure first */
export const SPARE = 50;
export function best(w, d) {
  for (const cap of [13, 10, 8, 6, 4]) {
    const u = USUAL[cap]; if (w >= u.shaft[0] && d >= u.shaft[1]) return { ...usual(cap), w, d, sure: true };
    for (const door of [u.door, 700]) for (const cw of [u.cw, u.cw === 'side' ? 'back' : 'side']) for (const open of ['centre', 'side']) { const q = { ...usual(cap), w: w - SPARE, d: d - SPARE, cw, door, open }, c = car(q); if (c && c[0] === u.car[0] && c[1] === u.car[1] && fits(q)) return { ...q, w, d, sure: false }; }
  } return null;
}
/* how little more of width or of depth would surely carry more people: [{ k: 'w' | 'd', n: mm, cap }] */
export function almost(w, d, up = 400) { const now = best(w, d), have = now ? now.cap : 0, out = []; for (const k of ['w', 'd']) for (let n = 50; n <= up; n += 50) { const q = best(k === 'w' ? w + n : w, k === 'd' ? d + n : d); if (q && q.sure && q.cap > have) { out.push({ k, n, cap: q.cap }); break; } } return out.sort((a, b) => a.n - b.n || b.cap - a.cap); }
/* masses for the engineer and for Form A. The cabin's own mass is a usual one, the counterweight carries the cabin and half the load */
export function mass(o) { const q = o.cap * HOME_KG, p = Math.round((350 + 1.1 * q) / 10) * 10, cw = Math.round((p + q / 2) / 10) * 10, rope = Math.max(10, Math.round(travel(o) / 1000 * 2.5 / 5) * 5), all = p + q + rope; return { q, car: p, cw, rope, all, pit: Math.round(4 * 9.81 * (p + q) / 1000), cwpit: Math.round(4 * 9.81 * cw / 1000) }; }
export const SPEED = 1, kw = o => motor(o.cap, SPEED);
/* ampere for three phases of 415 volt */
export const amp = o => Math.ceil(kw(o) * 1000 / (Math.sqrt(3) * 415 * .85 * .8));

/* the choices as numbers for a link, and back with limits */
const O = Object.keys(OPENS), C = ['side', 'back'];
export const write = o => [o.cap, o.stops, o.w / 10, o.d / 10, o.pit / 10, o.head / 10, o.fl / 10, o.door / 100, O.indexOf(o.open), C.indexOf(o.cw)].join('.');
export function read(s) {
  const v = String(s).split('.').map(q => /^\d{1,4}$/.test(q) ? +q : NaN); if (v.length !== 10 || v.some(Number.isNaN)) return null; const o = { cap: v[0], stops: v[1], w: v[2] * 10, d: v[3] * 10, pit: v[4] * 10, head: v[5] * 10, fl: v[6] * 10, door: v[7] * 100, open: O[v[8]], cw: C[v[9]] };
  return USUAL[o.cap] && O[v[8]] && C[v[9]] && DOORS.includes(o.door) && Object.entries(LIMIT).every(([k, [a, b]]) => o[k] >= a && o[k] <= b) ? o : null;
}
/* a number somebody typed, inside its limits and in steps of 10 */
export const right = (k, v, was) => { const n = Math.round(parseInt(v, 10) / 10) * 10; return Number.isFinite(n) ? Math.max(LIMIT[k][0], Math.min(LIMIT[k][1], n)) : was; };
