/* order.js: booking the visit, and the page of one order from the first day to the key.
   The server knows the steps; this page only shows where the order stands, and the one thing that can be done now. */
import { doorOf, doorLine } from './doorway.js';
import { fold } from './spec.js';
import { LIFT, cleanLift, price, inr, quoteNo } from './engine.js';
import { $, $$, esc, t, L, img, bar, ic, mem, keep, lang, toast, day, dayOf, waLink } from './ui.js';
import './words-order.js';
import './words-quo.js';
import './msg.js';
import { S, B, PAGES, DO, go, swap, save, gplus, strip, wait, busy, waB, draw, watch, noteOrder, practice, fail, why, quoFor } from './state.js';
import { api } from './net.js';
import { link, send } from './share.js';
import { paper, paperFor, paperText, print256, ROWS } from './paper.js';
import { tower, rideTower, dm } from './tower.js';
import { sheet, shut } from './sheet.js';
import { bellButton, seen } from './bell.js';

const LX = { en: 0, hi: 1, mr: 2 }, dw = d => { const q = day(d); return `${q.w} ${q.n} ${q.m}`; };
/* the days the engineer can come */
export function slotBox(days, d) {
  if (!days.some(x => x.d === d.day && x[d.part])) { const f = days.find(x => x.am || x.pm); if (f) { d.day = f.d; d.part = f.am ? 'am' : 'pm'; } } const cur = days.find(x => x.d === d.day) || {};
  return `<div class="days">${days.map(x => { const q = day(x.d); return `<button data-do="day" data-v="${x.d}" aria-pressed="${x.d === d.day}"${x.am || x.pm ? '' : ' disabled'}><small>${q.w}</small><b>${q.n}</b><small>${q.m}</small></button>`; }).join('')}</div><div class="days two">${['am', 'pm'].map(k => `<button data-do="part" data-v="${k}" aria-pressed="${d.part === k}"${cur[k] ? '' : ' disabled'}>${t(k)}</button>`).join('')}</div>`;
}
const pickSlots = () => { const el = $('#slots'); if (el) el.innerHTML = slotBox(S.slots, S.draft); };
Object.assign(DO, { day: v => { S.draft.day = v; const c = S.slots.find(x => x.d === v); if (!c[S.draft.part]) S.draft.part = c.am ? 'am' : 'pm'; pickSlots(); }, part: v => { S.draft.part = v; pickSlots(); } });

/* ---------- booking the site check: name and phone come last, and only here ---------- */
const FIELDS = [['addr', 'b_addr', 200, 'street-address'], ['name', 'b_name', 60, 'name'], ['phone', 'b_phone', 16, 'tel-national']];
const tel = s => { let d = String(s || '').replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/\D/g, ''); if (d.length > 10) d = d.replace(/^0+/, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); return /^[6-9]\d{9}$/.test(d) ? d : ''; };
PAGES.book = {
  help: () => S.shop && !S.shop.open ? 'book_off' : 'book',
  html() {
    if (!B()) return wait(); const s = S.shop, b = B(), d = S.draft; if (!d.name && mem.who) Object.assign(d, mem.who);
    if (!s.open) return `${strip()}${bar(1)}<div class="pad" style="text-align:center;padding-top:50px">${img('t_hourglass', '', 'width="150" style="margin:0 auto 14px"')}<p class="q" style="justify-content:center;font-size:20px">${t('e_' + (['stopped', 'setup', 'full'].includes(s.why) ? s.why : 'setup'))}</p><button class="b gold" data-do="go" data-v="make/lift" style="margin-top:14px">${t('send_fam')}</button></div>`;
    if (!S.slots) return wait();
    return `${strip()}<div class="bookh">${bar(1)}<div class="bookt"><div><h1 class="h1">${t('b_title')}</h1><p class="lead">${t('b_sub')}</p></div>${img('p_qc', '', 'width="118"')}</div></div>
      <div class="pad"><div class="card" id="slots">${slotBox(S.slots, d)}</div>
        <div class="card"><div class="q" style="font-size:19px;margin:0"><span>${t('b_where')}</span><button class="b pale" id="gps" style="width:auto;min-height:48px;font-size:16px" data-do="gps">${d.gps ? ic('tick') : ic('pin')}${t('b_gps')}</button></div>
          ${FIELDS.map(([k, w, n, a]) => `<label class="f">${t(w)}<input id="${k}" data-draft="${k}" maxlength="${n}" autocomplete="${a}"${k === 'phone' ? ' type="tel" inputmode="tel"' : ''} value="${esc(d[k] || '')}"></label>`).join('')}<p class="err" id="err" role="alert" hidden></p>${practice() ? `<button class="b line" data-do="sample" style="margin-top:12px;min-height:48px;font-size:16px">${t('b_fill')}</button>` : ''}</div>
        <div class="card yourl"><canvas data-mini="${doorOf(S.lift)}" width="220" height="250" role="img" aria-label="${esc(doorLine(doorOf(S.lift), lang))}"></canvas><div><h2>${t('my_t')}</h2><p><b>${gplus(S.lift.stops)}, ${t('ppl', { n: S.lift.cap })}</b></p><p>${esc(doorLine(doorOf(S.lift), lang))}</p><button class="b pale" data-do="go" data-v="lift">${t('ow_edit')}</button></div></div>
        ${fold(S.lift, null, true)}${quoFor(S.lift) ? `<p class="good" style="margin-bottom:12px">${img('t_paper')}<span>${t('qn_on', { n: quoteNo(quoFor(S.lift)) })}</span></p>` : ''}${b.fee ? `<p class="good">${img('t_shield')}<span>${t('b_back', { a: inr(b.fee), p: b.leave })}</span></p>` : ''}</div>
      <div class="dock"><button class="b gold" data-do="booknow">${payFirst(b) ? t('b_pay', { a: inr(payFirst(b)) }) : t('b_free')}</button></div>`;
  },
  /* the chosen door opens and shuts beside the words */
  after: () => import('./doors.js').then(m => m.live(), () => {}),
  async load() { if (S.shop && !S.shop.open) return true; S.slots = (await api('/slots')).days; }
};
const payFirst = b => b.fee + (b.tokenWhen === 'check' ? b.token : 0);
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.draft; if (k) { S.draft[k] = e.target.value; const x = $('#err'); if (x) x.hidden = true; } });
const wrong = (k, code) => { const x = $('#err'); if (x) { x.textContent = t('e_' + code); x.hidden = false; } const f = $('#' + k); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); } };
Object.assign(DO, {
  gps: (v, b) => busy(b, () => new Promise(ok => { if (!navigator.geolocation) return ok(); navigator.geolocation.getCurrentPosition(p => { S.draft.gps = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }; b.innerHTML = ic('tick') + t('b_gps'); ok(); }, () => { toast(t('b_addr')); $('#addr')?.focus(); ok(); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); })),
  sample: () => { Object.assign(S.draft, { addr: lang === 'en' ? 'Shree Residency, Lane 5, Karve Nagar, Pune' : lang === 'hi' ? 'श्री रेसिडेंसी, गली 5, कर्वे नगर, पुणे' : 'श्री रेसिडेन्सी, गल्ली 5, कर्वेनगर, पुणे', name: lang === 'en' ? 'Sunita Patil' : 'सुनीता पाटील', phone: '9800000000' }); for (const [k] of FIELDS) $('#' + k).value = S.draft[k]; $('#err').hidden = true; },
  booknow: (v, b) => busy(b, async () => {
    const d = S.draft, name = (d.name || '').trim(), addr = (d.addr || '').trim(), phone = tel(d.phone); if (addr.length < 5) return wrong('addr', 'addr'); if (name.length < 2) return wrong('name', 'name'); if (!phone) return wrong('phone', 'phone');
    let r; try { r = await api('/order', { lift: cleanLift({ ...LIFT, ...S.lift }), deals: { amc: !!S.deals.amc }, name, phone, addr, gps: d.gps || null, slot: { d: d.day, p: d.part }, lang, plan: d.plan || '', near: mem.near || '', r: mem.ref || '', quo: quoFor(S.lift) || undefined }); } catch (e) { if (e.code === 'slot') { S.slots = (await api('/slots')).days; pickSlots(); } throw e; }
    if (!practice()) keep({ who: { name, phone, addr } }); keep({ won: 1 }); dispatchEvent(new Event('won')); O.k = r.k; set(r.order); swap(`o/${r.id}.${r.k}`); if (r.order.pay) setTimeout(() => payBox(), 350);
  })
});

/* ---------- the order ---------- */
const O = { id: '', k: '', arg: '', stop: null, tick: 0, pics: new Map(), skew: 0 };
function set(o) { S.order = o; O.id = o.id; O.skew = o.now - Date.now(); seen.o = o.now; noteOrder({ id: o.id, k: O.k, pub: o.pub, addr: o.addr, stops: o.lift.stops, s: o.s, floor: Math.max(0, o.floor), plate: o.plate }); return o; }
const act = async (e, say) => { const r = await api(`/order/${O.id}/do`, { k: O.k, e }); set(r.order); if (say) toast(say); return r; };
const PIC = { hold: 't_cal', ask: 'p_qc', time: 't_cal', set: 'p_qc', offer: 't_deal', token: 't_card', draw: 't_plan', look: 't_plan', file: 't_clip', gov: 't_bank', pay1: 't_card', rails: 's3', pay2: 't_card', doors: 's9', pay3: 't_card', motor: 's8', tests: 's11', lic: 's12', pay4: 't_card', hand: 't_key', done: 't_party', closed: 't_stop', us: 't_help' };
const sent = o => o.money.reduce((a, m) => a + (m.back ? m.back.n : 0), 0), paidAll = o => o.money.reduce((a, m) => a + (m.got && !m.back ? m.n : 0), 0), part = (o, k) => o.money.reduce((a, m) => a + (m.got && !m.back ? m.parts[k] || 0 : 0), 0);
const HEAD = { hold: o => t('n_hold', { a: inr(o.pay.n) }), set: o => t('n_set', { d: dw(o.slot.d) }), token: o => t('n_token', { a: inr(o.pay.n) }) };
const SUB = { hold: o => t('y_hold', { d: dw(o.slot.d), p: t(o.slot.p) }), ask: o => t('y_ask', { d: dw(o.slot.d), p: t(o.slot.p) }), set: o => t('y_set', { p: t(o.slot.p) }), gov: o => t('y_gov', { no: o.gov.filed.no }), pay1: o => t('y_pay1', { no: o.gov.perm.no }), pay4: o => t('y_pay4', { no: o.gov.lic.no }), done: o => t('y_done', { n: o.warranty }), closed: o => t('why_' + (o.why || 'left')) + (sent(o) ? ' ' + t('back_n', { a: inr(sent(o)) }) : ''), us: o => t(o.s === 'gov' ? 'y_ref' : 'y_us') };
const b1 = (act, w, c = 'gold', more = '') => `<button class="b ${c}" data-do="${act}"${more}>${w}</button>`;
/* the one thing to do now */
const NOW = {
  hold: o => `<p class="clock" id="left" role="timer">15:00</p>${b1('pay', t('o_payb', { a: inr(o.pay.n) }))}`, ask: () => b1('move', t('o_move'), 'line'), set: () => b1('move', t('o_move'), 'line'), time: () => b1('move', t('n_time')), offer: () => b1('sign', t('o_read')),
  token: o => b1('pay', t('o_payb', { a: inr(o.pay.n) })), look: () => `<div class="duo">${b1('chg', t('o_chg'), 'line')}${b1('drawok', t('o_right'))}</div>`,
  hand: o => `<p class="four" aria-label="${o.code.split('').join(' ')}">${o.code.split('').map(c => `<b>${c}</b>`).join('')}</p>`, closed: () => b1('go', t('new_o'), 'gold', ' data-v="lift"'), done: () => b1('go', t('o_film'), 'gold', ` data-v="o/${O.id}.${O.k}/film"`)
};
for (const k of ['pay1', 'pay2', 'pay3', 'pay4']) NOW[k] = NOW.token;
const cardOf = (h, x) => x ? `<div class="card"><h2>${h}</h2>${x}</div>` : '';
/* the price, row by row, and what has changed since the first one */
const calc = (o, amc) => price(o.book, o.lift, { ...o.price.deals, ...(amc === undefined ? {} : { amc }) }, o.extra);
function priceBox(o) {
  const p = calc(o), q = o.price, same = q.now === q.first;
  return `<p class="tot">${inr(p.total)}</p><p class="mut">${t('fitted')}</p><p class="mut" style="margin-top:4px">${same ? t('of_same') : `${t('of_first')}: ${inr(q.first)}`}</p>${doorOf(o.asked) !== doorOf(o.lift) ? `<p class="note" style="margin-top:10px">${img('t_door')}<span>${t('dr_chg', { w: doorLine(doorOf(o.lift), lang) })}</span></p>` : ''}${o.extra.length ? `<h2>${t('of_found')}</h2><ul class="tick">${o.extra.map(x => `<li>${ic('plus')}<span>${t('x_' + x.k)}</span></li>`).join('')}</ul>` : ''}${q.free ? `<p class="note" style="margin-top:10px">${img('t_shield')}<span>${t('of_free', { p: q.leave })}</span></p>` : ''}
    <p class="${q.deals.fast ? 'good' : 'mut'}" style="margin-top:12px">${q.deals.fast ? img('t_pen') + `<span>${t('of_fast', { a: inr(q.step), d: dm(q.fast) })}</span>` : t('of_fastx')}</p>${table(o, p)}<p class="mut sm" style="margin-top:8px">${t('of_end', { d: dm(q.end) })}</p>`;
}
const table = (o, p) => `<table class="pbt">${p.rows.map(([k, n]) => `<tr><td>${esc(ROWS[k][LX[lang]])}</td><td>${inr(n)}</td></tr>`).join('')}${p.on.length ? `<tr class="ok"><td>${t('of_cut')}</td><td>−${inr(p.step * p.on.length)}</td></tr>` : ''}<tr><td>GST ${o.book.gst}%</td><td>${inr(p.gst)}</td></tr><tr class="sumr"><td>${t('fitted')}</td><td>${inr(p.total)}</td></tr></table>`;
const moneyBox = o => [...o.money.map(m => [m.k, m.n, m.back ? m.back.got ? t('mk_back', { a: inr(m.back.n) }) : t('mk_going', { a: inr(m.back.n) }) : m.got ? `${t('mk_paid')} ${dm(m.got)}` : t('mk_now'), m.got && !m.back ? 'ok' : m.got ? '' : 'nw', m.parts.amc]), ...o.next.map(m => [m.k, m.n + m.amc, t('mk_later'), 'lt', m.amc])].map(([k, n, w, c, amc]) => `<li class="${c}"><span>${t('mk_' + k)}<small>${w}${amc ? ' · ' + t('mk_amc', { a: inr(amc) }) : ''}</small></span><b>${inr(n)}</b></li>`).join('') + (o.credit ? `<li class="ok"><span>${t('mk_credit')}</span><b>−${inr(o.credit)}</b></li>` : '');
const say = m => self.msgText(m, t), thumbs = (list, big) => `<div class="thumbs${big ? ' big' : ''}">${list.map(id => `<button data-do="seepic" data-v="${id}" aria-label="${t('o_pics')}"><img data-pic-id="${id}" alt=""></button>`).join('')}</div>`;
const stopText = o => { const done = !['hold', 'ask', 'time', 'set', 'offer', 'token'].includes(o.s), fee = part(o, 'fee'), all = paidAll(o); if (done) return t('o_stop2', { a: inr(o.money.filter(m => m.got && !m.back && { p1: !o.fit.rails, p2: !o.fit.doors, p3: !o.fit.motor, p4: 1 }[m.k]).reduce((a, m) => a + m.n, 0)) }); const keepFee = o.s === 'set' ? Date.now() + O.skew >= Date.parse(o.slot.d + 'T08:00:00+05:30') : (o.s === 'offer' || o.s === 'token') && !o.price.free; return all ? t(keepFee ? 'o_stop1' : 'o_stop0', { a: inr(keepFee ? all - fee : all) }) : ''; };
/* one explanation for steps that ask the same of the customer */
const TELL = { hold: 'pay', token: 'pay', pay1: 'pay', pay2: 'pay', pay3: 'pay', pay4: 'pay', ask: 'visit', time: 'visit', set: 'visit', file: 'gov', gov: 'gov', lic: 'gov', rails: 'fit', doors: 'fit', motor: 'fit', tests: 'fit' };
PAGES.o = {
  help(arg, sub) { const o = S.order; return !o || O.arg !== arg ? '' : sub === 'film' && o.s === 'done' ? 'o_film' : 'o_' + (o.who === 'us' ? 'us' : TELL[o.s] || o.s); },
  html(arg, sub) {
    const o = S.order; if (!o || O.arg !== arg) return wait(); if (sub === 'film' && o.s === 'done') return O.words ? filmPage(o) : wait();
    const s = o.who === 'us' ? 'us' : o.s, end = ['done', 'closed'].includes(o.s), who = { you: 'you', firm: 'firm_t', gov: 'gov_t', us: 'us_t' }[o.who] || (o.s === 'done' ? 'done_t' : 'end_t'), pct = Math.floor(o.price.step / o.price.without * 100 + 1e-9), near = !o.price.two && o.signed && o.s !== 'closed', site = o.pics.filter(p => p.at !== 'draw');
    return `<div class="now">${strip()}${bar(1)}<p class="who1">${t('o_hi', { n: o.name })} · ${gplus(o.lift.stops)}</p><div class="nowt"><div><p class="who">${t(who)}</p><h1>${(HEAD[s] || (() => t('n_' + s)))(o)}</h1></div>${img(PIC[s], '', 'width="112"')}</div><p>${(SUB[s] || (() => t('y_' + s)))(o)}</p>${o.who === 'us' ? '' : (NOW[o.s] || (() => ''))(o)}</div>
      ${practice() && ['firm', 'gov'].includes(o.who) ? `<div class="pad" style="padding-bottom:0"><a class="card rowb play" href="partner/#o.${o.id}.${O.k}">${img('p_tech', '', 'width="46"')}<span><b>${t('pr_firm')}</b><small>${t('pr_firm_s')}</small></span>${ic('next')}</a></div>` : ''}
      ${o.s === 'look' ? `<div class="pad" style="padding-bottom:0">${thumbs(o.draw[o.draw.length - 1].pics, 1)}</div>` : ''}${o.s === 'offer' ? `<div class="pad" style="padding-bottom:0"><div class="card">${priceBox(o)}</div></div>` : ''}
      ${o.s === 'done' ? `<div class="pad" style="padding-bottom:0"><div class="col">${b1('donecard', t('fo_key'), 'wa')}${b1('go', t('o_plate'), 'line', ` data-v="x/${o.plate}"`)}${b1('platecard', t('o_qr'), 'line')}${b1('byecard', t('o_bye'), 'line')}${b1('nextone', t('o_next'), 'line')}</div></div>` : ''}
      ${o.s === 'closed' ? '' : `<div class="pad" style="padding-right:4px">${tower(o.id, o.floors, o.floor)}</div>`}
      <div class="pad" style="padding-top:0">${end ? '' : `<div class="col" style="margin-bottom:14px">${b1('watchme', ic('wa') + t('o_follow'), 'wa')}${bellButton('o', o.id, O.k, t('o_alert'))}${near ? b1('nearcard', t('o_neigh', { p: pct }), 'line') : ''}</div>`}
        ${cardOf(t('o_pics'), site.length ? thumbs(site.map(p => p.id)) : '')}${cardOf(t('o_money'), o.money.length || o.next.length ? `<ul class="mny">${moneyBox(o)}</ul>` : '')}${o.s !== 'offer' && o.signed ? `<div class="card"><h2>${t('of_what')}</h2>${table(o, calc(o))}${b1('seepaper', t('o_paper'), 'line', ' style="margin-top:12px"')}</div>` : ''}
        ${o.s === 'closed' ? '' : fold(o.lift, o.chk)}
        ${o.firm.name ? `<div class="card rowb">${img('t_medal', '', 'width="54"')}<span><small>${t('o_firm')}</small><b>${esc(o.firm.name)}</b><small>${esc(o.firm.lic)}</small></span>${o.firmOk && o.firm.phone ? `<a class="ic" style="background:#E3EDFA" href="tel:${esc(o.firm.phone)}" aria-label="${t('p_call')}">${ic('call')}</a>` : ''}</div>` : ''}
        ${cardOf(t('o_msgs'), o.msgs.length ? `<ul class="msgs">${o.msgs.slice().reverse().map(m => `<li><small>${dm(m.t)}</small><span>${say(m)}</span></li>`).join('')}</ul>` : '')}
        <div class="duo">${o.s === 'closed' ? '' : b1('help', ic('call') + t('o_help'), 'line', o.help ? ' disabled' : '')}${end || o.quit ? '' : b1('stop', t('o_stop'), 'line')}</div></div>`;
  },
  async load(arg, sub) {
    const [id, k] = String(arg || '').split('.'); if (!/^[a-z0-9]{6,16}$/.test(id) || !/^[a-z0-9]{10,60}$/.test(k || '')) throw Object.assign(new Error('key'), { code: 'key' });
    O.k = k; try { set((await api('/order/' + id, { k })).order); } catch (e) { if (['gone', 'none'].includes(e.code)) keep({ orders: (mem.orders || []).filter(q => q.id !== id) }); throw e; } O.arg = arg; if (sub === 'film') { await import('./film.js'); O.words = true; }
  },
  after(arg, sub) {
    PAGES.o.leave(); const o = S.order; if (!o || O.arg !== arg) return; if (sub === 'film') return O.words ? playEnd(o) : undefined; rideTower(); $$('[data-pic-id]').forEach(i => picture(i.dataset.picId).then(d => { i.src = d; }).catch(() => {}));
    if (o.s === 'hold') { const f = () => { const e = $('#left'), n = Math.max(0, Math.ceil((o.since + 9e5 - Date.now() - O.skew) / 1000)); if (e) e.textContent = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); if (!n) { clearInterval(O.tick); again().catch(() => {}); } }; f(); O.tick = setInterval(f, 1000); }
    O.stop = watch(() => again(), 6000);
  },
  leave() { O.stop && O.stop(); O.stop = null; clearInterval(O.tick); if (O.film) { O.film(); O.film = null; } }
};
/* asks how it stands; draws only when something is new, and never under an open sheet */
const same = o => { const { now, ...x } = o; return JSON.stringify(x); };
async function again() { const was = S.order, { order } = await api('/order/' + O.id, { k: O.k }, 9000); if (!S.order || S.order.id !== order.id) return; const n = same(order) !== same(was); set(order); if (n && !$('dialog[open]')) draw(true); }
export async function picture(id) { if (!O.pics.has(id)) O.pics.set(id, api(`/order/${O.id}/see`, { k: O.k, id }).then(r => r.d, e => { O.pics.delete(id); throw e; })); return O.pics.get(id); }

/* ---------- paying ---------- */
function payBox() {
  const o = S.order, p = o.pay; if (!p) return; if (!practice()) return $('[data-do=pay]')?.click();
  sheet(`<div class="bankh">${img('t_card', '', 'width="92"')}<div><h2 style="margin:0">${t('bk_t')}</h2><p class="mut sm">${t('bk_s')}</p></div></div><p class="tot" style="text-align:center;margin:14px 0 4px">${inr(p.n)}</p><p class="mut" style="text-align:center;margin-bottom:16px">${t('mk_' + p.k)}</p><button class="b gold" data-do="paynow">${t('bk_b', { a: inr(p.n) })}</button>`);
}
Object.assign(DO, {
  pay: (v, b) => practice() ? payBox() : busy(b, async () => { const r = await act({ k: 'pay' }); if (r.bill && r.bill.url) location.href = r.bill.url; else draw(true); }),
  paynow: (v, b) => busy(b, async () => { const n = S.order.pay.n; try { await act({ k: 'pay' }); } catch (e) { if (e.code === 'state') { shut(); await again(); } throw e; } shut(); toast(t('m_got', { n: inr(n) })); draw(false); }),
  /* another time */
  move: (v, b) => busy(b, async () => { S.slots = (await api('/slots')).days; S.draft.day = ''; sheet(`<h2 style="margin-top:0">${t('b_title')}</h2><div id="slots">${slotBox(S.slots, S.draft)}</div><button class="b gold" data-do="moveto" style="margin-top:14px">${t('o_take')}</button>`); }),
  moveto: (v, b) => busy(b, async () => { try { await act({ k: 'move', slot: { d: S.draft.day, p: S.draft.part } }); } catch (e) { if (e.code === 'slot') { S.slots = (await api('/slots')).days; pickSlots(); } else if (/^(late|often|state)$/.test(e.code)) { shut(); toast(t('e_' + e.code)); throw { shown: 1 }; } throw e; } shut(); draw(true); }),
  /* drawings */
  drawok: (v, b) => busy(b, async () => { await act({ k: 'drawok' }); draw(false); }), chg: () => words2('o_chg_q', 'drawno'), help: () => words2('o_help_q', 'help'),
  sendwords: (v, b) => busy(b, async () => { const s = $('#words').value.trim(); if (s.length < 3) { toast(t('e_text')); return $('#words').focus(); } try { await act({ k: v, say: s }); } catch (e) { if (e.code === 'open') { shut(); toast(t('e_open')); return; } throw e; } shut(); toast(t(v === 'help' ? 'm_help' : 'p_sent')); draw(true); }),
  stop: () => { const o = S.order; sheet(`<h2 style="margin-top:0">${t('o_stopq')}</h2><p style="margin-bottom:16px">${stopText(o)}</p><div class="duo"><button class="b line" data-do="shut">${t('o_stopn')}</button><button class="b red" data-do="stopnow">${t('o_stopy')}</button></div>`); },
  stopnow: (v, b) => busy(b, async () => { await act({ k: 'stop' }); shut(); draw(false); }),
  seepic: async v => { try { const d = await picture(v); sheet(`<img src="${d}" alt="" style="width:100%;border-radius:14px;margin-top:52px">`, { full: true }); } catch (e) { fail(e); } },
  seepaper: (v, b) => busy(b, async () => { const r = await api(`/order/${O.id}/see`, { k: O.k, id: 'paper' }); sheet(`<div class="paper">${r.text.split('\n').map((l, i) => i ? /^\d\. /.test(l) ? `<h2>${esc(l)}</h2>` : `<p>${esc(l)}</p>` : `<h1>${esc(l)}</h1>`).join('')}<p class="mut sm">${esc(S.order.signed.name)}, ${dm(S.order.signed.t)}<br>SHA-256 ${esc(r.hash)}</p></div>`, { full: true }); }),
  /* sending on */
  watchme: (v, b) => busy(b, () => send('follow', t('tx_follow'), link('follow', S.order.pub))),
  nextone: () => { const o = S.order; S.lift = { ...LIFT, ...o.lift }; save(); S.draft = { part: 'am', name: o.name, phone: o.phone }; go('book'); },
  nearcard: () => { const p = S.order.price; S.give = { kind: 'near', o: { c: S.order.near, p: Math.floor(p.step / p.without * 100 + 1e-9) } }; go('make/near'); }, donecard: () => { S.give = { kind: 'done', o: { c: S.order.pub, stops: S.order.lift.stops } }; go('make/done'); },
  byecard: () => { S.give = { kind: 'farewell', o: { floors: S.order.lift.stops - 1 } }; go('make/farewell'); }, platecard: () => { S.gate = { c: S.order.plate, stops: S.order.lift.stops, addr: S.order.addr }; go('make/plate'); }
});
const words2 = (q, k) => { sheet(`<h2 style="margin-top:0">${t(q)}</h2><textarea id="words" class="ta" rows="4" maxlength="280" aria-label="${t(q)}"></textarea><button class="b gold" data-do="sendwords" data-v="${k}" style="margin-top:12px">${t('send')}</button>`); $('#words').focus(); };

/* ---------- reading and signing. The paper is made on this phone and once more by the server: only if both are letter for letter the same does the signature count ---------- */
const Q = { amc: false, line: 0 };
const paperHtml = () => paper(paperFor(S.order, Q.amc), lang).map(([k, a, b]) => k === 'row' || k === 'sum' ? `<p class="pr${k === 'sum' ? ' ps' : ''}"><span>${esc(a)}</span><b>${esc(b)}</b></p>` : k === 'h1' || k === 'h2' ? `<${k}>${esc(a)}</${k}>` : `<p${k === 'b' ? ' class="pb"' : ''}>${esc(a)}</p>`).join('');
const wipe = () => { const c = $('#pad'); if (!c) return; c.width = 900; c.height = 340; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 340); g.strokeStyle = '#B7C6D8'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 270); g.lineTo(840, 270); g.stroke(); Q.line = 0; };
DO.sign = () => {
  const o = S.order; Q.amc = !!o.price.deals.amc; sheet(`<h2 style="margin-top:0;padding-right:56px">${t('sg_t')}</h2><button class="deal" data-do="signamc" aria-pressed="${Q.amc}">${img('t_wrench')}<span>${t('d_amc', { n: o.price.visits, a: inr(o.price.amc) })}<small>${t('less', { a: inr(o.price.step) })}</small></span><i class="tg"></i></button><div class="paper" id="paper">${paperHtml()}</div>
    <label class="f">${t('sg_name')}<input id="sname" maxlength="60" value="${esc(o.name)}" autocomplete="name"></label><p class="q" style="margin:14px 0 6px"><span>${t('sg_here')}</span><button class="b line" style="width:auto;min-height:42px;font-size:15px" data-do="padclear">${t('sg_clear')}</button></p><canvas id="pad" class="signpad" aria-label="${t('sg_here')}"></canvas>
    <label class="yesb"><input type="checkbox" id="syes"><span>${t('sg_yes')}</span></label><button class="b gold" data-do="signnow">${t('sg_b')}: ${inr(calc(o, Q.amc).total)}</button>`, { full: true }); wipe();
};
let pen = null; const at = (c, e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width, (e.clientY - r.top) * 340 / r.height]; };
document.addEventListener('pointerdown', e => { if (e.target.id !== 'pad') return; pen = { id: e.pointerId, p: at(e.target, e) }; e.target.setPointerCapture(e.pointerId); e.preventDefault(); });
document.addEventListener('pointermove', e => { if (!pen || e.pointerId !== pen.id || e.target.id !== 'pad') return; const g = e.target.getContext('2d'); for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e)) { const p = at(e.target, q); g.strokeStyle = '#0A2142'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pen.p); g.lineTo(...p); g.stroke(); Q.line += Math.hypot(p[0] - pen.p[0], p[1] - pen.p[1]); pen.p = p; } });
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (pen && e.pointerId === pen.id) pen = null; });
Object.assign(DO, {
  padclear: wipe, signamc: (v, b) => { Q.amc = !Q.amc; b.setAttribute('aria-pressed', Q.amc); $('#paper').innerHTML = paperHtml(); $('[data-do=signnow]').textContent = `${t('sg_b')}: ${inr(calc(S.order, Q.amc).total)}`; wipe(); },
  signnow: (v, b) => busy(b, async () => {
    const name = $('#sname').value.trim(); if (name.length < 2) { toast(t('e_name')); return $('#sname').focus(); } if (Q.line < 120) { toast(t('e_sign')); return $('#pad').scrollIntoView({ block: 'center' }); } if (!$('#syes').checked) { toast(t('e_agree')); return $('#syes').focus(); }
    const o = S.order, hash = await print256(paperText(paperFor(o, Q.amc), lang)), pic = await api(`/order/${O.id}/pic`, { k: O.k, at: 'sign', data: $('#pad').toDataURL('image/jpeg', .7) });
    try { await act({ k: 'sign', name, pic: pic.id, amc: Q.amc, hash, lang }); } catch (e) { if (e.code === 'changed') { await again(); $('#paper').innerHTML = paperHtml(); wipe(); toast(t('e_changed')); $('dialog.shd').scrollTop = 0; throw { shown: 1 }; } if (['state', 'ended'].includes(e.code)) { shut(); toast(t('e_' + e.code)); await again(); draw(true); throw { shown: 1 }; } throw e; }
    shut(); draw(false);
  })
});

/* ---------- the film of this lift, from the firm's own photos ---------- */
const filmPage = o => `${strip()}<div class="mk">${bar(1)}<div class="pad" style="padding-bottom:4px"><h1 class="h1">${t('hf_1')}</h1><div class="cardpic door"><canvas id="fv" width="720" height="1280" role="img" aria-label="${t('hf_1')}" data-do="playfilm"></canvas><button class="playb" data-do="playfilm" aria-label="${t('do_again')}" hidden>${ic('next')}</button></div></div></div><div class="pad"><label class="f" style="margin:0">${t('hf_n')}<input id="fname" maxlength="40" value="${esc(O.fname || '')}" autocomplete="off"></label><p class="mut sm" id="fimsg" hidden>${t('fi_no')}</p></div><div class="dock duo"><button class="b line" data-do="sendend">${t('fi_link')}</button><button class="b gold" data-do="mkend">${t('fi_make')}</button></div>`;
const FILMED = ['check', 'rails', 'doors', 'motor', 'tests', 'lic'];
async function playEnd(o) {
  const F = await import('./film.js'), im = d => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = d; }), when = { check: o.floors[0].t, rails: o.fit.rails && o.fit.rails.t, doors: o.fit.doors && o.fit.doors.t, motor: o.fit.motor && o.fit.motor.t, tests: o.tests && o.tests.t, lic: o.gov.lic && o.gov.lic.t };
  const list = FILMED.flatMap(k => o.pics.filter(p => p.at === k).slice(k === 'check' ? 0 : -1).slice(0, 1).map(p => [p.id, k])), shots = []; for (const [id, k] of list) { try { shots.push(F.shotOf(await im(await picture(id)), k, when[k])); } catch { /* one photo less */ } }
  if (!$('#fv')) return; const url = link('done', o.pub); O.film = F.stopFilm; O.make = () => F.buildFilm(shots, (O.fname || '').trim(), url); F.playThis(O.make);
}
document.addEventListener('input', e => { if (e.target.id === 'fname') { O.fname = e.target.value; clearTimeout(O.wait); O.wait = setTimeout(async () => { if ($('#fv') && O.make) (await import('./film.js')).playThis(O.make); }, 700); } });
Object.assign(DO, { sendend: (v, b) => busy(b, () => send('done', t('hf_2'), link('done', S.order.pub))), mkend: (v, b) => busy(b, async () => (await import('./film.js')).make(b, O.make(), 'done', t('hf_2'), link('done', S.order.pub))) });
export { O, why, waLink, L, waB };
