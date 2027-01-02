/* The easy door, tapped by three people on a private company server on this machine: somebody who wants a lift, somebody who wants work, the office.
   node door.cjs [en|hi|mr] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { ready, ROOT } = require('./lib.cjs'), BASE = '/UNLIT-GPT-HTML/', SRV = JSON.parse(fs.readFileSync(ROOT + '/server.json')).url, LG = process.argv[2] || 'en', TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const lab = async () => {
  const site = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(ROOT, u.replace(BASE, '/')); if (u.endsWith('/')) f = path.join(f, 'index.html'); const ok = u.startsWith(BASE) && fs.existsSync(f) && fs.statSync(f).isFile(); r.writeHead(ok ? 200 : 404, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(ok ? fs.readFileSync(f) : 'no'); });
  await new Promise(r => site.listen(0, r)); const box = await (await import(ROOT + '/server/local.mjs')).startLocal(0, {}), b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }), url = `http://localhost:${site.address().port}${BASE}new/`;
  /* every phone has a network address of its own: the server lets five requests a minute through from one */
  let phones = 0; const phone = async () => { const net = '10.0.0.' + ++phones;
    const c = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, timezoneId: 'Asia/Kolkata', permissions: ['geolocation', 'camera', 'microphone'], geolocation: { latitude: 18.52, longitude: 73.85 }, serviceWorkers: 'block' });
    await c.route(/^https?:\/\/(?!localhost)/, async r => { const q = r.request(), u = q.url(); if (!u.startsWith(SRV)) return r.abort('internetdisconnected');
      const s = await fetch('http://127.0.0.1:' + box.port + u.slice(SRV.length), { method: q.method(), headers: { ...Object.fromEntries(Object.entries(q.headers()).filter(([k]) => /^(authorization|content-type|x-)/i.test(k))), 'x-forwarded-for': net }, body: ['GET', 'HEAD', 'OPTIONS'].includes(q.method()) ? undefined : q.postDataBuffer() }); r.fulfill({ status: s.status, headers: Object.fromEntries(s.headers), body: Buffer.from(await s.arrayBuffer()) }); });
    await c.route('**/server.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ url: SRV, office: '98000 00000' }) }));
    const p = await c.newPage(), T = { p, err: [], taps: 0 }; p.on('pageerror', e => T.err.push(e.message));
    T.tap = async s => { await p.locator(s).locator('visible=true').first().click({ timeout: 8000 }); T.taps++; await p.waitForTimeout(200); }; T.fill = (s, v) => p.locator(s).locator('visible=true').first().fill(v); T.route = n => p.waitForFunction(n => App.route.name === n, n, { timeout: 15000 });
    T.camera = async () => { await p.waitForFunction(() => { const v = document.querySelector('#ov video'); return v && v.videoWidth > 0; }, null, { timeout: 15000 }); await T.tap('#ov [data-x="shot"]'); await T.tap('#ov [data-x="use"]'); await p.waitForFunction(() => !document.querySelector('#ov .overlay'), null, { timeout: 15000 }); await p.waitForTimeout(250); };
    T.pin = async s => { for (const d of s) await T.tap(`[data-a="nKey"][data-v="${d}"]`); }; T.first = async () => { await p.goto(url); await ready(p); await T.route('gate'); await T.lang(); }; T.lang = () => p.evaluate(l => { LANG = App.set.lang = l; App.set.installSeen = true; saveSettings(); render(); }, LG);
    return T;
  };
  return { url, phone, end: async () => { await b.close(); site.close(); await box.close(); } };
};
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const L = await lab(), [O, C, T, Z] = await Promise.all([L.phone(), L.phone(), L.phone(), L.phone()]), p = O.p, c = C.p, q = T.p, z = Z.p;
  /* the company and its server */
  await O.first(); await p.evaluate(() => go('newOrg')); await O.fill('#f_name', 'Office'); await O.fill('#f_pin1', '4826'); await O.fill('#f_pin2', '4826'); await O.tap('[data-a="createOrg"]'); await p.waitForTimeout(700); if (await p.$('[data-a="permsDone"]')) await O.tap('[data-a="permsDone"]');
  await p.evaluate(() => go('server')); await p.waitForTimeout(400); await O.tap('[data-a="srvOn"], main .btn-p'); await p.waitForFunction(() => { const s = Sync.cfg(); return s && s.role === 'office'; }, null, { timeout: 15000 }); await p.waitForTimeout(900);
  const sync = async () => { await p.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.tick(); go('home', {}, { replace: true }); }); await p.waitForTimeout(300); };
  await p.evaluate(() => { Object.defineProperty(Notification, 'permission', { get: () => 'default' }); document.addEventListener('click', e => { if (e.target.closest('a[href^="tel:"],a[href^="https://wa.me"]')) e.preventDefault(); }, true); });
  /* somebody who wants a lift */
  const want = async (n, ph) => { await C.tap('[data-a="door"][data-v="cust"]'); await C.fill('[data-f="eName"]', n); await C.fill('[data-f="ePhone"]', ph); await C.fill('[data-f="eArea"]', 'Hadapsar'); await C.tap('[data-a="eAsk"]'); await c.waitForFunction(x => App.route.name === 'eSent' && App.set.eSent.phone === x, ph, { timeout: 15000 }); };
  await C.first(); await C.tap('[data-a="door"][data-v="cust"]'); await C.tap('[data-a="eAsk"]'); ok(await c.locator('.in.e-bad').count() === 1, 'an empty form shows the missing box'); await c.evaluate(() => go('gate')); C.taps = 0; await want('Meera Joshi', '9000000000'); ok(C.taps === 2, 'a lift is asked for in two touches, here ' + C.taps);
  /* wrong number: changed, and only the new one stays in the office */
  await C.tap('[data-a="eChange"]'); await C.fill('[data-f="ePhone"]', '9000000001'); await C.tap('[data-a="eAsk"]'); await c.waitForFunction(() => App.route.name === 'eSent' && App.set.eSent.phone === '9000000001', null, { timeout: 15000 });
  await c.reload(); await ready(c); await c.waitForFunction(() => App.route.name === 'gate'); ok(await c.locator('.e-back').count() === 1, 'the first page remembers the request');
  await T.first(); T.taps = 0;
  const ask = async () => { await T.tap('[data-a="door"][data-v="join"]'); await T.tap('[data-a="joinRole"][data-v="tech"]'); await T.fill('[data-f="eName"]', 'Ravi Patil'); await T.fill('[data-f="ePhone"]', '9876543210'); await T.tap('[data-a="eAsk"]'); await q.waitForFunction(() => App.route.name === 'eSent', null, { timeout: 15000 }); };
  await ask(); ok(T.taps === 3, 'work is asked for in three touches, here ' + T.taps); await q.evaluate(() => go('gate')); await ask();
  await sync();
  const r = await p.evaluate(() => App.joinReqs.map(x => [x.kind, x.phone, x.st || '', x.times || 1])); ok(r.filter(x => !x[2]).length === 2 && r.some(x => x[0] === 'join' && x[3] === 2 && !x[2]) && r.some(x => x[1] === '9000000001' && !x[2]) && r.find(x => x[1] === '9000000000')[2] === 'replaced', 'four requests are two cards: ' + JSON.stringify(r));
  ok(await p.locator('.e-ask').count() === 2 && await p.locator('.e-bell').count() === 1, 'two cards and the bell card'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling');
  await O.tap('.e-ask [data-a="eCall"]'); await p.waitForTimeout(1000); ok(await p.evaluate(async () => !!(await KV.get(App.ns + 'joinReqs')).find(x => x.kind === 'enq' && !x.st).called), 'the call is remembered on the phone');
  await O.tap('[data-a="eVisit"]'); await O.tap('#ov [data-a="eVisitGo"] >> nth=1'); await p.waitForTimeout(500); const e = await p.evaluate(() => [S.enqOrder.length, S.enquiries[S.enqOrder[0]].note, S.rejected.length]); ok(e[0] === 1 && /^Visit: \d{4}-/.test(e[1]) && !e[2], 'the customer is an enquiry with a day ' + e[1]); ok(await p.locator('.e-ask').count() === 1, 'the card is gone');
  O.taps = 0; await O.tap('[data-a="eYes"]'); await p.waitForSelector('#ov a.n-wa', { timeout: 15000 }); ok(O.taps === 1, 'one yes makes the person and the link');
  const url = await p.evaluate(() => decodeURIComponent(new URL(document.querySelector('#ov a.n-wa').href).searchParams.get('text')).match(/https?:\S+/)[0]); await O.tap('#ov a.n-wa'); await p.waitForTimeout(1200);
  T.taps = 0; await q.goto('about:blank'); await q.goto(url); await ready(q); await q.waitForTimeout(300); await T.pin('3210'); await q.waitForFunction(() => App.nw && App.nw.st === 'pin1', null, { timeout: 15000 }); await q.waitForTimeout(700); await T.pin('7391'); await q.waitForFunction(() => App.nw && App.nw.st === 'ready'); await T.tap('[data-a="eIn"]'); await q.waitForFunction(() => App.me && App.route.name === 'home', null, { timeout: 15000 }); ok(T.taps === 9, 'the worker is inside with nine touches, here ' + T.taps);
  await T.tap('[data-a="ePaper"][data-v="face"]'); await T.camera(); ok(await q.evaluate(() => !!S.workers[App.me.uid].papers.face), 'the face photo is a record'); await T.tap('[data-a="ePaper"][data-v="id"]'); await T.camera();
  await T.tap('[data-a="nav"][data-v="eSafe"]'); await T.tap('[data-a="eSafeOk"]'); ok(/3 \/ 3/.test(await q.innerText('main')), 'ready, 3 of 3');
  await q.evaluate(() => go('contract')); ok(await q.evaluate(() => !document.querySelector('main').innerText.includes(t('ct_legal')) && !document.querySelector('.e-full').innerText.includes(t('ct_legal'))), 'the lawyer line is not shown to the worker');
  await q.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.tick(); }); await sync(); const uid = await q.evaluate(() => App.me.uid);
  const im = await p.evaluate(async u => { const w = (S.workers[u] || {}).papers || {}; return [!!w.face, !!w.id, !!(w.face && await getMedia(w.face.m)), S.rejected.length]; }, uid); ok(im[0] && im[1] && im[2] && !im[3], 'both photos reached the office ' + im);
  /* nobody else gets them */
  const leak = await p.evaluate(async u => { await perform('USER_ADDED', null, { uid: 'UX1234567', name: 'Other Tech', role: 'tech', salt: 'abcdabcd', pin: await pinHash('2468', 'abcdabcd'), pinLen: 4 }, { quiet: true }); const k = exportPack('person', 'UX1234567'), mine = exportPack('person', u); const m = S.workers[u].papers.id.m; return [JSON.stringify(k).includes('WORKER_PAPER') || JSON.stringify(k).includes(m), JSON.stringify(mine).includes('WORKER_PAPER')]; }, uid); ok(!leak[0] && leak[1], 'another worker never gets the photos, the person does ' + leak);
  await p.evaluate(() => go('eCount')); await p.waitForTimeout(400); const f = await p.evaluate(() => [...document.querySelectorAll('.e-fl')].map(x => [...x.querySelectorAll('strong')].map(y => +y.innerText).reverse())); ok(JSON.stringify(f) === '[[1,1,1,1,0],[1,1,1,0]]', 'the counter is right ' + JSON.stringify(f));
  /* no: one touch with a reason */
  await c.evaluate(() => go('gate')); await want('Wrong', '9000000009'); await sync(); await O.tap('[data-a="eNot"]'); await O.tap('#ov [data-v$="|1"]'); await p.waitForTimeout(400); ok(await p.locator('.e-ask').count() === 0 && await p.evaluate(() => Object.values(S.joins).some(x => !x.ok && x.note)), 'no is one touch with a reason');
  await z.goto(url); await ready(z); await Z.lang(); await z.waitForTimeout(300); await Z.pin('3210'); await z.waitForFunction(() => App.nw && App.nw.st === 'gone', null, { timeout: 15000 }); ok(await z.locator('a.n-wa').count() === 1, 'an old link asks for a new one');
  /* the app as before reads the same requests */
  await c.evaluate(() => go('gate')); await want('Old Look', '9000000010'); await sync(); await p.goto(L.url.replace('new/', 'AIEC-Elevator-OS.html')); await ready(p); ok((await p.evaluate(async () => (await KV.get(App.ns + 'joinReqs')) || [])).some(x => x.phone === '9000000010' && x.short), 'the app as before has the short request too');
  ok(!O.err.length && !C.err.length && !T.err.length, 'no page errors ' + JSON.stringify([O.err, C.err, T.err]).slice(0, 400)); await L.end(); console.log(bad ? bad + ' WRONG' : 'DOOR OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('STOP', e.message.slice(0, 700)); process.exit(1); });

