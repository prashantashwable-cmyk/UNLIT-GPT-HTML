/* No typing and approving twice, without weakening a check. A second site inspection shows the numbers of the visit before: QC confirms
   each one with a tap, the record says which were only confirmed, and everything that failed (or that its repair may have changed) is
   measured again. The final inspection shows the last results for information only. The pay of a week is approved on one page, one record each. */
const { launch, miss } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  const ev = f => page.evaluate(new Function('return (' + f + ')')), W8 = ms => page.waitForTimeout(ms), main = () => page.innerText('main');
  const act = (type, pid, data, as) => page.evaluate(([type, pid, data, as]) => perform(type, pid, data, { as, quiet: true }).then(r => ({ ok: r.ok, err: r.err ? JSON.stringify(r.err) : '' })), [type, pid, data, as]);
  await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await W8(6000);
  const pid = await ev(`Object.values(S.projects).find(P => P.stage === 'qc_site' && !P.qcSite.length).id`), qc = await ev(`S.projects['${pid}'].qc || 'PQC'`);
  await page.evaluate(qc => { loginAs(S.users[qc]); ACT.permsDone(); Notify.hide(); }, qc);
  const step = async sid => { await page.evaluate(sid => { W.ctx.can = 'yes'; W.sid = sid; render(); }, sid); await W8(150); };

  /* first visit: nothing to show */
  await page.evaluate(p => wiz('qcsite', p), pid); await W8(200); await step('meas');
  assert(!(await page.$('[data-a="qcSame"]')) && !/Last visit/.test(await main()), 'a first visit has no old numbers');
  const gaps = await ev(`floorGaps(S.projects['${pid}'])`), min = await ev('({ w: +S.config.tolWidth, d: +S.config.tolDepth, p: +S.config.tolPit, h: +S.config.tolHead })');
  const photos = await ev(`Array.from({ length: 2 }, () => ({ id: 'E' + rid(10), m: 'x', kind: 'photo', label: 'qc_site', t: nowISO(), gps: null, hash: 'h' + rid(8), dev: 'practice', q: {} }))`);
  const meas = { width: min.w + 50, depth: min.d + 50, pit: min.p - 100, head: min.h + 100 }, floors = Array(gaps).fill(3000), checks = { plumb: 'no', pit_dry: 'yes', power3: 'yes', barricade: 'yes', access: 'yes' };
  let r = await act('QC_SITE_RESULT', pid, { meas, door: { w: 900, h: 2100 }, floors, checks, outcome: 'corrections', variation: false, items: [{ text: 'Plaster the wall', due: '2030-01-01' }], ev: photos }, qc);
  assert(r.ok, 'the first visit asks for corrections ' + r.err);

  /* the second visit */
  await page.evaluate(p => { S.projects[p].corrections.forEach(c => { c.done = { t: nowISO(), by: 'PCUST', ev: [] }; }); S.projects[p].stage = 'qc_site'; }, pid);
  await page.evaluate(p => { W = null; wiz('qcsite', p); }, pid); await W8(200); await page.evaluate(() => { W.ctx.meas = {}; W.ctx.door = {}; W.ctx.floors = []; W.ctx.checks = {}; W.ctx.same = {}; }); await step('meas');
  const keys = await page.$$eval('[data-a="qcSame"]', xs => xs.map(x => x.dataset.v));
  assert(await ev('["width","depth","pit","head"].every(m => W.ctx.meas[m] == null)'), 'every field starts empty: an old number never passes as a new one');
  assert(keys.join() === `meas.head|${meas.head}`, 'only what passed can be confirmed: the pit was too low, and a wall that was not straight may have changed width and depth: ' + keys.join(' '));
  let txt = await main();
  assert((txt.match(/Measure it again/g) || []).length === 3, 'the other three say "Measure it again" with the last number');
  await page.click('[data-a="wizNext"]'); await W8(150); assert(await ev('W.sid') === 'meas', 'the step cannot be left with empty fields');
  await page.click('[data-a="qcSame"]'); await W8(150);
  assert(await ev(`+W.ctx.meas.head`) === meas.head && /Same as last visit/.test(await main()), 'one tap confirms the head room');
  for (const [k, v] of [['width', min.w + 20], ['depth', min.d + 30], ['pit', min.p + 10]]) await page.fill(`#${await ev(`fid('meas.${k}')`)}`, String(v));
  await page.click('[data-a="wizNext"]'); await W8(200); assert(await ev('W.sid') === 'door', 'on to the door');
  await page.click('[data-a="qcSame"][data-v^="door.w"]'); await W8(100); await page.click('[data-a="qcSame"][data-v^="door.h"]'); await W8(100);
  for (let i = 0; i < gaps; i++) { await page.click(`[data-a="qcSame"][data-v^="floors.${i}|"]`); await W8(80); }
  /* a number that is changed after the tap counts as measured */
  await page.fill(`#${await ev(`fid('door.h')`)}`, '2050');
  await page.click('[data-a="wizNext"]'); await W8(200); assert(await ev('W.sid') === 'checks' && await ev('Object.keys(W.ctx.checks).length') === 0, 'the yes/no checks are answered again, none is filled in');
  txt = await main(); assert(/Last visit: No/.test(txt) && /Last visit: Yes/.test(txt), 'the last answers are shown beside them');
  await page.evaluate(ph => { QC_SITE_CHECKS.forEach(k => { W.ctx.checks[k] = 'yes'; }); W.ctx.ph = ph; W.ctx.outcome = 'approved'; }, photos.map((e, i) => Object.assign({}, e, { id: 'ESECOND' + i }))); await step('review');
  assert(/Not measured again, confirmed at the site: .*Headroom|Not measured again, confirmed at the site/.test(await main()), 'the last page names what was only confirmed');
  await page.click('[data-a="wizNext"]'); await W8(400);
  const q = await ev(`S.projects['${pid}'].qcSite.slice(-1)[0]`);
  assert(q.outcome === 'approved' && q.same.includes('meas.head') && q.same.includes('door.w') && !q.same.includes('door.h') && !q.same.includes('meas.pit'), 'the record keeps which numbers were confirmed and which were measured: ' + q.same.join(' '));

  /* final inspection: old results are information, never an answer */
  const fp = await ev(`(Object.values(S.projects).find(P => P.stage === 'qc_final') || Object.values(S.projects).find(P => P.stage === 'installing')).id`);
  await page.evaluate(p => { const P = S.projects[p]; P.stage = 'qc_final'; P.qcFinal.push({ t: nowISO(), by: 'PQC', checks: Object.fromEntries(QC_FINAL_CHECKS.map((k, i) => [k, i ? 'pass' : 'fail'])), crit: Object.fromEntries(QC_CRITICAL.map(k => [k, 'pass'])), vals: { level: 5, load: 400, ard: 10 }, outcome: 'fail', items: [], ev: [] }); W = null; return wiz('qcfinal', p); }, fp); await page.evaluate(() => { W.sid = 'checks'; render(); }); await W8(200);
  assert(/Last visit: Fail/i.test(await main()) && await ev('Object.keys(W.ctx.checks).length') === 0 && !(await page.$('[data-a="qcSame"]')), 'final inspection: the last result is shown, every check is done again');
  await page.evaluate(() => { W.sid = 'vals'; render(); }); await W8(150);
  assert(/Test it again after the repair/.test(await main()) && !(await page.$('[data-a="qcSame"]')) && await ev('Object.keys(W.ctx.vals).length') === 0, 'the safety tests are never confirmed from an old number');

  /* the pay of a week on one page */
  await page.evaluate(() => { W = null; loginAs(S.users.PADMIN); ACT.permsDone(); Notify.hide(); go('home'); }); await W8(300);
  const week = await ev(`(() => { const m = {}; myTasks(S.users.PADMIN).filter(n => n.k === 'approve_pay').forEach(n => { m[n.week] = (m[n.week] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0]; })()`);
  assert(week && week[1] > 1, `practice has a week with more than one person waiting (${week})`);
  const i = await page.evaluate(w => (App.tasks = myTasks(App.me)).findIndex(n => n.k === 'approve_pay' && n.week === w), week[0]); await page.evaluate(i => ACT.openTask(String(i)), i); await W8(300);
  assert(await ev('W.id') === 'payWeek' && (await page.$$('main [data-a="toggle"]')).length === week[1], 'the task opens the whole week: everybody who waits, each with days and amount');
  txt = await main(); assert(/\d+ days?, \d+ items/.test(txt) && /₹/.test(txt) && await page.$$eval('main details', xs => xs.every(x => !!x.querySelector('.list-item'))), 'the work behind each amount can be opened');
  const people = await ev('payWaits(W.opts.week).map(([x, w]) => [x.uid, w.total])'), out = people[0][0];
  await page.click(`main [data-a="toggle"][data-k="off.${out}"]`); await W8(150); assert(/Left out/.test(await main()), 'one person can be left out');
  const before = await ev('EVENTS.length'); await page.click('[data-a="wizNext"]'); await W8(500);
  const made = await page.evaluate(n => EVENTS.slice(n).filter(e => e.type === 'PAY_APPROVED').map(e => [e.data.uid, e.data.amount, e.by]), before);
  assert(made.length === people.length - 1 && made.every(([u, a, by]) => u !== out && by === 'PADMIN' && a === people.find(x => x[0] === u)[1]), `each person has their own record (${made.length}), the one left out has none`);
  assert(await page.evaluate(([w, out]) => { const n = myTasks(S.users.PADMIN).filter(n => n.k === 'approve_pay' && n.week === w); return n.length === 1 && n[0].uid === out; }, [week[0], out]), 'the person left out still waits for an answer');
  const j = await page.evaluate(w => (App.tasks = myTasks(App.me)).findIndex(n => n.k === 'approve_pay' && n.week === w), week[0]); await page.evaluate(i => { W = null; ACT.openTask(String(i)); }, j); await W8(250);
  assert(await ev('W.id') === 'payApprove', 'one person alone opens their own page, where the amount can be changed with a reason');
  const mm = await miss(page); assert(!mm.length, 'no missing words' + (mm.length ? ': ' + mm.join(' ') : ''));
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy/.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); console.log('SECOND VISIT AND WEEK PAY PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
