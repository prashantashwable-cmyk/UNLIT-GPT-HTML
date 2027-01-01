/* Two promises the app must keep (version 117).
   1. A stranger who wants a lift really reaches the office. Where the company's server is known there is one button, "New lift",
      and it sends. The message made by hand is only the way out without a server, and it never says it is already sent.
   2. Sample prices never reach a customer. Until the Owner approves costs and margin of a real company, the rough price is closed,
      no quotation can be sent, no message carries the amount, and the Owner gets one task that opens the right page. */
const { launch, miss } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { startLocal } = await import('../server/local.mjs');
  const srv = await startLocal(0, {}), url = 'http://127.0.0.1:' + srv.port;
  const { browser, page, errors } = await launch();
  const ev = f => page.evaluate(new Function('return (' + f + ')')), main = () => page.innerText('main'), W8 = ms => page.waitForTimeout(ms);
  const act = (type, pid, data, as) => page.evaluate(([type, pid, data, as]) => perform(type, pid, data, { as, quiet: true }).then(r => ({ ok: r.ok, err: r.err ? JSON.stringify(r.err) : '' })), [type, pid, data, as]);
  const ok = async (type, pid, data, as) => { const r = await act(type, pid, data, as); if (!r.ok) throw new Error(`ASSERT: ${as} ${type}: ${r.err}`); };
  const has$ = async () => /₹\s?\d/.test(await main());

  /* ---- a stranger's phone: nothing of any company on it */
  await page.evaluate(async () => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; await loadMode('real'); App.me = null; App.form = {}; go('door', { kind: 'cust' }); }); await W8(250);
  assert(await ev('App.mode === "real" && !S.org && !joinSrv()'), 'a stranger\'s phone without a server address');
  assert(await page.$('[data-v="enquiry"]') && !(await page.$('[data-a="custNewGuest"]')), 'without a server the message by hand is offered');
  assert(!(await page.$('[data-v="priceGuess"]')), 'no rough price: nobody approved prices');
  await page.evaluate(() => { App.form = { rqName: 'Ravi K', rqPhone: '9876543210', rqAddr: 'Baner', rqFloors: '4', rqWho: 'owner' }; go('enquiry'); }); await W8(150);
  await page.click('[data-a="enqMake"]'); await W8(250);
  let txt = await main();
  assert(await ev('App.route.name === "reqSent"') && /Not sent yet/.test(txt) && !/Keep your phone on/.test(txt), 'the message by hand says it is not sent yet');

  await page.evaluate(u => { App.defaultSrv = u; go('door', { kind: 'cust' }); }, url); await W8(200);
  const door = await page.$$eval('main .tile', xs => xs.map(x => x.dataset.a + ':' + x.dataset.v));
  assert(door[0] === 'custNewGuest:' && !door.some(x => /enquiry|priceGuess/.test(x)), 'with the server there is one button for a new lift, and it stands first: ' + door.join(' '));
  await page.evaluate(() => { App.form = { pgArea: 'Baner', pgKind: 'house', pgStops: '4', pgPeople: '6', pgCabin: 'ss', pgShown: true }; go('priceGuess'); }); await W8(200);
  assert(!(await has$()) && /after a free visit/.test(await main()) && await page.$('[data-a="custNewGuest"]'), 'the price page opened by an old link shows no rupees, and leads to "New lift"');

  /* ---- a real company that has not touched its sample prices */
  await page.evaluate(async () => {
    const add = async (uid, role, name) => { const r = await perform('USER_ADDED', null, { uid, name, role, salt: 's', pin: await pinHash('1111', 's'), pinLen: 4 }, { as: 'OWN1', quiet: true }); if (!r.ok) throw new Error(JSON.stringify(r.err)); };
await perform('ORG_CREATED', null, { orgId: 'ORG-T1', name: 'Test Lifts' }, { as: 'OWN1', quiet: true }); await add('OWN1', 'owner', 'Owner One');
    await add('ADM1', 'admin', 'Admin One'); await add('SAL1', 'sales', 'Sales One'); await add('FLD1', 'field', 'Field One');
  });
  const photos = () => ev(`Array.from({ length: 2 }, () => ({ id: 'E' + rid(10), m: 'x', kind: 'photo', label: 'b', t: nowISO(), gps: null, hash: 'h' + rid(8), dev: 'd', q: {} }))`);
  const job = async (pid, name, phone) => {
    await ok('LEAD_CREATED', pid, { safe: true, ev: await photos(), gps: null, address: name + ' Park, Pune', name, phone, shaft: 'yes', floors: 5, dupOf: [], consent: { call: 'yes', whatsapp: 'yes' } }, 'FLD1');
    await ok('LEAD_ACCEPTED', pid, {}, 'SAL1'); await ok('CONTACT_LOGGED', pid, { channel: 'call', outcome: 'interested', note: '' }, 'SAL1');
    await ok('REQ_SAVED', pid, { req: { use: 'apartment', stops: 5, capacity: '6', type: 'auto', finish: 'ss', shaft: 'yes', power: 'yes', timeline: '3m' } }, 'SAL1');
    await ok('QUOTE_CREATED', pid, { discountPct: 0 }, 'SAL1');
    if (await ev(`S.projects["${pid}"].stage`) === 'quote_approval') await ok('QUOTE_DECISION', pid, { decision: 'approve', reason: 'OK' }, 'OWN1');
  };
  /* 60% is added on the cost: 6,00,000 sells at 9,60,000. A quotation from before this rule (no mark) keeps its price for ever */
  const mg = await page.evaluate(() => { const c = Object.assign({}, DEFAULT_CONFIG, { costAuto: 600000, install: 0, transport: 0 }), r = { type: 'auto', stops: 2, capacity: '4' }, a = calcQuote(c, r, 0), b = calcQuote(c, r, 0, true); return [a.price, a.margin, a.mc, b.price, b.margin, b.mc || 0, calcQuote(c, r, 25).why.includes('below_floor'), calcQuote(c, r, 26).why.includes('below_floor')]; });
  assert(JSON.stringify(mg) === '[960000,60,1,1500000,60,0,false,true]', 'margin on the cost: ' + JSON.stringify(mg));
  await job('AIEC-T001', 'Asha', '9822055501'); await job('AIEC-T002', 'Bina', '9822055502');
  assert(await ev('S.projects["AIEC-T001"].stage === "quote_ready" && !pricesOk()'), 'a quotation can be made while prices are not approved');
  const rp = await page.evaluate(() => { const was = S.projects['AIEC-T001'].quotes[0], evs = EVENTS.map(e => e.type === 'QUOTE_CREATED' && e.pid === 'AIEC-T001' ? Object.assign({}, e, { data: { discountPct: 0 } }) : e), o = rebuild(evs).projects['AIEC-T001'].quotes[0], same = rebuild(EVENTS).projects['AIEC-T001'].quotes[0]; S = rebuild(EVENTS); return { mark: was.mc, same: same.price === was.price, up: Math.abs(was.price / was.cost - 1.6) < .001, old: Math.abs(o.price / o.cost - 2.5) < .001 }; });
  assert(rp.mark === 1 && rp.same && rp.up && rp.old, 'a new quotation is marked and stays the same after a restart; one without the mark keeps the old price: ' + JSON.stringify(rp));
  let r = await act('QUOTE_SENT', 'AIEC-T001', { channel: 'whatsapp' }, 'SAL1');
  assert(!r.ok && /err_prices_first/.test(r.err), 'but it cannot be sent');
  assert(await ev('myTasks(S.users.OWN1).filter(n => n.k === "approve_prices").length') === 1, 'the Owner has one task for both waiting quotations');
  assert(await ev('!myTasks(S.users.SAL1).some(n => n.k === "send_quote") && myWaits(S.users.SAL1).filter(n => n.k === "wait_prices").length === 2'), 'Sales has no task they cannot do, and sees what they wait for');

  await page.evaluate(() => { loginAs(S.users.SAL1); ACT.permsDone(); Notify.hide(); wiz('send', 'AIEC-T001'); }); await W8(300);
  assert(/has not approved the prices/.test(await main()) && !(await page.$('main a[href*="wa.me"]')) && !(await page.$('[data-a="openDoc"]')) && !(await page.$('[data-a="openPrices"]')), 'the send page says why, and offers no WhatsApp and no paper');
  assert(!(await page.$('[data-a="wizNext"]')), 'and no button that says it was given');
  await page.evaluate(() => { W = null; wiz('wa', 'AIEC-T001'); }); await W8(250);
  const tpl = await page.$$eval('main [data-k="tpl"]', xs => xs.map(x => x.dataset.v));
  assert(tpl.includes('intro') && !tpl.includes('quote') && await ev('waVars(S.projects["AIEC-T001"]).total') === '', 'no ready message carries the amount: ' + tpl.join(' '));
  await page.evaluate(() => { W = null; go('doc', { pid: 'AIEC-T001', kind: 'quote' }); }); await W8(250);
  assert(/Do not give this to the customer/.test(await main()), 'the paper says it is a draft');

  await page.evaluate(() => { loginAs(S.users.OWN1); ACT.permsDone(); Notify.hide(); go('home'); }); await W8(250);
  const i = await ev('(App.tasks || myTasks(App.me)).findIndex(n => n.k === "approve_prices")');
  await page.evaluate(i => ACT.openTask(String(i)), i); await W8(300);
  assert(await ev('App.route.name') === 'rules' && /₹6,00,000/.test(await main()) && /₹9,60,000/.test(await main()) && /before GST/.test(await main()), 'the task opens the price rules, with an example of what the margin means');
  await ok('CONFIG_SET', null, { approve: 'pricing' }, 'OWN1');
  assert(await page.evaluate(() => { let to = ''; const g = ACT.rgJump; ACT.rgJump = v => { to = v; }; ACT.openPrices(); ACT.rgJump = g; return to; }) === 'margins', 'after the costs the same task opens the margin');
  assert(!(await act('QUOTE_SENT', 'AIEC-T001', { channel: 'whatsapp' }, 'SAL1')).ok, 'costs alone are not enough: the margin is half of the price');
  await ok('CONFIG_SET', null, { approve: 'margins' }, 'OWN1');
  assert(await ev('!myTasks(S.users.OWN1).some(n => n.k === "approve_prices") && myTasks(S.users.SAL1).filter(n => n.k === "send_quote").length === 2'), 'after the approval both quotations wait with Sales');
  await ok('QUOTE_SENT', 'AIEC-T001', { channel: 'whatsapp' }, 'SAL1');
  assert(await ev('S.projects["AIEC-T001"].stage') === 'quoted', 'and can be sent');

  /* a changed price closes the door again, what went out stays valid */
  await ok('CONFIG_SET', null, { key: 'costAuto', value: 123456 }, 'OWN1');
  assert(!(await act('QUOTE_SENT', 'AIEC-T002', { channel: 'whatsapp' }, 'SAL1')).ok, 'a changed price needs a new approval');
  assert(await ev('waVars(S.projects["AIEC-T001"]).total') !== '', 'a quotation that was already sent keeps its amount in messages');
  const old = await page.evaluate(async () => { const n = EVENTS.length, s = App.set.mode; App.set.mode = 'real'; await loadMode('real'); return { same: EVENTS.length === n, st: S.projects['AIEC-T001'].stage, s }; });
  assert(old.same && old.st === 'quoted', 'after a restart every record still counts');

  /* the rough price opens for strangers on this phone only with approved prices, and books through the server */
  await ok('CONFIG_SET', null, { approve: 'pricing' }, 'OWN1');
  await page.evaluate(() => { App.me = null; App.form = {}; go('door', { kind: 'cust' }); }); await W8(200);
  assert(await page.$('[data-v="priceGuess"]'), 'with approved prices the rough price is offered');
  await page.click('[data-v="priceGuess"]'); await W8(200); await page.fill('[data-f="pgArea"]', 'Kothrud, Pune');
  for (const v of ['pgKind|house', 'pgStops|4', 'pgPeople|6', 'pgCabin|ss']) { await page.click(`[data-a="pgSet"][data-v="${v}"]`); await W8(80); }
  await page.click('[data-a="pgShow"]'); await W8(200); assert(await has$(), 'a range is shown');
  await page.click('[data-a="pgBook"][data-v="in"]'); await W8(300);
  assert(await ev('W && W.id === "custLead" && W.ctx.guest && W.ctx.address === "Kothrud, Pune" && W.ctx.floors === 4 && /Rough price seen/.test(W.ctx.note)'), 'booking the visit opens "New lift" with the answers filled in');
  assert(await page.evaluate(() => { const o = { v: 2, kind: 'enq', rid: 'RAAAA2222', name: 'Asha', phone: '9890011223', secret: 'a'.repeat(24), pin: 'x', salt: 's', pinLen: 4, address: 'Kothrud', shaft: 'yes', bType: 'new', need: '3m', floors: 4, note: 'Rough price seen', photos: [1, 2].map(() => ({ data: 'data:image/jpeg;base64,AAAA' })) };
    return enqCheck(o).note === 'Rough price seen' && !enqCheck(Object.assign({}, o, { note: 'x'.repeat(301) })) && !!enqCheck(Object.assign({}, o, { note: undefined })); }), 'the office accepts the note, refuses one that is too long, and still reads requests of older phones');

  /* practice keeps its sample prices */
  await page.evaluate(() => { W = null; enterPractice(); }); await W8(6000);
  assert(await ev('App.mode === "practice" && pricesOk()') && !(await ev('S.order.some(id => needs(S.projects[id]).some(n => n.k === "approve_prices"))')), 'practice works as before');
  const mm = await miss(page); assert(!mm.length, 'no missing words' + (mm.length ? ': ' + mm.join(' ') : ''));
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy/.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); await srv.close(); console.log('PRICE GATE PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
