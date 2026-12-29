/* owner.js: the owner's page. On a good day there is nothing to do here: the numbers of today, and below them everything that can be set.
   Only what stands outside the rules comes up as a question with two buttons. */
import { price, quoteNo } from '../engine.js';
import { $, $$, esc, t, inr, L, ic, img, day, dayOf, toast, lang, setLang, LANGS, LNAME, keep, mem, ROOT, waLink, brand, sizeRow, helpAt } from '../ui.js';
import { explain, aloud, hear } from '../help.js';
import '../words-order.js';
import '../msg.js';
import { S, DO, app, busy, fail, watch, redraw, draw, strip, gplus, why } from '../state.js';
import '../words-quo.js';
import { api } from '../net.js';
import { sheet, shut } from '../sheet.js';
import { say as part } from '../doorway.js';
import '../words-doors.js';
import { bellButton, seen } from '../bell.js';
import { dm } from '../tower.js';
import { book, cost, SLIDERS } from './rules.js';
import { link, send as sendLink } from '../share.js';
import { askBox, isOn, news, wire } from './asks.js';

const V = { d: null, err: null, first: false, set: {}, open: {}, add: false, link: null }, FLOORS = ['check', 'sign', 'draw', 'permit', 'rails', 'doors', 'motor', 'tests', 'lic', 'key'];
const EX = { for: 'home', stops: 4, cap: 6, cabin: 'good', shaft: 'yes', bld: 'new' }, now = () => ({ ...V.d.cfg, ...V.set }), dirty = () => Object.keys(V.set).length > 0;

/* ---------- the sliders. What is moved counts only after "Save", and only for new customers ---------- */
const pct = (k, v) => { const [a, b] = SLIDERS[k]; return (v - a) / (b - a) * 100 + '%'; }, SHOWN = { first: v => t('ow_x', { n: (v / 100).toFixed(2) }), low: v => t('ow_x', { n: (v / 100).toFixed(2) }), leave: v => v + '%', maxOpen: v => String(v) }, val = (k, v) => (SHOWN[k] || inr)(v);
const slider = (k, word) => { const v = now()[k], [a, b, s] = SLIDERS[k]; return `<label class="sl"><p><span>${t(word)}</span><b id="v_${k}">${val(k, v)}</b></p><input type="range" id="${k}" data-sl="${k}" min="${a}" max="${b}" step="${s}" value="${v}" style="--p:${pct(k, v)}" aria-label="${t(word)}"></label>`; };
const halves = (k, word, list) => `<div class="sl"><p style="margin-bottom:8px"><span>${t(word)}</span></p><div class="seg small">${list.map(([v, w]) => `<button data-do="half" data-id="${k}" data-v="${v}" aria-pressed="${now()[k] === v}">${t(w)}</button>`).join('')}</div></div>`;
/* the example lift at these sliders: what the customer pays and what is left for the owner */
function money() {
  const c = now(), p = price(book(c), EX), z = price(book(c), EX, { fast: 1, amc: 1, two: 1 }), k = cost(c, EX), box = (w, q, bg) => `<div class="num" style="background:${bg};box-shadow:none"><small>${t(w)}</small><b style="font-size:23px">${inr(q.total)}</b><small>${t('ow_prof')}</small><b style="font-size:21px;color:${q.net >= k ? '#13703A' : '#B4231A'}">${inr(q.net - k)}</b></div>`;
  return `<div class="big2" style="margin-top:10px">${box('ow_first', p, '#EAF2FC')}${box('ow_low', z, '#FFF3D6')}</div>`;
}
const fold = (k, title, body, more = '') => `<details class="card det" data-fold="${k}"${V.open[k] ? ' open' : ''}><summary><span>${title}</span>${more}</summary><div class="in">${body()}</div></details>`;

/* ---------- the parts of the page ---------- */
const probBox = p => {
  const text = self.msgText({ w: 'w_' + p.k, v: { name: p.name, ...p.v } }, t), b = (n, c) => `<button class="b ${c}" data-do="pick" data-id="${esc(p.o)}.${esc(p.id)}" data-v="${n}">${t(`k_${p.k}${n}`, { a: inr(p.v.n || 0) })}</button>`;
  return `<div class="card prob"><p class="q" style="margin-bottom:4px">${text}</p><p class="mut sm" style="margin-bottom:12px">${dm(p.t)}</p>${p.mine ? `<p class="note" style="margin-bottom:10px">${ic('call')}<span>${t('k_mine')}</span></p>` : ''}<div class="col">${p.mine || ['late', 'quit', 'help', 'refused', 'drawing'].includes(p.k) ? `<a class="b pale" href="tel:+91${esc(p.phone)}">${ic('call')}${t('p_call')}: ${esc(p.name)}</a>` : ''}${p.mine ? `<button class="b gold" data-do="goon" data-id="${esc(p.o)}.${esc(p.id)}">${t('k_goon')}</button>${b(0, 'line')}` : b(0, 'gold') + b(1, 'line')}</div></div>`;
};
/* the first 20 links go out by hand: five kinds of people, four each. How many went out is kept on this phone only */
const FIRST = [['stairs', 't_medal'], ['vote', 't_tower'], ['rush', 't_plan'], ['arch', 't_tape'], ['app', 't_team']], went = k => Math.min(4, (mem.first20 || {})[k] || 0);
const firstBox = () => { const n = FIRST.reduce((a, [k]) => a + went(k), 0); return n >= 20 && !V.first20 ? '' : `<div class="card"><h2>${t('fl_t')} <i class="chip" id="fl_n">${n} / 20</i></h2><p class="mut sm" style="margin:-4px 0 6px">${t('fl_s')}</p>${FIRST.map(([k, p]) => `<div class="rowq fl">${img(p, '', 'width="40" height="40"')}<span>${t('fl_' + k)}<small class="mut sm" style="display:block" data-n="${k}">${went(k)} / 4</small></span><button class="b ${went(k) > 3 ? 'line' : 'wa'} mini" data-do="first" data-v="${k}">${t('send')}</button></div>`).join('')}</div>`; };
const stepOf = o => o.s === 'done' ? t('fo_done') : o.s === 'closed' ? `${t('end_t')}: ${t('why_' + (o.why || 'left'))}` : t('st_' + FLOORS[o.floor]);
const orderBox = o => `<li><details><summary><span><b>${esc(o.name || '—')}</b><small>${stepOf(o)}</small></span><span class="r"><b>${inr(o.total)}</b>${o.s === 'closed' ? '' : `<small>${t('ow_left', { a: inr(o.left) })}</small>`}</span></summary><div class="odd"><p>${esc(o.addr)}</p><p>${gplus(o.lift.stops)}, ${t('ppl', { n: o.lift.cap })} · ${t('ow_first2', { a: inr(o.first) })} · ${t('ow_taps', { n: o.taps })}</p>${o.quo ? `<p>${t('qn_no', { n: quoteNo(o.quo) })}</p>` : ''}${o.phone ? `<a class="b pale" href="tel:+91${esc(o.phone)}" style="min-height:46px;margin-top:8px">${ic('call')}${t('p_call')}</a>` : ''}</div></details></li>`;
const dueName = k => t({ visit: 'ow_visit', p1: 'st_rails', p2: 'st_doors', p3: 'st_motor', p4: 'st_key' }[k] || 'ow_visit');
const payBox = d => `<div class="card"><h2>${t('ow_pay')}</h2><ul class="mny">${d.due.map(q => `<li><span>${esc(q.name || '—')}<small>${dueName(q.k)}, ${dm(q.t)}</small></span><b>${inr(q.n)}</b><button class="b line mini" data-do="settle" data-id="${esc(q.o)}.${esc(q.id)}">${t('ow_paid')}</button></li>`).join('')}</ul>${d.due.length > 1 ? `<button class="b gold" data-do="payall" style="margin-top:12px">${t('ow_payall', { a: inr(d.today.due) })}</button>` : ''}</div>`;
const kindName = k => t(['stairs', 'film', 'photo', 'vote', 'door', 'paati', 'carry', 'poll', 'ride', 'fam', 'button', 'draw', 'farewell', 'doors', 'bill', 'sun', 'guess', 'quiz', 'legal'].includes(k) ? 'i_' + k : 'kd_' + k);
const ideas = d => { const l = d.kinds.filter(q => q.sent || q.fresh).sort((a, b) => b.fresh - a.fresh || b.sent - a.sent); return l.length ? `<p class="mut sm" style="margin-bottom:8px">${t('ow_ideas_s')}</p><table class="pbt three"><tr><th></th><th>${t('ow_i1')}</th><th>${t('ow_i2')}</th></tr>${l.map(q => `<tr><td>${kindName(q.k)}</td><td>${q.sent}</td><td>${q.fresh}</td></tr>`).join('')}</table>` : `<p class="mut">${t('ow_noideas')}</p>`; };
const readyBox = d => `<ul class="tick">${d.ready.map(r => `<li${r.ok ? '' : ' class="x"'}>${ic(r.ok ? 'tick' : 'minus')}<span>${t('r_' + r.k)}${['bank', 'site'].includes(r.k) && !r.ok ? `<small class="mut sm" style="display:block">${t('ow_auto')}</small>` : ''}</span></li>`).join('')}</ul>
  <label class="f">${t('ow_seller')}<input id="se_name" maxlength="80" value="${esc(d.cfg.seller?.name || '')}" autocomplete="organization"></label><label class="f">${t('ow_care')}<input id="se_care" maxlength="120" value="${esc(d.cfg.seller?.care || '')}"></label><label class="f">${t('ow_tel')}<input id="se_tel" maxlength="16" type="tel" inputmode="tel" value="${esc(d.cfg.seller?.tel || '')}"></label><label class="f">${t('ow_gstin')}<input id="se_gst" maxlength="18" autocapitalize="characters" value="${esc(d.cfg.seller?.gstin || '')}"></label><button class="b line" data-do="seller" style="margin-top:10px">${t('ow_save')}</button>
  <div style="margin-top:8px">${['terms', 'esign'].map(k => `<button class="deal" data-do="yesno" data-v="${k}" aria-pressed="${!!d.cfg[k]}"><span>${t('r_' + k)}</span><i class="tg"></i></button>`).join('')}</div>`;
const COSTS = c => [['auto', 'c_auto', c.auto], ['stop', 'c_stop', c.stop], ...Object.keys(c.cap).filter(n => c.cap[n] || n !== '4').map(n => ['cap.' + n, 'c_cap', c.cap[n], { n }]), ...['better', 'best'].map(k => ['cabin.' + k, 'c_cabin', c.cabin[k], { c: t('c_' + k) }]), ['rescue', 'c_rescue', c.rescue], ['install', 'c_install', c.install], ['transport', 'c_transport', c.transport], ...(c.door ? [...Object.keys(c.door.k).map(k => ['door.k.' + k, 'oc_k', c.door.k[k], { w: part(k, lang) }]), ...Object.keys(c.door.f).map(k => ['door.f.' + k, 'oc_x', c.door.f[k], { w: part('m' + k, lang) }]), ...Object.keys(c.door.g).map(k => ['door.g.' + k, 'oc_x', c.door.g[k], { w: part('g' + k, lang) }])] : [])];
const costBox = d => `<p class="mut sm" style="margin-bottom:6px">${t(d.cfg.sample ? 'ow_costs_s' : 'ow_costs_r')}</p>${COSTS(d.cfg.cost).map(([k, w, v, x]) => `${k === 'door.k.c' ? `<h2 style="margin-top:18px">${t('oc_h')}</h2><p class="mut sm" style="margin-bottom:8px">${t('oc_s')}</p>` : ''}<label class="rowq"><span>${t(w, x)}</span><input class="cst" data-cost="${k}" inputmode="numeric" maxlength="7" value="${v}"></label>`).join('')}${Object.entries(d.cfg.extra).map(([k, v]) => `<label class="rowq"><span>${t('x_' + k)}</span><input class="cst" data-extra="${k}" inputmode="numeric" maxlength="7" value="${v}"></label>`).join('')}<button class="b gold" data-do="costs" style="margin-top:12px">${t('ow_save')}</button>`;
const firmForm = f => `<div class="firm" data-firm="${esc(f.id || '')}"><label class="f">${t('ow_fname')}<input data-f="name" maxlength="80" value="${esc(f.name || '')}"></label><label class="f">${t('ow_flic')}<input data-f="lic" maxlength="60" value="${esc(f.lic || '')}"></label><label class="f">${t('b_phone')}<input data-f="phone" maxlength="16" type="tel" inputmode="tel" value="${esc(f.phone || '')}"></label><label class="f">${t('ow_fcap')}<input data-f="cap" maxlength="2" inputmode="numeric" value="${f.cap || 1}"></label><button class="b gold" data-do="firmsave" style="margin-top:12px">${t('ow_save')}</button></div>`;
const firmBox = d => `${d.firms.map(f => `<div class="firmc"><p class="q" style="margin:0"><span>${esc(f.name)}<small class="mut sm" style="display:block">${esc(f.lic)}${f.phone ? ', ' + esc(f.phone) : ''}</small></span></p><button class="deal" data-do="firmon" data-v="${esc(f.id)}" aria-pressed="${f.on}"><span>${t(f.on ? 'ow_on' : 'ow_off')}</span><i class="tg"></i></button><div class="duo"><button class="b line" data-do="firmedit" data-v="${esc(f.id)}">${t('ow_edit')}</button><button class="b pale" data-do="firmkey" data-v="${esc(f.id)}">${t('ow_flink')}</button></div></div>`).join('')}<button class="b line" data-do="firmadd" style="margin-top:12px">${ic('plus')}${t('ow_fadd')}</button>`;
const sayAll = m => self.msgText(m, t);
const logBox = d => `<ul class="msgs">${d.msgs.map(m => `<li><small>${dm(m.t)}<br>${{ cust: t('ow_tocust'), firm: t('ow_tofirm'), owner: t('ow_toyou') }[m.who]}</small><span>${sayAll(m)}</span></li>`).join('')}</ul>`;

function page() {
  const d = V.d, c = d.cfg, w = d.today, n = d.probs.length + d.odd.length + news(d);
  return `${isOn(d) ? `<p class="prac asks">${t('oa_ok')}</p>` : strip()}<div style="background:var(--sky);padding-bottom:4px"><header class="bar"><span class="brand">${brand(t('app'))}</span><button class="ic" data-do="speak" aria-label="${t('speak')}">${ic('speak')}</button><button class="ic" data-do="lang" aria-label="${t('langb')}">${{ mr: 'म', hi: 'हि', en: 'EN' }[lang]}</button></header>
      <div class="owh"><h1>${n ? t('ow_n', { n }) : t('ow_zero')}</h1>${img(n ? 't_bell' : 't_ok', '', 'width="92"')}</div></div>
    <div class="pad">${c.open ? '' : `<p class="note" style="margin-bottom:14px">${img('t_stop')}<span>${t('ow_stopped')}</span></p>`}${d.probs.map(probBox).join('')}${d.odd.length ? `<div class="card prob"><h2>${t('ow_odd')}</h2>${d.odd.map(q => `<p class="q">${inr(q.n)}<small class="mut sm">${esc(q.ref || q.id)}</small></p><button class="b line" data-do="oddok" data-v="${esc(q.id)}">${t('ow_oddok')}</button>`).join('')}</div>` : ''}
      ${V.old ? '' : askBox(d, V.open, V.askmore)}<div style="margin:0 0 14px">${bellButton('w', '', mem.os, t('ow_alert'))}</div>
      <div class="big2"><div class="num"><b>${w.fresh}</b><small>${t('ow_new')}</small></div><div class="num"><b>${w.k}</b><small>${t('ow_k')}</small></div><div class="num"><b>${w.open}<span style="font-size:18px;color:#5B6F86"> / ${c.maxOpen}</span></b><small>${t('ow_open')}</small></div><div class="num"><b>${w.sent}</b><small>${t('ow_sent0')}</small></div></div>
      <div style="height:14px"></div>${d.due.length ? payBox(d) : ''}
      ${firstBox()}
      <div class="card"><h2>${t('ow_orders')}</h2>${d.orders.length ? `<ul class="ords">${d.orders.slice(0, V.more ? 200 : 8).map(orderBox).join('')}</ul>${d.orders.length > 8 && !V.more ? `<button class="b line" data-do="more" style="margin-top:10px">${t('mk_all')}</button>` : ''}` : `<p class="mut">${t('ow_noorders')}</p>`}</div>
      <div class="card"><h2>${t('ow_prices')}</h2><p class="mut sm" style="margin:-6px 0 2px">${t('ow_ex')}</p><div id="money">${money()}</div>
        ${slider('first', 'ow_first')}${slider('low', 'ow_low')}${slider('fee', 'ow_fee')}${slider('token', 'ow_tok')}${halves('tokenWhen', 'ow_when', [['sign', 'ow_wsign'], ['check', 'ow_wcheck']])}${halves('show', 'ow_show', [['exact', 'ow_exact'], ['range', 'ow_range']])}${slider('leave', 'ow_leave')}${slider('maxOpen', 'ow_max')}${slider('amc', 'ow_amc')}<p class="mut sm" style="margin-top:8px">${t('ow_newonly')}</p></div>
      ${fold('ideas', t('ow_ideas'), () => ideas(d))}${fold('costs', t('ow_costs'), () => costBox(d), d.cfg.sample ? `<i class="chip">${t('ow_sample')}</i>` : '')}${fold('firms', t('ow_firms'), () => firmBox(d))}${fold('ready', t('ow_ready'), () => readyBox(d), `<i class="chip">${d.ready.filter(r => r.ok).length}/${d.ready.length}</i>`)}${d.msgs.length ? fold('log', t('ow_out2'), () => logBox(d)) : ''}
      <button class="b ${c.open ? 'red' : 'gold'}" data-do="${c.open ? 'stopask' : 'opennow'}">${img(c.open ? 't_stop' : 't_ok', '', 'width="34"')}${t(c.open ? 'ow_stop' : 'ow_go')}</button><button class="b line" data-do="out" style="margin-top:12px">${ic('lock')}${t('ow_out')}</button></div>
    <div class="dock" id="save"${dirty() ? '' : ' hidden'}><button class="b gold" data-do="save">${t('ow_save')}</button></div>`;
}
const door = () => `<div style="background:var(--sky);min-height:calc(100dvh/var(--z) - 54px)"><header class="bar"><span class="brand">${brand(t('app'))}</span><button class="ic" data-do="lang" aria-label="${t('langb')}">${{ mr: 'म', hi: 'हि', en: 'EN' }[lang]}</button></header><div class="pad" style="padding-top:26px;max-width:520px;margin:auto"><div class="card">${img('t_lock', '', 'width="96" style="margin:0 auto 6px"')}
    <h2 style="text-align:center">${t(V.first ? 'ow_claim' : 'ow_in')}</h2>${V.first ? `<label class="f">${t('ow_code')}<input id="code" autocomplete="off" autocapitalize="characters" maxlength="40"></label>` : ''}<label class="f">${t('ow_pin')}<input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="${V.first ? 'new-password' : 'current-password'}"></label><p class="err" id="err" role="alert" hidden></p>
    <button class="b gold" data-do="enter" style="margin-top:14px">${t('ow_inb')}</button><button class="b line" data-do="other" style="margin-top:10px">${t(V.first ? 'ow_haspin' : 'ow_first1')}</button></div></div></div>`;
function render(stay) {
  const y = stay ? scrollY : 0, id = document.activeElement && document.activeElement.id; document.title = t('app');
  app.innerHTML = V.err ? `<div class="pad" style="text-align:center;padding-top:80px"><p class="q" style="justify-content:center;font-size:20px">${why(V.err)}</p><button class="b gold" data-do="again" style="margin-top:14px">${t('again')}</button></div>` : V.d ? page() : mem.os ? `<p class="pad mut" style="padding-top:80px;text-align:center" role="status">${t('waitw')}</p>` : door(); app.insertAdjacentHTML('beforeend', helpAt() + sizeRow()); explain(V.err ? '' : V.d ? 'w' : mem.os ? '' : 'w_in');
  scrollTo(0, y); if (id) $('#' + CSS.escape(id))?.focus({ preventScroll: true });
}
redraw.f = render;
document.addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.fold; if (k) V.open[k] = e.target.open; }, true);

/* ---------- talking to the server ---------- */
const take = d => { V.old = !d.asks; V.d = d = { asks: [], ...d };       // a server that is older than this page knows no enquiries: the page stands, without their card
   V.err = null; seen.w = d.now; S.shop = { practice: d.practice, ask: isOn(d) ? { ...d.cfg.ask, rough: d.cfg.sample } : null }; };
const lost = e => { if (e.code !== 'login') return false; keep({ os: '' }); V.d = null; V.err = null; draw(false); toast(t('e_login')); return true; };
async function load(first) { try { const was = V.d && JSON.stringify({ ...V.d, now: 0 }), had = V.d && new Set(V.d.asks.map(q => q.id)); take(await api('/owner', { s: mem.os })); if (had) { const n = V.d.asks.find(q => !had.has(q.id) && !q.gone); if (n) toast(t('al_ask', n)); } if (first || was !== JSON.stringify({ ...V.d, now: 0 }) && !dirty() && !$('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) draw(!first); } catch (e) { if (lost(e)) return; if (first) { V.err = e; draw(false); } throw e; } }
const send = async (e, w = 'ow_saved') => { let r; try { r = await api('/owner/do', { s: mem.os, e }, 30000); } catch (x) { if (lost(x)) throw { shown: 1 }; if (x.code === 'bad_low') { toast(t('e_low')); throw { shown: 1 }; } if (x.code === 'gone') { await load().catch(() => {}); draw(true); throw { shown: 1 }; } throw x; } take(r); toast(t(w)); draw(true); return r; };
const doing = f => (v, b) => busy(b, () => f(v, b)), wrong = s => { const e = $('#err'); e.textContent = s; e.hidden = false; }, digits = s => String(s || '').replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/\D/g, '');
const parts = id => { const i = id.indexOf('.'); return { o: id.slice(0, i), id: id.slice(i + 1) }; };
function moved(k, v) {
  V.set[k] = v; if (k === 'first' && now().low > v) slide('low', v); if (k === 'low' && now().first < v) slide('first', v); for (const q of Object.keys(V.set)) if (V.set[q] === V.d.cfg[q]) delete V.set[q]; $('#save').hidden = !dirty();
}
function slide(k, v) { V.set[k] = v; const e = $('#' + k); e.value = v; e.style.setProperty('--p', pct(k, v)); $('#v_' + k).textContent = val(k, v); }
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.sl; if (k && V.d) { const v = +e.target.value; e.target.style.setProperty('--p', pct(k, v)); $('#v_' + k).textContent = val(k, v); moved(k, v); $('#money').innerHTML = money(); } if (e.target.classList.contains('cst')) e.target.value = digits(e.target.value); const x = $('#err'); if (x) x.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pin') $('[data-do=enter]').click(); });
const ask = (q, act, v, words, red) => sheet(`<h2 style="margin-top:0">${q}</h2><div class="duo" style="margin-top:14px"><button class="b line" data-do="shut">${t('back')}</button><button class="b ${red ? 'red' : 'gold'}" data-do="${act}" data-v="${esc(v)}">${words}</button></div>`);

Object.assign(DO, {
  again: () => location.reload(), speak: () => aloud(app), hear2: hear, lang: () => { setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3]); toast(LNAME[lang]); draw(true); if ((mem.bells || []).length) import('../bell.js').then(b => b.relearn()).catch(() => {}); }, other: () => { V.first = !V.first; draw(false); $(V.first ? '#code' : '#pin').focus(); }, more: () => { V.more = 1; draw(true); },
  enter: doing(async () => {
    const pin = digits($('#pin').value), code = V.first ? $('#code').value.trim() : ''; if (V.first && !code) return $('#code').focus(); if (pin.length !== 6) { wrong(t('ow_pin')); return $('#pin').focus(); }
    try { const { s } = await api(V.first ? '/owner/claim' : '/owner/login', V.first ? { code, pin } : { pin }); keep({ os: s }); } catch (e) { if (['pin', 'lock', 'claim', 'weak'].includes(e.code)) { $('#pin').value = ''; return wrong(t('e_' + e.code, { left: e.data.left ?? '' })); } throw e; } V.first = false; await load(true);
  }),
  pick: doing((v, b) => send({ k: 'pick', ...parts(b.dataset.id), b: +v })), goon: doing((v, b) => send({ k: 'goon', ...parts(b.dataset.id) })), settle: doing((v, b) => send({ k: 'settle', ...parts(b.dataset.id) }, 'ow_paid')), oddok: doing(v => send({ k: 'oddok', id: v })),
  payall: () => ask(t('ow_payall', { a: inr(V.d.today.due) }), 'payallnow', '', t('ow_paid')), payallnow: doing(async () => { await send({ k: 'settleall', ids: V.d.due.map(q => q.o + '.' + q.id) }, 'ow_paid'); shut(); }),
  half: (v, b) => { const k = b.dataset.id; moved(k, v); $$(`[data-do=half][data-id=${k}]`).forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); $('#money').innerHTML = money(); },
  save: doing(async () => { const d = V.set; V.set = {}; try { await send({ k: 'set', d }); } catch (e) { V.set = d; throw e; } }), stopask: () => ask(t('ow_stop') + '?', 'stopnow', '', t('ow_stop'), 1), stopnow: doing(async () => { await send({ k: 'set', d: { open: false } }, 'ow_stopped'); shut(); }), opennow: doing(() => send({ k: 'set', d: { open: true } })),
  seller: doing(() => send({ k: 'seller', name: $('#se_name').value, care: $('#se_care').value, tel: $('#se_tel').value, gstin: $('#se_gst').value })), yesno: doing(v => send({ k: v, v: !V.d.cfg[v] })),
  costs: doing(() => { const c = {}, x = {}; for (const i of $$('[data-cost]')) { const p = i.dataset.cost.split('.'), last = p.pop(); p.reduce((o, k) => o[k] = o[k] || {}, c)[last] = +digits(i.value); } for (const i of $$('[data-extra]')) x[i.dataset.extra] = +digits(i.value); return send({ k: 'set', d: { cost: c, extra: x } }); }),
  firmadd: () => { sheet(`<h2 style="margin-top:0">${t('ow_fadd')}</h2>${firmForm({})}`); }, firmedit: v => { sheet(`<h2 style="margin-top:0">${t('ow_edit')}</h2>${firmForm(V.d.firms.find(f => f.id === v))}`); }, firmon: doing(v => { const f = V.d.firms.find(q => q.id === v); return send({ k: 'firm', id: f.id, name: f.name, lic: f.lic, phone: f.phone, cap: f.cap, on: !f.on }); }),
  firmsave: doing(async (v, b) => { const el = b.closest('[data-firm]'), g = k => $(`[data-f=${k}]`, el).value.trim(), id = el.dataset.firm, was = V.d.firms.find(f => f.id === id); await send({ k: 'firm', ...(id ? { id } : {}), name: g('name'), lic: g('lic'), phone: digits(g('phone')), cap: Math.max(1, Math.min(20, +digits(g('cap')) || 1)), on: was ? was.on : true }); shut(); }),
  firmkey: v => { const f = V.d.firms.find(q => q.id === v); if (f.link) return ask(t('ow_flink2'), 'firmkeynow', v, t('ow_flink')); return makeKey(v); }, firmkeynow: v => makeKey(v),
  sendlink: async () => { const url = V.link, text = t('p_jobs') + ': ' + url; if (navigator.share) { try { await navigator.share({ text }); } catch { /* closed */ } } else window.open(waLink(text), '_blank', 'noopener'); }, copylink: async () => { await navigator.clipboard.writeText(V.link); toast(t('copied')); },
  first: doing(async k => { const how = await sendLink(k, t('fm_' + k) + (V.d.practice && !isOn(V.d) ? '\n' + t('fm_prac') : ''), link(k)); if (!how) return; V.first20 = 1; keep({ first20: { ...mem.first20, [k]: ((mem.first20 || {})[k] || 0) + 1 } }); draw(true); }),
  out: doing(async () => { await api('/owner/do', { s: mem.os, e: { k: 'out' } }).catch(() => {}); keep({ os: '' }); V.d = null; draw(false); })
});
wire(V, { send, doing, ask, draw });
async function makeKey(id) { try { const r = await send({ k: 'firmkey', id }); shut(); V.link = ROOT + 'partner/#' + r.key; sheet(`<h2 style="margin-top:0">${t('ow_flink')}</h2><p class="mut" style="margin-bottom:10px">${t('ow_flink2')}</p><p class="code">${esc(V.link)}</p><div class="duo" style="margin-top:12px"><button class="b line" data-do="copylink">${t('copy')}</button><button class="b wa" data-do="sendlink">${ic('wa')}${t('send')}</button></div>`); } catch (e) { if (!e.shown) fail(e); } }
setLang(lang); render(); if (mem.os) load(true).catch(() => {}); watch(() => mem.os && V.d ? load() : 0, 30000);
export { L, day, dayOf };
