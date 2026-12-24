/* Opens every page and every step form that one person of the practice company can reach.   node pages.cjs PSENIOR mr [desk]
   Stops with an error when a page breaks, stays empty, shows "undefined", runs out of the screen, breaks a word in two or has a button too small for a finger. */
const { open, ready, practice, as, NEW } = require('./lib.cjs'), http = require('http'), fs = require('fs'), path = require('path'); const [who = 'PADMIN', lang = 'en', desk] = process.argv.slice(2);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const CHECK = () => {
  const vw = innerWidth, out = [], vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' ? r : null; };
  const label = e => (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName) + ' "' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '"';
  if (document.documentElement.scrollWidth > vw + 1) out.push('wider than the screen: ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('#app button,#app a[href],#app select,#ov button')) { const r = vis(e); if (!r || e.closest('.wm,.sr') || (e.tagName === 'A' && getComputedStyle(e).display === 'inline')) continue; if ((r.height < 40 || r.width < 40) && !e.matches('.n-sy,.pidlink,.chip')) out.push('too small: ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + label(e)); }
  const app = document.getElementById('app'), txt = app.innerText, bad = txt.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object).{0,20}/); if (bad) out.push('bad text: ' + bad[0]);
  const m = app.querySelector('main'); if (m && m.innerText.trim().length < 12 && !m.querySelector('button,a[href]')) out.push('empty page');
  const t = document.createTreeWalker(app, 4), g = document.createRange(); while (t.nextNode()) { const n = t.currentNode, p = n.parentElement; if (!n.nodeValue.trim() || p.closest('.wm,.sr,option,textarea,svg,script,style') || !vis(p)) continue; for (const x of n.nodeValue.matchAll(/[^\s\/\-\u2010-\u2015.@:_,()+]{4,}/g)) { g.setStart(n, x.index); g.setEnd(n, x.index + x[0].length); if (new Set([...g.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top / 6))).size > 1) out.push('broken word: ' + x[0].slice(0, 26) + ' in ' + label(p)); } }
  return [...new Set(out)].slice(0, 8);
};
const LINKS = () => { const o = []; for (const e of document.querySelectorAll('#app [data-a]')) { const a = e.dataset.a, v = e.dataset.v || ''; if (!['nav', 'nav2', 'openProject', 'openProjectTab', 'wizOpen', 'openTask', 'tab', 'personOpen', 'drill'].includes(a)) continue; o.push(a === 'tab' && App.route.name === 'project' ? 'openProjectTab|' + App.route.p.pid + '|' + v : a === 'openTask' ? 'openTask|' + App.route.name + '|' + v : a + '|' + v); } return [...new Set(o)]; };
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(NEW, u.replace(/^\/new\//, '/').replace(/\/$/, '/index.html')), ok = u.startsWith('/new/') && fs.existsSync(f) && fs.statSync(f).isFile(); r.writeHead(ok ? 200 : 404, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(ok ? fs.readFileSync(f) : 'no'); });
  await new Promise(r => srv.listen(0, r)); const { p, err, end } = await open({ desk: !!desk, w: desk ? 1366 : 390, h: desk ? 768 : 844 }); await p.goto(`http://localhost:${srv.address().port}/new/`); await ready(p); await practice(p); await as(p, who, lang);
  await p.evaluate(() => { App.set.fold = new Proxy({}, { get: () => true }); }); const q = ['nav|home'], had = new Set(q), seen = {}; let n = 0, bad = 0;
  while (q.length && n < 260) {
    const it = q.shift(), i = it.indexOf('|'), a = it.slice(0, i), v = it.slice(i + 1); let sig = ''; err.length = 0;
    try { sig = await p.evaluate(async ([a, v]) => { closeSheet(); W = null; App.ovClose = null; if (a === 'openTask') { const [r, k] = v.split('|'); if (App.route.name !== r) go(r === 'project' ? 'home' : r, {}); ACT.openTask(k); } else await ACT[a](v); await new Promise(r => setTimeout(r, 60)); const r = App.route, q1 = r.p || {}; return r.name + ' ' + (r.name === 'wiz' ? (typeof W !== 'undefined' && W && (W.k || W.w) || q1.w || '') : r.name === 'project' ? (S.projects[q1.pid] || {}).stage + ' ' + (q1.tab || '') : Object.values(q1).filter(x => typeof x === 'string' && x.length < 24 && !/\d/.test(x)).join(' ')); }, [a, v]); }
    catch (e) { bad++; console.log('BROKEN', it, e.message.slice(0, 200)); continue; }
    if (seen[sig]) continue; seen[sig] = 1; n++; await p.waitForTimeout(60); const l = (await p.evaluate(CHECK)).concat(err.map(e => 'error: ' + e.slice(0, 200))); if (l.length) { bad++; console.log(sig.trim() + ' [' + it + ']\n   ' + l.join('\n   ')); }
    for (const x of await p.evaluate(LINKS)) if (!had.has(x) && !/logout|practice$/i.test(x)) { had.add(x); q.push(x); }
  }
  console.log(`${who} ${lang}: ${n} pages, ${bad} with something wrong`); await end(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(who, 'STOP', e.message.slice(0, 300)); process.exit(2); });
