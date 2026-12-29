/* quo.js: the quotation. One A4 page with the lift, its price row by row, the four payments and what is not in the price. The price on it is a promise until the day that stands on it:
   the order server keeps the old price rules that long. A link holds only the lift, the moment and a seal of the server, never a price: whoever opens it sees what the server says about it. */
import { LIFT, CABINS, badLift, pack, unpack, price, building, stages, shares, flatsOf, withGst, inr, quoteEnd, quoteNo } from './engine.js';
import { $, t, lang, L, img, bar, mem, keep, ic, esc, day, dayOf } from './ui.js';
import './words-quo.js';
import './words-ask.js';
import './words-doors.js';
import './words-tools.js';
import { S, PAGES, DO, go, soc, gplus, strip, wait, practice, asking, bookW, quotes, save, waB, busy } from './state.js';
import { NAVY, GOLD, F, got, put, rr, plate, mark } from './canvas.js';
import { KIND, M, paint, redo, card, row } from './cards.js';
import { drawQr } from './qr.js';
import { api, getBook, me } from './net.js';
import { sheet } from './sheet.js';
import { doorOf, doorLine } from './doorway.js';
import { doorPic } from './doorpic.js';
import { details } from './spec.js';
import { ROWS, FIRM } from './paper.js';

const LX = { en: 0, hi: 1, mr: 2 }, BITS = { f: 'fast', a: 'amc', t: 'two' }, fmt = d => { const q = day(d); return `${q.n} ${q.m} ${d.slice(0, 4)}`; };
/* four letters that tell two quotations of one day apart: the same phone, lift and moment always give the same */
const four = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = (h ^ h >>> 15) >>> 0; return Array.from({ length: 4 }, (_, i) => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(h / 31 ** i) % 31]).join(''); };
const bitsOf = d => Object.keys(BITS).filter(k => d[BITS[k]]).join('') || '0';
/* o = { l lift, deals, at moment, seal, no four letters, src: { book, firm, seller } } */
const write = o => [pack(o.l), bitsOf(o.deals), o.at.toString(36) + o.seal, o.no].join('.');
function read(d) {
  const [a, b, c, no] = String(d).split('.'), l = unpack(a || ''), m = /^([0-9a-z]{8})([0-9a-f]{8})$/.exec(c || ''); if (!l || !m || !/^(0|f?a?t?)$/.test(b || '') || !b || !/^[a-z0-9]{4}$/.test(no || '')) return null;
  return { l, deals: Object.fromEntries([...b].filter(k => BITS[k]).map(k => [BITS[k], true])), at: parseInt(m[1], 36), seal: m[2], no };
}
const until = o => quoteEnd(o.at, o.src.book.valid), sum = o => price(o.src.book, o.l, o.deals);
function fresh() { const s = S.shop, l = { ...LIFT, ...S.lift }, deals = Object.fromEntries(Object.entries(S.deals).filter(([, v]) => v)), at = s.now, seal = s.seal || '00000000'; return { l, deals, at, seal, no: four([me(), pack(l), bitsOf(deals), at].join('|')), src: { book: s.book, firm: s.firm || {}, seller: s.seller || {}, ask: s.ask } }; }
/* est: made with sample prices while real enquiries are on. Then it is an estimate and says so everywhere, and no day stands on it until which the price holds */
const est = o => !!(o.src.ask && o.src.ask.rough), lineNo = o => est(o) ? t('qe_s', { n: quoteNo(o) }) : t('qn_s', { n: quoteNo(o), d: fmt(until(o)) });
/* a quotation that was saved, printed, sent or taken stays on this phone, so its price goes with a later booking */
const note = o => { if (!/[1-9a-f]/.test(o.seal)) return; const d = write(o); keep({ quos: [{ d, l: pack(o.l), at: o.at, seal: o.seal, no: o.no, n: sum(o).total, b: price(o.src.book, o.l).total, until: until(o), ...(est(o) ? { e: 1 } : {}) }, ...quotes().filter(q => q.d !== d)].slice(0, 12) }); };

/* ---------- the paper ---------- */
const PAY = ['t_rail', 't_door', 't_motor', 't_key'], who = l => ({ c: 'c_aai_w', t: 'c_baba_w', h: 'c_ajoba_w', q: 'c_aaji_w', w: 'c_me_w', m: 'c_baba_w' }[doorOf(l)[0]]);
/* air = room that is left on the page, given back between the parts: the paper is drawn once to see how long it is */
function sheetOf(g, x, o, page, url, air = 0) {
  const X = 64, w = x.W - 128, R = X + w, b = o.src.book, p = sum(o), li = LX[lang], P = (s, a, y, k = {}) => put(g, s, a, y, { s: 24, w: 560, c: '#1F3551', min: 13, max: w, ...k }), head = (s, a, y, max = w) => { P(s, a, y, { s: 30, w: 800, c: NAVY, max }); return y + 46; }, line = (y, a = X, z = w, c = '#D5DFEA') => { g.fillStyle = c; g.fillRect(a, y, z, 2); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, x.W, x.H);
  /* who and what */
  g.fillStyle = NAVY; g.fillRect(0, 0, x.W, 162); g.fillStyle = GOLD; g.fillRect(0, 162, x.W, 8); mark(g, X, 31, 102, { max: 700, z: 42, sub: 'AIEC. ' + t('co_in') });
  P(t('qn_t'), R, 25, { s: 62, w: 820, c: GOLD, al: 'right', max: 400 }); P(t('qn_no', { n: quoteNo(o) }), R, 103, { s: 27, w: 700, c: '#fff', al: 'right', max: 400 });
  let y = 190; rr(g, X, y, w, 100, 18, '#EEF4FB'); [[t('qn_d'), fmt(dayOf(o.at)), X + 24, 190], est(o) ? [t('qe_fin'), t('qe_aft'), X + 226, 290] : [t('qn_till'), fmt(until(o)), X + 226, 290]].forEach(([a, v, q, m], i) => { P(a, q, y + 14, { s: 20, max: m, c: '#54667A' }); P(v, q, y + 43, { s: 31, w: 780, max: m, c: i ? '#0B6B3A' : NAVY }); });
  const f = mem.qn || {}, name = [f.n, f.p].map(s => (s || '').trim()).filter(Boolean), fx = X + 540, fw = R - fx - 24; P(t('qn_for'), fx, y + 14, { s: 20, c: '#54667A' });
  if (name.length) { P(name[0], fx, y + 40, { s: name[1] ? 27 : 31, w: 760, max: fw, c: NAVY }); if (name[1]) P(name[1], fx, y + 70, { s: 20, max: fw }); } else line(y + 80, fx, fw, '#8FA2B7');
  /* the lift: its cabin, its door, everything about it */
  y = head(t('qn_lift'), X, y + 118 + air); const ph = 336, cab = got['c_' + o.l.cabin], round = (a, z, d) => { g.save(); g.beginPath(); g.roundRect(a, y, z, ph, 16); g.clip(); d(); g.restore(); };
  round(X, 186, () => doorPic(g, [X, y, 186, ph], doorOf(o.l), .8, { who: [who(o.l)], wide: .6 })); round(X + 200, 186, () => { const k = Math.max(186 / cab.width, ph / cab.height); g.drawImage(cab, X + 200 + 93 - cab.width * k / 2, y, cab.width * k, cab.height * k); });
  const gx = X + 412, cw = (R - gx) / 3; details(o.l).forEach(([k, v], i) => { const a = gx + (i % 3) * cw, q = y + Math.floor(i / 3) * 68; P(t(k), a, q, { s: 18, max: cw - 16, c: '#54667A' }); g.font = F(21, 680); P(v, a, q + 21, { s: g.measureText(v).width > cw - 16 ? 19 : 21, w: 680, max: cw - 16, lines: 2, lh: 1.04, min: 14, c: NAVY }); });
  /* the price row by row on the left, the four payments on the right */
  y += ph + 22 + air; const lw = 620, rx = X + lw + 44, rw = R - rx, y0 = y; y = head(t('qn_price'), X, y);
  const cut = k => t('d_' + k, { n: k === 'fast' ? b.fastDays : b.visits, a: inr(withGst(b.amc, b.gst)) }), rows = [...p.rows.map(([k, n]) => [ROWS[k][li], inr(n)]), ...p.on.map(k => [cut(k), '−' + inr(p.step), '#0B6B3A']), [t('qn_net'), inr(p.net), NAVY, 720], [`GST ${b.gst}%`, inr(p.gst)]], rh = rows.length > 8 ? 35 : 41 + air / 5;
  for (const [a, v, c, fat] of rows) { P(a, X, y + rh / 2, { s: 23, max: lw - 150, va: 'mid', min: 15, w: fat || 560, c: c || '#1F3551' }); P(v, X + lw, y + rh / 2, { s: 24, w: fat || 660, max: 140, va: 'mid', al: 'right', c: c || NAVY }); y += rh; line(y - 1, X, lw); }
  rr(g, X, y + 8, lw, 70, 16, GOLD); P(t('qn_tot'), X + 20, y + 43, { s: 27, w: 760, va: 'mid', max: lw - 280, c: '#1B1400' }); P(inr(p.total), X + lw - 20, y + 43, { s: 41, w: 830, va: 'mid', al: 'right', max: 250, c: '#1B1400' }); const left = y + 78;
  let z = head(t('pay4'), rx, y0, rw); stages(p.total, b.pay).parts.forEach((n, i) => { const c = z + 33; g.drawImage(got[PAY[i]], rx, z + 6, 52, 52); P(t('pp' + (i + 1)), rx + 64, c, { s: 22, va: 'mid', max: rw - 64 - 156, lines: 2, lh: 1.05, min: 15 }); P(inr(n), R, z + 5, { s: 25, w: 760, al: 'right', max: 150, c: NAVY }); P(b.pay[i] + '%', R, z + 34, { s: 18, al: 'right', c: '#54667A' }); z += 66; line(z - 1, rx, rw); });
  if (o.l.for === 'soc') { const n = flatsOf(o.l); rr(g, rx, z + 12, rw, 70, 16, '#EEF4FB'); P(t('qn_each', { n }), rx + 18, z + 47, { s: 23, w: 640, va: 'mid', max: rw - 210, lines: 2, lh: 1.05, min: 15 }); P(inr(shares(p.total, n, o.l.free).each), R - 18, z + 47, { s: 32, w: 820, va: 'mid', al: 'right', max: 170, c: NAVY }); z += 82; }
  /* in the price, not in the price, good to know: what is left of the page is shared out */
  y = Math.max(left, z) + 22 + air; const [ca, cb] = building(b, o.l), hw = (w - 44) / 2, tick = (a, q, good) => { g.strokeStyle = good ? '#0B8A4A' : '#B26A00'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (good) { g.moveTo(a, q + 14); g.lineTo(a + 7, q + 21); g.lineTo(a + 20, q + 6); } else { g.moveTo(a + 1, q + 14); g.lineTo(a + 19, q + 14); } g.stroke(); };
  const list = (a, max, all, good, q) => { for (const s of all) { tick(a, q, good); q = P(s, a + 32, q, { s: 22, max: max - 32, lines: 2, lh: 1.16, min: 15 }).y + 7; } return q; };
  const yes = [t('in1', { n: o.l.stops }), t('in2'), t('in3'), t('in4', { n: b.warranty }), t('in5')], not = [t(o.l.shaft === 'yes' ? 'not_civ' : 'not_shaft', { a: L(ca), b: L(cb) }), t('not_pow'), ...(o.deals.amc ? [t('qn_amc', { n: b.visits, a: inr(withGst(b.amc, b.gst)) })] : [])];
  const a = list(X, hw, yes, true, head(t('in_it'), X, y)), c = list(X + hw + 44, hw, not, false, head(t('notin'), X + hw + 44, y)); y = Math.max(a, c) + 6 + air / 2; line(y); y += 14;
  const firm = o.src.firm, say = [est(o) ? t('qe_r1') : `${t('qn_r1', { p: b.leave })}${b.fee && !o.src.ask ? ' ' + t('qn_r1f', { a: inr(b.fee) }) : ''}`, t('qn_r2'), firm.name && firm.lic ? FIRM[li].replace('{f}', firm.name).replace('{l}', firm.lic) : t('qn_r3'), t(est(o) ? 'qe_r4' : 'qn_r4')], end = x.H - 184; let s = 21; const high = s => say.reduce((q, v) => { g.font = F(s, 540); return q + put(document.createElement('canvas').getContext('2d'), v, 0, 0, { s, min: s, max: w - 26, w: 540, lines: 3, lh: 1.22 }).y + 6; }, 0); while (s > 15 && y + high(s) > end) s--;
  for (const v of say) { g.fillStyle = GOLD; g.beginPath(); g.arc(X + 7, y + s * .66, 5, 0, 7); g.fill(); y = P(v, X + 26, y, { s, min: s, w: 540, max: w - 26, lines: 3, lh: 1.22 }).y + 6 + air / 8; } if (!air && end - y > 24) return sheetOf(g, x, o, page, url, Math.min(40, (end - y) / 5.3)); o.low = y;
  /* the foot: how to reach us, and the way to check this paper */
  const Y = x.H - 170, sel = o.src.seller; line(Y, X, w, '#9FB2C6'); mark(g, X, Y + 20, 74, { c: NAVY, c2: '#475C75', max: 660, z: 34, sub: t('qn_made') }); const at = [sel.tel && '+91 ' + sel.tel, sel.gstin && 'GSTIN ' + sel.gstin, sel.care].filter(Boolean).join(' · '); if (at) P(at, X, Y + 112, { s: 20, max: 700 });
  drawQr(g, url, R - 142, Y + 14, 142); P(t(o.src.ask ? 'qa_scan' : 'qn_scan'), R - 160, Y + 22, { s: 20, w: 640, al: 'right', max: 230, lines: 4, lh: 1.14 });
  if (practice() || est(o)) { plate(g, t(est(o) ? 'est_w' : 'prac_s'), R - 160, Y + 114, { s: 21, h: 42, pad: 16, al: 'right', bg: '#FFD66B', max: 240 }); g.save(); g.translate(x.W / 2, 940); g.rotate(-.72); g.font = F(230, 800); g.fillStyle = 'rgba(196,52,31,.075)'; g.textAlign = 'center'; g.fillText(t(est(o) ? 'est_u' : 'qn_prac'), 0, 80); g.restore(); }
}

/* ---------- the page that makes one ---------- */
const deal = (k, pic, o) => { const b = o.src.book, p = sum(o), on = !!o.deals[k]; return `<button class="deal" data-do="mk" data-id="deal" data-v="${k}" aria-pressed="${on}">${img(pic)}<span>${t('d_' + k, { n: k === 'fast' ? b.fastDays : b.visits, a: inr(withGst(b.amc, b.gst)) })}<small>${t('less', { a: inr(p.stepTotal) })}</small></span><i class="tg"></i></button>`; };
KIND.quo = {
  a4: 1, z: 1.35, anew: 1, pdf: o => `${quoteNo(o)}.pdf`, def: fresh, read: () => null, write, call: () => '', names: o => ['c_' + o.l.cabin, who(o.l), ...PAY], made: note, draw: sheetOf,
  text: o => est(o) ? t('qe_tx', { a: inr(sum(o).total) }) : t('qn_tx', { a: inr(sum(o).total), d: fmt(until(o)) }), txt: (o, k, v) => keep({ qn: { ...(mem.qn || {}), [k]: String(v).slice(0, 80) } }),
  shut: () => !practice() && !asking() && S.shop.why === 'setup' ? `${strip()}${bar(1)}<div class="pad" style="text-align:center;padding-top:50px">${img('t_hourglass', '', 'width="150" style="margin:0 auto 14px"')}<p class="q" style="justify-content:center;font-size:20px">${t('e_setup')}</p></div>` : '',
  /* what is changed here is the lift of the whole app. A lift that cannot be is not taken */
  set(o, k, v) { if (k === 'deal') S.deals[v] = !S.deals[v]; else { const l = { ...S.lift, [k]: typeof LIFT[k] === 'number' ? +v : v }; if (badLift({ ...LIFT, ...l })) return; S.lift = l; save(); } Object.assign(o, fresh()); },
  form(o) {
    const l = o.l, f = mem.qn || {}, p = sum(o), n = flatsOf(l);
    return `<p class="mut sm" style="text-align:center;margin:-4px 0 10px">${t('qn_big')}</p><h1 class="h1">${t('qn_h')}</h1><p class="tot" style="margin-top:6px">${inr(p.total)}</p>${soc() ? `<p class="mut">${t('each')}: <b>${inr(shares(p.total, n, l.free).each)}</b></p>` : ''}<p class="mut">${t('fitted')}</p><p class="mut sm" id="qno">${lineNo(o)}</p>
      ${card(`<h2>${t('qn_who')}</h2>${[['n', 'qn_n', 'name'], ['p', 'qn_p', 'off']].map(([k, w, a]) => `<label class="f">${t(w)}<input type="text" data-txt="${k}" maxlength="70" autocomplete="${a}" value="${esc(f[k] || '')}"></label>`).join('')}<p class="mut sm" style="margin-top:10px">${t('qn_priv')}</p>`)}
      ${card(`<h2>${t('qn_lift')}</h2>${row('stops', 'floors_l', l.stops, 2, 10)}${soc() ? row('per', 'per_floor', l.per, 1, 12) : `<div class="cabs three">${[4, 6, 8].map(c => `<button data-do="mk" data-id="cap" data-v="${c}" aria-pressed="${l.cap === c}">${t('ppl', { n: c })}</button>`).join('')}</div>`}<div class="cabs three">${CABINS.map(c => `<button data-do="mk" data-id="cabin" data-v="${c}" aria-pressed="${l.cabin === c}">${t('c_' + c)}</button>`).join('')}</div><button class="deal" data-do="go" data-v="doors">${img('t_door')}<span>${t('mo_door')}<small style="color:var(--mut)">${esc(doorLine(doorOf(l), lang))}</small></span>${ic('next')}</button><button class="deal" data-do="go" data-v="lift">${img('cab6')}<span>${t('qn_all')}<small style="color:var(--mut)">${gplus(l.stops)}</small></span>${ic('next')}</button>`)}
      ${card(`<h2>${t('cheaper')}</h2>${deal('fast', 't_pen', o)}${deal('amc', 't_wrench', o)}${deal('two', 't_home', o)}`)}`;
  },
  more: () => `<div class="duo"><button class="b pale" data-do="savepdf">${t('save_pdf')}</button><button class="b gold" data-do="qbook">${bookW()}</button></div>${mine()}`,
  tap: () => { big(); return false; },
  /* the price book on the phone may be some hours old: then the paper gets a new date and today's price */
  after(o) { const s = S.shop; if (o.asked || s.seal && Date.now() - (mem.shop ? mem.shop.at : 0) < 9e5) return; o.asked = 1; getBook(true).then(d => { if (d.now === s.now) return; S.shop = d; if (M.o === o && $('#form')) { Object.assign(o, fresh()); redo($('#form').contains(document.activeElement) && document.activeElement.matches('input')); const q = $('#qno'); if (q) q.innerHTML = lineNo(o); } }, () => {}); }
};
const mine = () => { const l = quotes(); return l.length ? card(`<h2>${t('qn_mine')}</h2>${l.slice(0, 6).map(q => `<button class="deal" data-do="go" data-v="quo/${q.d}">${img('t_paper')}<span>${inr(q.n)}<small>${quoteNo(q)}, ${q.e ? t('est_w') : `${t('qn_till')} ${fmt(q.until)}`}</small></span>${ic('next')}</button>`).join('')}`) : ''; };
/* the paper so big that it can be read: the finger moves it */
function big() { const a = $('#cv'); if (!a) return; const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', a.getAttribute('aria-label') || ''); const d = sheet('<div class="readp" tabindex="0"></div>', { full: true }); d.classList.add('rdp'); $('.readp', d).append(c); }

/* ---------- a quotation somebody opens: only what the server says about it is shown ---------- */
const G = { d: '', src: null, bad: '' };
PAGES.quo = {
  help: d => read(d || '') && !(G.d === d && G.bad) ? asking() ? 'quo_ask' : 'quo' : 'quo_bad',
  html(d) {
    const o = read(d || ''); if (!o || G.d === d && G.bad) { const over = o && G.bad === 'over'; return `${strip()}${bar(1)}<div class="pad" style="text-align:center;padding-top:40px">${img(over ? 't_hourglass' : 't_shield', '', 'width="130" style="margin:0 auto 14px"')}<h1 class="h1" style="text-align:center">${t(over ? 'qn_over' : 'qn_bad')}</h1><p class="lead" style="margin:8px 0 18px">${over ? G.until && G.until >= dayOf(Date.now()) ? t('qe_over') : t('qn_over2', { d: fmt(G.until || quoteEnd(o.at, 30)) }) : t('qn_bad2')}</p><button class="b gold" data-do="${over ? 'qtake' : 'go'}" data-v="make/quo">${t(over ? 'qn_again' : 'qn_new')}</button></div>`; }
    if (G.d !== d || !G.src) return wait(); o.src = G.src; M.kind = 'quo'; M.o = o; M.tall = false; M.got = true; const p = sum(o);
    return `${strip()}<div class="mk">${bar(1)}<div class="pad"><div class="cardpic a4"><canvas id="cv" width="1080" height="1350" role="img" data-do="tapcard"></canvas></div><p class="mut sm" style="text-align:center;margin:8px 0">${t('qn_big')}</p></div></div>
      <div class="pad"><h1 class="h1">${inr(p.total)}</h1><p class="mut">${gplus(o.l.stops)}, ${t('fitted')}. ${t('qn_no', { n: quoteNo(o) })}</p><p class="good" style="margin:12px 0">${img('t_shield')}<span>${est(o) ? t('qe_ok') : t('qn_ok', { d: fmt(until(o)) })}</span></p><div class="duo"><button class="b pale" data-do="savepdf">${t('save_pdf')}</button>${waB('sendcard', t('send_pdf'))}</div></div>
      <div class="dock duo"><button class="b line" data-do="go" data-v="make/quo">${t('qn_new')}</button><button class="b gold" data-do="qtake" data-v="book">${t(asking() ? 'qa_book' : 'qn_book')}</button></div>`;
  },
  async load(d) { const o = read(d || ''); if (!o) return true; if (G.d === d && G.src) return true; Object.assign(G, { d, src: null, bad: '', until: '' }); try { G.src = await api('/rates/' + o.at.toString(36) + o.seal); } catch (e) { if (e.code === 'over' || e.code === 'none') { G.bad = e.code; G.until = e.data && e.data.until; } else { G.d = ''; throw e; } } },
  after() { if (M.got && $('#cv')) return paint(); }, leave: () => PAGES.make.leave()
};
Object.assign(DO, {
  qbook: () => { note(M.o); go('book'); },
  /* the lift of this quotation becomes the lift of this phone. When the paper is over, the new one starts with the prices of this minute */
  qtake: (v, b) => busy(b, async () => { const o = read(G.d); if (!o) return; if (G.src) { o.src = G.src; note(o); } else S.shop = await getBook(true); S.lift = { ...LIFT, ...o.l }; S.deals = { ...o.deals }; save(); go(v); })
});
