/* builder.js: tools for builders and architects. Each gives an answer in a minute and a card to send on. Every number says what it stands on. */
import { LIFT, CAPS, flatsOf, inr } from './engine.js';
import { $, t, L, img, bar, mem, ic, esc, ROOT, dayOf, day } from './ui.js';
import './words-cards.js';
import { S, PAGES, DO, go, gplus, strip, quote, save, waB, busy } from './state.js';
import { api } from './net.js';
import { W, NAVY, GOLD, F, got, put, rr, grad, stand, plate } from './canvas.js';
import { link, send, saveFile, copy, myCode } from './share.js';
import { KIND, nums, row, card, chips } from './cards.js';

/* paper of an engineer: dark blue with fine lines */
export function blue(g, x) {
  g.fillStyle = grad(g, 0, x.b, '#123C7C', '#0C2A5C', '#0A2142'); g.fillRect(0, 0, W, x.H); g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { g.strokeStyle = i % 5 ? 'rgba(255,255,255,.045)' : 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(i * 54, 0); g.lineTo(i * 54, x.b); g.moveTo(0, i * 54); g.lineTo(W, i * 54); g.stroke(); }
}
const minsec = s => s < 60 ? t('sec', { s: Math.round(s) }) : s >= 600 || s % 60 === 0 ? t('mins', { m: Math.round(s / 60) }) : t('minsec', { m: Math.floor(s / 60), s: Math.round(s % 60) });
const nLifts = n => n === 1 ? t('one_l') : n === 2 ? t('two_l') : t('n_l', { n });
const capPick = o => `<p class="q" style="margin-top:12px">${t('who_rides')}</p>` + chips('cap', CAPS.slice(0, 5).map(c => [c, c]), o.cap).replace('three', 'five');

/* ---------- the 9 o'clock test ----------
   What we count with: 4 people in a flat, 6 of 10 go down between 8:45 and 9:15, most of them around 9, a floor takes 3 seconds (1 metre a second), every stop 10 seconds.
   A lift starts when somebody waits, goes to the highest call and collects on the way down until it is full. Forty mornings are played and the middle one is taken. The wait is that of the people who come between 8:55 and 9:05. */
export const RUSH = { people: 4, part: .6, secs: 1800, floor: 3, stop: 10, runs: 40 };
export function morning(o, lifts, seed, R = RUSH) {
  let s = seed * 7919 + 13; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, floors = o.stops - 1, n = Math.max(1, Math.round(floors * o.per * R.people * R.part));
  const p = Array.from({ length: n }, () => ({ t: (rnd() + rnd()) / 2 * R.secs, f: 1 + Math.floor(rnd() * floors), up: 0 })).sort((a, b) => a.t - b.t), free = new Array(lifts).fill(0), trips = [];
  for (; ;) {
    const left = p.filter(q => !q.up); if (!left.length) break; const i = free.indexOf(Math.min(...free)), t0 = Math.max(free[i], left[0].t), calls = left.filter(q => q.t <= t0), top = Math.max(...calls.map(q => q.f)), path = [[t0, 0]];
    let now = t0 + top * R.floor, in_ = 0; path.push([now, top]);
    for (let f = top; f >= 1; f--) { const here = left.filter(q => q.f === f && !q.up && q.t <= now); if (here.length && in_ < o.cap) { for (const q of here.slice(0, o.cap - in_)) { q.up = Math.max(now, q.t) + .001; in_++; } path.push([now, f], [now += R.stop, f]); } now += R.floor; path.push([now, f - 1]); }
    path.push([now += R.stop, 0]); free[i] = now; trips.push({ i, path });
  }
  const w = p.map(q => q.up - q.t), nine = p.filter(q => q.t > R.secs / 3 && q.t < R.secs * 2 / 3).map(q => q.up - q.t), of = nine.length ? nine : w; return { avg: of.reduce((a, b) => a + b, 0) / of.length, max: Math.max(...w), p, trips, end: Math.max(...free) };
}
export function rush(o, lifts) { const r = Array.from({ length: RUSH.runs }, (_, i) => morning(o, lifts, i + 1)), mid = k => r.map(q => q[k]).sort((a, b) => a - b)[RUSH.runs / 2]; return { avg: Math.round(mid('avg')), max: Math.round(mid('max')) }; }
const rushOf = o => { const a = rush(o, 1), b = rush(o, 2); return Object.assign(o, { w1: a.avg, x1: a.max, w2: b.avg, x2: b.max }); };
KIND.rush = {
  def: () => rushOf(S.lift.for === 'soc' ? { stops: S.lift.stops, per: S.lift.per, cap: S.lift.cap } : { stops: 8, per: 4, cap: 8 }), read: d => { const v = nums(d, [2, 16], [1, 12], [4, 13], [0, 9999], [0, 9999]); return v && CAPS.includes(v[2]) ? { stops: v[0], per: v[1], cap: v[2], w1: v[3], w2: v[4] } : null; }, write: o => [o.stops, o.per, o.cap, o.w1, o.w2].join('.'),
  names: () => ['w_aai', 'w_baba', 'w_aaji', 'w_ajoba', 'w_me', 't_hourglass', 'cab6'], change: rushOf, call: () => t('ru_c'), text: o => t('ru_ch', { n: (o.stops - 1) * o.per, l: t('one_l'), t: minsec(o.w1) }),
  form: o => card(row('stops', 'floors_l', o.stops, 2, 16) + row('per', 'per_floor', o.per, 1, 12) + capPick(o)),
  more: o => `<div class="big2">${[[1, o.w1, o.x1], [2, o.w2, o.x2]].map(([n, a, b]) => `<div class="num"><small>${t('ru_' + n)}</small><b style="font-size:25px">${minsec(a)}</b><small>${t('ru_max', { t: minsec(b) })}</small></div>`).join('')}</div><p class="${o.w1 <= 60 ? 'good' : 'note'}" style="margin-top:12px">${img(o.w1 <= 60 ? 't_ok' : 't_warn')}<span>${t(o.w1 <= 60 ? 'ru_ok' : 'ru_two')}</span></p><div class="card" style="margin-top:12px"><canvas id="sim" class="sim" width="720" height="560" role="img" aria-label="${t('bl_rush')}"></canvas><button class="b gold" data-do="playrush" style="margin-top:10px">${t('ru_play')}</button></div><p class="mut sm">${t('ru_how', { c: o.cap })} ${t('ru_law')}</p>`,
  after: o => still(o), leave: () => { play.on = 0; },
  draw(g, x, o) {
    blue(g, x); const n = (o.stops - 1) * o.per; let y = put(g, t('ru_t', { n, l: t('one_l') }), 52, x.t, { s: 74, w: 740, max: 976, c: '#fff', lines: 2, lh: 1.12 }).y; y = put(g, minsec(o.w1), 48, y + 4, { s: x.tall ? 190 : 156, w: 820, max: 984, c: GOLD, lh: 1.08 }).y; y = put(g, t('ru_9'), 52, y + 2, { s: 60, w: 700, max: 976, c: '#fff' }).y;
    const q = Math.max(2, Math.min(9, Math.round(o.w1 / 20))), base = x.b - 40, r = x.tall ? 110 : 88; let X = 330; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, base - 4, W, 44); stand(g, 'cab6', 160, base, x.tall ? 430 : 340); for (let i = 0; i < q; i++) { const nm = ['w_aai', 'w_baba', 'w_me', 'w_ajoba', 'w_aaji'][i % 5]; g.fillStyle = ['#C94B4B', '#2D74C4', '#E0679A', '#F3F0E8', '#8A6CC8'][i % 5]; g.beginPath(); g.roundRect(X + 4, base - r * 1.18, r - 8, r * 1.18, 26); g.fill(); g.drawImage(got[nm], X - 6, base - r * 2.06, r + 12, r + 12); X += (W - 380) / Math.max(q, 6); }
    plate(g, t('ru_2') + ': ' + minsec(o.w2), 48, y + 18, { s: 46, h: 82, bg: '#E3EDFA', c: NAVY, max: 700 });
  }
};
const play = { on: 0 };
function sim(o, clock, A) {
  const cv = $('#sim'); if (!cv) return false; const g = cv.getContext('2d'), w = 720, h = 560, fl = o.stops, rh = (h - 78) / fl; g.clearRect(0, 0, w, h); g.fillStyle = '#EAF2FC'; g.fillRect(0, 0, w, h);
  const min = 45 + Math.floor(clock / 60), hh = min >= 60 ? 9 : 8; g.fillStyle = NAVY; g.textAlign = 'center'; g.font = F(40, 800); g.fillText(`${hh}:${String(min % 60).padStart(2, '0')}`, w / 2, 46); g.font = F(25, 700); g.fillText(t('ru_1'), w * .22, 42); g.fillText(t('ru_2'), w * .78, 42);
  A.forEach((d, k) => { const x0 = k * 370 + 10, bw = 330, n = k + 1; let wait = 0; for (let f = 0; f < fl; f++) { const y = h - (f + 1) * rh - 6; g.fillStyle = f % 2 ? '#fff' : '#F6FAFE'; g.fillRect(x0, y, bw, rh - 3); }
    for (let i = 0; i < n; i++) { g.fillStyle = '#1B5CB0'; g.fillRect(x0 + 8 + i * 44, 62, 38, h - 68); let at = 0; for (const q of d.trips) if (q.i === i) { const p = q.path; if (clock < p[0][0]) break; at = 0; for (let j = 1; j < p.length; j++) if (clock <= p[j][0]) { const [a, b] = p[j - 1], [c, e] = p[j]; at = c > a ? b + (e - b) * (clock - a) / (c - a) : e; break; } } const y = h - (at + 1) * rh - 6; rr(g, x0 + 8 + i * 44, y + 2, 38, rh - 7, 6, GOLD); }
    const at = {}; for (const q of d.p) if (q.t <= clock && q.up > clock) { const c = at[q.f] = (at[q.f] || 0) + 1; wait++; g.fillStyle = ['#C94B4B', '#2D74C4', '#E0679A', '#1C7F4A', '#8A6CC8'][Math.floor(q.t) % 5]; g.beginPath(); g.arc(x0 + 20 + n * 44 + c * 19, h - (q.f + .5) * rh - 6, Math.min(8, rh * .34), 0, 7); g.fill(); } g.textAlign = 'left'; plate(g, t('ru_q', { n: wait }), x0 + bw - 8, h - rh + (rh - 40) / 2 - 8, { s: 22, h: 38, pad: 14, al: 'right', bg: wait > 5 ? '#FFD0C8' : '#DDF3E4', c: NAVY }); g.textAlign = 'center'; }); g.textAlign = 'left'; return true;
}
const still = o => sim(o, 900, [morning(o, 1, 1), morning(o, 2, 1)]);

/* ---------- order the lift by this date. The days are samples until the licensed firm gives real ones ---------- */
export const LEAD = [['dt_1', 7], ['dt_2', 5], ['dt_3', 30], ['dt_4', 44], ['dt_5', 30], ['dt_6', 21]], LEADSUM = LEAD.reduce((a, r) => a + r[1], 0);
const DAY = 864e5, noon = d => Date.parse(d + 'T06:30:00Z'), minus = (d, n) => dayOf(noon(d) - n * DAY), nice = d => { const q = day(d); return `${q.n} ${q.m} ${d.slice(0, 4)}`; };
KIND.date = {
  def: () => ({ d: dayOf(Date.now() + 300 * DAY) }), read: d => { const m = /^(20\d\d)(\d\d)(\d\d)$/.exec(d), s = m && `${m[1]}-${m[2]}-${m[3]}`; return s && !Number.isNaN(noon(s)) && dayOf(noon(s)) === s ? { d: s } : null; }, write: o => o.d.replace(/-/g, ''), names: () => ['t_cal', 'cab6', 't_key'],
  set(o, k, v) { if (/^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(noon(v))) o.d = v; }, call: () => t('dt_c'), text: o => t('dt_t', { d: nice(o.d) }) + ' ' + t('dt_by') + ': ' + nice(minus(o.d, LEADSUM)),
  form: o => card(`<label class="f" style="margin:0">${t('dt_q')}<input type="date" data-mk="d" id="dt" value="${o.d}" min="${dayOf(Date.now())}" max="2039-12-31"></label>`),
  more(o) { const by = minus(o.d, LEADSUM), left = Math.round((noon(by) - noon(dayOf(Date.now()))) / DAY); let a = 0; return `${left < 0 ? `<p class="note">${img('t_warn')}<span>${t('dt_late')}</span></p>` : `<p class="good">${img('t_cal')}<span><b>${t('dt_by')} ${nice(by)}</b><br>${t('dt_left', { n: left })}</span></p><button class="b pale" data-do="ics" style="margin-top:10px">${ic('plus')}${t('dt_cal')}</button>`}<div class="card" style="margin-top:12px"><ol class="tl">${LEAD.map(([w, n]) => { const d = minus(o.d, LEADSUM - a); a += n; return `<li><i style="flex:${n}"></i><span>${t(w)}</span><small>${nice(d)}</small><b>${t('dt_n', { n })}</b></li>`; }).join('')}</ol></div><p class="mut sm">${t('dt_smp')}</p>`; },
  draw(g, x, o) {
    blue(g, x); let y = put(g, t('dt_t', { d: nice(o.d) }), 52, x.t, { s: 78, w: 740, max: 976, c: '#fff', lines: 2, lh: 1.12 }).y; y = put(g, t('dt_by'), 52, y + 14, { s: 54, w: 640, max: 976, c: '#C9DAF0' }).y; y = put(g, nice(minus(o.d, LEADSUM)), 48, y - 4, { s: x.tall ? 164 : 140, w: 820, max: 984, c: GOLD }).y + 24;
    const c = ['#5FB4F5', '#7FE0D0', '#FFC23D', '#F58A4B', '#C79BF2', '#B9CDE8'], bh = x.tall ? 74 : 54, gap = x.tall ? 20 : 12; let a = 0; LEAD.forEach(([w, n], i) => { const X = 60 + a / LEADSUM * 700, ww = n / LEADSUM * 700; rr(g, X, y + i * (bh + gap), Math.max(ww, 26), bh, 14, c[i]); put(g, t(w), X + ww + 18 > 640 ? X - 18 : X + ww + 18, y + i * (bh + gap) + bh / 2 + 2, { s: 36, w: 640, max: 560, c: '#fff', va: 'mid', al: X + ww + 18 > 640 ? 'right' : 'left' }); a += n; }); stand(g, 't_key', 960, y + 6 * (bh + gap) - 4, 190);
  }
};

/* ---------- what the lift adds to a square foot ---------- */
const sq = o => { const lift = { ...LIFT, for: 'soc', stops: o.stops, cap: o.cap, per: o.per, shaft: 'no', bld: 'new', cabin: S.lift.cabin }; return Object.assign(o, { tot: quote(lift, {}).total * o.n, flats: flatsOf(lift) }); };
KIND.sqft = {
  def: () => sq({ ...(S.lift.for === 'soc' ? { stops: S.lift.stops, per: S.lift.per, cap: S.lift.cap } : { stops: 6, per: 4, cap: 6 }), area: 650, n: 1 }), read: d => { const v = nums(d, [2, 200], [100, 9900], [1, 4], [2, 10], [100, 5000000]); return v && { flats: v[0], area: v[1], n: v[2], stops: v[3], tot: v[4] * 100 }; }, write: o => [o.flats, o.area, o.n, o.stops, Math.round(o.tot / 100)].join('.'), names: () => ['t_tower', 'cab6', 't_coins'], change: sq,
  call: () => t('see_price'), text: o => t('sq_t') + ' ' + t('sq_big', { a: inr(Math.round(o.tot / o.flats / o.area)) }),
  form: o => card(row('stops', 'floors_l', o.stops, 2, 10) + row('per', 'per_floor', o.per, 1, 12) + `<div class="rowq"><span>${t('sq_area')}</span><input class="nr" inputmode="numeric" maxlength="4" data-mk="area" value="${o.area}" aria-label="${t('sq_area')}"></div>` + row('n', 'sq_n', o.n, 1, 4) + capPick(o)),
  set(o, k, v) { o[k] = k === 'area' ? Math.max(100, Math.min(9900, parseInt(v, 10) || 650)) : +v; }, more: () => `<p class="mut sm">${t('sq_x')}</p>`,
  draw(g, x, o) {
    blue(g, x); let y = put(g, t('sq_t'), 52, x.t, { s: 78, w: 740, max: 976, c: '#fff', lines: 2 }).y; y = put(g, t('sq_big', { a: inr(Math.round(o.tot / o.flats / o.area)) }), 48, y - 2, { s: x.tall ? 170 : 146, w: 820, max: 984, c: GOLD, lines: 1, lh: 1.2 }).y; plate(g, t('sq_flat', { a: inr(Math.round(o.tot / o.flats)) }), 48, y + 16, { s: 56, h: 100, bg: '#fff', c: NAVY, max: 984 });
    const h = x.tall ? 760 : 520; stand(g, 't_tower', 830, x.b + 8, h); stand(g, 'cab6', 560, x.b, h * .62); rr(g, 40, x.b - 236, 400, 196, 24, 'rgba(255,255,255,.95)'); put(g, t('sq_sum', { n: o.flats, g: gplus(o.stops), l: nLifts(o.n), t: L(o.tot) }), 62, x.b - 138, { s: 36, w: 640, max: 356, lines: 5, c: NAVY, va: 'mid', lh: 1.16 });
  }
};

/* ---------- twelve things that are often left out of a quote ---------- */
KIND.quote = {
  def: () => ({ m: 0 }), read: d => { const v = nums(d, [0, 4095]); return v && { m: v[0] }; }, write: o => String(o.m), names: () => ['t_clip', 't_search'], call: () => t('qt_c'), text: o => !o.m ? t('qt_new') : t('qt_t') + ': ' + (left(o).length ? t('qt_miss', { n: left(o).length }) : t('qt_all')),
  set(o, k, v) { o.m ^= 1 << +v; }, form: o => `<h2 style="margin-top:4px">${t('qt_q')}</h2>` + card(Array.from({ length: 12 }, (_, i) => `<button class="deal" data-do="mk" data-id="m" data-v="${i}" aria-pressed="${!!(o.m >> i & 1)}"><span style="font-size:16.500px">${t('qt_' + (i + 1))}</span><i class="tg"></i></button>`).join('')),
  more: o => !o.m ? '' : left(o).length ? `<p class="note">${img('t_warn')}<span><b>${t('qt_miss', { n: left(o).length })}</b><br>${t('qt_ask')}</span></p><button class="b pale" data-do="askmiss" style="margin-top:10px">${ic('wa')}${t('send')}: ${t('qt_miss', { n: left(o).length })}</button>` : `<p class="good">${img('t_ok')}<span>${t('qt_all')}</span></p>`,
  draw(g, x, o) {
    blue(g, x); const l = left(o); let y = put(g, t('qt_t'), 52, x.t, { s: 60, w: 700, max: 976, c: '#C9DAF0' }).y; y = put(g, !o.m ? t('qt_new') : l.length ? t('qt_miss', { n: l.length }) : t('qt_all'), 48, y - 2, { s: x.tall ? 124 : 104, w: 820, max: 984, c: GOLD, lines: 2, lh: 1.1 }).y + 14;
    const rows = 12, h = Math.min(x.tall ? 84 : 66, (x.b - 24 - y) / rows); for (let i = 0; i < rows; i++) { const ok = !!(o.m >> i & 1), Y = y + i * h; rr(g, 48, Y + 3, 984, h - 7, 14, ok ? 'rgba(127,224,160,.16)' : o.m ? 'rgba(255,120,100,.20)' : 'rgba(255,255,255,.10)'); g.strokeStyle = ok ? '#7FE0A0' : o.m ? '#FF8E7C' : '#C9DAF0'; g.lineWidth = o.m ? 8 : 5; g.lineCap = 'round'; g.beginPath(); if (!o.m) g.roundRect(75, Y + h * .26, h * .44, h * .44, 6); else if (ok) { g.moveTo(72, Y + h * .5); g.lineTo(84, Y + h * .66); g.lineTo(106, Y + h * .3); } else { g.moveTo(76, Y + h * .32); g.lineTo(102, Y + h * .68); g.moveTo(102, Y + h * .32); g.lineTo(76, Y + h * .68); } g.stroke(); put(g, t('qt_' + (i + 1)), 134, Y + h / 2, { s: Math.min(40, h * .56), w: 640, max: 880, c: '#fff', va: 'mid' }); }
  }
};
const left = o => Array.from({ length: 12 }, (_, i) => i).filter(i => !(o.m >> i & 1));

/* ---------- all lifts of one builder on one page ---------- */
export const myOrders = () => (mem.orders || []).filter(o => o.pub);
const TOOLS = [['make/job', 'job', 't_team'], ['make/fit', 'fit', 't_tape'], ['quiz/site', 'quiz', 't_medal'], ['make/rush', 'rush', 't_hourglass'], ['make/date', 'date', 't_cal'], ['make/sqft', 'sqft', 't_calc'], ['make/quote', 'quote', 't_search'], ['doors', 'doors', 't_door'], ['door/name', 'name', 't_tower'], ['make/arch', 'arch', 't_clip'], ['make/plan', 'plan', 't_plan'], ['docs', 'docs', 't_paper'], ['make/bill', 'bill', 't_spark'], ['make/sun', 'sun', 't_sun'], ['b/all', 'all', 't_chart'], ['poll/two', 'poll', 't_help'], ['b/box', 'box', 't_card'], ['make/gate', 'gate', 't_qr'], ['make/paati', 'paati', 't_star']];
PAGES.b = {
  help: k => k === 'all' ? 'b_all' : k === 'box' ? 'b_box' : 'b',
  html(k) {
    if (k === 'all') return all(); if (k === 'box') return box();
    return `${strip()}<div class="bluehead">${bar(1)}<div class="bh"><div><p>${t('bl_t')}</p><h1>${t('bl_h')}</h1></div>${img('t_tower', '', 'width="112"')}</div></div><div class="pad"><p class="mut" style="margin-bottom:12px">${t('bl_s')}</p><div class="tools">${TOOLS.map(([h, w, p]) => `<button data-do="go" data-v="${h}">${img(p)}<b>${t('bl_' + w)}</b>${w === 'paati' ? '' : `<small>${t('bs_' + w)}</small>`}</button>`).join('')}</div><button class="card rowb" data-do="go" data-v="pass" style="margin-top:16px">${img('t_deal', '', 'width="58"')}<span><b>${t('pass_b')}</b></span>${ic('next')}</button><button class="b gold" data-do="go" data-v="lift">${t('see_lift')}</button></div>`;
  },
  after(k) { if (k === 'box') $('#bx')?.setAttribute('src', boxUrl()); }
};
function all() {
  const l = myOrders(); return `${strip()}<div class="bluehead">${bar(1)}<div class="bh"><h1>${t('ol_t')}</h1>${img('t_chart', '', 'width="92"')}</div></div><div class="pad">${l.length ? l.map((o, i) => `<button class="card rowb" data-do="go" data-v="t/${esc(o.pub)}">${img('cab6', '', 'width="58"')}<span><b>${esc(o.addr || t('ol_i', { n: i + 1 }))}</b><small>${gplus(o.stops)}</small></span>${ic('next')}</button>`).join('') + `<button class="b line" data-do="nextsame">${t('o_next')}</button><div class="dock">${waB('sendall', t('send'))}</div>` : `<p class="good">${img('t_chart')}<span>${t('ol_none')}</span></p><button class="b gold" data-do="go" data-v="lift" style="margin-top:14px">${t('see_lift')}</button>`}</div>`;
}
const boxUrl = () => ROOT + 'box/?r=' + myCode(), boxCode = () => `<iframe src="${boxUrl()}" title="AIEC My Lift" width="100%" height="470" style="border:0;border-radius:20px;max-width:440px"></iframe>`;
const box = () => `${strip()}<div class="bluehead">${bar(1)}<div class="bh"><h1>${t('bl_box')}</h1>${img('t_card', '', 'width="92"')}</div></div><div class="pad"><iframe id="bx" title="AIEC My Lift" class="boxf"></iframe><p class="q" style="margin-top:14px">${t('bx_s')}</p><pre class="code">${esc(boxCode())}</pre></div><div class="dock"><button class="b gold" data-do="copybox">${t('copy')}</button></div>`;

Object.assign(DO, {
  playrush: () => { const o = KIND.rush.now, my = ++play.on; if (!o) return; const A = [morning(o, 1, 1), morning(o, 2, 1)], end = Math.min(2400, Math.max(...A.map(q => q.end))), t0 = performance.now(), step = now => { const c = (now - t0) / 1000 * 75; if (play.on !== my || !sim(o, Math.min(c, end), A) || c > end) return; requestAnimationFrame(step); }; requestAnimationFrame(step); },
  ics: () => { const o = KIND.date.now, by = minus(o.d, LEADSUM).replace(/-/g, ''), nx = minus(o.d, LEADSUM - 1).replace(/-/g, ''), c = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AIEC My Lift//EN', 'BEGIN:VEVENT', `UID:${by}-${myCode()}@my-lift`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${by}`, `DTEND;VALUE=DATE:${nx}`, `SUMMARY:${t('dt_by')} ${nice(minus(o.d, LEADSUM))}`, `DESCRIPTION:${ROOT}`, 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', `DESCRIPTION:${t('dt_by')}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); saveFile(new Blob([c], { type: 'text/calendar;charset=utf-8' }), 'lift.ics'); },
  /* the next building: the same lift, the same name and phone; only the address is new */
  nextsame: (v, b) => busy(b, async () => { const m = (mem.orders || [])[0], { order: o } = await api('/order/' + m.id, { k: m.k }); S.lift = { ...LIFT, ...o.lift }; save(); S.draft = { part: 'am', name: o.name, phone: o.phone }; go('book'); }),
  askmiss: (v, b) => busy(b, () => { const l = left(KIND.quote.now); return send('quote', t('qt_ask') + ':\n' + l.map((i, n) => `${n + 1}. ${t('qt_' + (i + 1))}`).join('\n'), link('quote', KIND.quote.write(KIND.quote.now))); }),
  sendall: (v, b) => busy(b, () => send('album', t('tx_album'), link('album', myOrders().map(o => o.pub).slice(0, 12).join('.')))),
  copybox: async () => { if (!await copy(boxCode())) { const r = document.createRange(); r.selectNodeContents($('.code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
});
/* the tools need the choices of the card that is on the page */
for (const k of ['rush', 'date', 'quote']) { const K = KIND[k], m = K.more; K.more = o => { K.now = o; return m(o); }; }
export { nice, minsec };
