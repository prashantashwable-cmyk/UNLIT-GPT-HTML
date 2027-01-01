/* Share the app: from Me, from the first page and from the gate before sign-in. Each person's link carries only a
   short code (a customer's lift code, otherwise their user id) so enquiries are credited to them; the message is
   ready in English, Hindi and Marathi; a QR and a printable poster; office roles also get worker invites and login
   codes. Opening a shared link remembers who shared it and the enquiry carries it. */
const fs = require('fs'), path = require('path');
const { launch, miss } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await page.waitForTimeout(7000);
  const ev = f => page.evaluate(new Function('return (' + f + ')'));
  const as = async uid => { await page.evaluate(uid => { loginAs(S.users[uid]); ACT.permsDone(); Notify.hide(); App.form = {}; ACT.nav('home'); }, uid); await page.waitForTimeout(250); };
  /* entry points */
  await as('PFIELD');
  assert(!!(await page.$('header.top [data-a="nav"][data-v="shareApp"]')), 'the top bar has a Share button next to the sound button');
  assert(await page.evaluate(() => { const b = document.querySelector('header.top [data-v="shareApp"]'); return b.nextElementSibling && b.nextElementSibling.dataset.a === 'sayPage'; }), 'it sits right before 🔊');
  assert(await page.evaluate(async () => { const P = Object.values(S.projects).find(x => x.tech === 'PTECH') || Object.values(S.projects)[0]; await wiz('safety', P.id); const has = !!document.querySelector('header.top [data-v="shareApp"]'); W = null; ACT.nav('home'); return !has; }), 'not inside a task (wizard)');
  await page.click('header.top [data-v="shareApp"]'); await page.waitForTimeout(150);
  assert(await page.evaluate(() => App.route.name === 'shareApp' && !document.querySelector('header.top [data-v="shareApp"]')), 'it opens the Share page (where it hides itself)');
  await page.evaluate(() => ACT.nav('home')); await page.waitForTimeout(150);
  assert(!!(await page.$('main [data-a="nav"][data-v="shareApp"]')), 'the first page has a Share button');
  await page.evaluate(() => go('me')); await page.waitForTimeout(150);
  assert(!!(await page.$('main [data-a="nav"][data-v="shareApp"]')), 'Me has "Share the app"');
  await page.evaluate(() => go('shareApp')); await page.waitForTimeout(200);
  const msg = await page.inputValue('#shMsg');
  assert(/#r=PFIELD$/.test(msg) && /rough price in 4 questions/.test(msg), 'the message carries the link with this person\'s code');
  assert(!/9822|PIN|secret/i.test(msg.replace(/AIEC-Elevator-OS/, '')) && !/[?&](s|k)=/.test(msg), 'the link carries no phone number, PIN or server key');
  const wa = await page.getAttribute('a[href^="https://wa.me/"]', 'href');
  assert(decodeURIComponent(wa.split('text=')[1]) === msg, 'WhatsApp opens with the message filled in (nothing is sent by the app)');
  await page.click('[data-a="shLang"][data-v="mr"]'); await page.waitForTimeout(100);
  assert(/ॲप|किंमत/.test(await page.inputValue('#shMsg')), 'the message can be in Marathi');
  await page.click('[data-a="shLang"][data-v="hi"]'); await page.waitForTimeout(100);
  assert(/कीमत/.test(await page.inputValue('#shMsg')), 'and in Hindi');
  assert(!!(await page.$('main svg')), 'a QR is shown');
  assert(/From your link so far: 0 enquiries/.test(await page.innerText('main')), 'the person sees what came from their link');
  assert(!(await page.$('[data-v="joinlink"]')), 'field staff do not get the worker invite tools');
  await page.click('[data-a="shPoster"]'); await page.waitForTimeout(150);
  assert(/Need a lift\? Rough price in 4 questions/.test(await page.innerText('main')), 'a printable poster with the QR');
  /* office */
  await as('PADMIN'); await page.evaluate(() => go('shareApp')); await page.waitForTimeout(200);
  assert(!!(await page.$('[data-a="nav"][data-v="joinlink"]')) && /login code/i.test(await page.innerText('main')), 'Admin also gets worker invites and login codes');
  /* customer: lift code as the code, only once the lift is finished */
  const cp = await ev(`custPid(S.users.PCUST)`);
  await as('PCUST');
  const done = await ev(`!!S.projects['${cp}'].done`);
  assert(!!(await page.$('main [data-v="shareApp"]')) === done, 'a customer is asked to recommend only after their lift is finished');
  await page.evaluate(() => go('shareApp')); await page.waitForTimeout(150);
  const cm = await page.inputValue('#shMsg'), code = await ev(`(S.projects['${cp}'].lift || {}).code || ''`);
  assert(code ? cm.endsWith('#r=' + code) : /#r=PCUST$/.test(cm), 'a customer\'s link uses their lift code (the referral code they already have)');
  /* before sign-in */
  await page.evaluate(() => { App.me = null; go('gate'); }); await page.waitForTimeout(200);
  assert(!!(await page.$('main [data-a="nav"][data-v="shareApp"]')), 'the gate (before sign-in) has Share');
  assert(await page.evaluate(() => { go('door', { kind: 'cust' }); return !!document.querySelector('header.top [data-v="shareApp"]'); }), 'screens before sign-in that have a top bar show it there too');
  await page.evaluate(() => go('gate')); await page.waitForTimeout(150);
  await page.click('main [data-a="nav"][data-v="shareApp"]'); await page.waitForTimeout(150);
  assert(/AIEC-Elevator-OS\.html$/.test(await page.inputValue('#shMsg')), 'before sign-in the plain app link is shared');
  /* opening a shared link */
  assert(await ev(`parseRef('#r=PFIELD') === 'PFIELD' && parseRef('#r=<x>') === null && parseRef('#j=1') === null`), 'only a clean code is read from a link');
  await page.evaluate(() => { App.set.ref = 'PFIELD'; App.me = null; App.form = { rqName: 'Ravi K', rqPhone: '9876543210', rqAddr: 'Baner' }; go('enquiry'); }); await page.waitForTimeout(150);
  await page.evaluate(() => ACT.enqMake()); await page.waitForTimeout(150);
  assert(await ev(`/Ref: PFIELD/.test(reqDecode(App.reqOut.msg).note)`), 'an enquiry from a shared link carries who shared it');
  await page.evaluate(() => { App.set.ref = null; });
  /* the same app at any other web address shares that address, in both looks (each address keeps its own data on the phone) */
  { const root = path.join(__dirname, '..') + '/', AT = 'https://aiec-os.example.workers.dev/', c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await c.route(/^https:/, r => { const u = new URL(r.request().url()), f = root + decodeURIComponent(u.pathname.slice(1)) + (u.pathname.endsWith('/') ? 'index.html' : ''); return u.href.startsWith(AT) && fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort('internetdisconnected'); });
    for (const at of ['AIEC-Elevator-OS.html', 'new/']) {
      const p = await c.newPage(); await p.goto(AT + at + '?t=1#r=PFIELD'); await p.waitForFunction(() => typeof App !== 'undefined' && App.route && App.route.name !== 'boot');
      await p.evaluate(() => { App.set.lang = LANG = 'en'; App.set.introDone = App.set.devNoInstallGate = true; App.set.guide = false; return enterPractice(); }); await p.waitForFunction(() => S.users && S.users.PFIELD && S.users.PADMIN);
      for (const u of ['PFIELD', 'PADMIN']) { await p.evaluate(u => { loginAs(S.users[u]); ACT.permsDone(); Notify.hide(); go('shareApp'); }, u); const m = await p.inputValue('#shMsg'); assert(m.includes(' ' + AT + at + '#r=' + u) || m.includes('\n' + AT + at + '#r=' + u), `at ${AT}${at} ${u} shares that address`); assert(!/github\.io|vercel\.app/.test(m + await p.innerHTML('main')), 'and no other address stands on the page'); }
      await p.close();
    }
    await c.close(); }
  const mm = await miss(page); assert(!mm.length, 'no missing words' + (mm.length ? ': ' + mm.join(' ') : ''));
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy|leaflet/i.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); console.log('SHARE APP PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
