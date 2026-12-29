/* partner.js: the licensed firm's page. The jobs come by themselves; each one asks for the one thing that is wanted now: an answer, measures, photos, a number.
   The app makes the price, tells the customer, and says when the next part is paid. */
import { WAY, WAYS, doorOf, doorLine, withDoor, openOf, say as say2 } from '../doorway.js';
import { usual, doorNeeds } from '../shaft.js';
import { fold } from '../spec.js';
import { CAPS, MINSTOPS, MAXSTOPS, inr } from '../engine.js';
import { $, $$, esc, t, ic, img, day, toast, lang, setLang, LANGS, LNAME, keep, mem, ROOT, stepper, brand, sizeRow, helpAt } from '../ui.js';
import { explain, aloud, hear } from '../help.js';
import '../words-order.js';
import { S, DO, app, busy, fail, watch, redraw, draw, strip, gplus, why } from '../state.js';
import { api } from '../net.js';
import { sheet, shut } from '../sheet.js';
import { bellButton, seen } from '../bell.js';
import { shrink, choose } from '../shrink.js';
import { dm } from '../tower.js';

const K = decodeURIComponent(location.hash.slice(1)) || mem.firm || '', played = /^o\./.test(K); if (/^f/.test(K)) keep({ firm: K });
const P = { d: null, err: null, id: '', src: new Map(), all: new Map() };
const job = () => P.d && P.d.jobs.find(j => j.id === P.id);
/* what was typed for a job stays on this phone until it is sent: a call or a dead battery costs nothing */
const D = j => { const a = mem.fd = mem.fd || {}; if (!a[j.id] || a[j.id].s !== j.s) a[j.id] = { s: j.s, m: {}, stops: j.lift.stops, cap: j.lift.cap, door: doorOf(j.lift), found: [], ok: {}, off: [] }; return a[j.id]; };
const note = () => keep({ fd: mem.fd });

/* ---------- photos ---------- */
const AT = { set: 'check', draw: 'draw', gov: 'gov', rails: 'rails', doors: 'doors', motor: 'motor', tests: 'tests', lic: 'lic' }, NEED = { check: 2, draw: 1, gov: 1, rails: 2, doors: 2, motor: 2, tests: 1, lic: 1 };
const spent = j => new Set([...j.draw, ...Object.values(j.gov || {})].flatMap(d => d && d.pics || []));
const picked = j => { const used = spent(j), off = D(j).off; return j.pics.filter(p => p.at === AT[j.s] && !used.has(p.id) && !off.includes(p.id)); };
const enough = j => { const ids = picked(j).map(p => p.id).slice(0, 8); if (ids.length < NEED[AT[j.s]]) { toast(t('e_pics')); $('.thadd')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); throw { shown: 1 }; } return ids; };
const thumbs = (l, take) => `<div class="thumbs">${l.map(p => `<span class="th"><button data-do="seepic" data-v="${p.id}" aria-label="${t('p_pic')}"><img data-pic-id="${p.id}" alt=""></button>${take ? `<button class="thx" data-do="offpic" data-v="${p.id}" aria-label="${t('close')}">${ic('cross')}</button>` : ''}</span>`).join('')}${take && l.length < 8 ? `<button class="thadd" data-do="cam" aria-label="${t('p_pic')}">${ic('cam')}</button>` : ''}</div>`;
const photoBox = j => { const n = NEED[AT[j.s]]; return `<div class="card"><h2>${n > 1 ? t('p_pic2', { n }) : t('p_pic')}</h2>${j.s === 'draw' ? `<p class="mut sm" style="margin:-4px 0 10px">${t('p_draw_s')}</p>` : ''}${thumbs(picked(j), 1)}${P.d.practice ? `<button class="b line" data-do="samplepics" style="margin-top:12px;min-height:48px;font-size:16px">${t('p_sample')}</button>` : ''}</div>`; };
async function src(id) { if (!P.src.has(id)) P.src.set(id, api('/firm/see', { k: K, id: P.id, pic: id }).then(r => r.d, e => { P.src.delete(id); throw e; })); return P.src.get(id); }
/* P.up: photos on their way. A step that is pressed meanwhile waits for them and then goes by itself */
const upload = (j, list) => { const p = sendPics(j, list).finally(() => { if (P.up === p) P.up = null; }); P.up = p; return p; };
async function sendPics(j, list) { for (const f of list) { const data = await shrink(await f), { id } = await api('/firm/pic', { k: K, id: j.id, at: AT[j.s], data }, 45000); P.src.set(id, Promise.resolve(data)); j.pics.push({ id, at: AT[j.s] }); } }
/* practice: pictures of a lift that is being built, so nobody has to go to a site */
const SAMPLE = { check: ['s0', 's2'], rails: ['s3', 's4'], doors: ['s6', 's9'], motor: ['s8', 's10'], tests: ['s11'], lic: ['s12'], draw: ['t_plan'], gov: ['t_bank'] };
async function sampleSheet(n) { const i = new Image(); i.src = `${ROOT}img/${n}.webp`; await i.decode(); const c = document.createElement('canvas'), g = c.getContext('2d'), big = n[0] === 's'; c.width = big ? 760 : 700; c.height = big ? 1000 : 900; g.fillStyle = big ? '#BFDDF5' : '#fff'; g.fillRect(0, 0, c.width, c.height); const k = Math.min(c.width / i.width, (c.height - 80) / i.height) * (big ? .97 : .7); g.drawImage(i, (c.width - i.width * k) / 2, (c.height - 60 - i.height * k) / 2, i.width * k, i.height * k); g.fillStyle = '#FFD66B'; g.fillRect(0, c.height - 56, c.width, 56); g.fillStyle = '#2E2100'; g.font = '700 28px Anek,sans-serif'; g.textAlign = 'center'; g.fillText(t('prac'), c.width / 2, c.height - 18); return c; }

/* ---------- the shaft: a small drawing with the wanted measure in gold ---------- */
const LOW = { w: 1500, d: 1500, pit: 1200, head: 3800 }, SPAN = { w: [600, 6000], d: [600, 6000], pit: [0, 4000], head: [1800, 9000] };          // below LOW it still goes, but a kit is added and the price says so
const cut = k => {
  const g = (on, d) => `<path d="${d}" stroke="${on ? '#F5AE16' : '#9FB3C9'}" stroke-width="${on ? 5 : 3}" fill="none" stroke-linecap="round"/>`;
  if (k === 'w' || k === 'd') return `<svg viewBox="0 0 64 56" width="64" height="56" aria-hidden="true"><path d="M12 8h40v40H12z" fill="#DCE8F6" stroke="#0F356B" stroke-width="4"/>${g(k === 'w', 'M17 40h30M17 40l5-4M17 40l5 4M47 40l-5-4M47 40l-5 4')}${g(k === 'd', 'M22 13v28M22 13l-4 5M22 13l4 5M22 41l-4-5M22 41l4-5')}</svg>`;
  return `<svg viewBox="0 0 64 56" width="64" height="56" aria-hidden="true"><path d="M20 3v50M44 3v50" stroke="#0F356B" stroke-width="4"/><path d="M44 16h16M44 38h16" stroke="#0F356B" stroke-width="3"/><path d="M20 3h24M20 53h24" stroke="#0F356B" stroke-width="4"/>${g(k === 'head', 'M32 7v7M32 7l-3 4M32 7l3 4M32 15l-3-3M32 15l3-3')}${g(k === 'pit', 'M32 41v8M32 41l-3 3M32 41l3 3M32 50l-3-3M32 50l3-3')}</svg>`;
};
const typed = v => v !== undefined && v !== '', off = (k, v) => typed(v) && (+v < SPAN[k][0] || +v > SPAN[k][1]), low = (k, v) => typed(v) && +v < LOW[k];
const hue = (k, v) => !typed(v) ? '#B7C6D8' : off(k, v) ? '#C0392B' : low(k, v) ? '#F5AE16' : '#13703A', wordFor = (k, v) => !typed(v) || off(k, v) ? '' : (k === 'pit' || k === 'head') && low(k, v) ? t('p_low') : low(k, v) ? '' : t('p_ok_w');
const field = (j, k) => { const v = D(j).m[k]; return `<label class="num ms"><span>${t('m_' + k)}${cut(k)}</span><span class="mv"><input id="m_${k}" data-m="${k}" inputmode="numeric" maxlength="4" value="${esc(v ?? '')}" style="border-bottom-color:${hue(k, v)}"><small>${t('mm')}</small></span><small class="mw" id="n_${k}" style="color:${hue(k, v)}">${wordFor(k, v)}</small></label>`; };
const flip = (act, v, on, words) => `<button class="deal" data-do="${act}" data-v="${v}" aria-pressed="${!!on}"><span>${words}</span><i class="tg"></i></button>`;
const numberBox = j => `<div class="card"><label class="f" style="margin:0">${t('p_no')}<input data-m="no" maxlength="60" autocomplete="off" value="${esc(D(j).m.no ?? '')}"></label></div>`;
const wordsBox = (j, q) => `<div class="card"><label class="f" style="margin:0">${t(q)}<textarea data-m="say" class="ta" rows="4" maxlength="280">${esc(D(j).m.say ?? '')}</textarea></label></div>`;
const two = (a, wa, b, wb, on) => `<div class="card"><div class="duo"><button class="b ${on === true ? 'gold' : 'line'}" data-do="${a}">${img('t_ok', '', 'width="34"')}${wa}</button><button class="b ${on === false ? 'gold' : 'line'}" data-do="${b}">${img('t_no', '', 'width="34"')}${wb}</button></div></div>`;
const dock = (act, words) => `<div class="dock"><button class="b gold" data-do="${act}">${words}</button></div>`;

/* ---------- the door: the engineer sees at once whether it goes into this shaft, and takes another way of opening if it does not ---------- */
const doorNow = j => D(j).door || doorOf(j.lift);
const tight = j => { const d = D(j), s = doorNow(j), n = doorNeeds({ ...usual(d.cap, d.stops), open: openOf(s) }), w = +d.m.w || 0; return w && !off('w', w) && w < n ? t('dr_pn', { w: say2(s[0], lang), n, m: w }) : ''; };
const doorBox = j => { const s = doorNow(j), w = tight(j); return `<div class="card"><h2>${t('dr_pq')}</h2><p class="mut sm" style="margin:-4px 0 10px">${t('dr_po', { w: esc(doorLine(doorOf(j.lift), lang)) })}</p><p class="note" id="tight" style="margin-bottom:10px"${w ? '' : ' hidden'}>${img('t_warn')}<span>${w}</span></p><div class="cabs two" style="margin-top:0">${WAYS.filter(k => !WAY[k].never).map(k => `<button data-do="door" data-v="${k}" aria-pressed="${s[0] === k}">${say2(k, lang)}</button>`).join('')}</div></div>`; };

/* ---------- what is wanted at each step ---------- */
const FORM = {
  ask: () => `<div class="pad"><div class="col"><button class="b gold" data-do="take">${ic('tick')}${t('p_yes')}</button><button class="b line" data-do="cannot" data-v="time">${t('p_not')}</button><button class="b line" data-do="cannot" data-v="area">${t('p_area')}</button></div></div>`,
  set(j) {
    const d = D(j); return `<div class="pad"><h2 style="margin-top:4px">${t('p_can')}</h2>${two('canyes', t('yes'), 'canno', t('no'), d.can)}
      ${d.can === false ? `<h2>${t('p_why')}</h2><div class="col">${['permit', 'space', 'wish'].map(w => `<button class="b ${d.why === w ? 'gold' : 'line'}" data-do="whynot" data-v="${w}" aria-pressed="${d.why === w}">${t('p_w_' + w)}</button>`).join('')}</div>` : ''}
      ${d.can === true ? `<h2>${t('p_measure')}</h2><div class="big2">${['w', 'd', 'pit', 'head'].map(k => field(j, k)).join('')}</div>${P.d.practice ? `<button class="b line" data-do="sample" style="margin-top:12px;min-height:48px;font-size:16px">${t('p_smp')}</button>` : ''}
        <div class="card" style="margin-top:14px"><div class="rowq"><span>${t('p_stops')}</span>${stepper('stops', d.stops, MINSTOPS, MAXSTOPS)}</div><div class="rowq" style="display:block"><p style="margin-bottom:8px">${t('p_cap')}</p><div class="cabs five">${CAPS.map(n => `<button data-do="cap" data-v="${n}" aria-pressed="${d.cap === n}">${n}</button>`).join('')}</div></div></div>
        ${doorBox(j)}
        <div class="card"><h2>${t('p_found')}</h2>${j.extras.map(k => flip('found', k, d.found.includes(k), t('x_' + k))).join('')}${flip('power', '1', d.power, t('p_power'))}${j.twin ? flip('near', '1', d.near, t('p_near')) : ''}</div>${photoBox(j)}` : ''}
      ${d.can === undefined ? `<button class="b line" data-do="cannot" data-v="time" style="margin-top:4px">${t('p_not')}</button>` : ''}</div>${d.can === true ? dock('check', t('p_done')) : d.can === false ? dock('checkno', t('p_wsend')) : ''}`;
  },
  draw: j => { const last = j.draw[j.draw.length - 1]; return `<div class="pad">${last && last.say ? `<p class="note" style="margin-bottom:14px">${img('t_pen')}<span><b>${t('p_say')}:</b> ${esc(last.say)}</span></p>` : ''}${photoBox(j)}</div>${dock('drawing', t('p_draw'))}`; },
  file: j => `<div class="pad">${numberBox(j)}</div>${dock('filed', t('send'))}`,
  gov: j => { const d = D(j); return `<div class="pad">${two('govyes', t('p_got'), 'govno', t('p_ref'), d.can)}${d.can === true ? numberBox(j) + photoBox(j) : d.can === false ? wordsBox(j, 'p_ref_q') : ''}</div>${d.can === true ? dock('permit', t('send')) : d.can === false ? dock('refused', t('send')) : ''}`; },
  rails: j => `<div class="pad">${photoBox(j)}</div>${dock('fit', t('p_fit_b'))}`,
  tests: j => `<div class="pad"><div class="card">${['load', 'power', 'door', 'gear', 'alarm'].map(k => flip('test', k, D(j).ok[k], t('t_' + k))).join('')}</div>${photoBox(j)}</div>${dock('tests', t('p_tests_b'))}`,
  lic: j => `<div class="pad">${numberBox(j)}${photoBox(j)}</div>${dock('licence', t('send'))}`,
  hand: j => `<div class="pad"><div class="card" style="text-align:center"><p style="font-weight:650;margin-bottom:10px">${t('p_hand_s')}</p><input data-m="code" class="code4" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="${t('p_hand')}" value="${esc(D(j).m.code ?? '')}"></div></div>${dock('hand', t('p_hand_b'))}`
};
FORM.doors = FORM.motor = FORM.rails;
const TITLE = { ask: 'p_job_ask', set: 'p_measure', draw: 'p_draw', file: 'p_file', gov: 'p_gov', rails: 'p_fit_rails', doors: 'p_fit_doors', motor: 'p_fit_motor', tests: 'p_tests', lic: 'p_lic', hand: 'p_hand' };
const PIC = { ask: 't_cal', set: 'p_qc', draw: 't_plan', file: 't_clip', gov: 't_bank', rails: 's4', doors: 's9', motor: 's10', tests: 't_shield', lic: 't_paper', hand: 't_key' };
const wanted = j => j.who !== 'us' && !!FORM[j.s], word = j => wanted(j) ? t(TITLE[j.s]) : t(j.who === 'us' ? 'p_w_us' : j.s === 'done' || j.s === 'closed' ? 'p_w_none' : 'p_w_you');
const when = j => { const q = day(j.slot.d); return `${q.w} ${q.n} ${q.m}, ${t(j.slot.p)}`; };
const top = back => `${strip()}<header class="bar" style="padding:0 0 8px">${back ? `<button class="ic" data-do="list" aria-label="${t('back')}">${ic('back')}</button><span class="brand in">${brand()}</span>` : `<span class="brand">${brand(esc(P.d.firm.name))}</span>`}<button class="ic" data-do="speak" aria-label="${t('speak')}">${ic('speak')}</button><button class="ic" data-do="lang" aria-label="${t('langb')}">${{ mr: 'म', hi: 'हि', en: 'EN' }[lang]}</button></header>`;
/* the way there: the exact point if the customer gave one, else the address */
const way = j => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(j.gps ? j.gps.lat + ',' + j.gps.lng : j.addr);

function jobPage(j) {
  const visit = ['ask', 'set'].includes(j.s), shots = j.pics.filter(p => spent(j).has(p.id) || p.at !== AT[j.s]);
  return `<div class="now">${top(P.d.jobs.length > 1)}<div class="nowt"><div><p class="who${j.late ? ' lt' : ''}">${visit ? when(j) : j.by && wanted(j) ? t('p_by', { d: dm(j.by) }) + (j.late ? ' · ' + t('p_lateb') : '') : ''}</p><h1>${word(j)}</h1></div>${img(PIC[j.s] || (j.s === 'done' ? 't_party' : 't_hourglass'), '', 'width="104"')}</div>
      <p style="margin-top:6px"><b style="color:#fff">${esc(j.name)}</b>, ${esc(j.addr)}</p><p>${gplus(j.lift.stops)}, ${t('ppl', { n: j.lift.cap })}</p><p>${esc(doorLine(doorOf(j.lift), lang))}</p>
      <div class="duo" style="margin-top:14px"><a class="b pale" href="${esc(way(j))}" target="_blank" rel="noopener noreferrer">${ic('map')}${t('p_map')}</a><a class="b pale" href="tel:+91${esc(j.phone)}">${ic('call')}${t('p_call')}</a></div></div>
    ${j.help ? `<div class="pad" style="padding-bottom:0"><p class="note">${img('t_help')}<span><b>${t('p_say')}:</b> ${esc(j.help.v.say)}</span></p></div>` : ''}
    ${wanted(j) ? FORM[j.s](j) : `<div class="pad" style="padding-bottom:${played ? 16 : 4}px">${played ? `<a class="b gold" href="${ROOT}#/${K.replace(/^o\.([^.]+)\.(.*)$/, 'o/$1.$2')}">${t('p_back')}</a>` : ''}</div>`}
    <div class="pad" style="padding-top:0">${fold(j.lift, j.chk)}${shots.length ? `<div class="card"><h2>${t('p_old')}</h2>${thumbs(shots)}</div>` : ''}${j.got ? `<p class="mut sm" style="text-align:center">${t('p_money', { a: inr(j.got), b: inr(j.paid) })}</p>` : ''}${played && wanted(j) ? `<a class="b line" href="${ROOT}#/${K.replace(/^o\.([^.]+)\.(.*)$/, 'o/$1.$2')}" style="margin-top:12px">${t('p_back')}</a>` : ''}</div>`;
}
const listPage = d => { const l = d.jobs; return `<div class="now">${top()}<h1>${l.length ? t('p_jobs') : t('p_none')}</h1>${l.length ? '' : `<p style="margin-top:4px">${t('p_none_s')}</p>`}</div><div class="pad">${l.map(j => `<button class="card lif" data-do="job" data-v="${j.id}">${img(PIC[j.s] || 't_hourglass', '', 'width="60"')}<span><b>${wanted(j) ? t(TITLE[j.s]) : word(j)}</b><small>${esc(j.name)}, ${['ask', 'set'].includes(j.s) ? when(j) : gplus(j.lift.stops)}</small>${j.late && wanted(j) ? `<small class="lt">${t('p_lateb')}</small>` : ''}</span>${ic('next')}</button>`).join('') || img('t_hourglass', '', 'width="150" style="margin:30px auto"')}${played ? '' : bellButton('f', '', K, t('p_alert'))}</div>`; };
const oops = e => `<div class="pad" style="text-align:center;padding-top:80px">${img('t_lock', '', 'width="110" style="margin:0 auto 12px"')}<p class="q" style="justify-content:center;font-size:20px">${why(e)}</p><button class="b gold" data-do="again" style="margin-top:14px">${t('again')}</button></div>`;
/* what the firm's people hear about this page: the list, or the step that this job waits for */
const TELL = { file: 'gov', gov: 'gov', lic: 'gov', rails: 'fit', doors: 'fit', motor: 'fit' }, about = j => P.err || !P.d ? '' : !j ? 'f_list' : wanted(j) ? 'f_' + (TELL[j.s] || j.s) : 'f_wait';
function render(stay) {
  const y = stay ? scrollY : 0, a = document.activeElement, id = a && a.id; document.title = P.d ? P.d.firm.name : t('app'); const j = job();
  app.innerHTML = P.err ? oops(P.err) : !P.d ? `<p class="pad mut" style="padding-top:80px;text-align:center" role="status">${t('waitw')}</p>` : j ? jobPage(j) : listPage(P.d); app.insertAdjacentHTML('beforeend', helpAt() + sizeRow()); explain(about(j)); scrollTo(0, y); if (id) $('#' + CSS.escape(id))?.focus({ preventScroll: true });
  $$('[data-pic-id]').forEach(i => src(i.dataset.picId).then(d => { i.src = d; }).catch(() => {}));
}
redraw.f = render;
async function load(first) { const d = await api('/firm', { k: K }); seen.f = d.now; S.shop = { practice: d.practice }; const was = JSON.stringify(P.d && P.d.jobs); P.d = d; if (first && (d.jobs.length === 1 || d.demo)) P.id = d.jobs[0] ? d.jobs[0].id : ''; if (P.id && !job()) P.id = ''; if (first || JSON.stringify(d.jobs) !== was && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) draw(!first); }

/* ---------- sending ---------- */
async function send(e) { const j = job(), r = await api('/firm/do', { k: K, id: j.id, e }, 30000); const i = P.d.jobs.findIndex(q => q.id === j.id); P.d.jobs[i] = r.job; if (mem.fd) { delete mem.fd[j.id]; note(); } toast(t('p_sent')); draw(false); }
const doing = f => (v, b) => { if (P.on) return; P.on = 1; return busy(b, async () => { if (P.up) { toast(t('waitw')); await P.up.catch(() => {}); } return f(job(), v); }).then(() => {}, () => {}).finally(() => { P.on = 0; }); }, need = (ok, w, sel) => { if (ok) return; toast(t(w)); const e = sel && $(sel); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); } throw { shown: 1 }; };
const no = j => { const s = (D(j).m.no || '').trim(); need(s.length >= 3, 'e_no', '[data-m=no]'); return s; }, tell = j => { const s = (D(j).m.say || '').trim(); need(s.length >= 3, 'e_text', '[data-m=say]'); return s; };
const set = f => v => { f(D(job()), v); note(); draw(true); };
Object.assign(DO, {
  again: () => location.reload(), speak: () => aloud(app), hear2: hear, lang: () => { setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3]); toast(LNAME[lang]); draw(true); }, list: () => { P.id = ''; draw(false); }, job: v => { P.id = v; draw(false); },
  take: doing(() => send({ k: 'take' })), cannot: (v, b) => { if (v === 'area') return sheet(`<h2 style="margin-top:0">${t('p_area')}</h2><div class="duo"><button class="b line" data-do="shut">${t('back')}</button><button class="b red" data-do="cannotnow" data-v="area">${t('p_wsend')}</button></div>`); return DO.cannotnow(v, b); },
  cannotnow: doing((j, v) => send({ k: 'cannot', why: v }).then(shut)),
  canyes: set(d => { d.can = true; }), canno: set(d => { d.can = false; }), govyes: set(d => { d.can = true; }), govno: set(d => { d.can = false; }), whynot: set((d, v) => { d.why = v; }), found: set((d, v) => { d.found = d.found.includes(v) ? d.found.filter(q => q !== v) : [...d.found, v]; }),
  power: set(d => { d.power = !d.power; }), near: set(d => { d.near = !d.near; }), test: set((d, v) => { d.ok[v] = !d.ok[v]; }), cap: set((d, v) => { d.cap = +v; }), door: set((d, v) => { d.door = withDoor(d.door || doorOf(job().lift), 0, v); }), step: set((d, v) => { d.stops = Math.max(MINSTOPS, Math.min(MAXSTOPS, d.stops + +v)); }), offpic: set((d, v) => { d.off.push(v); }),
  sample: set(d => { Object.assign(d.m, { w: '1800', d: '1750', pit: '1300', head: '4200' }); d.power = true; }),
  cam: (v, b) => busy(b, async () => { const j = job(), l = await choose(true); if (!l.length) return; toast(t('waitw')); try { await upload(j, l.slice(0, 8 - picked(j).length)); } finally { draw(true); } }),
  samplepics: (v, b) => busy(b, async () => { const j = job(), l = SAMPLE[AT[j.s]].slice(0, 8 - picked(j).length); try { await upload(j, l.map(sampleSheet)); } finally { draw(true); } }),
  seepic: async v => { try { const d = await src(v); sheet(`<img src="${d}" alt="" style="width:100%;border-radius:14px;margin-top:52px">`, { full: true }); } catch (e) { fail(e); } },
  check: doing(async j => { const d = D(j), n = {}; for (const k of ['w', 'd', 'pit', 'head']) { need(typed(d.m[k]) && !off(k, d.m[k]), 'e_num', '#m_' + k); n[k] = +d.m[k]; } const pics = enough(j); await send({ k: 'check', can: true, ...n, stops: d.stops, cap: d.cap, door: doorNow(j), found: d.found, power: !!d.power, near: !!d.near, pics }); }),
  checkno: doing(async j => { const d = D(j); need(d.why, 'e_can'); await send({ k: 'check', can: false, why: d.why }); }),
  drawing: doing(j => send({ k: 'drawing', pics: enough(j) })), filed: doing(j => send({ k: 'filed', no: no(j) })), permit: doing(j => { const n = no(j); return send({ k: 'permit', no: n, pics: enough(j) }); }), refused: doing(j => send({ k: 'refused', say: tell(j) })),
  fit: doing(j => send({ k: 'fit', pics: enough(j) })), licence: doing(j => { const n = no(j); return send({ k: 'licence', no: n, pics: enough(j) }); }),
  tests: doing(j => { const ok = D(j).ok; need(['load', 'power', 'door', 'gear', 'alarm'].every(k => ok[k]), 'p_test_no'); return send({ k: 'tests', ok, pics: enough(j) }); }),
  hand: doing(async j => { const c = (D(j).m.code || '').trim(); need(/^\d{4}$/.test(c), 'p_hand', '[data-m=code]'); try { await send({ k: 'hand', code: c }); } catch (e) { if (e.code === 'code' || e.code === 'wait') { D(j).m.code = ''; note(); draw(true); toast(e.code === 'code' && e.data.left ? t('e_code', { left: e.data.left }) : t('e_wait')); throw { shown: 1 }; } throw e; } })
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.m, j = job(); if (!k || !j) return; const d = D(j), hi = s => s.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966);
  if (SPAN[k] || k === 'code') e.target.value = hi(e.target.value).replace(/\D/g, ''); d.m[k] = e.target.value; note(); if (SPAN[k]) { e.target.style.borderBottomColor = hue(k, d.m[k]); const n = $('#n_' + k); n.textContent = wordFor(k, d.m[k]); n.style.color = hue(k, d.m[k]); } if (k === 'w') { const x = $('#tight'), w = tight(j); if (x) { x.hidden = !w; $('span', x).textContent = w; } }
});
setLang(lang); render();
load(true).then(() => watch(load, 20000), e => { P.err = e; render(); });
