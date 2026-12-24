/* The button "Try the new look" on the Me page: staff see it, a customer and a file opened from the phone do not; it opens the
   folder "new"; without internet, before the first visit, it says so and stays; both offline stores live side by side. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { launch } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
const ROOT = path.resolve(__dirname, '..'), TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const me = async (page, uid, lang = 'en') => { await page.evaluate(([uid, lang]) => { App.set.lang = LANG = lang; App.set.introDone = App.set.devNoInstallGate = true; App.set.guide = false; loginAs(S.users[uid]); ACT.permsDone(); Notify.hide(); ACT.nav('me'); }, [uid, lang]); await page.waitForTimeout(150); };
(async () => {
  { const { browser, page } = await launch(); await page.evaluate(() => enterPractice()); await page.waitForTimeout(2500); await me(page, 'PTECH');
    assert(!(await page.$('[data-a="tryNew"]')), 'a file opened from the phone has no button: there is no folder beside it'); await browser.close(); }
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u), ok = f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile(); r.writeHead(ok ? 200 : 404, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(ok ? fs.readFileSync(f) : 'no'); });
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 360, height: 744 }, isMobile: true, hasTouch: true }), errors = [];
  await ctx.route(/^https:/, r => r.abort('internetdisconnected')); const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + 'AIEC-Elevator-OS.html'); await page.waitForTimeout(600); await page.evaluate(() => { App.set.devNoInstallGate = true; return enterPractice(); }); await page.waitForTimeout(2500);
  await me(page, 'PCUST'); assert(!(await page.$('[data-a="tryNew"]')), 'a customer does not see the button');
  for (const [uid, lang, word] of [['PADMIN', 'en', 'Try the new look'], ['PSALES', 'hi', 'नया रूप देखें'], ['PTECH', 'mr', 'नवे रूप पाहा']]) { await me(page, uid, lang); const b = await page.$('[data-a="tryNew"]'); assert(b && (await b.innerText()).includes(word), `${uid} sees it: ${word}`); }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing runs out of the screen');
  await ctx.setOffline(true); await page.click('[data-a="tryNew"]'); await page.waitForTimeout(400);
  assert(await page.evaluate(() => /AIEC-Elevator-OS\.html$/.test(location.pathname) && document.body.innerText.includes(t('try_new_net'))), 'without internet, before the first visit: it says so and stays');
  await ctx.setOffline(false); await page.click('[data-a="tryNew"]'); await page.waitForURL(base + 'new/'); await page.waitForFunction(() => typeof App !== 'undefined' && App.route && App.route.name !== 'boot');
  await page.waitForSelector('#app [class*="n-"]'); assert((await page.content()).includes('../AIEC-Elevator-OS.html'), 'with internet it opens the new look, and that one knows the way back');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), keep = new Function('k', 'CACHE', 'NOTIFY', 'return ' + sw.match(/keys\.filter\(k => (.*?)\)\.map/)[1] + ' ? "deleted" : "kept"');
  assert(['aiec-os-v110', 'aiec-new-abc', 'aiec-new-pics', 'aiec-notify'].map(k => keep(k, 'aiec-os-v112', 'aiec-notify')).join() === 'deleted,kept,kept,kept', 'an update of this app clears its own old store and leaves the new look alone');
  await browser.close(); srv.close(); if (errors.length) throw new Error(errors.join('\n')); console.log('NEWLOOK PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
