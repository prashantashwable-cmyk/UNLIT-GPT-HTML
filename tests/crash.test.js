/* Production safety: an unexpected error never leaves a blank or frozen screen. Both apps show a calm bar with
   Reload, keep a small local log for support, and lose no saved work. The public site sends security headers. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { launch, chromium } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

async function checkBar(page, name) {
  await page.evaluate(() => setTimeout(() => { throw new Error('test-boom'); }, 0)); await page.waitForTimeout(300);
  const bar = page.locator('#crashbar[role="alert"]');
  assert(await bar.isVisible() && /Your saved work is safe/.test(await bar.innerText()) && /सुरक्षित/.test(await bar.innerText()), name + ': an unexpected error shows a calm bar in three languages');
  const sizes = await page.$$eval('#crashbar button', b => b.map(x => Math.round(x.getBoundingClientRect().height / (+getComputedStyle(document.documentElement).zoom || 1))));
  assert(sizes.length === 2 && sizes.every(h => h >= 44), name + ': Reload and Close are big enough to tap (before the person\'s own screen-size setting)');
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem('aiec-errlog') || '[]'));
  assert(log.length && /test-boom/.test(log[0].m), name + ': the error is kept in a small log on the phone for support');
  await page.evaluate(() => setTimeout(() => { throw new Error('test-boom-2'); }, 0)); await page.waitForTimeout(200);
  assert(await page.locator('#crashbar').count() === 1, name + ': a second error does not stack another bar');
  await page.click('#crashbar [data-x]'); assert(!(await page.locator('#crashbar').count()), name + ': Close removes the bar');
  await page.evaluate(() => { Promise.reject(new Error('net-down')); }); await page.waitForTimeout(200);
  assert(!(await page.locator('#crashbar').count()), name + ': a failed background request (for example no internet) does not alarm the person');
}

(async () => {
  /* the vercel.json headers */
  const vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const all = (vj.headers.find(h => h.source === '/(.*)') || { headers: [] }).headers.reduce((o, h) => (o[h.key] = h.value, o), {});
  assert(all['X-Content-Type-Options'] === 'nosniff' && all['X-Frame-Options'] === 'DENY' && /frame-ancestors 'none'/.test(all['Content-Security-Policy']) && all['Referrer-Policy'], 'the public site forbids framing (clickjacking) and content sniffing, and limits referrers');
  assert(/camera=\(self\)/.test(all['Permissions-Policy']) && /microphone=\(self\)/.test(all['Permissions-Policy']) && /geolocation=\(self\)/.test(all['Permissions-Policy']) && /payment=\(\)/.test(all['Permissions-Policy']), 'camera, microphone and location stay allowed for the apps; unused device access is off');

  /* AIEC Elevator OS */
  const A = await launch();
  await checkBar(A.page, 'AIEC Elevator OS');
  await A.page.reload(); await A.page.waitForTimeout(1500);
  assert(await A.page.evaluate(() => typeof S === 'object' && !document.getElementById('crashbar')), 'AIEC Elevator OS: after Reload the app opens normally');
  await A.browser.close();

  /* AIEC Lift Customer, served as on the web, with its content security policy */
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); const csp = [];
  pg.on('console', m => { if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
  await pg.route(/^https:\/\//, r => r.abort());
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/aiec-new-customer-app/'); await pg.waitForTimeout(600);
  assert(await pg.isVisible('[data-a="start"]') && !csp.length, 'AIEC Lift Customer opens under its strict content security policy' + (csp.length ? ': ' + csp[0] : ''));
  await checkBar(pg, 'AIEC Lift Customer');
  await b.close(); srv.close();
  console.log('CRASH SAFETY PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
