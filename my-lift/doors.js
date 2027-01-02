/* doors.js: the living picture of the lift, and choosing its doors.
   On the lift's page there is one picture only, over the whole width: the lift comes up, its doors open, somebody steps out, and we step in and see the cabin. Below it everything is chosen in five tabs:
   floors, cabin, door, metal, glass. Whatever is chosen is seen at once. A tap steps in or out, a finger to the side brings the next one, the corner shows the door on the whole screen.
   On the page of the doors: one big door that opens when it is tapped, all types below it, each moving as the real one does; then glass, metal, colour and side.
   The rules stand in doorway.js, the moving pictures in doorpic.js, the sounds in life.js. A link #/doors/hsh0r opens exactly that door on the phone of whoever got it. */
import { price, inr, CABINS, MINSTOPS, MAXSTOPS } from './engine.js';
import { WAY, WAYS, METALS, GLASS, PAINT, STD, okDoor, withDoor, doorOf, sided, say, doorWords, openOf } from './doorway.js';
import { doorNeeds, usual } from './shaft.js';
import { $, $$, t, lang, img, ic, bar, esc, mem, keep } from './ui.js';
import './words-doors.js';
import { S, PAGES, DO, go, strip, gplus, save, waB, soc } from './state.js';
import { doorPic, topPic, opening, at, LOOP } from './doorpic.js';
import { cabins, plateWords } from './cabin.js';
import { ready, got } from './canvas.js';
import { sheet, shut } from './sheet.js';
import * as life from './life.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, INSIDE = { c: 'aai', t: 'baba', h: 'ajoba', q: 'aaji', w: 'me', m: 'baba', k: 'ajoba' }, who = w => ['c_' + INSIDE[w] + '_w'];
/* s = the door on the page (may be the old gate, which nobody can order), arg = the link it came from, q = how far the big door is open, mv = its movement, was = the door that stood here before the whole screen */
const D = { s: '', tap: null, arg: null, q: 0, mv: null, run: 0, x: 0, t0: 0, idle: 0, slid: 0, last: '' };
const T = w => WAY[w].auto ? 1.7 : 2.1;
/* the doors open without the order server; only what they cost waits for it */
const book = () => S.shop && S.shop.book;
/* what this door costs more or less than the usual one, for the whole lift, as the customer pays it */
const more = s => { const b = book(), l = S.lift; return b ? price(b, { ...l, door: s }).fullTotal - price(b, { ...l, door: STD }).fullTotal : 0; };
const plus = n => n ? t(n > 0 ? 'dr_plus' : 'dr_minus', { a: inr(Math.abs(n)) }) : t('dr_same');
/* a gate has no glass; everything else is a door that can be made */
const swapWay = (s, w) => WAY[w].never ? w + s.slice(1, 2) + 'n' + s.slice(3, 4) + s[4] : withDoor(WAY[s[0]].never ? 'm' + s[1] + 'h' + s[3] + s[4] : s, 0, w);
const mine = () => { if (okDoor(D.s)) { S.lift.door = D.s; save(); } };

/* ---------- moving ---------- */
/* one clock for all doors on the page. It stops when no door is on the page or nobody looks */
function tick(now) {
  D.run = 0; const small = $$('canvas[data-mini]'), full = $('#df'), big = full || $('#dv'), wide = $('#ds'); if (!small.length && !big && !wide) return; if (!document.hidden) {
    if (now - D.x > (big && D.mv ? 0 : 30)) {
      D.x = now; if (big) { const m = D.mv; if (m) { const p = Math.min(1, (now - m.t0) / 1000 / m.T); D.q = m.from + (m.to - m.from) * (p * p * (3 - 2 * p)); if (p >= 1) { D.mv = null; label(); } } const k = [big.id, D.s, D.q, !!D.pics, big.clientWidth, big.clientHeight].join(); if (k !== D.last) { D.last = k; paint(big); } }
      if (!full) { const h = innerHeight; for (const c of wide ? [wide, ...small] : small) { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) continue; c === wide ? loop(c, now) : mini(c, now); } }
    }
  }
  if (!calm || D.mv) D.run = requestAnimationFrame(tick);
}
const wake = () => { if (!D.run) D.run = requestAnimationFrame(tick); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('canvas[data-mini],#dv,#ds,#df')) { D.last = ''; wake(); } });
/* the cabin that stands behind every door here */
const room = () => ({ cab: S.lift.cabin, stops: S.lift.stops, cap: S.lift.cap });
const film = (s, now) => calm ? .55 : at(D.tap && D.tap.w === s[0] ? (now - D.tap.t) / 1000 + .9 : now / 1000 + WAYS.indexOf(s[0]) * LOOP * .29, s[0]);
function mini(c, now) { const s = c.dataset.mini; doorPic(c.getContext('2d'), [0, 0, c.width, c.height], s, c.dataset.still ? 0 : film(s, now), { who: who(s[0]), ...room() }); }
/* a door as wide as the phone, as sharp as the screen can show it. foot = room below for the words */
function broad(c, s, q, foot) {
  const g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  g.fillStyle = '#8F7F66'; g.fillRect(0, 0, w, h); doorPic(g, [0, 0, w, h - foot * k], s, q, { who: who(s[0]), ghost: true, name: true, wide: .64, ...room() });
}
/* ---------- the living picture on the lift's page ----------
   mode: film = everything one after the other, out = the lift and its doors, in = we stand in the cabin. t = the second of the film, p = how far the doors are open, c = how far we have stepped in, f = how clearly the one inside is seen */
const V = { mode: 'film', t: 0, x: 0, p: 0, c: 0, f: 1, seen: '' }, soft = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }, near = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
const RIDE = 2.2, LONG = { film: 16, out: 11 };
export function see(mode, fresh) {
  if (mode === 'out') V.t = V.c > .05 ? LONG.out - 4 : fresh ? RIDE + .1 : 0; if (mode === 'out' && V.c <= .05) { V.p = 0; V.f = 1; } if (mode === 'film') Object.assign(V, { t: 0, p: 0, c: 0, f: 1 }); V.mode = mode; V.x = 0;
  if (calm) Object.assign(V, { p: 1, c: mode === 'in' ? 1 : 0, f: mode === 'in' ? 0 : 1 }); wake(); if (calm) now();
}
function loop(c, time) {
  const g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k), s = doorOf(S.lift), way = s[0], top = S.lift.stops - 1; if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const dt = V.x ? Math.min(.05, (time - V.x) / 1000) : 0, long = LONG[V.mode]; V.x = time; let away = 0, walk = 0, floor = top;
  if (!calm) {
    if (long) { V.t += dt; if (V.t > long) { V.t -= long; V.f = 1; } walk = Math.max(0, Math.min(1, (V.t - RIDE - 2.3) / 2.1)); if (V.t < RIDE && V.p === 0) { floor = Math.round(soft(V.t / RIDE) * top); away = 1 - soft((V.t - RIDE + 1) / 1); } } else V.f = near(V.f, 0, dt * 3);
    const open = !long || V.t > RIDE + .3 && V.t < long - 2.3, inside = !long || V.mode === 'film' && V.t > 6.9 && V.t < long - 4; V.p = near(V.p, open ? 1 : 0, dt / T(way)); V.c = near(V.c, inside ? 1 : 0, dt / 1.5);
  }
  const e = soft(V.c), low = 34 * k, sky = 46 * k, box = [0, sky, w, h - sky - low], [L, O, D, H] = opening(box, .5), fx = w / 2, fy = O + H * .46, z = 1 + e * (w * 1.1 / D - 1), to = (a, b) => a + (b - a) * e, scr = [fx + (L - fx) * z, fy + (O - fy) * z, D * z, H * z], r = [to(scr[0], 0), to(scr[1], 0), to(scr[2], w), to(scr[3], h)];
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8F7F66'; g.fillRect(0, 0, w, h); g.setTransform(z, 0, 0, z, fx - fx * z, fy - fy * z);
  doorPic(g, box, s, soft(V.p), { who: who(way), ghost: true, wide: .5, sky, ...room(), words: plateWords(t('ppl', { n: S.lift.cap }), S.lift.cap), floor, away, walk, gone: walk >= 1 || V.f <= 0, fade: V.f, moving: e > 0 && e < 1, ...(e > 0 ? { room: [(r[0] - fx) / z + fx, (r[1] - fy) / z + fy, r[2] / z, r[3] / z] } : {}) }); g.setTransform(1, 0, 0, 1, 0, 0);
  const now = V.c > .5 ? 'in' : 'out'; if (now !== V.seen) { V.seen = now; for (const b of $$('[data-do=dview]')) b.setAttribute('aria-pressed', b.dataset.v === now); c.setAttribute('aria-label', t(now === 'in' ? 'dv_go_out' : 'dv_go_in')); }
}
function paint(c) { if (c.id === 'df') return broad(c, D.s, D.q, $('#dfoot').offsetHeight - 14); const g = c.getContext('2d'), h = c.height * .8; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); doorPic(g, [0, 0, c.width, h], D.s, D.q, { who: who(D.s[0]), ghost: true, name: true, ...room() }); topPic(g, [c.width * .04, h + 6, c.width * .92, c.height - h - 10], D.s, D.q); }
/* the big door opens or shuts; loud only when a finger asked for it */
function move(open, sound) { clearTimeout(D.idle); const to = open ? 1 : 0; if (D.q === to && !D.mv) return; const w = D.s[0], far = Math.abs(to - D.q); D.mv = calm ? null : { from: D.q, to, t0: performance.now(), T: Math.max(.3, T(w) * far) }; if (calm) { D.q = to; const c = $('#df,#dv'); if (c) paint(c); } if (sound) { life.door(w, open, T(w) * far); if (open && WAY[w].auto) setTimeout(() => $('#dv,#df') && life.chime(true), T(w) * far * 1000); } label(open); wake(); }
function label(open = D.q > .5) { const c = $('#df') || $('#dv'); if (c) { c.setAttribute('aria-label', t(open ? 'dr_shut' : 'dr_open')); c.setAttribute('aria-pressed', open); } }

/* ---------- all types, every one in sight: on the lift's page and on the page of the doors ---------- */
const PW = 220, PH = 250;
const types = (s, list = WAYS) => `<div class="dgrid" role="group" aria-label="${t('dr_all')}">${list.map(w => { const k = swapWay(s, w); return `<button data-do="dway" data-v="${w}" aria-pressed="${s[0] === w}"><canvas data-mini="${k}" width="${PW}" height="${PH}"></canvas><b>${say(w, lang)}</b><small${WAY[w].never ? ' class="nogo"' : ''}>${WAY[w].never ? t('dr_no') : book() ? plus(more(k)) : say(WAY[w].auto ? 'auto' : 'hand', lang)}</small></button>`; }).join('')}</div>`;
/* drawn at once, so nothing blinks when the page is drawn again */
const now = () => { if (!D.pics) return; const n = performance.now(), c = $('#ds'); if (c) loop(c, n); for (const m of $$('canvas[data-mini]')) mini(m, n); };
const cost = s => WAY[s[0]].never ? t('dr_no') : book() ? plus(more(s)) : say(WAY[s[0]].auto ? 'auto' : 'hand', lang);
/* the words on a big door: its name, metal and glass, what it costs */
const words = s => { const d = doorWords(s, lang); return `<b>${esc(d.name)}</b><span class="dline">${esc(d.metal)}, ${esc(d.glass)}</span><i${WAY[s[0]].never ? ' class="nogo"' : ''}>${cost(s)}</i>`; };
const sides = `<button class="ic dgo l" data-do="dstep" data-v="-1" aria-label="${t('dr_prev')}">${ic('back')}</button><button class="ic dgo r" data-do="dstep" data-v="1" aria-label="${t('dr_next')}">${ic('back')}</button>`;
/* what a metal or a glass costs more, against the plainest one of this door */
const overMetal = (s, v) => more(withDoor(s, 1, v)) - more(withDoor(s, 1, 'p')), overGlass = (s, v) => more(withDoor(s, 2, v)) - more(withDoor(s, 2, WAY[s[0]].auto ? 'n' : 's'));
const colours = s => `<div class="dcols">${PAINT.map(([r, h], i) => `<button data-do="dcol" data-v="${i}" aria-pressed="${+s[3] === i}"><i style="background:${h}"></i>${say('p' + i, lang)}<small>RAL ${r}</small></button>`).join('')}</div>`;
const sideBox = s => sided(s[0]) ? `<h2>${t('dr_side')}</h2><div class="cabs two" style="margin-top:0">${['l', 'r'].map(v => chip('dside', v, s[4] === v, t('dr_' + v))).join('')}</div>` : '';
const SELL = WAYS.filter(w => !WAY[w].never), TABS = ['size', 'cabin', 'door', 'metal', 'glass'];
const plusMinus = (id, v, a, b) => `<span class="step">${[-1, 1].map(d => `<button data-do="lset" data-id="${id}" data-v="${d}" aria-label="${t(d < 0 ? 'less1' : 'more')}"${v + d < a || v + d > b ? ' disabled' : ''}>${ic(d < 0 ? 'minus' : 'plus')}</button>`).join(`<output id="l_${id}">${v}</output>`)}</span>`;
const PANEL = {
  size: () => { const l = S.lift; return `<div class="rowq"><span>${t('q_up')}</span>${plusMinus('stops', l.stops - 1, MINSTOPS - 1, MAXSTOPS - 1)}</div>${soc() ? `<div class="rowq"><span>${t('q_per')}</span>${plusMinus('per', l.per, 1, 12)}</div>` : `<div class="cabs three">${[4, 6, 8].map(n => `<button data-do="lset" data-id="cap" data-v="${n}" aria-pressed="${l.cap === n}">${t('ppl', { n })}</button>`).join('')}</div>`}`; },
  cabin: () => { const l = S.lift, b = book(), of = c => price(b, { ...l, cabin: c }).fullTotal; return `<div class="dgrid">${CABINS.map(c => `<button data-do="cabin" data-v="${c}" aria-pressed="${l.cabin === c}"><canvas data-cab="${c}" width="220" height="250"></canvas><b>${t('c_' + c)}</b><small>${b ? of(c) === of('good') ? t('base_p') : t('plus', { a: inr(of(c) - of('good')) }) : ''}</small></button>`).join('')}</div>`; },
  door: s => types(s, SELL) + sideBox(s),
  metal: s => `<div class="cabs two mets" style="margin-top:0">${METALS.map(v => chip('dmetal', v, s[1] === v, `<i class="mt m${v}"></i>${t('dr_m' + v)}`, book() ? plus(overMetal(s, v)) : '')).join('')}</div>${s[1] === 'p' ? `<h2>${t('dr_col')}</h2>${colours(s)}` : ''}`,
  glass: s => `<div class="dgrid four">${GLASS.filter(v => WAY[s[0]].auto || v !== 'n').map(v => `<button data-do="dglass" data-v="${v}" aria-pressed="${s[2] === v}"><canvas data-mini="${withDoor(s, 2, v)}" data-still="1" width="${PW}" height="${PH}"></canvas><b>${say('g' + v, lang)}</b><small>${book() ? plus(overGlass(s, v)) : ''}</small></button>`).join('')}</div>`
};
/* the five tabs under the price. They are drawn at once when this file is here already, so nothing jumps */
export function box(el) {
  const s = doorOf(S.lift), d = doorWords(s, lang); D.on = 'lift'; D.tab = D.tab || 'cabin';
  el.innerHTML = `<div class="ptabs" role="tablist">${TABS.map(k => `<button role="tab" id="tab_${k}" data-do="dtab" data-v="${k}" aria-selected="${D.tab === k}" aria-controls="ppan">${t('dv_' + k)}</button>`).join('')}</div><div id="ppan" role="tabpanel" aria-labelledby="tab_${D.tab}">${PANEL[D.tab](s)}</div>
    <button class="dline" data-do="go" data-v="doors">${img('t_door', '', 'width="26"')}<span>${esc(d.name)}, ${esc(d.metal)}, ${esc(d.glass)}</span>${ic('next')}</button>`; cabins(el, S.lift); V.seen = ''; now(); live(); wake();
}
/* a choice further down the page: the picture comes back into sight, for it shows what was chosen */
export const look = () => { const e = $('.dstage'); if (e && e.getBoundingClientRect().bottom < e.clientHeight * .6) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
/* the page was opened: the film starts from its beginning */
export function stage() { const e = $('#dctl'); if (e) e.innerHTML = `<button class="ic dgo l" data-do="dstep" data-v="-1" aria-label="${t('dv_prev')}">${ic('back')}</button><button class="ic dgo r" data-do="dstep" data-v="1" aria-label="${t('dv_next')}">${ic('back')}</button><div class="dview" role="group">${['out', 'in'].map(v => `<button data-do="dview" data-v="${v}" aria-pressed="${v === 'out'}">${t('dv_' + v)}</button>`).join('')}</div><button class="ic dexp" data-do="dfull" aria-label="${t('dv_big')}">${ic('big')}</button>`; V.seen = ''; see('film'); live(); }
/* something about the door was chosen on the lift's page: the picture shows it from outside, the price follows */
function onLift(s, way) { S.lift.door = s; save(); see('out', true); if (way) life.door(s[0], true, T(s[0])); else life.press(); DO.relift(); look(); }
const cur = () => $('#dc') ? D.s : doorOf(S.lift), put = s => $('#dc') ? chosen(s) : onLift(s);
/* ---------- one door on the whole screen ---------- */
const foot = () => `<p class="ddots" aria-hidden="true">${WAYS.map(w => `<i${w === D.s[0] ? ' class="on"' : ''}></i>`).join('')}</p><div class="dover">${words(D.s)}</div><p class="dsay">${t('dg_' + D.s[0]).split(/(?<=[.।]) /)[0]}</p><button class="b gold" data-do="dthis"${WAY[D.s[0]].never ? ' disabled' : ''}>${t('dr_this')}</button>`;
function whole() {
  if ($('#df')) return; const page = !!$('#dc'); D.was = page ? D.s : doorOf(S.lift); D.s = D.was; D.q = 0; D.mv = null; D.took = false; D.last = '';
  sheet(`<canvas id="df" role="button" tabindex="0" data-do="dtap"></canvas>${sides}<div id="dfoot">${foot()}</div>`, { full: true, closed: () => { clearTimeout(D.idle); const s = D.s; D.s = D.was; D.mv = null; D.last = ''; if (page && $('#dv')) { D.q = 1; if (D.took) chosen(s, false); else paint($('#dv')); label(); } else if (D.took && $('#dbox')) { S.lift.door = s; save(); DO.relift(); } wake(); } }).classList.add('dfs');
  load().then(() => { const c = $('#df'); if (c) { paint(c); move(true, true); } }, () => {});
}
const beside = (w, v, list = WAYS) => list[(list.indexOf(w) + v + list.length) % list.length];
/* other pages may show a door too: a canvas with data-mini is enough */
export const live = () => load().then(() => { now(); wake(); }, () => {});
let pics = null; const load = () => pics || (pics = ready([...new Set(Object.values(INSIDE))].map(w => 'c_' + w + '_w').concat('icon')).then(() => { D.pics = true; }).catch(e => { pics = null; throw e; }));

/* ---------- the page ---------- */
const chip = (act, v, on, words, small = '') => `<button data-do="${act}" data-v="${v}" aria-pressed="${on}">${words}${small ? `<small>${small}</small>` : ''}</button>`;
function choices() {
  const s = D.s, [w, m, g] = s, K = WAY[w], o = { ...usual(S.lift.cap, S.lift.stops) }, need = K.never ? 0 : doorNeeds({ ...o, open: openOf(s) }), diff = K.never ? 0 : more(s), mm = n => inr(n).slice(1), li = (w1, no) => `<li${no ? ' class="x"' : ''}>${ic(no ? 'minus' : 'tick')}<span>${w1}</span></li>`;
  return `${types(s)}<div class="card" style="margin-top:14px"><h2>${say(w, lang)}</h2><p style="line-height:1.4">${t('dg_' + w)}</p>${K.never ? `<button class="b gold" data-do="dway" data-v="m" style="margin-top:12px">${t('dr_inst')}</button>` : `<ul class="tick" style="margin-top:10px">${li(say(K.auto ? 'auto' : 'hand', lang))}${li(t('dr_wide', { n: mm(need) }))}${w === 'w' ? li(t('dr_swing', { n: mm(o.door) })) : ''}</ul>${book() ? `<table class="pbt"><tr class="sumr"><td>${t('dr_diff', { n: S.lift.stops })}</td><td id="ddiff">${plus(diff)}</td></tr></table>` : ''}`}</div>
    ${K.never ? '' : `<div class="card"><h2>${t('dr_glass')}</h2><div class="cabs two" style="margin-top:0">${GLASS.filter(v => K.auto || v !== 'n').map(v => chip('dglass', v, g === v, say('g' + v, lang), book() ? plus(overGlass(s, v)) : '')).join('')}</div></div>`}
    <div class="card"><h2>${t('dr_metal')}</h2><div class="cabs two mets" style="margin-top:0">${METALS.map(v => chip('dmetal', v, m === v, `<i class="mt m${v}"></i>${t('dr_m' + v)}`, book() && !K.never ? plus(overMetal(s, v)) : '')).join('')}</div>
      ${m === 'p' ? `<h2>${t('dr_col')}</h2>${colours(s)}` : ''}<p class="mut sm" style="margin-top:10px">${t('dr_what')}</p>
      ${sideBox(s)}</div>
    ${K.never ? '' : `<div class="card"><h2>${t('ds_t')}</h2><ul class="tick">${li(t('ds_lock'))}${li(t(K.auto ? 'ds_auto' : 'ds_hand'))}${w === 'w' ? li(t('ds_gap')) : ''}${g === 'n' ? '' : li(t('ds_safe'))}${K.auto && g === 'f' ? li(t('ds_full')) : ''}</ul></div>`}`;
}
const dock = () => `${waB('dsend', t('send'), WAY[D.s[0]].never ? ' disabled' : '')}<button class="b gold" data-do="dtake"${WAY[D.s[0]].never ? ' disabled' : ''}>${t('dr_take')}</button>`;
/* the choices again */
function list() { $('#dc').innerHTML = choices(); now(); }
/* something was chosen: the door shows it at once and opens, with its sound. Only the words and the row are drawn again */
function chosen(s, sound = true) { const a = document.activeElement, f = a && a.dataset && a.dataset.do ? [a.dataset.do, a.dataset.v] : null, way = s[0] !== D.s[0]; D.s = s; mine(); if (way) { D.q = 0; D.mv = null; } list(); $('#dd').innerHTML = dock(); $('#dn').textContent = say(s[0], lang); if (f) ($(`#dc [data-do="${f[0]}"][data-v="${f[1]}"]`) || $(`#dc [data-do=dway][data-v="${s[0]}"]`))?.focus({ preventScroll: true }); if (D.q < .5 || D.mv) move(true, sound); else { const c = $('#dv'); if (c) paint(c); if (sound) life.press(); } }
PAGES.doors = {
  html(arg) {
    const sent = arg && okDoor(arg) ? arg : ''; if (D.arg !== (arg || '') || !D.s) { D.arg = arg || ''; D.s = sent || doorOf(S.lift); D.q = 0; D.mv = null; } else if (!sent && okDoor(D.s)) D.s = doorOf(S.lift); D.sent = !!sent; D.on = 'page';
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:0">${sent ? `<p class="gotit">${t('got_t')}</p>` : ''}<h1 class="h1" style="text-align:center;margin-bottom:8px">${t(sent ? 'dr_ct' : 'dr_pick')}</h1><div class="cardpic doorbig"><canvas id="dv" width="900" height="1000" role="button" tabindex="0" data-do="dtap"></canvas><button class="ic snd" data-do="dhush" aria-label="${t('lf_snd')}" aria-pressed="${!mem.hush}">${ic(mem.hush ? 'nobell' : 'bell')}</button><button class="ic dexp" data-do="dfull" aria-label="${t('dr_big')}">${ic('big')}</button>${D.tapped ? '' : `<span class="dtip">${t('dr_tap')}</span>`}</div><p class="dcap"><b id="dn">${say(D.s[0], lang)}</b><small>${t('dr_top')}</small></p></div></div>
      <div class="pad" id="dc" style="padding-top:0">${choices()}</div><div class="dock duo" id="dd">${dock()}</div>`;
  },
  /* it opens once by itself, so everybody sees that it moves */
  after() { D.last = ''; now(); label(); load().then(() => { const c = $('#dv'); if (c) paint(c); wake(); }, () => {}); wake(); clearTimeout(D.idle); if (D.q < .5) D.idle = setTimeout(() => $('#dv') && !D.mv && move(true), 700); },
  /* the prices came: only the choices are drawn again, the big door goes on, a finger or a key stays where it was */
  fresh() { const a = document.activeElement, f = a && a.closest('#dc') && a.dataset.do ? `#dc [data-do="${a.dataset.do}"][data-v="${a.dataset.v}"]` : ''; list(); if (f) $(f)?.focus({ preventScroll: true }); },
  leave() { clearTimeout(D.idle); D.mv = null; if (!okDoor(D.s)) D.s = ''; }
};
Object.assign(DO, {
  dtap: () => { if (Date.now() - D.slid < 400) return; D.tapped = true; $('.dtip')?.remove(); move(D.mv ? !D.mv.to : D.q < .5, true); },
  dhush: (v, b) => { DO.hush(v, b); },
  /* the same doors stand on two pages: on the lift's page a tap chooses and the page follows, here the big door follows */
  dway: v => { D.tap = { w: v, t: performance.now() }; if ($('#dc')) { chosen(swapWay(D.s, v)); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; } if (WAY[v].never) { D.s = swapWay(doorOf(S.lift), v); D.arg = ''; D.q = 0; return go('doors'); } onLift(swapWay(doorOf(S.lift), v), true); },
  dfull: () => { if (Date.now() - D.slid > 400) whole(); }, dthis: () => { D.took = true; shut(); },
  /* one door further. On the lift's page the next one that can be ordered; on the whole screen every one */
  dstep: v => {
    if (!$('#df')) { const s = doorOf(S.lift), d = +v; return D.tab === 'size' ? DO.lset(d, { dataset: { id: 'stops' } }) : D.tab === 'cabin' ? DO.cabin(beside(S.lift.cabin, d, CABINS)) : D.tab === 'metal' ? DO.dmetal(beside(s[1], d, METALS)) : D.tab === 'glass' ? DO.dglass(beside(s[2], d, GLASS.filter(x => WAY[s[0]].auto || x !== 'n'))) : DO.dway(beside(s[0], d, SELL)); }
    D.s = swapWay(D.was, beside(D.s[0], +v)); D.q = 0; D.mv = null; $('#dfoot').innerHTML = foot(); move(true, true); },
  /* the tabs, and stepping in and out */
  dtab: v => { D.tab = v; life.press(); if (v === 'cabin') see('in'); else if (V.mode === 'in' || V.c > 0) see('out', true); DO.relift(); }, dview: v => { life.press(); see(v, true); }, dsee: () => { if (Date.now() - D.slid > 400) DO.dview(V.c > .5 ? 'out' : 'in'); },
  dglass: v => put(withDoor(cur(), 2, v)), dmetal: v => put(WAY[cur()[0]].never ? cur()[0] + v + 'n0' + cur()[4] : withDoor(cur(), 1, v)), dcol: v => put(WAY[cur()[0]].never ? cur().slice(0, 3) + v + cur()[4] : withDoor(cur(), 3, v)), dside: v => put(WAY[cur()[0]].never ? cur().slice(0, 4) + v : withDoor(cur(), 4, v)),
  dtake: () => { mine(); go('lift'); }, dsend: () => { S.give = { kind: 'doors', o: { s: D.s } }; go('make/doors'); }
});
document.addEventListener('keydown', e => { if (/^d[vsf]$/.test(e.target.id) && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } else if ($('#df') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); DO.dstep(e.key === 'ArrowRight' ? 1 : -1); } });
/* a finger to the side: the next door. Up and down still moves the page. slid = this finger went to the side, so its lifting is no tap */
let hold = null; document.addEventListener('pointerdown', e => { D.slid = 0; hold = /^d[sf]$/.test(e.target.id) ? [e.clientX, e.clientY] : null; });
document.addEventListener('pointerup', e => { if (!hold) return; const [x, y] = hold, a = e.clientX - x; hold = null; if (Math.abs(a) > 44 && Math.abs(a) > Math.abs(e.clientY - y) * 1.4) { D.slid = Date.now(); DO.dstep(a < 0 ? 1 : -1); } });
