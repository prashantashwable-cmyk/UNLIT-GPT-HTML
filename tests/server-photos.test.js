/* Backups that keep each photo once, and the locked copy in a file that is kept outside the server.
   Also: an older server, an unfinished upload, two office phones, photos no backup needs, damaged and cut files. */
process.env.AIEC_SHIFT_DAYS = '';
const { launch, miss } = require('./lib');
const fs = require('fs'), os = require('os'), path = require('path');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('ok -', m); };
(async () => {
  const { startLocal } = await import('../server/local.mjs');
  const srv = await startLocal(0, {}), url = 'http://127.0.0.1:' + srv.port, objs = srv.store.objs, keys = p => [...objs.keys()].filter(k => k.startsWith(p));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const A = await launch(), pa = A.page;
  await pa.evaluate(() => { App.set.lang = 'en'; LANG = 'en'; App.set.introDone = true; App.set.guide = false; enterPractice(); }); await pa.waitForTimeout(6000);
  await pa.evaluate(() => { loginAs(S.users.POWNER); ACT.permsDone(); Notify.hide(); });
  await pa.evaluate(u => Sync.enable(u, ''), url);
  const quiet = pg => pg.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); });
  await pa.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.tick(); });
  const code = await pa.evaluate(() => Sync.newRecovery());
  /* real photo bytes, one of them with letters that are not base64 */
  const added = await pa.evaluate(async () => {
    const out = [], ev = EVENTS.flatMap(e => (e.data && e.data.ev) || []).slice(0, 40);
    for (const [i, x] of ev.entries()) {
      const d = i === 5 ? 'data:image/svg+xml;utf8,<svg>लिफ्ट</svg>' : 'data:image/jpeg;base64,' + b64big(crypto.getRandomValues(new Uint8Array(60000)));
      x.m = 'MT' + i + rid(8); await KV.set(App.ns + 'm:' + x.m, d); out.push([x.m, d]);
    }
    return out;
  });
  await quiet(pa);
  let r = await pa.evaluate(() => Sync.backup(true)); assert(r.ok, 'a backup goes up');
  const n = keys('ph/').length, big = k => keys(k).reduce((a, x) => a + objs.get(x).length, 0), first = big('ph/');
  assert(n >= 40 && first > 39 * 80000 && first < 39 * 81000 + 200000, 'every photo is on the server, each in its own locked piece (' + n + ')');
  const all = [...objs.values()].join('');
  assert(!added.some(([k, d]) => all.includes(k) || all.includes(d.slice(30, 60))) && !all.includes('data:image'), 'the server sees no photo, no photo name');
  const put = []; await pa.route(/\/photos\/[0-9a-f]{64}$/, x => { if (x.request().method() === 'PUT') put.push(new URL(x.request().url()).pathname); return x.continue(); });
  for (let i = 0; i < 8; i++) { await wait(1100); r = await pa.evaluate(() => Sync.backup(true)); if (!r.ok) throw new Error('backup ' + i + ' ' + JSON.stringify(r)); }
  assert(keys('bk/').filter(k => k.endsWith('/meta')).length === 7, 'the newest 7 backups are kept');
  assert(big('ph/') === first && keys('ph/').length === n && !put.length, 'eight more backups: not one photo was sent or kept a second time');

  /* a photo that no backup needs any more goes; one that is needed stays */
  const drop = added[0][0]; await pa.evaluate(k => App.archived.add(k), drop);
  await wait(1100); await pa.evaluate(() => Sync.backup(true)); assert(keys('ph/').length === n, 'an archived photo stays as long as an older backup needs it');
  for (let i = 0; i < 6; i++) { await wait(1100); await pa.evaluate(() => Sync.backup(true)); }
  assert(keys('ph/').length === n, 'and while messages may still need it (200 days)');
  for (const k of keys('phd/')) { objs.set('phd/2020-01-01/' + k.split('/')[2], '1'); objs.delete(k); }
  await wait(1100); await pa.evaluate(() => Sync.backup(true));
  assert(keys('ph/').length === n - 1 && !keys('phd/').length, 'then it goes, and every photo a backup needs stays, however old');
  await pa.evaluate(k => App.archived.delete(k), drop);

  /* the line breaks in the middle: nothing half-done counts, and the next try goes on */
  await pa.evaluate(async () => { for (const x of EVENTS.flatMap(e => (e.data && e.data.ev) || []).slice(50, 55)) x.m = await putMedia('data:image/jpeg;base64,' + b64big(crypto.getRandomValues(new Uint8Array(3000)))); });
  const metas0 = keys('bk/').filter(k => k.endsWith('/meta')).sort().join(); let sent = 0;
  await pa.route('**/photos/**', x => x.request().method() === 'PUT' && ++sent > 2 ? x.abort() : x.continue()); await wait(1100);
  r = await pa.evaluate(() => Sync.backup(true));
  assert(!r.ok && keys('bk/').filter(k => k.endsWith('/meta')).sort().join() === metas0, 'a broken line: no half backup is counted');
  const now = keys('ph/').length; await pa.unroute('**/photos/**'); put.length = 0;
  r = await pa.evaluate(() => Sync.backup(true));
  assert(r.ok && put.length === keys('ph/').length - now, 'the next try sends only the photos still missing');

  /* a backup whose photos are not all there is refused; an old unfinished one is cleared away */
  const tok = await pa.evaluate(async () => Sync.tokenFor(await Sync.ck(), 'office')), H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  const call = (p, method, body) => fetch(url + p, { method, headers: H, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const today = new Date().toISOString().replace(/[-:]/g, '').slice(0, 9) + '235959', lost = 'a'.repeat(64);
  assert((await (await call(`/backups/B${today}/photos`, 'PUT', { ids: [lost] })).json()).missing[0] === lost, 'the server names the photo it does not have');
  await call(`/backups/B${today}/0`, 'PUT', 'QUJD');
  assert((await call(`/backups/B${today}/meta`, 'PUT', { parts: 1, size: 4 })).status === 409, 'a backup with a missing photo is refused');
  await call('/backups/B20200101T000000/0', 'PUT', 'QUJD'); await call(`/photos/${'b'.repeat(64)}`, 'PUT', 'QUJD');
  await call(`/photos/${lost}`, 'PUT', 'QUJD'); await call(`/photos/${lost}`, 'PUT', 'WFla'); assert(objs.get('ph/' + lost) === 'QUJD', 'nobody can write over a photo');
  for (const k of keys('phd/')) if (/a{64}|b{64}/.test(k)) objs.delete(k); /* as if they came long ago */ await wait(1100); await pa.evaluate(() => Sync.backup(true));
  assert(!keys('bk/B20200101').length && !objs.has('ph/' + 'b'.repeat(64)), 'an old unfinished backup and a photo nobody needs are cleared away');
  assert(objs.has('ph/' + lost), 'photos of another office phone\'s backup that is still going up are left alone');
  for (const k of keys('bk/B' + today)) objs.delete(k);
  assert((await fetch(url + '/backups/photo/' + lost)).status >= 400 && (await fetch(url + '/photos/' + lost)).status === 401, 'without a key no photo is given out');

  /* more than 20 pieces: the old limit of 20 calls a minute would have stopped a restore */
  await wait(1100); await pa.evaluate(() => Sync.backup(true)); assert(keys('ph/').length > 25, keys('ph/').length + ' photos on the server');

  /* a new phone gets everything, also when the line breaks once */
  const E = await launch(), pe = E.page, want = await pa.evaluate(async () => { const o = {}; for (const e of EVENTS) for (const x of (e.data && e.data.ev) || []) o[x.m] = await getMedia(x.m); return o; });
  const fresh = async pg => { await pg.evaluate(async () => { App.set.lang = 'en'; LANG = 'en'; App.set.mode = 'practice'; await loadMode('practice'); App.me = null; go('restore'); }); await pg.waitForTimeout(150); };
  const same = pg => pg.evaluate(async w => { for (const [k, v] of Object.entries(w)) if (v && await getMedia(k) !== v) return k; return ''; }, want);
  const events = await pa.evaluate(() => EVENTS.length);
  await fresh(pe); let g = 0; await pe.route('**/backups/photo/**', x => ++g === 10 ? x.abort() : x.continue());
  const go = c => pe.evaluate(([u, c]) => Sync.restore(u, '', c), [url, c]);
  assert((await go('AAAA-BBBB-CCCC-DDDD-EEEE-FFFF')).err === 'rs_bad_code', 'a wrong code opens nothing');
  assert((await go(code)).err === 'err_server_down' && !(await pe.evaluate(() => !!S.org)), 'the line breaks while photos come: the phone does not pretend to be ready');
  const before = g; r = await go(code); assert(r.ok && r.n === events, 'the second try brings every record');
  assert(g - before === Object.values(want).filter(Boolean).length - 9, 'and fetches only the photos still missing');
  assert(await same(pe) === '', 'every photo is the same, byte for byte');

  /* the locked copy: one file, opened with the same code, no server needed */
  const F = await launch(), pf = F.page; await fresh(pf);
  await pa.evaluate(() => { go('server'); }); await pa.waitForTimeout(150);
  assert(/No copy outside the server yet/.test(await pa.innerText('main')), 'the office sees that there is no copy outside the server');
  const dl = pa.waitForEvent('download', { timeout: 60000 }); await pa.evaluate(() => { window.pinRecheck = async () => true; navigator.canShare = undefined; });
  await pa.click('[data-a="lockedCopy"]'); await pa.waitForTimeout(400);
  if (await pa.$('#ov [data-f], #ov .pad, .pinpad')) { await pa.evaluate(() => { PINOK = Date.now(); }).catch(() => {}); }
  const file = path.join(os.tmpdir(), 'aiec-lc-' + process.pid + '.txt'); await (await dl).saveAs(file);
  const txt = fs.readFileSync(file, 'utf8');
  assert(/^{"format":"aiec-locked-copy"/.test(txt) && txt.endsWith('END\n') && !txt.includes('data:image') && !added.some(([k]) => txt.includes(k)), 'the file is locked: no photo, no name');
  await pa.waitForTimeout(300); assert(/Last copy:/.test(await pa.innerText('main')), 'the date of the copy is shown');
  const load = async (pg, f, c) => { await pg.fill('[data-f="rsCode"]', c); await pg.setInputFiles('#lcFile', f); await pg.waitForTimeout(2500); return pg.innerText('body'); };
  const bad = (n, t) => { const f = file + n; fs.writeFileSync(f, t); return f; };
  assert(/not a locked copy/.test(await load(pf, bad('a', 'hello\nthere\n'), code)), 'another file is refused');
  assert(/does not open the backup/.test(await load(pf, file, 'AAAA-BBBB-CCCC-DDDD-EEEE-FFFF')), 'a wrong code does not open it');
  assert(/not complete/.test(await load(pf, bad('b', txt.slice(0, txt.length * 0.7 | 0)), code)) && !(await pf.evaluate(() => !!S.org)), 'a file cut short is refused');
  const ls = txt.split('\n'); [ls[3], ls[4]] = [ls[3].split(' ')[0] + ' ' + ls[4].split(' ')[1], ls[4].split(' ')[0] + ' ' + ls[3].split(' ')[1]];
  assert(/damaged/.test(await load(pf, bad('c', ls.join('\n')), code)), 'two photos changed round are noticed');
  await srv.close(); /* the server is gone */
  await load(pf, file, code);
  assert(await pf.evaluate(() => App.route.name) === 'door' && await pf.evaluate(() => EVENTS.length) === events && await same(pf) === '', 'the file alone brings back every record and every photo, without the server');

  /* a server from before this version: photos travel inside the backup, as before */
  const old = await startLocal(0, {}), ou = 'http://127.0.0.1:' + old.port;
  await pa.route('**/photos/**', x => x.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"error":"not_found"}' }));
  await pa.evaluate(async u => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); const c = Sync.cfg(); c.url = u; await Sync.enable(u, ''); }, ou);
  r = await pa.evaluate(() => Sync.backup(true));
  assert(r.ok && ![...old.store.objs.keys()].some(k => k.startsWith('ph/')) && [...old.store.objs.keys()].some(k => k.endsWith('/meta')), 'an older server still gets a whole backup');
  const G = await launch(), pg = G.page; await fresh(pg);
  r = await pg.evaluate(([u, c]) => Sync.restore(u, '', c), [ou, code]); assert(r.ok && await same(pg) === '', 'and it restores with every photo');

  /* the company moves to another server: the photos go there too */
  await pa.unroute('**/photos/**'); const nu = await startLocal(0, {}), nurl = 'http://127.0.0.1:' + nu.port, nkeys = p => [...nu.store.objs.keys()].filter(k => k.startsWith(p));
  await pa.evaluate(async u => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.enable(u, ''); }, nurl); await wait(1100); r = await pa.evaluate(() => Sync.backup(true));
  assert(r.ok && nkeys('ph/').length === Object.values(want).filter(Boolean).length, 'after moving to another server every photo stands there, once');
  const bytes = nu.store.msgs.reduce((a, m) => a + m.blob.length, 0);
  assert(bytes < 3.5e6 && !nu.store.msgs.some(m => m.blob.length > 880000), 'the messages to ' + new Set(nu.store.msgs.map(m => m.box)).size + ' people carry tickets, no photos (' + (bytes / 1e6).toFixed(1) + ' MB)');

  /* a customer's phone gets the photos of its own job and no ticket of another job; its own new photo reaches the office and is then passed on, not sent again */
  const CU = await pa.evaluate(() => Object.values(S.projects).find(P => P.customer && P.evidence.length > 5).customer);
  const pack = await pa.evaluate(async uid => { const p = await finishPack(exportPack('person', uid)); p.sync = await Sync.creds('person', uid); return JSON.stringify(p); }, CU);
  const D = await launch(), pd = D.page; const tick = pg => pg.evaluate(async () => { while (Sync.busy) await new Promise(r => setTimeout(r, 50)); await Sync.tick(); return Sync.state && Sync.state.st; });
  await pd.evaluate(async ([txt, uid]) => { App.set.lang = 'en'; LANG = 'en'; App.set.mode = 'practice'; await loadMode('practice'); await importText(txt); loginAs(S.users[uid]); }, [pack, CU]);
  assert(await tick(pd) === 'ok', 'the customer\'s phone syncs');
  const cu = await pd.evaluate(async () => { const ks = [...Sync.photoKeys()], tk = Object.keys(await Sync.tickets()); let miss = 0; for (const k of ks) if (!(await getMedia(k))) miss++; return { n: ks.length, miss, strange: tk.filter(k => !ks.includes(k)).length }; });
  assert(cu.n > 5 && !cu.miss && !cu.strange, 'the customer has all ' + cu.n + ' photos of the own job and no ticket of another job');
  const ph0 = nkeys('ph/').length, sent2 = await pd.evaluate(async () => { const P = S.projects[App.me.projectId] || Object.values(S.projects)[0], d = 'data:image/jpeg;base64,' + b64big(crypto.getRandomValues(new Uint8Array(9000))), m = await putMedia(d); const ev = { id: 'EVTEST' + rid(6), n: 99999, t: nowISO(), by: App.me.uid, type: 'CHAT_POSTED', pid: P.id, data: { kind: 'message', text: 'see photo', ev: [{ id: 'E' + rid(8), m, kind: 'photo', label: 'x', t: nowISO(), gps: null, hash: await sha256(d), dev: App.set.dev, q: {} }] }, dev: App.set.dev, v: 2 }; EVENTS.push(ev); S = rebuild(EVENTS); return { m, d }; });
  await tick(pd); await tick(pa);
  assert(await pa.evaluate(k => getMedia(k), sent2.m) === sent2.d && nkeys('ph/').length === ph0 + 1, 'a photo from the customer reaches the office; the office passes it on without storing it again');

  /* a phone that was still on the old version when the message came: after the update it reads the messages again and has every photo */
  const gone = await pd.evaluate(async () => { const ks = [...Sync.photoKeys()]; for (const k of ks) { await KV.del(App.ns + 'm:' + k); MEDIA.delete(k); } Sync.tk = null; await KV.del(App.ns + 'ph'); await KV.del(App.ns + 'phw'); const c = Sync.cfg(); delete c.ph1; await Sync.save(c); return ks.length; });
  await tick(pd); assert(gone > 5 && await pd.evaluate(async () => { for (const k of Sync.photoKeys()) if (!(await getMedia(k))) return false; return true; }), 'a phone updated late finds every photo again');

  /* nothing new: the office phone asks little */
  await tick(pa); const calls = []; pa.on('request', q => { if (q.url().startsWith(nurl) && q.method() !== 'OPTIONS') calls.push(q.url()); }); await tick(pa); assert(calls.length <= 4, 'a quiet minute costs the office phone ' + calls.length + ' calls');

  /* the monthly reminder, and the words in three languages */
  const due = at => pa.evaluate(at => { const m = App.mode; App.mode = 'real'; App.set.bkLast = { real: nowISO() }; App.set.outCopy = at ? { real: new Date(Date.now() - at * 864e5).toISOString() } : {}; const o = outCopyOld(); App.mode = m; return o; }, at);
  assert(await due(0) && await due(31) && !(await due(5)), 'a copy is due when there is none, and again after 30 days');
  for (const lang of ['en', 'hi', 'mr']) for (const [pg, scr] of [[pa, 'server'], [pa, 'data'], [pf, 'restore']]) {
    await pg.evaluate(([l, s]) => { LANG = l; App.set.lang = l; if (s === 'restore') App.me = null; go(s); }, [lang, scr]); await pg.waitForTimeout(80);
    if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('sideways scroll on ' + scr + ' (' + lang + ')');
  }
  const m = (await miss(pa)).concat(await miss(pf)); assert(!m.length, 'no missing words ' + m.join(' '));
  for (const x of ['', 'a', 'b', 'c']) fs.rmSync(file + x, { force: true });
  await old.close(); await nu.close(); for (const x of [A, D, E, F, G]) await x.browser.close();
  console.log('SERVER PHOTOS PASSED');
})().catch(e => { console.error('FAILED', e.stack); process.exit(1); });
