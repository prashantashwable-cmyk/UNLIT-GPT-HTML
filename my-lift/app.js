/* app.js: the start of the customer's app: the way from page to page, the first page (pull the lift up) and the lift with its price.
   Everything else is fetched only when somebody goes there, so the first page opens fast on a weak network.
   A page is { html, load?, after?, fresh?, leave? } in PAGES; every button says in data-do what it does. */
import { LIFT, MINSTOPS, MAXSTOPS, CABINS, badLift, flatsOf, price, building, shares, stages, withGst, unpack, inr } from './engine.js';
import { $, $$, esc, t, br, L, ic, img, bar, stepper, toast, say, lang, setLang, LANGS, LNAME, mem, keep, ROOT, DEMO, dayOf } from './ui.js';
import { api, getBook, hit } from './net.js';
import { app, S, ask, soc, B, practice, gplus, strip, show, quote, save, PAGES, DO, go, swap, back, nav, redraw, draw, wait, oops, fail, IDEA, tile, orders, noteOrder } from './state.js';
import { readLink, myCode } from './share.js';
import { festNow } from './fest.js';

/* ---------- the first page: a house, and a lift you pull up ---------- */
const ROOMS = [0, 1, 2, 3, 4, 5, 6, 7, 2, 5], hour = new Date().getHours(), SKY = hour < 6 || hour >= 19 ? ' night' : hour >= 17 ? ' eve' : '';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, nap = ms => new Promise(r => setTimeout(r, ms));
const H = { pos: 0, lit: new Set(), turn: 0, seen: calm || !!mem.rode, idle: 0, rides: 0, sum: 0 };        // where the cabin is, which rooms have light, was the first ride shown, the last price
const top = () => S.lift.stops - 1, cabPic = () => 'cab' + (S.lift.cap > 6 ? 8 : S.lift.cap);
PAGES[''] = {
  soft: true,
  html() {
    const l = S.lift, fl = []; if (H.seen) { H.pos = top(); for (let k = 0; k <= top(); k++) H.lit.add(k); }
    for (let k = MAXSTOPS - 1; k >= 0; k--) fl.push(`<div class="fl${H.lit.has(k) ? ' on' : ''}" data-k="${k}"${k >= l.stops ? ' hidden' : ''}>${img('h' + ROOMS[k], '', k >= l.stops ? 'loading="lazy"' : '')}<i></i></div>`);
    return `<section class="home${SKY}">${strip()}${bar()}
      <h1>${br(t(soc() ? 'h_soc' : 'h_home'))}</h1>
      <div class="seg">${[['home', 't_home', 'f_home'], ['soc', 't_tower', 'f_soc']].map(([v, p, w]) => `<button data-do="for" data-v="${v}" aria-pressed="${l.for === v}">${img(p)}${t(w)}</button>`).join('')}</div>
      <div class="yard">${img('hills', '', 'class="hills"')}<div class="house">${img('hroof', '', 'class="hroof"')}${fl.join('')}${img('hfoot', '', 'class="hfoot"')}<div class="shaft"></div>
        <button class="cab" style="--k:${H.pos}" role="slider" aria-label="${t('floors_l')}" aria-valuemin="${MINSTOPS}" aria-valuemax="${MAXSTOPS}" aria-valuenow="${l.stops}" aria-valuetext="${gplus(l.stops)}">${mem.pulled ? '' : `<span class="hint">${ic('up')}</span>`}${img(cabPic())}<span class="drs"><i></i><i></i></span></button>
        <div class="nos"></div></div>
        <div class="pm"><button data-do="stops" data-v="1" aria-label="${t('more')}">${ic('plus')}</button><button data-do="stops" data-v="-1" aria-label="${t('less1')}">${ic('minus')}</button></div></div>
      <div class="sheet">${soc()
        ? `<div class="rowq"><span>${t('per_floor')}</span>${stepper('per', l.per, 1, 12)}</div><button class="deal" data-do="gf" aria-pressed="${l.gf}" style="padding:8px 0 0"><span>${t('gf')}</span><i class="tg"></i></button>`
        : `<p class="q">${t('who_rides')}</p><div class="pick">${[4, 6, 8].map(n => `<button data-do="cap" data-v="${n}" aria-pressed="${l.cap === n}">${img('cab' + n)}${t('ppl', { n })}</button>`).join('')}</div>`}
        <div class="sum"><div id="sum"></div><button class="b gold" data-do="go" data-v="lift">${t('see_lift')}</button></div></div></section><section class="under">${under()}</section>`;
  },
  after() { paint(); if (H.seen) arm(); else opening(); myOrder(); },
  fresh() { paint(); $('.under').innerHTML = under(); },
  leave() { stopRide(); clearTimeout(H.idle); pull = null; }
};
/* below the house: things to make and send, how it goes, who we are */
const LUCK = Math.floor(Math.random() * 97);
function tiles() {
  const f = festNow(dayOf(Date.now())), all = (S.shop && S.shop.best || Object.keys(IDEA)).filter(k => Object.hasOwn(IDEA, k)), rest = all.slice(3), one = rest.length ? [rest[LUCK % rest.length]] : [];
  return [...(f ? [['make/fest/' + f.k, 'fest_' + f.k, t('mk_new')]] : []), ...[...all.slice(0, 3), ...one].map(k => [IDEA[k], k, t('i_' + k)])];
}
const stepWord = o => o.s === 'done' ? t('fo_done') : t('step_n', { a: Math.min(10, Math.max(0, o.floor || 0) + 1) });
function under() {
  const o = orders()[0], a = S.shop && S.shop.all, plan = (mem.plans || [])[0];
  return `${o ? `<button class="card rowb mine" data-do="go" data-v="o/${esc(o.id)}.${esc(o.k)}">${img('cab6', '', 'width="58"')}<span><b>${t('my_t')}</b><small id="mystep">${stepWord(o)}</small></span>${ic('next')}</button>` : ''}${plan ? `<button class="card rowb mine" data-do="go" data-v="v/${esc(plan.id)}">${img('t_tower', '', 'width="58"')}<span><b>${esc(plan.name || t('v_q'))}</b><small>${t('i_vote')}</small></span>${ic('next')}</button>` : ''}
    <div class="uh"><h2>${t('mk_t')}</h2><button data-do="go" data-v="all">${t('mk_all')}</button></div><div class="strip">${tiles().map(tile).join('')}</div>
    ${a && a.n ? `<button class="card together" data-do="go" data-v="make/stairs">${img('t_medal', '', 'width="64" height="64"')}<p><b>${t('all_up', { n: inr(Math.floor(a.m / 8849)).slice(1) })}</b><small>${t('all_p', { p: inr(a.n).slice(1) })} ${t('all_me')}.</small></p></button>` : ''}
    <div class="card"><h2>${t('hw_t')}</h2><ol class="how">${[['t_calc', 'hw1'], ['t_tape', 'hw2'], ['t_pen', 'hw3'], ['t_key', 'hw4']].map(([p, w]) => `<li>${img(p)}<span>${t(w)}</span></li>`).join('')}</ol>${practice() ? `<a class="b pale" href="${ROOT}watch/?l=${lang}">${ic('next')}${t('watch_b')}</a>` : ''}</div>
    <button class="card rowb" data-do="go" data-v="pass">${img('t_team', '', 'width="58"')}<span><b>${t('pass_b')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="make/bill">${img('t_calc', '', 'width="58"')}<span><b>${t('mo_bill')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="docs">${img('t_paper', '', 'width="58"')}<span><b>${t('mo_home')}</b></span>${ic('next')}</button>
    <button class="card rowb" data-do="go" data-v="b">${img('t_plan', '', 'width="58"')}<span><b>${t('arch_b')}</b></span>${ic('next')}</button>
    <button class="b gold" id="keepb" data-do="keepapp"${canKeep() ? '' : ' hidden'}>${t('keep_b')}</button>
    <button class="b line" data-do="go" data-v="about">${t('about_b')}</button>`;
}
/* how far the own order is: asked quietly, the page does not wait for it */
async function myOrder() { const o = orders()[0]; if (!o || H.asked) return; H.asked = true; try { const { order } = await api('/order/' + o.id, { k: o.k }); noteOrder({ id: o.id, s: order.s, floor: Math.max(0, order.floor) }); const m = $('#mystep'); if (m) m.textContent = stepWord(orders()[0]); } catch { /* the card shows what was known last */ } }

function fit() {
  const y = $('.yard'); if (!y) return; const n = S.lift.stops;
  y.style.setProperty('--u', Math.max(17, Math.min(84, (y.clientHeight - 12) / (n + 1.36), (y.clientWidth - 126) / 3.5)).toFixed(2) + 'px');
}
/* a number that rolls to its new value */
function roll(el, to, words) {
  const from = H.sum || to * .55, t0 = performance.now(), my = el.roll = {}; H.sum = to; if (calm || from === to) { el.innerHTML = words(to); return; }
  const f = now => { if (el.roll !== my || !el.isConnected) return; const p = Math.max(0, Math.min(1, (now - t0) / 520)), e = 1 - (1 - p) ** 3; el.innerHTML = words(p < 1 ? Math.round((from + (to - from) * e) / 100) * 100 : to); if (p < 1) requestAnimationFrame(f); }; el.innerHTML = words(Math.round(from / 100) * 100); requestAnimationFrame(f);
}
function paint() {
  const l = S.lift, c = $('.cab'); if (!c) return;
  for (const f of $$('.house .fl')) { const k = +f.dataset.k, off = k >= l.stops; if (f.hidden && !off) { f.classList.add('new'); lamp(k); } if (off) { f.classList.remove('new', 'on'); H.lit.delete(k); } f.hidden = off; }
  c.style.setProperty('--k', H.pos); c.setAttribute('aria-valuenow', l.stops); c.setAttribute('aria-valuetext', gplus(l.stops));
  $('.nos').innerHTML = Array.from({ length: l.stops }, (_, k) => `<span class="no" style="--k:${k}">${k}</span>`).join('');
  const [a, z] = $$('.pm button'); a.disabled = l.stops >= MAXSTOPS; z.disabled = l.stops <= MINSTOPS; fit();
  const s = $('#sum'); if (!B()) { s.innerHTML = '<b>…</b>'; return; }
  const p = price(B(), l); if (B().show === 'range' && !soc()) { s.innerHTML = `<b class="long">${show(p)}</b><small>${gplus(l.stops)}, ${t('allin')}</small>`; return; }
  if (soc()) { const n = flatsOf(l); roll(s, shares(p.total, n, l.free).each, v => `<small>${t('each')}</small><b>${inr(v)}</b><small>${t('all_n', { a: L(p.total), n })}</small>`); } else roll(s, p.total, v => `<b>${L(v)}</b><small>${gplus(l.stops)}, ${t('allin')}</small>`);
}
/* light and life in a room */
const lamp = k => { H.lit.add(k); $(`.fl[data-k="${k}"]`)?.classList.add('on'); };
function wave(k) {
  const f = $(`.fl[data-k="${k}"]`); if (!f || calm) return; let i = $('.wv', f); if (!i) { i = new Image(); i.className = 'wv'; i.alt = ''; i.src = `${ROOT}img/h${ROOMS[k]}b.webp`; f.append(i); }
  i.classList.remove('hi'); void i.offsetWidth; i.classList.add('hi');
}
function setStops(n) {
  n = Math.max(MINSTOPS, Math.min(MAXSTOPS, n)); if (n === S.lift.stops) return; const up = n > S.lift.stops; stopRide();
  S.lift.stops = n; right(); H.pos = n - 1; H.seen = true; for (let k = 0; k < n; k++) lamp(k); save(); keep({ pulled: 1, rode: 1 }); $('.hint')?.remove(); if (navigator.vibrate && !DEMO) navigator.vibrate(8); paint(); if (up) wave(n - 1);
}
/* fewer floors can make "flats that pay nothing" or "no flats on the ground floor" impossible */
const right = () => { if (S.lift.for !== 'soc') return; if (S.lift.free >= flatsOf(S.lift)) S.lift.free = 0; if (badLift(S.lift)) S.lift.gf = true; };
/* the lift rides by itself: the doors close, it goes, the rooms it passes get light, the doors open and somebody waves */
const stopRide = () => { H.turn++; const c = $('.cab'); if (c) c.classList.remove('ride', 'shut'); };
async function ride(to) {
  const c = $('.cab'), my = ++H.turn, on = () => my === H.turn && c.isConnected; if (!c) return false;
  c.classList.add('ride', 'shut'); await nap(430); if (!on()) return false; const from = H.pos, T = 420 + Math.abs(to - from) * 430, t0 = performance.now(); let last = -1;
  const done = await new Promise(ok => { const f = now => { if (!on()) return ok(false); const p = Math.max(0, Math.min(1, (now - t0) / T)), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; H.pos = from + (to - from) * e; c.style.setProperty('--k', H.pos.toFixed(3)); const k = Math.round(H.pos); if (k !== last) { last = k; lamp(k); } if (p < 1) requestAnimationFrame(f); else ok(true); }; requestAnimationFrame(f); });
  if (!done || !on()) return false; H.pos = to; c.classList.remove('shut'); wave(to); await nap(520); if (!on()) return false; c.classList.remove('ride'); return true;
}
async function opening() { H.seen = true; H.pos = 0; const c = $('.cab'); c.classList.add('ride', 'shut'); lamp(0); await nap(380); if ($('.cab') !== c || pull || H.pos) return; if (await ride(top())) { keep({ rode: 1 }); arm(); } }
/* nobody touches the page: now and then the lift fetches somebody and comes back */
function arm(ms = 6500) {
  clearTimeout(H.idle); if (calm || H.rides >= 3) return;
  H.idle = setTimeout(async () => { if (cur.p !== '' || !$('.cab')) return; if (document.hidden || scrollY > 300 || pull) return arm(4000); H.rides++; const k = Math.floor(Math.random() * top()); if (await ride(k)) { await nap(900); if ($('.cab') && !pull && H.pos === k) await ride(top()); } arm(9000); }, ms);
}
/* the finger moves the cabin: every 44 points up is one more floor */
let pull = null;
document.addEventListener('pointerdown', e => {
  if (cur.p !== '') return; clearTimeout(H.idle); const h = e.target.closest && e.target.closest('.cab,.shaft'); if (!h) return arm(9000);
  stopRide(); H.pos = top(); for (let k = 0; k <= top(); k++) lamp(k); H.seen = true; paint(); pull = { y: e.clientY, n: S.lift.stops, id: e.pointerId, was: S.lift.stops }; $('.house').classList.add('drag');
});
document.addEventListener('pointermove', e => { if (pull && e.pointerId === pull.id) setStops(pull.n + Math.round((pull.y - e.clientY) / 44)); });
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (!pull || e.pointerId !== pull.id) return; const moved = pull.was !== S.lift.stops; pull = null; $('.house')?.classList.remove('drag'); if (moved) { soft(); wave(top()); } arm(9000); });
document.addEventListener('keydown', e => { if (e.target.closest?.('.cab') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); setStops(S.lift.stops + (e.key === 'ArrowUp' ? 1 : -1)); arm(9000); } });
/* a quiet ding when the finger lets go */
let ac = null;
function soft() {
  try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); ac.resume(); const n = ac.currentTime + .02; for (const [f, at, v] of [[880, 0, .05], [1318.5, .14, .04]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, n + at); g.gain.linearRampToValueAtTime(v, n + at + .012); g.gain.exponentialRampToValueAtTime(.0006, n + at + .9); o.connect(g).connect(ac.destination); o.start(n + at); o.stop(n + at + 1); } } catch { /* a phone without sound */ }
}

/* ---------- the lift and its price ---------- */
function body() {
  const l = S.lift, b = B(), p = quote(), n = flatsOf(l), base = price(b, { ...l, cabin: 'good' }).fullTotal, [ca, cb] = building(b, l), st = stages(p.total, b.pay);
  const deal = (k, pic, words) => `<button class="deal" data-do="deal" data-v="${k}" aria-pressed="${!!S.deals[k]}">${img(pic)}<span>${words}<small>${t('less', { a: inr(p.stepTotal) })}</small></span><i class="tg"></i></button>`;
  return `<div class="card"><p class="chips"><span class="chip">${gplus(l.stops)}</span>${soc() ? `<span class="chip">${t('v_equal', { a: L(p.total), n })}</span>` : `<span class="chip">${t('ppl', { n: l.cap })}</span>`}</p>
      <p class="tot" style="margin-top:8px">${soc() ? inr(shares(p.total, n, l.free).each) : b.show === 'range' && !p.on.length ? show(p) : inr(p.total)}${p.on.length ? `<s>${inr(soc() ? shares(p.fullTotal, n, l.free).each : p.fullTotal)}</s>` : ''}</p>
      <p class="mut">${soc() ? t('each') + ', ' : ''}${t('fitted')}</p>
      <div class="cabs">${CABINS.map(c => { const d = price(b, { ...l, cabin: c }).fullTotal - base; return `<button data-do="cabin" data-v="${c}" aria-pressed="${l.cabin === c}">${t('c_' + c)}<small>${d ? t('plus', { a: inr(d) }) : t('base_p')}</small></button>`; }).join('')}</div>
      <details class="det" id="rows"${H.rows ? ' open' : ''}><summary>${t('pb_t')}</summary><div></div></details></div>
    ${mem.near ? `<p class="good" style="margin-bottom:14px">${img('t_deal')}<span>${t('nr_on')}</span></p>` : ''}
    <div class="card"><h2>${t('cheaper')}</h2>${deal('fast', 't_pen', t('d_fast', { n: b.fastDays }))}${deal('amc', 't_wrench', t('d_amc', { n: b.visits, a: inr(withGst(b.amc, b.gst)) }))}${deal('two', 't_home', t('d_two'))}</div>
    <div class="card"><h2>${t('sh_q')}</h2><div class="cabs" style="margin-top:0">${['yes', 'no', 'unk'].map(v => `<button data-do="shaft" data-v="${v}" aria-pressed="${l.shaft === v}">${t(v)}</button>`).join('')}</div>
      <h2>${t('in_it')}</h2><ul class="tick">${[t('in1', { n: l.stops }), t('in2'), t('in3'), t('in4', { n: b.warranty }), t('in5')].map(x => `<li>${ic('tick')}<span>${x}</span></li>`).join('')}</ul>
      <h2>${t('notin')}</h2><ul class="tick">${[t(l.shaft === 'yes' ? 'not_civ' : 'not_shaft', { a: L(ca), b: L(cb) }), t('not_pow')].map(x => `<li class="x">${ic('minus')}<span>${x}</span></li>`).join('')}</ul></div>
    <div class="card"><h2>${t('pay4')}</h2><ol class="pays">${st.parts.map((a, i) => `<li>${img(['t_rail', 't_door', 't_motor', 't_key'][i])}<span>${t('pp' + (i + 1))}</span><b>${inr(a)}</b></li>`).join('')}</ol></div>
    <div class="card"><h2>${t('mo_t')}</h2>${[['make/bill', 't_calc', 'mo_bill'], ['make/plan', 't_plan', 'mo_plan'], ['docs', 't_paper', 'mo_docs']].map(([v, p, w]) => `<button class="deal" data-do="go" data-v="${v}">${img(p)}<span>${t(w)}</span>${ic('next')}</button>`).join('')}</div>`;
}
/* the price row by row; the names of the rows are those of the agreement */
async function rows() {
  const d = $('#rows'); if (!d) return; d.ontoggle = () => { H.rows = d.open; if (d.open) rows().catch(fail); }; if (!d.open) return;
  const { ROWS } = await import('./paper.js'), i = { en: 0, hi: 1, mr: 2 }[lang], p = quote(), box = $('#rows div'); if (!box) return;
  box.innerHTML = `<table class="pbt">${p.rows.map(([k, n]) => `<tr><td>${esc(ROWS[k][i])}</td><td>${inr(n)}</td></tr>`).join('')}${p.on.length ? `<tr class="ok"><td>${t('cheaper')}</td><td>−${inr(p.step * p.on.length)}</td></tr>` : ''}<tr><td>GST ${B().gst}%</td><td>${inr(p.gst)}</td></tr><tr class="sumr"><td>${t('fitted')}</td><td>${inr(p.total)}</td></tr></table>`;
}
/* only what has changed is drawn again, so the big picture never blinks */
function relift() { const el = $('#lb'); if (!el) return draw(true); const f = same(document.activeElement); el.innerHTML = body(); rows().catch(fail); if (f) $(f, app)?.focus({ preventScroll: true }); }
PAGES.lift = {
  html: () => !B() ? wait() : `${strip()}<div class="hero"><button class="ic back" data-do="back" aria-label="${t('back')}">${ic('back')}</button><button class="ic turn" data-do="speak" aria-label="${t('speak')}">${ic('speak')}</button>
      <div class="snap" id="snap">${CABINS.map(c => `<figure>${img('c_' + c, t('c_' + c))}</figure>`).join('')}</div></div><div class="pad over" id="lb">${body()}</div>
    <div class="dock duo">${soc() ? `<button class="b line" data-do="go" data-v="book">${t('book_b')}</button><button class="b gold" data-do="go" data-v="vnew">${t('ask_soc')}</button>` : `<button class="b wa" data-do="go" data-v="make/lift">${ic('wa')}${t('send_fam')}</button><button class="b gold" data-do="go" data-v="book">${t('book_b')}</button>`}</div>`,
  after() { const s = $('#snap'); if (s) s.scrollLeft = CABINS.indexOf(S.lift.cabin) * s.clientWidth; return rows(); }
};
document.addEventListener('scroll', e => { if (e.target.id !== 'snap') return; const s = e.target, i = Math.round(s.scrollLeft / s.clientWidth); if (CABINS[i] && CABINS[i] !== S.lift.cabin && Math.abs(s.scrollLeft - i * s.clientWidth) < 2) { S.lift.cabin = CABINS[i]; save(); relift(); } }, true);

/* ---------- which page: the first word after the # ---------- */
const NEED = { make: 'cards', got: 'cards', film: 'film', door: 'door', d: 'door', b: 'builder', vnew: 'vote', v: 'vote', fam: 'vote', poll: 'poll', t: 'live', x: 'live', n: 'live', all: 'live', about: 'live', docs: 'docs', pass: 'team', guess: 'fun', quiz: 'fun', board: 'fun', book: 'order', o: 'order' };
const KIND_IN = { rush: 'builder', date: 'builder', sqft: 'builder', quote: 'builder', notice: 'papers', gate: 'papers', plate: 'papers', steps: 'papers', arch: 'papers', photo: 'photo', bill: 'bill', plan: 'plans', form: 'docs', job: 'team', fit: 'team', guess: 'fun', ac: 'fun', quiz: 'fun' };
const FILES = { cards: () => import('./cards.js'), film: () => import('./film.js'), door: () => import('./door.js'), builder: () => import('./builder.js'), papers: () => import('./papers.js'), photo: () => import('./photo.js'), vote: () => import('./vote.js'), poll: () => import('./poll.js'), live: () => import('./live.js'), bill: () => import('./bill.js'), plans: () => import('./plans.js'), docs: () => import('./docs.js'), team: () => import('./team.js'), fun: () => import('./fun.js'), order: () => import('./order.js') };
const here = new Set(), spot = {}; let cur = { p: '', a: [], h: '' }, turn = 0;
const safe = s => { try { return decodeURIComponent(s); } catch { return ''; } };
function route() { const h = location.hash.replace(/^#\/?/, ''), [p, ...a] = h.split('/').map(safe); return p === '' || p === 'lift' || Object.hasOwn(NEED, p) ? { p, a, h } : { p: '', a: [], h: '' }; }
/* the same button keeps the focus when a page is drawn again */
const same = a => !a || a === document.body || !app.contains(a) ? '' : a.id ? '#' + CSS.escape(a.id) : a.dataset.do ? `[data-do="${a.dataset.do}"]` + (a.dataset.id ? `[data-id="${CSS.escape(a.dataset.id)}"]` : '') + (a.dataset.v === undefined ? '' : `[data-v="${CSS.escape(a.dataset.v)}"]`) : a.dataset.txt ? `[data-txt="${CSS.escape(a.dataset.txt)}"]` : a.dataset.mk ? `input[data-mk="${CSS.escape(a.dataset.mk)}"]` : '';
/* late: the price book came while somebody may be typing: the letters and the cursor stay where they are */
function render(stay, y = 0, late) {
  const P = PAGES[cur.p], keepY = stay ? scrollY : y, a = document.activeElement, f = stay ? same(a) : '', typed = late && f && a.matches('input[inputmode],input[type=text],input:not([type]),textarea') ? [a.value, a.selectionStart, a.selectionEnd] : null; app.innerHTML = P.html(...cur.a); scrollTo(0, keepY);
  const n = f && $(f, app); if (n) { n.focus({ preventScroll: true }); if (typed && 'value' in n) { n.value = typed[0]; try { n.setSelectionRange(typed[1], typed[2]); } catch { /* a field without a cursor */ } } }
  const r = P.after && P.after(...cur.a); if (r && r.catch) r.catch(fail);
}
/* a new version came while the page was open: the next step loads it, so old and new parts never meet */
let renew = false; if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { renew = true; });
async function open() {
  if (renew && !S.give) return location.reload(); const my = ++turn, was = cur, next = route(); spot[was.h] = scrollY; if (was.on && PAGES[was.p] && PAGES[was.p].leave) PAGES[was.p].leave(); cur = { ...next, on: true };
  const y = nav.fresh ? 0 : spot[next.h] || 0, k = next.a[0] || '', need = [NEED[next.p], /^(make|got)$/.test(next.p) && Object.hasOwn(KIND_IN, k) ? KIND_IN[k] : ''].filter(n => n && !here.has(n)); nav.fresh = false;
  try {
    if (/^(make|got)$/.test(next.p) && k === 'film') return swap('film' + (next.p === 'got' && next.a[1] ? '/' + next.a[1] : ''));
    if (need.length) { app.innerHTML = wait(); await Promise.all(need.map(n => FILES[n]().then(() => here.add(n), e => { console.warn(e); throw Object.assign(new Error(n), { code: 'offline' }); }))); if (my !== turn) return; }
    const P = PAGES[next.p], known = !!S.shop; ask.must = ask.want = false; render(false, y);
    if (!known) {
      let d = null, no; try { d = await getBook(); } catch (e) { no = e; } if (my !== turn) return;
      if (d) { S.shop = d; if (P.fresh) P.fresh(); else if (ask.must || ask.want || !practice()) render(true, 0, true); } else if (P.soft) return fail(no); else if (ask.must) throw no;
    }
    if (P.load) { const quiet = await P.load(...next.a); if (my !== turn) return; if (!quiet) render(true); }
  } catch (e) { if (my !== turn) return; console.warn(e && (e.code || e)); app.innerHTML = oops(e); }
}
redraw.f = render;

Object.assign(DO, {
  go: v => go(v), back: () => back(), home: () => go(''), again: () => location.reload(), speak: () => say(app),
  lang: () => { setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3]); toast(LNAME[lang]); document.title = t('app'); draw(true); if ((mem.bells || []).length) import('./bell.js').then(b => b.relearn()).catch(() => {}); },
  for: v => { S.lift.for = v; S.lift.shaft = v === 'soc' ? 'no' : 'yes'; S.lift.bld = v === 'soc' ? 'old' : 'new'; right(); H.sum = 0; stopRide(); save(); draw(true); },
  stops: v => { setStops(S.lift.stops + +v); arm(9000); },
  cap: v => { S.lift.cap = +v; save(); if (cur.p !== '') return draw(true); $$('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('.cab img').src = `${ROOT}img/${cabPic()}.webp`; paint(); },
  gf: () => { S.lift.gf = !S.lift.gf; right(); save(); if (cur.p !== '') return draw(true); $('[data-do=gf]').setAttribute('aria-pressed', S.lift.gf); paint(); },
  step: (v, b) => {
    const k = b.dataset.id, m = { per: [1, 12], stops: [MINSTOPS, MAXSTOPS] }[k]; if (!m) return; S.lift[k] = Math.max(m[0], Math.min(m[1], S.lift[k] + +v)); right(); save(); if (cur.p !== '') return draw(true);
    $('#' + k).textContent = S.lift[k]; const [x, z] = $$('button', b.parentNode); x.disabled = S.lift[k] <= m[0]; z.disabled = S.lift[k] >= m[1]; $('[data-do=gf]').setAttribute('aria-pressed', S.lift.gf); paint();
  },
  cabin: v => { S.lift.cabin = v; save(); const s = $('#snap'); if (s) s.scrollTo({ left: CABINS.indexOf(v) * s.clientWidth, behavior: calm ? 'auto' : 'smooth' }); relift(); }, deal: v => { S.deals[v] = !S.deals[v]; relift(); }, shaft: v => { S.lift.shaft = v; save(); relift(); },
  keepapp: async () => { if (!asked) return; asked.prompt(); await asked.userChoice.catch(() => {}); asked = null; offerKeep(); }
});
addEventListener('hashchange', open); addEventListener('resize', fit); if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* "keep the app on this phone": offered only after something was sent, voted or ordered */
let asked = null; const canKeep = () => !!(asked && mem.won);
const offerKeep = () => { const b = $('#keepb'); if (b) b.hidden = !canKeep(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; offerKeep(); }); addEventListener('won', offerKeep); addEventListener('appinstalled', () => { asked = null; offerKeep(); });

/* ---------- where a link leads ---------- */
const BUILD = ['rush', 'sqft', 'date', 'quote', 'arch', 'album'];
export function target({ kind, d }) {
  const q = encodeURIComponent(d), page = { vote: ['v', 'vnew'], notice: ['v', 'vnew'], fam: ['fam', 'fam'], poll: ['poll', 'poll/ground'], follow: ['t', ''], floor: ['t', ''], gate: ['t', ''], done: ['t', ''], album: ['t', 'b'], plate: ['x', ''], near: ['n', ''], door: ['d', 'door'], film: ['film', 'film'], arch: ['make/arch', 'b'], steps: ['make/steps', 'make/steps'], plan: ['make/plan', 'make/plan'], form: ['make/form', 'docs'], docs: ['docs', 'docs'], guess: ['guess', 'guess'], quiz: ['quiz', 'quiz/home'], board: ['board', 'quiz/site'] }[kind];
  if (page) return d ? page[0] + '/' + q : page[1]; if (kind === 'app') return ''; if (kind === 'box') return d ? 'lift' : ''; return d ? `got/${kind}/${q}` : BUILD.includes(kind) ? 'b' : 'make/' + kind;
}
(() => {
  const u = new URL(location.href), r = u.searchParams.get('r') || '', l = readLink(u) || (/^[a-z0-9]{1,12}$/.test(r) ? { kind: 'app', d: '', r, lang: '' } : null); if (!l) return;
  if (!mem.lang && LANGS.includes(l.lang)) setLang(l.lang); const own = l.r && l.r === mem.code; if (l.r && !own && !mem.ref) keep({ ref: l.r });                          // the page opens in the sender's language, and the first sender counts
  if (l.kind === 'box') { const x = unpack(l.d); if (x) { S.lift = { ...LIFT, ...x }; save(); } }
  history.replaceState(null, '', ROOT + '#/' + target(l)); if (own) return; hit('open', { c: l.kind }); if (!mem.met) { hit('new', { c: l.kind }); keep({ met: 1 }); }
})();
if (!mem.met) { hit('new'); keep({ met: 1 }); }
setLang(); document.title = t('app'); myCode(); open();
/* later, when the first page stands: pictures of the other floors, and the helper that keeps the app for a phone without network */
addEventListener('load', () => setTimeout(() => {
  if (cur.p === '' && !(navigator.connection && navigator.connection.saveData)) for (const n of new Set(ROOMS)) for (const s of ['', 'b']) new Image().src = `${ROOT}img/h${n}${s}.webp`;
  if (!DEMO && 'serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT, updateViaCache: 'none' }).catch(e => console.warn('sw', e.message));
}, 1800));
