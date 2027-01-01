/* My Lift: the rules about money. No browser, no server.
   The cost is the office app's cost; shares and stage money add up to the rupee; no slider can push a price under cost; nothing about cost or profit reaches a customer. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
const big = fs.readFileSync(path.join(ROOT, 'AIEC-Elevator-OS.html'), 'utf8');
const cut = (from, to) => { const a = big.indexOf(from); if (a < 0) throw new Error('not found in the office app: ' + from); return big.slice(a, big.indexOf(to, a) + to.length); };

(async () => {
  const E = await import('../my-lift/engine.js'), R = await import('../my-lift/owner/rules.js'), { SAMPLE } = await import('../server/orders/costs.mjs');
  /* ---- the office app's own formulas, cut out of its file ---- */
  const office = new Function('const sum = a => a.reduce((x, y) => x + (+y || 0), 0); const r100 = n => Math.round(n / 100) * 100;\n' + cut('const DEFAULT_CONFIG = {', '\n};') + '\n' + cut('function calcQuote(cfg, req, discountPct, old) {', '\n}') + '\n' + cut('function paySchedule(cfg, total, plan) {', '\n}') + '\nreturn { cfg: DEFAULT_CONFIG, calcQuote, paySchedule };')();
  const lifts = []; for (let stops = E.MINSTOPS; stops <= E.MAXSTOPS; stops++) for (const cap of E.CAPS) for (const cabin of E.CABINS) lifts.push({ ...E.LIFT, stops, cap, cabin });
  assert(lifts.length === 135 && lifts.every(l => !E.badLift(l)), 'every lift a customer can choose: 135');
  const odd = lifts.filter(l => R.cost(SAMPLE, l) !== office.calcQuote(office.cfg, { type: 'auto', stops: l.stops, capacity: l.cap, finish: l.cabin === 'better' ? 'ss' : 'ms', premium: l.cabin === 'best', ard: true }, 0).cost);
  assert(!odd.length, 'the cost is the office app\'s cost for every one of them' + (odd.length ? ': ' + JSON.stringify(odd[0]) : ''));

  /* ---- the example lift of the plan ---- */
  const ex = { ...E.LIFT }, b = R.book(SAMPLE), p = E.price(b, ex), low = E.price(b, ex, { fast: 1, amc: 1, two: 1 });
  assert(p.total === 962880 && low.total === 782340 && p.stepTotal === 60180, 'example lift: first price 9,62,880, lowest 7,82,340, each way down 60,180');
  assert(R.profit(SAMPLE, ex) === 306000 && R.profit(SAMPLE, ex, { fast: 1, amc: 1, two: 1 }) === 153000, 'its profit: 3,06,000 and 1,53,000 before GST');
  assert(E.stages(p.total, SAMPLE.pay).parts.join() === '288864,385152,192576,96288', 'its four parts: 2,88,864 / 3,85,152 / 1,92,576 / 96,288');
  assert(E.shares(p.total, 20).each === 48144, 'for 20 flats: 48,144 each');

  /* ---- every slider, every lift, every way down ---- */
  let seed = 7; const rnd = (a, z) => { seed = (seed * 1103515245 + 12345) % 2147483648; return a + seed % (z - a + 1); };
  let under = 0, wrongSum = 0, wrongStage = 0, wrongShare = 0, off = 0, n = 0;
  for (let i = 0; i < 4000; i++) {
    const first = rnd(115, 250), lowS = rnd(105, first), c = R.change(SAMPLE, { first, low: lowS, cost: { auto: rnd(150000, 900000), stop: rnd(0, 90000), rescue: rnd(0, 80000) } }).cfg, bk = R.book(c), l = { ...lifts[rnd(0, 134)] };
    const deals = { fast: rnd(0, 1), amc: rnd(0, 1), two: rnd(0, 1) }, keys = Object.keys(c.extra).filter(() => rnd(0, 3) === 0), ext = R.extraRows(c, keys), q = E.price(bk, l, deals, ext), cost = R.cost(c, l, keys); n++;
    if (q.net < cost * lowS / 100 - 1e-6 || q.net <= cost) under++;
    if (q.rows.reduce((a, r) => a + r[1], 0) - q.step * q.on.length !== q.net || q.net + q.gst !== q.total) wrongSum++;
    if (q.net > cost * first / 100 + 100 * (5 + Math.max(0, l.stops - 2) + keys.length)) off++;          // each part is rounded up by less than 100
    const before = rnd(0, 40000), st = E.stages(q.total, c.pay, before); if (st.parts.reduce((a, x) => a + x, 0) !== q.total || st.due.reduce((a, x) => a + x, 0) !== q.total - Math.min(before, q.total) || st.due.some(x => x < 0)) wrongStage++;
    const flats = rnd(2, 120), free = rnd(0, flats - 1), sh = E.shares(q.total, flats, free); if (sh.each * sh.n - sh.over !== q.total || sh.over < 0 || sh.over >= sh.n) wrongShare++;
  }
  assert(under === 0, `no price stands under the lowest slider or under cost, in ${n} tries`);
  assert(off === 0, 'rounding up adds less than 100 rupees for each part of the lift');
  assert(wrongSum === 0, 'rows, price cuts and GST add up to the total');
  assert(wrongStage === 0, 'the four parts add up to the rupee, with the check fee and token taken off');
  assert(wrongShare === 0, 'equal shares cover the price; less than one rupee per flat stays over');
  const plan1 = [100001, 962880, 782340, 1234567].filter(t => { const o = office.paySchedule(office.cfg, t, 1); return E.stages(t, SAMPLE.pay).parts.join() !== [o.rails, o.doors, o.drive, o.final].join(); });
  assert(!plan1.length, 'the four parts are the office app\'s payment plan 1');

  /* ---- what the owner may change ---- */
  const no = d => !!R.change(SAMPLE, d).err;
  assert(no({ first: 100 }) && no({ first: 160.5 }) && no({ first: '160' }) && no({ low: 170 }) && no({ first: 125 }) && no({ fee: -1 }) && no({ fee: 2001 }) && no({ token: 25500 }) && no({ secret: 1 }) && no({ cost: { auto: -5 } }) && no({ cost: { hidden: 5 } }) && no({ cost: 5 }) && no({ show: 'free' }) && no({ open: 1 }), 'a slider outside its limits is refused, and so is anything unknown');
  assert(no({ __proto__: null, first: NaN }) && no(JSON.parse('{"__proto__":{"first":1}}')) && no({ cost: JSON.parse('{"__proto__":{"auto":1}}') }), 'tricks with strange keys are refused');
  const c2 = R.change(SAMPLE, { first: 180, low: 140, fee: 0, token: 0 }); assert(!c2.err && c2.cfg.first === 180 && SAMPLE.first === 160, 'a good change gives new settings and leaves the old ones alone');
  assert(R.change(SAMPLE, { cost: { auto: 310000 } }).cfg.sample === false && R.change(SAMPLE, { first: 170 }).cfg.sample === true, 'only real costs take the word "sample" away');

  /* ---- nothing about cost or profit leaves the server ---- */
  const txt = JSON.stringify(b); assert(!/cost|profit|margin|"first"|"low"|sample/i.test(txt), 'the price book has no cost, no profit and no slider in it');
  const costs = Object.values(SAMPLE.cost).flatMap(x => typeof x === 'object' ? Object.values(x) : [x]).filter(x => x > 0); assert(!costs.some(x => new RegExp('[:,\\[]' + x + '[,\\]}]').test(txt.replace(/"(civil|shaft)":\[[^\]]*\]|"amc":\d+/g, ''))), 'and none of our cost numbers (the yearly service is a selling price)');

  /* ---- small things people see ---- */
  assert(E.inr(962880) === '₹9,62,880' && E.inr(499) === '₹499' && E.inr(12345678) === '₹1,23,45,678' && E.inr(100000) === '₹1,00,000' && E.inr(0) === '₹0' && E.inr(-1500) === '−₹1,500', 'rupees the Indian way');
  assert(E.lakh(962880) === '9.63' && E.lakh(700000) === '7' && E.lakh(1050000) === '10.5' && E.lakh(1000000) === '10', 'lakhs without needless zeros');
  const s = E.stairs({ floor: 3, trips: 4, years: 15 }); assert(s.m === 197100 && E.timesText(s.times) === '22', 'floor 3, four times a day, 15 years: 22 times Everest');
  assert(E.timesText(.67) === '0.6' && E.timesText(3.99) === '3.9' && E.timesText(1) === '1' && E.timesText(9.96) === '9.9' && E.timesText(10.9) === '10', 'the number on the card is never more than the truth');
  assert(!E.mayLeave(1000000, 1050000, 5) && E.mayLeave(1000000, 1050001, 5) && !E.mayLeave(1000000, 900000, 5) && E.mayLeave(1000000, 1000001, 0), 'more than 5% above the first price: the customer may leave');
  const soc = { ...E.LIFT, for: 'soc', stops: 5, per: 4, gf: false, free: 0 }; assert(E.flatsOf(soc) === 16 && E.flatsOf({ ...soc, gf: true }) === 20, 'flats: four on each floor, with or without the ground floor');
  const bad = [null, 5, {}, { ...ex, stops: 11 }, { ...ex, stops: 1 }, { ...ex, stops: 3.5 }, { ...ex, cap: 5 }, { ...ex, cabin: 'gold' }, { ...ex, for: 'mall' }, { ...soc, per: 0 }, { ...soc, per: 13 }, { ...soc, stops: 2, per: 1 }, { ...soc, free: 16 }, { ...soc, gf: 'yes' }, { ...ex, shaft: 'maybe' }, { ...ex, bld: 'ruin' }];
  assert(bad.every(l => E.badLift(l)), 'sixteen wrong lifts are refused');
  assert(!('evil' in E.cleanLift({ ...ex, evil: 1 })) && !('per' in E.cleanLift(ex)) && E.cleanLift(soc).per === 4, 'only known fields travel on');
  assert(E.building(b, { ...ex, shaft: 'yes' }).join() === SAMPLE.civil.join() && E.building(b, { ...ex, shaft: 'unk' }).join() === SAMPLE.shaft.join(), 'building work is shown apart: small when the shaft stands, large when it does not');
  /* what stands in a link comes back the same, and nothing wrong comes through */
  let same = 0; for (const f of ['home', 'soc']) for (let n = 2; n <= 10; n++) for (const cap of E.CAPS) for (const cabin of E.CABINS) for (const shaft of ['yes', 'no', 'unk']) for (const bld of ['new', 'old']) for (const gf of [false, true]) { const l = E.cleanLift({ for: f, stops: n, cap, cabin, shaft, bld, per: 4, gf, free: gf ? 2 : 0 }); if (E.badLift(l)) continue; const back = E.unpack(E.pack(l)); if (!back || E.pack(back) !== E.pack(l) || Object.keys(l).some(k => back[k] !== l[k])) throw new Error('a lift in a link: ' + E.pack(l)); same++; }
  assert(same > 3000 && ['', 'x', 'h4-6', 'h99-6-good-yes-new', 'h4-6-gold-yes-new', 's5-6-good-yes-new-4-0-99', 'h4-6-__proto__-yes-new'].every(q => !E.unpack(q)), same + ' lifts come back from a link the same, broken links give none');
  const names = E.flatNames({ ...soc, stops: 3, per: 2, gf: true }); assert(JSON.stringify(names) === '[["201","202"],["101","102"],["G1","G2"]]' && E.flatNames(soc).flat().length === E.flatsOf(soc), 'the flats and their numbers');
  const c = E.carried({ cans: 7, gas: 1, bags: 5, years: 15 }); assert(c.kg === Math.round((7 * 20 * 52 + 30 * 12 + 5 * 10 * 52) * 15) && Math.floor(c.elephants) === 38, 'what was carried up the stairs');
  assert(Math.abs(E.perRide({ share: 80240, service: 17700, flats: 12, rides: 4, years: 20 }) - (80240 + 17700 / 12 * 20) / (4 * 365 * 20)) < 1e-9, 'the price of one ride');
  /* ---- the doors: every door that can be ordered ---- */
  const D = await import('../my-lift/doorway.js'), doors = []; for (const w of D.WAYS) for (const m of D.METALS) for (const g of D.GLASS) for (const c of '012345') for (const s of 'lr') if (D.okDoor(w + m + g + c + s)) doors.push(w + m + g + c + s);
  assert(doors.length === new Set(doors).size && doors.length === 324 && doors.includes(D.STD), 'the doors that can be ordered: ' + doors.length);
  assert(!doors.some(s => s[0] === 'k') && ['kpn0l', 'cpn0r', 'wpn0l', 'msn0l', 'csn3l', 'cpn6l', 'cpn0', 'cpn0ll', 'CPN0L', '', null, 5, {}, '__proto__'].every(s => !D.okDoor(s) && E.badLift({ ...ex, door: s === undefined ? null : s }) === 'door'), 'no collapsible gate, no hand door without glass to look through, no colour on steel, nothing made up');
  assert(D.WAYS.every(w => D.METALS.every(m => D.GLASS.every(g => D.okDoor(D.fixDoor(w + m + g + '3r'))))) && D.fixDoor('zz') === D.STD && D.doorOf({}) === D.STD && D.doorOf({ door: 'kpn0l' }) === D.STD, 'whatever is chosen becomes a door that can be made');
  assert(doors.every(s => [0, 1, 2, 3, 4].every(i => [...(['cthqwm', 'psrg', 'nshf', '012345', 'lr'][i])].every(v => D.okDoor(D.withDoor(s, i, v))))), 'one thing changed: still a door that can be made');
  assert(doors.every(s => ['en', 'hi', 'mr'].every(l => { const q = D.doorWords(s, l); return q.name && q.metal && q.glass && !/undefined/.test(JSON.stringify(q)); })), 'every door has its words in three languages');
  assert(doors.every(s => { const l = { ...ex, door: s }, back = E.unpack(E.pack(l)); return back && back.door === s && E.pack(back) === E.pack(l); }) && !E.unpack('h4-6-good-yes-new-dkpn0l') && !E.unpack('h4-6-good-yes-new-d') && E.pack(ex) === 'h4-6-good-yes-new' && E.unpack('h4-6-good-yes-new').door === D.STD, 'the door travels in the link; a link from before means the usual door');
  const plain = E.price(b, { ...ex, door: undefined }); assert(plain.total === 962880 && !p.rows.some(r => r[0] === 'doors') && E.price(b, { ...ex, door: 'wps0l' }).total < p.total && E.price(b, { ...ex, door: 'cgf0l' }).total > p.total, 'the usual door changes no price, a swing door is cheaper, gold with full glass costs more');
  const four = E.price(b, { ...ex, door: 'tsh0r' }).rows.find(r => r[0] === 'doors')[1], five = E.price(b, { ...ex, stops: 5, door: 'tsh0r' }).rows.find(r => r[0] === 'doors')[1]; assert(four / 4 === five / 5 && four > 0, 'the doors are counted by the floor');
  let below = 0, sums = 0, runs = 0; for (const s of doors.filter((_, i) => i % 3 === 0)) for (let i = 0; i < 12; i++) {
    const first = rnd(115, 250), lowS = rnd(105, first), c = R.change(SAMPLE, { first, low: lowS, cost: { door: { k: { c: rnd(12000, 40000), w: rnd(5000, 30000) }, f: { s: rnd(0, 9000) } } } }).cfg, l = { ...lifts[rnd(0, 134)], door: s }, q = E.price(R.book(c), l, { fast: 1, amc: rnd(0, 1), two: 1 }), cost = R.cost(c, l); runs++;
    if (q.net < cost * lowS / 100 - 1e-6 || q.net <= cost) below++; if (q.rows.reduce((a, r) => a + r[1], 0) - q.step * q.on.length !== q.net) sums++;
  }
  assert(!below && !sums, runs + ' prices with every kind of door: never below cost × lowest slider, and the rows add up. below ' + below + ', sums ' + sums);
  assert(R.change(SAMPLE, { cost: { door: { k: { k: 5 } } } }).err === 'cost' && R.change(SAMPLE, { cost: { door: { k: { c: -1 } } } }).err === 'cost' && R.change(SAMPLE, { cost: { door: 5 } }).err === 'cost' && R.change(SAMPLE, { cost: { door: { f: { p: 1 } } } }).err === 'cost', 'the owner cannot save a wrong door cost by mistake');
  const { door: _, ...oldCost } = SAMPLE.cost, oldCfg = { ...SAMPLE, cost: oldCost }, oldBook = R.book(oldCfg); assert(!oldBook.part.door && E.price(oldBook, { ...ex, door: 'tsh0r' }).total === 962880 && !JSON.stringify(R.book(SAMPLE)).includes('22000'), 'a price book from before the doors still works, and no cost of a door is in what customers receive');
  console.log('MY LIFT: MONEY RULES PASSED');
})().catch(e => { console.error(e.message); process.exit(1); });
