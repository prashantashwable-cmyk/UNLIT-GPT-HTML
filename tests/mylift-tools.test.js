/* My Lift: the rules behind the electricity bill, the sample drawings and the papers. No browser: numbers worked out by hand, every shaft from small to large, and every link there and back.
   Usage: node tests/mylift-tools.test.js */
const path = require('path'), fs = require('fs'), at = f => 'file://' + path.join(__dirname, '..', 'my-lift', f); let n = 0;
const assert = (c, m) => { if (!c) throw new Error('FAILED: ' + m); n++; }, near = (a, b, d = .005) => Math.abs(a - b) <= d;
(async () => {
  const P = await import(at('power.js')), H = await import(at('shaft.js')), { cad } = await import(at('cad.js'));

  /* ---- electricity ---- */
  assert(near(P.bill(250, 'home', false), (100 * 5.56 + 150 * 12.40 + 130) * 1.16) && near(P.bill(250, 'home', false), 2953.36), '250 units at home, one phase: ₹2,953.36, worked out by hand');
  assert(near(P.bill(0, 'home', true), 435 * 1.16) && near(P.bill(650, 'home', true), (556 + 2480 + 200 * 16.64 + 150 * 19.13 + 435) * 1.16), 'no unit still costs the monthly charge; 650 units go through all four steps');
  assert(near(P.bill(100, 'home', false, 9), (900 + 130) * 1.16) && near(P.bill(200, 'shop', true), (200 * 10.11 + 540) * 1.21), 'an own price for a unit; a shop');
  const o = { stops: 5, cap: 6, machine: 'gearless', rides: 100, light: 'auto', sleep: 0, meter: 'soc', other: 300, flats: 16, alone: 0, phase: 0, own: 0 }, m = P.month(o), u = m.u;
  assert(near(u.rides + u.light + u.wait, u.all, 1e-9) && near(m.year, m.rs * 365 / 30, 1e-6) && near(m.flat, m.rs / 16, 1e-9) && near(m.ride * 3000, m.rs, 1e-6), 'the parts make the whole');
  assert(near(m.rs, P.bill(300 + u.all, 'home', true) - P.bill(300, 'home', true), 1e-6), 'the lift costs the bill with it minus the bill without it');
  /* the measured lift in the trade press: oil, 500 kg, 30 rides a day, 1.43 units a day with a cabin that is mostly empty. Ours must come out near it, not at a dream */
  const day = P.units({ ...o, stops: 4, cap: 8, machine: 'hydro', rides: 30, sleep: 0 }).all / 30; assert(day > 1 && day < 3.2, 'an oil lift with 30 rides a day: ' + day.toFixed(2) + ' units a day');
  const small = P.units({ ...o, stops: 4 }).all; assert(small > 45 && small < 90, 'six persons, four floors, 100 rides: ' + Math.round(small) + ' units a month, the makers in India say 45 to 90');
  let tried = 0; for (const machine of P.MACH) for (const cap of [4, 6, 8, 10, 13]) for (const stops of [2, 5, 10, 20]) for (const light of P.LAMP) for (const meter of ['home', 'soc', 'shop']) for (const sleep of [0, 1]) for (const other of [0, 90, 480]) {
    const q = { ...o, machine, cap, stops, light, meter, sleep, other }, a = P.month(q); if (!(a.rs > 0 && a.u.all > 0 && Number.isFinite(a.ride))) throw new Error('not a number: ' + JSON.stringify(q));
    if (!(P.adds({ ...q, rides: 200 }) > a.rs) || !(P.adds({ ...q, stops: stops + 1 }) > a.rs) || P.adds({ ...q, other: other + 200 }) < a.rs - 1e-6) throw new Error('more must never cost less: ' + JSON.stringify(q));
    for (const s of P.savers(q)) if (!near(a.rs - P.adds({ ...q, ...s.c }), s.rs, 1e-6) || s.rs < 5) throw new Error('a saving that is none: ' + JSON.stringify([q, s])); tried++;
  } assert(tried === 4 * 5 * 4 * 3 * 3 * 2 * 3, tried + ' lifts: more rides, more floors and more other units never make it cheaper, every saving is real');
  assert(P.adds({ ...o, machine: 'old', rides: 300 }) > P.adds({ ...o, rides: 300 }) && P.adds({ ...o, machine: 'old', rides: 10 }) < P.adds({ ...o, rides: 10 }), 'an old machine is dearer where people ride a lot; where hardly anybody rides, the waiting of the new control counts more, as it was measured');
  assert(P.motor(6) === 3.7 && P.motor(13) > P.motor(6) && P.solar(60) === .5, 'motor and solar panels');

  /* ---- the shaft ---- */
  for (const cap of [4, 6, 8, 10, 13]) { const s = H.usual(cap); assert(H.fits(s) && H.car(s).join() === H.USUAL[cap].car.join() && H.warn(s).length === 0, cap + ' persons fit into their usual shaft without a remark'); }
  const small6 = { ...H.usual(6), w: 1200 }; assert(!H.fits(small6) && H.warn(small6)[0].k === 'car' && H.fits(H.fix(small6)), 'too narrow for six: it says so and mends it');
  const cross = ([a, b, c, d], [e, f, g, h]) => a < e + g - .5 && e < a + c - .5 && b < f + h - .5 && f < b + d - .5; let all = 0, good = 0;
  for (const cap of [4, 6, 8, 10, 13]) for (let w = 1000; w <= 3400; w += 200) for (let d = 1000; d <= 3200; d += 200) for (const door of H.DOORS) for (const open of ['centre', 'side']) for (const cw of ['side', 'back']) {
    const s = { ...H.usual(cap), w, d, door, open, cw }, k = JSON.stringify(s), f = H.fix(s); all++; if (!H.fits(f)) throw new Error('nothing mends ' + k); if (H.read(H.write(s)) === null || JSON.stringify(H.read(H.write(s))) !== JSON.stringify({ cap: s.cap, stops: s.stops, w, d, pit: s.pit, head: s.head, fl: s.fl, door, open, cw })) throw new Error('the link changes ' + k); if (!H.fits(s)) continue; good++;
    const g = H.geo(s); if (cross(g.car, g.cw) || g.car[0] < 0 || g.car[1] < 0 || g.car[0] + g.car[2] > w || g.car[1] + g.car[3] > d || g.cw[0] < 0 || g.cw[1] < 0 || g.cw[0] + g.cw[2] > w || g.cw[1] + g.cw[3] > d || g.door[0] < 0 || g.door[1] > w) throw new Error('parts lie over each other or in the wall: ' + k); if (g.car[2] * g.car[3] < H.USUAL[cap].car[0] * H.USUAL[cap].car[1]) throw new Error('the cabin is smaller than usual: ' + k);
  } assert(good > 1000, `${all} shafts: ${good} fit and nothing in them touches, each of the others can be mended`);
  assert(['', '6', '6.4.190.170.150.420.300.8.0', '5.4.190.170.150.420.300.8.0.0', '6.4.90.170.150.420.300.8.0.0', '6.4.190.170.150.420.300.8.2.0', '6.99.190.170.150.420.300.8.0.0', '6.4.190.170.150.420.300.-8.0.0', '6.4.190.170.150.420.300.8.0.0.1'].every(q => H.read(q) === null), 'broken links give no drawing');
  const w6 = H.mass(H.usual(6)); assert(w6.q === 408 && w6.cw === Math.round((w6.car + 204) / 10) * 10 && w6.all === w6.car + 408 + w6.rope, 'the loads for the engineer add up'); assert(H.right('w', '1874', 0) === 1870 && H.right('w', '99999', 0) === 4000 && H.right('w', 'x', 1900) === 1900, 'a typed number stays inside its limits');
  for (const s of [H.usual(6), { ...H.usual(13, 10), pit: 1600 }, { ...H.usual(4, 2), open: 'side', door: 700 }]) { const d = cad(s, { url: 'https://example.org/b/', proj: 'शिव Heights', arch: 'A', no: '7' }), L = d.trim().split(/\r?\n/); assert(L.length % 2 === 0 && L.every((x, i) => i % 2 || /^\s*\d+$/.test(x)) && /EOF\s*$/.test(d) && d.includes('ENTITIES') && !/NaN|undefined/.test(d) && !/[^\x00-\x7f]/.test(d), 'the CAD file has a code for every line and only letters that every program reads'); assert(d.includes(String(s.w)) && d.includes(String(H.total(s))), 'and carries the sizes'); }

  /* ---- the words of all these pages ---- */
  const files = ['words.js', 'words-cards.js', 'words-order.js', 'words-tools.js'], where = {}; for (const f of files) for (const q of fs.readFileSync(path.join(__dirname, '..', 'my-lift', f), 'utf8').matchAll(/(?:^|[{,\n]\s*)([a-z][a-z0-9_]*): \[/g)) (where[q[1]] = where[q[1]] || []).push(f);
  const twice = Object.entries(where).filter(([, v]) => v.length > 1).map(q => q.join(' ')); assert(!twice.length, 'no word is given twice ' + twice);
  const { W } = await import(at('words.js')); await import(at('words-tools.js')); const src = fs.readFileSync(path.join(__dirname, '..', 'my-lift', 'docs.js'), 'utf8'), list = src.slice(src.indexOf('const LIST'), src.indexOf('const CERT')), ids = [...list.matchAll(/\['(\w+)', '/g)].map(q => q[1]).filter(q => q !== 'id' || 1);
  assert(ids.length > 40 && ids.every(k => W['dq_' + k]), 'every paper on the lists has a name: ' + ids.filter(k => !W['dq_' + k])); const fields = [...src.slice(src.indexOf('const FIELDS'), src.indexOf('const LONG')).matchAll(/'(\w+)'/g)].map(q => q[1]); assert(fields.every(k => W['na_' + k]), 'every field has a name: ' + fields.filter(k => !W['na_' + k]));
  const used = new Set([...src.matchAll(/\{(\w+)(?::\d+)?\}/g)].map(q => q[1])); assert(fields.every(k => used.has(k)), 'every field stands on a paper: ' + fields.filter(k => !used.has(k)));
  console.log(`MY LIFT: TOOLS PASSED (${n})`);
})().catch(e => { console.error(e.message); process.exit(1); });
