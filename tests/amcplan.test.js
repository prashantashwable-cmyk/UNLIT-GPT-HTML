/* Monthly visits are the default from AMC_PLAN_FROM on. The state is worked out again from all records after every update, so
   a lift handed over before that day must keep the plan it was given (4 visits, same dates): its finished visits stay at
   their own dates and nothing becomes late by itself. A number the office saved or approved earlier stays its number, and
   papers signed earlier keep the number that was agreed. */
const { launch } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await page.waitForTimeout(6000);
  const r = await page.evaluate(() => {
    const keep = S, day = 864e5;
    /* the practice records as if they were a real company's, moved by whole days (dates inside them too) to about `days` from the start day;
       the practice's own rule records are left out: only the ones the check adds count */
    const last = Math.max(...EVENTS.map(e => Date.parse(e.t)));
    const at = (days, extra = []) => {
      const by = Math.floor((Date.parse(AMC_PLAN_FROM) - last) / day + days) * day;
      const mv = x => JSON.parse(JSON.stringify(x).replace(/\b20\d\d-\d\d-\d\d(T[\d:.]+Z)?/g, m => { const d = new Date(Date.parse(m.length > 10 ? m : m + 'T12:00:00Z') + by).toISOString(); return m.length > 10 ? d : d.slice(0, 10); }));
      const list = EVENTS.filter(e => !(e.type === 'CONFIG_SET' && (e.data.key === 'amcVisits' || e.data.approve === 'service'))).map(e => Object.assign({}, e, { t: mv(e.t), data: e.type === 'ORG_CREATED' ? Object.assign({}, e.data, { orgId: 'ORG-REAL' }) : mv(e.data || {}) }));
      const own = Object.values(keep.users).find(u => u.role === 'owner').uid, i = list.findIndex(e => e.type === 'PROJECT_CREATED' || e.type === 'LEAD_CREATED' || e.pid);
      extra.forEach((d, k) => list.splice(i + k, 0, { id: 'X-' + k, n: 1, t: list[i].t, by: own, type: 'CONFIG_SET', pid: null, data: d, dev: 'X', v: EV_V }));
      const st = rebuild(list), L = Object.values(st.projects).filter(P => P.done && P.done.amc && !(P.renewals || []).length);
      const was = S; S = st; const paper = L.filter(P => P.quotes && P.quotes.length).slice(0, 1).map(P => [handoverSummary(P), agreeKeyPoints(P)].map(h => h.replace(/<[^>]+>/g, ' ')))[0]; S = was;
      return { n: L.length, plan: [...new Set(L.map(P => P.done.amc.visits.length))], gap: L[0] && Math.round((Date.parse(L[0].done.amc.visits[1]) - Date.parse(L[0].done.amc.visits[0])) / day), rej: st.rejected.map(x => x.ev.type + ' ' + JSON.stringify(x.err)).slice(0, 3), paper };
    };
    const out = { before: at(-2), after: at(4000), saved: at(-2, [{ key: 'amcVisits', value: 6 }]), appr: at(-2, [{ approve: 'service' }]), practice: null };
    const D = Object.values(keep.projects).filter(P => P.done && P.done.amc && !(P.renewals || []).length); out.practice = [...new Set(D.map(P => P.done.amc.visits.length))];
    /* approved before the start day, handed over after it: still the approved number */
    const c = { config: Object.assign({}, DEFAULT_CONFIG, { _amcSet: true, amcVisits: 4 }), org: { id: 'ORG-REAL' } }; out.later = amcPlan(c, new Date(Date.parse(AMC_PLAN_FROM) + 40 * day).toISOString(), new Date('2027-02-03T06:00:00Z')).length;
    const fresh = { config: Object.assign({}, DEFAULT_CONFIG), org: { id: 'ORG-REAL' } }; out.fresh = amcPlan(fresh, AMC_PLAN_FROM, new Date('2027-01-31T06:00:00Z'));
    S = keep; return out;
  });
  assert(r.before.n > 0 && !r.before.rej.length, 'there are handed over lifts to look at, and no record is refused: ' + r.before.n + ' ' + r.before.rej);
  assert(JSON.stringify(r.before.plan) === '[4]' && r.before.gap === 91, 'a lift handed over before the start day keeps 4 visits, 91 days apart: ' + r.before.plan + ' / ' + r.before.gap);
  assert(JSON.stringify(r.after.plan) === '[12]' && r.after.gap >= 28 && r.after.gap <= 31, 'a lift handed over after it gets monthly visits: ' + r.after.plan + ' / ' + r.after.gap);
  assert(JSON.stringify(r.saved.plan) === '[6]', 'a number the office saved is used, before the start day too: ' + r.saved.plan);
  assert(JSON.stringify(r.appr.plan) === '[4]' && r.later === 4, 'a number the office approved while it was 4 stays 4: ' + r.appr.plan + ' / ' + r.later);
  assert(JSON.stringify(r.practice) === '[12]', 'practice shows monthly visits at once: ' + r.practice);
  assert(r.fresh.length === 12 && r.fresh[0] === '2027-02-28' && r.fresh[11] === '2028-01-31', 'monthly visits fall on the same day of each month, the last day in short months: ' + r.fresh[0] + ' … ' + r.fresh[11]);
  assert(r.before.paper && /\b4\b/.test(r.before.paper[1].split('AMC')[0].slice(-30)) && !/\b12 AMC/.test(r.before.paper[1]), 'an agreement signed earlier still names 4 visits');
  assert(/\b12 AMC/.test(r.after.paper[1]), 'a new agreement names 12 visits');
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy/.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close(); console.log('AMC PLAN PASSED');
})().catch(e => { console.error(e); process.exit(1); });
