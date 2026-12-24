/* Lifts the company already services (installed before the app, or by someone else) join the register for AMC:
   one at a time with a short form, or many at once pasted from a spreadsheet. Each gets a visit plan from today to the
   contract's end (monthly by default, Maharashtra Lifts Rules 2026), a QR code, its licence if known, and the same
   service visits and breakdown tickets as a lift handed over in the app. No installation or warranty is claimed. */
const { launch, miss } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await page.waitForTimeout(6000);
  const act = (type, pid, data, as) => page.evaluate(([type, pid, data, as]) => perform(type, pid, data, { as, quiet: true }).then(r => ({ ok: r.ok, err: r.err && (r.err.k || r.err) })), [type, pid, data, as]);
  const tech = await page.evaluate(() => Object.values(S.users).find(u => u.active && u.role === 'tech').uid);
  const base = await page.evaluate(t => ({ name: 'Shanti Niwas Society', phone: '9822012345', address: 'Shanti Niwas, Karve Road, Kothrud, Pune', label: 'Wing A lift 1', make: 'Johnson', floors: '7', year: '2015',
    start: addMonthsISO(todayStr(), -3), end: addMonthsISO(todayStr(), 9), visits: 12, amount: '24000', tech: t, licNo: 'LIC-PUN-2016-0042', licExp: addMonthsISO(todayStr(), 8) }), tech);

  /* who may add, and what must be right */
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', base, tech)).err === 'err_role', 'a technician cannot add a lift to the register');
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', Object.assign({}, base, { phone: '98220' }), 'PADMIN')).err === 'err_phone', 'the contact needs a valid mobile number');
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', Object.assign({}, base, { end: base.start }), 'PADMIN')).err === 'err_al_dates', 'the contract must end after it starts');
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', Object.assign({}, base, { licExp: '' }), 'PADMIN')).err === 'err_fill', 'a licence number needs its valid-till date');
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', Object.assign({}, base, { visits: 0 }), 'PADMIN')).err === 'err_number', 'visits a year is a number from 1 to 24');

  /* the office adds it */
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM1', base, 'PADMIN')).ok, 'the office adds a lift it already services');
  const P = await page.evaluate(() => { const P = S.projects['AIEC-2612-AM1']; return { stage: P.stage, no: jobNo(P), visits: P.done.amc.visits, end: P.amcEnd, tech: P.tech, code: P.lift.code, label: P.lift.label, lic: liftLicenceOk(P), unlic: unlicensed(P), imported: !!P.done.imported, warr: inWarranty(P), today: todayStr() }; });
  assert(P.stage === 'amc' && P.imported && /^AIEC-[A-Z]{3}-\d{4}-\d{5}$/.test(P.no), 'it joins at the AMC stage with a job number: ' + P.no);
  assert(P.visits.length >= 8 && P.visits.length <= 10 && P.visits.every(d => d >= P.today && d <= P.end), 'monthly visits from today to the contract end only (' + P.visits.length + ')');
  assert(P.tech === tech && P.code && P.label === 'Wing A lift 1', 'the technician, QR code and sticker name are set');
  assert(P.lic && !P.unlic && !P.warr, 'its licence is recorded, it is not blocked as unlicensed, and no warranty is claimed');

  /* it behaves like any AMC lift: visit task for the technician, register row, tickets */
  const due = await page.evaluate(() => { const P = S.projects['AIEC-2612-AM1']; P.done.amc.visits[0] = todayStr(); return needs(P).filter(n => n.k === 'amc_visit').map(n => n.uids[0]); });
  assert(due.length === 1 && due[0] === tech, 'a visit due this week is a task for its technician');
  await page.evaluate(() => { loginAs(S.users.PADMIN); ACT.permsDone(); Notify.hide(); App.form = {}; go('lifts'); }); await page.waitForTimeout(250);
  const reg = await page.evaluate(() => document.querySelector('main').innerText);
  assert(/Wing A lift 1/.test(reg) && /Taken over for AMC/.test(reg) && /Add a lift you already service/.test(reg), 'the register lists it, marks it as taken over and offers both add buttons');
  assert((await act('TICKET_OPENED', 'AIEC-2612-AM1', { tid: 'T' + Date.now(), kind: 'breakdown', text: 'Lift stuck at 3rd floor', sev: 'breakdown' }, 'PADMIN')).ok, 'a breakdown can be raised on it');

  /* without a licence it is not shown as a lift that must stop */
  assert((await act('AMC_LIFT_ADDED', 'AIEC-2612-AM2', Object.assign({}, base, { label: 'Wing B', licNo: '', licExp: '', tech: '' }), 'PADMIN')).ok, 'a lift without its licence details can be added');
  assert(await page.evaluate(() => !unlicensed(S.projects['AIEC-2612-AM2']) && !S.projects['AIEC-2612-AM2'].tech), 'it is not treated as an unlicensed new installation, and its technician can be chosen later');

  /* many lifts from a pasted list */
  const rows = await page.evaluate(() => amcRows([
    'Name,Mobile,Address,Lift,Start,End,Visits,Amount,Licence,Valid till',
    `Ganga Apartments,9822011111,"Ganga Apts, Baner, Pune",Lift 1,${addMonthsISO(todayStr(), -1)},${addMonthsISO(todayStr(), 11)},12,18000,,`,
    `Yamuna Heights\t9822022222\tYamuna Heights, Aundh, Pune\tLift A\t${todayStr()}\t${addMonthsISO(todayStr(), 12)}\t\t\t\t`,
    `Bad Row,123,Somewhere,,2026-01-01,2025-01-01,12,,,`].join('\n')).map(x => ({ n: x.n, err: x.err && (x.err.k || x.err), visits: x.d.visits })));
  assert(rows.length === 3 && !rows[0].err && !rows[1].err && rows[2].err === 'err_phone', 'the header is skipped, good rows pass, a bad row is named with its line: ' + JSON.stringify(rows));
  assert(rows[1].visits === 12, 'an empty visits column takes the company\'s visits a year');
  const n0 = await page.evaluate(() => Object.keys(S.projects).length);
  const r = await page.evaluate(async () => { loginAs(S.users.PADMIN); for (const x of amcRows('Ganga Apartments,9822011111,"Ganga Apts, Baner, Pune",Lift 1,' + addMonthsISO(todayStr(), -1) + ',' + addMonthsISO(todayStr(), 11) + ',12,18000,,')) { const r = await perform('AMC_LIFT_ADDED', newPid(), x.d, { quiet: true }); if (!r.ok) return r.err; } return 'ok'; });
  assert(r === 'ok' && await page.evaluate(n => Object.keys(S.projects).length === n + 1, n0), 'a pasted row becomes a lift in the register');

  /* screens open without missing words in all three languages */
  for (const lang of ['en', 'hi', 'mr']) {
    await page.evaluate(l => { LANG = l; App.set.lang = l; loginAs(S.users.PADMIN); ACT.permsDone(); Notify.hide(); App.form = {}; go('lifts'); }, lang); await page.waitForTimeout(150);
    await page.evaluate(() => { const b = document.querySelector('[data-v="amcLift|"]'); b && b.click(); }); await page.waitForTimeout(150);
    await page.evaluate(() => go('lifts')); await page.evaluate(() => { const b = document.querySelector('[data-v="amcImport|"]'); b && b.click(); }); await page.waitForTimeout(150);
    await page.evaluate(() => go('project', { pid: 'AIEC-2612-AM1' })); await page.waitForTimeout(150);
  }
  /* a lift taken over has no handover, certificate or warranty of ours: no page and no paper may claim one */
  const papers = await page.evaluate(() => { const P = S.projects['AIEC-2612-AM1']; return { list: docItems(P).map(d => d.k), bundle: docBundle(P).replace(/<[^>]+>/g, ' '), line: warrantyLine(P), h: t('doc_handover'), w: t('doc_warranty') }; });
  assert(!papers.list.some(k => ['handover', 'cert', 'warranty', 'agreement', 'gad'].includes(k)) && papers.line === '', 'only papers that exist are offered for it: ' + papers.list);
  assert(!papers.bundle.includes(papers.h) && !papers.bundle.includes(papers.w) && /LIC-PUN-2016-0042/.test(papers.bundle), 'its file of papers holds its licence, and no handover or warranty of ours');
  const pg = await page.evaluate(() => { LANG = 'en'; App.set.lang = 'en'; loginAs(S.users.PADMIN); return ['', 'docs'].map(tab => { go('project', { pid: 'AIEC-2612-AM1', tab: tab || undefined }); return document.querySelector('main').innerText; }); });
  const claim = (pg.join('\n').match(/.*(Handed over on|Warranty|steps done).*/i) || [''])[0];
  assert(/Taken over for AMC/.test(pg[0]) && !claim, 'its page says "Taken over for AMC", not a handover, a warranty or installation steps' + (claim && ': ' + claim));
  const m = await miss(page); assert(!m.length, 'no missing words' + (m.length ? ': ' + m.join(' ') : ''));
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy/.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close(); console.log('AMC LIFT PASSED');
})().catch(e => { console.error(e); process.exit(1); });
