/* asks.js: the real enquiries on the owner's page: switching them on, the list, and what can be done with one: call, write, pass on to the firm, set how far it is. */
import { quoteNo } from '../engine.js';
import { $, $$, esc, t, tIn, inr, ic, img, day, dayOf, lang, waLink, mem } from '../ui.js';
import { api } from '../net.js';
import { DO, gplus, tel } from '../state.js';
import { doorOf, doorLine } from '../doorway.js';
import { dm } from '../tower.js';
import { saveFile } from '../share.js';
import { sheet, shut } from '../sheet.js';
import '../words-ask.js';
import { waBox, waOf, wireWa, nextOf, auto } from './wa.js';
import { words, nameOf } from '../wa-texts.js';
import '../words-legal.js';
import { lawLines, which } from '../law.js';

const STEPS = ['new', 'called', 'visit', 'won', 'lost'], typed = {}, set = {}, on = s => { const q = day(s); return `${q.w} ${q.n} ${q.m}`; };
/* words for WhatsApp are no web page: the signs go back to what was typed */
const plain = s => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k])), wa = (no, words) => no ? `https://wa.me/91${no}?text=${encodeURIComponent(plain(words))}` : waLink(plain(words));
/* the selfies: each is fetched when its enquiry is open, and kept only as long as this page is open */
const faces = new Map(), fill = () => { for (const b of $$('[data-face]')) { const id = b.dataset.face, put = () => { b.innerHTML = `<img src="${faces.get(id)}" alt="${t('oa_face')}" style="width:100%;height:100%;object-fit:cover">`; }; if (b.firstElementChild && b.firstElementChild.tagName === 'IMG' || !b.closest('details').open) continue; if (faces.has(id)) { put(); continue; } if (b.dataset.on) continue; b.dataset.on = 1; api('/owner/face', { s: mem.os, id }).then(r => { if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.d)) return; faces.set(id, r.d); fill(); }).catch(() => { delete b.dataset.on; }); } };
document.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS') fill(); }, true);
const mapOf = g => `https://www.google.com/maps/search/?api=1&query=${+g.lat},${+g.lng}`, far = m => m < 1000 ? Math.max(10, Math.ceil(m / 10) * 10) + ' m' : Math.ceil(m / 1000) + ' km';
const meOf = q => `<div style="display:flex;gap:12px;align-items:center;margin:8px 0">${q.face ? `<button data-do="askface" data-face="${esc(q.id)}" data-v="${esc(q.id)}" aria-label="${t('oa_face')}" style="width:88px;height:88px;border-radius:18px;overflow:hidden;flex:none;background:#DDE6F0;padding:0"></button>` : ''}<div style="flex:1;min-width:0">${q.face ? '' : `<p class="mut sm">${t('oa_noface')}</p>`}${q.gps ? `<a class="b pale" target="_blank" rel="noopener noreferrer" href="${esc(mapOf(q.gps))}">${ic('pin')}${t('oa_map')}</a><p class="mut sm" style="margin-top:6px">${t('oa_near', { m: far(q.gps.acc) })}</p>` : `<p class="mut sm">${t('oa_nogps')}</p>`}</div></div>`;
export const isOn = d => !!(d.cfg.ask && d.cfg.ask.on), news = d => d.asks.filter(q => !q.gone && q.s === 'new').length;
const lawLine = (l, g = lang) => lawLines(l, (k, v) => tIn(g, k, v)).join('; ');
const liftLine = (l, g = lang) => `${tIn(g, 'gplus', { n: l.stops - 1 })}, ${tIn(g, 'ppl', { n: l.cap })}, ${tIn(g, 'c_' + l.cabin)}, ${doorLine(doorOf(l), g)}`;

const form = d => {
  const c = d.cfg.ask || {}, s = d.cfg.seller || {}, v = (k, was) => esc(set[k] === undefined ? was || '' : set[k]);
  return `<label class="f">${t('oa_name')}<input id="oa_name" data-oa="name" maxlength="80" autocomplete="organization" value="${v('name', (s.name || '').replace(/ \(practice\)$/, ''))}"></label><label class="f">${t('oa_tel')}<input id="oa_tel" data-oa="tel" maxlength="16" type="tel" inputmode="tel" autocomplete="tel-national" value="${v('tel', c.tel || s.tel)}"></label><label class="f">${t('oa_wa')}<input id="oa_wa" data-oa="wa" maxlength="16" type="tel" inputmode="tel" autocomplete="off" value="${v('wa', c.wa && c.wa !== c.tel ? c.wa : '')}"></label><p class="err" id="oa_err" role="alert" hidden></p><p class="mut sm" style="margin:10px 0 12px">${t('oa_pub')}</p>`;
};
const rough = d => d.cfg.sample ? `<p class="note" style="margin-bottom:12px">${img('t_calc')}<span>${t('oa_est')}</span></p>` : '';
const waTo = (q, d) => { const k = nextOf(q), c = d.cfg.ask || {}; return k && c.tel ? `https://wa.me/91${q.phone}?text=${encodeURIComponent(words(k, q, c.tel))}` : wa(q.phone, tIn(q.lang, 'oa_hi', { name: nameOf(q, q.lang), s: d.cfg.seller.name, n: q.no })); };
function one(q, i, d, open) {
  if (q.gone) return `<li class="off"><p class="mut sm" style="padding:12px 0"><b>${t('aq_no', { n: q.no })}</b>, ${dm(q.t)}. ${t(q.gone === 'cust' ? 'oa_gone' : 'aq_gone')}</p></li>`;
  const f = d.firms.find(x => x.on && x.phone && !/^SAMPLE/.test(x.lic)), n = '+91 ' + q.phone.slice(0, 5) + ' ' + q.phone.slice(5), id = `data-id="${esc(q.id)}"`, key = 'ask' + q.id, val = (k, was) => esc(typed[q.id + k] === undefined ? was || '' : typed[q.id + k]);
  return `<li><details data-fold="${key}"${open[key] === undefined ? i === 0 && q.s === 'new' ? ' open' : '' : open[key] ? ' open' : ''}><summary><span><b>${q.name ? esc(q.name) : n}</b><small>${q.area ? esc(q.area) + ', ' : ''}${dm(q.t)}</small></span><span class="r"><i class="chip st_${q.s}">${t('oa_' + q.s)}</i></span></summary><div class="odd">
      <p><b>${t('oa_call', { w: t('ak_' + q.when) })}</b></p>${q.face || q.gps ? meOf(q) : ''}${q.visit ? `<p>${t('oa_day')}: <b>${on(q.visit)}</b></p>` : ''}<p>${esc(q.law ? lawLine(q.law) : liftLine(q.lift))}</p><p>${q.law ? '' : `${inr(q.est)}${q.rough ? ` (${t('est_w')})` : ''} · `}${t('aq_no', { n: q.no })}${q.quo ? ` · ${t('qn_no', { n: quoteNo(q.quo) })}` : ''}</p>${q.say ? `<p class="said">${esc(q.say)}</p>` : ''}
      <div class="col" style="margin-top:10px"><a class="b gold" href="tel:+91${esc(q.phone)}">${ic('call')}${n}</a><div class="duo"><a class="b wa" target="_blank" rel="noopener" href="${esc(waTo(q, d))}">${ic('wa')}WhatsApp</a><a class="b line" target="_blank" rel="noopener" href="${esc(wa(f && f.phone, t('oa_ftx', { n: q.no, name: q.name || '–', phone: q.phone, area: q.area || '–', lift: plain(q.law ? lawLine(q.law) : liftLine(q.lift)).replace(/[.।]$/, '') })))}">${t('oa_firm')}</a></div></div>${waOf(q, d)}
      <div class="cabs three" style="margin-top:12px">${STEPS.map(s => `<button data-do="askstep" ${id} data-v="${s}" aria-pressed="${q.s === s}">${t('oa_' + s)}</button>`).join('')}</div>
      <label class="f">${t('oa_note')}<textarea class="ta" rows="2" maxlength="500" data-an="${esc(q.id)}note">${val('note', q.note)}</textarea></label><div class="duo" style="margin-top:10px"><button class="b pale" data-do="asknote" ${id}>${t('ow_save')}</button><button class="b line" data-do="askkill" ${id}>${t('aq_delb')}</button></div></div></details></li>`;
}
export function askBox(d, open, more) {
  queueMicrotask(fill); for (const id of faces.keys()) if (!d.asks.some(q => q.id === id && !q.gone)) faces.delete(id);
  const l = d.asks, live = l.filter(q => !q.gone);
  if (!isOn(d)) return `<div class="card" id="asks"><h2>${t('oa_t')}</h2><p class="mut" style="margin:-4px 0 6px">${t('oa_s')}</p>${form(d)}${rough(d)}<button class="b gold" data-do="askon">${t('oa_go')}</button></div>${l.length ? list(d, l, live, open, more) : ''}${waBox(d, open)}`;
  return `<div class="card" id="asks"><h2>${t('oa_t')}${news(d) ? ` <i class="chip st_new">${t('oa_n', { n: news(d) })}</i>` : ''}</h2>${l.length ? '' : `<p class="mut">${t('oa_none')}</p>`}${l.length ? inside(d, l, live, open, more) : ''}${d.cfg.sample ? `<div style="margin-top:12px">${rough(d)}</div>` : ''}<details class="det" data-fold="askset"${open.askset ? ' open' : ''}><summary><span>${t('oa_set')}</span></summary><div class="in">${form(d)}<button class="b gold" data-do="askon">${t('ow_save')}</button><button class="b line" data-do="askoff" style="margin-top:10px">${t('oa_stop')}</button></div></details></div>${waBox(d, open)}`;
}
const inside = (d, l, live, open, more) => `<ul class="ords">${l.slice(0, more ? 400 : 10).map((q, i) => one(q, i, d, open)).join('')}</ul>${l.length > 10 && !more ? `<button class="b line" data-do="askmore" style="margin-top:10px">${t('mk_all')}</button>` : ''}${live.length ? `<button class="b pale" data-do="askcsv" style="margin-top:10px">${t('oa_csv')}</button>` : ''}`;
const list = (d, l, live, open, more) => `<div class="card">${inside(d, l, live, open, more)}</div>`;

/* the list for Excel. A cell that starts with one of these signs would be worked out as a sum: it gets a ' in front */
export function csv(l) {
  const cell = v => { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[",;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }, head = ['No.', 'Date', 'Name', 'Phone', 'Area', 'Call', 'State', 'Site check', 'Floors', 'Persons', 'Price', 'Estimate', 'Quotation', 'Customer wrote', 'Note', 'Lift already runs', 'Lifts', 'Missing by law', 'Not known'];
  return '\ufeff' + [head, ...l.filter(q => !q.gone).map(q => [q.no, dayOf(q.t), q.name, q.phone.slice(0, 5) + ' ' + q.phone.slice(5), q.area, tIn('en', 'ak_' + q.when), tIn('en', 'oa_' + q.s), q.visit, ...(q.law ? [q.law.f, '', '', ''] : [q.lift.stops, q.lift.cap, q.est, q.rough ? 'yes' : 'no']), q.quo ? quoteNo(q.quo) : '', q.say, q.note, ...(q.law ? ['yes', q.law.n, ...['n', 'd'].map(a => which(q.law.s, a).map(z => tIn('en', 'lx_' + z[0])).join(', '))] : ['', '', '', ''])])].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

document.addEventListener('input', e => { const x = e.target.dataset; if (!x) return; if (x.oa) { set[x.oa] = e.target.value; const m = $('#oa_err'); if (m) m.hidden = true; } if (x.an) typed[x.an] = e.target.value; });
/* what the page of the owner gives: V its data, send to the server, doing for a button that works, ask before something goes away */
export function wire(V, { send, doing, ask, draw }) {
  wireWa(V, { send, doing, ask, draw });
  const bad = (k, w) => { const m = $('#oa_err'), f = $('#oa_' + k); m.textContent = t(w); m.hidden = false; f.focus(); f.scrollIntoView({ block: 'center' }); };
  Object.assign(DO, {
    askon: doing(async () => { const g = k => $('#oa_' + k).value.trim(); if (g('name').length < 2) return bad('name', 'e_name'); if (!tel(g('tel'))) return bad('tel', 'e_phone'); if (g('wa') && !tel(g('wa'))) return bad('wa', 'e_phone'); await send({ k: 'ask', on: true, name: g('name'), tel: tel(g('tel')), wa: tel(g('wa')) }, 'oa_ok'); for (const k in set) delete set[k]; V.open.askset = false; draw(true); }),
    askoff: () => ask(t('oa_stop') + '?', 'askoffnow', '', t('oa_stop'), 1), askoffnow: doing(async () => { await send({ k: 'ask', on: false }, 'oa_offn'); shut(); }),
    askstep: doing(async (s, b) => { const id = b.dataset.id, q = V.d.asks.find(x => x.id === id); V.open['ask' + id] = true; if (s === 'won' && q.s !== 'won' && auto(q, V.d) && !q.wa.log.some(m => m.k === 'won')) return ask(t('wa_wonq'), 'askwon', id, t('oa_won')); if (s !== 'visit') return send({ k: 'asked', id, s }); const min = dayOf(Date.now()); sheet(`<h2 style="margin-top:0">${t('oa_day')}</h2><label class="f"><input id="oa_day" type="date" min="${min}" value="${esc(q.visit || dayOf(Date.now() + 864e5))}" aria-label="${t('oa_day')}"></label><button class="b gold" data-do="askday" data-id="${esc(id)}" style="margin-top:14px">${t('ow_save')}</button>`); }),
    askwon: doing(async id => { await send({ k: 'asked', id, s: 'won' }); shut(); }),
    askday: doing(async (v, b) => { const d = $('#oa_day').value; if (!d) return $('#oa_day').focus(); await send({ k: 'asked', id: b.dataset.id, s: 'visit', d }); shut(); }),
    asknote: doing(async (v, b) => { const id = b.dataset.id, x = b.closest('.odd').querySelector('[data-an]'); V.open['ask' + id] = true; await send({ k: 'asked', id, note: x.value.trim() }); delete typed[id + 'note']; draw(true); }),
    askkill: (v, b) => ask(t('oa_delq'), 'askkillnow', b.dataset.id, t('aq_delb'), 1), askkillnow: doing(async id => { await send({ k: 'askdel', id }); delete typed[id + 'note']; shut(); }),
    askface: id => { if (faces.has(id)) sheet(`<img src="${faces.get(id)}" alt="${t('oa_face')}" style="width:100%;border-radius:20px"><button class="b line" data-do="shut" style="margin-top:12px">${t('close')}</button>`); else fill(); },
    askmore: () => { V.askmore = 1; draw(true); }, askcsv: () => saveFile(new Blob([csv(V.d.asks)], { type: 'text/csv;charset=utf-8' }), `AIEC-enquiries-${dayOf(Date.now())}.csv`)
  });
}
