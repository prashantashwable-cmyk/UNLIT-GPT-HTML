/* The phone's own store may be slow to answer (first start of a cheap phone, phone app opened for the first time).
   The app waits for it. If it still has to use the small store, work made that day is there again the next time. */
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium, APP } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const errors = [], dirs = [];
  /* one phone = one folder. wait: how long the store takes to answer. Where it takes too long, the app's own long waits are made short */
  const phone = async () => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aiec-slow-')); dirs.push(dir); return dir; };
  const open = async (dir, wait = 0, init) => {
    const ctx = await chromium.launchPersistentContext(dir, { viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata' });
    if (init) await ctx.addInitScript(init);
    if (wait) await ctx.addInitScript(wait => {
      const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, wait > 3000 && ms === 12000 ? 1200 : wait > 3000 && ms === 30000 ? 3000 : ms, ...a);
      const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (...a) { const out = {}; st(() => { const r = o.apply(this, a); r.onupgradeneeded = () => out.onupgradeneeded && out.onupgradeneeded(); r.onsuccess = () => { out.result = r.result; out.onsuccess && out.onsuccess(); }; Object.defineProperty(out, 'result', { get: () => r.result, set() { } }); }, wait); return out; };
    }, wait);
    const page = ctx.pages()[0] || await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(APP); await page.waitForFunction(() => typeof App !== 'undefined' && App.route.name !== 'boot', null, { timeout: 30000 });
    return { ctx, page, mode: await page.evaluate(() => KV.mode) };
  };
  const company = (page, no, name) => page.evaluate(async ([no, name]) => {
    App.set.introDone = true; App.set.lang = LANG = 'en'; App.set.guide = false; App.set.lastUser = 'U1'; App.set.mode = 'real'; await loadMode('real'); await saveSettings();
    await perform('ORG_CREATED', null, { orgId: 'ORG-' + no, name }, { as: 'U1' });
    const salt = rid(8); const r = await perform('USER_ADDED', null, { uid: 'U1', name: 'Asha', role: 'owner', phone: '9800000001', salt, pin: await pinHash('1111', salt) }, { as: 'U1' });
    await Sign.ensure('U1'); await KV.set('r:m:M1', 'data:image/png;base64,AAAA'); return { ok: r.ok, n: EVENTS.length, org: S.org && S.org.name };
  }, [no, name]);
  const look = page => page.evaluate(async () => { await loadMode('real'); Sign.mine = {}; const k = await Sign.load('U1'); return { n: EVENTS.length, twice: EVENTS.length - new Set(EVENTS.map(e => e.id)).size, org: S.org && S.org.name, user: !!S.users.U1, users: Object.keys(S.users).length, photo: await KV.get('r:m:M1'), key: !!(k && k.priv), last: App.set.lastUser, small: Object.keys(localStorage).filter(x => x.startsWith('aiec:')) }; });
  try {
    /* 1. slow, but it answers in time: the app waits */
    let d = await phone(), p = await open(d, 700); assert(p.mode === 'idb', 'a slow store is waited for'); await p.ctx.close();

    /* 2. too slow the first time: the work of that day is there the next time */
    d = await phone(); p = await open(d, 6000); assert(p.mode === 'ls', 'a store that does not answer: the app still opens, with the small store');
    const a = await company(p.page, 1, 'Slow Lifts'); assert(a.ok && a.org === 'Slow Lifts', 'a company is made on that day'); await p.page.waitForTimeout(400); await p.ctx.close();
    p = await open(d); let b = await look(p.page);
    assert(p.mode === 'idb' && b.n === a.n && b.org === 'Slow Lifts' && b.user, `the next time everything is there: ${b.n} records`);
    assert(b.photo && b.key && b.last === 'U1', 'with the photo, the signing key and the last person');
    assert(!b.small.length, 'and nothing is left in the small store');

    /* 3. one slow day on a phone that already has work: that day's records join the older ones, none twice */
    const day = await p.page.evaluate(async () => { const old = EVENTS.slice(); const salt = rid(8); await perform('USER_ADDED', null, { uid: 'U2', name: 'Ravi', role: 'tech', phone: '9800000002', salt, pin: await pinHash('2222', salt) }, { as: 'U1', noSave: true });
      const all = EVENTS.slice(); localStorage.setItem('aiec:r:evn', '1'); localStorage.setItem('aiec:r:ev:0', JSON.stringify(all)); localStorage.setItem('aiec:r:m:M2', '"x"'); localStorage.setItem('aiec:settings', JSON.stringify({ dev: 'DOTHER', nUsed: 5 })); return { old: old.length, all: all.length }; });
    await p.ctx.close(); p = await open(d); b = await look(p.page); const s3 = await p.page.evaluate(async () => ({ dev: App.set.dev, extra: App.set.nUsed, m2: await KV.get('r:m:M2') }));
    assert(b.n === day.all && day.all > day.old && !b.twice && b.users === 2, `one slow day later: ${day.old} older and ${day.all - day.old} new records together, none twice`);
    assert(s3.dev !== 'DOTHER' && s3.extra === 5 && s3.m2 === 'x' && b.last === 'U1' && !b.small.length, 'the phone keeps its own settings; only what was missing is added');

    /* 4. two different companies are never mixed and nothing is deleted */
    await p.page.evaluate(() => { localStorage.setItem('aiec:r:evn', '1'); localStorage.setItem('aiec:r:ev:0', JSON.stringify([{ id: 'E-OTHER', t: '2026-01-01T00:00:00.000Z', type: 'ORG_CREATED', by: 'X', data: { orgId: 'ORG-9', name: 'Other' } }])); });
    await p.ctx.close(); p = await open(d); b = await look(p.page);
    assert(b.org === 'Slow Lifts' && b.n === day.all && b.small.includes('aiec:r:ev:0'), 'another company in the small store is not mixed in and not deleted');

    /* 5. deleting all data deletes both places */
    await p.page.evaluate(() => wipeNamespace('r:')); await p.ctx.close(); p = await open(d); b = await look(p.page);
    assert(!b.n && !b.org && !b.small.length, 'after deleting the company\'s data nothing comes back'); await p.ctx.close();
    assert(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : '')); console.log('SLOW STORE PASSED');
  } finally { dirs.forEach(x => fs.rmSync(x, { recursive: true, force: true })); }
})().catch(e => { console.error(e.message); process.exit(1); });
