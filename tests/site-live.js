/* The website at its real address (Cloudflare):   node tests/site-live.js [https://.../] [apps]
   Without an address it takes the one in server/site-address.txt; while that is empty there is nothing to check.
   It makes the same package as Cloudflare does and compares every file, then folders, wrong addresses, working files, safety headers,
   compression. The word "apps" also opens the four apps in a browser, with and without internet (needs npm ci and the test browser).
   WAIT=18 waits that many minutes for this version to go online. Nothing is written anywhere. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist/site/'), note = path.join(root, 'server/site-address.txt'), args = process.argv.slice(2);
const said = (args.find(a => /^https?:\/\//.test(a)) || (fs.existsSync(note) ? fs.readFileSync(note, 'utf8') : '')).trim();
if (!said) { console.log('No address in server/site-address.txt yet: nothing to check.'); process.exit(0); }
const AT = said.replace(/\/*$/, '/'), here = /^https?:\/\/(localhost|127\.)/.test(AT), pause = s => new Promise(r => setTimeout(r, s * 1000));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) bad++; };
const get = p => fetch(AT + p.split('/').map(encodeURIComponent).join('/').replace(/%3F/g, '?').replace(/%3D/g, '='), { redirect: 'manual', signal: AbortSignal.timeout(60000) });
const files = async () => {
  console.log(execFileSync(process.execPath, [path.join(root, 'server/site.mjs')]).toString().trim());
  const want = fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/aiec-os-v\d+/)[0], until = Date.now() + 6e4 * (+process.env.WAIT || 0); let got, why = '';
  for (;;) { try { const r = await get('sw.js?t=' + Date.now()); got = ((await r.text()).match(/aiec-os-v\d+/) || ['answer ' + r.status])[0]; } catch (e) { got = ''; why = String(e.cause && e.cause.message || e.message); } if (got === want || Date.now() > until) break; await pause(20); }
  ok(got === want, AT + ' serves ' + (got || 'nothing (' + why + ')') + (got === want ? '' : ', not ' + want + '. Cloudflare > Workers & Pages > aiec-os > Deployments shows what went wrong with the last build.'));
  if (got !== want) return;
  const all = []; (function w(d) { for (const f of fs.readdirSync(out + d, { withFileTypes: true })) f.isDirectory() ? w(d + f.name + '/') : all.push(d + f.name); })('');
  const list = all.filter(f => !/^(_headers|\.assetsignore)$/.test(f));
  const differ = async fl => { const no = []; for (let i = 0; i < fl.length; i += 20) await Promise.all(fl.slice(i, i + 20).map(async f => { try { const r = await get(f), b = Buffer.from(await r.arrayBuffer()); if (r.status !== 200 || !b.equals(fs.readFileSync(out + f))) no.push(f + ' (' + (r.status === 200 ? 'other content' : r.status) + ')'); } catch (e) { no.push(f + ' (' + e.message + ')'); } })); return no; };
  let no = await differ(list); if (no.length) { await pause(here ? 1 : 30); no = await differ(no.map(x => x.replace(/ \([^(]*\)$/, ''))); }
  ok(!no.length, list.length + ' files: same address, same content ' + no.slice(0, 5).join(', '));
  no = []; const dirs = list.filter(f => /(^|\/)index\.html$/.test(f)).map(f => f.slice(0, -10)); for (const d of dirs) { const r = await get(d); await r.arrayBuffer(); if (r.status !== 200 || !/html/.test(r.headers.get('content-type'))) no.push((d || '/') + ' ' + r.status); }
  ok(!no.length, dirs.length + ' folders open their first page ' + no.slice(0, 5).join(', '));
  let r = await get('new?a=1'); ok(r.status === 301 && r.headers.get('location').endsWith('/new/?a=1'), 'a folder without / goes to the right place');
  r = await get('nothing/here'); ok(r.status === 404 && /not right/.test(await r.text()), 'a wrong address says so');
  no = []; for (const f of ['package.json', 'wrangler.jsonc', 'server/core.mjs', 'server/site-address.txt', 'tests/lib.js', 'android/aiec-test.jks', 'new/source/build.mjs', '_headers', 'README.md', '.git/config']) if ((await get(f)).status !== 404) no.push(f); ok(!no.length, 'working files are not public ' + no.join(', '));
  const hd = async p => { const x = await get(p); await x.arrayBuffer(); return Object.fromEntries(x.headers); }; let a = await hd('AIEC-Elevator-OS.html');
  ok(a['x-frame-options'] === 'DENY' && /object-src/.test(a['content-security-policy']) && a['x-content-type-options'] === 'nosniff', 'safety headers on the app'); const pressed = a['content-encoding'] || '';
  a = await hd('aiec-new-customer-app/index.html'); ok(a['content-security-policy'].startsWith("default-src 'self'") && !a['content-security-policy'].includes(', frame'), 'the customer app keeps its strict rule');
  a = await hd('my-lift/index.html'); ok(a['x-frame-options'] === 'SAMEORIGIN' && a['x-robots-tag'] === 'noindex', 'My Lift keeps its own rules');
  a = await hd('sw.js'); ok(!/max-age=[1-9]/.test(a['cache-control'] || ''), 'an update is seen at once (' + a['cache-control'] + ')');
  ok(/br|gzip|zstd/.test(pressed) || here, 'the app page travels compressed (' + (pressed || 'not') + ')');
};
const apps = async () => {
  const { chromium } = require('playwright'), b = await chromium.launch({ args: here ? ['--no-proxy-server', '--ignore-certificate-errors'] : [] });
  const one = async ([u, name]) => {
    const c = await b.newContext({ ignoreHTTPSErrors: here, viewport: { width: 390, height: 844 } }), p = await c.newPage(), er = []; p.setDefaultTimeout(30000); p.on('pageerror', e => er.push(e.message));
    try {
      await p.goto(AT + u, { waitUntil: 'domcontentloaded' }); await p.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 25000))])); await p.waitForTimeout(9000);
      const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active ? r.active.state : 'none'; });
      await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); const on = (await p.innerText('body')).length;
      if (u === 'AIEC-Elevator-OS.html' || u === 'new/') { const l = await p.evaluate(() => shareLink(null)); ok(here || l === AT + u, name + ' shares ' + l); }
      if (!here) { const ask = { 'AIEC-Elevator-OS.html': 'server.json', 'my-lift/': 'my-lift/config.json' }[u]; if (ask) { const k = JSON.parse(fs.readFileSync(path.join(root, ask), 'utf8')); ok(await p.evaluate(async q => { try { return (await fetch(q)).ok; } catch (e) { return false; } }, (k.url || k.server) + '/health' + (k.q || '')), name + ': its server answers this address'); } }
      await c.setOffline(true); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4000); const off = (await p.innerText('body')).length;
      ok(sw === 'activated' && on > 40 && Math.abs(off - on) < on * .5 && !er.length, name + ' opens, and opens again without internet (' + on + '/' + off + ' letters, helper ' + sw + ') ' + er.slice(0, 2).join(' | '));
    } catch (e) { ok(false, name + ': ' + e.message.split('\n')[0]); }
    await c.close();
  };
  await Promise.all([['AIEC-Elevator-OS.html', 'the app'], ['new/', 'the new look'], ['aiec-new-customer-app/', 'the customer app'], ['my-lift/', 'My Lift']].map(one)); await b.close();
};
(async () => { await files(); if (!bad && args.includes('apps')) await apps(); console.log(bad ? bad + ' CHECK(S) FAILED' : 'SITE LIVE PASSED'); process.exit(bad ? 1 : 0); })().catch(e => { console.error('FAILED', e.message); process.exit(1); });
