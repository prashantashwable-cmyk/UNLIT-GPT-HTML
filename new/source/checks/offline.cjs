/* The folder beside the current app on a small server of its own, which can be slow, ill, newer or without the folder.   node offline.cjs [gone]
   Same company and PIN in both looks, pictures kept on the phone, updates, no internet; with "gone": what a phone does after the folder was deleted. */
const { open, ready, till, NEW, ROOT } = require('./lib.cjs'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const B = '/app/', m = { delay: 0, ver: '', old: '' }; let seen = [];
/* the page waits some seconds before it fetches the other pictures; the check does not */
const quick = s => s.replace('setTimeout(ask, 7000, 4)', 'setTimeout(ask, 900, 4)').replace('setTimeout(ask, 6000, 1)', 'setTimeout(ask, 900, 1)').replace('setTimeout(ask, 9000, n - 1)', 'setTimeout(ask, 900, n - 1)').replace('.catch(() => { }), 6000);', '.catch(() => { }), 700);');
/* the app starts its offline worker only at an https address; on this computer http is allowed too, so the check needs no certificate */
const here = s => s.split("location.protocol === 'https:'").join('true').split("location.protocol !== 'https:'").join('false');
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), mine = u === B + 'new' || u.startsWith(B + 'new/'); if (mine && m.sick) { r.writeHead(503); return r.end('later'); }
  const f = u === B + 'new' ? NEW + '/index.html' : mine ? path.join(NEW, u.slice(B.length + 4) || 'index.html') : u.startsWith(B) ? path.join(ROOT, u.slice(B.length) || 'index.html') : ''; let ok = !!f && !(mine && m.gone) && fs.existsSync(f) && fs.statSync(f).isFile(), body = ok ? fs.readFileSync(f) : Buffer.from('no');
  if (m.ver && /lit-new123\.webp$/.test(u)) { body = fs.readFileSync(NEW + '/img/' + fs.readdirSync(NEW + '/img').find(x => /^lit-/.test(x))); ok = true; }
  if (ok && f.endsWith('new/index.html')) { let s = here(quick(body.toString())); if (m.ver) s = s.replace(/const NEW_V = '[0-9a-f]+'/, `const NEW_V = '${m.ver}'`).replace(/img\/lit-[0-9a-f]+\.webp/g, 'img/lit-new123.webp'); body = Buffer.from(s); }
  if (ok && !mine && f.endsWith('AIEC-Elevator-OS.html')) body = Buffer.from(here(body.toString()));
  if (ok && f.endsWith('new/sw.js') && m.ver) body = Buffer.from(body.toString().replace(/const V = '[0-9a-f]+'/, `const V = '${m.ver}'`).replace(/img\/lit-[0-9a-f]+\.webp/, 'img/lit-new123.webp'));
  if (ok && u === B + 'sw.js' && m.old) body = Buffer.from(body.toString().replace(/aiec-os-v\d+/, 'aiec-os-v' + m.old));
  seen.push([ok ? 200 : 404, u]); setTimeout(() => { r.writeHead(ok ? 200 : 404, { 'content-type': T[path.extname(f)] || 'text/plain', 'cache-control': 'max-age=0' }); r.end(body); }, /new\/?$/.test(u) || u.endsWith('new/index.html') ? m.delay : 0);
});
(async () => {
  await new Promise(r => srv.listen(0, r)); const H = 'http://localhost:' + srv.address().port + B, { p, c, err, end } = await open(); let bad = 0; const ok = (v, l) => { console.log((v ? 'ok   ' : 'FAIL ') + l); if (!v) bad++; }, W = ms => p.waitForTimeout(ms);
  const stop = async () => { ok(!err.length, 'no page errors ' + err.slice(0, 3).join(' | ')); await end(); srv.closeAllConnections(); srv.close(); console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0); };
  const n = fs.readdirSync(NEW + '/img').length + fs.readdirSync(NEW + '/font').length, full = () => till(p, async n => (await (await caches.open('aiec-new-pics')).keys()).length >= n, n), isNew = () => p.evaluate(() => !!document.getElementById('new-look-js'));
  /* the current app: a company, a PIN */
  await p.goto(H + 'AIEC-Elevator-OS.html'); await ready(p); await p.evaluate(async () => { LANG = App.set.lang = 'en'; App.set.introDone = App.set.installSeen = App.set.perms = true; await saveSettings(); App.form = { org: 'Test Lifts', name: 'Olivia Owner', pin1: '4826', pin2: '4826' }; await ACT.createOrg(); }); await W(600);
  const a = await p.evaluate(() => ({ n: EVENTS.length, org: S.org && S.org.name, uid: App.me && App.me.uid })); ok(a.org === 'Test Lifts' && a.n > 1, 'current app: company made');
  /* the new look, with an address without the slash at the end */
  await p.goto(H + 'new'); await ready(p); await W(700); const b = await p.evaluate(() => ({ n: EVENTS.length, org: S.org && S.org.name, u: location.pathname })); ok(b.u.endsWith('/new/') && b.org === a.org && b.n >= a.n, 'new look: the same company and records at ' + b.u);
  await p.evaluate(uid => go('pin', { uid }), a.uid); await W(250); for (const d of '4826') await p.click(`.pinpad button:text-is("${d}")`); ok(await till(p, () => !!App.me && App.route.name !== 'pin', null, 6000), 'new look: the same PIN');
  ok(await full(), 'all ' + n + ' pictures and letters are kept on the phone'); ok(!seen.some(x => x[0] === 404), 'no missing file ' + seen.filter(x => x[0] === 404).map(x => x[1]).join(', '));
  seen = []; await p.reload(); await ready(p); await W(1200); ok(!seen.some(x => /new\/(img|font)\//.test(x[1])), 'the second visit asks for no picture again');
  /* the current app got a new version: its worker empties every other store */
  await p.evaluate(async () => { for (const k of await caches.keys()) if (k.startsWith('aiec-new')) await caches.delete(k); }); await p.goto(H + 'new/'); await ready(p); ok(await full(), 'emptied stores are filled again');
  m.delay = 12000; let t = Date.now(); await p.goto(H + 'new/?s=1'); await ready(p); t = Date.now() - t; ok(t < 6000, 'the network answers after 12 s, the look is open after ' + (t / 1000).toFixed(1) + ' s'); m.delay = 0;
  m.ver = 'abcdef0123'; await p.goto(H + 'new/'); await ready(p); ok(await p.evaluate(() => document.getElementById('new-look-js').textContent.includes("NEW_V = 'abcdef0123'")), 'a new version is seen at the first opening');
  ok(await till(p, async () => { const k = (await (await caches.open('aiec-new-pics')).keys()).map(r => r.url); return k.some(x => /lit-new123/.test(x)) && k.filter(x => /\/lit-/.test(x)).length === 1; }), 'only the changed picture is changed');
  m.old = '999'; await p.goto(H + 'new/?x=2'); await ready(p); await p.evaluate(uid => { App.set.perms = true; loginAs(S.users[uid]); go('me'); }, a.uid); ok(await p.waitForSelector('.n-nwr', { timeout: 8000 }).then(e => e.innerText().then(x => /999/.test(x)), () => false), 'Me tells the office that the current app is newer');
  m.sick = true; await p.goto(H + 'new/?x=3'); await ready(p); ok(await isNew(), 'server ill: the kept page opens'); m.sick = false;
  if (process.argv[2] === 'gone') { m.gone = true; await p.goto(H + 'new/?x=4'); await ready(p); await W(600); const g = await p.evaluate(async () => ({ u: location.pathname, org: S.org && S.org.name, st: (await caches.keys()).filter(k => /^aiec-new/.test(k)).length })); ok(/AIEC-Elevator-OS\.html$/.test(g.u) && g.org === 'Test Lifts' && !g.st, 'folder deleted: the phone opens the current app, same company'); return stop(); }
  srv.closeAllConnections(); srv.close(); await c.setOffline(true); await p.goto(H + 'new/'); await ready(p); ok(await isNew(), 'without internet the new look opens'); ok(await p.evaluate(async () => { for (const u of new Set(document.getElementById('new-look-js').textContent.match(/img\/[a-z0-9_-]+\.webp/g))) if (!(await fetch(u).then(r => r.ok, () => false))) return false; return true; }), 'without internet every picture is there');
  await p.goto(H + 'AIEC-Elevator-OS.html'); await ready(p); ok(!(await isNew()) && await p.evaluate(() => S.org && S.org.name === 'Test Lifts'), 'without internet the current app opens as before'); await stop();
})().catch(e => { console.log('STOP', e.message.slice(0, 500)); process.exit(2); });
