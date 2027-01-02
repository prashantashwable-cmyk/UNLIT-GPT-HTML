/* My Lift: helpers for the browser tests: the real app and the real order server on one port of this machine, with a clock that can be moved, and phones to hold. */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/', url = p => 'file://' + ROOT + p;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
async function start({ mode = 'practice', env = {} } = {}) {
  const { handle, setClaim } = await import(url('server/orders/core.mjs')), { memStore } = await import(url('server/orders/store.mjs')), W = { store: memStore(), add: 0, log: [], down: false, over: {} };
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, W.url); let p = decodeURIComponent(u.pathname);
    if (p.startsWith('/api/')) {
      if (W.down) return q.socket.destroy(); if (W.slow) await new Promise(ok => setTimeout(ok, W.slow)); const all = []; try { for await (const c of q) all.push(c); } catch { return; /* the page went away in the middle of it */ }
      const res = await handle(new Request('http://x' + p.slice(4) + u.search, { method: q.method, headers: { ...q.headers, 'x-forwarded-for': '10.0.0.1' }, ...(q.method === 'POST' ? { body: Buffer.concat(all) } : {}) }), { MODE: mode, now: () => Date.now() + W.add, SITE: W.url, later: x => x.catch(() => {}), ...env }, W.store);
      W.log.push([p, res.status]); r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(Buffer.from(await res.arrayBuffer()));
    }
    if (W.off) return q.socket.destroy(); if (p === '/my-lift/config.json') { r.writeHead(200, { 'content-type': TYPES.json }); return r.end(JSON.stringify({ server: W.host + '/api' })); }
    if (W.over[p]) { r.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'text/plain' }); return r.end(W.over[p]); }
    if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { W.log.push([p, 404]); r.writeHead(404); return r.end('no'); }
    const part = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''); if (part) { const all = fs.readFileSync(f), a = +part[1], z = Math.min(part[2] ? +part[2] : 1e12, all.length - 1); W.log.push([p, 206, z - a + 1]); r.writeHead(206, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'content-range': `bytes ${a}-${z}/${all.length}`, 'accept-ranges': 'bytes', 'content-length': z - a + 1 }); return r.end(all.subarray(a, z + 1)); }   // sound is asked for in parts, as from the real address
    W.log.push([p, 200, fs.statSync(f).size]); r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(0, ok)); W.host = 'http://localhost:' + srv.address().port; W.url = W.host + '/my-lift/'; W.claim = code => setClaim(W.store, code);
  W.api = async (p, body) => { const r = await fetch(W.host + '/api' + p, body ? { method: 'POST', body: JSON.stringify(body) } : {}), j = await r.json(); if (!r.ok) throw Object.assign(new Error(p + ' ' + JSON.stringify(j)), j); return j; };
  W.close = () => new Promise(ok => { srv.closeAllConnections(); srv.close(ok); }); return W;
}
/* only the files of this folder, with their real settings: the pages from here, the order server from wherever config.json points */
async function serve() {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, ok)); return { url: `http://localhost:${srv.address().port}/my-lift/`, close: () => { srv.closeAllConnections(); srv.close(); } };
}
/* a phone: its own memory, its own language. bad = everything that went wrong on it */
/* a small drawn face: the selfie of the test phones */
const FACE = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAB4AHgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD0yiiiuo5QooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAopGZUQu7BVUZJJwAK43Wtck1AmCL5LdWPQ/6zngn29qxrVo0ldm9GjKq7I3rrxHp1rJsDtOe/kgED8c4/Ks//hMP+nD/AMjf/Y1zVFeZLGVW9HY9KODpJaq52Vr4nsLh1STfAxAyXHy59Mj+ZxWurK6B0YMrDIIOQRXm1aGlaxNpcjbR5kLfejJxz6g9jW1LGu9qhlVwStemd1RTIJ4rmFZoXDxuMqw70+vTTueY1YKKKKBBRRRQAUUUUAFFFNlkSGJ5ZDhEUsxx0AoGcz4p1ItINPj4VcNIcnk9h9Oh/L0rnafPM1xcSTOAGkYsQOmSc0yvAq1HUm5M9+lTVOCigooorI0CiiigDZ8N6kbS8Fq/+quGA6n5W7Y+vT8vSuxrzWvQrC6F7YQ3AIy6gtgEAN3HPvmvVwVS6cH0PLxtNJqa6liiiiu888KKKKACiiigAqhrkzQaNcuoBJXbz6MQD/Or9ZniL/kBXH/Af/QhWdV2py9GaUtakfVHEVg+LJrmKyhWIlYnciRlbBPHA+hGfyreprKroUdQysMEEZBFeFCXLJM96ceaLRzPhGa5aSeIktbogPLfcbPAA9+fyrqKZHFHDGI4o1jQdFUYA/Cn06k+eV7Cpw5I2uYPiya5isoViJWJ3IkZWwTxwPoRn8qq+EZrlpJ4iS1uiA8t9xs8AD35/KumZVdCjqGVhggjIIpI4o4YxHFGsaDoqjAH4VSqr2fJYh0n7TnuPrsvC0zSaRsYDEUjKuPTg/1NcbXXeEv+QXL/ANdz/wCgrW2D/imWMX7o3KKKK9g8YKKKKACiiigAqvqEBudPuIVQOzxsFU45bHHX3xViik1dWGnZ3PNaKv63ZGx1SVAAEc70wABtPbHtyPwrNlV3idY38typCvjO09jjvXz0ouMnFn0MZKUVJD6KxbHV5LaZrDV3EdwCSspAVHXtz+fYdPWthWV0DowZWGQQcginKLjuEZKWw6isjUNaQAWumuLi7mGI/Lwyrz1Jzjpn8ueK0bRLiO1jW6lEswHzuBgE/wCeKHBpXYKabsiau50CAwaNAGQKzgucY5yeD+WK42ytXvbyK2Q4MjYz6DufwFehKqogRFCqowABgAV3YGGrmcOOnooC0UUV6Z5YUUUUAFFFFABRRRQBQ1jTF1S08sMElQ7o2I7+h9j/AIVw0sbwyvFIMOjFWGehFekVn6ro8OqRruPlzL92QDPHoR3FceJw3tPejuduGxPs/dlsee3djbX0ey5hWQDpnqPoeo6Vlt4S09nLCS4UE5Chhge3IrrLrQtRtZNpt2lB6NCCwP8AUfjWfXmXqU9Nj0rU6mujKtpptnYZ+zW6xk9W5J+mTzjjpVqrlrpF/eOojtnCsAQ7jauPXJ6/hXUaPoMWmnzpGEtwRw2OE9cf4/yrSnQqVXr95FSvTpKy+4NB0c6bC0k2DcSgbgMfIPTP8/w9K1qKK9mEFCPLE8ac3OXNIKKKKogKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//2Q==';
async function phone(browser, name, { w = 390, h = 844, lang = 'mr', scale = 1, mem = {}, sw = false, ...more } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, locale: { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' }[lang], timezoneId: 'Asia/Kolkata', serviceWorkers: sw ? 'allow' : 'block', geolocation: { latitude: 18.5074, longitude: 73.8077 }, permissions: ['geolocation'], ...more }), p = await ctx.newPage(), P = { ctx, p, bad: [], may: [], name, taps: 0 };
  await ctx.addInitScript(([m, FACE]) => {
    if (location.protocol === 'about:') return;
    if (!localStorage.getItem('mylift')) localStorage.setItem('mylift', JSON.stringify(m)); window.__sent = []; if (m.selfie && !localStorage['mylift-me']) localStorage['mylift-me'] = FACE;
    navigator.share = async d => { if (!navigator.userActivation.isActive) throw new DOMException('no tap', 'NotAllowedError'); window.__sent.push({ text: d.text || '', files: (d.files || []).map(f => [f.name, f.type, f.size]) }); }; navigator.canShare = () => true;
  }, [{ lang, rode: 1, pulled: 1, selfie: 1, ...mem }, FACE]);
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Service Worker registration blocked|Failed to load resource|willReadFrequently/.test(m.text())) P.bad.push(`${name}: ${m.text().slice(0, 300)}`); }); p.on('pageerror', e => P.bad.push(`${name}: PAGE ERROR ${e.message} ${String(e.stack).split('\n').slice(1, 3).join(' ')}`)); p.on('response', r => { if (r.status() >= 400 && !P.may.includes(r.status())) P.bad.push(`${name}: ${r.status()} ${r.url()}`); });
  /* another day, for the pages opened from now on */
  P.day = async t => { await ctx.clock.setFixedTime(new Date(t)); };
  /* a tap as a finger does it: the button must be seen and nothing may lie over it */
  P.do = async (act, v, id) => { const q = `[data-do="${act}"]` + (v === undefined ? '' : `[data-v="${v}"]`) + (id === undefined ? '' : `[data-id="${id}"]`); P.taps++; await p.locator(q + ':visible').first().click({ timeout: 6000 }); };
  /* waits until nothing of this phone is on its way to the server any more, as a person waits for the answer before looking at the other phone */
  const open = new Set(); p.on('request', r => { if (/\/api\//.test(r.url())) open.add(r); }); for (const e of ['requestfinished', 'requestfailed']) p.on(e, r => open.delete(r));
  P.still = async (ms = 15000) => { const end = Date.now() + ms; for (let quiet = 0; quiet < 3;) { if (Date.now() > end) throw new Error(name + ': no answer from the server'); quiet = open.size ? 0 : quiet + 1; await new Promise(ok => setTimeout(ok, 40)); } };
  P.see = (sel, ms = 8000) => p.waitForSelector(sel, { timeout: ms }); P.text = sel => p.locator(sel).first().innerText(); P.sent = () => p.evaluate(() => window.__sent.pop() || null); P.link = async () => { const s = await P.sent(); if (!s) throw new Error(name + ': nothing was sent'); return s.text.match(/https?:\/\/\S+/)[0]; };
  P.shot = async (n, full) => { if (process.env.SHOTS) { await p.waitForTimeout(350); await p.screenshot({ path: path.join(process.env.SHOTS, n + '.png'), fullPage: !!full }); } };
  /* nothing may be wider than the phone, no key without a word */
  P.fits = async where => { const r = await p.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, k: (document.body.innerText.match(/\{\w+\}|undefined|NaN|\[object|(?<![\w.@/-])[a-z]{2}_[a-z0-9]+(?![\w./-])/g) || []).slice(0, 3) })); if (r.w > 0) throw new Error(`${name}: ${where} is ${r.w} px too wide`); if (r.k.length) throw new Error(`${name}: ${where} shows ${r.k}`); };
  return P;
}
const chrome = () => require('playwright').chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
module.exports = { FACE, start, serve, phone, chrome, ROOT };
