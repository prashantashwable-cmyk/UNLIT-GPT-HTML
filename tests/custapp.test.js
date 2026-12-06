/* AIEC Lift Customer (the separate new-customer app), end to end against a real local company server:
   a stranger registers, sends a guided enquiry with photos, the office asks for more information, the customer
   updates and sends again, the office accepts, and the customer's phone opens their AIEC customer account. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { launch, miss } = require('./lib');
const { chromium } = require('playwright');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
function serveRepo() {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}
(async () => {
  const { startLocal } = await import('../server/local.mjs');
  const srv = await startLocal(0, {}), url = 'http://127.0.0.1:' + srv.port;
  const web = await serveRepo(), site = 'http://127.0.0.1:' + web.address().port;
  const syncNow = pg => pg.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.tick(); return Sync.state && Sync.state.st; });

  /* the office (Admin) with the server on */
  const A = await launch(), pa = A.page;
  await pa.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await pa.waitForTimeout(6000);
  await pa.evaluate(() => { loginAs(S.users.PADMIN); ACT.permsDone(); Notify.hide(); });
  await pa.evaluate(u => Sync.enable(u, ''), url); await syncNow(pa);

  /* the customer's phone: the new app, from the website */
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 18.5204, longitude: 73.8567, accuracy: 12 }, permissions: ['geolocation'], timezoneId: 'Asia/Kolkata' });
  await ctx.route(/^https:\/\//, r => r.abort('internetdisconnected'));
  await ctx.addInitScript(u => { try { localStorage.setItem('aiec-cust-srv', u); } catch (e) { /* */ } }, url);
  let pc = await ctx.newPage(); const errors = [];
  pc.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pc.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  await pc.goto(site + '/aiec-new-customer-app/'); await pc.waitForTimeout(600);
  const body = () => pc.innerText('body');
  const jpg = await pc.evaluate(() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#7a8'; g.fillRect(0, 0, 1600, 1200); g.fillStyle = '#123'; g.fillRect(400, 200, 500, 800); return c.toDataURL('image/jpeg', 0.9).split(',')[1]; });
  const setLang = async l => { await pc.click('.lmenu summary >> visible=true'); await pc.click(`.lpop [data-a="lang"][data-v="${l}"] >> visible=true`); };
  const st = () => pc.evaluate(() => JSON.parse(localStorage.getItem('aiec-cust-v1')));
  const photo = { name: 'building.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpg, 'base64') };

  /* welcome, three languages, no staff tools */
  for (const [lang, word] of [['hi', 'लिफ्ट'], ['mr', 'लिफ्ट'], ['en', 'Get Started']]) { await setLang(lang); assert((await body()).includes(word), 'welcome screen in ' + lang); }
  assert(!/Admin|Sales|Technician|Partner login|Head Quarter/i.test(await body()), 'no internal roles or tools on the welcome screen');
  /* the theme switch: automatic -> light -> dark, remembered */
  const theme = () => pc.evaluate(() => [document.documentElement.dataset.theme, JSON.parse(localStorage.getItem('aiec-cust-v1') || '{}').theme]);
  await pc.click('[data-a="theme"]'); assert((await theme()).join() === 'light,light', 'the theme switch on the welcome screen: light');
  await pc.click('[data-a="theme"]'); assert((await theme()).join() === 'dark,dark' && await pc.evaluate(() => getComputedStyle(document.body).backgroundColor !== 'rgb(255, 255, 255)'), 'then dark, and the screen really turns dark');
  await pc.reload(); await pc.waitForTimeout(400); assert((await theme())[0] === 'dark', 'the chosen theme stays after the app is opened again');
  await pc.click('[data-a="theme"]'); assert((await theme())[1] === 'auto', 'then back to automatic (follows the phone)');

  /* registration checks */
  await pc.click('[data-a="start"]');
  await pc.fill('#r_name', 'Meera Kulkarni'); await pc.fill('#r_phone', '12345'); await pc.click('[data-a="register"]');
  assert(/10-digit/.test(await body()), 'a wrong mobile number is refused');
  await pc.fill('#r_phone', '9876501234'); await pc.fill('#r_pin1', '2468'); await pc.fill('#r_pin2', '2460'); await pc.click('[data-a="register"]');
  assert(/not the same/.test(await body()), 'different PINs are refused');
  await pc.fill('#r_pin1', '2468'); await pc.fill('#r_pin2', '2468'); await pc.click('[data-a="register"]');
  assert(/tick the box/.test(await body()), 'consent is required');
  await pc.check('#r_ok'); await pc.click('[data-a="register"]'); await pc.waitForTimeout(800);
  assert(/Namaste, Meera/.test(await body()) && await pc.$('.nav'), 'home shows the customer navigation');
  assert(await pc.$$eval('.nav button', b => b.map(x => x.dataset.v).join(',')) === 'home,explore,track,quotes,profile', 'only Home, Explore, My Enquiry, Compare Quotes and Profile');
  for (const v of ['home', 'explore', 'track', 'quotes', 'profile']) { await pc.click(`.nav [data-v="${v}"]`); assert(await pc.isVisible('.top .lmenu summary') && await pc.isVisible('.top [data-a="theme"]'), 'language and theme switches at the top of ' + v); }
  await pc.click('.nav [data-v="home"]'); await setLang('mr'); assert(/नमस्कार|मीरा|Meera/.test(await body()) && await pc.evaluate(() => S.lang === 'mr'), 'language changed from the top bar'); await setLang('en');

  /* explore: a drawing for every lift, the parts of a lift, and "which lift suits me?" */
  await pc.click('[data-a="nav"][data-v="explore"]');
  assert((await pc.$$('[data-a="lift"]')).length === 11 && (await pc.$$('.pcard svg.art')).length >= 11, 'eleven lift types and explainers, each with a drawing');
  await pc.click('.feat[data-v="parts"]'); await pc.click('.pnum[data-v="6"]'); await pc.waitForTimeout(400);
  assert(await pc.isVisible('text=A dry space below the lowest floor'), 'tapping 6 on the drawing explains the pit in plain words');
  await pc.click('[data-a="back"]'); await pc.waitForTimeout(100); await pc.click('.feat[data-v="suggest"]');
  await pc.click('[data-a="sg"][data-k="use"][data-v="family"]'); await pc.click('[data-a="sg"][data-k="cat"][data-v="house"]'); await pc.click('[data-a="sg"][data-k="age"][data-v="old"]');
  assert(/Suggested for you/.test(await body()) && await pc.$('[data-a="sgGo"][data-v="home"]') && await pc.$('[data-a="sgGo"][data-v="external"]') && /suggestion only/i.test(await body()), 'a house that already stands: home lift, or an external lift if there is no space inside; only a suggestion');
  await pc.click('[data-a="sgGo"][data-v="home"]'); await pc.waitForTimeout(200);
  assert(await pc.evaluate(() => S.draft.cat === 'house' && S.draft.age === 'old' && S.draft.lift === 'home') && await pc.$('[data-a="pick"][data-k="cat"][data-v="house"].on'), 'the suggestion starts the enquiry with the building, its age and the lift filled in');
  await pc.evaluate(() => { S.draft = { photos: [] }; save(true); go('home', {}, true); });
  assert(/How it works/.test(await body()) && (await pc.$$('.jny li')).length === 6, 'home explains the six steps from enquiry to handover');
  /* explore → ask for this lift → the guided steps with the choice already made */
  await pc.click('[data-a="nav"][data-v="explore"]');
  await pc.click('[data-a="lift"][data-v="home"]'); assert(/Suitability is confirmed only after/.test(await body()), 'no suitability promise');
  await pc.click('[data-a="liftAsk"]'); await pc.waitForTimeout(200);
  /* screen 1: one tap fills the place; the rest is a few taps */
  await ctx.route(/nominatim\.openstreetmap\.org/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ display_name: 'Plot 12, Karve Nagar, Pune, Maharashtra, 411052, India' }) }));
  await pc.click('[data-a="wizNext"]'); assert(/Use my location" or write the address/.test(await body()) && /Please choose one/.test(await body()), 'screen 1 shows what is missing');
  assert(await pc.innerText('#cnt_floors') === "I don't know", 'floors start as "I don\'t know"');
  assert(await pc.innerText('#cnt_count') === '1', '"How many lifts?" starts at 1');
  await pc.click('[data-a="cnt"][data-k="count"][data-v="-1"]'); assert(await pc.innerText('#cnt_count') === '1', 'it cannot go below 1');
  await pc.click('[data-a="cnt"][data-k="count"][data-v="1"]'); assert(await pc.innerText('#cnt_count') === '2' && /Different kinds/.test(await body()), 'two lifts in one building, with a hint for different kinds');
  await pc.click('[data-a="gps"]'); await pc.waitForTimeout(800);
  assert(await pc.inputValue('#w_addr') === 'Plot 12, Karve Nagar, Pune, Maharashtra, 411052' && /address filled in/.test(await body()), 'one tap on "Use my location" fills the location and the address');
  await pc.click('[data-a="pick"][data-k="cat"][data-v="house"]'); await pc.click('[data-a="pick"][data-k="age"][data-v="old"]');
  await pc.click('[data-a="cnt"][data-k="floors"][data-v="1"]'); assert(await pc.innerText('#cnt_floors') === '2', 'the floor counter counts');
  await pc.click('[data-a="cntDk"][data-k="floors"]'); await pc.click('[data-a="pick"][data-k="when"][data-v="3m"]');
  await pc.click('[data-a="wizNext"]');
  /* screen 2: two photo boxes */
  await pc.click('[data-a="wizNext"]'); assert(/at least 2 photos/.test(await body()), 'two photos are required');
  await pc.setInputFiles('.phIn', [photo]); await pc.waitForTimeout(600); await pc.setInputFiles('.phIn', [Object.assign({}, photo, { name: 'b.jpg' })]); await pc.waitForTimeout(600);
  assert((await pc.$$('.ph img')).length === 2, 'two photos added');
  assert(await pc.evaluate(() => JSON.parse(localStorage.getItem('aiec-cust-v1')).draft.photos.every(p => p.data.length < 65000)), 'photos are made small on the phone');
  await pc.click('[data-a="wizNext"]');
  /* send screen: a short summary; extra details are optional and closed */
  const rv = await body();
  assert(/Karve Nagar/.test(rv) && /I don't know/.test(rv) && /Within 3 months/.test(rv) && /Meera Kulkarni/.test(rv), 'the summary shows the answers and the name from sign-up');
  assert(!(await pc.$('#moreBox[open]')), '"Add more details" is closed and optional');
  assert(await pc.evaluate(() => STEPS.length === 3), 'the enquiry is two screens plus send');
  await pc.click('#moreBox summary'); await pc.waitForTimeout(100);
  assert(await pc.$('[data-a="pick"][data-k="lift"][data-v="home"].on') && await pc.$('[data-a="pick"][data-k="shaft"][data-v="dk"].on'), 'the home lift from Explore and "I don\'t know" for the shaft are filled in');
  await pc.click('[data-a="pick"][data-k="fin"][data-v="finyes"]'); await pc.check('[data-c="sendok"]'); await pc.click('[data-a="send"]');
  assert(/finance consent/.test(await body()), 'finance interest needs its own consent');
  await pc.check('[data-c="finok"]'); await pc.check('[data-c="sv"]'); await pc.waitForTimeout(100);
  await pc.fill('#w_svd0', '2020-01-15'); await pc.click('[data-a="send"]'); assert(/in the past/.test(await body()), 'a site visit date in the past is refused');
  await pc.fill('#w_svd0', await pc.evaluate(() => new Date(Date.now() + 7 * 864e5 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10))); await pc.click('[data-a="pick"][data-k="svslot"][data-v="morning"]');
  await pc.uncheck('[data-c="sendok"]'); await pc.click('[data-a="send"]'); assert(/tick the box/.test(await body()), 'sending needs consent');
  await pc.check('[data-c="sendok"]');
  /* online, but the company server is not answering (for example a paused server): say so, not "no internet" */
  const down = r => r.abort('connectionrefused');
  await ctx.route(url + '/**', down);
  await pc.click('[data-a="send"]'); await pc.waitForTimeout(800);
  const bd = await body(); assert(/AIEC server not answering/.test(bd) && /not sent yet/.test(bd) && !/No internet/.test(bd), 'server down while online: says the server is not answering, not "no internet"');
  await ctx.unroute(url + '/**', down);
  await ctx.setOffline(true); await pc.click('[data-a="retry"]'); await pc.waitForTimeout(800);
  assert(/Waiting to send/.test(await body()) && /not sent yet/.test(await body()) && !/submitted successfully/.test(await body()), 'offline: saved and clearly not sent');
  await ctx.setOffline(false); await pc.waitForTimeout(400);
  const retry = await pc.$('[data-a="retry"]:not([disabled])'); if (retry) await retry.click(); /* the app also sends by itself when the phone is back online */
  await pc.waitForTimeout(1500);
  assert(/Enquiry submitted/.test(await body()) && /Under review/.test(await body()), 'online: sent, and only then shown as submitted');
  assert(/^Enquiry/.test(await pc.innerText('.jny .now')), 'the journey shows "You are here" at the enquiry');
  const ref1 = (await st()).enqs[0].ref;
  assert(/^AIEC-ENQ-\d{4}-[A-Z0-9]{8}$/.test(ref1) && (await body()).includes(ref1), 'the customer sees their enquiry reference');
  assert((await st()).enqs.length === 1 && !(await st()).enqs.some(e => e.outbox), 'nothing left waiting to send');

  /* the office sees it with every detail, and asks for more */
  await syncNow(pa);
  const x1 = await pa.evaluate(() => App.joinReqs.find(x => x.kind === 'enq' && x.name === 'Meera Kulkarni'));
  assert(x1 && x1.more && x1.more.ref === ref1 && x1.fin && x1.fin.want === 'yes' && x1.bType === 'old' && x1.shaft === 'unknown' && x1.floors === null && x1.need === '3m' && x1.gps && JSON.stringify(x1.more.rows).includes('2'), 'the office opens the enquiry with all answers');
  await pa.evaluate(r => { App.form = {}; go('joinCheck', { rid: r }); }, x1.rid); await pa.waitForTimeout(300);
  const eq = await pa.innerText('main');
  assert(/From the AIEC Lift Customer app/.test(eq) && eq.includes(ref1) && /Home lift/.test(eq) && /Site survey requested/.test(eq) && /Wants finance information/.test(eq), 'the office sees the app\'s details, survey request and finance interest');
  await pa.fill('[data-f="jcNote"]', 'Please add a photo of the staircase'); await pa.evaluate(r => ACT.jqMore(r), x1.rid); await pa.waitForTimeout(1500);

  await pc.click('[data-a="check"]'); await pc.waitForTimeout(1500);
  assert(await pc.$('[data-a="edit"]'), 'a sent enquiry can be changed');
  assert(/needs more information/.test(await body()) && /staircase/.test(await body()), 'the customer sees the office\'s question');
  await pc.click('[data-a="edit"]'); await pc.waitForTimeout(200);
  assert(/Karve Nagar/.test(await pc.inputValue('#w_addr')) && /Change enquiry/.test(await body()), 'their answers come back filled in, marked as a change');
  await pc.evaluate(() => { R.i = 1; render(); }); await pc.setInputFiles('.phIn', [Object.assign({}, photo, { name: 'stairs.jpg' })]); await pc.waitForTimeout(600);
  await pc.click('[data-a="wizNext"]'); assert((await body()).includes('You are changing ' + ref1), 'before sending: AIEC will see this in place of the earlier details');
  await pc.check('[data-c="sendok"]'); await pc.click('[data-a="send"]'); await pc.waitForTimeout(1500);
  const s2 = await st();
  assert(s2.enqs.length === 1 && s2.enqs[0].ref === ref1 && /Under review/.test(await body()), 'the changed enquiry is sent again with the same reference, still one enquiry');

  /* the office accepts the newest one: a lead with the details, photos and finance interest, and a customer login */
  await syncNow(pa);
  const x2 = await pa.evaluate(() => App.joinReqs.find(x => x.kind === 'enq' && x.name === 'Meera Kulkarni' && x.prev));
  assert(x2 && x2.prev === x1.rid && x2.photos.length === 3 && x2.more.ref === ref1, 'the changed enquiry arrives with three photos, the same reference, and points to the first');
  await pa.evaluate(r => { App.form = {}; go('joinCheck', { rid: r }); }, x2.rid); await pa.waitForTimeout(300);
  assert(/changed their details and sent again/.test(await pa.innerText('main')), 'the office sees that the customer changed the enquiry');
  await pa.evaluate(r => ACT.jqOk(r), x2.rid); await pa.waitForTimeout(2000);
  const lead = await pa.evaluate(() => { const u = Object.values(S.users).find(x => x.name === 'Meera Kulkarni'); const P = u && S.projects[custJobs(u)[0]]; return P && { stage: P.stage, note: P.lead.note, photos: P.evidence.length, fin: Object.values(S.finance).some(f => f.pid === P.id && f.want === 'yes'), floors: P.lead.floors, bType: P.lead.bType }; });
  assert(lead && lead.stage === 'new' && lead.photos >= 3 && lead.fin && lead.floors === null && lead.bType === 'old', 'accepting makes a new lead with the photos and the finance interest');
  assert(/AIEC-ENQ-/.test(lead.note) && /Home lift/.test(lead.note) && /Site survey requested/.test(lead.note), 'the lead note carries the app\'s answers for Sales');

  await pc.click('[data-a="check"]'); await pc.waitForTimeout(1500);
  assert(/AIEC accepted your enquiry/.test(await body()) && await pc.$('[data-a="openOS"]'), 'the customer sees "accepted" and "Open my AIEC customer account"');
  assert(!(await pc.$('[data-a="edit"]')) && /Any change is now made with AIEC/.test(await body()), 'after acceptance: no change button; changes go through the AIEC account');
  assert(/^Site survey/.test(await pc.innerText('.jny .now')), 'after acceptance the journey moves on to the site survey');
  await pc.click('[data-a="openOS"]'); await pc.waitForURL(/AIEC-Elevator-OS\.html/); await pc.waitForTimeout(3500);
  const me = await pc.evaluate(() => App.me && { role: App.me.role, name: App.me.name, n: Object.keys(S.projects).length });
  assert(me && me.role === 'customer' && me.name === 'Meera Kulkarni' && me.n === 1, 'their AIEC customer account opens on the same phone, with only their own lift');
  assert(await pc.evaluate(() => localStorage.getItem('aiec-cust-handover') === null), 'the handed-over account is not left lying in storage');

  /* back in the customer app: lock, unlock, phone width, all languages, no missing words */
  await pc.goto(site + '/aiec-new-customer-app/'); await pc.waitForTimeout(500);
  assert(!/Welcome back/.test(await body()), 'coming back in the same session does not ask the PIN again');

  /* a second lift at another site: a separate enquiry, both listed, accepted into the SAME login */
  await pc.evaluate(() => go('home', {}, true)); await pc.waitForTimeout(100);
  assert(/New enquiry for another lift or building/.test(await body()), 'home offers a new enquiry for another lift or building');
  await pc.click('[data-a="wizStart"]'); await pc.waitForTimeout(100);
  await pc.fill('#w_addr', 'Shop 4, FC Road, Pune'); await pc.click('[data-a="pick"][data-k="cat"][data-v="shop"]').catch(async () => pc.click('[data-a="pick"][data-k="cat"] >> nth=1'));
  await pc.click('[data-a="pick"][data-k="age"][data-v="new"]'); await pc.click('[data-a="pick"][data-k="when"][data-v="3m"]'); await pc.click('[data-a="wizNext"]');
  await pc.setInputFiles('.phIn', [photo]); await pc.waitForTimeout(500); await pc.setInputFiles('.phIn', [Object.assign({}, photo, { name: 'c.jpg' })]); await pc.waitForTimeout(500);
  await pc.click('[data-a="wizNext"]'); assert(/This is a separate enquiry/.test(await body()), 'the new enquiry says the others stay as they are');
  await pc.check('[data-c="sendok"]'); await pc.click('[data-a="send"]'); await pc.waitForTimeout(1500);
  const s3 = await st(); const ref3 = s3.enqs[0].ref;
  assert(s3.enqs.length === 2 && ref3 !== ref1 && /Under review/.test(await body()), 'a second enquiry is sent with its own reference; the first is kept');
  await pc.click('.nav [data-v="track"]'); assert((await pc.$$('[data-a="enq"]')).length === 2 && /My enquiries/.test(await body()), 'My Enquiry lists both');
  await pc.click('[data-a="enq"] >> nth=1'); assert((await body()).includes(ref1) && /accepted/.test(await body()), 'tapping one opens its own progress');
  await syncNow(pa);
  const x3 = await pa.evaluate(r => App.joinReqs.find(x => x.kind === 'enq' && x.more && x.more.ref === r), ref3);
  assert(x3 && JSON.stringify(x3.more.rows).includes(ref1), 'the office receives the second enquiry, with a link to the first');
  await pa.evaluate(r => { App.form = {}; go('joinCheck', { rid: r }); }, x3.rid); await pa.waitForTimeout(300);
  assert(/Same customer as Meera Kulkarni/.test(await pa.innerText('main')), 'the office sees "same customer: another lift", not a red duplicate');
  await pa.evaluate(r => ACT.jqOk(r), x3.rid); await pa.waitForTimeout(2000);
  const two = await pa.evaluate(() => { const us = Object.values(S.users).filter(x => x.name === 'Meera Kulkarni'); return { n: us.length, jobs: us[0] && custJobs(us[0]).length }; });
  assert(two.n === 1 && two.jobs === 2, 'accepting the second lift adds it to the same customer login (one login, two jobs)');
  await pc.click('[data-a="back"]').catch(() => {}); await pc.evaluate(() => go('track', { id: S.enqs[0].id }, true)); await pc.click('[data-a="check"]'); await pc.waitForTimeout(1500);
  assert(/AIEC accepted your enquiry/.test(await body()), 'the customer sees the second enquiry accepted');
  await pc.click('[data-a="openOS"]'); await pc.waitForURL(/AIEC-Elevator-OS\.html/); await pc.waitForTimeout(3500);
  const me2 = await pc.evaluate(() => App.me && { role: App.me.role, n: custJobs(App.me).length });
  assert(me2 && me2.role === 'customer' && me2.n === 2, 'the same AIEC customer account now shows both lifts');
  await pc.goto(site + '/aiec-new-customer-app/'); await pc.waitForTimeout(500);
  await pc.close(); pc = await ctx.newPage(); pc.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await pc.goto(site + '/aiec-new-customer-app/'); await pc.waitForTimeout(500);
  assert(/Welcome back/.test(await body()), 'a fresh start opens locked with the PIN');
  await pc.fill('#u_pin', '1111'); await pc.click('[data-a="unlock"]'); await pc.waitForTimeout(700); assert(/Wrong PIN/.test(await body()), 'a wrong PIN is refused');
  await pc.fill('#u_pin', '2468'); await pc.click('[data-a="unlock"]'); await pc.waitForTimeout(800);
  assert(/Namaste, Meera/.test(await body()), 'the right PIN opens it');
  const missing = new Set();
  for (const lang of ['en', 'hi', 'mr']) {
    await pc.evaluate(l => { S.lang = l; }, lang);
    for (const r of ['home', 'explore', 'track', 'quotes', 'profile', 'help', 'privacy', 'wiz', 'parts', 'suggest', 'lift']) {
      await pc.evaluate(r => go(r, r === 'wiz' ? { i: 2 } : r === 'suggest' ? { sg: { use: 'people', cat: 'apt', age: 'old' } } : r === 'lift' ? { k: 'car' } : {}, true), r); await pc.waitForTimeout(60);
      if (await pc.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('sideways scroll: ' + r + ' ' + lang);
      for (const k of await pc.evaluate(() => (document.body.innerText.match(/\b[a-z]{1,3}_[a-z0-9_]+\b/g) || []))) missing.add(k);
    }
  }
  assert(!missing.size, 'every screen fits 390 px in all three languages, with no missing words' + (missing.size ? ': ' + [...missing].join(' ') : ''));
  await pc.screenshot({ path: path.join(__dirname, 'out', 'custapp-track.png') });

  /* an older phone with the single enquiry saved by the previous version keeps it */
  const pm = await ctx.newPage(); pm.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await pm.goto(site + '/aiec-new-customer-app/manifest.webmanifest').catch(() => {});
  await pm.evaluate(() => { const s = JSON.parse(localStorage.getItem('aiec-cust-v1')); s.sent = Object.assign({}, s.enqs[1]); delete s.sent.id; delete s.enqs; localStorage.setItem('aiec-cust-v1', JSON.stringify(s)); sessionStorage.setItem('aiec-cust-open', '1'); });
  await pm.goto(site + '/aiec-new-customer-app/'); await pm.waitForTimeout(600);
  const mg = await pm.evaluate(() => S.enqs && S.enqs.length === 1 && S.enqs[0].ref && !S.sent);
  assert(mg, 'an enquiry saved by the previous version is kept after the update');
  await pm.close();
  const m = await miss(pa); assert(!m.length, 'no missing words on the office screens' + (m.length ? ': ' + m.join(' ') : ''));
  const errs = [...A.errors, ...errors].filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy|internetdisconnected/.test(e));
  assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await srv.close(); web.close(); await A.browser.close(); await browser.close();
  console.log('CUSTOMER APP PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
