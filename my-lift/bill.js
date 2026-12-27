/* bill.js: what the lift adds to the electricity bill every month, for this lift, these rides and this meter. The rules stand in power.js. */
import { CAPS, flatsOf, inr } from './engine.js';
import { MACH, LAMP, RATES, month, savers } from './power.js';
import { kwFor } from './sun.js';
import { t, ic, img, mem, keep } from './ui.js';
import './words-tools.js';
import { S, DO, gplus, soc } from './state.js';
import { W, NAVY, GOLD, got, put, rr, grad, stand, plate } from './canvas.js';
import { KIND, nums, row, card, chips, M, redo } from './cards.js';

const METER = ['home', 'soc', 'shop'], CAN = CAPS, TEA = 10;       // a cup of tea is counted as ten rupees
const rs = n => inr(Math.round(n)), one = n => n < 10 ? '₹' + (Math.round(n * 10) / 10) : rs(n);
/* a card somebody sent keeps its own result: it must say the same when rates have changed */
const res = o => o.got || month(o), part = u => ['rides', 'light', 'wait'].map(k => [k, u[k], u[k] / u.all]);
const tog = (k, w, on) => `<button class="deal" data-do="mk" data-id="${k}" data-v="${on ? 0 : 1}" aria-pressed="${!!on}"><span style="font-size:16.500px">${t(w)}</span><i class="tg"></i></button>`;
const start = () => ({ stops: S.lift.stops, cap: S.lift.cap, flats: soc() ? flatsOf(S.lift) : 1, meter: soc() ? 'soc' : 'home', rides: soc() ? Math.min(600, Math.round(flatsOf(S.lift) * 6 / 10) * 10) : 30, other: soc() ? 300 : 200, machine: 'gearless', light: 'auto', sleep: 0, alone: 0, phase: 0, own: 0 });
/* what the person chose last stays; the lift itself follows the lift of the first page */
const last = () => { const a = start(), b = mem.bill; return b && b.meter === a.meter ? { ...a, ...b, stops: a.stops, cap: a.cap, flats: a.flats } : a; };

KIND.bill = {
  def: last, keep(o) { delete o.got; keep({ bill: { machine: o.machine, light: o.light, sleep: o.sleep, meter: o.meter, other: o.other, rides: o.rides, alone: o.alone, phase: o.phase, own: o.own } }); },
  read(d) {
    const v = nums(d, [2, 20], [0, 4], [0, 3], [1, 999], [0, 2], [0, 1], [0, 2], [0, 99999], [1, 999], [0, 1], [0, 1], [0, 999999], [0, 999999], [0, 999999], [1, 9999999]); if (!v) return null; const all = v[11] + v[12] + v[13]; if (!all) return null;
    const o = { stops: v[0], cap: CAN[v[1]], machine: MACH[v[2]], rides: v[3], light: LAMP[v[4]], sleep: v[5], meter: METER[v[6]], other: v[7], flats: v[8], alone: v[9], phase: v[10], own: 0 }, u = { rides: v[11] / 10, light: v[12] / 10, wait: v[13] / 10, all: all / 10 };
    return { ...o, got: { u, rs: v[14], flat: o.flats > 1 ? v[14] / o.flats : 0, ride: v[14] / (o.rides * 30) } };
  },
  write(o) { const r = res(o); return [o.stops, CAN.indexOf(o.cap), MACH.indexOf(o.machine), o.rides, LAMP.indexOf(o.light), o.sleep ? 1 : 0, METER.indexOf(o.meter), o.other, o.flats, o.alone ? 1 : 0, o.phase ? 1 : 0, ...['rides', 'light', 'wait'].map(k => Math.round(r.u[k] * 10)), Math.round(r.rs)].join('.'); },
  names: () => ['cab6', 'b_chai', 't_hourglass', 't_spark', 't_motor'], call: () => t('eb_c'), text: o => t('eb_tx', { a: rs(res(o).rs) }),
  set(o, k, v) {
    if (k === 'rides' || k === 'other' || k === 'own') { const n = parseFloat(String(v).replace(',', '.')); o[k] = k === 'rides' ? Math.max(1, Math.min(600, Math.round(n) || 1)) : k === 'other' ? Math.max(0, Math.min(99999, Math.round(n) || 0)) : Math.max(0, Math.min(50, Math.round(n * 100) / 100 || 0)) || ''; }
    else if (['machine', 'light'].includes(k)) o[k] = v; else if (k === 'meter') { o.meter = v; if (v === 'home') { o.flats = 1; o.alone = 0; } else { o.phase = 0; if (v === 'soc' && o.flats < 2) o.flats = Math.max(2, flatsOf(S.lift)); } } else o[k] = +v;
  },
  form(o) {
    const pick = (k, list, pre, now) => chips(k, list.map(v => [v, t(pre + v)]), now), num = (k, w, v, more = '') => `<div class="rowq"><span>${t(w)}${more ? `<small class="mut">${t(more)}</small>` : ''}</span><input class="nr" inputmode="decimal" maxlength="5" data-mk="${k}" value="${v || (k === 'own' ? '' : 0)}" aria-label="${t(w)}"></div>`;
    return `${card(`<h2>${t('eb_1')}</h2>` + row('stops', 'floors_l', o.stops, 2, 20) + `<p class="q" style="margin-top:12px">${t('who_rides')}</p>` + chips('cap', CAN.map(c => [c, c]), o.cap).replace('three', 'five') + `<p class="q" style="margin-top:14px">${t('eb_mach')}</p>` + pick('machine', MACH, 'ma_', o.machine).replace('three', 'two') + `<p class="q" style="margin-top:14px">${t('eb_lamp')}</p>` + pick('light', LAMP, 'la_', o.light) + tog('sleep', 'eb_sleep', o.sleep))}
      ${card(`<h2>${t('eb_2')}</h2><label class="sl"><p><span>${t('eb_rides')}</span><b id="erd">${o.rides}</b></p><input type="range" data-mk="rides" data-out="erd" min="5" max="600" step="5" value="${o.rides}" style="--p:${(o.rides - 5) / 5.95}%" aria-label="${t('eb_rides')}"></label>` + (o.meter === 'home' ? '' : row('flats', 'eb_flats', o.flats, 1, 240)))}
      ${card(`<h2>${t('eb_3')}</h2>` + pick('meter', METER, 'me_', o.meter) + (o.alone ? '' : num('other', 'eb_other', o.other, 'eb_other2')) + (o.meter === 'home' ? tog('phase', 'eb_phase', o.phase) : tog('alone', 'eb_alone', o.alone)) + num('own', 'eb_own', o.own, 'eb_own2'))}`;
  },
  more(o) {
    const r = month(o), s = savers(o), R = RATES[o.meter === 'shop' ? 'shop' : 'home']; let from = 0;
    const rows = R.slabs.map(([to, p]) => { const w = R.slabs.length === 1 ? t('eb_all') : to === Infinity ? t('eb_over', { a: from }) : t('eb_slab', { a: from + 1, b: to }); from = to; return `<tr><td>${w}</td><td>₹${p.toFixed(2)}</td></tr>`; }).join('');
    return `<div class="big2">${[['eb_year', rs(r.year)], ['eb_ride', one(r.ride)], ...(r.flat ? [['eb_each', rs(r.flat)]] : [])].map(([w, v]) => `<div class="num"><small>${t(w)}</small><b style="font-size:23px">${v}</b></div>`).join('')}</div>
      <div class="card" style="margin-top:12px"><h2>${t('eb_eat')}</h2><ul class="eat">${part(r.u).map(([k, n, p]) => `<li><span>${t('ea_' + k)}<small>${t('eb_u', { n: Math.round(n) })}</small></span><i><b style="width:${Math.max(2, p * 100).toFixed(1)}%"></b></i><em>${Math.round(p * 100)}%</em></li>`).join('')}</ul>${r.u.wait > r.u.rides + r.u.light ? `<p class="mut" style="margin-top:10px">${t('eb_wait')}</p>` : ''}</div>
      <div class="card"><h2>${t('eb_save')}</h2>${s.length ? s.map(q => `<div class="save"><span>${t('sv_' + q.k)}<small>${t('sv_rs', { a: rs(q.rs) })}</small></span><button class="b pale" data-do="saver" data-v="${q.k}">${t('eb_try')}</button></div>`).join('') : `<p class="good">${img('t_ok')}<span>${t('eb_best')}</span></p>`}<button class="deal" style="margin-top:6px" data-do="go" data-v="make/sun">${img('t_sun')}<span>${t('eb_sunb')}<small>${t('eb_sun', { n: Math.ceil(kwFor(r.u.all) * 10) / 10 })}</small></span>${ic('next')}</button></div>
      <details class="card det"><summary>${t('eb_rates')}</summary><table class="pbt">${rows}<tr><td>${t('eb_fix')}</td><td>₹${R.fix1} / ₹${R.fix3}</td></tr><tr><td>${t('eb_duty')}</td><td>${R.duty}%</td></tr></table><p class="mut sm" style="margin-top:8px">${t('eb_from')}${o.meter === 'shop' ? ' ' + t('eb_shop') : ''}</p></details><div class="card"><h2>${t('mk_t')}</h2>${[['guess', 't_help', 'i_guess'], ['make/ac', 't_chart', 'bl_ac']].map(([v, p, w]) => `<button class="deal" data-do="go" data-v="${v}">${img(p)}<span>${t(w)}</span>${ic('next')}</button>`).join('')}</div><p class="mut sm">${t('eb_how')}</p>`;
  },
  draw(g, x, o) {
    const r = res(o), tea = Math.round((r.flat || r.rs / 30) / TEA); g.fillStyle = grad(g, 0, x.b, '#FFE7AE', '#FFF6E0', '#FFFDF7'); g.fillRect(0, 0, W, x.H);
    let y = put(g, t('eb_t'), 52, x.t, { s: 66, w: 720, max: 976 }).y; y = put(g, t('eb_mon', { a: rs(r.rs) }), 48, y - 2, { s: x.tall ? 172 : 148, w: 840, max: 984, c: '#0B3A78', lh: 1.1 }).y;
    plate(g, r.flat ? t('eb_flat', { a: rs(r.flat) }) : t('eb_day', { a: one(r.rs / 30) }), 48, y + 12, { s: 58, h: 104, bg: NAVY, c: GOLD, max: 984 }); y += 138;
    const p = part(r.u), h = x.tall ? 142 : 104, bh = p.length * h + 48, top = Math.max(y + 16, x.b - bh - 92), free = top - y - 14;
    if (tea <= 60 && free > 90) { const c = Math.min(free, x.tall ? 330 : 190); stand(g, 'b_chai', 60 + c * .62, y + (free + c) / 2 - 4, c); put(g, tea < 1 ? t('eb_tea1') : t('eb_tea', { n: tea }), 84 + c * 1.24, y + free / 2, { s: x.tall ? 76 : 62, w: 740, max: 930 - c * 1.24, lines: 3, va: 'mid', lh: 1.12, c: '#7A3E12' }); }
    rr(g, 40, top, 1000, bh, 34, '#fff'); [['rides', 't_motor'], ['light', 't_spark'], ['wait', 't_hourglass']].forEach(([k, pic], i) => {
      const Y = top + 24 + i * h, q = p[i]; stand(g, pic, 106, Y + h * .86, h * .72); put(g, t('ea_' + k), 172, Y + 6, { s: 38, w: 700, max: 560 }); put(g, t('eb_u', { n: Math.round(q[1]) }), 1010, Y + 6, { s: 38, w: 640, max: 220, al: 'right', c: '#475C75' }); rr(g, 172, Y + h - 38, 838, 24, 12, '#E6EDF5'); rr(g, 172, Y + h - 38, Math.max(24, 838 * q[2]), 24, 12, ['#1D6FD8', '#FFC23D', '#8A6CC8'][i]);
    }); put(g, t('eb_sum', { g: gplus(o.stops), c: o.cap, r: o.rides }), W / 2, x.b - 66, { s: 38, w: 660, max: 984, al: 'center', c: '#24405F' });
  }
};
DO.saver = v => { const s = savers(M.o).find(q => q.k === v); if (!s) return; Object.assign(M.o, s.c, s.c.alone ? { alone: 1 } : {}, s.c.sleep ? { sleep: 1 } : {}); redo(); };
