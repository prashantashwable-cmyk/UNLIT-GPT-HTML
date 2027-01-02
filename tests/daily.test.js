/* Daily work without searching: Back returns to the same place in a list (both looks), one person owns "record the payment",
   the office works from one list, and a paused job says who must act instead of offering Start (new look). */
const { launch, miss } = require('./lib');
const path = require('path');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  let { browser, page, errors } = await launch(); const bad = [];
  const ev = f => page.evaluate(new Function('return (' + f + ')')), W8 = ms => page.waitForTimeout(ms);
  const as = async u => { await page.evaluate(u => { loginAs(S.users[u]); ACT.permsDone(); Notify.hide(); go('home', {}, { replace: true }); }, u); await W8(400); };
  const start = async () => { await page.evaluate(() => { App.set.devNoInstallGate = true; App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await W8(6000); };
  /* a tap on a job far down the list, then Back, with the phone's own Back key as well */
  const place = async look => {
    await as('PADMIN'); await page.evaluate(() => go('projects')); await W8(300);
    for (const key of ['app', 'phone']) {
      const n = await page.evaluate(() => { const all = [...document.querySelectorAll('main [data-a="openProject"]')], e = all[Math.min(9, all.length - 1)]; e.scrollIntoView({ block: 'center' }); return e.dataset.v; }); await W8(150);
      const y = await ev('window.scrollY'); assert(y > 100, `${look}: the list is scrolled down (${Math.round(y)})`);
      await page.evaluate(v => document.querySelector(`main [data-a="openProject"][data-v="${v}"]`).click(), n); await W8(300);
      assert(await ev('App.route.name') === 'project' && await ev('window.scrollY') === 0, `${look}: the job opens at its top`);
      if (key === 'app') await page.evaluate(() => aiecBack()); else await page.goBack(); await W8(350);
      const seen = await page.evaluate(v => { const r = document.querySelector(`main [data-a="openProject"][data-v="${v}"]`).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, n);
      assert(await ev('App.route.name') === 'projects' && Math.abs(await ev('window.scrollY') - y) < 3 && seen, `${look}: Back (${key}) shows the same job again`);
    }
    await page.evaluate(() => go('projects')); await W8(200); assert(await ev('window.scrollY') === 0, `${look}: a page opened new starts at the top`);
  };

  await start(); await place('old look');

  /* one owner for each payment */
  const who = await ev(`(() => { const P = Object.values(S.projects).find(P => needs(P).some(n => n.k === 'record_payment')); const on = u => myTasks(S.users[u]).some(n => n.k === 'record_payment' && n.pid === P.id); return { id: P.id, sales: P.sales, s: on(P.sales), f: on('PFIN') }; })()`);
  assert(who.s && !who.f, 'recording a payment stands on the list of Sales only, Finance checks it');
  await page.evaluate(async uid => { await perform('USER_UPDATED', null, { uid, active: false }, { as: 'POWNER', quiet: true }); }, who.sales);
  assert(await ev(`myTasks(S.users.PFIN).some(n => n.k === 'record_payment' && n.pid === '${who.id}')`), 'when the Sales person has left, Finance gets it: no payment is forgotten');
  await page.evaluate(async uid => { await perform('USER_UPDATED', null, { uid: 'PFIN', active: false }, { as: 'POWNER', quiet: true }); }, who.sales);
  assert(await ev(`myTasks(S.users.PADMIN).some(n => n.k === 'record_payment' && n.pid === '${who.id}')`), 'with no Finance either, Admin gets it');

  /* ---- the new look, on a fresh phone */
  const mm0 = await miss(page); assert(!mm0.length, 'no missing words'); bad.push(...errors); await browser.close(); ({ browser, page, errors } = await launch());
  await page.goto('file://' + path.resolve(__dirname, '..', 'new', 'index.html')); await W8(800); await start(); await place('new look');
  for (const u of ['PADMIN', 'PSALES', 'PFIN', 'PQC', 'PTECH']) {
    await as(u);
    const r = await page.evaluate(() => { const m = document.querySelector('main'), n = App.tasks.length, work = App.tasks.filter(x => !['onb_profile', 'sign_contract', 'training', 'check_docs'].includes(x.k)).length, top = (m.querySelector('.n-now .n-ct').innerText.match(/Do this now\s+1 of (\d+)/) || [])[1], more = m.querySelector('details[data-fold="nmore"]'); const x = { n, work, top: +top || 0, all: +((m.querySelector('.n-all[data-v="nalerts"]') || { innerText: '' }).innerText.match(/\d+/) || [0])[0], dup: more ? more.querySelectorAll('.task[data-a="openTask"],details[data-fold="tasks"]').length : 0 }; go('nalerts'); x.list = document.querySelectorAll('main [data-a="openTask"]').length; return x; });
    assert((!r.top || r.top === r.work) && r.list === r.n && (!r.all || r.all === r.n) && !r.dup, `${u}: first page (1 of ${r.top || 1}), "See all" and Alerts agree (${r.n}), and nothing is listed twice`);
  }
  await as('PADMIN');
  assert(await page.$('details[data-fold="nmore"] details[data-fold="nmap"]:not([open])') && await page.$('details[data-fold="nmore"] details[data-fold="nplan"]'), 'the office: the map and the plan of the day stand inside "More"');
  await page.click('details[data-fold="nmore"] > summary'); await W8(300); await page.click('details[data-fold="nmap"] > summary'); await W8(400); await as('PADMIN');
  assert(await page.$('details[data-fold="nmap"][open] #hbox'), 'a map that was opened stays open');
  await as('PFIELD'); assert(await page.$('main #hbox') && !(await page.$('details[data-fold="nmap"]')), 'who rides all day has the map open on the first page');

  /* a paused job */
  const job = await ev(`(() => { const u = S.users.PSENIOR, n = myTasks(u).find(n => STEP_TASKS.includes(n.k)); return n && n.pid; })()`); assert(job, 'the technician has a job at the installation');
  await page.evaluate(p => { S.projects[p].blockers.forEach(b => b.open = false); (S.projects[p].holds || []).forEach(h => h.status = 'ended'); S.projects[p].incidents.forEach(i => i.open = false); }, job); await as('PSENIOR');
  assert(await page.$('.n-now [data-a="openTask"]') && !(await page.$('.n-pse')), 'a running job has its Start button');
  await page.evaluate(p => { S.projects[p].blockers.push({ id: 'B-T', reason: 'site', role: 'sales', open: true, t: nowISO(), by: 'PSENIOR', note: '' }); }, job); await as('PSENIOR');
  let txt = await page.innerText('.n-now');
  assert(/Paused/.test(txt) && /Sales must act\. Waiting since/.test(txt) && !(await page.$('.n-now .n-go[data-a="openTask"]')) && await page.$('.n-now [data-a="openProject"]'), 'a paused job names who must act and since when, has no Start, and can still be opened');
  await page.evaluate(p => { S.projects[p].blockers.pop(); S.projects[p].holds = [{ id: 'H-T', reason: 'customer', status: 'active', from: nowISO(), t: nowISO() }]; }, job); await as('PSENIOR');
  assert(/Admin must act/.test(await page.innerText('.n-now')), 'a job on hold waits for the Admin');
  await as('PADMIN'); await page.evaluate(() => go('nalerts')); await W8(200);
  const row = await page.evaluate(p => { const i = App.tasks.findIndex(n => n.k === 'hold_end' && n.pid === p), e = document.querySelector(`main [data-a="openTask"][data-v="${i}"]`); return e && e.innerText; }, job);
  assert(row && !/Paused/.test(row), 'for the Admin, ending the hold is open work, not a pause');
  const errs = bad.concat(errors).filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS|Service Worker|manifest|preload|credentials mode/i.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); console.log('DAILY WORK PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
