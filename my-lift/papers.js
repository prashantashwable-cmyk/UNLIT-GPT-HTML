/* papers.js: sheets for the printer, A4: the notice board, the site gate, the plate in the lift, strips for real stairs, the sheet and the CAD file for the architect. */
import { CAPS, flatsOf, flatNames, shares, price, building, withGst, FLOOR_M, EVEREST_M, pack, unpack, inr } from './engine.js';
import { t, L, ROOT, ic, mem } from './ui.js';
import './words-cards.js';
import { S, B, gplus, quote, DO, practice } from './state.js';
import { NAVY, GOLD, INK, F, got, put, rr, grad, stand, plate } from './canvas.js';
import { drawQr } from './qr.js';
import { saveFile, myCode } from './share.js';
import { KIND, nums, row, card, chips, house } from './cards.js';

/* these sheets carry a code that opens one lift, so there must be one */
const theirs = () => { const o = S.gate || (mem.orders || []).filter(q => q.pub && q.s !== 'closed').map(q => ({ c: q.pub, stops: q.stops }))[0]; return o || { c: '', stops: S.lift.stops }; }, noOrder = () => theirs().c ? '' : 'b/all';
const MUT = '#475C75';
const sheet = (g, x) => { g.fillStyle = '#fff'; g.fillRect(0, 0, x.W, x.H); };
/* the last line of every sheet: whose app, and that it is practice */
function end(g, x) { g.drawImage(got.icon, 70, x.H - 96, 54, 54); g.font = F(32, 760); g.fillStyle = NAVY; g.fillText(t('app'), 138, x.H - 58); if (practice()) plate(g, t('prac'), x.W - 70, x.H - 98, { s: 25, h: 56, al: 'right', bg: '#FFD66B', max: 760 }); }
const code = (g, u, x, y, s) => { rr(g, x - 18, y - 18, s + 36, s + 36, 26, '#fff', NAVY, 7); drawQr(g, u, x, y, s); };

/* ---------- the society's notice board: what is asked, what it costs, where to vote, room for signatures ---------- */
KIND.notice = {
  a4: 1, need: () => S.plan ? '' : 'vnew', def: () => ({ p: S.plan }), read: () => null, write: o => o.p.id, names: () => ['cab6'], form: () => '', call: () => '', text: o => t('tx_vote') + (o.p.name ? '\n' + o.p.name : ''),
  draw(g, x, o, page, u) {
    sheet(g, x); const p = o.p, l = p.lift, n = flatsOf(l), q = price(p.book, l), s = shares(q.total, n, l.free), [a, b] = building(p.book, l); g.fillStyle = NAVY; g.fillRect(0, 0, x.W, 322); g.fillStyle = GOLD; g.fillRect(0, 322, x.W, 10);
    put(g, p.name || t('v_notice'), 70, 40, { s: 48, w: 680, max: 1100, c: '#C9DAF0' }); put(g, t('v_q'), 70, 104, { s: 92, max: 1100, c: '#fff', lines: 2, lh: 1.08 }); code(g, u, 800, 392, 350); put(g, t('nt_scan'), 975, 768, { s: 34, w: 680, max: 390, lines: 3, al: 'center' });
    const rows = [['nt_1', `${gplus(l.stops)}, ${t('ppl', { n: l.cap })}`], ['nt_2', inr(q.total)], ['nt_3', String(n)], ['v_share', inr(s.each)], ['nt_4', `${L(a)} – ${L(b)}`], ['nt_5', inr(withGst(p.book.amc, p.book.gst))]]; let y = 366;
    for (const [k, v] of rows) { const big = k === 'v_share'; if (big) rr(g, 56, y - 6, 660, 112, 20, '#FFF0C4'); put(g, t(k), 76, y + 4, { s: 30, w: 600, max: 620, c: MUT }); put(g, v, 76, y + 38, { s: big ? 58 : 44, w: 780, max: 620 }); y += big ? 120 : 92; }
    const top = Math.max(960, put(g, t('nt_6'), 76, y + 6, { s: 27, w: 560, max: 660, lines: 3, c: MUT }).y + 24), flats = flatNames(l).reverse().flat(), cols = n > 60 ? 6 : n > 36 ? 4 : n > 14 ? 3 : 2, max = Math.ceil(n / cols), h = Math.min(74, (x.H - 130 - top - 44) / max), cw = 1100 / cols;
    for (let c = 0; c < cols; c++) { g.fillStyle = '#E3EDFA'; g.fillRect(70 + c * cw, top, cw - 10, 40); put(g, t('nt_flat'), 82 + c * cw, top + 21, { s: 24, w: 680, max: cw * .3, va: 'mid' }); put(g, t('nt_sign'), 70 + c * cw + cw * .36, top + 21, { s: 24, w: 680, max: cw * .5, va: 'mid' }); }
    flats.forEach((f, i) => { const X = 70 + Math.floor(i / max) * cw, Y = top + 40 + i % max * h; g.strokeStyle = '#C5D2E0'; g.lineWidth = 2; g.strokeRect(X, Y, cw - 10, h); g.beginPath(); g.moveTo(X + cw * .32, Y); g.lineTo(X + cw * .32, Y + h); g.stroke(); put(g, f, X + 12, Y + h / 2 + 1, { s: Math.min(32, h * .7), w: 740, max: cw * .3, va: 'mid', min: 14 }); }); end(g, x);
  }
};

/* ---------- a poster for the gate of the building site ---------- */
KIND.gate = {
  a4: 1, need: noOrder, def: () => ({ c: theirs().c, stops: theirs().stops }), read: () => null, write: o => o.c, names: () => ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'hroof', 'hfoot', 'hills', 'cab6', 'p_tech'], form: () => '', call: () => '', text: () => t('tx_follow'),
  draw(g, x, o, page, u) {
    g.fillStyle = grad(g, 0, 1180, '#58B2F1', '#A6D9FB', '#FFEFD6'); g.fillRect(0, 0, x.W, x.H); g.drawImage(got.hills, -130, 700, 1500, 500); put(g, t('gt_h'), x.W / 2, 70, { s: 132, max: 1120, lines: 2, al: 'center', lh: 1.1 }); const n = Math.min(8, o.stops); house(g, 330, 1176, Math.min(170, 760 / (n + 1.3)), Array.from({ length: n }, (_, i) => i), n - 1); stand(g, 'p_tech', 1080, 1200, 420);
    g.fillStyle = NAVY; g.fillRect(0, 1180, x.W, x.H - 1180); g.fillStyle = GOLD; g.fillRect(0, 1180, x.W, 12); rr(g, 70, 1236, 440, 440, 34, '#fff'); drawQr(g, u, 96, 1262, 388); put(g, t('gt_s'), 560, 1290, { s: 88, max: 620, lines: 3, c: GOLD, lh: 1.12 }); g.drawImage(got.icon, 560, 1600, 64, 64); g.font = F(40, 760); g.fillStyle = '#fff'; g.fillText(t('app'), 642, 1646); if (practice()) plate(g, t('prac_s'), 1170, 1602, { s: 30, h: 58, al: 'right', bg: '#FFD66B' });
  }
};

/* ---------- the plate inside a finished lift ---------- */
KIND.plate = {
  a4: 1, need: () => S.gate ? '' : 'b/all', def: () => ({ c: S.gate.c }), read: () => null, write: o => o.c, names: () => ['t_shield', 't_bell', 't_door', 't_warn'], form: () => '', call: () => '', text: () => t('o_plate'),
  draw(g, x, o, page, u) {
    sheet(g, x); rr(g, 60, 60, x.W - 120, x.H - 190, 60, NAVY); rr(g, 84, 84, x.W - 168, x.H - 238, 44, null, GOLD, 7); put(g, t('pl_t'), x.W / 2, 130, { s: 130, max: 980, c: '#fff', al: 'center' }); rr(g, x.W / 2 - 290, 316, 580, 580, 44, '#fff'); drawQr(g, u, x.W / 2 - 252, 354, 504);
    [['t_door', 'pl_1'], ['t_bell', 'pl_2'], ['t_warn', 'pl_3']].forEach(([p, w], i) => { const Y = 960 + i * 196; rr(g, 130, Y, x.W - 260, 172, 34, 'rgba(255,255,255,.10)'); stand(g, p, 224, Y + 152, 134); put(g, t(w), 330, Y + 88, { s: 52, w: 700, max: 740, lines: 2, c: '#fff', va: 'mid' }); }); end(g, x);
  }
};

/* ---------- strips of paper for real stairs: how high you are on Everest ---------- */
KIND.steps = {
  a4: 1, def: () => ({ floors: Math.max(2, S.lift.stops - 1), trips: S.stair.trips }), read: d => { const v = nums(d, [1, 20], [1, 20]); return v && { floors: v[0], trips: v[1] }; }, write: o => o.floors + '.' + o.trips, names: () => ['peak', 'c_aaji_w', 'c_aai_w', 'c_baba_w', 'c_ajoba_w', 'c_me_w'], pages: o => Math.ceil(o.floors / 4),
  form: o => card(row('floors', 'fw_q', o.floors, 1, 20)) + `<p class="mut sm">${t('sp_s')}</p>`, call: () => '', text: () => t('sp_t'),
  draw(g, x, o, page, u) {
    sheet(g, x); const h = (x.H - 110) / 4; for (let i = 0; i < 4; i++) { const f = page * 4 + i + 1; if (f > o.floors) break; const Y = 30 + i * h, m = f * FLOOR_M; rr(g, 50, Y + 8, x.W - 100, h - 24, 40, grad(g, Y, Y + h, '#58B2F1', '#CBE8FD')); g.save(); g.beginPath(); g.roundRect(50, Y + 8, x.W - 100, h - 24, 40); g.clip(); g.drawImage(got.peak, 640, Y - 20, 560, 560); g.restore(); stand(g, 'c_' + ['aai', 'baba', 'aaji', 'ajoba', 'me'][(f - 1) % 5] + '_w', 980 - 26, Y + 132 + 22, 112);
      put(g, t('sp_f', { n: f }), 96, Y + 34, { s: 130, max: 600 }); put(g, t('sp_m', { m, r: inr(EVEREST_M - m).slice(1) }), 98, Y + 200, { s: 42, w: 680, max: 560, lines: 4, c: '#17375F' }); g.setLineDash([14, 12]); g.strokeStyle = '#9FB3C9'; g.lineWidth = 3; if (i) { g.beginPath(); g.moveTo(0, Y - 4); g.lineTo(x.W, Y - 4); g.stroke(); } g.setLineDash([]); rr(g, x.W - 236, Y + h - 206, 172, 172, 18, '#fff'); drawQr(g, u, x.W - 226, Y + h - 196, 152); } end(g, x);
  }
};

/* ---------- the architect's sheet. Sizes are samples until the licensed firm has confirmed them, and the sheet says so ---------- */
export const SHAFT = { 4: [1900, 1300], 6: [1900, 1600], 8: [1900, 1900], 10: [1900, 2100], 13: [2500, 1900] }, PIT = 1350, HEAD = 4200, DOOR = { 4: 700, 6: 800, 8: 800, 10: 900, 13: 900 };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.stroke(); };
function size(g, a, b, c, d, txt, off = 0) {                 // a measure line with its number
  line(g, '#1D6FD8', 3, [a, b], [c, d]); const up = a === c; for (const [X, Y, s] of [[a, b, 1], [c, d, -1]]) { g.fillStyle = '#1D6FD8'; g.beginPath(); if (up) { g.moveTo(X, Y); g.lineTo(X - 8, Y + s * 20); g.lineTo(X + 8, Y + s * 20); } else { g.moveTo(X, Y); g.lineTo(X + s * 20, Y - 8); g.lineTo(X + s * 20, Y + 8); } g.fill(); }
  g.save(); g.translate((a + c) / 2, (b + d) / 2); if (up) g.rotate(-Math.PI / 2); g.font = F(32, 760); const w = g.measureText(txt).width; g.fillStyle = '#fff'; g.fillRect(-w / 2 - 8, -20 + off, w + 16, 40); g.fillStyle = '#0B3A78'; g.textAlign = 'center'; g.fillText(txt, 0, 11 + off); g.restore(); g.textAlign = 'left';
}
KIND.arch = {
  a4: 1, def: () => ({ l: { ...S.lift } }), read: d => { const l = unpack(d); return l && { l }; }, write: o => pack(o.l), names: () => ['t_plan'], call: () => '', text: o => t('tx_arch', { g: gplus(o.l.stops), c: t('ppl', { n: o.l.cap }) }),
  form: o => card(row('stops', 'floors_l', o.l.stops, 2, 10) + `<p class="q" style="margin-top:12px">${t('who_rides')}</p>` + chips('cap', CAPS.map(c => [c, c]), o.l.cap).replace('three', 'five')) + `<button class="b pale" data-do="dxf">${ic('next')}${t('ar_dxf')}</button>`, set(o, k, v) { o.l[k] = +v; KIND.arch.now = o; }, more: o => { KIND.arch.now = o; return ''; },
  draw(g, x, o, page, u) {
    sheet(g, x); const l = o.l, [w, d] = SHAFT[l.cap], dw = DOOR[l.cap]; put(g, t('ar_t'), 70, 56, { s: 78, max: 800 }); put(g, `${gplus(l.stops)} · ${t('ppl', { n: l.cap })}`, 72, 150, { s: 46, w: 660, max: 800, c: MUT }); if (B()) put(g, `${L(quote(l, {}).total)} · ${t('allin')}`, 72, 208, { s: 46, w: 740, max: 800, c: '#13703A' }); code(g, u, 930, 60, 236); put(g, t('ar_c').replace(/:$/, ''), 1048, 330, { s: 24, w: 640, max: 300, lines: 2, al: 'center', c: MUT });
    /* from above */
    const k = 440 / Math.max(w, d), X = 190, Y = 470, ww = w * k, dd = d * k, th = 24; g.fillStyle = '#C9D3DF'; g.fillRect(X - th, Y - th, ww + th * 2, dd + th * 2); g.fillStyle = '#fff'; g.fillRect(X, Y, ww, dd); g.fillRect(X + ww / 2 - dw * k / 2, Y + dd - 1, dw * k, th + 3); line(g, NAVY, 6, [X - th, Y - th], [X + ww + th, Y - th], [X + ww + th, Y + dd + th], [X - th, Y + dd + th], [X - th, Y - th]);
    const cx = X + ww * .12, cy = Y + dd * .1, cw = ww * .66, cd = dd * .68; rr(g, cx, cy, cw, cd, 8, '#FFF3D0', '#C8922B', 6); line(g, '#C8922B', 4, [cx, cy], [cx + cw, cy + cd]); line(g, '#C8922B', 4, [cx + cw, cy], [cx, cy + cd]); rr(g, X + ww * .84, Y + dd * .15, ww * .09, dd * .6, 4, '#8FA3BA', NAVY, 4); line(g, '#1C918A', 9, [X + ww / 2 - dw * k / 2, Y + dd + 6], [X + ww / 2 + dw * k / 2, Y + dd + 6]);
    size(g, X, Y - 62, X + ww, Y - 62, String(w)); size(g, X - 66, Y, X - 66, Y + dd, String(d)); size(g, X + ww / 2 - dw * k / 2, Y + dd + 62, X + ww / 2 + dw * k / 2, Y + dd + 62, String(dw)); put(g, t('ar_sh'), X + ww / 2, Y + dd + 96, { s: 34, w: 700, max: 460, al: 'center' });
    /* from the side */
    const sx = 800, sw = 200, top = 440, hh = 900, tot = PIT + HEAD + (l.stops - 1) * 3000, q = hh / tot, y0 = top + hh; g.fillStyle = '#EAF2FC'; g.fillRect(sx, top, sw, hh); line(g, NAVY, 7, [sx, top], [sx, y0], [sx + sw, y0], [sx + sw, top], [sx, top]); for (let f = 0; f < l.stops; f++) { const fy = y0 - (PIT + f * 3000) * q; line(g, NAVY, 7, [sx + sw, fy], [sx + sw + 90, fy]); line(g, '#9FB3C9', 2, [sx, fy], [sx + sw, fy]); g.fillStyle = '#1C918A'; g.fillRect(sx + sw - 5, fy - 2000 * q, 10, 2000 * q); put(g, String(f), sx + sw + 104, fy - 1500 * q, { s: Math.min(34, 2600 * q), w: 740, max: 60, va: 'mid', min: 16 }); }
    const ty = y0 - (PIT + (l.stops - 1) * 3000) * q; rr(g, sx + 24, ty - 2300 * q, sw - 48, 2300 * q, 6, '#FFE3A0', '#C8922B', 5); size(g, sx - 46, y0 - PIT * q, sx - 46, y0, String(PIT), -34); size(g, sx - 46, top, sx - 46, ty, String(HEAD), -34);
    const T = [['ar_sh', `${w} × ${d}`], ['ar_pit', PIT], ['ar_head', HEAD], ['ar_door', `${dw} × 2000`]]; T.forEach(([a, b], i) => { const YY = 1084 + i * 72; g.fillStyle = i % 2 ? '#fff' : '#EEF4FB'; g.fillRect(70, YY, 560, 72); put(g, t(a), 88, YY + 38, { s: 32, w: 620, max: 330, va: 'mid', c: MUT }); put(g, String(b), 616, YY + 38, { s: 38, w: 780, max: 230, va: 'mid', al: 'right' }); });
    g.fillStyle = '#E3EDFA'; g.fillRect(70, 1396, 1100, 50); const head = [t('who_rides').replace(/\?$/, ''), t('ar_sh'), t('ar_door')]; [90, 520, 900].forEach((a, i) => put(g, head[i], a, 1422, { s: 27, w: 700, max: 360, va: 'mid' })); CAPS.forEach((c, i) => { const YY = 1446 + i * 36; if (c === l.cap) { g.fillStyle = '#FFF0C4'; g.fillRect(70, YY, 1100, 36); } [[90, c], [520, SHAFT[c].join(' × ')], [900, DOOR[c]]].forEach(([a, b]) => put(g, String(b), a, YY + 18, { s: 25, w: c === l.cap ? 780 : 600, max: 360, va: 'mid', c: INK })); });
    put(g, t('ar_smp'), 72, 278, { s: 27, w: 640, max: 780, lines: 2, c: '#8A5A00' }); end(g, x);
  }
};
/* the same drawing for CAD programs: DXF R12, text form, 1 unit = 1 mm. The address of the app stands in it as a text */
export function dxf(l) {
  const [w, d] = SHAFT[l.cap], dw = DOOR[l.cap], T = 200, o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC', '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '5'];
  for (const [n, c] of [['WALL', 7], ['CAR', 2], ['DOOR', 3], ['SIZE', 5], ['TEXT', 6]]) o.push('0', 'LAYER', '2', n, '70', '0', '62', String(c), '6', 'CONTINUOUS'); o.push('0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES');
  const li = (n, a, b, c, e) => o.push('0', 'LINE', '8', n, '10', String(a), '20', String(b), '30', '0', '11', String(c), '21', String(e), '31', '0'), box = (n, a, b, c, e) => { li(n, a, b, c, b); li(n, c, b, c, e); li(n, c, e, a, e); li(n, a, e, a, b); }, tx = (n, a, b, h, s) => o.push('0', 'TEXT', '8', n, '10', String(a), '20', String(b), '30', '0', '40', String(h), '1', s.replace(/[^\x20-\x7e]/g, '?'));
  const a = w / 2 - dw / 2, b = w / 2 + dw / 2; li('WALL', 0, d, w, d); li('WALL', 0, 0, 0, d); li('WALL', w, 0, w, d); li('WALL', 0, 0, a, 0); li('WALL', b, 0, w, 0); li('WALL', -T, d + T, w + T, d + T); li('WALL', -T, -T, -T, d + T); li('WALL', w + T, -T, w + T, d + T); li('WALL', -T, -T, a, -T); li('WALL', b, -T, w + T, -T); li('WALL', a, -T, a, 0); li('WALL', b, -T, b, 0); li('DOOR', a, -T / 2, b, -T / 2);
  box('CAR', Math.round(w * .12), Math.round(d * .22), Math.round(w * .78), Math.round(d * .9)); li('SIZE', 0, d + 500, w, d + 500); tx('SIZE', w / 2 - 200, d + 560, 120, String(w)); li('SIZE', -500, 0, -500, d); tx('SIZE', -900, d / 2, 120, String(d)); tx('SIZE', w / 2 - 150, -520, 120, String(dw)); tx('TEXT', 0, -900, 140, `LIFT ${l.cap} PERSONS, G+${l.stops - 1}, SHAFT ${w} x ${d} mm INSIDE`);
  const X = w + 3000, top = PIT + (l.stops - 1) * 3000 + HEAD; li('WALL', X, 0, X + d, 0); li('WALL', X, 0, X, top); li('WALL', X + d, 0, X + d, top); li('WALL', X, top, X + d, top); for (let f = 0; f < l.stops; f++) { const y = PIT + f * 3000; li('WALL', X + d, y, X + d + 1500, y); li('DOOR', X + d, y, X + d, y + 2000); tx('TEXT', X + d + 300, y + 150, 200, f ? 'FLOOR ' + f : 'GROUND'); } tx('SIZE', X - 1300, PIT / 2, 140, 'PIT ' + PIT); tx('SIZE', X - 1700, top - HEAD / 2, 140, 'TOP ' + HEAD);
  tx('TEXT', 0, -1250, 120, 'SAMPLE SIZES. THE LICENSED LIFT FIRM CONFIRMS THEM FOR THE SITE.'); tx('TEXT', 0, -1550, 120, 'PRICE AND SHEET: ' + ROOT + 'b/?r=' + myCode()); o.push('0', 'ENDSEC', '0', 'EOF'); return o.join('\r\n') + '\r\n';
}
DO.dxf = () => { const l = (KIND.arch.now || KIND.arch.def()).l; saveFile(new Blob([dxf(l)], { type: 'application/dxf' }), `lift-${l.cap}-persons.dxf`); };
