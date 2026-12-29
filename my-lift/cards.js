/* cards.js: the cards people make and send. One page makes them all; each kind only says what can be chosen and how it is drawn.
   KIND[name] = { def() first choices · read(letters) → choices or null · write(choices) → letters for the link · names(choices) pictures · form(choices) · draw(g, box, choices) · call, text }
   What a stranger's link brings is always read again with limits, and never holds words of theirs: only numbers and choices. */
import { LIFT, CABINS, badLift, pack, unpack, flatsOf, shares, stairs, timesText, carried, perRide, withGst, inr } from './engine.js';
import { $, $$, t, lang, L, img, bar, mem, keep, ic, esc, dayOf } from './ui.js';
import './words-cards.js';
import { S, B, PAGES, DO, go, swap, soc, gplus, strip, wait, quote, busy, waB, draw, asking } from './state.js';
import { now as cardNow, W, NAVY, GOLD, INK, F, got, ready, put, rr, grad, stand, shade, plate, shape, foot, toFile, letters } from './canvas.js';
import { link, send, saveFile } from './share.js';
import { api, me, hit } from './net.js';
import { STEPS, TOP } from './path.js';
import { FEST, festNow } from './fest.js';
import { ASK } from './poll.js';
import './words-doors.js';
import { WAY, okDoor, doorOf, doorWords } from './doorway.js';
import { doorPic } from './doorpic.js';

export const KIND = {};
export const WHO = ['aai', 'baba', 'aaji', 'ajoba', 'me'], KALSU = 1646;
const int = (s, a, b) => /^\d{1,9}$/.test(s) && +s >= a && +s <= b ? +s : NaN;
export const nums = (d, ...lim) => { const p = String(d).split('.'); if (p.length !== lim.length) return null; const v = p.map((s, i) => int(s, lim[i][0], lim[i][1])); return v.some(Number.isNaN) ? null : v; };
export const row = (k, word, v, a, b) => `<div class="rowq"><span>${t(word)}</span><span class="step"><button data-do="mk" data-id="${k}" data-v="${Math.max(a, v - 1)}" aria-label="${t('less1')}"${v <= a ? ' disabled' : ''}>${ic('minus')}</button><output>${v}</output><button data-do="mk" data-id="${k}" data-v="${Math.min(b, v + 1)}" aria-label="${t('more')}"${v >= b ? ' disabled' : ''}>${ic('plus')}</button></span></div>`;
const whos = o => `<div class="whos">${WHO.map(w => `<button data-do="mk" data-id="who" data-v="${w}" aria-pressed="${o.who === w}">${img('w_' + w)}${t('w_' + w)}</button>`).join('')}</div>`;
export const card = s => `<div class="card" style="margin-top:8px">${s}</div>`;
export const chips = (k, list, now) => `<div class="cabs three" style="margin-top:0">${list.map(([v, w]) => `<button data-do="mk" data-id="${k}" data-v="${v}" aria-pressed="${String(now) === String(v)}">${w}</button>`).join('')}</div>`;
const fill = (g, x, ...c) => { g.fillStyle = grad(g, 0, x.b, ...c); g.fillRect(0, 0, W, x.H); };
const homeFloor = () => Math.max(1, S.lift.stops - 1);

/* ---------- the stairs are a mountain ---------- */
KIND.stairs = {
  def: () => ({ ...S.stair }), read: d => { const v = nums(d, [0, 4], [1, 20], [1, 20], [1, 60]); return v && { who: WHO[v[0]], floor: v[1], trips: v[2], years: v[3] }; }, write: o => [WHO.indexOf(o.who), o.floor, o.trips, o.years].join('.'),
  names: o => ['peak', 'hills', `c_${o.who}_w`], keep: o => { S.stair = { ...o }; keep({ stair: S.stair }); },
  form: o => whos(o) + card(row('floor', 's_floor', o.floor, 1, 20) + row('trips', 's_trips', o.trips, 1, 20) + row('years', 's_years', o.years, 1, 60)),
  call: () => t('s_call'), text: o => t('tx_stairs', { w: t('wn_' + o.who) }), climb: o => stairs(o).m,
  draw(g, x, o) {
    const r = stairs(o), high = r.times >= 1, n = timesText(high ? r.times : r.m / KALSU), Z = x.tall ? 1420 : 1080, X = (x.tall ? 700 : 745) - TOP[0] * Z, Y = x.b + 34 - .8891 * Z;
    fill(g, x, '#3E9DEB', '#9AD4FA', '#E9F5F0', '#F7F0D2'); g.drawImage(got.hills, -190, x.b - 360, 1290, 430); g.drawImage(got.peak, X, Y, Z, Z); g.fillStyle = '#7CC06A'; g.fillRect(0, x.b - 26, W, 40);
    g.fillStyle = 'rgba(255,194,61,.95)'; for (const [a, b] of STEPS) { g.beginPath(); g.arc(X + a * Z, Y + b * Z - 7, Z / 260, 0, 7); g.fill(); }
    const px = X + TOP[0] * Z, py = Y + TOP[1] * Z + 6, h = x.tall ? 300 : 214; g.strokeStyle = NAVY; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + h * .42, py - 2); g.lineTo(px + h * .42, py - h * 1.02); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(px + h * .42, py - h * 1.02); g.lineTo(px + h * .86, py - h * .87); g.lineTo(px + h * .42, py - h * .72); g.fill(); stand(g, `c_${o.who}_w`, px, py + h * .07, h);
    let y = put(g, t('s_who', { w: t('wn_' + o.who) }), 52, x.t, { s: 60, w: 700, max: 976 }).y; y = put(g, t(high ? 's_ev' : 's_ka'), 52, y - 6, { s: x.tall ? 108 : 96, max: 976 }).y;
    plate(g, t('s_times', { n }), 48, y + 10, { s: x.tall ? 150 : 128, pad: 34, h: x.tall ? 200 : 168, w: 820, max: x.tall ? 700 : 560 });
    plate(g, t('s_sum', { f: o.floor, t: o.trips, y: o.years }), 48, x.b - 92, { s: 36, bg: 'rgba(10,33,66,.88)', c: '#fff', max: 984 });
  }
};

/* ---------- what the stairs carried, in elephants ---------- */
KIND.carry = {
  def: () => ({ who: S.stair.who, cans: 7, gas: 1, bags: 5, years: S.stair.years }), read: d => { const v = nums(d, [0, 4], [0, 60], [0, 20], [0, 60], [1, 60]); return v && { who: WHO[v[0]], cans: v[1], gas: v[2], bags: v[3], years: v[4] }; }, write: o => [WHO.indexOf(o.who), o.cans, o.gas, o.bags, o.years].join('.'),
  names: o => ['b_elephant', 'b_can', 'b_gas', 'b_bag', `c_${o.who}_d`],
  form: o => whos(o) + card(row('cans', 'ca_cans', o.cans, 0, 60) + row('gas', 'ca_gas', o.gas, 0, 20) + row('bags', 'ca_bags', o.bags, 0, 60) + row('years', 's_years', o.years, 1, 60)),
  call: () => t('ca_call'), text: () => t('tx_carry'),
  draw(g, x, o) {
    const c = carried(o), e = c.elephants, big = e >= 1 ? (timesText(e) === '1' ? t('ca_1') : t('ca_n', { n: timesText(e) })) : t('ca_kg', { n: inr(c.kg).slice(1) });
    fill(g, x, '#FFD98F', '#FFEDC8', '#FFF8EA');
    const base = x.b - 186, N = 6, sw = 172, rise = x.tall ? 128 : 74, x0 = 40;                                                            // six steps, the elephants walk up
    for (let i = 0; i < N; i++) { const h = rise * (i + 1); g.fillStyle = '#FFFDF7'; g.fillRect(x0 + i * sw, base - h, W, h); g.fillStyle = i % 2 ? '#E9C48A' : '#F1D3A1'; g.fillRect(x0 + i * sw, base - h + 14, W, h - 14); }
    const full = Math.min(N, Math.floor(e + 1e-9)), part = full < N && (e - full >= .1 || !full); for (let i = N - 1; i >= 0; i--) if (i < full || i === full && part) { const h = x.tall ? 236 : 208, s = h / 286, px = x0 + i * sw + sw / 2 + (i === N - 1 ? 22 : 10), py = base - rise * (i + 1) + 3; g.save(); g.globalAlpha = i < full ? 1 : .38; g.translate(px, py); g.scale(-1, 1); g.drawImage(got.b_elephant, -198 * s, -360 * s, 420 * s, 420 * s); g.restore(); }
    let y = put(g, t('ca_up', { w: t('wn_' + o.who) }), 52, x.t, { s: 62, w: 700, max: 976, lines: 2, lh: 1.12 }).y; plate(g, big, 48, y + 8, { s: x.tall ? 170 : 132, pad: 34, h: x.tall ? 222 : 170, w: 820, max: x.tall ? 984 : 760, bg: NAVY, c: GOLD });
    g.fillStyle = '#fff'; g.fillRect(0, base, W, 190); [['b_can', o.cans, 'ca_cans'], ['b_gas', o.gas, 'ca_gas'], ['b_bag', o.bags, 'ca_bags']].forEach(([p, n, w], i) => { const X = 40 + i * 340; stand(g, p, X + 44, base + 116, 104); g.font = F(62, 820); g.fillStyle = NAVY; g.fillText(n, X + 100, base + 64); put(g, t(w), X + 100, base + 70, { s: 27, w: 620, max: 220, lines: 2, lh: 1.1, c: '#475C75' }); });
    put(g, t('ca_sum', { k: inr(c.kg).slice(1), y: o.years }), W / 2, base + 134, { s: 32, w: 660, max: 1010, al: 'center', c: '#24405F' });
  }
};

/* ---------- a board like the ones in old Pune houses ---------- */
const BOARDS = 10;
KIND.paati = {
  def: () => ({ n: (mem.paati || 0) % BOARDS }), read: d => { const v = nums(d, [0, BOARDS - 1]); return v && { n: v[0] }; }, write: o => String(o.n), names: o => [o.n > 7 ? 'p_tech' : 'c_ajoba_d', 'c_aaji_d'], keep: o => keep({ paati: o.n }),
  form: o => `<button class="b pale" data-do="mk" data-id="n" data-v="${(o.n + 1) % BOARDS}">${ic('turn')}${t('pa_next')}</button><div class="dots">${Array.from({ length: BOARDS }, (_, i) => `<i${i === o.n ? ' class="on"' : ''}></i>`).join('')}</div>`,
  call: () => t('pa_call'), text: () => t('tx_paati'),
  draw(g, x, o) {
    fill(g, x, '#2A7F86', '#1E646B'); let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .045})`; const s = 4 + rnd() * 46; g.fillRect(rnd() * W, rnd() * x.b, s, 2 + rnd() * 5); }
    g.fillStyle = '#7B4A2B'; g.fillRect(0, x.b - 74, W, 74); g.fillStyle = '#94603C'; g.fillRect(0, x.b - 74, W, 9);
    const bx = 70, by = x.t + (x.tall ? 70 : 10), bw = W - 140, bh = x.tall ? 860 : 730; g.save(); g.translate(W / 2, by + bh / 2); g.rotate(-.012); g.translate(-W / 2, -by - bh / 2);
    g.save(); g.shadowColor = 'rgba(0,20,26,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 22; rr(g, bx, by, bw, bh, 26, '#FFE07A'); g.restore(); g.fillStyle = grad(g, by, by + bh, '#FFF0AE', '#FFD95E'); g.beginPath(); g.roundRect(bx, by, bw, bh, 26); g.fill(); rr(g, bx + 20, by + 20, bw - 40, bh - 40, 14, null, '#A9201A', 12); rr(g, bx + 38, by + 38, bw - 76, bh - 76, 8, null, '#A9201A', 3);
    for (const [a, b] of [[34, 34], [bw - 34, 34], [34, bh - 34], [bw - 34, bh - 34]]) { g.fillStyle = '#6B7785'; g.beginPath(); g.arc(bx + a, by + b, 13, 0, 7); g.fill(); g.strokeStyle = '#D5DCE4'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx + a - 7, by + b - 4); g.lineTo(bx + a + 7, by + b + 4); g.stroke(); }
    put(g, t('pa_' + o.n), W / 2, by + (bh - 90) / 2 + 12, { s: x.tall ? 98 : 88, w: 800, max: bw - 150, lines: 7, lh: 1.2, al: 'center', c: '#3A0F06', va: 'mid', min: 48 }); put(g, '— ' + t('pa_by'), bx + bw - 74, by + bh - 116, { s: 42, w: 700, max: 700, al: 'right', c: '#A9201A' }); g.restore();
    const h = x.tall ? 470 : 300; shade(g, 250, x.b - 34, 210, 46, .4); shade(g, 860, x.b - 34, 210, 46, .4); stand(g, 'c_aaji_d', 250, x.b + h * .03, h); stand(g, o.n > 7 ? 'p_tech' : 'c_ajoba_d', 860, x.b + h * .01, h);
  }
};

/* ---------- one ride costs less than tea ---------- */
KIND.ride = {
  def: () => { const o = { rides: 4, years: 20, flats: soc() ? flatsOf(S.lift) - S.lift.free : 20 }; o.p = ridePrice(o); return o; }, read: d => { const v = nums(d, [1, 100000], [1, 200], [1, 40], [20, 20]); return v && { p: v[0], flats: v[1], rides: v[2], years: v[3] }; }, write: o => [o.p, o.flats, o.rides, o.years].join('.'), names: () => ['b_chai', 'cab6'],
  form: o => card(row('flats', 'nt_3', o.flats, 1, 120) + row('rides', 'ri_q', o.rides, 1, 40)), change: o => { o.p = ridePrice(o); }, call: () => t('see_price'), text: () => t('tx_any'),
  draw(g, x, o) {
    fill(g, x, '#0F5E63', '#1E8A86', '#5FB8A6'); const m = x.tall ? 120 : 0; g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(820, x.b - 360 - m, 170 + i * 74, 0, 7); g.fill(); }
    g.fillStyle = '#7B4A2B'; g.fillRect(0, x.b - 150, W, 150); g.fillStyle = '#9A6540'; g.fillRect(0, x.b - 150, W, 16); shade(g, 806, x.b - 96, 460, 70, .45); stand(g, 'b_chai', 806, x.b - 84 + 44, x.tall ? 860 : 640);
    let y = put(g, t('ri_t'), 52, x.t, { s: 76, w: 740, max: 976, c: '#fff' }).y; const v = '₹' + (o.p / 100).toFixed(2).replace(/\.00$/, ''); y = put(g, v, 44, y + 4, { s: x.tall ? 300 : 236, w: 820, max: 640, c: GOLD, lh: 1.02 }).y; if (o.p < 1000) put(g, t('ri_s'), 52, y + 14, { s: 62, w: 740, max: 520, lines: 3, c: '#fff', lh: 1.14 });
    rr(g, 40, x.b - 262, 640, 214, 26, 'rgba(255,253,247,.96)'); put(g, t(o.flats > 1 ? 'ri_how' : 'ri_how1', { n: o.flats, y: o.years, r: o.rides }), 66, x.b - 155, { s: 33, w: 600, max: 590, lines: 5, c: INK, va: 'mid', lh: 1.2 });
  }
};
/* the lift that is chosen, or for a single house a usual society lift: ground + 5, 6 people */
function ridePrice(o) { const l = soc() ? S.lift : { ...LIFT, for: 'soc', stops: 6, shaft: 'no', bld: 'old' }; return Math.max(1, Math.ceil(perRide({ share: shares(quote(l, {}).total, o.flats).each, service: withGst(B().amc, B().gst), flats: o.flats, rides: o.rides, years: o.years }) * 100)); }

/* ---------- names on the buttons ---------- */
const NAMES = 12;
KIND.button = {
  def: () => ({ b: mem.btn && mem.btn.length ? mem.btn.slice() : [10, 4, 3, 2, 0] }), read: d => { const p = String(d).split('.').map(s => int(s, 0, NAMES - 1)); return p.length >= 2 && p.length <= 7 && !p.some(Number.isNaN) ? { b: p } : null; }, write: o => o.b.join('.'), names: () => ['c_me_w', 'c_aaji_w'], keep: o => keep({ btn: o.b }),
  form: o => `<p class="mut sm" style="text-align:center;margin-bottom:8px">${t('bu_q')}</p>` + card(row('len', 'fw_q', o.b.length, 2, 7) + o.b.map((n, i) => `<label class="f" style="margin-top:8px"><span class="sr">${i + 1}</span><select data-mk="b${i}">${Array.from({ length: NAMES }, (_, k) => `<option value="${k}"${k === n ? ' selected' : ''}>${t('bt_' + k)}</option>`).join('')}</select></label>`).join('')),
  set(o, k, v) { if (k === 'len') { while (o.b.length > v) o.b.splice(1, 1); while (o.b.length < v) o.b.splice(1, 0, [5, 6, 7, 11, 8].find(n => !o.b.includes(n)) ?? 5); } else if (/^b\d$/.test(k)) o.b[+k[1]] = +v; },
  tap(o, x, y, box) { const g = panel(o, box), i = Math.floor((y - g.y) / g.h); if (x > g.x && x < g.x + g.w && i >= 0 && i < o.b.length) { o.b[i] = (o.b[i] + 1) % NAMES; return true; } },
  call: () => t('bu_s'), text: () => t('tx_any'),
  draw(g, x, o) {
    fill(g, x, '#E7A56A', '#C97B3F'); g.fillStyle = 'rgba(90,40,10,.16)'; for (let i = 0; i < 30; i++) g.fillRect(i * 38, 0, 10, x.b);
    put(g, t('bu_t'), W / 2, x.t - 6, { s: 74, max: 990, al: 'center', c: '#2B1203' }); const p = panel(o, x);
    g.save(); g.shadowColor = 'rgba(50,18,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 20; rr(g, p.x, p.y - 100, p.w, p.h * o.b.length + 128, 34, '#DDE3EA'); g.restore(); g.fillStyle = grad(g, p.y - 100, p.y + p.h * o.b.length, '#F3F6F9', '#BFC8D3', '#E4E9EF'); g.beginPath(); g.roundRect(p.x, p.y - 100, p.w, p.h * o.b.length + 128, 34); g.fill(); rr(g, p.x + 12, p.y - 88, p.w - 24, p.h * o.b.length + 104, 26, null, 'rgba(255,255,255,.9)', 4);
    rr(g, p.x + p.w / 2 - 90, p.y - 74, 180, 62, 14, '#10161F'); g.fillStyle = '#FFB340'; g.beginPath(); g.moveTo(p.x + p.w / 2, p.y - 62); g.lineTo(p.x + p.w / 2 + 26, p.y - 26); g.lineTo(p.x + p.w / 2 - 26, p.y - 26); g.fill();
    o.b.forEach((n, i) => { const cy = p.y + p.h * (i + .5), r = Math.min(46, p.h * .36); g.fillStyle = '#8C97A5'; g.beginPath(); g.arc(p.x + 82, cy + 3, r + 7, 0, 7); g.fill(); g.fillStyle = i ? '#F9FBFD' : '#FFD777'; g.beginPath(); g.arc(p.x + 82, cy, r, 0, 7); g.fill(); g.strokeStyle = i ? '#1D6FD8' : '#E08A00'; g.lineWidth = 7; g.beginPath(); g.arc(p.x + 82, cy, r - 6, 0, 7); g.stroke(); g.fillStyle = NAVY; g.beginPath(); const u = i < o.b.length / 2 ? -1 : 1; g.moveTo(p.x + 82, cy + u * r * .42); g.lineTo(p.x + 82 + r * .36, cy - u * r * .22); g.lineTo(p.x + 82 - r * .36, cy - u * r * .22); g.fill(); put(g, t('bt_' + n), p.x + 156, cy + 2, { s: Math.min(66, p.h * .56), w: 760, max: p.w - 180, c: '#122238', va: 'mid' }); });
    const h = x.tall ? 560 : 430; shade(g, 846, x.b - 14, 300, 50, .35); stand(g, 'c_me_w', 850, x.b + h * .06, h);
  }
};
const panel = (o, x) => { const top = x.t + 222, room = x.b - 60 - top; return { x: 60, w: 610, y: top, h: Math.min(x.tall ? 176 : 132, room / o.b.length) }; };

/* ---------- a child's drawing on the cabin wall. The photo never leaves the phone ---------- */
let photo = null;
KIND.draw = {
  def: () => ({}), read: () => null, write: () => '', names: () => ['c_better'], call: () => t('see_price'), text: () => t('tx_any'),
  form: () => `<label class="b pale">${ic('cam')}${t('dr_b')}<input type="file" accept="image/*" data-pic="draw" class="sr"></label><p class="mut sm" style="margin-top:8px">${t('dr_s')}</p>`,
  async file(f) { photo = await createImageBitmap(f); },
  draw(g, x) {
    const k = W / 478, i = got.c_better; g.drawImage(i, 270, 0, 478, Math.min(804, x.b / k), 0, 0, W, Math.min(804 * k, x.b));
    const cx = 496, cy = x.tall ? 760 : 650, w = 480, ph = photo ? Math.max(300, Math.min(620, w * photo.height / photo.width)) : 372; g.save(); g.translate(cx, cy); g.rotate(-.03); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#fff'; g.fillRect(-w / 2 - 20, -ph / 2 - 20, w + 40, ph + 40); g.restore();
    if (photo) { const s = Math.max(w / photo.width, ph / photo.height); g.drawImage(photo, (photo.width - w / s) / 2, (photo.height - ph / s) / 2, w / s, ph / s, -w / 2, -ph / 2, w, ph); } else crayon(g, -w / 2, -ph / 2, w, ph);
    for (const a of [-1, 1]) { g.fillStyle = '#C8342B'; g.beginPath(); g.arc(a * (w / 2 - 6), -ph / 2 - 4, 13, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(a * (w / 2 - 6) - 4, -ph / 2 - 8, 4, 0, 7); g.fill(); } g.restore();
    rr(g, 40, x.t - 8, W - 80, 124, 30, 'rgba(255,253,247,.96)'); put(g, t('dr_t'), W / 2, x.t + 54, { s: 70, max: 930, al: 'center', va: 'mid' }); plate(g, photo ? t('dr_by') : t('dr_e'), W / 2, x.b - 100, { s: 38, al: 'center', bg: 'rgba(10,33,66,.9)', c: '#fff', max: 1000 });
  }
};
/* an example in crayon: a house, a lift, the sun, a family */
function crayon(g, x, y, w, h) {
  let s = 3; const j = a => ((s = s * 16807 % 2147483647) / 2147483647 - .5) * a, ln = (c, lw, ...p) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; for (let q = 0; q < 2; q++) { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * w + j(7), y + b * h + j(7))); g.stroke(); } };
  g.fillStyle = '#FFFEF9'; g.fillRect(x, y, w, h); for (let i = 0; i < 9; i++) ln('#7CC06A', 9, [.02 + i * .11, .97], [.07 + i * .11, .87]);
  ln('#E0602B', 10, [.14, .9], [.14, .34], [.56, .34], [.56, .9], [.14, .9]); ln('#C8342B', 11, [.09, .36], [.35, .12], [.61, .36]); ln('#2A6FD0', 9, [.36, .9], [.36, .36]); ln('#2A6FD0', 9, [.4, .62], [.52, .62], [.52, .84], [.4, .84], [.4, .62]); ln('#8E3FB0', 7, [.46, .36], [.46, .62]); ln('#E0A800', 8, [.19, .44], [.29, .44], [.29, .56], [.19, .56], [.19, .44]); ln('#E0A800', 8, [.19, .66], [.29, .66], [.29, .78], [.19, .78], [.19, .66]);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4.5; ln('#F5A300', 8, [.86 + Math.cos(a) * .07, .18 + Math.sin(a) * .09], [.86 + Math.cos(a) * .12, .18 + Math.sin(a) * .15]); } g.fillStyle = '#FFC23D'; g.beginPath(); g.arc(x + .86 * w, y + .18 * h, w * .05, 0, 7); g.fill();
  [['#D6336C', .69, .2], ['#1C7F4A', .8, .24], ['#2A6FD0', .91, .15]].forEach(([c, a, k]) => { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.arc(x + a * w, y + (.9 - k - .09) * h, w * .03, 0, 7); g.stroke(); ln(c, 7, [a, .9 - k - .02], [a, .78]); ln(c, 7, [a - .035, .9], [a, .78], [a + .035, .9]); ln(c, 7, [a - .045, .74 - k / 4], [a + .045, .74 - k / 4]); });
}

/* ---------- the stairs retire ---------- */
KIND.farewell = {
  def: () => ({ floors: homeFloor(), years: S.stair.years }), read: d => { const v = nums(d, [1, 20], [1, 99]); return v && { floors: v[0], years: v[1] }; }, write: o => o.floors + '.' + o.years, names: () => ['d_toran', 't_medal', 'c_aaji_w', 'c_ajoba_w'],
  form: o => card(row('floors', 'fw_q', o.floors, 1, 20) + row('years', 's_years', o.years, 1, 99)), call: () => t('see_price'), text: () => t('tx_any'),
  draw(g, x, o) {
    fill(g, x, '#8E1F2C', '#6B1220'); g.fillStyle = 'rgba(255,194,61,.10)'; for (let i = 0; i < 14; i++) for (let k = 0; k < 24; k++) { g.beginPath(); g.arc(40 + i * 80 + (k % 2) * 40, 40 + k * 70, 7, 0, 7); g.fill(); }
    const by = x.t + (x.tall ? 40 : -6), bh = x.b - by - 36, bx = 46, bw = W - 92; g.save(); g.shadowColor = 'rgba(40,0,6,.6)'; g.shadowBlur = 36; g.shadowOffsetY = 16; rr(g, bx, by, bw, bh, 22, '#FFF9E8'); g.restore(); rr(g, bx + 18, by + 18, bw - 36, bh - 36, 14, null, '#C8922B', 9); rr(g, bx + 34, by + 34, bw - 68, bh - 68, 8, null, '#C8922B', 3);
    const tw = bw - 20, th = tw * 346 / 810; g.drawImage(got.d_toran, 0, 0, 810, 200, bx + 10, by - 18, tw, th * 200 / 346);
    let y = by + (x.tall ? 230 : 172); y = put(g, t('fw_h'), W / 2, y, { s: 64, w: 760, max: bw - 130, al: 'center', c: '#8E1F2C', lines: 2 }).y; y = put(g, t('fw_1'), W / 2, y - 4, { s: x.tall ? 190 : 156, w: 820, max: bw - 130, al: 'center', lh: 1.08 }).y;
    y = put(g, t('fw_2', { n: o.floors, y: o.years }), W / 2, y + 8, { s: 50, w: 680, max: bw - 130, lines: 3, al: 'center', c: INK }).y; y = put(g, t('fw_3'), W / 2, y + 16, { s: 44, w: 620, max: bw - 130, lines: 3, al: 'center', c: '#5A3B12' }).y;
    const fb = by + bh - 58; stand(g, 't_medal', W / 2, fb - 44, x.tall ? 330 : 214); put(g, t('fw_4'), W / 2, fb - 46, { s: 36, w: 700, max: 620, al: 'center', c: '#8E1F2C' }); const h = x.tall ? 470 : 310; stand(g, 'c_aaji_w', 176, by + bh - 34, h); g.save(); g.translate(W, 0); g.scale(-1, 1); stand(g, 'c_ajoba_w', 176, by + bh - 34, h); g.restore();
  }
};

/* ---------- festivals ---------- */
KIND.fest = {
  def: () => ({ k: (festNow(dayOf(Date.now())) || FEST[1]).k }), read: d => FEST.some(f => f.k === d) ? { k: d } : null, write: o => o.k, names: o => { const f = FEST.find(q => q.k === o.k); return [f.th, 'b_kite', 'b_diya', 'd_toran', ...f.who.map(w => `c_${w}_w`)]; },
  form: o => chips('k', FEST.map(f => [f.k, `<span style="font-size:14.500px">${t('fg_' + f.k)}</span>`]), o.k), call: () => t('see_price'), text: o => t('fg_' + o.k),
  draw(g, x, o) {
    const f = FEST.find(q => q.k === o.k), light = ['sank', 'gudi'].includes(f.k); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; fill(g, x, ...f.sky);
    if (f.night) { for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,240,200,${.25 + rnd() * .6})`; g.beginPath(); g.arc(rnd() * W, rnd() * x.b * .7, 1 + rnd() * 3, 0, 7); g.fill(); } for (const [a, b, c, r] of [[190, .43, '#FFC23D', 120], [900, .36, '#FF7D6B', 140], [560, .52, '#7FE0D0', 95]]) for (let i = 0; i < 18; i++) { const q = i * Math.PI / 9; g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + Math.cos(q) * r * .35, x.b * b + Math.sin(q) * r * .35); g.lineTo(a + Math.cos(q) * r, x.b * b + Math.sin(q) * r); g.stroke(); } }
    if (f.kites) for (const [a, b, h, q] of [[150, .42, 170, -.3], [930, .34, 230, .2], [640, .47, 130, .5], [360, .56, 110, -.1]]) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, x.b * b); g.quadraticCurveTo(a - 30, x.b * .75, 520, x.b); g.stroke(); stand(g, 'b_kite', a, x.b * b + h / 2, h, q); }
    if (f.toran) g.drawImage(got.d_toran, 0, 0, 810, 200, -30, x.tall ? 96 : -30, W + 60, (W + 60) * 200 / 810);
    const y0 = f.toran ? x.t + (x.tall ? 200 : 176) : x.t; let y = put(g, t('fg_' + o.k), W / 2, y0, { s: 58, w: 700, max: 980, al: 'center', c: light ? NAVY : '#FFE3A3' }).y; put(g, t('fe_' + o.k), W / 2, y + 6, { s: x.tall ? 98 : 86, w: 820, max: 980, lines: 3, al: 'center', c: light ? NAVY : '#fff', lh: 1.14 });
    const h = x.tall ? 640 : 460; g.fillStyle = 'rgba(8,20,48,.14)'; g.fillRect(0, x.b - 60, W, 60); shade(g, 210, x.b - 16, 250, 44, .35); shade(g, 870, x.b - 16, 250, 44, .35); stand(g, `c_${f.who[0]}_w`, 210, x.b + h * .06, h); stand(g, `c_${f.who[1]}_w`, 880, x.b + h * .06, h); const th = f.th === 'b_gudi' ? h * 1.12 : f.th === 'cab4' ? h * .86 : h * .8; stand(g, f.th, W / 2, x.b + (f.th === 'b_gudi' || f.th === 'cab4' ? 6 : th * .16), th); if (f.lamps) for (const a of [390, 690]) stand(g, 'b_diya', a, x.b + 26, 170);
  }
};

/* ---------- my cabin, my price ---------- */
KIND.lift = {
  def: () => ({ l: { ...S.lift }, n: B() ? quote().total : 0, on: Object.keys(S.deals).filter(k => S.deals[k]).length }), read: d => { const [a, n, on] = String(d).split('~'), l = unpack(a), v = int(n || '', 1e4, 5e8), o = int(on || '0', 0, 3); return l && v && !Number.isNaN(o) ? { l, n: v, on: o } : null; }, write: o => `${pack(o.l)}~${o.n}~${o.on}`, names: o => ['c_' + o.l.cabin, 'cab' + (o.l.cap > 6 ? 8 : o.l.cap)],
  form: () => '', call: () => t('li_c'), text: o => t('tx_lift', { g: gplus(o.l.stops), a: L(o.n) }),
  draw(g, x, o) {
    const i = got['c_' + o.l.cabin], ih = x.tall ? 1010 : 700, k = Math.max(W / 1000, ih / 804), sw = W / k, sh = ih / k; g.drawImage(i, (1000 - sw) / 2 + (x.tall ? 10 : 0), 0, sw, sh, 0, 0, W, ih); g.fillStyle = grad(g, 0, x.t + 130, 'rgba(8,20,44,.72)', 'rgba(8,20,44,0)'); g.fillRect(0, 0, W, x.t + 130); put(g, t('li_t'), 52, x.t - 6, { s: 82, max: 960, c: '#fff' });
    rr(g, 0, ih - 46, W, x.b - ih + 90, 46, '#fff'); let y = ih - 14; const soc1 = o.l.for === 'soc', n = flatsOf(o.l);
    let X = 52; for (const w of [gplus(o.l.stops), t('ppl', { n: o.l.cap }), t('c_' + o.l.cabin)]) X += plate(g, w, X, y, { s: 40, h: 70, bg: '#E3EDFA', c: NAVY, max: 420 }) + 14;
    y = put(g, soc1 ? inr(shares(o.n, n, o.l.free).each) : inr(o.n), 48, y + 80, { s: x.tall ? 176 : 150, w: 820, max: 980, lh: 1.08 }).y; put(g, soc1 ? t('each') + ' · ' + t('all_n', { a: L(o.n), n }) : t('fitted'), 52, y - 4, { s: 44, w: 620, max: 980, lines: 2, c: '#475C75' });
  }
};

/* ---------- the door I want: half open, somebody inside. The link opens the door that moves ---------- */
KIND.doors = {
  def: () => ({ s: doorOf(S.lift) }), read: d => okDoor(d) ? { s: d } : null, write: o => o.s, names: o => [{ c: 'c_aai_w', t: 'c_baba_w', h: 'c_ajoba_w', q: 'c_aaji_w', w: 'c_me_w', m: 'c_baba_w' }[o.s[0]]],
  form: () => `<button class="b line" data-do="go" data-v="doors">${img('t_door', '', 'width="34"')}${t('dr_other')}</button>`, call: () => t('dr_cc'), text: o => { const d = doorWords(o.s, lang); return t('dr_tx', { w: d.name, m: d.metal, g: d.glass }); },
  draw(g, x, o) {
    /* the words are written twice: first to know where they end, then again over the wall. So the sign over the door always stands free */
    const d = doorWords(o.s, lang), T = x.tall; g.fillStyle = '#FBF3E4'; g.fillRect(0, 0, W, x.H);
    const words = () => { let y = put(g, t('dr_ct'), 52, x.t, { s: 60, w: 700, max: 976 }).y; y = put(g, d.name, 52, y - 4, { s: T ? 104 : 88, w: 820, max: 976, lines: 2, lh: 1.08, c: '#0B3A78' }).y + 12;
    let X = 48; for (const w of [d.metal, d.glass]) { const s = 40; g.font = F(s, 760); const need = Math.min(976, g.measureText(w).width + 52); if (X > 48 && X + need > 1032) { X = 48; y += 84; } X += plate(g, w, X, y, { s, h: 72, bg: X === 48 ? NAVY : GOLD, c: X === 48 ? '#fff' : '#1B1400', max: 984 }) + 14; } return y + 72; };
    const y0 = words(), h = (x.b - y0 - 40) / .829; doorPic(g, [-200, x.b - 14 - .915 * h, W + 400, h], o.s, WAY[o.s[0]].n ? .58 : .8, { who: KIND.doors.names(o) }); words();
  }
};

/* ---------- a neighbour gets a lift too ---------- */
KIND.near = {
  def: () => ({ c: '', p: 6 }), read: () => null, write: o => o.c, names: () => ['h0', 'h1', 'h2', 'h3', 'h5', 'hroof', 'hfoot', 'cab6', 'cab4', 'hills', 't_deal'], form: () => '', call: () => t('nr_c'), text: o => t('tx_near', { p: o.p }),
  draw(g, x, o) { fill(g, x, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.drawImage(got.hills, -200, x.b - 380, 1500, 500); const y = put(g, t('nr_t'), 52, x.t, { s: 88, max: 976, lines: 2, lh: 1.12 }).y; plate(g, t('less', { a: o.p + '%' }), 48, y + 12, { s: 92, h: 128, pad: 30, w: 820 }); const u = x.tall ? 170 : 126; house(g, 40, x.b - 16, u, [0, 1, 2], 2, 'cab6'); house(g, 560, x.b - 16, u, [0, 5, 3], 0, 'cab4', .55); }
};
/* the house of the first page, drawn on a card: floors from below, the cabin on floor at */
export function house(g, x, base, u, rooms, at, cab = 'cab6', dim = 0) {
  const w = u * 3.5, fh = w * 217 / 760, top = base - fh * rooms.length; g.drawImage(got.hfoot, x, base - 3, w, w * 43 / 760); rooms.forEach((r, i) => { g.drawImage(got['h' + r], x, base - fh * (i + 1), w, fh + 1); if (dim && i !== at) { g.fillStyle = `rgba(10,24,60,${dim * .5})`; g.fillRect(x + w * .3474, base - fh * (i + 1) + 4, w * .61, fh - 8); } }); g.drawImage(got.hroof, x, top - w * 252 / 760 + 1, w, w * 252 / 760); letters(g, x + w * 72 / 760, top - w * 130 / 760, w * .42 / 760, '#fff');
  const cw = w * .303, ch = cw * 390 / 318; g.drawImage(got[cab], x + w * .049, base - fh * at - ch - u * .01, cw, ch); return { top, fh, w };
}

/* ---------- our lift has reached my floor ---------- */
export const PHASE = f => f >= 10 ? 'done' : f >= 7 ? 'motor' : f >= 6 ? 'doors' : f >= 5 ? 'rails' : '0';
KIND.floor = {
  def: () => ({ c: '', at: 4, stops: 4, my: 3 }), read: () => null, write: o => o.c, names: () => ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'hroof', 'hfoot', 'hills', 'cab6', 'c_me_w'], call: o => t('fl_c', { a: Math.max(0, Math.min(10, o.at)) }), text: () => t('tx_follow'), form: o => card(row('my', 'fb_q', o.my, 0, o.stops - 1)),
  draw(g, x, o) {
    fill(g, x, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.drawImage(got.hills, -200, x.b - 380, 1500, 500); const n = o.stops, u = Math.min(x.tall ? 200 : 168, (x.b - x.t - (x.tall ? 420 : 300)) / (n + 1.3)), rooms = Array.from({ length: n }, (_, i) => [0, 1, 2, 3, 4, 5, 6, 7, 2, 5][i]), h = house(g, 60, x.b - 14, u, rooms, o.my, 'cab6', .7);
    const my = x.b - 14 - h.fh * (o.my + .5); g.strokeStyle = GOLD; g.lineWidth = 9; g.beginPath(); g.roundRect(60 + h.w * .02, x.b - 14 - h.fh * (o.my + 1), h.w * .96, h.fh, 12); g.stroke(); plate(g, o.my ? t('sp_f', { n: o.my }) : t('bt_0'), Math.min(W - 330, 60 + h.w + 26), my - 44, { s: 50, h: 88, max: 300 });
    put(g, t('fb_' + PHASE(o.at)), 52, x.t, { s: x.tall ? 98 : 84, max: 976, lines: 3, lh: 1.12 }); const q = x.tall ? 500 : 340; if (60 + h.w < 720) { shade(g, 900, x.b - 12, 230, 40, .3); stand(g, 'c_me_w', 900, x.b + q * .06, q); }
  }
};
KIND.done = {
  def: () => ({ c: '', stops: 4 }), read: () => null, write: o => o.c, names: () => ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'hroof', 'hfoot', 'hills', 'cab8', 't_key', 'c_aaji_w', 'c_ajoba_w'], call: () => t('see_price'), text: () => t('hf_2'), form: () => '',
  draw(g, x, o) {
    fill(g, x, '#58B2F1', '#BDE4FC', '#FFEFD6'); g.drawImage(got.hills, -200, x.b - 380, 1500, 500); let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; put(g, t('hf_2'), 52, x.t, { s: x.tall ? 130 : 112, max: 700, lines: 2, lh: 1.08 }); stand(g, 't_key', 890, x.t + (x.tall ? 330 : 270), x.tall ? 340 : 280, .15);
    const u = Math.min(x.tall ? 200 : 150, (x.b - x.t - (x.tall ? 460 : 330)) / (o.stops + 1.3)); house(g, 270, x.b - 14, u, Array.from({ length: o.stops }, (_, i) => [0, 1, 2, 3, 4, 5, 6, 7, 2, 5][i]), o.stops - 1, 'cab8'); for (let i = 0; i < 90; i++) { g.save(); g.translate(rnd() * W, x.t + 250 + rnd() * (x.b - x.t - 330)); g.rotate(rnd() * 6); g.fillStyle = ['#FFC23D', '#E8452C', '#1D9A6C', '#1D6FD8', '#D94F9A'][i % 5]; g.fillRect(-9, -5, 18, 10); g.restore(); }
    const h = x.tall ? 460 : 330; stand(g, 'c_aaji_w', 150, x.b + h * .06, h); stand(g, 'c_ajoba_w', 930, x.b + h * .06, h);
  }
};

/* ---------- one question for all: the answers so far ---------- */
KIND.poll = {
  def: () => ({ q: 'ground', r: null }), read: () => null, write: o => o.q === 'ground' ? '' : o.q, names: () => ['h0', 'h1', 'h2', 'h3', 'hroof', 'hfoot', 'hills', 'cab6', 't_help'], call: () => t('q_s').split('.')[0] + '.', text: o => t(ASK[o.q].tx), form: () => '',
  draw(g, x, o) {
    fill(g, x, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.drawImage(got.hills, -200, x.b - 380, 1500, 500); const a = ASK[o.q], r = o.r || {}, all = a.a.reduce((q, [k]) => q + (r[k] || 0), 0); let y = put(g, t(a.w), 52, x.t, { s: x.tall ? 104 : 90, max: 976, lines: 3, lh: 1.12 }).y + 20;
    house(g, 560, x.b - 14, x.tall ? 146 : 112, [0, 1, 2, 3], 2); a.a.forEach(([k, w]) => { const p = all ? (r[k] || 0) / all : 0; rr(g, 48, y, 560, 116, 28, 'rgba(255,255,255,.95)'); if (all) { g.save(); g.beginPath(); g.roundRect(48, y, 560, 116, 28); g.clip(); g.fillStyle = '#FFE09A'; g.fillRect(48, y, 560 * p, 116); g.restore(); } put(g, t(w), 78, y + 58, { s: 46, w: 720, max: all ? 380 : 500, va: 'mid', lines: 2, lh: 1.05 }); if (all) put(g, Math.round(p * 100) + '%', 586, y + 58, { s: 52, w: 820, al: 'right', va: 'mid', max: 160 }); y += 134; });
  }
};

/* ---------- the page that makes a card ---------- */
const M = { kind: '', o: null, tall: false, file: null, pics: null, make: null, turn: 0, got: false };
const boxOf = () => shape(M.tall), urlOf = () => link(M.kind, KIND[M.kind].write(M.o));
export const A4 = { W: 1240, H: 1754 };
export function drawCard(cv, kind, o, tall, url = link(kind, KIND[kind].write(o)), page = 0) {
  cardNow.kind = kind; const K = KIND[kind], x = shape(tall); if (K.a4) { const z = K.z || 1, g = cv.getContext('2d'); cv.width = Math.round(A4.W * z); cv.height = Math.round(A4.H * z); g.setTransform(cv.width / A4.W, 0, 0, cv.height / A4.H, 0, 0); return K.draw(g, A4, o, page, url); }
  cv.width = W; cv.height = x.H; const g = cv.getContext('2d'); K.draw(g, x, o); foot(g, x, K.call(o), url);
}
/* the card is drawn at once. The files for sending come after it: one page right away, many pages when the finger rests, or at the latest when "send" is pressed */
const stale = () => { clearTimeout(M.later); M.file = M.pics = M.make = null; };
async function paint() {
  const my = ++M.turn, K = KIND[M.kind], cv = $('#cv'); if (!K || !cv) return; stale();
  try { await ready(K.names(M.o), '₹0A'); } catch (e) { if (my === M.turn && $('#cv')) $('#cv').setAttribute('aria-label', t('e_offline')); throw e; }
  if (my !== M.turn || $('#cv') !== cv) return; const { kind, tall, o } = M, n = K.pages ? K.pages(o) : 1, now = K.page ? K.page(o) : 0, url = urlOf(); drawCard(cv, kind, o, tall, url, now); cv.setAttribute('aria-label', K.text(o));
  const make = async () => {
    const all = []; for (let i = 0; i < n; i++) { if (my !== M.turn) return; let c = cv; if (i !== now) { c = document.createElement('canvas'); drawCard(c, kind, o, false, url, i); } all.push(await toFile(c, `AIEC-lift-${kind}${i ? '-' + (i + 1) : ''}.jpg`)); if (i !== now) c.width = c.height = 1; }
    const f = K.pdf ? [await (await import('./pdf.js')).pdf(all, url, K.pdf(o))] : all; if (my === M.turn) { M.pics = all; M.file = f; }
  };
  let made = null; M.make = () => made || (made = make().catch(e => { made = null; throw e; })); if (n === 1 && !K.pdf) await M.make(); else M.later = setTimeout(() => M.make && M.make().catch(() => {}), 700);
}
/* the files of what is on the page now */
const files = async () => { for (let i = 0; i < 4 && !M.file; i++) { if (!M.make) await paint(); if (M.make) await M.make(); } if (!M.file) throw new Error('files'); return M.file; };
const wantBook = k => ['lift', 'ride', 'sqft', 'quo'].includes(k), made = () => { const K = KIND[M.kind]; if (K.made) K.made(M.o); };
/* with many tabs the chosen one may stand outside the phone */
const tabSeen = () => { const l = $('#tabs'), b = l && $('[aria-pressed=true]', l); if (b) l.scrollLeft = b.offsetLeft - l.offsetLeft - (l.clientWidth - b.offsetWidth) / 2; };
PAGES.make = {
  help: k => ({ lift: 'liftcard', doors: 'doorcard', poll: 'pollcard', quo: asking() ? 'quocard_ask' : 'quocard', quiz: 'quizcard', guess: 'guesscard', legal: 'legalcard' })[k] || k,
  html(k, d) {
    const K = KIND[k], first = K ? K.need && K.need(d) : ''; if (!K || first) { queueMicrotask(() => swap(first || '')); return wait(); } if (wantBook(k) && !B()) return wait(); if (K.shut && K.shut()) return K.shut();
    if (M.kind !== k || !M.o || d || M.got || S.give && S.give.kind === k || K.anew) { M.kind = k; M.o = d && K.read(d) || S.give && S.give.kind === k && { ...K.def(), ...S.give.o } || K.def(); M.got = false; } S.give = null; if (K.priced && !M.o.tot) K.priced(M.o);
    return `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:0"><div class="cardpic${K.a4 ? ' a4' : M.tall ? ' tall' : ''}"><canvas id="cv" width="1080" height="${M.tall ? 1920 : 1350}" role="img" data-do="tapcard"></canvas></div>${K.a4 ? '' : `<div class="seg small">${[['0', 'wide'], ['1', 'tall']].map(([v, w]) => `<button data-do="tall" data-v="${v}" aria-pressed="${M.tall === (v === '1')}">${t(w)}</button>`).join('')}</div>`}</div></div>${K.tabs ? `<div class="tabs" id="tabs">${K.tabs(M.o)}</div>` : ''}<div class="pad" id="form">${K.form(M.o)}</div>${K.climb ? `<div class="pad" id="all" style="padding-top:0"></div>` : ''}${K.more ? `<div class="pad" id="more" style="padding-top:0">${K.more(M.o)}</div>` : ''}<div class="dock${K.a4 ? ' duo' : ''}">${K.a4 ? `<button class="b line" data-do="printcard">${t('print')}</button>` : ''}${waB('sendcard', t(K.pdf ? 'send_pdf' : 'send'))}</div>`;
  },
  after() { const K = KIND[M.kind]; if (K) { if (K.climb) allUp(); if (K.after) K.after(M.o); tabSeen(); return paint(); } }, leave() { M.turn++; stale(); const K = KIND[M.kind]; if (K && K.leave) K.leave(); }
};
/* a card somebody sent: first exactly that card, then "make yours" */
PAGES.got = {
  html(k, d) {
    const K = KIND[k], o = K && K.read(d); if (!o) { queueMicrotask(() => { location.replace('#/make/' + (K ? k : 'stairs')); }); return wait(); } M.kind = k; M.o = o; M.tall = false; M.got = true;
    return `${strip()}<div class="mk">${bar(1)}<div class="pad"><p class="gotit">${t('got_t')}</p><div class="cardpic"><canvas id="cv" width="1080" height="1350" role="img"></canvas></div></div></div>${K.gotmore ? `<div class="pad">${K.gotmore(o)}</div>` : ''}<div class="dock duo"><button class="b line" data-do="go" data-v="">${t('see_price')}</button><button class="b gold" data-do="go" data-v="make/${k}">${t(K.own || 'mine_b')}</button></div>`;
  },
  after: () => paint()
};
/* something was chosen: the form, the words below and the picture follow. typed = a number was written: the form stays as it is, so the tap that comes next is not lost */
const redo = typed => {
  const K = KIND[M.kind]; M.turn++; stale(); if (K.change) K.change(M.o); if (K.keep) K.keep(M.o); const f = $('#form'), a = document.activeElement, id = a && a.dataset && a.dataset.id, v = a && a.dataset && a.dataset.v, up = a && a.previousElementSibling;
  if (f && !typed) { const sc = $('.whos', f)?.scrollLeft; f.innerHTML = K.form(M.o); if (sc) $('.whos', f).scrollLeft = sc; if (id) { const all = $$(`[data-id="${id}"]`, f); (all.length === 2 ? all[up ? 1 : 0] : all.find(b => b.dataset.v === v))?.focus({ preventScroll: true }); } }
  if (K.tabs && $('#tabs')) $('#tabs').innerHTML = K.tabs(M.o), tabSeen(); clearTimeout(M.wait); M.wait = setTimeout(() => paint().catch(() => {}), typed ? 160 : 60); const more = () => { if (KIND[M.kind] !== K) return; if (K.more && $('#more')) $('#more').innerHTML = K.more(M.o); if (K.after) K.after(M.o); }; if (typed) setTimeout(more, 160); else more();
};
function set(k, v, typed) { const K = KIND[M.kind]; if (K.set) K.set(M.o, k, v); else M.o[k] = typeof M.o[k] === 'number' ? +v : v; redo(typed); }
Object.assign(DO, {
  mk: (v, b) => set(b.dataset.id, v),
  tall: v => { M.tall = v === '1'; draw(true); },
  tapcard: (v, cv, e) => { const K = KIND[M.kind]; if (!K.tap || !e) return; const r = cv.getBoundingClientRect(), k = W / r.width; if (K.tap(M.o, (e.clientX - r.left) * k, (e.clientY - r.top) * k, boxOf())) redo(); },
  printcard: (v, b) => busy(b, async () => { await files(); $('#pr')?.remove(); const d = document.createElement('div'); d.id = 'pr'; document.body.append(d); await Promise.all(M.pics.map(f => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = URL.createObjectURL(f); d.append(i); }))); hit('share', { c: M.kind }); made(); window.print(); }),
  savepdf: (v, b) => busy(b, async () => { const [f] = await files(); saveFile(f, f.name); made(); }),
  sendcard: (v, b) => busy(b, async () => { const f = await files(), K = KIND[M.kind], how = await send(M.kind, K.text(M.o), urlOf(), f); if (K.climb) add(K.climb(M.o)); if (how && K.sent) K.sent(M.o); if (how) made(); })
});
document.addEventListener('change', async e => { const s = e.target; if (s.dataset.mk) { set(s.dataset.mk, s.value, true); if (s.tagName === 'INPUT' && M.o[s.dataset.mk] !== undefined) s.value = M.o[s.dataset.mk]; } if (s.dataset.pic === 'draw' && s.files[0]) { try { await KIND.draw.file(s.files[0]); redo(); } catch { const { toast } = await import('./ui.js'); toast(t('e_pic')); } } });

/* while a slider moves, the number beside it follows; while a name is written, the sheet follows */
document.addEventListener('input', e => {
  const s = e.target, K = KIND[M.kind]; if (s.dataset.out) { const q = $('#' + s.dataset.out); if (q) q.textContent = s.value; s.style.setProperty('--p', (s.value - s.min) / (s.max - s.min) * 100 + '%'); }
  if (s.dataset.txt && K && K.txt) { K.txt(M.o, s.dataset.txt, s.value); M.turn++; stale(); clearTimeout(M.wait); M.wait = setTimeout(() => paint().catch(() => {}), 260); }
});

/* ---------- all together: how often everybody climbed Everest. Only real entries, one for each phone ---------- */
let sum = null;
async function allUp() { const el = $('#all'); if (!el) return; try { const s = sum || (S.shop && S.shop.all); if (s) say(s); } catch { /* the counter can wait */ } }
function say(s) { const el = $('#all'); if (!el || !s.n) return; el.innerHTML = `<div class="card together">${img('t_medal', '', 'width="64" height="64"')}<p><b>${t('all_up', { n: inr(Math.floor(s.m / 8849)).slice(1) })}</b><small>${t('all_p', { p: inr(s.n).slice(1) })}</small></p></div>`; }
async function add(m) { try { sum = await api('/climb', { a: me(), m }, 8000); say(sum); } catch { /* the counter can wait */ } }
export { M, paint, set, redo, esc, hit, badLift, LIFT, CABINS, go };
