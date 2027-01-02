/* Shared by the checks: opens the page in a phone-size browser, starts the practice company, signs somebody in. */
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const NEW = path.resolve(__dirname, '../..'), ROOT = path.resolve(NEW, '..');
const open = async (o = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aiec-new-')), c = await chromium.launchPersistentContext(dir, { viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: !o.desk, hasTouch: !o.desk, timezoneId: process.env.AIEC_TZ || undefined, permissions: ['geolocation'], geolocation: { latitude: 18.52, longitude: 73.85 } });
  await c.route(/^https?:\/\/(?!localhost)/, r => r.abort('internetdisconnected'));
  /* AIEC_SHIFT_DAYS=0.25 runs a check as if it were six hours later, as in tests/lib.js: a page must be right at night and on a Sunday too */
  const shift = +process.env.AIEC_SHIFT_DAYS || 0; if (shift) await c.addInitScript(ms => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + ms); } static now() { return R.now() + ms; } }; }, shift * 864e5);
  const p = c.pages()[0] || await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  return { p, c, err, end: async () => { await c.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
};
const ready = p => p.waitForFunction(() => typeof App !== 'undefined' && App.route && App.route.name !== 'boot', null, { timeout: 20000 });
/* "waitForFunction" does not wait for a promise, so this asks again and again */
const till = async (p, f, a, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await p.evaluate(f, a)) return true; await p.waitForTimeout(250); } return false; };
const practice = async p => { await p.evaluate(async () => { App.set.devNoInstallGate = App.set.introDone = true; await saveSettings(); await enterPractice(); }); await till(p, () => !!(S && S.org) && Object.keys(S.projects).length > 5); await p.waitForTimeout(1500); };
const as = (p, who, lang) => p.evaluate(async ([who, lang]) => { LANG = App.set.lang = lang; App.set.guide = false; App.set.perms = true; loginAs(S.users[who]); go('home', {}, { replace: true }); }, [who, lang]);
/* the folder of the new look, as a small web site on this machine */
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const serve = async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(NEW, u.replace(/^\/new\//, '/').replace(/\/$/, '/index.html')), ok = u.startsWith('/new/') && fs.existsSync(f) && fs.statSync(f).isFile(); r.writeHead(ok ? 200 : 404, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(ok ? fs.readFileSync(f) : 'no'); });
  await new Promise(r => srv.listen(0, r)); return { url: `http://localhost:${srv.address().port}/new/`, close: () => srv.close() };
};
/* what a person would stumble over on the page that is open now: too wide, text outside its button, a button too small for a finger, a word broken in two, "undefined", nothing at all */
const CHECK = () => {
  const vw = innerWidth, out = [], vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' ? r : null; };
  const label = e => (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName) + ' "' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '"';
  if (document.documentElement.scrollWidth > vw + 1) out.push('wider than the screen: ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('#app button,#ov button,#app a.btn')) { const r = vis(e); if (!r || !e.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(e); const w = [...g.getClientRects()].filter(q => q.width > 1 && q.height > 1); const o = Math.max(0, ...w.map(q => Math.max(q.right - r.right, r.left - q.left))); if (o > 2 && !e.querySelector('.badge') && !/hidden|clip|auto|scroll/.test(getComputedStyle(e).overflowX)) out.push('text runs out of its button: ' + Math.round(o) + ' ' + label(e)); }
  for (const e of document.querySelectorAll('#app button,#app a[href],#app select,#ov button')) { const r = vis(e); if (!r || e.closest('.wm,.sr') || (e.tagName === 'A' && getComputedStyle(e).display === 'inline')) continue; if ((Math.round(r.height) < 40 || Math.round(r.width) < 40) && !e.matches('.n-sy,.pidlink,.chip')) out.push('too small: ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + label(e)); }
  const app = document.getElementById('app'), txt = app.innerText, bad = txt.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object).{0,20}/); if (bad) out.push('bad text: ' + bad[0]);
  const m = app.querySelector('main'); if (m && m.innerText.trim().length < 12 && !m.querySelector('button,a[href]')) out.push('empty page');
  const t = document.createTreeWalker(app, 4), g = document.createRange(); while (t.nextNode()) { const n = t.currentNode, p = n.parentElement; if (!n.nodeValue.trim() || p.closest('.wm,.sr,option,textarea,svg,script,style') || !vis(p)) continue; for (const x of n.nodeValue.matchAll(/[^\s\/\-\u2010-\u2015.@:_,()+]{4,}/g)) { g.setStart(n, x.index); g.setEnd(n, x.index + x[0].length); if (new Set([...g.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top / 6))).size > 1) out.push('broken word: ' + x[0].slice(0, 26) + ' in ' + label(p)); } }
  return [...new Set(out)].slice(0, 8);
};
/* words that are hardly different from what stands behind them: under 4.5 to 1, big letters under 3 to 1. Left out: words on a picture or a map, the watermark, a button that is switched off */
const PALE = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), num = c => { if (/^rgb/.test(c)) { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] == null ? 1 : m[3]]; } cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = c => .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]), over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), out = new Set(), w = document.createTreeWalker(document.getElementById('app'), 4), g = document.createRange();
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement; if (!/[\p{L}\p{N}]/u.test(n.nodeValue) || e.closest('svg,.wm,.n-new,[disabled]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; g.selectNodeContents(n); if (!g.getBoundingClientRect().width) continue;
    const back = []; let pic = false, op = 1, full = false; for (let x = e; x && !pic; x = x.parentElement) { const c = getComputedStyle(x), im = c.backgroundImage; op *= +c.opacity; if (full) continue; if (im !== 'none') { const q = (im.match(/(rgba?|color)\([^)]+\)/g) || []).map(num); if (im.includes('url(') || !q.length) pic = true; else { back.push([0, 1, 2, 3].map(i => q.reduce((a, b) => a + b[i], 0) / q.length)); full = back[back.length - 1][3] >= .99; } } if (!full && !pic) { const q = num(c.backgroundColor); if (q[3]) back.push(q); full = q[3] >= .99; } }
    if (pic) continue; const c = getComputedStyle(e), bg = back.reduceRight((a, q) => over(q, a), [255, 255, 255, 1]), t = num(c.color), fg = over([t[0], t[1], t[2], t[3] * op], bg), [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), r = (a + .05) / (b + .05), z = parseFloat(c.fontSize); if (r < (z >= 24 || (z >= 18.66 && +c.fontWeight >= 700) ? 3 : 4.5)) out.add(r.toFixed(1) + ' "' + n.nodeValue.trim().slice(0, 30) + '"');
  }
  return [...out];
};
module.exports = { open, ready, till, practice, as, serve, CHECK, PALE, NEW, ROOT };
