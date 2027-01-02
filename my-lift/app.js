/* app.js: the start of the customer's app: the way from page to page, the first page (pull the lift up) and the lift with its price.
   Everything else is fetched only when somebody goes there, so the first page opens fast on a weak network.
   A page is { html, load?, after?, fresh?, leave? } in PAGES; every button says in data-do what it does. */
import { LIFT, MINSTOPS, MAXSTOPS, CABINS, badLift, flatsOf, price, building, shares, stages, withGst, unpack, inr } from './engine.js';
import { $, $$, esc, t, br, L, ic, img, bar, brand, cofoot, letters, stepper, toast, lang, setLang, LANGS, LNAME, mem, keep, ROOT, DEMO } from './ui.js';
import { api, getBook, hit } from './net.js';
import { step, counted } from './steps.js';
import { app, S, ask, soc, B, practice, asking, rough, bookW, askCard, restrip, gplus, strip, show, quote, save, PAGES, DO, go, swap, back, nav, redraw, draw, wait, oops, fail, busy, rangeOf, orders, noteOrder } from './state.js';
import { readLink, myCode } from './share.js';
import * as life from './life.js';
import { explain, aloud, hear, quiet, talks } from './help.js';

/* ---------- the first page: a house, and a lift you pull up ---------- */
const ROOMS = [0, 1, 2, 3, 4, 5, 6, 7, 2, 5], hour = new Date().getHours(), SKY = hour < 6 || hour >= 19 ? ' night' : hour >= 17 ? ' eve' : '';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, nap = ms => new Promise(r => setTimeout(r, ms));
const H = { pos: 0, lit: new Set(), turn: 0, seen: calm || !!mem.rode, idle: 0, rides: 0, sum: 0, big: false, calls: [], busy: false, been: new Set(), u: 40 };        // where the cabin is, which rooms have light, was the first ride shown, the last price; the buttons that were pressed, the floors that were visited
const top = () => S.lift.stops - 1, cabPic = () => 'cab' + (S.lift.cap > 6 ? 8 : S.lift.cap);
/* the price book of this page: the server's, and while that one is silent the last one known. Then the price is called an estimate, and nothing can be ordered with it */
let last = null; const bookNow = () => S.shop ? S.shop.book : last;
async function late() { if (S.shop || last) return; try { last = (mem.shop || {}).d ? mem.shop.d.book : (await import('./last.js')).default.book; } catch { return; } if (cur.p === '' && !S.shop) paint(); }
const line = () => asking() || !S.shop && !S.lost ? '' : strip();          // with real enquiries the way to us stands large below, so no line above
/* what somebody can do with the price. With real enquiries: write or call, in one tap, with the lift and its price already in the message. In practice there is nobody to call: then it goes to the family */
function ways() {
  const a = S.shop && S.shop.ask, off = S.shop || S.lost ? '' : ' disabled', own = (v, w, p) => `<button class="b pale" data-do="go" data-v="${v}"${off}>${p}${t(w)}</button>`;
  const main = soc() ? `<button class="b wa" data-do="group"${off}>${ic('wa')}${t('to_group')}</button>` : a ? `<a class="b wa" data-step="wa" target="_blank" rel="noopener">${ic('wa')}${t('wa_ask')}</a>` : `<button class="b wa" data-do="go" data-v="make/lift"${off}>${ic('wa')}${t('send_fam')}</button>`;
  const two = !a ? own('make/quo', 'quo_s', '') : soc() ? `<a class="b pale" data-step="wa" target="_blank" rel="noopener">${t('ask_us')}</a>` : `<a class="b pale" data-step="call" href="tel:+91${esc(a.tel)}">${ic('call')}${t('call_us')}</a>`;
  return `<div class="duo act">${main}${two}</div><div class="lnk">${a ? `<button data-do="number">${t('num_b')}</button>` : `<button data-do="go" data-v="book"${off}>${t('book_b')}</button>`}<button data-do="go" data-v="more">${t('more_b')}</button></div>`;
}
/* the first words of the message, in the language of the page */
export function askText() {
  const l = S.lift, p = quote(), n = flatsOf(l); return soc() ? t('m_soc', { g: gplus(l.stops), n, a: L(p.total), e: inr(shares(p.total, n, l.free).each) }) : t('m_home', { g: gplus(l.stops), p: t('ppl', { n: l.cap }), a: show(p) });
}
const wire = () => { const a = S.shop && S.shop.ask; if (a) for (const e of $$('#next [data-step=wa]')) e.href = `https://wa.me/91${a.wa}?text=${encodeURIComponent(askText())}`; };
PAGES[''] = {
  soft: true,
  html() {
    const l = S.lift, fl = []; if (H.seen) { H.pos = top(); for (let k = 0; k <= top(); k++) H.lit.add(k); }
    for (let k = MAXSTOPS - 1; k >= 0; k--) fl.push(`<div class="fl${H.lit.has(k) ? ' on' : ''}" data-k="${k}" data-do="call" data-v="${k}"${k >= l.stops ? ' hidden' : ''}>${img('h' + ROOMS[k], '', k >= l.stops ? 'loading="lazy"' : '')}<i></i></div>`);
    return `<section class="home${SKY}${H.big ? ' big' : ''}">${line()}${bar()}
      <h1>${br(t(soc() ? 'h_soc' : 'h_home')).replace('<br>', ' <br>')}</h1>
      <div class="seg">${[['home', 't_home', 'f_home'], ['soc', 't_tower', 'f_soc']].map(([v, p, w]) => `<button data-do="for" data-v="${v}" aria-pressed="${l.for === v}">${img(p)}${t(w)}</button>`).join('')}</div>
      <div class="yard"><div class="view">${img('hills', '', 'class="hills"')}<div class="house ride">${img('hroof', '', 'class="hroof"')}${letters('bsgn', '0 0 760 252', 'translate(47 -26) scale(.42)')}${fl.join('')}${img('hfoot', '', 'class="hfoot"')}<div class="shaft"></div><i class="cw"></i><i class="rope"></i>
        <button class="cab" data-do="call" data-v="here" role="slider" aria-label="${t('floors_l')}" aria-valuemin="${MINSTOPS}" aria-valuemax="${MAXSTOPS}" aria-valuenow="${l.stops}" aria-valuetext="${gplus(l.stops)}">${img(cabPic())}<span class="drs"><i></i><i></i></span></button>
        <div class="nos"></div></div></div>
        <div class="cop${mem.tapped ? '' : ' try'}" role="group" aria-label="${t('lf_cop')}"><p class="dsp" aria-hidden="true"><i></i><b></b></p><div class="keys"></div></div>
        <div class="pm"><button class="in" data-do="stops" data-v="1" aria-label="${t('more')}">${ic('plus')}</button><button class="in" data-do="stops" data-v="-1" aria-label="${t('less1')}">${ic('minus')}</button><button class="sm in" data-do="hush" aria-label="${t('lf_snd')}" aria-pressed="${!mem.hush}">${ic(mem.hush ? 'nobell' : 'bell')}</button><button class="sm" data-do="big" aria-label="${t('lf_big')}" aria-pressed="${H.big}">${ic(H.big ? 'small' : 'big')}</button></div></div>
      <div class="sheet"><div class="rowq"><span>${t('q_up')}</span><span class="step"><button data-do="stops" data-v="-1" aria-label="${t('less1')}">${ic('minus')}</button><output id="up">${l.stops - 1}</output><button data-do="stops" data-v="1" aria-label="${t('more')}">${ic('plus')}</button></span></div>
        <div class="rowq">${soc() ? `<span>${t('q_per')}</span>${stepper('per', l.per, 1, 12)}` : `<span>${t('who_rides')}</span><span class="step caps" role="group" aria-label="${t('who_rides')}">${[4, 6, 8].map(n => `<button data-do="cap" data-v="${n}" aria-label="${t('ppl', { n })}" aria-pressed="${l.cap === n}">${n}</button>`).join('')}</span>`}</div>
        <button id="sum" data-do="go" data-v="lift"></button><div id="next">${ways()}</div></div></section><section class="under">${under()}</section>`;
  },
  after() { step('in'); paint(); if (H.seen) { arm(); const h = $('.house'); requestAnimationFrame(() => requestAnimationFrame(() => H.busy || h.classList.remove('ride'))); } else opening(); myOrder(); },
  fresh() { const p = $('.home>.prac'), s = line(); if (p ? p.outerHTML !== s : s) { if (p) p.remove(); $('.home').insertAdjacentHTML('afterbegin', s); fit(); } paint(); $('.under').innerHTML = under(); const f = same(document.activeElement); $('#next').innerHTML = ways(); if (f) $(f, app)?.focus({ preventScroll: true }); wire(); },
  leave() { stopRide(); clearTimeout(H.idle); pull = null; H.big = false; }
};
/* below the house: things to make and send, how it goes, who we are */
function under() {
  const o = orders()[0], plan = (mem.plans || [])[0];
  return `${askCard()}${o ? `<button class="card rowb mine" data-do="go" data-v="o/${esc(o.id)}.${esc(o.k)}">${img('cab6', '', 'width="58"')}<span><b>${t('my_t')}</b><small id="mystep">${stepWord(o)}</small></span>${ic('next')}</button>` : ''}${plan ? `<button class="card rowb mine" data-do="go" data-v="v/${esc(plan.id)}">${img('t_tower', '', 'width="58"')}<span><b>${esc(plan.name || t('v_q'))}</b><small>${t('i_vote')}</small></span>${ic('next')}</button>` : ''}`;
}
const stepWord = o => o.s === 'done' ? t('fo_done') : t('step_n', { a: Math.min(10, Math.max(0, o.floor || 0) + 1) });
/* how far the own order is: asked quietly, the page does not wait for it */
async function myOrder() { const o = orders()[0]; if (!o || H.asked) return; H.asked = true; try { const { order } = await api('/order/' + o.id, { k: o.k }); noteOrder({ id: o.id, s: order.s, floor: Math.max(0, order.floor) }); const m = $('#mystep'); if (m) m.textContent = stepWord(orders()[0]); } catch { /* the card shows what was known last */ } }

/* the camera: rooms stay large on every phone. A house that is higher than the picture is not made small: the picture follows the cabin, and the hills sink */
function fit() {
  const y = $('.yard'); if (!y) return; const n = S.lift.stops, h = y.clientHeight; if (!H.big) { const w = y.clientWidth, room = Math.min(w > 620 ? 120 : 84, (w - 130) / 3.5); H.u = Math.max(Math.min(room, (h - 12) / (n + 1.36)), Math.min(room, 58, h / 5)); y.style.setProperty('--u', H.u.toFixed(2) + 'px'); y.style.setProperty('--cx', '50%'); y.style.setProperty('--n', n); return look(); }
  const rows = Math.ceil(n / 2), name = (h - 60) / rows >= 40 ? 12 : 0, b = Math.max(28, Math.min(42, y.clientWidth * .097, (h - 54 - name - rows * 5) / rows)), left = 2 * b + 34, room = y.clientWidth - left - 78, wide = Math.min(y.clientWidth > 620 ? 132 : 84, room / 3.5);
  H.u = Math.max(Math.min(wide, (h - 12) / (n + 1.36)), Math.min(wide, 84, h / 3.5)); y.style.setProperty('--b', b.toFixed(1) + 'px'); y.style.setProperty('--c', Math.max(b + 5, Math.min(42, (h - 48 - name) / rows)).toFixed(1) + 'px'); y.style.setProperty('--u', H.u.toFixed(2) + 'px'); y.style.setProperty('--cx', (left + room / 2).toFixed(1) + 'px'); y.style.setProperty('--n', n); y.classList.toggle('bare', !name); look();
}
function look() {
  const y = $('.yard'); if (!y) return; const h = y.clientHeight, cam = Math.max(0, Math.min(H.u * (S.lift.stops + 1.36) + 10 - h, H.u * (H.pos + .75) - h * .46)); const n = S.lift.stops, to = (s, v) => { const e = $(s); if (e) e.style.transform = v; };
  to('.house', `translate3d(-50%,${cam.toFixed(1)}px,0)`); to('.hills', `translate3d(-50%,${(cam * .3).toFixed(1)}px,0)`); to('.cab', `translate3d(0,${(-H.pos * H.u).toFixed(1)}px,0)`); to('.cw', `translate3d(0,${(H.pos * H.u).toFixed(1)}px,0)`); to('.rope', `scaleY(${Math.max(0, 1 - H.pos / (n - .89)).toFixed(4)})`);   // only moved, never laid out anew: smooth on a cheap phone too
  const k = Math.round(H.pos); if (k === H.at) return; H.at = k; const d = $('.dsp b'); if (d) d.textContent = k; $$('.no').forEach((x, i) => x.classList.toggle('at', i === k));
}
/* the buttons in the lift: two in a row, the ground floor at the bottom left */
const names = () => t('lf_fl').split('|');
function keys() {
  const n = S.lift.stops, el = $('.keys'), w = names(), rows = []; for (let r = Math.ceil(n / 2) - 1; r >= 0; r--) for (const k of [2 * r, 2 * r + 1]) if (k < n) rows.push(`<button data-do="call" data-v="${k}" style="grid-column:${k % 2 + 1}" aria-label="${w[k]}">${k}</button>`);
  if (el.childElementCount !== n || el.dataset.l !== lang) { el.innerHTML = rows.join(''); el.dataset.l = lang; } called();
}
const called = () => $$('.keys button').forEach(b => b.classList.toggle('lit', H.calls.includes(+b.dataset.v)));
/* a number that rolls to its new value */
function roll(el, to, words) {
  const from = H.sum || to * .55, t0 = performance.now(), my = el.roll = {}; H.sum = to; if (calm || from === to) { el.innerHTML = words(to); return; }
  const f = now => { if (el.roll !== my || !el.isConnected) return; const p = Math.max(0, Math.min(1, (now - t0) / 520)), e = 1 - (1 - p) ** 3; el.innerHTML = words(p < 1 ? Math.round((from + (to - from) * e) / 100) * 100 : to); if (p < 1) requestAnimationFrame(f); }; el.innerHTML = words(Math.round(from / 100) * 100); requestAnimationFrame(f);
}
function paint() {
  const l = S.lift, c = $('.cab'); if (!c) return;
  for (const f of $$('.house .fl')) { const k = +f.dataset.k, off = k >= l.stops; if (f.hidden && !off) { f.classList.add('new'); lamp(k); } if (off) { f.classList.remove('new', 'on'); H.lit.delete(k); } f.hidden = off; }
  c.setAttribute('aria-valuenow', l.stops); c.setAttribute('aria-valuetext', gplus(l.stops));
  $('.nos').innerHTML = Array.from({ length: l.stops }, (_, k) => `<span class="no" style="--k:${k}">${k}</span>`).join('');
  for (const b of $$('.home [data-do=stops]')) b.disabled = b.dataset.v > 0 ? l.stops >= MAXSTOPS : l.stops <= MINSTOPS; $('#up').textContent = l.stops - 1; H.at = -1; keys(); fit(); wire();
  const s = $('#sum'), b = (B(), bookNow()), box = (small, big, note, c = '') => `<span><small>${small}</small><b${c}>${big}</b></span><small class="nt">${note}</small>${ic('next')}`; if (!b) { s.innerHTML = '<span><small>&nbsp;</small><b>…</b></span>'; return; }
  const p = price(b, l), est = practice() || rough() ? t('est_p') : t('sure_p'); if (b.show === 'range' && !soc()) { s.innerHTML = box(est, rangeOf(p), t('allin'), ' class="long"'); return; }
  if (soc()) { const n = flatsOf(l); roll(s, shares(p.total, n, l.free).each, v => box(t(practice() || rough() ? 'each_e' : 'each'), inr(v), t('all_n', { a: L(p.total), n }))); } else roll(s, p.total, v => box(est, L(v), t('allin')));
}
/* light and life in a room */
const lamp = k => { H.lit.add(k); $(`.fl[data-k="${k}"]`)?.classList.add('on'); };
function wave(k) {
  const f = $(`.fl[data-k="${k}"]`); if (!f || calm) return; let i = $('.wv', f); if (!i) { i = new Image(); i.className = 'wv'; i.alt = ''; i.src = `${ROOT}img/h${ROOMS[k]}b.webp`; f.append(i); }
  i.classList.remove('hi'); f.classList.remove('hop'); void i.offsetWidth; i.classList.add('hi'); f.classList.add('hop');
}
/* somebody in the room says a word */
function bub(k, words, stay) { $$('.bub').forEach(x => x.remove()); const h = $('.house'); if (!h) return; const d = document.createElement('span'); d.className = 'bub' + (stay ? ' stay' : ''); d.style.setProperty('--k', k); d.textContent = words; h.append(d); if (!stay) setTimeout(() => d.remove(), 2600); }
/* the room comes alive: the light, a wave, a word, its own sound and its own small play (steam, a ball, the clock) */
function greet(k) {
  const r = ROOMS[k], f = $(`.fl[data-k="${k}"]`); if (!f || k > top()) return; lamp(k); wave(k); bub(k, t('lf_' + r)); life.room(r); $('.fx', f)?.remove();
  if (!calm) { const x = document.createElement('span'); x.className = 'fx x' + r; x.innerHTML = '<i></i><i></i><i></i>'; f.append(x); setTimeout(() => x.remove(), 2600); }
  H.been.add(k); if (![...Array(top() + 1).keys()].every(q => H.been.has(q))) return; H.been.clear(); setTimeout(party, 1700);
}
/* every floor was visited: the whole house waves, one note after the other, and offers the picture for the family */
function party() {
  const y = $('.yard'), n = top() + 1; if (!y || H.busy || pull) return; for (let k = 0; k < n; k++) setTimeout(() => { if (y.isConnected) { wave(k); life.note(k); } }, k * 120); setTimeout(() => y.isConnected && life.chime(true), n * 120 + 60);
  $$('.treat,.conf').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'treat'; d.setAttribute('role', 'status'); d.innerHTML = `<b>${t('lf_all')}</b><button class="b gold" data-do="go" data-v="make/lift">${t('lf_send')}</button>`; y.append(d); setTimeout(() => d.remove(), 9000);
  if (calm) return; const c = document.createElement('div'); c.className = 'conf'; c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i % 7) * .13}s;--c:${['#FFC23D', '#E8475B', '#2E8BE6', '#2BA36B', '#fff'][i % 5]};--x:${(i * 53) % 60 - 30}px"></i>`).join(''); y.append(c); setTimeout(() => c.remove(), 3600);
}
function setStops(n) {
  n = Math.max(MINSTOPS, Math.min(MAXSTOPS, n)); if (n === S.lift.stops) return; const up = n > S.lift.stops; stopRide();
  S.lift.stops = n; right(); H.pos = n - 1; H.seen = true; for (let k = 0; k < n; k++) lamp(k); save(); keep({ pulled: 1, rode: 1 }); step('up'); buzz(8); life.note(n - 1); paint(); if (up) wave(n - 1);
}
const buzz = x => { if (navigator.vibrate && !DEMO) navigator.vibrate(x); };
/* fewer floors can make "flats that pay nothing" or "no flats on the ground floor" impossible */
const right = () => { if (S.lift.for !== 'soc') return; if (S.lift.free >= flatsOf(S.lift)) S.lift.free = 0; if (badLift(S.lift)) S.lift.gf = true; };
/* the lift rides by itself: the doors close, it goes, the rooms it passes get light, the doors open and somebody waves */
const stopRide = () => { H.turn++; H.calls.length = 0; life.hush(); $$('.cab,.house').forEach(c => c.classList.remove('ride', 'shut')); const d = $('.dsp'); if (d) d.className = 'dsp'; called(); };
async function ride(to, mine) {
  const c = $('.cab'), h = $('.house'), d = $('.dsp'), my = ++H.turn, on = () => my === H.turn && c.isConnected; if (!c) return false; const from = H.pos, far = Math.abs(to - from), up = to > from, T = mine ? 420 + far * 330 : 420 + far * 430;
  h.classList.add('ride'); c.classList.add('ride', 'shut'); d.className = 'dsp ' + (up ? 'up' : 'down'); if (mine) life.doors(false); await nap(430); if (!on()) return false; if (mine) life.motor(T / 1000, far); const t0 = performance.now(); let last = Math.round(from);
  const done = await new Promise(ok => { const f = now => { if (!on()) return ok(false); const p = Math.max(0, Math.min(1, (now - t0) / T)), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; H.pos = from + (to - from) * e; look(); const k = Math.round(H.pos); if (k !== last) { last = k; lamp(k); if (mine && k !== to) life.pass(k); } if (p < 1) requestAnimationFrame(f); else ok(true); }; requestAnimationFrame(f); });
  if (!done || !on()) return false; H.pos = to; look(); lamp(to); c.classList.remove('shut'); d.className = 'dsp'; let wait = 520;
  if (mine) { life.chime(up); life.doors(true); buzz(18); if (!talks() && life.tell(names()[to])) wait = 1050; } else wave(to);
  await nap(wait); if (!on()) return false; c.classList.remove('ride'); h.classList.remove('ride'); return true;
}
/* a button in the lift, or a tap on a room. The lift remembers every button and serves them as a real lift does: first all on its way, then back */
async function call(k) {
  clearTimeout(H.idle); $('.treat')?.remove(); $('.cop')?.classList.remove('try'); if (!mem.tapped) keep({ tapped: 1, rode: 1 }); H.seen = true; life.press(); buzz(10); if (k > top()) return;
  if (!H.busy) { stopRide(); if (Math.abs(H.pos - k) < .02) { H.pos = k; look(); greet(k); return arm(9000); } }
  if (!H.calls.includes(k)) H.calls.push(k); called(); if (H.busy) return; H.busy = true; let way = Math.sign(k - H.pos);
  try {
    while (H.calls.length) {
      const near = s => H.calls.filter(q => Math.sign(q - H.pos) === s).sort((a, b) => Math.abs(a - H.pos) - Math.abs(b - H.pos))[0]; let to = near(way); if (to === undefined) { way = -way; to = near(way); }
      if (to === undefined) to = H.calls[0]; else if (calm) { H.pos = to; look(); life.chime(way > 0); } else if (!await ride(to, true)) break;
      H.calls = H.calls.filter(q => q !== to); called(); greet(to); if (H.calls.length) await nap(1250);
    }
  } finally { H.busy = false; H.calls = []; called(); if (cur.p === '') arm(9000); }
}
async function opening() { H.seen = true; H.pos = 0; look(); const c = $('.cab'); $('.house').classList.add('ride'); c.classList.add('ride', 'shut'); lamp(0); await nap(380); if ($('.cab') !== c || pull || H.pos || H.busy) return; if (await ride(top())) { keep({ rode: 1 }); arm(); } }
/* nobody touches the page: now and then the lift fetches somebody and comes back */
function arm(ms = 6500) {
  clearTimeout(H.idle); if (calm || H.rides >= 3) return;
  H.idle = setTimeout(async () => { if (cur.p !== '' || !$('.cab')) return; if (document.hidden || scrollY > 300 || pull || H.busy) return arm(4000); H.rides++; const k = Math.floor(Math.random() * top()); if (await ride(k)) { await nap(900); if ($('.cab') && !pull && !H.busy && H.pos === k) await ride(top()); } arm(9000); }, ms);
}
/* the finger moves the cabin: every 44 points up is one more floor. A finger that does not move is a tap: the lift comes to the floor under it */
let pull = null;
document.addEventListener('pointerdown', e => { if (cur.p !== '') return; clearTimeout(H.idle); const h = e.target.closest && e.target.closest('.cab,.shaft'); if (!h) return arm(9000); pull = { y: e.clientY, n: S.lift.stops, id: e.pointerId, was: S.lift.stops, shaft: h.matches('.shaft') }; });
document.addEventListener('pointermove', e => {
  if (!pull || e.pointerId !== pull.id) return; const d = pull.y - e.clientY; if (!pull.on) { if (Math.abs(d) < 9) return; pull.on = true; stopRide(); H.pos = top(); for (let k = 0; k <= top(); k++) lamp(k); H.seen = true; $('.bub')?.remove(); paint(); $('.house').classList.add('drag'); }
  setStops(pull.n + Math.round(d / 44));
});
let slid = 0;
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => {
  if (!pull || e.pointerId !== pull.id) return; const { was, on, shaft } = pull; pull = null; $('.house')?.classList.remove('drag'); if (on) slid = Date.now();
  if (on && was !== S.lift.stops) { life.chime(true); wave(top()); } else if (!on && shaft && k === 'pointerup') { const r = $('.house').getBoundingClientRect(); return call(Math.max(0, Math.min(top(), Math.floor((r.bottom - e.clientY) * $('.house').offsetHeight / r.height / H.u - .2)))); } arm(9000);
});
document.addEventListener('click', e => { const a = e.target.closest?.('[data-step]'); if (a) { step(a.dataset.step); keep({ won: 1 }); } const m = $('.lgs'); if (m && !m.hidden && !e.target.closest('[data-do=langs]')) { m.hidden = true; $('[data-do=langs]').setAttribute('aria-expanded', false); } });
document.addEventListener('keydown', e => { if (e.target.closest?.('.cab') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); setStops(S.lift.stops + (e.key === 'ArrowUp' ? 1 : -1)); arm(9000); } });

/* ---------- the lift and its price ---------- */
function body() {
  const l = S.lift, b = B(), p = quote(), n = flatsOf(l), base = price(b, { ...l, cabin: 'good' }).fullTotal, [ca, cb] = building(b, l), st = stages(p.total, b.pay);
  const deal = (k, pic, words) => `<button class="deal" data-do="deal" data-v="${k}" aria-pressed="${!!S.deals[k]}">${img(pic)}<span>${words}<small>${t('less', { a: inr(p.stepTotal) })}</small></span><i class="tg"></i></button>`;
  return `<div class="card"><p class="chips"><span class="chip">${gplus(l.stops)}</span>${soc() ? `<span class="chip">${t('v_equal', { a: L(p.total), n })}</span>` : `<span class="chip">${t('ppl', { n: l.cap })}</span>`}</p>
      <p class="tot" style="margin-top:8px">${soc() ? inr(shares(p.total, n, l.free).each) : b.show === 'range' && !p.on.length ? show(p) : inr(p.total)}${p.on.length ? `<s>${inr(soc() ? shares(p.fullTotal, n, l.free).each : p.fullTotal)}</s>` : ''}</p>
      <p class="mut">${soc() ? t('each') + ', ' : ''}${t('fitted')}</p>${rough() ? `<p class="estn">${t('est_n')}</p>` : ''}
      <div class="cabs">${CABINS.map(c => { const d = price(b, { ...l, cabin: c }).fullTotal - base; return `<button data-do="cabin" data-v="${c}" aria-pressed="${l.cabin === c}">${t('c_' + c)}<small>${d ? t('plus', { a: inr(d) }) : t('base_p')}</small></button>`; }).join('')}</div>
      <details class="det" id="rows"${H.rows ? ' open' : ''}><summary>${t('pb_t')}</summary><div></div></details>
      <button class="b gold" data-do="go" data-v="make/quo" style="margin-top:12px">${img('t_paper', '', 'width="34"')}${t('mk_quot')} (PDF)</button></div>
    <section class="doorc" aria-label="${t('mo_door')}"><div id="dbox"></div></section>
    ${mem.near ? `<p class="good" style="margin-bottom:14px">${img('t_deal')}<span>${t('nr_on')}</span></p>` : ''}
    <div class="card"><h2>${t('cheaper')}</h2>${deal('fast', 't_pen', t('d_fast', { n: b.fastDays }))}${deal('amc', 't_wrench', t('d_amc', { n: b.visits, a: inr(withGst(b.amc, b.gst)) }))}${deal('two', 't_home', t('d_two'))}</div>
    <div class="card"><h2>${t('sh_q')}</h2><div class="cabs" style="margin-top:0">${['yes', 'no', 'unk'].map(v => `<button data-do="shaft" data-v="${v}" aria-pressed="${l.shaft === v}">${t(v)}</button>`).join('')}</div>
      <h2>${t('in_it')}</h2><ul class="tick">${[t('in1', { n: l.stops }), t('in2'), t('in3'), t('in4', { n: b.warranty }), t('in5')].map(x => `<li>${ic('tick')}<span>${x}</span></li>`).join('')}</ul>
      <h2>${t('notin')}</h2><ul class="tick">${[t(l.shaft === 'yes' ? 'not_civ' : 'not_shaft', { a: L(ca), b: L(cb) }), t('not_pow')].map(x => `<li class="x">${ic('minus')}<span>${x}</span></li>`).join('')}</ul></div>
    <div class="card"><h2>${t('pay4')}</h2><ol class="pays">${st.parts.map((a, i) => `<li>${img(['t_rail', 't_door', 't_motor', 't_key'][i])}<span>${t('pp' + (i + 1))}</span><b>${inr(a)}</b></li>`).join('')}</ol></div>
    <div class="card"><h2>${t('mo_spec')}</h2><div id="spec"></div></div>
    <div class="card"><h2>${t('mo_t')}</h2>${[['make/bill', 't_calc', 'mo_bill'], ['make/sun', 't_sun', 'mo_sun'], ['make/plan', 't_plan', 'mo_plan'], ['doors', 't_door', 'mo_doors'], ['docs', 't_paper', 'mo_docs']].map(([v, p, w]) => `<button class="deal" data-do="go" data-v="${v}">${img(p)}<span>${t(w)}</span>${ic('next')}</button>`).join('')}</div>`;
}
/* the price row by row; the names of the rows are those of the agreement */
async function rows() {
  const d = $('#rows'); if (!d) return; d.ontoggle = () => { H.rows = d.open; if (d.open) rows().catch(fail); }; if (!d.open) return;
  const { ROWS } = await import('./paper.js'), i = { en: 0, hi: 1, mr: 2 }[lang], p = quote(), box = $('#rows div'); if (!box) return;
  box.innerHTML = `<table class="pbt">${p.rows.map(([k, n]) => `<tr><td>${esc(ROWS[k][i])}</td><td>${inr(n)}</td></tr>`).join('')}${p.on.length ? `<tr class="ok"><td>${t('cheaper')}</td><td>−${inr(p.step * p.on.length)}</td></tr>` : ''}<tr><td>GST ${B().gst}%</td><td>${inr(p.gst)}</td></tr><tr class="sumr"><td>${t('fitted')}</td><td>${inr(p.total)}</td></tr></table>`;
}
/* the doors that open and the list of details: their files come after the price. Once they are here, they are drawn together with the page */
let doors = null; const fill = () => { const a = $('#dbox'), b = $('#spec'); if (a) doors[0].box(a); if (b) b.innerHTML = doors[1].table(S.lift); };
async function extra() { if (!doors) { doors = await Promise.all([import('./doors.js'), import('./spec.js')]); here.add('doors'); } fill(); }
/* only what has changed is drawn again, so the big picture never blinks */
function relift() { const el = $('#lb'); if (!el) return draw(true); const f = same(document.activeElement); el.innerHTML = body(); rows().catch(fail); if (doors) fill(); if (f) $(f, app)?.focus({ preventScroll: true }); }
PAGES.lift = {
  help: () => asking() ? 'lift_ask' : 'lift',
  html: () => !B() ? wait() : `${strip()}<div class="hero"><button class="ic back" data-do="back" aria-label="${t('back')}">${ic('back')}</button><button class="brand in onpic" data-do="home">${brand()}</button><button class="ic turn" data-do="speak" aria-label="${t('speak')}">${ic('speak')}</button>
      <div class="snap" id="snap">${CABINS.map(c => `<figure>${img('c_' + c, t('c_' + c))}</figure>`).join('')}</div></div><div class="pad over" id="lb">${body()}</div>
    <div class="dock duo">${soc() ? `<button class="b line" data-do="go" data-v="book">${bookW()}</button><button class="b gold" data-do="go" data-v="vnew">${t('ask_soc')}</button>` : `<button class="b wa" data-do="go" data-v="make/lift">${ic('wa')}${t('send_fam')}</button><button class="b gold" data-do="go" data-v="book">${bookW()}</button>`}</div>`,
  after() { const s = $('#snap'); if (s) s.scrollLeft = CABINS.indexOf(S.lift.cabin) * s.clientWidth; if (!B()) return; if (doors) fill(); else extra().catch(e => { console.warn(e && e.message); $('.doorc')?.remove(); $('#spec')?.closest('.card').remove(); }); return rows(); }
};
document.addEventListener('scroll', e => { if (e.target.id !== 'snap') return; const s = e.target, i = Math.round(s.scrollLeft / s.clientWidth); if (CABINS[i] && CABINS[i] !== S.lift.cabin && Math.abs(s.scrollLeft - i * s.clientWidth) < 2) { S.lift.cabin = CABINS[i]; save(); relift(); } }, true);

/* ---------- which page: the first word after the # ---------- */
const NEED = { make: 'cards', got: 'cards', quo: 'quo', film: 'film', doors: 'doors', door: 'door', d: 'door', b: 'builder', vnew: 'vote', v: 'vote', fam: 'vote', poll: 'poll', t: 'live', x: 'live', n: 'live', all: 'live', about: 'live', docs: 'docs', pass: 'team', guess: 'fun', quiz: 'fun', board: 'fun', book: 'order', o: 'order', ask: 'ask', a: 'ask', legal: 'legal', more: 'more' };
const KIND_IN = { quo: 'quo', rush: 'builder', date: 'builder', sqft: 'builder', quote: 'builder', notice: 'papers', gate: 'papers', plate: 'papers', steps: 'papers', arch: 'papers', photo: 'photo', bill: 'bill', sun: 'roof', plan: 'plans', form: 'docs', job: 'team', fit: 'team', guess: 'fun', ac: 'fun', quiz: 'fun', legal: 'lawcards', lboard: 'lawcards' };
const FILES = { more: () => import('./more.js'), cards: () => import('./cards.js'), quo: () => import('./quo.js'), film: () => import('./film.js'), door: () => import('./door.js'), doors: () => import('./doors.js'), builder: () => import('./builder.js'), papers: () => import('./papers.js'), photo: () => import('./photo.js'), vote: () => import('./vote.js'), poll: () => import('./poll.js'), live: () => import('./live.js'), bill: () => import('./bill.js'), roof: () => import('./roof.js'), plans: () => import('./plans.js'), docs: () => import('./docs.js'), team: () => import('./team.js'), fun: () => import('./fun.js'), order: () => import('./order.js'), ask: () => import('./ask.js'), legal: () => import('./legal.js'), lawcards: () => import('./lawcards.js') };
const here = new Set(), spot = {}; let cur = { p: '', a: [], h: '' }, turn = 0;
const safe = s => { try { return decodeURIComponent(s); } catch { return ''; } };
function route() { const h = location.hash.replace(/^#\/?/, ''), [p, ...a] = h.split('/').map(safe); return p === '' || p === 'lift' || Object.hasOwn(NEED, p) ? { p, a, h } : { p: '', a: [], h: '' }; }
/* the same button keeps the focus when a page is drawn again */
const same = a => !a || a === document.body || !app.contains(a) ? '' : a.id ? '#' + CSS.escape(a.id) : a.dataset.do ? `[data-do="${a.dataset.do}"]` + (a.dataset.id ? `[data-id="${CSS.escape(a.dataset.id)}"]` : '') + (a.dataset.v === undefined ? '' : `[data-v="${CSS.escape(a.dataset.v)}"]`) : a.dataset.txt ? `[data-txt="${CSS.escape(a.dataset.txt)}"]` : a.dataset.mk ? `input[data-mk="${CSS.escape(a.dataset.mk)}"]` : '';
/* which explanation belongs to the page: the page says it itself (help), else it has the page's own name */
const helpOf = () => { const P = PAGES[cur.p]; return P.help ? P.help(...cur.a) : cur.p || 'home'; };
/* late: the price book came while somebody may be typing: the letters and the cursor stay where they are */
function render(stay, y = 0, late) {
  const P = PAGES[cur.p], keepY = stay ? scrollY : y, a = document.activeElement, f = stay ? same(a) : '', typed = late && f && a.matches('input[inputmode],input[type=text],input:not([type]),textarea') ? [a.value, a.selectionStart, a.selectionEnd] : null; const h = P.html(...cur.a); app.innerHTML = h + (h === wait() ? '' : cofoot()); scrollTo(0, keepY);
  explain(helpOf()); const n = f && $(f, app); if (n) { n.focus({ preventScroll: true }); if (typed && 'value' in n) { n.value = typed[0]; try { n.setSelectionRange(typed[1], typed[2]); } catch { /* a field without a cursor */ } } }
  const r = P.after && P.after(...cur.a); if (r && r.catch) r.catch(fail);
}
/* a new version came while the page was open. A page that nobody has touched yet shows it at once; any other takes it with the next step, so old and new parts never meet and nothing that was typed is lost.
   A phone that comes back to an open page after a while asks for the newest version */
const SW = !DEMO && 'serviceWorker' in navigator && navigator.serviceWorker, PLAIN = ['', 'lift', 'more', 'doors', 'all', 'about', 'b', 'docs', 'pass']; let renew = false, still = true, left = 0;
const newest = () => { if (!renew || !still || S.give || talks() || document.hidden || !PLAIN.includes(cur.p) || $('dialog[open]')) return; try { if (Date.now() - (sessionStorage.mlnew || 0) < 6e5) return; sessionStorage.mlnew = Date.now(); } catch { return; } location.reload(); };
if (SW && SW.controller) SW.addEventListener('controllerchange', () => { renew = true; newest(); });
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { still = false; }, { capture: true, passive: true });
if (SW) document.addEventListener('visibilitychange', () => { if (document.hidden) { left = Date.now(); return; } const gone = Date.now() - left; if (gone > 6e4) recheck(); if (gone > 3e5) still = true; if (renew) newest(); else if (gone > 6e4 && SW.controller) SW.getRegistration(ROOT).then(r => r && r.update()).catch(() => {}); });
/* the price list that the phone has kept stands at once. When it is older than five minutes, the newest is asked for behind the page: nobody shall see a price that is no longer true and then book another one */
let lookedAt = 0, stands = false; const says = d => JSON.stringify([d.book, d.open, d.why, d.firm, d.seller, d.practice, d.ask]);
function recheck() {
  if (DEMO || !mem.shop || Date.now() - mem.shop.at < 3e5 || Date.now() - lookedAt < 6e4 || cur.p === 'make' && cur.a[0] === 'quo') return; lookedAt = Date.now();
  getBook(true).then(function take(d) {
    const was = S.shop, same = was && says(was) === says(d), box = $('dialog[open]'); if (box && !same) return box.addEventListener('close', () => take(d), { once: true }); S.shop = d; counted(); if (!same && stands && ask.saw) { const P = PAGES[cur.p]; if (P.fresh) P.fresh(); else render(true, 0, true); }
  }).catch(() => {});
}
async function open() {
  stands = false; if (renew && !S.give && !talks()) return location.reload(); const my = ++turn, was = cur, next = route(); spot[was.h] = scrollY; if (was.on && PAGES[was.p] && PAGES[was.p].leave) PAGES[was.p].leave(); cur = { ...next, on: true };
  const y = nav.fresh ? 0 : spot[next.h] || 0, k = next.a[0] || '', need = [NEED[next.p], /^(make|got)$/.test(next.p) && Object.hasOwn(KIND_IN, k) ? KIND_IN[k] : ''].filter(n => n && !here.has(n)); nav.fresh = false;
  try {
    if (/^(make|got)$/.test(next.p) && k === 'film') return swap('film' + (next.p === 'got' && next.a[1] ? '/' + next.a[1] : ''));
    if (need.length) { app.innerHTML = wait(); await Promise.all(need.map(n => FILES[n]().then(() => here.add(n), e => { console.warn(e); throw Object.assign(new Error(n), { code: 'offline' }); }))); if (my !== turn) return; }
    const P = PAGES[next.p], known = !!S.shop; ask.must = ask.want = ask.saw = false; render(false, y); stands = true;
    if (!known) {
      let d = null, no; const wait3 = P.soft && setTimeout(late, 2500); try { d = await getBook(); } catch (e) { no = e; } clearTimeout(wait3); if (d && !S.shop) { S.shop = d; counted(); } if (my !== turn) return;
      if (d) { if (P.fresh) P.fresh(); else if (ask.must || ask.want || !practice()) render(true, 0, true); restrip(); } else restrip(true); if (d) { /* it stands */ } else if (P.soft) { await late(); if (my !== turn) return; if (!$('.home>.prac')) $('.home').insertAdjacentHTML('afterbegin', strip()); $('#next').innerHTML = ways(); if (!last || no.code === 'offline') fail(no); return; } else if (ask.must) throw no;
    }
    recheck(); if (P.load) { const quiet = await P.load(...next.a); if (my !== turn) return; if (!quiet) render(true); }
  } catch (e) { if (my !== turn) return; console.warn(e && (e.code || e)); app.innerHTML = oops(e) + cofoot(); explain(''); }
}
redraw.f = render;

Object.assign(DO, {
  go: v => go(v), back: () => back(), home: () => go(''), again: () => location.reload(), speak: () => aloud(app), hear2: hear,
  langs: (v, b) => { const m = $('.lgs'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); if (!m.hidden) $('button', m).focus(); },
  lang: v => { setLang(v || LANGS[(LANGS.indexOf(lang) + 1) % 3]); toast(LNAME[lang]); document.title = t('app'); draw(true); if ((mem.bells || []).length) import('./bell.js').then(b => b.relearn()).catch(() => {}); },
  for: v => { if (v === 'soc') step('soc'); S.lift.for = v; S.lift.shaft = v === 'soc' ? 'no' : 'yes'; S.lift.bld = v === 'soc' ? 'old' : 'new'; right(); H.sum = 0; stopRide(); save(); draw(true); },
  stops: v => { setStops(S.lift.stops + +v); arm(9000); }, call: v => { if (v !== 'here') return call(+v); if (Date.now() - slid > 400) call(Math.round(H.pos)); },
  hush: (v, b) => { keep({ hush: mem.hush ? 0 : 1 }); if (mem.hush) { life.hush(); quiet(); window.speechSynthesis && speechSynthesis.cancel(); } else life.chime(true); b.setAttribute('aria-pressed', !mem.hush); b.innerHTML = ic(mem.hush ? 'nobell' : 'bell'); },
  big: (v, b) => { H.big = !H.big; $('.home').classList.toggle('big', H.big); b.setAttribute('aria-pressed', H.big); b.innerHTML = ic(H.big ? 'small' : 'big'); scrollTo(0, 0); fit(); },
  cap: v => { S.lift.cap = +v; save(); if (cur.p !== '') return draw(true); step('who'); $$('.caps button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('.cab img').src = `${ROOT}img/${cabPic()}.webp`; paint(); },
  gf: () => { S.lift.gf = !S.lift.gf; right(); save(); if (cur.p !== '') return draw(true); paint(); },
  step: (v, b) => {
    const k = b.dataset.id, m = { per: [1, 12], stops: [MINSTOPS, MAXSTOPS] }[k]; if (!m) return; S.lift[k] = Math.max(m[0], Math.min(m[1], S.lift[k] + +v)); right(); save(); if (cur.p !== '') return draw(true);
    $('#' + k).textContent = S.lift[k]; const [x, z] = $$('button', b.parentNode); x.disabled = S.lift[k] <= m[0]; z.disabled = S.lift[k] >= m[1]; step('who'); paint();
  },
  cabin: v => { S.lift.cabin = v; save(); const s = $('#snap'); if (s) s.scrollTo({ left: CABINS.indexOf(v) * s.clientWidth, behavior: calm ? 'auto' : 'smooth' }); relift(); }, relift: () => relift(), deal: v => { S.deals[v] = !S.deals[v]; relift(); }, shaft: v => { S.lift.shaft = v; save(); relift(); },
  number: () => import('./number.js').then(m => m.open(), () => fail({ code: 'offline' })),
  /* the vote of the society is made and sent in one tap. Where the phone wants a second tap for the sending, the page of the vote has the button */
  group: (v, b) => busy(b, async () => { await FILES.vote(); here.add('vote'); await PAGES.v.group(); step('vote'); }),
  keepapp: async () => { if (!asked) return; asked.prompt(); await asked.userChoice.catch(() => {}); asked = null; offerKeep(); }
});
addEventListener('hashchange', open); addEventListener('resize', () => fit()); if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* "keep the app on this phone": offered only after something was sent, voted or ordered */
let asked = null; const canKeep = () => !!(asked && mem.won);
const offerKeep = () => { const b = $('#keepb'); if (b) b.hidden = !canKeep(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; offerKeep(); }); addEventListener('won', offerKeep); addEventListener('appinstalled', () => { asked = null; offerKeep(); });

/* ---------- where a link leads ---------- */
const BUILD = ['rush', 'sqft', 'date', 'quote', 'arch', 'album'];
export function target({ kind, d }) {
  const q = encodeURIComponent(d), page = { vote: ['v', 'vnew'], notice: ['v', 'vnew'], fam: ['fam', 'fam'], poll: ['poll', 'poll/ground'], follow: ['t', ''], floor: ['t', ''], gate: ['t', ''], done: ['t', ''], album: ['t', 'b'], plate: ['x', ''], near: ['n', ''], door: ['d', 'door'], doors: ['doors', 'doors'], quo: ['quo', 'make/quo'], film: ['film', 'film'], arch: ['make/arch', 'b'], steps: ['make/steps', 'make/steps'], plan: ['make/plan', 'make/plan'], form: ['make/form', 'docs'], docs: ['docs', 'docs'], guess: ['guess', 'guess'], quiz: ['quiz', 'quiz/home'], board: ['board', 'quiz/site'], legal: ['legal', 'legal'], lboard: ['legal', 'legal'] }[kind];
  if (page) return d ? page[0] + '/' + q : page[1]; if (kind === 'app') return ''; if (kind === 'box') return ''; return d ? `got/${kind}/${q}` : BUILD.includes(kind) ? 'b' : 'make/' + kind;
}
(() => {
  const u = new URL(location.href), r = u.searchParams.get('r') || '', l = readLink(u) || (/^[a-z0-9]{1,12}$/.test(r) ? { kind: 'app', d: '', r, lang: '' } : null); if (!l) return;
  if (!mem.lang && LANGS.includes(l.lang)) setLang(l.lang); const own = l.r && l.r === mem.code; if (l.r && !own && !mem.ref) keep({ ref: l.r });                          // the page opens in the sender's language, and the first sender counts
  if (l.kind === 'box' || l.kind === 'app') { const x = unpack(l.d); if (x) { S.lift = { ...LIFT, ...x }; save(); } }
  history.replaceState(null, '', ROOT + '#/' + target(l)); if (own) return; hit('open', { c: l.kind }); if (!mem.met) { hit('new', { c: l.kind }); keep({ met: 1 }); }
})();
if (!mem.met) { hit('new'); keep({ met: 1 }); }
setLang(); document.title = t('app'); myCode();
open();
/* later, when the first page stands: pictures of the other floors, and the helper that keeps the app for a phone without network */
addEventListener('load', () => setTimeout(() => {
  if (cur.p === '' && !(navigator.connection && navigator.connection.saveData)) for (const n of new Set(ROOMS)) for (const s of ['', 'b']) new Image().src = `${ROOT}img/h${n}${s}.webp`;
}, 1800));
if (SW && window.isSecureContext) addEventListener('load', () => setTimeout(() => SW.register(ROOT + 'sw.js', { scope: ROOT, updateViaCache: 'none' }).catch(e => console.warn('sw', e.message)), SW.controller ? 100 : 1800));
