/* core.mjs: the order server. handle(request, env, store) → answer.
   The same file runs on Supabase, on Cloudflare, in the tests and in the page that plays one whole order by itself.
   env: { MODE: 'live' or anything else for practice, SITE, bank (live), now (tests: a fast clock), tell(order, who, word, values), later(promise), net (tests: the way out), wa (the keys for WhatsApp, see wa.mjs) }
   Rules it keeps: an order opens only with its own secret key (kept here only as a fingerprint) · a payment counts only with the bank's signature ·
   costs and profit go to nobody but the owner · whoever writes second must read again · what must happen outside is kept in the order until it is done. */
import { LIFT, CABINS, badLift, cleanLift, flatNames, price, quoteEnd, quoteHolds } from '../../my-lift/engine.js';
import { cleanLaw } from '../../my-lift/law.js';
import { doorOf } from '../../my-lift/doorway.js';
import { paperFor, paperText, print256 } from '../../my-lift/paper.js';
import { SAMPLE, book, change as setRules } from './costs.mjs';
import * as F from './flow.mjs';
import { practiceBank, same } from './pay.mjs';
import { ring, ringKeys, doorOk } from './ring.mjs';
import * as WA from './wa.mjs';

export const VERSION = '1', KEEP = 30;          // practice orders are deleted 30 days after their last step
const { No, DAY, HOUR, MIN } = F, no = (c, more) => { throw Object.assign(new No(c), { more }); };
const LET = 'abcdefghjkmnpqrstuvwxyz23456789';
export const rnd = n => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n))) if (b < 248 && s.length < n) s += LET[b % 31]; return s; };
const digits = n => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n))) if (b < 250 && s.length < n) s += b % 10; return s; };
const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' };
const J = (status, o) => new Response(JSON.stringify(o), { status, headers: HEAD });
const STATUS = { key: 403, who: 403, sig: 401, login: 401, pin: 401, claim: 401, lock: 429, slow: 429, none: 404, path: 404, big: 413, slot: 409, busy: 409, state: 409, changed: 409, full: 409, stopped: 409, setup: 409, code: 409, taken: 409, gone: 410, over: 410, off: 409 };

/* ---------- checking what comes in ---------- */
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : no('body');
const clean = (v, max, min = 1) => { const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim() : ''; return s.length >= min && s.length <= max ? s : no('text'); };
export function phone10(v) { let d = String(v ?? '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return /^[6-9]\d{9}$/.test(d) ? d : no('phone'); }
/* the company's GST number, as it stands on the quotation */
const gstin = v => { const s = String(v).replace(/\s/g, '').toUpperCase(); return /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[\dA-Z]$/.test(s) ? s : no('gstin'); };
const place = g => g && Number.isFinite(g.lat) && Number.isFinite(g.lng) && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180 ? { lat: +g.lat.toFixed(6), lng: +g.lng.toFixed(6) } : null;
const langOf = l => ['en', 'hi', 'mr'].includes(l) ? l : 'mr';
const code = (v, n = 40) => typeof v === 'string' && new RegExp(`^[a-z0-9]{1,${n}}$`).test(v) ? v : '';
const pick = (o, ks) => Object.fromEntries(ks.filter(k => Object.hasOwn(o, k)).map(k => [k, o[k]]));

/* ---------- what every answer needs ---------- */
const keysOf = new WeakMap(), swept = new WeakMap();
async function ctx(req, env, store) {
  let sys = keysOf.get(store); if (!sys) { await store.put('sys', 'keys', { hook: rnd(40), salt: rnd(24) }, 0); sys = (await store.get('sys', 'keys')).d; keysOf.set(store, sys); }
  const live = env.MODE === 'live', ip = req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'x';
  return { env, store, sys, live, ip, now: (env.now || Date.now)(), bank: live ? env.bank : practiceBank(sys.hook), site: env.SITE || '' };
}
/* counts per address and day; the address itself is never kept, only a fingerprint that changes every day */
async function limit(x, what, max, per = 'day') {
  const d = F.dayOf(x.now), who = (await print256(x.ip + d + x.sys.salt)).slice(0, 16), slot = per === 'hour' ? Math.floor(x.now / HOUR) : '';
  if (await x.store.add(`l:${d}:${what}${slot}:${who}`) > max) no('slow');
}
const phoneId = async (x, a) => typeof a === 'string' && /^[a-z0-9]{8,32}$/.test(a) ? (await print256(a + x.sys.salt)).slice(0, 20) : no('a');
/* settings that were saved before the doors had prices get the sample ones; everything the owner has set stays */
const whole = d => d.cost.door ? d : { ...d, cost: { ...d.cost, door: structuredClone(SAMPLE.cost.door) } };
async function rules(x) { let r = await x.store.get('cfg', 'main'); if (!r) { await x.store.put('cfg', 'main', { ...SAMPLE, maxOpen: x.live ? SAMPLE.maxOpen : 50, seller: { name: x.live ? '' : 'ALL INDIA ELEVATORS COMPANY (practice)', care: '' } }, 0); r = await x.store.get('cfg', 'main'); } return whole(r.d); }
/* a quotation is a promise: its price stays true to its last day, whatever the owner changes meanwhile. So price rules that were replaced are kept as long as a paper with them can still be good.
   n = when they were replaced: the rules of a moment are the first ones that were replaced after it, or else those of today */
const RATES = ['cost', 'extra', 'gst', 'first', 'low', 'pay', 'warranty', 'amc', 'visits', 'valid', 'fastDays', 'civil', 'shaft'], rates = d => JSON.stringify(RATES.map(k => d[k]));
async function keepRates(x, r) {
  const d = whole(r.d), id = String(r.v), was = await x.store.get('rates', id); await x.store.put('rates', id, { ...pick(d, RATES), sample: !!d.sample }, was ? was.v : 0, { n: x.now });
  for (const q of await x.store.list('rates', { upto: x.now - (d.valid + 2) * DAY })) await x.store.del('rates', q.id);
}
async function ratesOf(x, at, c) { const [r] = await x.store.list('rates', { from: at + 1, max: 1 }), q = r ? { ...c, ...r.d } : c; return { q, until: quoteEnd(at, q.valid), ok: quoteHolds(at, q.valid, x.now) && !(x.live && q.sample) && !(asksOn(c) && q.sample && !c.sample) }; }
/* every answer with prices carries a seal of its moment. A quotation without it does not count: nobody can say "I had one last week", when prices were lower, and be believed */
const sealOf = async (x, at) => (await print256(`${x.sys.hook}:quo:${at}`)).slice(0, 8);
/* the rules for a new order. Whoever comes with a quotation gets its price, or that of today when it is lower */
async function promised(x, b, lift, c) {
  b = b && typeof b === 'object' ? b : {}; const no1 = code(b.no, 4), w = no1.length === 4 && Number.isInteger(b.at) && same(String(b.seal || ''), await sealOf(x, b.at)) ? await ratesOf(x, b.at, c) : null; if (!w || !w.ok) return { rule: c, quo: null }; const q = w.q;
  const sum = r => price(book(r), lift).total; return { rule: sum(q) < sum(c) ? { ...c, ...pick(q, RATES) } : c, quo: { at: b.at, no: no1 } };
}
/* real enquiries: the customer writes name and number, the owner calls. On only when the owner has switched it on with a phone number. What the customer's page needs to know about it: whom to call, and whether the prices are still estimates */
const asksOn = c => !!(c.ask && c.ask.on && c.ask.tel), asking = (c, rough = c.sample) => asksOn(c) ? { tel: c.ask.tel, wa: c.ask.wa || c.ask.tel, rough: !!rough, short: true, ...(c.wa && c.wa.on ? { auto: true } : {}) } : null;
/* the name of a firm that is only a sample is never shown to a real customer */
const firmSeen = (f, c) => asksOn(c) && /^SAMPLE/.test(f.lic || '') ? { name: '', lic: '' } : { name: f.name || '', lic: f.lic || '' };
async function firms(x) {
  let l = await x.store.list('firm'); if (!l.length && !x.live) { await x.store.put('firm', 'f1', { id: 'f1', name: 'Sample Lifts (practice)', lic: 'SAMPLE-0001', phone: '', on: true, cap: 20, keyh: '' }, 0); l = await x.store.list('firm'); }
  return l.map(r => r.d);
}
const ready = (x, c, fs) => [['firm', fs.some(f => f.on && f.lic && f.phone && !/^SAMPLE/.test(f.lic))], ['costs', !c.sample], ['bank', !!(x.live && x.bank)], ['seller', !!(c.seller && c.seller.name && c.seller.care)], ['terms', !!c.terms], ['esign', !!c.esign], ['site', !!(x.live && x.site)]].map(([k, ok]) => ({ k, ok }));
/* why no new order can come in now, or '' */
async function shut(x, c, fs) { if (!c.open) return 'stopped'; if (x.live && ready(x, c, fs).some(r => !r.ok)) return 'setup'; if (!fs.some(f => f.on)) return 'setup'; return await x.store.count('order', 'open') >= c.maxOpen ? 'full' : ''; }

/* ---------- the engineer's times: one doc for each half day and engineer ---------- */
const slotId = (f, s, i) => `${f}.${s.d}.${s.p}.${i}`;
async function freeSlots(x, f) {
  const n = {}; for (const r of await x.store.list('slot', { a: f.id, from: x.now - DAY })) { const [, d, p] = r.id.split('.'); n[d + p] = (n[d + p] || 0) + 1; }
  return F.workDays(x.now).map(d => ({ d, am: (n[d + 'am'] || 0) < (f.cap || 1), pm: (n[d + 'pm'] || 0) < (f.cap || 1) }));
}
async function takeSlot(x, f, s, id) {
  if (!s || !Object.hasOwn(F.PARTS, s.p) || !F.workDays(x.now).includes(s.d)) no('slot');
  for (let i = 0; i < (f.cap || 1); i++) { const k = slotId(f.id, s, i); if (await x.store.put('slot', k, { o: id }, 0, { a: f.id, n: F.slotStart(s) })) return { d: s.d, p: s.p }; const r = await x.store.get('slot', k); if (r && r.d.o === id) return { d: s.d, p: s.p }; }
  no('slot');
}
async function dropSlot(x, f, s, id) { for (let i = 0; i < 20; i++) { const k = slotId(f, s, i), r = await x.store.get('slot', k); if (r && r.d.o === id) await x.store.del('slot', k); if (!r && i > 2) return; } }
async function anySlot(x, o) {
  const f = (await firms(x)).find(q => q.id === o.firm), days = await freeSlots(x, f), all = [o.slot, ...days.flatMap(q => [{ d: q.d, p: 'am' }, { d: q.d, p: 'pm' }])];
  for (const s of all) { try { return await takeSlot(x, f, s, o.id); } catch (e) { if (!(e instanceof No)) throw e; } } return o.slot;
}

/* ---------- one step of one order ---------- */
const put = (x, o, v) => x.store.put('order', o.id, o, v, { a: o.s === 'closed' || o.s === 'done' ? 'end' : 'open', n: F.dueAt(o) });
async function act(x, id, role, e) {
  for (let i = 0; i < 12; i++) {
    const r = await x.store.get('order', id); if (!r) no('none');
    const n = F.step(r.d, role, typeof e === 'function' ? await e(r.d) : e, x.now); if (n === r.d) return n;
    if (!await put(x, n, r.v)) continue;
    if (n.firm !== r.d.firm || n.slot.d !== r.d.slot.d || n.slot.p !== r.d.slot.p || n.s === 'closed' && r.d.s !== 'closed') await dropSlot(x, r.d.firm, r.d.slot, id);
    return drain(x, id);
  }
  no('busy');
}
/* does what is written in todo, then crosses it out. If the machine stops in between, the next visit does it again: better twice than never, and a refund is recognised by its number. */
async function drain(x, id) {
  for (let i = 0; i < 12; i++) {
    const r = await x.store.get('order', id); if (!r) return null; if (!r.d.todo.length) return r.d;
    const then = [], whom = new Set(); for (const j of r.d.todo) { if (j.k === 'tell') for (const a of BELL[j.who](r.d)) whom.add(a); const f = await perform(x, r.d, j); if (f) then.push(f); }
    if (!await put(x, { ...r.d, todo: [] }, r.v)) continue;
    await bells(x, [...whom]); for (const f of then) await f();
  }
  return (await x.store.get('order', id)).d;
}
const BELL = { cust: o => ['o.' + o.id], firm: o => ['f.' + o.firm, 'fo.' + o.id], owner: () => ['w'] };
async function bells(x, whom) { if (!whom.length) return; const p = ring(x.store, whom, { net: x.env.net, ...(x.site ? { sub: x.site } : {}) }).catch(e => console.error('ring', e && e.message)); if (x.env.later) x.env.later(p); else await p; }
async function perform(x, o, j) {
  if (j.k === 'tell') { if (x.env.tell) await x.env.tell(o, j.who, j.w, j.v, x); }
  if (j.k === 'refund') { const m = await x.bank.refund(o, j); if (m) return () => hook(x, m.raw, m.headers); }
  if (j.k === 'signed' && o.twin && o.sign.deals.two) return () => act(x, o.twin, 'sys', { k: 'twin' }).catch(e => { if (!(e instanceof No)) throw e; });
  if (j.k === 'forget') await x.store.blobDel(o.id);
}
/* the bank's message. Money for an order nobody knows is put on the owner's list instead of being lost. */
async function hook(x, raw, headers) {
  const list = x.bank ? await x.bank.read(raw, headers) : null; if (!list) no('sig');
  for (const m of list) {
    const r = m.order ? await x.store.get('order', m.order) : null;
    if (!r || r.d.gone) { if (m.type === 'paid') await x.store.put('odd', String(m.ref), { ...m, t: x.now }, 0); continue; }
    if (m.type === 'back') await act(x, m.order, 'bank', { k: 'backed', pay: m.pay, ref: m.ref });
    if (m.type === 'paid') await act(x, m.order, 'bank', async o => ({ k: 'paid', pay: m.pay, n: m.n, ref: m.ref, slot: o.s === 'closed' && o.why === 'expired' ? await anySlot(x, o) : null }));
  }
  return { ok: true };
}
/* everything of this order whose time has come */
async function run(x, id) {
  for (let i = 0; i < 40; i++) {
    const r = await x.store.get('order', id); if (!r) return null; const due = F.dueAt(r.d); if (!due || due > x.now) return r.d;
    if (r.d.todo.length) await drain(x, id); else await act(x, id, 'sys', async o => ({ k: 'tick', next: o.s === 'ask' ? await other(x, o) : '' }));
  }
  return (await x.store.get('order', id)).d;
}
/* another licensed firm that has not been asked yet and is free at that time */
async function other(x, o) { for (const f of await firms(x)) if (f.on && !o.tried.includes(f.id)) { try { await takeSlot(x, f, o.slot, o.id); return f.id; } catch (e) { if (!(e instanceof No)) throw e; } } return ''; }
export async function sweep(x) {
  for (const r of await x.store.list('order', { from: 1, upto: x.now, max: 25 })) try { await run(x, r.id); } catch (e) { console.error('order', r.id, e && e.message); }
  if (await x.store.add('sweep:' + Math.floor(x.now / HOUR)) !== 1) return;
  await x.store.drop('l:', 'l:' + F.dayOf(x.now)); await x.store.drop('sweep:', 'sweep:' + Math.floor(x.now / HOUR)); await x.store.drop('step:', 'step:' + F.dayOf(x.now - 60 * DAY));
  for (const r of await x.store.list('slot', { upto: x.now - DAY, max: 200 })) await x.store.del('slot', r.id);
  for (const k of ['plan', 'fam', 'board']) for (const r of await x.store.list(k, { upto: x.now, max: 200 })) await x.store.del(k, r.id);
  await askSweep(x);
  for (const r of await x.store.list('bell', { upto: x.now - 200 * DAY, max: 200 })) await x.store.del('bell', r.id);
  if (!x.live) for (const r of await x.store.list('order')) if (r.d.since < x.now - KEEP * DAY) { await x.store.blobDel(r.id); for (const [k, i] of [['pub', r.d.pub], ['near', r.d.near], ['plate', r.d.plate], ['order', r.id]]) if (i) await x.store.del(k, i); }
}

/* ---------- who is asking ---------- */
async function mine(x, id, k) {
  const r = await x.store.get('order', String(id || '')); if (r && typeof k === 'string' && k.length <= 60 && same(r.d.keyh, await print256(k))) { if (r.d.gone) no('gone'); return r.d; }
  await limit(x, 'badkey', 60, 'hour'); no(r ? 'key' : 'none');
}
/* the firm: its own private link "f1.key". In practice the order's own key may play the firm: "o.order.key" */
async function firmOf(x, k) {
  const [a, b, c] = String(k || '').split('.');
  if (a === 'o' && !x.live) { const o = await mine(x, b, c); return { firm: (await firms(x)).find(f => f.id === o.firm), only: o.id }; }
  const f = (await firms(x)).find(q => q.id === a); if (f && f.keyh && b && same(f.keyh, await print256(b))) return { firm: f, only: '' };
  await limit(x, 'badkey', 60, 'hour'); no('key');
}
async function owner(x, s) {
  const r = await x.store.get('owner', 'main'); if (!r || typeof s !== 'string' || !s) no('login'); const h = await print256(s);
  if (!(r.d.sess || []).some(q => q.until > x.now && same(q.h, h))) { await limit(x, 'badkey', 60, 'hour'); no('login'); } return r;
}

/* ---------- the pages of the customer ---------- */
async function view(x, o) { const f = (await firms(x)).find(q => q.id === o.firm) || {}, c = await rules(x); return { ...F.forCustomer(o, x.now), firm: { name: f.name || '', lic: f.lic || '', phone: f.phone || '' }, seller: c.seller, practice: !x.live, days: F.FITDAYS, now: x.now }; }
/* the neighbour's order must be alive and signed, and not too long ago */
async function twinOk(x, id) { const r = id && await x.store.get('order', id); return !!(r && r.d.sign && !r.d.gone && r.d.s !== 'closed' && x.now <= r.d.sign.t + r.d.rule.twoDays * DAY); }
async function look(x, id) { let o = await run(x, id); if (o.s === 'offer' && o.twin && o.chk.near && !o.deals.two && await twinOk(x, o.twin)) o = await act(x, id, 'sys', { k: 'two' }); return o; }

async function newOrder(x, b) {
  const c = await rules(x), fs = await firms(x), why = await shut(x, c, fs); if (why) no(why); await limit(x, 'order', x.live ? 8 : 40);
  const lift = { ...LIFT, ...pick(obj(b.lift), Object.keys(LIFT)) }, bad = badLift(lift); if (bad) no('lift');
  const name = clean(b.name, 60, 2), phone = phone10(b.phone), addr = clean(b.addr, 200, 5), f = fs.find(q => q.on), id = rnd(10), k = rnd(24);
  const near = code(b.near, 16) && await x.store.get('near', b.near), way = await promised(x, b.quo, lift, c), slot = await takeSlot(x, f, b.slot, id);
  const o = F.fresh({ id, keyh: await print256(k), lang: langOf(b.lang), lift, deals: { amc: !!(b.deals && b.deals.amc === true) }, name, phone, addr, gps: place(b.gps), slot, plan: code(b.plan, 16), twin: near ? near.d.o : '', from: code(b.r, 16), firm: f.id, code: digits(4), pub: rnd(10), near: rnd(10), quo: way.quo }, way.rule, x.now);
  if (!await put(x, o, 0)) no('busy'); await x.store.put('pub', o.pub, { o: id }, 0); await x.store.put('near', o.near, { o: id }, 0); await x.store.add('orders:' + F.dayOf(x.now));
  return { id, k, order: await view(x, await drain(x, id)) };
}
const CUST = ['move', 'sign', 'drawok', 'drawno', 'stop', 'help', 'pay'];
async function orderDo(x, id, b) {
  const o = await mine(x, id, b.k), e = obj(b.e); if (!CUST.includes(e.k)) no('what'); await run(x, id);
  if (e.k === 'pay') {                                  // where to pay. In practice the bank says "paid" at once
    const q = await x.store.get('order', id), p = F.openBill(q.d); if (!p) no('state'); const bill = await x.bank.bill(q.d, p);
    if (bill.kind !== 'practice') return { bill, order: await view(x, q.d) };
    const m = await x.bank.message({ type: 'paid', order: id, pay: p.id, n: p.n, ref: 'prac_' + id + '_' + p.id }); await hook(x, m.raw, m.headers);
  } else if (e.k === 'move') {
    const f = (await firms(x)).find(q => q.id === o.firm), s = await takeSlot(x, f, e.slot, id); try { await act(x, id, 'cust', { k: 'move', slot: s }); } catch (err) { if (s.d !== o.slot.d || s.p !== o.slot.p) await dropSlot(x, o.firm, s, id); throw err; }
  } else if (e.k === 'sign') {
    await look(x, id); const lang = langOf(e.lang);
    await act(x, id, 'cust', async q => { const text = paperText(paperFor(await view(x, q), e.amc === true), lang); return { k: 'sign', name: clean(e.name, 60, 2), pic: e.pic, amc: e.amc === true, hash: String(e.hash), want: await print256(text), text }; });
  } else await act(x, id, 'cust', { k: e.k, ...(e.say === undefined ? {} : { say: clean(e.say, 500) }) });
  return { order: await view(x, await look(x, id)) };
}
const FIRM = { take: [], cannot: ['why'], check: ['can', 'why', 'w', 'd', 'pit', 'head', 'stops', 'cap', 'door', 'found', 'pics', 'power', 'near'], drawing: ['pics'], filed: ['no'], permit: ['no', 'pics'], refused: ['say'], fit: ['pics'], tests: ['ok', 'pics'], licence: ['no', 'pics'], hand: ['code'] };
async function firmDo(x, w, id, e) {
  const r = await x.store.get('order', String(id || '')); if (!r || w.only && w.only !== id || r.d.firm !== w.firm.id) no('none'); obj(e); if (!Object.hasOwn(FIRM, e.k)) no('what');
  await run(x, id); const ev = { k: e.k, ...pick(e, FIRM[e.k]) }; for (const k of ['no', 'say']) if (ev[k] !== undefined) ev[k] = clean(ev[k], 300, 3); if (e.k === 'hand') ev.plate = rnd(8);
  const o = await act(x, id, 'firm', ev); if (e.k === 'hand' && o.bad) no('code', { left: Math.max(0, 5 - o.tries) });
  if (e.k === 'hand') await x.store.put('plate', o.plate, { o: id, stops: o.final.lift.stops, cap: o.final.lift.cap, cabin: o.final.lift.cabin, door: doorOf(o.final.lift), soc: o.final.lift.for === 'soc', t: x.now, firm: w.firm.name, lic: w.firm.lic }, 0);
  return { job: F.forFirm(await look(x, id), x.now) };
}
/* a photo: only a real JPEG, only up to about 230 KB, only for this order */
async function addPic(x, id, at, data) {
  if (typeof data !== 'string' || data.length > 320000 || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(data)) no('pic');
  const pid = rnd(12); await x.store.blobPut(pid, id, data);
  for (let i = 0; i < 12; i++) { const r = await x.store.get('order', id); if (r.d.pics.length >= 80) no('many'); if (await put(x, { ...r.d, pics: [...r.d.pics, { id: pid, at }] }, r.v)) return { id: pid }; } no('busy');
}
async function seePic(x, id, pid, hide) { const r = await x.store.get('order', id), p = r && r.d.pics.find(q => q.id === pid); if (!p || hide.includes(p.at)) no('none'); const b = await x.store.blobGet(pid); return b && b.own === id ? { d: b.d } : no('none'); }

/* ---------- real enquiries ----------
   The key is made on the customer's phone and kept here only as a fingerprint. The number of the enquiry comes out of the key, so the same enquiry sent twice (a weak network) stays one.
   Name and number go 180 days after the last word with the customer, or at once when the customer deletes them. */
const WHEN = ['any', 'm', 'a', 'e'], ASKS = ['new', 'called', 'visit', 'won', 'lost'], ASKKEEP = 180, RINGS = 3;
const askPut = (x, d, v) => x.store.put('ask', d.id, d, v, { a: d.gone ? 'gone' : d.s, n: (d.last || d.t) + (d.gone ? 30 : ASKKEEP) * DAY });
const askSeen = d => ({ ...pick(d, ['id', 'no', 't', 's', 'name', 'phone', 'area', 'when', 'say', 'lift', 'law', 'est', 'rough', 'quo', 'visit']), face: !!d.face, spot: !!d.gps, wa: !!(d.wa && !d.wa.off) });
/* the selfie and the place of the phone come along only with the customer's yes. The picture lies apart from the list; only the owner's page can ask for it, and it goes together with the enquiry */
const FACE = id => ({ id: 'a' + id, own: 'ask:' + id });
function faceOf(b) { if (b.face === undefined) return ''; if (b.agree !== true) no('agree'); return typeof b.face === 'string' && b.face.length <= 200000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(b.face) ? b.face : no('pic'); }
function spotOf(b) { if (b.gps === undefined) return null; if (b.agree !== true) no('agree'); const { lat, lng, acc } = obj(b.gps), ok = (v, m) => typeof v === 'number' && Math.abs(v) <= m; if (!ok(lat, 90) || !ok(lng, 180) || !ok(acc, 1e8) || acc < 0) no('gps'); return { lat: +lat.toFixed(5), lng: +lng.toFixed(5), acc: Math.ceil(acc) }; }
async function askFace(x, id) { id = String(id || ''); const r = await x.store.get('ask', id), f = FACE(id); if (!r || r.d.gone || !r.d.face) no('none'); const p = await x.store.blobGet(f.id); return p && p.own === f.own ? { d: p.d } : no('none'); }
async function askId(x, k) { if (typeof k !== 'string' || !/^[a-z0-9]{24}$/.test(k)) no('key'); const h = await print256('ask:' + k + x.sys.salt); return { id: h.slice(0, 12), no: String(parseInt(h.slice(12, 24), 16) % 90000 + 10000), keyh: await print256(k) }; }
/* whoever only leaves a number says so (short), and may leave name and area empty. An older page sends all three */
const some = (b, k, max) => b.short === true && !String(b[k] || '').trim() ? '' : clean(b[k], max, 2);
async function askNew(x, b) {
  const c = await rules(x); if (!asksOn(c)) no('off'); const phone = phone10(b.phone), w = await askId(x, b.k), was = await x.store.get('ask', w.id); if (was) return was.d.gone ? no('gone') : askAnswer(x, was.d, c);
  await limit(x, 'ask', 30); if (await x.store.add(`l:${F.dayOf(x.now)}:asks`) > 400) no('slow');
  /* about a lift that already runs: the answers to the nine questions of the law, how many lifts, how many floors. There is no price before somebody has seen it */
  const law = b.law === undefined ? null : cleanLaw(b.law) || no('law'), lift = { ...LIFT, ...pick(law ? {} : obj(b.lift), Object.keys(LIFT)) }; if (badLift(lift)) no('lift'); const deals = Object.fromEntries(['fast', 'amc', 'two'].filter(q => b.deals && b.deals[q] === true).map(q => [q, true])), way = law ? null : await promised(x, b.quo, lift, c), face = faceOf(b), gps = spotOf(b), f = FACE(w.id);
  const d = { ...w, t: x.now, last: x.now, s: 'new', name: some(b, 'name', 60), phone, area: some(b, 'area', 120), when: WHEN.includes(b.when) ? b.when : 'any', say: b.say ? clean(b.say, 500) : '', lang: langOf(b.lang), ...(law ? { lift: null, law, deals: {}, est: 0, rough: false, quo: null } : { lift: cleanLift(lift), deals, est: price(book(way.rule), lift, deals).total, rough: !!c.sample, quo: way.quo }), from: code(b.r, 16), rang: 1, visit: '', note: '', ...(face ? { face: true } : {}), ...(gps ? { gps } : {}), ...(face || gps ? { agreed: x.now } : {}), ...(b.wa === true ? { wa: { yes: x.now, log: [] } } : {}) };
  if (face) await x.store.blobPut(f.id, f.own, face);
  if (!await askPut(x, d, 0)) { const r = await x.store.get('ask', w.id); if (!r || !r.d.face) await x.store.blobDel(f.own); return r && !r.d.gone ? askAnswer(x, r.d, c) : no('busy'); }
  await x.store.add('asks:' + F.dayOf(x.now)); if (await x.store.add(`l:${F.dayOf(x.now)}:ringask:${Math.floor(x.now / MIN)}`) === 1) await bells(x, ['w']); await waTell(x, w.id, 'got'); return askAnswer(x, d, c);
}
/* the numbers to call stand on the enquiry also when no new ones are taken */
const askAnswer = (x, d, c) => ({ ask: askSeen(d), tel: c.ask ? c.ask.tel : '', wa: c.ask ? c.ask.wa || c.ask.tel : '', seller: c.seller.name, now: x.now });
async function ask(x, id, sub, b) {
  if (!id) return askNew(x, b); const r = await x.store.get('ask', id); if (!r || typeof b.k !== 'string' || !same(r.d.keyh, await print256(b.k))) { await limit(x, 'badkey', 60, 'hour'); no(r ? 'key' : 'gone'); }
  if (r.d.gone) no('gone'); if (!sub) return askAnswer(x, r.d, await rules(x)); if (sub === 'waoff') { await askEdit(x, id, d => d.wa ? { ...d, wa: { ...d.wa, off: d.wa.off || x.now } } : d); return askAnswer(x, (await x.store.get('ask', id)).d, await rules(x)); } if (sub !== 'del') no('path'); await x.store.blobDel(FACE(id).own);
  for (let i = 0; i < 8; i++) { const q = await x.store.get('ask', id); if (!q || q.d.gone || await askPut(x, forgot(q.d, x.now, 'cust'), q.v)) return { ok: true }; } no('busy');
}
/* what is left of a deleted enquiry: its number and the day, so the owner knows why it is no longer in the list */
const forgot = (d, now, by) => ({ id: d.id, keyh: d.keyh, no: d.no, t: d.t, last: now, gone: by });
/* an enquiry that nobody has touched for two hours of the day rings again, two times more */
async function askSweep(x) {
  for (const r of await x.store.list('ask', { upto: x.now, max: 200 })) { await x.store.blobDel(FACE(r.id).own); await x.store.del('ask', r.id); } const h = new Date(x.now + 5.5 * HOUR).getUTCHours(); if (h < 9 || h >= 20) return;
  let some = false; for (const r of await x.store.list('ask', { a: 'new', max: 200 })) if (r.d.rang < RINGS && x.now - (r.d.rungat || r.d.t) >= 2 * HOUR) some = await askPut(x, { ...r.d, rang: r.d.rang + 1, rungat: x.now }, r.v) || some; if (some) await bells(x, ['w']);
  /* the day before the site check, unless the day was only told today */
  const next = F.dayOf(x.now + DAY); for (const r of await x.store.list('ask', { a: 'visit', max: 400 })) if (r.d.visit === next && r.d.wa && !(r.d.wa.log || []).some(q => q.tag === 'visit' + next && F.dayOf(q.t) === F.dayOf(x.now))) await waTell(x, r.id, 'remind');
  for (const r of await x.store.list('wastop', { upto: x.now - 365 * DAY, max: 200 })) await x.store.del('wastop', r.id);
}
/* ---------- WhatsApp to the customer ----------
   Only when the owner has switched it on, the customer has said yes, and nobody at that number has said STOP. Each message goes once: it is written down before it is sent.
   Where Meta gives no answer it is not sent again by itself, because the customer may have it already: the owner sees it and can send it by hand. */
const waOn = (x, c) => !!(c.wa && c.wa.on && c.ask && c.ask.tel && !WA.missing(x.env.wa).length), waStop = async (x, phone) => (await print256('wa:' + phone + x.sys.salt)).slice(0, 24), RANK = { wait: 0, fail: 1, sent: 1, delivered: 2, read: 3 };
const waLog = (d, tag, f) => ({ ...d, wa: { ...d.wa, log: d.wa.log.map(q => q.tag === tag ? f(q) : q) } });
async function waTell(x, id, k) { const p = waSend(x, id, k).catch(e => { if (!(e instanceof No)) console.error('whatsapp', e && e.message); }); if (x.env.later) x.env.later(p); else await p; }
async function waSend(x, id, k) {
  const c = await rules(x), r = await x.store.get('ask', id); if (!waOn(x, c) || !r || r.d.gone || !r.d.wa || r.d.wa.off) return; const h = await waStop(x, r.d.phone), day = F.dayOf(x.now); if (await x.store.get('wastop', h)) return;
  const tag = k === 'visit' || k === 'remind' ? k + r.d.visit : k; if (r.d.wa.log.some(q => q.tag === tag)) return; if (await x.store.add(`l:${day}:wa:${h}`) > 6 || k === 'got' && await x.store.add(`l:${day}:wag:${h}`) > 2 || await x.store.add(`l:${day}:wa`) > 500) return;
  let q = null; await askEdit(x, id, d => { q = null; if (!d.wa || d.wa.off || d.wa.log.some(m => m.tag === tag) || k !== 'got' && k !== 'won' && k + d.visit !== tag) return d; q = d; return { ...d, wa: { ...d.wa, log: [...d.wa.log, { k, tag, t: x.now, s: 'wait' }].slice(-20) } }; }); if (!q) return;
  const a = await WA.send(x, k, q, c.ask.tel, id + '.' + tag); await askEdit(x, id, d => d.wa ? waLog({ ...d, wa: { ...d.wa, ...(a.uid ? { uid: a.uid } : {}) } }, tag, m => a.err ? { ...m, s: 'fail', err: a.err } : RANK[m.s] > 0 ? m : { ...m, s: 'sent' }) : d);
  if (a.err) await bells(x, ['w']); else await x.store.add('wa:' + day);
}
/* Meta tells how far a message is, and brings what customers answer */
async function waHook(x, r) {
  const w = x.env.wa; if (WA.missing(w).length) no('path'); if (r.get) return r.q.get('hub.mode') === 'subscribe' && same(String(r.q.get('hub.verify_token') || ''), w.verify) && /^[\w.-]{1,200}$/.test(r.q.get('hub.challenge') || '') ? new Response(r.q.get('hub.challenge'), { headers: { ...HEAD, 'content-type': 'text/plain' } }) : no('sig');
  if (!await WA.signed(w, r.raw, r.headers.get('x-hub-signature-256'))) no('sig'); const { news, said } = WA.read(r.b, w.phone), soft = async f => { try { await f(); return true; } catch (e) { if (e instanceof No && e.code === 'none') return false; throw e; } }; let bell = false;
  for (const n of news) { const [id, tag] = n.tag.split('.'); if (!tag || !Object.hasOwn(RANK, n.s)) continue; let bad = false; await soft(() => askEdit(x, id, d => d.wa ? waLog(d, tag, m => { bad = false; if (m.s === n.s || RANK[m.s] > RANK[n.s] || m.s === 'fail' && n.s === 'sent' && !/^no answer/.test(m.err || '')) return m; bad = n.s === 'fail'; const { err, ...rest } = m; return { ...rest, s: n.s, ...(bad ? { err: n.err } : {}) }; }) : d)); bell = bell || bad; }
  if (said.length) {
    const all = (await x.store.list('ask', { max: 1000 })).filter(q => !q.d.gone && q.d.wa), told = q => q.d.wa.log.reduce((n, m) => Math.max(n, m.t), 0); all.sort((a, b) => told(b) - told(a) || b.d.t - a.d.t);   // an answer belongs to the enquiry we wrote about last
    for (const m of said) {
      const num = /^91[6-9]\d{9}$/.test(m.from) ? m.from.slice(2) : '', mine = all.filter(q => num && q.d.phone === num || m.uid && q.d.wa.uid === m.uid), phones = [...new Set([num, ...mine.map(q => q.d.phone)].filter(Boolean))];
      if (WA.isStop(m.text)) { for (const p of phones) await x.store.put('wastop', await waStop(x, p), { t: x.now }, 0, { n: x.now }); for (const q of mine) await soft(() => askEdit(x, q.id, d => d.wa ? { ...d, wa: { ...d.wa, off: d.wa.off || x.now } } : d)); continue; }
      if (!mine.length) continue; let text = ''; try { text = clean(m.text.slice(0, 500), 500); } catch { continue; } let isNew = false;
      await soft(() => askEdit(x, mine[0].id, d => { const back = d.wa.back || []; isNew = !back.some(q => q.id === m.id); return isNew ? { ...d, wa: { ...d.wa, back: [...back, { id: m.id, t: x.now, text }].slice(-10) } } : d; })); bell = bell || isNew;
    }
  }
  if (bell) await bells(x, ['w']); return { ok: true };
}
const waSeen = (x, c, n) => ({ need: WA.missing(x.env.wa), on: waOn(x, c), tpl: c.wa && c.wa.tpl || null, sent: n });
async function askEdit(x, id, f) { for (let i = 0; i < 8; i++) { const r = await x.store.get('ask', String(id || '')); if (!r || r.d.gone) no('none'); if (await askPut(x, f(r.d), r.v)) return; } no('busy'); }

/* ---------- the society's vote ---------- */
const PLANDAYS = 60, VOTES = ['yes', 'ask', 'no'];
function planView(d, id, h) {
  const v = Object.entries(d.votes), n = k => v.filter(q => q[1].v === k).length, my = v.filter(q => q[1].h === h);
  return { id, lift: d.lift, name: d.name, book: d.book, yes: n('yes'), ask: n('ask'), no: n('no'), lit: v.filter(q => q[1].v === 'yes').map(q => q[0]), mine: my.length ? my[0][0] : '', voted: my.length > 0, my: my.map(q => ({ f: q[0], v: q[1].v })), sender: d.by === h, until: d.until };
}
async function plan(x, id, sub, b) {
  if (!id) {
    await limit(x, 'plan', 40); const lift = { ...LIFT, ...pick(obj(b.lift), Object.keys(LIFT)), for: 'soc' }; if (badLift(lift)) no('lift');
    const d = { lift: cleanLift(lift), name: b.name ? clean(b.name, 60) : '', lang: langOf(b.lang), by: await phoneId(x, b.a), book: book(await rules(x)), made: x.now, until: x.now + PLANDAYS * DAY, votes: {} }, i = rnd(8); if (!await x.store.put('plan', i, d, 0, { n: d.until })) no('busy'); await x.store.add('plans:' + F.dayOf(x.now)); return planView(d, i, d.by);
  }
  const h = b.a ? await phoneId(x, b.a) : '';
  for (let i = 0; i < 12; i++) {
    const r = await x.store.get('plan', id); if (!r || r.d.until < x.now) no('none'); if (!sub) return planView(r.d, id, h);
    if (!h) no('a'); const d = r.d, f = String(b.flat), was = Object.hasOwn(d.votes, f) ? d.votes[f] : null; if (!flatNames(d.lift).flat().includes(f)) no('flat');
    if (sub === 'vote') { if (i === 0) await limit(x, 'vote', 300); if (!VOTES.includes(b.v)) no('v'); if (was && was.h !== h) no('taken'); if (!was && Object.values(d.votes).filter(q => q.h === h).length >= 3) no('many'); d.votes[f] = { v: b.v, h }; }
    else if (sub === 'clear') { if (d.by !== h) no('who'); delete d.votes[f]; } else no('path');
    if (await x.store.put('plan', id, d, r.v, { n: d.until })) { if (sub === 'vote' && !was) await soft(x, 'p.' + id); return planView(d, id, h); }
  }
  no('busy');
}
/* not more than one alert in ten minutes for one vote, however many windows light up */
async function soft(x, a) { if (await x.store.add(`l:${F.dayOf(x.now)}:ring:${a}:${Math.floor(x.now / (10 * MIN))}`) === 1) await bells(x, [a]); }

/* ---------- the family chooses the cabin: who says what, by role (mother, father …), never by name ---------- */
const FAM = ['aai', 'baba', 'aaji', 'ajoba', 'sib'];
const famView = (d, id, h) => { const v = Object.entries(d.votes); return { id, lift: d.lift, book: d.book, votes: v.map(([, q]) => ({ w: q.w, v: q.v })), mine: d.votes[h] ? { w: d.votes[h].w, v: d.votes[h].v } : null, sender: d.by === h, until: d.until }; };
async function fam(x, id, sub, b) {
  if (!id) {
    await limit(x, 'plan', 40); const lift = { ...LIFT, ...pick(obj(b.lift), Object.keys(LIFT)), for: 'home' }; if (badLift(lift)) no('lift');
    const d = { lift: cleanLift(lift), by: await phoneId(x, b.a), book: book(await rules(x)), made: x.now, until: x.now + PLANDAYS * DAY, votes: {} }, i = rnd(8); if (!await x.store.put('fam', i, d, 0, { n: d.until })) no('busy'); return famView(d, i, d.by);
  }
  const h = b.a ? await phoneId(x, b.a) : ''; if (sub && sub !== 'vote') no('path');
  for (let i = 0; i < 12; i++) {
    const r = await x.store.get('fam', id); if (!r || r.d.until < x.now) no('none'); if (!sub) return famView(r.d, id, h);
    if (!h) no('a'); if (i === 0) await limit(x, 'vote', 300); if (!CABINS.includes(b.v)) no('v'); if (!FAM.includes(b.w)) no('who'); const d = r.d; if (!d.votes[h] && Object.keys(d.votes).length >= 30) no('many'); const was = !!d.votes[h]; d.votes[h] = { w: b.w, v: b.v };
    if (await x.store.put('fam', id, d, r.v, { n: d.until })) { if (!was) await soft(x, 'm.' + id); return famView(d, id, h); }
  }
  no('busy');
}

/* ---------- the score board of one group: who got how many right in the lift quiz. Only whoever has the link sees it. The first try of a phone counts, and a phone can take its name off again ---------- */
const QUIZ = { site: 7, home: 7 }, BOARDMAX = 150;
const boardView = (d, id, h) => ({ id, q: d.q, name: d.name, max: QUIZ[d.q], until: d.until, sender: d.by === h, rows: Object.entries(d.in).map(([k, r]) => ({ n: r.n, s: r.s, t: r.t, ...(k === h ? { me: true } : {}) })).sort((a, b) => b.s - a.s || a.t - b.t).map(({ t, ...r }) => r) });
const score = (b, q) => Number.isInteger(b.s) && b.s >= 0 && b.s <= QUIZ[q] ? b.s : no('s');
async function board(x, id, sub, b) {
  if (!id) {
    if (!Object.hasOwn(QUIZ, String(b.q))) no('q'); await limit(x, 'plan', 40); const h = await phoneId(x, b.a), d = { q: b.q, name: clean(b.name, 40), by: h, made: x.now, until: x.now + PLANDAYS * DAY, in: { [h]: { n: clean(b.n, 16), s: score(b, b.q), t: x.now } } }, i = rnd(8);
    if (!await x.store.put('board', i, d, 0, { n: d.until })) no('busy'); return boardView(d, i, h);
  }
  const h = b.a ? await phoneId(x, b.a) : '';
  for (let i = 0; i < 12; i++) {
    const r = await x.store.get('board', id); if (!r || r.d.until < x.now) no('none'); if (!sub) return boardView(r.d, id, h); if (!h) no('a'); const d = r.d;
    if (sub === 'in') { if (i === 0) await limit(x, 'vote', 300); const was = Object.hasOwn(d.in, h) ? d.in[h] : null; if (!was && Object.keys(d.in).length >= BOARDMAX) no('many'); d.in[h] = { n: clean(b.n, 16), s: was ? was.s : score(b, d.q), t: was ? was.t : x.now }; }
    else if (sub === 'out') { if (!Object.hasOwn(d.in, h)) return boardView(d, id, h); delete d.in[h]; } else no('path');
    if (await x.store.put('board', id, d, r.v, { n: d.until })) return boardView(d, id, h);
  }
  no('busy');
}

/* ---------- all together: how high everybody's stairs add up. One phone counts once, whatever it types last ---------- */
const HIGH = 2e6;
async function climb(x, b) {
  const h = await phoneId(x, b.a), m = Number.isInteger(b.m) && b.m > 0 ? Math.min(b.m, HIGH) : no('m'); await limit(x, 'climb', 60);
  const r = await x.store.get('up', h), was = r ? r.d.m : 0; if (m !== was && await x.store.put('up', h, { m }, r ? r.v : 0)) { await x.store.add('up:m', m - was); if (!r) await x.store.add('up:n'); } return together(x);
}
async function together(x) { const s = await x.store.sum('up:'); return { m: s['up:m'] || 0, n: s['up:n'] || 0 }; }

/* ---------- the ideas sort themselves: which one brings the most new people for each time it is sent. A new idea starts in the middle (0.5) ---------- */
const IDEAS = ['stairs', 'film', 'photo', 'vote', 'door', 'paati', 'legal', 'guess', 'quiz', 'doors', 'bill', 'sun', 'carry', 'poll', 'ride', 'fam', 'button', 'draw', 'farewell'];
export const rank = (sent, fresh) => (fresh + 5) / (sent + 10);
async function best(x) { const s = await x.store.sum('c:'), q = k => rank(s[`c:${k}:sent`] || 0, s[`c:${k}:new`] || 0); return IDEAS.map((k, i) => [k, q(k), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(r => r[0]); }

/* ---------- a phone that wants to be told ---------- */
async function bell(x, b) {
  if (!b.e) return { key: (await ringKeys(x.store)).pub }; if (!doorOk(b.e)) no('door'); await limit(x, 'bell', 80); let a = '';
  if (b.t === 'o') a = 'o.' + (await mine(x, b.id, b.k)).id; else if (b.t === 'f') { const w = await firmOf(x, b.k); a = w.only ? 'fo.' + w.only : 'f.' + w.firm.id; } else if (b.t === 'w') { await owner(x, b.k); a = 'w'; }
  else if (b.t === 'p' || b.t === 'm') { const i = code(b.id, 16); if (!i || !await x.store.get(b.t === 'p' ? 'plan' : 'fam', i)) no('none'); a = b.t + '.' + i; } else no('what');
  const id = a + '.' + (await print256(b.e)).slice(0, 24), r = await x.store.get('bell', id); if (b.off === true) await x.store.del('bell', id); else if (!r) { if (await x.store.count('bell', a) >= 40) no('many'); await x.store.put('bell', id, { e: b.e, t: x.now }, 0, { a, n: x.now }); } return { ok: true };
}

/* questions for everybody: should the ground floor pay? 24 flats: one lift, one big one, or two? One answer from one phone, changeable */
const POLLS = { ground: ['y', 'h', 'n'], two: ['a', 'b', 'c'] };
async function poll(x, b) {
  const q = String(b.q); if (!Object.hasOwn(POLLS, q)) no('q'); const h = await phoneId(x, b.a), id = q + '.' + h, r = await x.store.get('pv', id); let my = r ? r.d.v : '';
  if (b.v !== undefined) { if (!POLLS[q].includes(b.v)) no('v'); await limit(x, 'poll', 60); if (b.v !== my && await x.store.put('pv', id, { v: b.v }, r ? r.v : 0)) { await x.store.add(`poll:${q}:${b.v}`); if (my) await x.store.add(`poll:${q}:${my}`, -1); my = b.v; } }
  const s = await x.store.sum(`poll:${q}:`); return { ...Object.fromEntries(POLLS[q].map(k => [k, s[`poll:${q}:${k}`] || 0])), mine: my };
}
/* counts without names: how many came, how many of them through a link somebody sent, and which idea brought them */
export const KINDS = ['lift', 'fam', 'vote', 'notice', 'stairs', 'film', 'paati', 'photo', 'poll', 'carry', 'button', 'draw', 'farewell', 'ride', 'follow', 'done', 'fest', 'steps', 'plate', 'arch', 'box', 'near', 'app', 'door', 'floor', 'gate', 'album', 'rush', 'sqft', 'date', 'quote', 'bill', 'plan', 'docs', 'form', 'job', 'fit', 'guess', 'ac', 'quiz', 'board', 'sun', 'doors', 'quo', 'legal', 'lboard'];
/* how far people come on the first page: opened, other floors, other people, the society, WhatsApp, call, a number left, the vote sent, everything else. One phone counts once a day for each, and no phone is known by it */
export const STEPS = ['in', 'up', 'who', 'soc', 'wa', 'call', 'num', 'vote', 'more'];
async function hit(x, b) {
  await limit(x, 'hit', 1500); const d = F.dayOf(x.now), c = KINDS.includes(b.c) ? b.c : '', r = code(b.r, 12);
  if (b.k === 'new') { await x.store.add('n:' + d); if (r) await x.store.add('nr:' + d); if (c && r) await x.store.add(`c:${c}:new`); }
  else if (b.k === 'step') { if (!STEPS.includes(b.s)) no('what'); await x.store.add(`step:${d}:${b.s}`); }
  else if (b.k === 'share') { if (b.f === 1) await x.store.add('s:' + d); if (c) await x.store.add(`c:${c}:sent`); } else if (b.k === 'open') { if (c) await x.store.add(`c:${c}:open`); } else no('what');
  return { ok: true };
}

/* ---------- the owner ---------- */
const weak = p => /^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p) || /^(\d\d)\1\1$|^(\d\d\d)\2$/.test(p);
const pinHash = (x, d, pin) => print256(d.salt + ':' + pin + ':' + x.sys.hook);
async function session(x, d) { const s = rnd(32); d.sess = [...(d.sess || []).filter(q => q.until > x.now).slice(-5), { h: await print256(s), until: x.now + 30 * DAY }]; return s; }
async function claim(x, b) {
  await limit(x, 'claim', 20, 'hour'); const r = await x.store.get('owner', 'main'); if (!r || !r.d.claimh || !same(r.d.claimh, await print256(String(b.code || '').trim().toUpperCase()))) no('claim');
  const pin = String(b.pin || ''); if (!/^\d{6}$/.test(pin)) no('text'); if (weak(pin)) no('weak');
  const d = { salt: rnd(16), tries: 0, lock: 0, sess: [] }; d.pinh = await pinHash(x, d, pin); const s = await session(x, d); if (!await x.store.put('owner', 'main', d, r.v)) no('busy'); return { s };
}
async function login(x, b) {
  await limit(x, 'login', 60, 'hour');
  for (let i = 0; i < 6; i++) {
    const r = await x.store.get('owner', 'main'); if (!r || !r.d.pinh) no('claim'); const d = r.d; if (d.lock > x.now) no('lock', { until: d.lock });
    const ok = same(d.pinh, await pinHash(x, d, String(b.pin || ''))); let s = '';
    if (ok) { d.tries = 0; d.lock = 0; s = await session(x, d); } else { d.tries++; if (d.tries >= 5) d.lock = x.now + Math.min(DAY, 15 * MIN * 2 ** (d.tries - 5)); }
    if (!await x.store.put('owner', 'main', d, r.v)) continue; if (ok) return { s }; no('pin', { left: Math.max(0, 5 - d.tries) });
  }
  no('busy');
}
/* a first owner: the claim code is given to the owner by hand and works once */
export async function setClaim(store, text) { const r = await store.get('owner', 'main'), d = { claimh: await print256(text.trim().toUpperCase()) }; return store.put('owner', 'main', r ? { ...r.d, ...d } : d, r ? r.v : 0); }
async function ownerView(x) {
  const c = await rules(x), fs = await firms(x), all = (await x.store.list('order')).map(r => r.d), sum = await x.store.sum('n:'), via = await x.store.sum('nr:'), sent = await x.store.sum('s:'), kinds = await x.store.sum('c:'), went = await x.store.sum('step:'), d = F.dayOf(x.now), from = F.dayOf(x.now - 29 * DAY);
  const last = (o, p) => Object.entries(o).filter(([k]) => k.slice(p.length) >= from).reduce((a, [, n]) => a + n, 0), n30 = last(sum, 'n:'), v30 = last(via, 'nr:'), view = all.map(o => F.forOwner(o, x.now)).sort((a, b) => b.made - a.made);
  return {
    practice: !x.live, now: x.now, cfg: c, today: { fresh: sum['n:' + d] || 0, k: n30 ? (v30 / n30).toFixed(2) : '0', open: all.filter(o => o.s !== 'closed' && o.s !== 'done').length, due: view.flatMap(o => o.owed).filter(q => !q.paid).reduce((a, q) => a + q.n, 0), sent: sent['s:' + d] || 0, n30, v30 },
    probs: view.flatMap(o => o.probs.map(p => ({ ...p, o: o.id, name: o.name, phone: o.phone, s: o.s }))).sort((a, b) => a.t - b.t), orders: view.map(({ owed, probs, msgs, ...o }) => ({ ...o, open: probs.length })).slice(0, 200), due: view.flatMap(o => o.owed.filter(q => !q.paid).map(q => ({ ...q, o: o.id, name: o.name }))).sort((a, b) => a.t - b.t),
    steps: Object.fromEntries(STEPS.map(k => [k, Object.entries(went).reduce((a, [q, n]) => q.slice(5, 15) >= from && q.slice(16) === k ? a + n : a, 0)])),
    kinds: KINDS.map(k => ({ k, sent: kinds[`c:${k}:sent`] || 0, open: kinds[`c:${k}:open`] || 0, fresh: kinds[`c:${k}:new`] || 0 })).filter(q => q.sent || q.open), firms: fs.map(f => ({ id: f.id, name: f.name, lic: f.lic, phone: f.phone, on: f.on, cap: f.cap || 1, link: !!f.keyh })), ready: ready(x, c, fs), asks: (await x.store.list('ask', { max: 1000 })).map(r => { const { keyh, ...d } = r.d; return d; }).sort((a, b) => b.t - a.t).slice(0, 400), wa: waSeen(x, c, (await x.store.sum('wa:' + d))['wa:' + d] || 0), odd: (await x.store.list('odd')).map(r => ({ id: r.id, ...r.d })),
    msgs: all.flatMap(o => o.msgs.filter(m => !x.live || m.who === 'owner').map(m => ({ ...m, o: o.id }))).sort((a, b) => b.t - a.t).slice(0, 30)
  };
}
async function editCfg(x, f) { for (let i = 0; i < 8; i++) { await rules(x); const r = await x.store.get('cfg', 'main'), n = f(structuredClone(whole(r.d))); if (rates(n) !== rates(whole(r.d))) await keepRates(x, r); if (await x.store.put('cfg', 'main', n, r.v)) return; } no('busy'); }
async function editFirm(x, id, f) { for (let i = 0; i < 8; i++) { const r = await x.store.get('firm', id), n = f(r ? structuredClone(r.d) : null); if (await x.store.put('firm', id, n, r ? r.v : 0)) return; } no('busy'); }
async function ownerDo(x, e) {
  const out = {}; obj(e);
  if (e.k === 'set') await editCfg(x, c => { const { seller, terms, esign, ask, wa, ...cfg } = c, r = setRules(cfg, obj(e.d)); if (r.err) no('bad_' + r.err); return { ...r.cfg, seller, terms, esign, ask, ...(wa ? { wa } : {}) }; });
  else if (e.k === 'seller') await editCfg(x, c => ({ ...c, seller: { name: clean(e.name, 80, 2), care: clean(e.care, 120, 2), tel: e.tel ? phone10(e.tel) : '', gstin: e.gstin ? gstin(e.gstin) : '' } }));
  else if (e.k === 'ask') await editCfg(x, c => { if (e.on !== true) return { ...c, ask: { ...(c.ask || {}), on: false } }; const tel = phone10(e.tel); return { ...c, seller: { care: '', gstin: '', ...c.seller, tel, name: clean(e.name, 80, 2) }, ask: { on: true, tel, wa: e.wa ? phone10(e.wa) : tel } }; });
  else if (e.k === 'asked') await askEdit(x, e.id, d => { const s = ASKS.includes(e.s) ? e.s : d.s, visit = e.d === undefined ? d.visit : e.d === '' ? '' : /^20\d\d-[01]\d-[0-3]\d$/.test(e.d) && Number.isFinite(Date.parse(e.d)) ? e.d : no('text'); if (s === 'visit' && !visit) no('text'); return { ...d, s, visit, note: e.note === undefined ? d.note : e.note === '' ? '' : clean(e.note, 500), last: x.now }; }).then(() => e.s === 'visit' || e.s === 'won' ? waTell(x, String(e.id), e.s) : 0);
  else if (e.k === 'waon') { if (e.on === true && WA.missing(x.env.wa).length) no('wa'); await editCfg(x, c => ({ ...c, wa: { ...(c.wa || {}), on: e.on === true } })); }
  else if (e.k === 'watpl') { if (WA.missing(x.env.wa).length) no('wa'); const r = await WA.texts(x); if (r.all) await editCfg(x, c => ({ ...c, wa: { ...(c.wa || {}), tpl: r.all } })); if (r.err) out.waerr = r.err; }
  else if (e.k === 'askdel') { await askEdit(x, e.id, d => forgot(d, x.now, 'owner')); await x.store.blobDel(FACE(String(e.id)).own); }
  else if (e.k === 'terms' || e.k === 'esign') await editCfg(x, c => ({ ...c, [e.k]: e.v === true }));
  else if (e.k === 'pick' || e.k === 'goon' || e.k === 'settle') { const r = await x.store.get('order', String(e.o || '')); if (!r) no('none'); await act(x, r.d.id, 'owner', { k: e.k, id: e.id, b: e.b }); }
  else if (e.k === 'settleall') { for (const r of await x.store.list('order')) for (const q of r.d.owed) if (!q.paid && (!e.ids || e.ids.includes(r.id + '.' + q.id))) await act(x, r.id, 'owner', { k: 'settle', id: q.id }); }
  else if (e.k === 'firm') { await firms(x); const id = e.id ? String(e.id) : 'f' + rnd(5); if (e.id && !await x.store.get('firm', id)) no('none'); const d = { name: clean(e.name, 80, 2), lic: clean(e.lic, 60, 2), phone: e.phone ? phone10(e.phone) : '', cap: Number.isInteger(e.cap) && e.cap >= 1 && e.cap <= 20 ? e.cap : 1, on: e.on !== false }; await editFirm(x, id, f => ({ keyh: '', ...(f || {}), id, ...d })); out.id = id; }
  else if (e.k === 'firmkey') { const k = rnd(24), h = await print256(k); if (!await x.store.get('firm', String(e.id))) no('none'); await editFirm(x, String(e.id), f => ({ ...f, keyh: h })); out.key = e.id + '.' + k; }
  else if (e.k === 'oddok') await x.store.del('odd', String(e.id));
  else no('what');
  return { ...out, ...(await ownerView(x)) };
}

/* ---------- addresses ---------- */
const ROUTE = {
  health: async x => ({ ok: true, v: VERSION, mode: x.live ? 'live' : 'practice' }),
  book: async x => { const c = await rules(x), fs = await firms(x), f = fs.find(q => q.on) || {}, why = await shut(x, c, fs); return { practice: !x.live, open: !why, why, book: book(c), firm: firmSeen(f, c), seller: c.seller, ask: asking(c), site: x.site, best: await best(x), all: await together(x), steps: true, v: VERSION, now: x.now, seal: await sealOf(x, x.now) }; },
  /* a quotation once more, out of our own price rules of that moment: a changed link can never show a price that we did not make */
  rates: async (x, { id }) => { const m = /^([0-9a-z]{8})([0-9a-f]{8})$/.exec(id || ''), at = m ? parseInt(m[1], 36) : 0; if (!m || !same(m[2], await sealOf(x, at))) no('none'); const c = await rules(x), { q, until, ok } = await ratesOf(x, at, c); if (!ok) no('over', { until }); const f = (await firms(x)).find(w => w.on) || {}; return { practice: !x.live, book: book(q), until, firm: firmSeen(f, c), seller: c.seller, ask: asking(c, q.sample), now: x.now }; },
  slots: async x => { const f = (await firms(x)).find(q => q.on); return { days: f ? await freeSlots(x, f) : [] }; },
  hit: (x, r) => hit(x, r.b), poll: (x, r) => poll(x, r.b), plan: (x, r) => plan(x, r.id, r.sub, r.b), fam: (x, r) => fam(x, r.id, r.sub, r.b), board: (x, r) => board(x, r.id, r.sub, r.b), climb: (x, r) => climb(x, r.b), bell: (x, r) => bell(x, r.b), ask: (x, r) => ask(x, r.id, r.sub, r.b),
  async order(x, { id, sub, b }) {
    if (!id) return newOrder(x, b); if (sub === 'do') return orderDo(x, id, b); await mine(x, id, b.k);
    if (sub === 'pic') { if (b.at !== 'sign') no('at'); return addPic(x, id, 'sign', b.data); }
    if (sub === 'see') { if (b.id === 'paper') { const r = await x.store.get('order', id); return r.d.sign ? { text: r.d.sign.text, hash: r.d.sign.hash } : no('none'); } return seePic(x, id, String(b.id), []); }
    if (sub) no('path'); return { order: await view(x, await look(x, id)) };
  },
  near: async (x, { id }) => { const n = await x.store.get('near', code(id, 16)), r = n && await x.store.get('order', n.d.o); if (!r || r.d.gone || r.d.s === 'closed') no('none'); const b = book(await rules(x)); return { ok: true, pct: Math.round(b.dealPct / 3 * 10) / 10 }; },
  follow: async (x, { id }) => { const n = await x.store.get('pub', code(id, 16)), o = n && await run(x, n.d.o); if (!o || o.gone) no('none'); const f = F.forCustomer(o, x.now); return { practice: !x.live, s: o.s, floor: f.floor, floors: f.floors, stops: f.lift.stops, cap: f.lift.cap, soc: f.lift.for === 'soc', made: o.made, plate: f.plate, now: x.now }; },
  lift: async (x, { id }) => { const r = await x.store.get('plate', code(id, 16)); if (!r) no('none'); const { o, ...d } = r.d; return { practice: !x.live, ...d, now: x.now }; },
  async firm(x, { id: sub, b }) {
    const w = await firmOf(x, b.k); if (sub === 'do') return firmDo(x, w, b.id, b.e);
    const own = async id => { const r = await x.store.get('order', String(id || '')); return r && r.d.firm === w.firm.id && (!w.only || w.only === id) ? r.d : no('none'); };
    if (sub === 'pic') { const o = await own(b.id); if (!['check', 'draw', 'gov', 'rails', 'doors', 'motor', 'tests', 'lic'].includes(b.at)) no('at'); return addPic(x, o.id, b.at, b.data); }
    if (sub === 'see') { const o = await own(b.id); return seePic(x, o.id, String(b.pic), ['sign']); }
    if (sub) no('path');
    const list = w.only ? [await run(x, w.only)] : (await x.store.list('order')).map(r => r.d).filter(o => o.firm === w.firm.id && !['hold', 'time'].includes(o.s) && !(o.s === 'closed') && !(o.s === 'done' && o.since < x.now - 7 * DAY));
    const jobs = list.map(o => F.forFirm(o, x.now)).sort((a, z) => (z.who === 'firm') - (a.who === 'firm') || a.by - z.by); return { practice: !x.live, demo: !!w.only, now: x.now, firm: { name: w.firm.name, lic: w.firm.lic }, jobs };
  },
  async owner(x, { id: sub, b }) {
    if (sub === 'claim') return claim(x, b); if (sub === 'login') return login(x, b); const r = await owner(x, b.s);
    if (sub === 'do') { if (b.e && b.e.k === 'out') { const h = await print256(b.s); await x.store.put('owner', 'main', { ...r.d, sess: r.d.sess.filter(q => q.h !== h) }, r.v); return { ok: true }; } return ownerDo(x, b.e); }
    if (sub === 'see') return seePic(x, String(b.id), String(b.pic), []); if (sub === 'face') return askFace(x, b.id); if (sub) no('path'); return ownerView(x);
  },
  hook: (x, r) => hook(x, r.raw, r.headers), wa: (x, r) => waHook(x, r),
  tick: async x => { await limit(x, 'tick', 200, 'hour'); await sweep(x); return { ok: true }; }
};
const GETS = ['health', 'book', 'rates', 'slots', 'near', 'follow', 'lift', 'plan', 'fam', 'board', 'bell', 'wa'];

export async function handle(req, env, store) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...HEAD, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' } });
  let where = '';
  try {
    const [, a, id, sub] = new URL(req.url).pathname.split('/').map(decodeURIComponent); where = a; if (!Object.hasOwn(ROUTE, a) || req.method !== 'POST' && !(req.method === 'GET' && GETS.includes(a))) no('path');
    if (+req.headers.get('content-length') > 400000) no('big'); const raw = req.method === 'POST' ? await req.text() : ''; if (raw.length > 400000) no('big');
    let b = {}; if (raw && a !== 'hook') { try { b = obj(JSON.parse(raw)); } catch { no('body'); } }
    const x = await ctx(req, env, store), t = swept.get(store) || 0;
    if (a !== 'tick' && a !== 'health' && x.now - t > MIN) { swept.set(store, x.now); const w = sweep(x).catch(e => console.error('sweep', e && e.message)); if (env.later) env.later(w); else await w; }
    const out = await ROUTE[a](x, { id, sub, b, raw, headers: req.headers, get: req.method === 'GET', q: new URL(req.url).searchParams }); return out instanceof Response ? out : J(200, out);
  } catch (e) {
    if (e instanceof No) return J(STATUS[e.code] || 400, { err: e.code, ...(e.more || {}) });
    if (e instanceof URIError) return J(400, { err: 'path' });
    console.error('order server', where, e && e.stack || e); return J(500, { err: 'server' });
  }
}
