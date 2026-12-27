/* roof.js: solar panels for this lift, and the inverter and battery that keep it running in a power cut. The rules stand in sun.js, the electricity of the lift in power.js. */
import { CAPS, flatsOf, inr } from './engine.js';
import { MACH } from './power.js';
import { plan, usualPrice, MOST, HOLD, BATTERY, EXTRA, AID_UNTIL, PANEL, MAKE } from './sun.js';
import { t, lang, ic, img, mem, keep, dayOf } from './ui.js';
import './words-sun.js';
import { S, gplus } from './state.js';
import { W, NAVY, GOLD, got, put, rr, grad, stand, plate } from './canvas.js';
import { KIND, nums, row, card, chips } from './cards.js';
import './bill.js';

const METER = ['home', 'soc', 'shop'], SCOPE = ['lift', 'all'], CAN = CAPS;
const rs = n => inr(Math.round(n)), today = () => dayOf(Date.now()), dec = n => String(Math.round(n * 10) / 10), aidOn = o => o.meter !== 'shop' && today() <= AID_UNTIL;
const tog = (k, w, on, small = '') => `<button class="deal" data-do="mk" data-id="${k}" data-v="${on ? 0 : 1}" aria-pressed="${!!on}"><span style="font-size:16.500px">${t(w)}${small ? `<small class="mut" style="color:var(--mut);font-weight:560">${t(small)}</small>` : ''}</span><i class="tg"></i></button>`;
const MINE = ['scope', 'pan', 'area', 'rate', 'aid', 'hrs', 'load', 'bat', 'box'], FIRST = { scope: 'lift', pan: 0, area: 0, rate: 0, aid: 1, hrs: 2, load: 'lamps', bat: 'li', box: 0 };
/* a card somebody sent keeps its own result: rates, prices and the government's help change */
const res = o => { if (o.got) return o.got; const r = plan(o, today()); return { n: r.p.n, kw: r.p.kw, feet: r.p.feet, save: r.y.save / 12, back: r.back > 99 ? 0 : Math.max(.1, r.back), all: r.box ? 1 : 0, inv: r.inverter, nb: r.c.n || 0 }; };
const years = n => dec(n >= 10 ? Math.round(n) : n);

KIND.sun = {
  /* the lift, its rides and its meter are the same as in the electricity bill: what is chosen there stands here too, and the other way round */
  def: () => ({ ...KIND.bill.def(), ...FIRST, ...(mem.sun || {}) }),
  keep(o) { delete o.got; KIND.bill.keep(o); keep({ sun: Object.fromEntries(MINE.map(k => [k, o[k]])) }); },
  read(d) {
    const v = nums(d, [2, 20], [0, 4], [0, 3], [1, 999], [0, 2], [0, 1], [1, MOST], [0, 4], [0, 1], [1, 999], [0, 999], [0, 9999999], [0, 990], [0, 1]); if (!v) return null;
    const hrs = HOLD[v[7]]; if (!!hrs !== !!v[10]) return null; const o = { ...KIND.bill.def(), ...FIRST, stops: v[0], cap: CAN[v[1]], machine: MACH[v[2]], rides: v[3], meter: METER[v[4]], scope: SCOPE[v[5]], pan: v[6], hrs, bat: BATTERY[v[8]], own: 0, alone: 0, phase: 0 }; o.flats = o.meter === 'home' ? 1 : Math.max(2, o.flats);
    return { ...o, got: { n: v[6], kw: v[6] * PANEL, feet: Math.ceil(v[6] * PANEL * 100 / 10) * 10, inv: v[9], nb: v[10], save: v[11], back: v[12] / 10, all: v[13] } };
  },
  write(o) { const r = res(o); return [o.stops, CAN.indexOf(o.cap), MACH.indexOf(o.machine), o.rides, METER.indexOf(o.meter), SCOPE.indexOf(o.scope), r.n, HOLD.indexOf(o.hrs), BATTERY.indexOf(o.bat), Math.min(999, r.inv), Math.min(999, r.nb), Math.min(9999999, Math.round(r.save)), Math.round(r.back * 10), r.all].join('.'); },
  names: () => ['cab6', 'b_panel', 'b_sun', 't_batt', 't_sun', 't_spark'], call: () => t('su_c'), text: o => t('su_tx', { a: rs(res(o).save) }),
  set(o, k, v) {
    const whole = (a, b) => Math.max(a, Math.min(b, Math.round(parseFloat(String(v).replace(/[^\d.]/g, ''))) || 0));
    if (['rides', 'other', 'meter', 'machine'].includes(k)) KIND.bill.set(o, k, v); else if (['scope', 'load', 'bat'].includes(k)) o[k] = v;
    else if (k === 'area' || k === 'rate' || k === 'box') { o[k] = whole(0, k === 'area' ? 99999 : k === 'rate' ? 200000 : 9999999) || ''; if (k === 'rate' && o.rate) o.rate = Math.max(10000, o.rate); if (k === 'area') o.pan = 0; } else o[k] = +v;
    if (['stops', 'cap', 'machine', 'rides', 'other', 'meter', 'scope'].includes(k)) o.pan = 0;          // another lift needs another number of panels
  },
  form(o) {
    const pick = (k, list, pre) => chips(k, list.map(v => [v, t(pre + v)]), o[k]), num = (k, w, more, unit = '', len = 7) => `<div class="rowq"><span>${t(w)}<small class="mut">${t(more)}</small></span><input class="nr" inputmode="numeric" maxlength="${len}" data-mk="${k}" value="${o[k] || (k === 'other' ? 0 : '')}" aria-label="${t(w)}"></div>`, r = plan(o, today()), n = r.p.n;
    return `${card(`<h2>${t('eb_1')}</h2>` + row('stops', 'floors_l', o.stops, 2, 20) + `<p class="q" style="margin-top:12px">${t('who_rides')}</p>` + chips('cap', CAN.map(c => [c, c]), o.cap).replace('three', 'five') + `<p class="q" style="margin-top:14px">${t('eb_mach')}</p>` + pick('machine', MACH, 'ma_').replace('three', 'two') + `<label class="sl" style="margin-top:14px"><p><span>${t('eb_rides')}</span><b id="erd">${o.rides}</b></p><input type="range" data-mk="rides" data-out="erd" min="5" max="600" step="5" value="${o.rides}" style="--p:${(o.rides - 5) / 5.95}%" aria-label="${t('eb_rides')}"></label>`)}
      ${card(`<h2>${t('su_1')}</h2>` + pick('meter', METER, 'me_') + (o.meter === 'home' ? '' : row('flats', 'su_flats', o.flats, 1, 240)) + (o.alone ? '' : num('other', 'eb_other', 'su_other2', '', 5) + `<p class="q" style="margin-top:12px">${t('su_scope')}</p>` + pick('scope', SCOPE, 'su_s_').replace('three', 'two')) + `<div style="margin-top:12px">${row('pan', 'su_pan', n, 1, r.p.roof)}</div>` + (o.pan && o.pan !== r.p.need ? `<button class="b pale" data-do="mk" data-id="pan" data-v="0">${t('su_need', { n: Math.min(r.p.need, r.p.roof) })}</button>` : '') + num('area', 'su_area', 'su_area2', '', 5) + num('rate', 'su_rate', 'su_rate2', '', 6) + (aidOn(o) ? tog('aid', 'su_aid', o.aid, o.meter === 'soc' ? 'su_aid_s' : 'su_aid_h') : ''))}
      ${card(`<h2>${t('su_2')}</h2><p class="q">${t('su_hrs')}</p>` + chips('hrs', HOLD.map(h => [h, h ? t(h === 1 ? 'su_h1' : 'su_h', { n: h }) : t('su_h0')]), o.hrs).replace('three', 'five') + (o.hrs ? `<p class="q" style="margin-top:14px">${t('su_load')}</p>` + pick('load', EXTRA, 'su_l_') + `<p class="q" style="margin-top:14px">${t('su_bat')}</p>` + pick('bat', BATTERY, 'su_b_').replace('three', 'two') + num('box', 'su_box', 'su_box2') : ''))}`;
  },
  more(o) {
    const r = plan(o, today()), { p, y, c } = r, line = (w, v, cls = '') => `<tr${cls}><td>${w}</td><td>${v}</td></tr>`, big = [['su_y', rs(y.save)], ...(r.back <= 99 ? [['su_bk', t(years(r.back) === '1' ? 'su_yr1' : 'su_yr', { n: years(r.back) })]] : [])], top = Math.max(...y.months.map(m => m.sun), y.months[0].use), use = y.months[0].use;
    const kit = [['t_sun', t('su_k1', { n: p.n, w: PANEL * 1000, k: dec(p.kw) }), t('su_k1s', { n: inr(p.feet).slice(1) })], ['t_inv', t(o.hrs ? 'su_k2h' : 'su_k2', { n: r.inverter }), t(o.hrs ? c.three ? 'su_k2t' : 'su_k2o' : 'su_k2s')], ...(o.hrs ? [['t_bat', t('su_k3' + o.bat, { n: c.n }), t(c.strong ? 'su_k3s' : 'su_k3h', { n: Math.floor(c.hold) })]] : [])];
    return `<div class="big2">${big.map(([w, v]) => `<div class="num"><small>${t(w)}</small><b style="font-size:23px">${v}</b></div>`).join('')}</div>${p.tight ? `<p class="note" style="margin-top:12px">${img('t_warn')}<span>${t('su_tight', { n: p.roof, m: o.pan || p.need })}</span></p>` : ''}
      <div class="card" style="margin-top:12px"><h2>${t('su_kit')}</h2>${kit.map(([pic, a, b]) => `<div class="deal">${img(pic)}<span>${a}<small style="color:var(--mut);font-weight:580">${b}</small></span></div>`).join('')}</div>
      <div class="card"><h2>${t('su_no')}</h2><ul class="tick"><li>${ic('tick')}<span>${t(o.hrs ? 'su_n1h' : 'su_n1')}</span></li>${o.hrs ? `<li>${ic('tick')}<span>${t('su_n2', { n: dec(c.start) })}</span></li>` : ''}<li>${ic('tick')}<span>${t('su_n4', { k: dec(Math.ceil(p.kw * 10) / 10) })}</span></li><li>${ic('tick')}<span>${t('su_n3')}</span></li></ul></div>
      <div class="card"><h2>${t('su_money')}</h2><table class="pbt">${line(t('su_m1', { k: dec(p.kw) }), rs(r.cost)) + (r.help ? line(t('su_m2'), '− ' + rs(r.help), ' class="ok"') : '') + (r.box ? line(t('su_m3'), rs(r.box)) : '') + line(t('su_m4'), rs(r.pay), ' class="sumr"') + line(t('su_m5'), rs(y.was / 12)) + line(t('su_m6'), rs(y.now / 12)) + (o.flats > 1 ? line(t('su_m7'), rs(r.pay / o.flats)) : '')}</table>${o.hrs && !r.box ? `<p class="mut sm" style="margin-top:8px">${t('su_nobox')}</p>` : ''}${r.help ? `<p class="mut sm" style="margin-top:8px">${t('su_until')}</p>` : ''}</div>
      <div class="card"><h2>${t('su_mon')}</h2><p class="sunk"><i></i>${t('su_use', { n: inr(use).slice(1) })}</p><div class="sunb" role="img" aria-label="${t('su_mon')}"><i class="use" style="bottom:${(use / top * 100).toFixed(1)}%"></i>${y.months.map(m => `<span><b style="height:${(m.sun / top * 100).toFixed(1)}%"></b></span>`).join('')}</div><div class="sunm">${y.months.map(m => `<span>${t('su_mo').split(' ')[m.m]}</span>`).join('')}</div><p class="mut sm" style="margin-top:8px">${t(o.meter === 'shop' ? 'su_bank_s' : 'su_bank')}</p>
        <details class="det"><summary>${t('su_tab')}</summary><table class="pbt"><tr><th>${t('su_th')}</th><td>${t('su_th2')}</td></tr>${y.months.map(m => line(t('su_mf').split(' ')[m.m], inr(m.sun).slice(1) + ' / ' + inr(m.pay).slice(1))).join('')}</table></details></div>
      <details class="card det"><summary>${t('su_how')}</summary><ul class="tick">${['su_w1', 'su_w2', 'su_w3', 'su_w4', 'su_w5'].map(w => `<li>${ic('tick')}<span>${t(w, { n: Math.round(MAKE.reduce((a, b) => a + b, 0) / 12), a: rs(usualPrice(1)), b: rs(60000) })}</span></li>`).join('')}</ul></details>
      <div class="card"><h2>${t('mk_t')}</h2>${[['make/bill', 't_calc', 'mo_bill'], ['make/ac', 't_chart', 'bl_ac'], [`make/form/load.${lang === 'en' ? 0 : 1}.0.0`, 't_paper', 'su_load_l']].map(([v, q, w]) => `<button class="deal" data-do="go" data-v="${v}">${img(q)}<span>${t(w)}</span>${ic('next')}</button>`).join('')}</div><p class="mut sm">${t('su_est')}</p>`;
  },
  draw(g, x, o) {
    const r = res(o); g.fillStyle = grad(g, 0, x.b, '#FFC75A', '#FFE3A0', '#FFF6DF'); g.fillRect(0, 0, W, x.H); const T = x.tall, sun = T ? 430 : 330;
    g.save(); const q = g.createRadialGradient(930, 150, 30, 930, 150, sun * 1.25); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 900); g.restore(); stand(g, 'b_sun', 930, 150 + sun / 2 + (T ? 60 : 0), sun);
    let y = put(g, t('su_t'), 52, x.t, { s: 66, w: 740, max: 700, lines: 2, lh: 1.1 }).y; y = put(g, t('su_sv'), 52, y + 8, { s: 46, w: 640, max: 700, c: '#5A3A00' }).y; y = put(g, rs(r.save), 48, y - 12, { s: T ? 190 : 158, w: 850, max: 780, c: '#0B3A78', lh: 1.1 }).y;
    if (r.back) { plate(g, t(r.all ? 'su_backa' : years(r.back) === '1' ? 'su_back1' : 'su_back', { n: years(r.back) }), 48, y + 6, { s: 50, h: 92, bg: NAVY, c: GOLD, max: 760 }); } y += 104;
    /* the building: wall, the shaft with the cabin, on top the panels, one behind the other */
    const wallH = T ? 470 : 316, wy = x.b - wallH, n = Math.min(r.n, 24), rows = n > 8 ? 2 : 1, per = Math.ceil(n / rows), im = got.b_panel, room = wy - y - 6, k = Math.min(1000 / (per * im.width * .93), room / (im.height * (1 + (rows - 1) * .42)), T ? 1.05 : .82), pw = im.width * k, ph = im.height * k, step = pw * .93, x0 = W / 2 - step * per / 2;
    rr(g, 26, wy - 6, W - 52, 34, 10, '#E2C79C'); g.fillStyle = '#FFFDF7'; g.fillRect(46, wy + 26, W - 92, wallH); g.fillStyle = 'rgba(120,80,20,.12)'; g.fillRect(46, wy + 28, W - 92, 10);
    for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < Math.min(per, n - j * per); i++) g.drawImage(im, x0 + i * step - (pw - step) / 2, wy + 10 - ph - j * ph * .42, pw, ph);
    const sw = T ? 250 : 176, sx = 78, sy = wy + 50, sh = x.b - sy, ch = sw * 390 / 318; rr(g, sx, sy, sw + 20, sh + 40, 14, '#12386F'); g.strokeStyle = '#6E93C4'; g.lineWidth = 5; for (const a of [.3, .7]) { g.beginPath(); g.moveTo(sx + 10 + sw * a, sy + 6); g.lineTo(sx + 10 + sw * a, x.b - ch); g.stroke(); } g.drawImage(got.cab6, sx + 10, x.b - ch - 6, sw, ch); stand(g, 't_spark', sx + 10 + sw / 2, sy + 64, 60);
    const fx = sx + sw + 58, fw = W - 74 - fx, facts = [['t_sun', t('su_f1', { n: r.n, k: dec(r.kw) }), t('su_f1s', { n: inr(r.feet).slice(1) })], o.hrs ? ['t_batt', t(o.hrs === 1 ? 'su_f21' : 'su_f2', { n: o.hrs }), t(o.bat === 'li' ? 'su_f2l' : 'su_f2t', { a: r.inv, b: r.nb })] : ['t_batt', t('su_f3', { a: r.inv }), t('su_f3s')]], fh = T ? 190 : 124;
    facts.forEach(([pic, a, b], i) => { const Y = wy + 48 + i * fh; stand(g, pic, fx + 46, Y + fh * .80, T ? 112 : 92); const e = put(g, a, fx + 112, Y + (T ? 14 : 2), { s: T ? 48 : 43, w: 780, max: fw - 112, c: NAVY, min: 30 }).y; put(g, b, fx + 112, e - 2, { s: T ? 38 : 33, w: 620, max: fw - 112, c: '#475C75', min: 24 }); });
    put(g, t('eb_sum', { g: gplus(o.stops), c: o.cap, r: o.rides }), fx, x.b - (T ? 62 : 46), { s: T ? 34 : 29, w: 620, max: fw, c: '#24405F', min: 20 });
  }
};
