/* flow.mjs: the life of one order, as rules.
   Nothing here talks to a network, a table or a clock: step(order, event, now) gives back the next order, or throws No(reason).
   So the same rules run on the server, in the tests with a fast clock, and in the page that plays one order by itself.

   The floors of an order (what the customer sees) and the states on them:
     check: hold → ask → set (time = the firm cannot come then)     sign: offer → token      draw: draw → look      permit: file → gov
     rails: pay1 → rails    doors: pay2 → doors    motor: pay3 → motor    tests: tests    lic: lic    key: pay4 → hand      then done, or closed
   Everything that must happen outside (a message, a refund) is put into order.todo in the same write, so nothing gets lost if a machine stops in between. */
import { okDoor, doorOf } from '../../my-lift/doorway.js';
import { CAPS, MINSTOPS, MAXSTOPS, cleanLift, price, stages, withGst, mayLeave } from '../../my-lift/engine.js';
import { book, cost, extraRows } from './costs.mjs';

export const MIN = 6e4, HOUR = 36e5, DAY = 864e5, IST = 5.5 * HOUR;
export class No extends Error { constructor(code) { super(code); this.code = code; } }
const no = code => { throw new No(code); };

/* ---------- the working calendar: Monday to Saturday, 10 to 6, Indian time ---------- */
export const HOLIDAYS = ['01-26', '05-01', '08-15', '10-02'];
export const dayOf = ms => new Date(ms + IST).toISOString().slice(0, 10);
export const at = (d, h) => Date.parse(d + 'T00:00:00Z') - IST + h * HOUR;
export const nextDay = d => dayOf(at(d, 12) + DAY);
export const isWork = d => new Date(d + 'T12:00:00Z').getUTCDay() !== 0 && !HOLIDAYS.includes(d.slice(5));
export function addWork(ms, hours) {
  let left = hours * HOUR, d = dayOf(ms), t = Math.max(ms, at(d, 10));
  for (let i = 0; i < 2000; i++) {
    if (isWork(d) && t < at(d, 18)) { if (t + left <= at(d, 18)) return t + left; left -= at(d, 18) - t; }
    d = nextDay(d); t = at(d, 10);
  }
  return t;
}
/* the next working days the engineer can come: from tomorrow on */
export function workDays(now, n = 6) { const out = []; let d = dayOf(now); while (out.length < n) { d = nextDay(d); if (isWork(d)) out.push(d); } return out; }
export const PARTS = { am: [10, 13], pm: [14, 17] };
export const slotStart = s => at(s.d, PARTS[s.p][0]), slotEnd = s => at(s.d, PARTS[s.p][1]);

/* ---------- states ---------- */
export const FLOORS = ['check', 'sign', 'draw', 'permit', 'rails', 'doors', 'motor', 'tests', 'lic', 'key'];
export const FLOOR = { hold: 0, ask: 0, time: 0, set: 0, offer: 1, token: 1, draw: 2, look: 2, file: 3, gov: 3, pay1: 4, rails: 4, pay2: 5, doors: 5, pay3: 6, motor: 6, tests: 7, lic: 8, pay4: 9, hand: 9, done: 10, closed: -1 };
export const WHO = { hold: 'you', time: 'you', offer: 'you', token: 'you', look: 'you', pay1: 'you', pay2: 'you', pay3: 'you', pay4: 'you', ask: 'firm', set: 'firm', draw: 'firm', file: 'firm', rails: 'firm', doors: 'firm', motor: 'firm', tests: 'firm', hand: 'firm', gov: 'gov', lic: 'gov', done: 'none', closed: 'none' };
export const HOLD = 15 * MIN;
/* how long each step may take before somebody is reminded; the last entry of each list is where the owner hears of it */
const work = n => o => addWork(o.since, n), days = n => o => o.since + n * DAY;
const CLOCK = {
  hold: [[o => o.since + HOLD, 'expire']],
  ask: [[work(2), 'firm'], [work(4), 'silent']],
  time: [[days(1), 'cust'], [days(3), 'cust'], [days(7), 'giveup']],
  set: [[o => at(o.slot.d, 8), 'today'], [o => addWork(slotEnd(o.slot), 1), 'firm'], [o => addWork(slotEnd(o.slot), 4), 'novisit']],
  offer: [[days(2), 'cust'], [o => o.final.fast - 2 * DAY, 'fast'], [o => o.final.fast, 'fastend'], [o => o.final.end - 5 * DAY, 'cust'], [o => o.final.end, 'giveup']],
  token: [[days(1), 'cust'], [days(3), 'cust'], [days(7), 'nopay']],
  draw: [[work(24), 'firm'], [work(32), 'late']],
  look: [[days(1), 'cust'], [days(3), 'cust'], [days(7), 'nopay']],
  file: [[work(24), 'firm'], [work(32), 'late']],
  gov: [[days(14), 'firm'], [days(30), 'firm'], [days(45), 'late']],
  pay1: [[days(1), 'cust'], [days(4), 'cust'], [days(10), 'nopay']],
  rails: [[work(112), 'firm'], [work(128), 'late']],
  doors: [[work(80), 'firm'], [work(96), 'late']],
  motor: [[work(80), 'firm'], [work(96), 'late']],
  tests: [[work(24), 'firm'], [work(40), 'late']],
  lic: [[days(14), 'firm'], [days(30), 'firm'], [days(45), 'late']],
  hand: [[work(16), 'firm'], [work(32), 'late']],
  done: [[days(90), 'forget']], closed: [[days(90), 'forget']]
};
CLOCK.pay2 = CLOCK.pay3 = CLOCK.pay4 = CLOCK.pay1;
/* when the order must be looked at again without anybody pressing anything. 0 = never */
export function dueAt(o) {
  if (o.todo.length) return 1;
  if (o.pause) return 0;
  if (o.extra) return o.extra;
  const c = CLOCK[o.s][o.n]; return c ? c[0](o) : 0;
}
const go = (o, s, now) => { o.s = s; o.since = now; o.n = 0; o.extra = 0; o.pause = false; const f = FLOOR[s]; for (let i = 0; i < Math.min(f, FLOORS.length); i++) if (!o.done[FLOORS[i]]) o.done[FLOORS[i]] = now; };

/* ---------- small helpers ---------- */
/* the same words twice in the same moment are said once: after a long sleep of the server two reminders can fall together */
const tell = (o, who, w, v = {}, now = 0) => { const last = o.msgs.filter(m => m.who === who).pop(); if (last && last.t === now && last.w === w && JSON.stringify(last.v) === JSON.stringify(v)) return; o.todo.push({ k: 'tell', who, w, v }); o.msgs.push({ t: now, who, w, v }); if (o.msgs.length > 60) o.msgs.shift(); };
const log = (o, now, by, k, v) => { o.log.push({ t: now, by, k, ...(v ? { v } : {}) }); if (o.log.length > 200) o.log.shift(); };
const problem = (o, k, now, v = {}) => { if (o.probs.some(p => p.open && p.k === k)) return; o.probs.push({ id: 'x' + (o.probs.length + 1), k, t: now, v, open: true }); tell(o, 'owner', 'w_' + k, { name: o.name }, now); };
const solved = (o, now, ks) => { for (const p of o.probs) if (p.open && ks.includes(p.k)) { p.open = false; p.did = 'self'; p.end = now; } };
const bill = (o, k, parts, now) => { const n = Object.values(parts).reduce((a, x) => a + x, 0), p = { id: 'p' + (o.pays.length + 1), k, n, parts, made: now, got: 0 }; o.pays.push(p); return p; };
export const openBill = o => o.pays.find(p => !p.got && !p.off) || null;
const sendBack = (o, p, n, now) => { if (n <= 0 || p.back) return 0; p.back = { n, made: now, got: 0 }; o.todo.push({ k: 'refund', pay: p.id, n }); return n; };
const paidOf = (o, k) => o.pays.filter(p => p.got && !p.back).reduce((a, p) => a + (p.parts[k] || 0), 0);
/* everything that was paid goes back. keep = parts that stay (the check fee when the visit was done) */
function allBack(o, now, keep = []) { let n = 0; for (const p of o.pays) if (p.got && !p.back) n += sendBack(o, p, p.n - keep.reduce((a, k) => a + (p.parts[k] || 0), 0), now); return n; }
function close(o, why, now, keep, sent = 0) {
  for (const p of o.pays) if (!p.got) p.off = true;
  const back = sent + (keep === 'all' ? 0 : allBack(o, now, keep || [])); solved(o, now, o.probs.map(p => p.k)); go(o, 'closed', now); o.why = why;
  tell(o, 'cust', back ? 'm_closed_back' : 'm_closed', { why, n: back }, now); if (o.firmOk) tell(o, 'firm', 'f_closed', { name: o.name }, now);
}

/* ---------- the price of this order ---------- */
export const bookOf = o => book(o.rule);
export const wantDeals = (o, now) => ({ fast: now <= (o.final ? o.final.fast : Infinity), amc: !!o.deals.amc, two: !!o.deals.two });
/* the price as it stands: before the site check the first price, after it the final one, after signing the signed one */
export function priceOf(o, now, deals = o.sign ? o.sign.deals : wantDeals(o, now)) {
  const b = bookOf(o), f = o.final; return price(b, f ? f.lift : o.lift, deals, f ? extraRows(o.rule, f.found) : []);
}
export const firstOf = (o, deals) => price(bookOf(o), o.lift, deals).total;
/* may this customer leave now and get the check fee back? */
export const freeLeave = (o, now) => { const d = wantDeals(o, now); return !!o.final && mayLeave(firstOf(o, d), priceOf(o, now, d).total, o.rule.leave); };
const amcOf = o => o.sign && o.sign.deals.amc ? withGst(o.rule.amc, o.rule.gst) : 0;
/* what the firm gets for each step: the cost of the lift in the same four parts, when the customer's part has come in */
const owe = (o, k, n, now) => { if (n > 0) o.owed.push({ id: 'd' + (o.owed.length + 1), k, n, t: now, paid: 0 }); };
const costParts = o => stages(cost(o.rule, o.final.lift, o.final.found), o.rule.pay).parts;
/* ours: what is left before GST, once the order is signed */
export const leftOf = o => o.final ? priceOf(o, 0, o.sign ? o.sign.deals : { fast: 1, amc: 0, two: 0 }).net - cost(o.rule, o.final.lift, o.final.found) - (o.rule.visit || 0) : 0;

/* ---------- a new order ---------- */
export function fresh(x, rule, now) {
  const o = {
    v: 1, id: x.id, keyh: x.keyh, made: now, lang: x.lang, lift: cleanLift(x.lift), deals: { amc: !!(x.deals && x.deals.amc), two: false }, name: x.name, phone: x.phone, addr: x.addr, gps: x.gps || null, slot: x.slot, moves: 0, cant: 0,
    plan: x.plan || '', twin: x.twin || '', from: x.from || '', code: x.code, pub: x.pub, near: x.near, quo: x.quo || null, firm: x.firm, tried: [x.firm], firmOk: 0, rule: structuredClone(rule), final: null, sign: null, draw: [], gov: {}, pays: [], owed: [], credit: 0, done: {}, probs: [], msgs: [], log: [], pics: [], todo: [], tries: 0
  };
  const parts = {}; if (rule.fee > 0) parts.fee = rule.fee; if (rule.tokenWhen === 'check' && rule.token > 0) parts.token = rule.token;
  log(o, now, 'cust', 'new');
  if (Object.keys(parts).length) { go(o, 'hold', now); bill(o, 'book', parts, now); } else booked(o, now);
  return o;
}
const booked = (o, now) => { go(o, 'ask', now); tell(o, 'cust', 'm_booked', { d: o.slot.d, p: o.slot.p }, now); tell(o, 'firm', 'f_new', { name: o.name, d: o.slot.d, p: o.slot.p }, now); };

/* the bill for part 1 to 4: the part, less what was paid before signing, less what a neighbour's order saved */
function part(o, i, now) {
  const st = stages(o.sign.total, o.rule.pay, o.sign.before), cut = Math.min(o.credit, st.due[i]); o.credit -= cut;
  const parts = { ['p' + (i + 1)]: st.due[i] - cut }; if (i === 3 && amcOf(o)) parts.amc = amcOf(o);
  const p = bill(o, 'p' + (i + 1), parts, now); if (!p.n) { p.got = now; p.ref = 'zero'; money(o, p, now); return; }
  go(o, 'pay' + (i + 1), now);
}
/* the money for a step has come in */
function money(o, p, now) {
  const nx = { p1: 'rails', p2: 'doors', p3: 'motor', p4: 'hand' };
  if (p.k === 'book') return booked(o, now);
  if (p.k === 'token') { go(o, 'draw', now); tell(o, 'firm', 'f_draw', { name: o.name }, now); return; }
  if (nx[p.k]) { const i = +p.k[1] - 1; owe(o, p.k, costParts(o)[i], now); go(o, nx[p.k], now); tell(o, 'firm', 'f_' + nx[p.k], { name: o.name }, now); if (p.k === 'p4') { solved(o, now, ['nopay']); tell(o, 'cust', 'm_code', {}, now); } }
}

/* ---------- what may be sent ---------- */
const text = (v, max, min = 1) => typeof v === 'string' && v.trim().length >= min && v.length <= max ? v.trim() : no('text');
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : no('number');
const pics = (o, e, where, min) => { const ids = Array.isArray(e.pics) ? [...new Set(e.pics)] : []; if (ids.length < min || ids.length > 8 || !ids.every(id => o.pics.some(p => p.id === id && p.at === where))) no('pics'); return ids; };
export const TESTS = ['load', 'power', 'door', 'gear', 'alarm'];

const FIRM = {
  take(o, e, now) { if (o.s !== 'ask') no('state'); go(o, 'set', now); o.firmOk = now; solved(o, now, ['silent']); tell(o, 'cust', 'm_taken', { d: o.slot.d, p: o.slot.p }, now); },
  /* the firm cannot come at that time, or not to that area at all */
  cannot(o, e, now) {
    if (o.s !== 'ask' && o.s !== 'set') no('state');
    if (e.why === 'area') return close(o, 'area', now);
    if (e.why !== 'time') no('why');
    o.cant++; o.firmOk = 0; go(o, 'time', now); tell(o, 'cust', 'm_time', {}, now); if (o.cant > 2) problem(o, 'novisit', now);
  },
  check(o, e, now) {
    if (o.s !== 'set') no('state');
    if (e.can === false) { if (!['permit', 'space', 'wish'].includes(e.why)) no('why'); owe(o, 'visit', o.rule.visit || 0, now); return close(o, 'no_' + e.why, now); }
    if (e.can !== true) no('can');
    const c = { w: int(e.w, 600, 6000), d: int(e.d, 600, 6000), pit: int(e.pit, 0, 4000), head: int(e.head, 1800, 9000) }, stops = int(e.stops, MINSTOPS, MAXSTOPS), cap = CAPS.includes(e.cap) ? e.cap : no('cap'), door = e.door === undefined ? doorOf(o.lift) : okDoor(e.door) ? e.door : no('door');
    const found = [...new Set(Array.isArray(e.found) ? e.found : [])]; if (!found.every(k => Object.hasOwn(o.rule.extra, k))) no('found');
    for (const [k, low] of [['pit', 1200], ['head', 3800]]) if (c[k] < low && !found.includes(k)) found.push(k);
    c.pics = pics(o, e, 'check', 2); c.power = e.power === true; c.near = e.near === true; c.t = now; o.chk = c;
    o.final = { lift: { ...o.lift, stops, cap, door, ...(o.lift.for === 'soc' ? { free: Math.min(o.lift.free, Math.max(0, o.lift.per * (stops - 1 + (o.lift.gf ? 1 : 0)) - 1)) } : {}) }, found: found.sort(), at: now, fast: now + o.rule.fastDays * DAY, end: now + o.rule.valid * DAY };
    owe(o, 'visit', o.rule.visit || 0, now); solved(o, now, ['novisit']); go(o, 'offer', now); tell(o, 'cust', 'm_offer', { n: priceOf(o, now).total }, now);
  },
  drawing(o, e, now) { if (o.s !== 'draw') no('state'); o.draw.push({ t: now, pics: pics(o, e, 'draw', 1) }); solved(o, now, ['late', 'drawing']); go(o, 'look', now); tell(o, 'cust', 'm_look', {}, now); },
  filed(o, e, now) { if (o.s !== 'file') no('state'); o.gov.filed = { no: text(e.no, 60, 3), t: now }; solved(o, now, ['late']); go(o, 'gov', now); tell(o, 'cust', 'm_filed', { no: o.gov.filed.no }, now); },
  permit(o, e, now) { if (o.s !== 'gov') no('state'); o.gov.perm = { no: text(e.no, 60, 3), t: now, pics: pics(o, e, 'gov', 1) }; solved(o, now, ['late']); tell(o, 'cust', 'm_permit', { no: o.gov.perm.no }, now); part(o, 0, now); },
  refused(o, e, now) { if (o.s !== 'gov') no('state'); o.gov.refused = { say: text(e.say, 300, 3), t: now }; o.pause = true; problem(o, 'refused', now, { say: o.gov.refused.say }); tell(o, 'cust', 'm_refused', {}, now); },
  fit(o, e, now) {
    const i = ['rails', 'doors', 'motor'].indexOf(o.s); if (i < 0) no('state'); const s = o.s; o.fit = { ...o.fit, [s]: { t: now, pics: pics(o, e, s, 2) } }; solved(o, now, ['late']); tell(o, 'cust', 'm_fit', { k: s }, now);
    if (i < 2) part(o, i + 1, now); else { go(o, 'tests', now); tell(o, 'firm', 'f_tests', { name: o.name }, now); }
  },
  tests(o, e, now) { if (o.s !== 'tests') no('state'); if (!e.ok || !TESTS.every(k => e.ok[k] === true)) no('tests'); o.tests = { t: now, pics: pics(o, e, 'tests', 1) }; solved(o, now, ['late']); go(o, 'lic', now); tell(o, 'cust', 'm_tests', {}, now); },
  licence(o, e, now) { if (o.s !== 'lic') no('state'); o.gov.lic = { no: text(e.no, 60, 3), t: now, pics: pics(o, e, 'lic', 1) }; solved(o, now, ['late']); tell(o, 'cust', 'm_lic', { no: o.gov.lic.no }, now); part(o, 3, now); },
  /* the engineer types the four numbers the customer reads out: so both were there when the key changed hands */
  hand(o, e, now) {
    if (o.s !== 'hand') no('state'); if (o.tries >= 5 && now < (o.lock || 0)) no('wait');
    if (String(e.code) !== o.code) { o.tries++; if (o.tries >= 5) { o.lock = now + 30 * MIN; } o.bad = true; return; }
    o.tries = 0; o.bad = false; solved(o, now, ['late']); go(o, 'done', now); o.done.key = now; o.plate = e.plate; tell(o, 'cust', 'm_done', {}, now); tell(o, 'owner', 'w_done', { name: o.name }, now);
  }
};
const CUST = {
  /* another time for the visit: until two hours before it, three times at most. The server has kept the new time already */
  move(o, e, now) {
    if (!['ask', 'set', 'time'].includes(o.s)) no('state'); if (o.s !== 'time' && now > slotStart(o.slot) - 2 * HOUR) no('late'); if (o.moves >= 5) no('often');
    o.slot = { d: e.slot.d, p: e.slot.p }; o.moves++; o.firmOk = 0; solved(o, now, ['novisit', 'silent']); go(o, 'ask', now); tell(o, 'firm', 'f_moved', { name: o.name, d: o.slot.d, p: o.slot.p }, now);
  },
  sign(o, e, now) {
    if (o.s !== 'offer') no('state'); if (now > o.final.end) no('ended');
    const name = text(e.name, 60, 2), deals = { fast: now <= o.final.fast, amc: e.amc === true, two: !!o.deals.two }; if (!e.want || e.hash !== e.want) no('changed'); if (!o.pics.some(p => p.id === e.pic && p.at === 'sign')) no('pics');
    const q = priceOf(o, now, deals), before = paidOf(o, 'fee') + paidOf(o, 'token');
    o.deals.amc = deals.amc; o.sign = { name, t: now, pic: e.pic, hash: e.hash, deals, total: q.total, before, text: e.text }; tell(o, 'cust', 'm_signed', { n: q.total }, now); tell(o, 'owner', 'w_signed', { name: o.name, n: q.total }, now); o.todo.push({ k: 'signed' });
    if (o.rule.tokenWhen === 'sign' && o.rule.token > 0) { bill(o, 'token', { token: Math.min(o.rule.token, q.total) }, now); o.sign.before += Math.min(o.rule.token, q.total); go(o, 'token', now); } else money(o, { k: 'token' }, now);
  },
  drawok(o, e, now) { if (o.s !== 'look') no('state'); o.draw[o.draw.length - 1].ok = now; solved(o, now, ['nopay']); go(o, 'file', now); tell(o, 'firm', 'f_file', { name: o.name }, now); },
  drawno(o, e, now) {
    if (o.s !== 'look') no('state'); o.draw[o.draw.length - 1].say = text(e.say, 300, 3); solved(o, now, ['nopay']); go(o, 'draw', now);
    if (o.draw.length > 2) { o.pause = true; problem(o, 'drawing', now, { say: o.draw[o.draw.length - 1].say }); } else tell(o, 'firm', 'f_change', { name: o.name, say: o.draw[o.draw.length - 1].say }, now);
  },
  /* stopping: before the visit everything goes back; after the final price by the rule; after signing the owner looks at it */
  stop(o, e, now) {
    if (['hold', 'ask', 'time'].includes(o.s)) return close(o, 'left', now);
    if (o.s === 'set') return close(o, 'left', now, now < at(o.slot.d, 8) ? [] : ['fee']);
    if (o.s === 'offer' || o.s === 'token') return close(o, 'left', now, freeLeave(o, now) ? [] : ['fee']);
    if (o.s === 'done' || o.s === 'closed') no('state');
    problem(o, 'quit', now, { say: e.say ? text(e.say, 300) : '', n: refundNow(o) }); tell(o, 'cust', 'm_quit', {}, now);
  },
  help(o, e, now) { const say = text(e.say, 500, 3); if (o.probs.filter(p => p.open && p.k === 'help').length) no('open'); problem(o, 'help', now, { say }); tell(o, 'cust', 'm_help', {}, now); }
};
/* if the order stops after signing: the parts whose material has not been fitted go back; check fee and token pay for the visit, drawings and papers */
export function refundNow(o) { const fitted = o.fit || {}; return o.pays.filter(p => p.got && !p.back && { p1: !fitted.rails, p2: !fitted.doors, p3: !fitted.motor, p4: true }[p.k]).reduce((a, p) => a + p.n, 0); }
const partsBack = (o, now) => { const fitted = o.fit || {}; let n = 0; for (const p of o.pays) if (p.got && !p.back && { p1: !fitted.rails, p2: !fitted.doors, p3: !fitted.motor, p4: true }[p.k]) n += sendBack(o, p, p.n, now); return n; };

/* the two buttons of the owner for each kind of problem */
const PICK = {
  silent: [(o, now) => { go(o, 'ask', now); tell(o, 'firm', 'f_new', { name: o.name, d: o.slot.d, p: o.slot.p }, now); }, (o, now) => close(o, 'nofirm', now)],
  novisit: [(o, now) => { o.firmOk = 0; go(o, 'time', now); tell(o, 'cust', 'm_time', {}, now); }, (o, now) => close(o, 'nofirm', now)],
  late: [(o, now) => { o.extra = addWork(now, 24); tell(o, 'firm', 'f_late', { name: o.name }, now); }, 'mine'],
  nopay: [(o, now) => { o.extra = now + 10 * DAY; tell(o, 'cust', 'm_wait', {}, now); }, (o, now) => close(o, 'nopay', now, 'all')],
  drawing: [(o, now) => { go(o, 'draw', now); tell(o, 'firm', 'f_change', { name: o.name, say: o.draw[o.draw.length - 1].say || '' }, now); }, (o, now) => close(o, 'drawing', now, ['fee'])],
  refused: [(o, now) => { go(o, 'file', now); tell(o, 'firm', 'f_file', { name: o.name }, now); }, (o, now) => close(o, 'refused', now, ['fee'])],
  quit: [(o, now) => close(o, 'left', now, 'all', partsBack(o, now)), 'mine'],
  odd: [(o, now, p) => { const x = o.odd.find(q => q.ref === p.v.ref); x.back = { n: x.n, made: now }; o.todo.push({ k: 'refund', ref: x.ref, n: x.n }); }, (o, now, p) => { const x = o.odd.find(q => q.ref === p.v.ref); x.kept = now; o.credit += x.n; }],
  help: [(o, now, p) => { tell(o, 'firm', 'f_help', { name: o.name, say: p.v.say }, now); tell(o, 'cust', 'm_helpfirm', {}, now); }, (o, now) => { tell(o, 'cust', 'm_helped', {}, now); }]
};
const OWNER = {
  pick(o, e, now) {
    const p = o.probs.find(x => x.id === e.id); if (!p || !p.open) no('gone'); const f = PICK[p.k][e.b === 0 ? 0 : e.b === 1 ? 1 : no('pick')];
    if (f === 'mine') { p.mine = now; o.pause = true; tell(o, 'cust', 'm_call', {}, now); return; }
    p.open = false; p.did = e.b; p.end = now; o.pause = false; f(o, now, p);
  },
  /* after a talk on the phone the order goes on */
  goon(o, e, now) { const p = o.probs.find(x => x.id === e.id && x.open && x.mine); if (!p) no('gone'); p.open = false; p.did = 'talk'; p.end = now; o.pause = false; o.extra = addWork(now, 24); },
  settle(o, e, now) { const d = o.owed.find(x => x.id === e.id && !x.paid); if (!d) no('gone'); d.paid = now; }
};
const BANK = {
  paid(o, e, now) {
    const p = o.pays.find(x => x.id === e.pay), seen = o.pays.some(x => x.ref === e.ref) || (o.odd || []).some(x => x.ref === e.ref); if (seen) return false;       // the same message twice changes nothing
    if (!p || p.got || p.off && o.s === 'closed' && o.why !== 'expired' || e.n !== p.n) { o.odd = [...(o.odd || []), { ref: e.ref, n: e.n, t: now, pay: e.pay }]; if (o.s === 'closed' || !p) { o.odd[o.odd.length - 1].back = { n: e.n, made: now }; o.todo.push({ k: 'refund', ref: e.ref, n: e.n }); tell(o, 'cust', 'm_back', { n: e.n }, now); } else problem(o, 'odd', now, { ref: e.ref, n: e.n, want: p.got ? 0 : p.n }); return; }
    p.got = now; p.ref = e.ref; p.off = false; solved(o, now, ['nopay']);
    if (o.s === 'closed') { o.why = ''; if (e.slot) { o.slot = e.slot; } }                                           // paid after the 15 minutes: the server has found a new time
    tell(o, 'cust', 'm_got', { n: p.n }, now); money(o, p, now);
  },
  backed(o, e, now) { const p = o.pays.find(x => x.id === e.pay && x.back) || (o.odd || []).find(x => x.ref === e.pay && x.back); if (!p || p.back.got) return false; p.back.got = now; p.back.ref = e.ref; tell(o, 'cust', 'm_back', { n: p.back.n }, now); }
};
const SYS = {
  /* this customer came through a neighbour's link, the engineer saw it is the same lane, and the neighbour has signed: the server checked all three */
  two(o) { if (o.s !== 'offer' || !o.twin || !o.chk.near || o.deals.two) return false; o.deals.two = true; },
  /* the neighbour's order was signed too: both get the price cut. It comes off the next part, or goes back if everything is paid */
  twin(o, e, now) {
    if (!o.sign || o.deals.two || ['done', 'closed'].includes(o.s) || now > o.sign.t + o.rule.twoDays * DAY) return false;
    const cut = priceOf(o, now).total - priceOf(o, now, { ...o.sign.deals, two: true }).total; o.deals.two = true; o.twinCut = cut; tell(o, 'cust', 'm_twin', { n: cut }, now);
    if (['pay4', 'hand'].includes(o.s)) { const p = [...o.pays].reverse().find(x => x.got && !x.back && x.n > cut); if (p) sendBack(o, p, cut, now); } else o.credit += cut;
  },
  tick(o, e, now) {
    for (let i = 0; i < 12; i++) {
      const due = dueAt(o); if (due <= 1 || due > now) return i > 0;
      const list = CLOCK[o.s], what = o.extra ? list[list.length - 1][1] : list[o.n][1]; if (o.extra) o.extra = 0; else o.n++;
      if (what === 'silent' && e.next) { o.firm = e.next; o.tried.push(e.next); go(o, 'ask', now); tell(o, 'firm', 'f_new', { name: o.name, d: o.slot.d, p: o.slot.p }, now); return; }          // another licensed firm gets the job
      if (what === 'firm') tell(o, 'firm', 'f_remind', { name: o.name, s: o.s }, now);
      else if (what === 'cust') tell(o, 'cust', 'm_remind', { s: o.s }, now);
      else if (what === 'today') { tell(o, 'cust', 'm_today', { p: o.slot.p }, now); tell(o, 'firm', 'f_today', { name: o.name, p: o.slot.p }, now); }
      else if (what === 'fast') tell(o, 'cust', 'm_fast', { n: priceOf(o, now).stepTotal, d: dayOf(o.final.fast) }, now);
      else if (what === 'fastend') { /* the lower price for quick signing has ended; the page shows it */ }
      else if (what === 'expire') { for (const p of o.pays) p.off = true; go(o, 'closed', now); o.why = 'expired'; }
      else if (what === 'giveup') close(o, o.s === 'time' ? 'notime' : 'ended', now, o.s === 'time' ? [] : freeLeave(o, now) ? [] : ['fee']);
      else if (what === 'forget') { forget(o, now); return; }
      else { if (what === 'silent' || what === 'novisit' || what === 'late') tell(o, 'firm', 'f_remind', { name: o.name, s: o.s }, now); problem(o, what, now, { s: o.s }); return; }
    }
  }
};
/* 90 days after the end nothing personal is kept: the numbers stay for the books, the person does not */
export function forget(o, now) { if (o.gone) return false; o.gone = now; for (const k of ['name', 'phone', 'addr']) o[k] = ''; o.gps = null; if (o.sign) o.sign.name = ''; for (const m of o.msgs) if (m.v) delete m.v.name; for (const p of o.probs) p.v = {}; o.log = []; o.todo.push({ k: 'forget' }); }

const ROLE = { firm: FIRM, cust: CUST, owner: OWNER, bank: BANK, sys: SYS };
export function step(o, role, e, now) {
  const f = Object.hasOwn(ROLE, role) && Object.hasOwn(ROLE[role], e.k) ? ROLE[role][e.k] : no('what'); if (o.gone && e.k !== 'tick') no('gone');
  const n = structuredClone(o); if (f(n, e, now) === false) return o; if (e.k !== 'tick') log(n, now, role, e.k); return n;
}

/* ---------- who sees what ---------- */
const picsOf = o => o.pics.filter(p => p.at !== 'sign').map(p => ({ id: p.id, at: p.at }));
/* working days of fitting after the first part is paid: rails, doors, motor, tests */
export const FITDAYS = 14 + 10 + 10 + 3;
/* by when the firm should be ready with this step */
export const target = o => WHO[o.s] === 'firm' ? o.s === 'set' ? slotEnd(o.slot) : CLOCK[o.s][0][0](o) : 0;
export function forCustomer(o, now) {
  const p = openBill(o), q = priceOf(o, now), d = o.sign ? o.sign.deals : wantDeals(o, now), b = bookOf(o), st = o.sign ? stages(o.sign.total, o.rule.pay, o.sign.before) : null;
  return {
    id: o.id, lang: o.lang, name: o.name, addr: o.addr, phone: o.phone, made: o.made, s: o.s, why: o.why || '', who: o.pause ? 'us' : WHO[o.s], floor: FLOOR[o.s], since: o.since, by: target(o), lift: o.final ? o.final.lift : o.lift, asked: o.lift, slot: o.slot, moves: o.moves, pub: o.pub, near: o.near, book: b, extra: o.final ? extraRows(o.rule, o.final.found) : [], firmOk: !!o.firmOk, plan: o.plan, quo: o.quo || null, floors: FLOORS.map(k => ({ k, t: o.done[k] || 0 })),
    price: { first: firstOf(o, d), now: q.total, rows: q.rows, step: q.stepTotal, deals: d, two: !!o.deals.two, twinCut: o.twinCut || 0, free: freeLeave(o, now), found: o.final ? o.final.found : [], at: o.final ? o.final.at : 0, fast: o.final ? o.final.fast : 0, end: o.final ? o.final.end : 0, without: q.fullTotal, amc: withGst(b.amc, b.gst), visits: b.visits, leave: b.leave },
    chk: o.chk ? { w: o.chk.w, d: o.chk.d, pit: o.chk.pit, head: o.chk.head, power: o.chk.power } : null, pay: p ? { id: p.id, k: p.k, n: p.n, parts: p.parts } : null,
    money: o.pays.filter(x => !x.off).map(x => ({ id: x.id, k: x.k, n: x.n, parts: x.parts, got: x.got, back: x.back ? { n: x.back.n, got: x.back.got } : null })), next: st ? st.due.map((n, i) => ({ k: 'p' + (i + 1), n, amc: i === 3 ? amcOf(o) : 0 })).filter(x => !o.pays.some(y => y.k === x.k && !y.off)) : [], credit: o.credit,
    total: o.sign ? o.sign.total - (o.twinCut || 0) : 0, signed: o.sign ? { t: o.sign.t, name: o.sign.name, hash: o.sign.hash } : null, draw: o.draw.map(x => ({ t: x.t, pics: x.pics, ok: x.ok || 0, say: x.say || '' })), gov: { filed: o.gov.filed || null, perm: o.gov.perm || null, lic: o.gov.lic || null }, fit: o.fit || {}, tests: o.tests || null, pics: picsOf(o),
    code: o.s === 'hand' ? o.code : '', plate: o.plate || '', quit: o.probs.some(x => x.open && x.k === 'quit'), help: o.probs.some(x => x.open && x.k === 'help'), msgs: o.msgs.filter(m => m.who === 'cust').slice(-12), warranty: o.rule.warranty
  };
}
export function forFirm(o, now) {
  return {
    id: o.id, name: o.name, phone: o.phone, addr: o.addr, gps: o.gps, lang: o.lang, s: o.s, who: o.pause ? 'us' : WHO[o.s], floor: FLOOR[o.s], since: o.since, by: target(o), slot: o.slot, lift: o.final ? o.final.lift : o.lift, chk: o.chk || null, found: o.final ? o.final.found : [], extras: Object.keys(o.rule.extra).filter(k => k !== 'pit' && k !== 'head'), twin: !!o.twin,
    draw: o.draw, gov: o.gov, fit: o.fit || {}, tests: o.tests || null, pics: picsOf(o), help: o.msgs.filter(m => m.who === 'firm' && m.w === 'f_help').slice(-1)[0] || null, got: o.owed.reduce((a, d) => a + d.n, 0), paid: o.owed.filter(d => d.paid).reduce((a, d) => a + d.n, 0), msgs: o.msgs.filter(m => m.who === 'firm').slice(-6), late: !!target(o) && now > target(o)
  };
}
export function forOwner(o, now) {
  return {
    id: o.id, name: o.name, phone: o.phone, addr: o.addr, quo: o.quo || null, made: o.made, s: o.s, why: o.why || '', who: o.pause ? 'us' : WHO[o.s], floor: FLOOR[o.s], since: o.since, lift: o.final ? o.final.lift : o.lift, slot: o.slot, first: firstOf(o, wantDeals(o, now)), total: o.sign ? o.sign.total - (o.twinCut || 0) : priceOf(o, now).total, left: leftOf(o), signed: o.sign ? o.sign.t : 0,
    got: o.pays.filter(p => p.got).reduce((a, p) => a + p.n - (p.back ? p.back.n : 0), 0), owed: o.owed, probs: o.probs.filter(p => p.open).map(p => ({ id: p.id, k: p.k, t: p.t, v: p.v, mine: p.mine || 0 })), taps: o.log.filter(l => l.by === 'owner' && l.k !== 'settle').length, msgs: o.msgs.slice(-20)
  };
}
