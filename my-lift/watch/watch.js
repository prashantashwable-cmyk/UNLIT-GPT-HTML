/* watch.js: one whole order from the link to the key, on this phone alone.
   Nothing here is a film: the real pages stand in three frames, the real order server (server/orders/core.mjs) runs inside this page with a memory of its own and a clock that can jump,
   and a drawn finger presses the real buttons. Nothing leaves the phone and nothing is kept. Only for the practice site. */
import { handle, setClaim } from '../../server/orders/core.mjs';
import { memStore } from '../../server/orders/store.mjs';
import { LIFT, inr } from '../engine.js';
import { $, t, ic, img, lang, setLang, LANGS, ROOT, CO, helpAt } from '../ui.js';
import { explain, hear, quiet } from '../help.js';
import './words-watch.js';

const want = new URLSearchParams(location.search).get('l'); if (LANGS.includes(want)) setLang(want); else setLang(); document.title = t('wt_t');
const DAY = 864e5, HAND = '<svg viewBox="0 0 54 64" aria-hidden="true"><path d="M18 4c4 0 6 3 6 6v17l3-.5c2-3 6-3 8 0 2-2.500 6-2 7 1 3-1 7 .5 7 4v11c0 11-7 19-18 19-9 0-13-4-17-11L5 36c-2-4 3-8 7-4l1 1V10c0-3 2-6 5-6z" fill="#fff" stroke="#0B2347" stroke-width="3" stroke-linejoin="round"/><path d="M24 27v9M32 27v9M41 29v8" stroke="#0B2347" stroke-width="2.500" stroke-linecap="round"/></svg>';
const R = { turn: 0, speed: 1, pause: false, store: null, add: 0, taps: { c: 0, f: 0, o: 0 }, mem: {}, at: 'c', k: 1 }, NAMES = { c: '../', f: '../partner/', o: '../owner/' };

/* what the frames find in place of the network and the phone's memory */
window.myliftDemo = {
  mem: name => R.mem[name] || (R.mem[name] = { lang, rode: 1, pulled: 1, met: 1, code: 'practice' }),
  ask: (path, body) => handle(new Request('https://practice.invalid' + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}), { MODE: 'practice', now: () => Date.now() + R.add, SITE: ROOT, later: p => p.catch(() => {}) }, R.store)
};

const page = () => `<header class="wh"><a class="ic" href="${ROOT}" aria-label="${t('back')}">${ic('back')}</a><h1>${t('wt_t')}<small>${CO}</small></h1><button class="ic" id="why" aria-label="${t('hp_t')}">${ic('speak')}</button><img src="${ROOT}icon.svg" alt="AIEC" width="40" height="40"></header>
  <div class="score"><span>${t('wt_own')}<br><small id="day">${t('wt_day', { n: 1 })}</small></span><b id="zero">0</b></div>
  <div class="cap2" id="cap" role="status" aria-live="polite">${t('wt_real')}</div>
  <div class="row3"><div class="phones"></div></div>
  <div class="wfoot"><div class="prog"><i></i></div><div class="duo"><button class="b line" id="speed">${t('wt_fast')}</button><button class="b gold" id="play">${t('wt_go')}</button></div></div>`;
$('#app').innerHTML = page();
/* this page has no foot: its explanation comes up as a sheet, and the order waits while it is open */
$('#why').addEventListener('click', () => {
  const d = document.createElement('dialog'), was = R.pause; d.className = 'shd'; d.innerHTML = `<div class="shb hsh"><button class="ic shx" data-shut aria-label="${t('close')}">${ic('cross')}</button>${helpAt()}</div>`; document.body.append(d); R.pause = true; explain('watch');
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-shut]')) d.close(); else if (e.target.closest('.hear')) hear(); }); d.addEventListener('close', () => { quiet(); d.remove(); R.pause = was; }); d.showModal();
});
const stage = $('.phones');

/* ---------- time, that can be stopped ---------- */
const mine = my => { if (my !== R.turn) throw new Error('stopped'); };
async function nap(ms, my) { let left = ms / R.speed; while (left > 0 || R.pause || document.hidden) { mine(my); await new Promise(r => setTimeout(r, 40)); if (!R.pause && !document.hidden) left -= 40; } mine(my); }
async function until(f, my, ms = 9000) { const end = Date.now() + ms; for (;;) { mine(my); try { const v = f(); if (v) return v; } catch { /* the page is not there yet */ } if (Date.now() > end) throw new Error('waited for ' + String(f).slice(0, 90)); await new Promise(r => setTimeout(r, 50)); } }

/* ---------- three phones ---------- */
const W0 = 390; let H0 = 760;
function size() {
  const b = $('.row3').getBoundingClientRect(), h = b.height - 14, w = Math.min(b.width - 56, h * .56); H0 = Math.max(560, Math.min(860, Math.round(h / (w / W0)))); R.k = Math.min(w / W0, h / H0); const step = W0 * R.k + 22;
  ['c', 'f', 'o'].forEach((n, i) => { const e = $('#ph-' + n); if (!e) return; Object.assign(e.style, { width: W0 * R.k + 'px', height: H0 * R.k + 'px', marginLeft: -W0 * R.k / 2 + 'px', transform: `translateX(${i * step}px)`, top: '6px' }); const f = $('iframe', e); if (f) Object.assign(f.style, { width: W0 + 'px', height: H0 + 'px', transform: `scale(${R.k})` }); });
  stage.style.transform = `translateX(${-['c', 'f', 'o'].indexOf(R.at) * step}px)`;
}
function look(n) { R.at = n; for (const e of document.querySelectorAll('.ph')) e.classList.toggle('on', e.id === 'ph-' + n); size(); }
const frame = n => $(`#ph-${n} iframe`), win = n => frame(n).contentWindow, doc = n => frame(n).contentDocument;
function put(n, hash = '') { const e = $('#ph-' + n), f = document.createElement('iframe'); $('iframe', e)?.remove(); f.name = n; f.tabIndex = -1; f.title = t('wt_' + n); f.src = NAMES[n] + hash; e.prepend(f); size(); }
/* only the frames move, never this page */
addEventListener('scroll', () => scrollTo(0, 0)); addEventListener('resize', size);

/* ---------- the finger ---------- */
const finger = $('#fing') || stage.parentNode.appendChild(Object.assign(document.createElement('div'), { className: 'fing', id: 'fing', innerHTML: HAND }));
const spot = (n, x, y) => { const f = frame(n).getBoundingClientRect(), b = $('.row3').getBoundingClientRect(); return [f.left - b.left + x * R.k, f.top - b.top + y * R.k]; };
const point = (n, x, y) => { const [a, b] = spot(n, x, y); finger.style.transform = `translate(${a}px,${b}px)`; finger.classList.add('see'); return [a, b]; };
function ring(x, y) { const i = document.createElement('i'); i.className = 'ring'; i.style.left = x + 'px'; i.style.top = y + 'px'; $('.row3').append(i); setTimeout(() => i.remove(), 600); }
/* the thing must be in view, clear of the bar at the foot, before the finger goes there */
async function bring(n, el, my) {
  const w = win(n), d = doc(n), box = el.closest('dialog') || d.scrollingElement, r = el.getBoundingClientRect(), low = H0 * .62, high = H0 * .2; if (el.closest('.dock,.bar')) return;
  if (r.bottom > low + 60 || r.top < high) { const from = box.scrollTop, to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, from + r.top + r.height / 2 - H0 * .46)), steps = 9; for (let i = 1; i <= steps; i++) { const p = i / steps; box.scrollTop = from + (to - from) * p * p * (3 - 2 * p); await nap(26, my); } w.scrollX && w.scrollTo(0, w.scrollY); }
}
const find = (n, q) => [...doc(n).querySelectorAll(q)].find(e => e.offsetParent !== null && !e.disabled || e.closest('dialog[open]'));
async function press(n, q, my, wait = 420) {
  const el = await until(() => find(n, q), my); await bring(n, el, my); const r = el.getBoundingClientRect(), [x, y] = point(n, r.left + r.width * .5, r.top + r.height * .55);
  await nap(470, my); finger.classList.add('down'); ring(x, y); el.click(); R.taps[n]++; await nap(130, my); finger.classList.remove('down'); await nap(wait, my);
}
async function type(n, q, text, my) { const el = await until(() => find(n, q), my); await bring(n, el, my); const r = el.getBoundingClientRect(); point(n, r.left + 40, r.top + r.height / 2); await nap(380, my); R.taps[n]++; for (let i = 1; i <= text.length; i++) { el.value = text.slice(0, i); await nap(38, my); } el.dispatchEvent(new (win(n).Event)('input', { bubbles: true })); await nap(200, my); }
async function draw(my) {
  const w = win('c'), c = await until(() => doc('c').querySelector('#pad'), my), box = c.closest('dialog'); await nap(700, my); box.scrollTop = box.scrollHeight; await nap(300, my);
  const r = c.getBoundingClientRect(), ev = (k, x, y) => c.dispatchEvent(new w.PointerEvent(k, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, buttons: 1, pressure: .5 })), at = i => [r.left + 34 + i * (r.width - 84) / 26, r.top + r.height * (.52 + .26 * Math.sin(i * 1.15) * (1 - i / 40))];
  point('c', ...at(0)); await nap(450, my); finger.classList.add('down'); ev('pointerdown', ...at(0)); for (let i = 1; i <= 26; i++) { ev('pointermove', ...at(i)); point('c', ...at(i)); await nap(34, my); } ev('pointerup', ...at(26)); finger.classList.remove('down'); await nap(250, my);
}
const fresh = async n => { if (n === 'c') win('c').dispatchEvent(new (win('c').HashChangeEvent)('hashchange')); else { const f = win(n); f.location.reload(); await new Promise(r => setTimeout(r, 120)); } };
async function days(n, my) { R.add += n * DAY; const d = document.createElement('div'); d.className = 'later'; d.innerHTML = `<p>${img('t_cal')}${t('wt_days', { n })}</p>`; finger.classList.remove('see'); $('.row3').append(d); $('#day').textContent = t('wt_day', { n: 1 + Math.round(R.add / DAY) }); try { await nap(1100, my); } finally { d.remove(); } }

/* ---------- the order ---------- */
const say = (n, k, i) => { $('#cap').innerHTML = `<span><small>${t('wt_' + n)}</small>${t('wt_' + i)}</span>`; look(n); $('.prog i').style.width = k / 21 * 100 + '%'; };
async function run() {
  const my = ++R.turn, step = async (n, i, f) => { finger.classList.remove('see'); say(n, i, i); await nap(750, my); await f(); }, d = q => `[data-do="${q}"]`, P = (n, q, w) => press(n, q, my, w), pay = async () => { await P('c', '.now ' + d('pay')); await P('c', 'dialog ' + d('paynow'), 700); }, pics = async () => { const had = doc('f').querySelectorAll('.card .thx').length; await P('f', d('samplepics'), 100); await until(() => doc('f').querySelectorAll('.card .thx').length > had, my); };
  Object.assign(R, { store: memStore(), add: 0, taps: { c: 0, f: 0, o: 0 }, mem: {}, pause: false }); R.mem.c = { ...window.myliftDemo.mem('c'), lift: { ...LIFT, stops: 3 } }; $('.endc')?.remove(); $('#day').textContent = t('wt_day', { n: 1 }); $('#play').textContent = t('wt_stop');
  stage.innerHTML = ['c', 'f', 'o'].map(n => `<div class="ph" id="ph-${n}"><span>${t('wt_' + n)}</span></div>`).join(''); put('c');
  await step('c', 1, async () => { await until(() => doc('c').querySelector('#sum b'), my); await P('c', `.sheet ${d('stops')}[data-v="1"]`, 900); await P('c', d('go') + '[data-v="lift"]', 700); });
  await step('c', 2, async () => { await P('c', d('cabin') + '[data-v="better"]', 600); await P('c', d('deal') + '[data-v="amc"]', 500); await P('c', d('go') + '[data-v="book"]', 500); });
  await step('c', 3, async () => { await P('c', d('sample'), 500); await P('c', d('booknow'), 900); await P('c', 'dialog ' + d('paynow'), 900); });
  const key = win('c').location.hash.replace('#/o/', ''), [id, k] = key.split('.'); put('f', '#o.' + key);
  await step('f', 4, () => P('f', d('take'), 500));
  await step('f', 5, async () => { await P('f', d('canyes'), 350); await P('f', d('sample'), 450); await pics(); await P('f', '.dock ' + d('check'), 800); });
  await fresh('c'); await step('c', 6, async () => { await P('c', d('sign'), 500); await draw(my); await P('c', '#syes', 250); await P('c', 'dialog ' + d('signnow'), 900); });
  await step('c', 7, pay); await fresh('f');
  await step('f', 8, async () => { await pics(); await P('f', d('drawing'), 500); }); await fresh('c');
  await step('c', 9, () => P('c', d('drawok'), 600)); await fresh('f');
  await step('f', 10, async () => { await type('f', '[data-m="no"]', 'EI/PN/118', my); await P('f', d('filed'), 500); }); await days(13, my); await fresh('f');
  await step('f', 11, async () => { await P('f', d('govyes'), 300); await type('f', '[data-m="no"]', 'P-2041', my); await pics(); await P('f', d('permit'), 500); }); await fresh('c');
  await step('c', 12, pay); await days(8, my); await fresh('f');
  for (const [i, w] of [[13, 7], [14, 7], [15, 0]]) { await step('f', i, async () => { await pics(); await P('f', d('fit'), 450); }); if (w) { await fresh('c'); await step('c', 12, pay); await days(w, my); await fresh('f'); } }
  await fresh('c'); await until(() => /tests|pay3/.test(JSON.stringify(R.mem.c.orders || '')), my).catch(e => { if (e.message === 'stopped') throw e; }); if (find('c', '.now ' + d('pay'))) { await step('c', 12, pay); } await fresh('f');
  await step('f', 16, async () => { for (const q of ['load', 'power', 'door', 'gear', 'alarm']) await P('f', `${d('test')}[data-v="${q}"]`, 60); await pics(); await P('f', d('tests'), 450); }); await days(6, my); await fresh('f');
  await step('f', 17, async () => { await type('f', '[data-m="no"]', 'L-7718', my); await pics(); await P('f', d('licence'), 450); }); await fresh('c');
  await step('c', 18, pay); const code = await until(() => { const b = [...doc('c').querySelectorAll('.four b')].map(x => x.textContent).join(''); return b.length === 4 && b; }, my); await nap(900, my); await fresh('f');
  await step('f', 19, async () => { await type('f', '[data-m="code"]', code, my); await P('f', d('hand'), 600); }); await fresh('c');
  await step('c', 20, async () => { finger.classList.remove('see'); await nap(1900, my); });
  await setClaim(R.store, 'WATCH-ONLY'); const ask = async (p, b) => (await window.myliftDemo.ask(p, b)).json(), { s } = await ask('/owner/claim', { code: 'WATCH-ONLY', pin: '481726' }); R.mem.o = { ...window.myliftDemo.mem('o'), os: s }; put('o');
  await step('o', 21, async () => { await until(() => doc('o').querySelector('.owh'), my); await nap(2200, my); });
  const own = await ask('/owner', { s }), o = own.orders.find(x => x.id === id); if (!o || o.s !== 'done' || o.taps !== 0) throw new Error('the order did not come to its end'); R.done = { taps: { ...R.taps }, left: o.left, owner: o.taps, probs: own.probs.length };
  const e = document.createElement('div'); e.className = 'endc'; e.innerHTML = `<div>${img('t_party')}<h2>${t('wt_20')}</h2><p>${t('wt_end', { c: R.taps.c, f: R.taps.f })}</p><p><b>${t('wt_left', { a: inr(o.left) })}</b></p><a class="b gold" href="${ROOT}" style="margin-top:12px">${t('wt_try')}</a></div>`; $('.row3').append(e); $('#play').textContent = t('wt_again'); R.over = true; k && (window.watched = R.done);
}
const start = () => { R.over = false; run().catch(e => { if (e.message === 'stopped') return; console.error('watch', e.message); window.watchError = e.message; $('#cap').textContent = t('wt_err'); $('#play').textContent = t('wt_again'); R.over = true; }); };
$('#play').addEventListener('click', () => { if (!R.turn || R.over) return start(); R.pause = !R.pause; $('#play').textContent = t(R.pause ? 'wt_on' : 'wt_stop'); });
$('#speed').addEventListener('click', () => { R.speed = R.speed === 1 ? 2.5 : 1; $('#speed').textContent = t(R.speed === 1 ? 'wt_fast' : 'wt_slow'); });
if (new URLSearchParams(location.search).has('go')) { R.speed = 6; start(); }
