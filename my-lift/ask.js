/* ask.js: a real enquiry. The customer writes name and number, the office calls. Two pages: the form, and the page of one enquiry with its number, how far it is, and a button that deletes the name again. */
import { doorOf, doorLine } from './doorway.js';
import { LIFT, cleanLift, inr, quoteNo } from './engine.js';
import { $, esc, t, img, bar, ic, mem, keep, lang, toast, day, rnd } from './ui.js';
import './words-order.js';
import './words-quo.js';
import './words-ask.js';
import { ready3, cleanLaw, lawLines, LIFTS, FLOORS } from './law.js';
import { mine } from './legal.js';
import { mine as face, retake } from './selfie.js';
import { S, B, PAGES, DO, app, go, swap, strip, wait, busy, draw, watch, asking, rough, quoFor, gplus, quote, show, tel, askCard } from './state.js';
import { api, getBook } from './net.js';
import { sheet, shut } from './sheet.js';

const A = { arg: '', id: '', k: '', d: null, gone: false, stop: null, law: false }, WHEN = ['any', 'm', 'a', 'e'], on = s => { const q = day(s); return `${q.w} ${q.n} ${q.m}`; };
/* whom to call: a tap on a phone, and WhatsApp with the first words already there */
export const reach = (a, words) => `<div class="duo"><a class="b pale" href="tel:+91${esc(a.tel)}">${ic('call')}${t('aq_call')}</a><a class="b wa" href="https://wa.me/91${esc(a.wa)}?text=${encodeURIComponent(words)}" target="_blank" rel="noopener">${ic('wa')}${t('aq_wa')}</a></div>`;
const FIELDS = [['name', 'b_name', 60, 'name', ''], ['phone', 'b_phone', 16, 'tel-national', ' type="tel" inputmode="tel"'], ['area', 'ak_area', 120, 'address-level2', '']];
const liftLine = l => `${gplus(l.stops)}, ${t('ppl', { n: l.cap })}, ${t('c_' + l.cabin)}`;

/* about a lift that already runs: its nine answers, how many lifts, how many floors. No price is shown: that comes when somebody has seen it */
const lawOf = () => cleanLaw({ s: mine().s, n: S.draft.lifts || 1, f: S.draft.floors || Math.max(FLOORS[0], S.lift.stops) });
const count = (k, w, v, [a, b]) => `<div class="rowq"><span>${t(w)}</span><span class="step"><button data-do="akn" data-id="${k}" data-v="-1" aria-label="${t('less1')}"${v <= a ? ' disabled' : ''}>${ic('minus')}</button><output>${v}</output><button data-do="akn" data-id="${k}" data-v="1" aria-label="${t('more')}"${v >= b ? ' disabled' : ''}>${ic('plus')}</button></span></div>`;
const lawCard = l => `<div class="card"><h2>${t('lg_what')}</h2>${count('lifts', 'lg_lifts', l.n, LIFTS)}${count('floors', 'lg_floors', l.f, FLOORS)}<ul class="facts" style="margin-top:6px">${lawLines(l, t).slice(1).map(q => `<li>${q}</li>`).join('')}</ul><button class="b pale" data-do="go" data-v="legal" style="margin-top:8px">${t('ow_edit')}</button></div>`;

/* the selfie of this visit and the place of the phone go along, with a yes that is given anew for each enquiry */
const meCard = d => `<div class="card sfa" id="akp"><h2>${t('ak_me')}</h2><div class="r">${face() ? `<img src="${face()}" alt="${t('sf_alt')}">` : `<span>${ic('cam')}</span>`}<div><p>${t('ak_mes')}</p><button class="b pale" data-do="akface">${ic('cam')}${t(face() ? 'sf_more' : 'sf_file')}</button></div></div><label class="sfy"><input type="checkbox" id="ak_yes"${d.yes ? ' checked' : ''}><span>${t('ak_yes')}</span></label></div>`;
/* where the phone is, or nothing when the person or the phone says no. Asked again within five minutes it is the same place. Some browsers never answer: then half a minute is enough */
const where = d => d.spot && Date.now() - d.spot.t < 3e5 ? Promise.resolve(d.spot.p) : new Promise(ok => {
  if (!navigator.geolocation) return ok(null); const timer = setTimeout(() => ok(null), 3e4);
  navigator.geolocation.getCurrentPosition(q => { clearTimeout(timer); const c = q.coords, p = { lat: +c.latitude.toFixed(5), lng: +c.longitude.toFixed(5), acc: Math.ceil(c.accuracy || 0) }; d.spot = { p, t: Date.now() }; ok(p); }, () => { clearTimeout(timer); ok(null); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 6e4 });
});

/* ---------- the form ---------- */
PAGES.ask = {
  help: v => v === 'law' ? 'ask_law' : 'ask',
  html(v) {
    if (!B()) return wait(); const law = A.law = v === 'law'; if (!asking() || law && !ready3(mine().s)) { queueMicrotask(() => swap(law ? 'legal' : 'book')); return wait(); }
    const d = S.draft, l = S.lift, q = quoFor(l), p = quote(), w = mem.who; if (w) for (const k of ['name', 'phone', 'area']) if (d[k] === undefined && w[k]) d[k] = w[k];
    return `${strip('ask')}<div class="bookh">${bar(1)}<div class="bookt"><div><h1 class="h1">${t(law ? 'la_h' : 'ak_h')}</h1><p class="lead">${t('ak_s')}</p></div>${img('p_qc', '', 'width="118"')}</div></div>
      <div class="pad">${askCard()}<div class="card" id="akf">${FIELDS.map(([k, s, n, a, more]) => `<label class="f">${t(s)}<input id="ak_${k}" data-ak="${k}" maxlength="${n}" autocomplete="${a}"${more} value="${esc(d[k] || '')}"></label>`).join('')}
          <p class="q" style="font-size:17px;margin:14px 0 0">${t('ak_when')}</p><div class="cabs two" id="ak_w" style="margin-top:8px">${WHEN.map(k => `<button data-do="akwhen" data-v="${k}" aria-pressed="${(d.when || 'any') === k}">${t('ak_' + k)}</button>`).join('')}</div>
          <label class="f">${t('ak_say')}<textarea id="ak_say" data-ak="say" class="ta" rows="3" maxlength="500">${esc(d.say || '')}</textarea></label>${S.shop.ask.auto ? `<label class="sfy"><input type="checkbox" id="ak_wa"${d.wa ? ' checked' : ''}><span>${t('ak_wayes')}<small class="mut" style="display:block;font-weight:400">${t('ak_was')}</small></span></label>` : ''}</div>
        ${law ? lawCard(lawOf()) : `<div class="card yourl"><canvas data-mini="${doorOf(l)}" width="220" height="250" role="img" aria-label="${esc(doorLine(doorOf(l), lang))}"></canvas><div><h2>${t('my_t')}</h2><p><b>${liftLine(l)}</b></p><p>${esc(doorLine(doorOf(l), lang))}</p><p><b>${p.on.length ? inr(p.total) : show(p)}</b>${rough() ? ` <i class="chip est">${t('est_w')}</i>` : ''}</p><button class="b pale" data-do="go" data-v="lift">${t('ow_edit')}</button></div></div>`}
        ${q && !law ? `<p class="good" style="margin-bottom:12px">${img('t_paper')}<span>${t('qa_on', { n: quoteNo(q) })}</span></p>` : ''}${meCard(d)}<p class="err" id="err" role="alert" hidden></p><button class="b line" id="ak_no" data-do="asknow" data-v="nogps" style="margin-bottom:12px" hidden>${t('ak_no')}</button><p class="mut sm priv">${ic('lock')}<span>${t('ak_priv')}</span></p>
        <button class="b gold" data-do="asknow">${ic('call')}${t('ask_b')}</button><div style="margin-top:12px">${reach(S.shop.ask, t('aq_waq'))}</div></div>`;
  },
  /* the chosen door opens and shuts beside the words */
  after: () => import('./doors.js').then(m => m.live(), () => {})
};
app.addEventListener('change', e => { if (e.target.id === 'ak_wa') S.draft.wa = e.target.checked; if (e.target.id === 'ak_yes') { S.draft.yes = e.target.checked; const x = $('#err'); if (x) x.hidden = true; } });
app.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.ak; if (k) { S.draft[k] = e.target.value; const x = $('#err'); if (x) x.hidden = true; } });
const wrong = (k, code) => { const f = $('#ak_' + k), x = $('#err'); if (x && f) { x.textContent = t('e_' + code); x.hidden = false; f.closest('label').after(x); f.focus(); f.scrollIntoView({ block: 'center' }); } };

const say = (code, more) => { const x = $('#err'), c = $('#akp'); if (!x || !c) return; x.textContent = t(code); x.hidden = false; c.after(x); $('#ak_no').hidden = !more; if (more) x.after($('#ak_no')); c.scrollIntoView({ block: 'center' }); };

/* ---------- one enquiry ---------- */
const STEP = { new: 1, called: 2, visit: 2, won: 4, lost: 4 }, HEAD = { new: 'aq_h', called: 'aq_h', visit: 'aq_h', won: 'aq_h', lost: 'aq_h' };
const forget = id => { keep({ asks: (mem.asks || []).filter(q => q.id !== id), who: null, askk: null }); for (const k of ['name', 'phone', 'area', 'say', 'addr']) delete S.draft[k]; };
PAGES.a = {
  help: arg => A.arg !== arg ? '' : A.gone ? 'a_gone' : A.d ? 'a' : '',
  html(arg) {
    if (A.arg !== arg || !A.d && !A.gone) return wait();
    if (A.gone) return `${strip()}${bar(1)}<div class="pad" style="text-align:center;padding-top:40px">${img('t_shield', '', 'width="120" style="margin:0 auto 14px"')}<h1 class="h1" style="text-align:center;margin-bottom:18px">${t('aq_gone')}</h1><button class="b gold" data-do="go" data-v="ask">${t('aq_again')}</button><button class="b line" data-do="home" style="margin-top:10px">${t('home_b')}</button></div>`;
    const a = A.d.ask, n = STEP[a.s], line = (k, v) => v ? `<li><small>${k}</small><b>${v}</b></li>` : '';
    return `<div class="now">${strip('ask')}${bar(1)}<p class="who1">${t('o_hi', { n: a.name })}</p><div class="nowt"><div><p class="who">${t('aq_no', { n: a.no })}</p><h1>${t(HEAD[a.s])}</h1></div>${img(a.s === 'won' ? 't_ok' : 'p_qc', '', 'width="104"')}</div><p>${t(a.law && a.s === 'won' ? 'aq_wonl' : 'aq_' + a.s, { d: a.visit ? on(a.visit) : '' })}</p></div>
      <div class="pad">${A.d.tel ? `<div style="margin-bottom:14px">${reach(A.d, t('aq_watx', { n: a.no }))}<p class="mut sm" style="text-align:center;margin-top:8px">+91 ${esc(A.d.tel.slice(0, 5))} ${esc(A.d.tel.slice(5))}</p></div>` : ''}
        ${a.s === 'lost' ? `<button class="b gold" data-do="go" data-v="${a.law ? 'ask/law' : 'ask'}" style="margin-bottom:14px">${t('aq_again')}</button>` : `<div class="card"><ol class="how asks">${['t_paper', 't_help', 't_tape', 't_pen'].map((p, i) => `<li class="${i < n ? 'did' : i === n ? 'next' : ''}">${img(p)}<span>${t('aq_s' + (i + 1))}</span>${i < n ? ic('tick') : ''}</li>`).join('')}</ol></div>`}
        <div class="card"><h2>${t('aq_what')}</h2><ul class="facts">${a.law ? line(t('my_t'), lawLines(a.law, t).join('<br>')) : line(t('my_t'), `${liftLine(a.lift)}, ${esc(doorLine(doorOf({ ...LIFT, ...a.lift }), lang))}`) + line(t(a.rough ? 'est_w' : 'qn_tot'), inr(a.est))}${a.quo ? line(t('qn_t'), quoteNo(a.quo)) : ''}${line(t('b_name'), esc(a.name))}${line(t('b_phone'), '+91 ' + esc(a.phone))}${line(t('ak_area'), esc(a.area))}${line(t('ak_when'), t('ak_' + a.when))}${line(t('ak_say').split('?')[0] + '?', esc(a.say))}${line(t('aq_with'), [a.face && t('sf_alt'), a.spot && t('aq_spot')].filter(Boolean).join(', '))}</ul></div>
        <h2 class="wh">${t('aq_while')}</h2>${(a.law ? [['make/legal', 't_shield', 'lg_send'], ['make/lboard', 't_paper', 'lg_a4']] : [['make/lift', 'cab6', 'send_fam'], ['make/quo', 't_paper', 'mk_quot'], ['docs', 't_plan', 'mo_docs']]).map(([v, p, w]) => `<button class="card rowb" data-do="go" data-v="${v}">${img(p, '', 'width="52"')}<span><b>${t(w)}</b></span>${ic('next')}</button>`).join('')}
        ${a.wa ? `<div class="card"><p>${t('aq_waon')}</p><button class="b pale" data-do="askwaoff" style="margin-top:10px">${t('aq_waoff')}</button></div>` : ''}<button class="b line" data-do="askdel">${t('aq_del')}</button></div>`;
  },
  async load(arg) {
    const [id, k] = String(arg || '').split('.'); if (!/^[0-9a-f]{12}$/.test(id) || !/^[a-z0-9]{24}$/.test(k || '')) throw Object.assign(new Error('key'), { code: 'key' });
    if (A.arg !== arg) Object.assign(A, { arg, id, k, d: null, gone: false }); await look();
  },
  after(arg) { PAGES.a.leave(); if (A.arg === arg && A.d) A.stop = watch(async () => { const was = JSON.stringify(A.d.ask); await look(); if ((A.gone || JSON.stringify(A.d.ask) !== was) && !$('dialog[open]')) draw(true); }, 20000); },
  leave() { A.stop && A.stop(); A.stop = null; }
};
async function look() { const id = A.id; try { const d = await api('/ask/' + id, { k: A.k }); if (A.id === id) A.d = d; } catch (e) { if (e.code !== 'gone') { if (A.d) return; throw e; } if (A.id === id) { A.gone = true; A.d = null; } if ((mem.asks || []).some(q => q.id === id)) forget(id); } }

Object.assign(DO, {
  akface: () => retake(() => dispatchEvent(new Event('hashchange'))),
  akwhen: v => { S.draft.when = v; $('#ak_w').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  akn: (v, b) => { const l = lawOf(), k = b.dataset.id, [a, z] = k === 'lifts' ? LIFTS : FLOORS; if (!l) return; S.draft[k] = Math.max(a, Math.min(z, (k === 'lifts' ? l.n : l.f) + +v)); draw(true); },
  asknow: (v, b) => busy(b, async () => {
    const d = S.draft, w = k => String(d[k] || '').replace(/\s+/g, ' ').trim(), name = w('name'), area = w('area'), phone = tel(d.phone); if (name.length < 2) return wrong('name', 'name'); if (!phone) return wrong('phone', 'phone'); if (area.length < 2) return wrong('area', 'area');
    if (!face()) return say('e_face'); if (!d.yes) return say('e_akyes'); const gps = await where(d); if (!gps && v !== 'nogps') return say('e_where', true); $('#ak_no') && ($('#ak_no').hidden = true);
    const law = A.law ? lawOf() : null, q = law ? null : quoFor(S.lift), body = { name, phone, area, when: d.when || 'any', say: w('say'), ...(law ? { law } : { lift: cleanLift({ ...LIFT, ...S.lift }), deals: Object.fromEntries(Object.entries(S.deals).filter(([, x]) => x)) }), lang, r: mem.ref || '', ...(q ? { quo: { at: q.at, no: q.no, seal: q.seal } } : {}) };
    /* the key is made here and kept until the answer is there: the same words sent again over a weak network stay one enquiry, other words are a new one. The picture and the place do not count: they are a little different each time */
    const s = JSON.stringify(body); if (!mem.askk || mem.askk.s !== s) keep({ askk: { k: rnd(24), s } }); const k = mem.askk.k;
    let r; try { r = await api('/ask', { k, ...body, agree: true, ...(S.shop.ask.auto && d.wa ? { wa: true } : {}), face: face(), ...(gps ? { gps } : {}) }, 40000); } catch (e) { if (e.code === 'gone') keep({ askk: null }); if (e.code === 'off') { toast(t('e_off')); try { S.shop = await getBook(true); } catch { /* the page stays */ } if (!asking()) go(''); throw { shown: 1 }; } throw e; }
    keep({ asks: [{ id: r.ask.id, k, no: r.ask.no, t: r.ask.t }, ...(mem.asks || []).filter(x => x.id !== r.ask.id)].slice(0, 8), askk: null, who: { ...(mem.who || {}), name, phone, area }, won: 1 }); dispatchEvent(new Event('won')); delete d.say; delete d.yes; delete d.wa; delete d.spot;
    Object.assign(A, { arg: `${r.ask.id}.${k}`, id: r.ask.id, k, d: r, gone: false }); swap('a/' + A.arg);
  }),
  askdel: () => sheet(`<h2 style="margin-top:0">${t('aq_delq')}</h2><div class="duo" style="margin-top:14px"><button class="b line" data-do="shut">${t('back')}</button><button class="b red" data-do="askdelnow">${t('aq_delb')}</button></div>`),
  askwaoff: (v, b) => busy(b, async () => { A.d = await api(`/ask/${A.id}/waoff`, { k: A.k }); toast(t('aq_waoffn')); draw(true); }),
  askdelnow: (v, b) => busy(b, async () => { try { await api(`/ask/${A.id}/del`, { k: A.k }); } catch (e) { if (e.code !== 'gone') throw e; } shut(); PAGES.a.leave(); forget(A.id); A.gone = true; A.d = null; draw(false); })
});
