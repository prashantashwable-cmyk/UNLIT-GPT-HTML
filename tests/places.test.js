/* The new look's "Me": at most twelve places for every kind of person. Pages about one subject are joined by tabs, the marketplace and the
   good work board wait for the owner's switch, and nothing got lost: every page the app offers this person is still one door and one tab away. */
const { launch } = require('./lib'), path = require('path');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  const ev = f => page.evaluate(new Function('return (' + f + ')')), W8 = ms => page.waitForTimeout(ms);
  const DOORS = `[...document.querySelectorAll('main .tiles>.tile[data-a="nav"],main .tiles>.tile[data-a="nav2"]')].map(e => e.dataset.v.split('|')[0])`;
  const ROLES = ['POWNER', 'PADMIN', 'PFIN', 'PSALES', 'PFIELD', 'PQC', 'PSUP', 'PPART1', 'PSENIOR', 'PCUST'];
  const start = async () => { await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await W8(6000); };
  const me = async who => { await page.evaluate(w => { loginAs(S.users[w]); App.set.perms = true; ACT.permsDone && ACT.permsDone(); Notify.hide(); go('me'); }, who); await W8(120); return ev(DOORS); };
  /* what the app offers each person, read in the old look */
  await start(); const was = {}; for (const r of ROLES) was[r] = [...new Set(await me(r))];
  assert(!was.PADMIN.includes('leaders') && !(await ev('menuOn("rank")')), 'the good work board is out of the menu until the owner turns it on');
  await page.goto('file://' + path.resolve(__dirname, '../new/index.html')); await W8(2500); await start();
  for (const r of ROLES) {
    const d = await me(r); assert(d.length <= 12, `${r}: ${d.length} places on Me (the app has ${was[r].length})`);
    const seen = new Set(await page.$$eval('nav.nav [data-v]', xs => xs.map(x => x.dataset.v))); for (const k of d) { await page.evaluate(() => go('me', {}, { replace: true })); await page.evaluate(k => document.querySelector(`main .tile[data-v="${k}"],main .tile[data-v^="${k}|"]`).click(), k); await W8(60); seen.add(k); for (const x of await page.$$eval('.n-hub button', xs => xs.map(x => x.dataset.v.split('|')[0]))) seen.add(x); }
    const lost = was[r].filter(k => !seen.has(k)); assert(!lost.length, `${r}: every page is still there` + (lost.length ? ', missing: ' + lost.join(' ') : ''));
  }
  /* tabs: Back goes to where the person came from, not through the tabs */
  await me('PADMIN'); await page.click('main .tile[data-v="audit"]'); await W8(150); await page.click('.n-hub [data-v="problems"]'); await W8(120); await page.click('.n-hub [data-v="access"]'); await W8(120);
  assert(await ev('App.route.name') === 'access' && await page.$eval('.n-hub .on', e => e.getAttribute('aria-current')) === 'page', 'the tabs open the other two history pages');
  await page.click('[data-a="back"]'); await W8(120); assert(await ev('App.route.name') === 'me', 'Back returns to Me');
  await page.evaluate(() => go('worker', { uid: 'PSENIOR' })); await W8(120); assert(!(await page.$('.n-hub')), 'the page of somebody else has no tabs of mine');
  /* hidden is not gone, and the owner's switch brings it back */
  await page.evaluate(() => go('leaders', { m: '' })); await W8(120); assert(await ev('App.route.name') === 'leaders' && /Good work board/.test(await page.innerText('#app')), 'the hidden page itself still opens');
  await page.evaluate(() => perform('CONFIG_SET', null, { key: 'showRank', value: 1 }, { as: 'POWNER', quiet: true })); await me('PADMIN'); await page.click('main .tile[data-v="users"]'); await W8(150);
  assert(await page.$('.n-hub [data-v^="leaders"]'), 'after the owner turned it on, the good work board stands under People');
  await page.evaluate(() => { Object.values(S.posts).forEach(p => { p.status = 'closed'; }); }); await me('PPART1'); assert(!(await ev(DOORS)).includes('jobs'), 'no job is offered: the marketplace is not in the menu');
  await page.evaluate(() => perform('CONFIG_SET', null, { key: 'showMarket', value: 1 }, { as: 'POWNER', quiet: true }).then(() => { Object.values(S.posts).forEach(p => { p.status = 'closed'; }); })); await me('PPART1'); assert((await ev(DOORS)).includes('jobs'), 'the switch brings the marketplace back');
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS|Service Worker|manifest|preload|credentials mode/i.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); console.log('PLACES PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
