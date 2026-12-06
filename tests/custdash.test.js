/* Customer confidence: the customer's home shows one progress tracker for both ways of buying (AIEC contract and
   Marketplace) with dates and "now / next", three tiles (money, papers, help), a Payment centre (totals, every part
   with its status, how to pay, a payment record that is not a tax invoice) and a Document centre (every paper, ready or
   the step that brings it). Checked for an AIEC customer and a Marketplace customer at several points. */
const { launch, miss } = require('./lib');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { browser, page, errors } = await launch();
  await page.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await page.waitForTimeout(8000);
  const ev = f => page.evaluate(new Function('return (' + f + ')'));
  const act = (type, pid, data, as) => page.evaluate(([type, pid, data, as]) => perform(type, pid, data, { as, quiet: true }).then(r => ({ ok: r.ok, err: r.err && (r.err.k || r.err) })), [type, pid, data, as]);
  const as = async (uid, tab = 'home') => { await page.evaluate(([uid, tab]) => { W = null; loginAs(S.users[uid]); ACT.permsDone(); Notify.hide(); ACT.nav(tab); }, [uid, tab]); await page.waitForTimeout(300); return page.innerText('main'); };
  const fits = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
  const steps = pid => ev(`journey(S.projects['${pid}']).map(s => s.st[0]).join('')`);
  const photos = n => ev(`Array.from({ length: ${n} }, () => ({ id: 'E' + rid(10), m: 'x', kind: 'photo', label: 'work', t: nowISO(), gps: null, hash: 'h' + rid(8), dev: 'practice', q: {} }))`);
  const pin = await ev(`S.users.PCUST.pin`);

  /* AIEC contract: a customer at "signed, waiting for the token" */
  const A = 'AIEC-P007';
  assert((await act('USER_ADDED', null, { uid: 'ACUST', name: 'Mrs. Deshpande', role: 'customer', projectId: A, salt: 'practice', pin }, 'PADMIN')).ok, '(the signed job\'s customer gets a login)');
  let txt = await as('ACUST');
  assert(await steps(A) === 'dddnnnnn' && /AIEC contract/.test(txt) && /3\. Agreement/.test(txt) && /4\. Site ready/.test(txt), 'tracker: enquiry, price and agreement done, site ready is now (' + await steps(A) + ')');
  assert(/👉/.test(await ev(`(() => { const d = document.querySelector('.jr .js.now'); return d ? d.innerText : ''; })()`)), 'the current step says who acts next');
  assert(/Money/.test(txt) && /Papers/.test(txt) && /Help/.test(txt) && await fits(), 'three tiles (money, papers, help), and the home fits the phone');
  const ms = await ev(`moneySum(S.projects['${A}'])`);
  assert(ms && ms.paid === 0 && ms.total > 0 && ms.wait === ms.rows[0].amount && ms.rows[0].st === 'wait' && ms.rows.slice(1).every(r => r.st === 'later'), 'money: nothing confirmed yet; the token sent by the customer is being checked, the rest is later');
  txt = await as('ACUST', 'mypay');
  assert(/Contract price/.test(txt) && /Still to pay/.test(txt) && /Being checked/.test(txt) && /Sent, waiting for check/.test(txt) && /Later/.test(txt) && await fits(), 'the payment centre shows totals and every part with its status');
  assert(!/Payment record/.test(txt), 'no payment record before any confirmed payment');
  txt = await as('ACUST', 'docs');
  assert(/Before work/.test(txt) && /Quotation/.test(txt) && /Ready to open/.test(txt) && /Comes at step 8: Handover/.test(txt) && /Comes after your first confirmed payment/.test(txt) && await fits(), 'the document centre shows ready papers and the step that brings each other paper');
  /* pay the token: the record appears */
  const tp = await ev(`S.projects['${A}'].payments.find(p => p.purpose === 'token')`);
  assert((await act('PAYMENT_STATUS', A, { payId: tp.id, status: 'confirmed', ref: 'BANK-CD' }, 'PFIN')).ok, '(Finance confirms the token)');
  txt = await as('ACUST', 'mypay');
  assert(/Paid/.test(txt) && txt.includes(tp.ref) && /Due now|Later/.test(txt) && !!(await page.$('main [data-v$="|payrec"]')), 'confirmed: the part shows paid with its reference, and the payment record opens');
  await page.click('main [data-v$="|payrec"]'); await page.waitForTimeout(300); txt = await page.innerText('main');
  assert(/not a tax invoice/.test(txt) && /Token payment/.test(txt) && !/Payment when material arrives.*₹/.test(txt.split('Contract price')[0]), 'the payment record lists only confirmed payments and says it is not a tax invoice');

  /* AIEC contract, handed over: every step done, every paper opens */
  const H = 'AIEC-P001';
  assert((await act('USER_ADDED', null, { uid: 'HCUST', name: 'Mr. Gokhale', role: 'customer', projectId: H, salt: 'practice', pin }, 'PADMIN')).ok, '(the handed-over job\'s customer gets a login)');
  txt = await as('HCUST');
  assert(await steps(H) === 'dddddddd' && /100% of the way/.test(txt) && /Service and warranty/.test(txt), 'a handed-over lift: all eight steps done, then service and warranty');
  const opened = await page.evaluate(() => { const P = S.projects['AIEC-P001'], out = []; for (const d of docItems(P).filter(d => d.ready && d.a === 'openDocP')) { go('doc', { pid: P.id, kind: d.k }); out.push(d.k + ':' + document.querySelector('main').innerText.length); } return out; });
  assert(opened.length >= 6 && opened.every(x => +x.split(':')[1] > 200), 'every ready paper opens with content: ' + opened.join(' '));

  /* Marketplace: quotes in, before a pick */
  const M = await ev(`Object.values(S.projects).find(P => P.model === 'market').id`);
  assert((await act('USER_ADDED', null, { uid: 'MCUST', name: 'Mr. Gaikwad', role: 'customer', projectId: M, salt: 'practice', pin }, 'PADMIN')).ok, '(the Marketplace customer gets a login)');
  txt = await as('MCUST');
  assert(await steps(M) === 'ddnnnnnn' && /Marketplace/.test(txt) && await fits(), 'Marketplace tracker: enquiry and price (two quotes) done, agreement is next (' + await steps(M) + ')');
  txt = await as('MCUST', 'mypay');
  assert(/after you pick a company/.test(txt), 'before a pick the payment centre explains where the payment parts are');
  txt = await as('MCUST', 'docs');
  assert(/Quote comparison/.test(txt) && !/Quotation\n/.test(txt) && !/Material receipt/.test(txt), 'the Marketplace document centre has the comparison, not AIEC-only papers');
  /* award and pay the booking part */
  for (const s of [['MK_PICKED', M, { partner: 'PPART1' }, 'MCUST'], ['MK_ANSWER', M, { yes: true }, 'PPART1'], ['MK_INTRODUCED', M, { name: 'Mr. Gaikwad', phone: '9822000013', consent: true }, 'MCUST'], ['MK_PAY_RECORDED', M, { payId: 'MPCD000001', ms: 0, amount: 151240, utr: 'UTRCD0001' }, 'PPART1'], ['MK_PAY_VERIFIED', M, { payId: 'MPCD000001', ok: true }, 'MCUST']]) assert((await act(...s)).ok, '(' + s[0] + ')');
  txt = await as('MCUST');
  assert(await steps(M) === 'ddddnnnn' && /Shree Lift Works/.test(txt) && /as the chosen company records/.test(txt), 'awarded and booking paid: four steps done, the company named, and how material and installation are tracked');
  txt = await as('MCUST', 'mypay');
  assert(/directly/.test(txt) && /never takes the lift money/.test(txt) && /Booking · 10%/.test(txt) && /Due now/.test(txt) && /I paid the company/.test(txt), 'the Marketplace payment centre: money goes to the company, booking paid, material due, "I paid the company"');
  /* through to handover */
  for (const [i, amt] of [[1, 453720], [2, 453720], [3, 378100], [4, 75620]]) { await act('MK_PAY_RECORDED', M, { payId: 'MPCD00001' + i, ms: i, amount: amt, utr: 'UTRCD' + i }, 'PPART1'); await act('MK_PAY_VERIFIED', M, { payId: 'MPCD00001' + i, ok: true }, 'MCUST'); }
  await act('MK_READY', M, { note: 'done' }, 'PPART1'); await act('MK_INSPECTED', M, { outcome: 'pass', ev: await photos(2) }, 'PQC');
  await act('STATUTORY_SET', M, { item: 'inspection', date: await ev('todayStr()'), result: 'pass', note: 'Lift Inspector' }, 'PADMIN');
  await act('STATUTORY_SET', M, { item: 'licence', no: 'PUNE/LIFT/M9', holder: 'Shree Lift Works', expiry: await ev('addDays(365)') }, 'PADMIN');
  assert((await act('MK_DONE', M, { note: 'Lift working, papers given' }, 'PPART1')).ok && await steps(M) === 'dddddddd', 'Marketplace handover: all eight steps done');
  const mo = await page.evaluate(m => { loginAs(S.users.MCUST); const P = S.projects[m], out = []; for (const d of docItems(P).filter(d => d.ready && d.a === 'openDocP')) { go('doc', { pid: P.id, kind: d.k }); out.push(d.k + ':' + document.querySelector('main').innerText); } return out; }, M);
  assert(mo.some(x => /^handover:/.test(x) && /Installed by/.test(x) && /AIEC inspection passed/.test(x)) && mo.some(x => /^warranty:/.test(x)) && mo.some(x => /^bundle:/.test(x)), 'the Marketplace handover paper shows the company and AIEC\'s inspection; warranty and the full file open');
  /* staff see the same tracker on a Marketplace job page */
  await page.evaluate(m => { loginAs(S.users.PADMIN); ACT.permsDone(); Notify.hide(); go('project', { pid: m }); }, M); await page.waitForTimeout(300);
  assert(!!(await page.$('.wrap .jr')), 'the office sees the same tracker on a Marketplace job page');
  const mm = await miss(page); assert(!mm.length, 'no missing words' + (mm.length ? ': ' + mm.join(' ') : ''));
  const errs = errors.filter(e => !/net::|Failed to fetch|ERR_|nominatim|CORS policy|leaflet/i.test(e)); assert(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await browser.close(); console.log('CUSTOMER DASHBOARD PASSED');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
