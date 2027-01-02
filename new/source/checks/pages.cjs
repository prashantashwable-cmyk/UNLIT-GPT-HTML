/* Opens every page and every step form that one person of the practice company can reach.   node pages.cjs PSENIOR mr [desk]
   Stops with an error when a page breaks, stays empty, shows "undefined", runs out of the screen, breaks a word in two or has a button too small for a finger. */
const { open, ready, practice, as, serve, CHECK } = require('./lib.cjs'); const [who = 'PADMIN', lang = 'en', desk] = process.argv.slice(2);
const LINKS = () => { const o = []; for (const e of document.querySelectorAll('#app [data-a]')) { const a = e.dataset.a, v = e.dataset.v || ''; if (!['nav', 'nav2', 'openProject', 'openProjectTab', 'wizOpen', 'openTask', 'tab', 'personOpen', 'drill', 'nHub'].includes(a)) continue; o.push(a === 'tab' && App.route.name === 'project' ? 'openProjectTab|' + App.route.p.pid + '|' + v : a === 'openTask' ? 'openTask|' + App.route.name + '|' + v : a + '|' + v); } return [...new Set(o)]; };
(async () => {
  const srv = await serve(), { p, err, end } = await open({ desk: !!desk, w: desk ? 1366 : 390, h: desk ? 768 : 844 }); await p.goto(srv.url); await ready(p); await practice(p);
  /* one lift taken over for AMC: it looks different from a lift that went through the app */
  await p.evaluate(() => perform('AMC_LIFT_ADDED', 'AIEC-2612-AM1', { name: 'Shanti Niwas', phone: '9822012345', address: 'Karve Road, Pune', label: 'Wing A lift 1', make: '', floors: '7', year: '', start: addMonthsISO(todayStr(), -3), end: addMonthsISO(todayStr(), 9), visits: 12, amount: '', tech: '', licNo: 'LIC-1', licExp: addMonthsISO(todayStr(), 8) }, { as: 'PADMIN', quiet: true })); await as(p, who, lang);
  /* the parts that are hidden until the owner turns them on are looked at too */
  await p.evaluate(async () => { for (const k of ['showMarket', 'showRank']) await perform('CONFIG_SET', null, { key: k, value: 1 }, { as: 'POWNER', quiet: true }); });
  await p.evaluate(() => { App.set.fold = new Proxy({}, { get: () => true }); }); const q = ['nav|home'], had = new Set(q), seen = {}; let n = 0, bad = 0;
  while (q.length && n < 260) {
    const it = q.shift(), i = it.indexOf('|'), a = it.slice(0, i), v = it.slice(i + 1); let sig = ''; err.length = 0;
    try { sig = await p.evaluate(async ([a, v]) => { closeSheet(); W = null; App.ovClose = null; if (a === 'openTask') { const [r, k] = v.split('|'); if (App.route.name !== r) go(r === 'project' ? 'home' : r, {}); ACT.openTask(k); } else await ACT[a](v); await new Promise(r => setTimeout(r, 60)); const r = App.route, q1 = r.p || {}; return r.name + ' ' + (r.name === 'wiz' ? (typeof W !== 'undefined' && W && (W.k || W.w) || q1.w || '') : r.name === 'project' ? (S.projects[q1.pid] || {}).stage + ' ' + (q1.tab || '') : Object.values(q1).filter(x => typeof x === 'string' && x.length < 24 && !/\d/.test(x)).join(' ')); }, [a, v]); }
    catch (e) { bad++; console.log('BROKEN', it, e.message.slice(0, 200)); continue; }
    if (seen[sig]) continue; seen[sig] = 1; n++; await p.waitForTimeout(60); const l = (await p.evaluate(CHECK)).concat(err.map(e => 'error: ' + e.slice(0, 200))); if (l.length) { bad++; console.log(sig.trim() + ' [' + it + ']\n   ' + l.join('\n   ')); }
    for (const x of await p.evaluate(LINKS)) if (!had.has(x) && !/logout|practice$/i.test(x)) { had.add(x); q.push(x); }
  }
  console.log(`${who} ${lang}: ${n} pages, ${bad} with something wrong`); await end(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(who, 'STOP', e.message.slice(0, 300)); process.exit(2); });
