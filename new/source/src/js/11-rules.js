/* ===================================================================
   Business rules: search or a topic, one rule at a time, and what a change does to one sample lift before it is saved
   =================================================================== */
const RULE_SECTS = [['n_rs_price', ['pricing', 'margins', 'token', 'milestones', 'paydetails']], ['n_rs_pay', ['fieldpay', 'techpay', 'ladderpay', 'contract', 'dup']], ['n_rs_work', ['install', 'service', 'amc', 'tickets', 'control']], ['n_rs_safe', ['safety', 'statutory', 'quality', 'security', 'privacy']], ['n_rs_people', ['ladder', 'market', 'partner']]];
{ const had = RULE_SECTS.flatMap(x => x[1]), rest = Object.keys(RULE_GROUPS).filter(k => !had.includes(k)); if (rest.length) RULE_SECTS[RULE_SECTS.length - 1][1].push(...rest); }
const RULE_ICON = { pricing: 'calc', margins: 'scale', token: 'ticket', milestones: 'route', paydetails: 'bank', fieldpay: 'bike', techpay: 'wrench', ladderpay: 'trend', contract: 'sign', dup: 'gift', install: 'clock', service: 'shield', amc: 'tools', tickets: 'alarm', control: 'eye', safety: 'helmet', statutory: 'scroll', quality: 'ruler', security: 'lock', privacy: 'key', ladder: 'ladder', market: 'store', partner: 'office' };
/* rules that are a choice between two things, not a number */
const TEL_CFG = ['sosNumber', 'officeNumber', 'helpline'];
const RULE_PICK = { payPlan: [[1, 'pl1_title'], [2, 'pl2_title']], tokenMode: [[0, 'n_tm0'], [1, 'n_tm1']], pinDigits: [[4, '4'], [6, '6']] };
const isSwitch = k => { const l = CFG_LIMITS[k]; return !!l && l[0] === 0 && l[1] === 1 && k !== 'tokenMode'; };
/* the name of a rule without its unit, and the unit */
const ruleName = k => {
  let s = t('cfg_' + k), u = ''; if (RULE_PICK[k]) return [s.split(':')[0].replace(/\s*\([^()]*\)$/, ''), '']; if (isSwitch(k)) return [s.replace(/\s*\([01] = [^()]*\)\s*$/, ''), ''];
  if (TEXT_CFG.includes(k) || TEL_CFG.includes(k)) return [s, ''];
  const cut = re => { if (re.test(s)) { s = s.replace(re, '$1').trim(); return true; } return false; };
  if (cut(/\s*\(%\)($)/)) u = '%'; else if (cut(/,?\s*\(?₹\)?(\s*\([^()]*\))?$/)) u = '₹'; else if (cut(/,?\s*%(\s*\([^()]*\))?$/)) u = '%'; else if (/%/.test(s) && (CFG_LIMITS[k] || [0, 999])[1] <= 100) u = '%';
  return [s, u];
};
const ruleNow = k => isRateKey(k) ? priceCfg()[k] : payCfgAt()[k];
const pickTxt = l => L[l] ? t(l) : l;
const ruleShow = (k, v) => RULE_PICK[k] ? pickTxt((RULE_PICK[k].find(x => x[0] === +v) || [0, String(v)])[1]) : isSwitch(k) ? t(+v ? 'n_on' : 'n_off') : v == null || v === '' ? t('n_empty') : typeof v === 'string' ? v : ruleName(k)[1] === '₹' ? money(v) : v + (ruleName(k)[1] === '%' ? '%' : '');
const isText = k => TEXT_CFG.includes(k) || TEL_CFG.includes(k);
/* what is typed but not saved yet */
const ruleNew = k => { const raw = (App.form || {})['cfg.' + k]; if (raw == null || raw === '') return undefined; const v = isText(k) ? String(raw).trim() : +raw; return v === ruleNow(k) ? undefined : v; };
const ruleChanges = gk => (gk ? RULE_GROUPS[gk] : Object.values(RULE_GROUPS).flat()).map(k => [k, ruleNew(k)]).filter(x => x[1] !== undefined);
const ruleStep = (k, v) => { const m = (CFG_LIMITS[k] || [0, 1e6])[1]; if (/Stars$/.test(k) || ['dbgTol', 'earthMax'].includes(k)) return .1; return m >= 1e5 ? v >= 1e5 ? 5000 : v >= 1e4 ? 1000 : v >= 1000 ? 100 : 50 : m >= 3000 ? 50 : 1; };
const rangeTxt = k => { const f = x => ruleName(k)[1] === '₹' ? money(x) : x; return t('cfg_range', { a: f(CFG_LIMITS[k][0]), b: f(CFG_LIMITS[k][1]) }); };
const okRange = (k, v) => { const l = CFG_LIMITS[k]; return isText(k) || !l || (+v >= l[0] && +v <= l[1]); };

/* what the change does, worked out with the app's own price and payment rules on one sample lift */
const wasNow = (a, b) => a === b ? `<b>${b}</b>` : `<s>${a}</s> <b>${b}</b>`;
function ruleEffect(k) {
  const v = ruleNew(k), ch = Object.fromEntries(ruleChanges()), a = priceCfg(), b = Object.assign({}, a, ch), pa = payCfgAt(), pb = Object.assign({}, pa, ch), g = groupOf(k); if (v === undefined || !okRange(k, v)) return '';
  const r = { job: k === 'costDismantle' ? 'replace' : 'new', use: 'apartment', stops: 5, capacity: /^cap\d+$/.test(k) ? k.slice(3) : '6', type: k === 'costManual' ? 'manual' : 'auto', finish: 'ss', ard: true, curtain: true, premium: k === 'costPremium', special: k === 'costSpecial' };
  const A = calcQuote(a, r, 0), B = calcQuote(b, r, 0), cells = []; let line = '', big = ''; const c2 = (l, x, y) => cells.push(`<span class="n-cl"><small>${l}</small>${wasNow(x, y)}</span>`);
  const less = (x, y) => cells.push(`<span class="n-cl"><small>${t(y < x ? 'n_ef_less' : 'n_ef_more')}</small><b>${t('n_ef_per', { a: money(Math.abs(y - x)) })}</b></span>`), pct = q => q.margin + '%';
  if (['pricing'].includes(g) || k === 'targetMargin') { line = t('n_ef_price'); big = wasNow(money(A.total), money(B.total)); if (A.margin !== B.margin) c2(t('n_ef_margin'), pct(A), pct(B)); }
  else if (k === 'salesDiscountLimit' || k === 'adminDiscountLimit') { const x = calcQuote(a, r, a[k]), y = calcQuote(b, r, b[k]); line = t(k === 'salesDiscountLimit' ? 'n_ef_lowS' : 'n_ef_lowA'); big = wasNow(money(x.total), money(y.total)); less(x.price, y.price); c2(t('n_ef_margin'), pct(x), pct(y)); }
  else if (k === 'minMargin') { const low = c => { const q = calcQuote(c, r, 0); return money(Math.round(q.cost * (1 + c.minMargin / 100) * (1 + q.gstPct / 100))); }; line = t('n_ef_min'); big = wasNow(low(a), low(b)); }
  else if (g === 'token' || g === 'milestones') { const plan = +(ch.payPlan || pa.payPlan) === 1 ? 1 : 2, x = paySchedule(pa, A.total, plan), y = paySchedule(pb, A.total, plan); line = t('n_pay_how'); PURPOSES.filter(p => x[p] || y[p]).forEach(p => c2(t('pay_' + p), money(x[p] || 0), money(y[p] || 0))); }
  else if (g === 'fieldpay') { const f = c => (+c.payLeadValid || 0) + Math.round(A.price * (+c.leadWonPct || 0) / 100), s = c => Math.round(A.price * (+c.salesWonPct || 0) / 100); line = t(k === 'salesWonPct' ? 'n_ef_sales' : 'n_ef_rider'); big = k === 'salesWonPct' ? wasNow(money(s(pa)), money(s(pb))) : wasNow(money(f(pa)), money(f(pb))); }
  else if (['paySopStep', 'payQcBonus'].includes(k)) { const f = c => SOP.length * c.paySopStep + +c.payQcBonus; line = t('n_ef_tech'); big = wasNow(money(f(pa)), money(f(pb))); }
  else if (['amcPrice', 'amcVisits', 'payAmcVisit'].includes(k)) { const f = c => c.amcPrice - c.amcVisits * c.payAmcVisit; line = t('n_ef_amc'); big = wasNow(money(f(pa)), money(f(pb))); }
  if (!big && !cells.length) return '';
  const lift = !['amcPrice', 'amcVisits', 'payAmcVisit', 'paySopStep', 'payQcBonus'].includes(k);
  return `<section class="card n-ef"><h3>${t('n_ef')}</h3><div class="n-ef1">${lift ? `<i style="background-image:var(--p-c_${cabPic(r)})" aria-hidden="true"></i>` : ''}<span>${lift ? `<small>${t('n_ef_lift', { n: r.stops, p: t('cap_' + r.capacity), c: cabName(r) })}</small>` : ''}<small>${line}</small>${big ? `<strong>${big}</strong>` : ''}</span></div>${cells.length ? `<div class="n-2">${cells.join('')}</div>` : ''}</section>`;
}
/* one rule: its name and value; a tap opens it to be changed */
function ruleRow(k, own) {
  const [name] = ruleName(k), v = ruleNow(k), nv = ruleNew(k), on = own && App.form.nr === k, lim = CFG_LIMITS[k], id = fid('cfg.' + k), sw = isSwitch(k), val = nv === undefined ? v : nv;
  if (!on) return own ? `<button class="n-rul ${nv !== undefined ? 'ch' : ''}" data-a="nRule" data-v="${k}"><span>${esc(name)}</span><b>${nv !== undefined ? `<s>${esc(ruleShow(k, v))}</s> ` : ''}${esc(ruleShow(k, val))}</b>${ic('pencil')}</button>` : `<p class="n-rul"><span>${esc(name)}</span><b>${esc(ruleShow(k, v))}</b></p>`;
  const u = ruleName(k)[1];
  const edit = sw || RULE_PICK[k] ? `<div class="n-3b n-onf">${(RULE_PICK[k] || [[0, 'n_off'], [1, 'n_on']]).map(([x, l]) => `<button class="${+val === x ? 'on' : ''}" data-a="nRuleSet" data-v="${k}|${x}" aria-pressed="${+val === x}">${esc(pickTxt(l))}</button>`).join('')}</div>`
    : isText(k) ? `<input class="in" id="${id}" data-f="cfg.${k}" type="${TEL_CFG.includes(k) ? 'tel' : 'text'}" value="${esc(String((App.form || {})['cfg.' + k] == null ? v || '' : App.form['cfg.' + k]))}" autocomplete="off">`
      : `<div class="n-rst"><button data-a="nRuleBy" data-v="${k}|-1" aria-label="−">${ic('minus')}</button><span class="n-rv"><s id="nr-was" ${nv === undefined ? 'hidden' : ''}>${esc(ruleShow(k, v))}</s><label>${u === '₹' ? '<em>₹</em>' : ''}<input id="${id}" data-f="cfg.${k}" type="number" inputmode="decimal" ${lim ? `min="${lim[0]}" max="${lim[1]}"` : ''} step="any" value="${esc(String(val))}" style="width:${Math.max(2, String(val).length) + 1}ch" aria-label="${esc(name)}">${u === '%' ? '<em>%</em>' : ''}</label></span><button class="p" data-a="nRuleBy" data-v="${k}|1" aria-label="+">${ic('plus')}</button></div>`;
  return `<div class="n-rul on"><div class="n-rh"><button data-a="nRule" data-v="${k}" aria-expanded="true">${esc(name)}</button><span class="n-tg warn" id="nr-chg" ${nv === undefined ? 'hidden' : ''}>${t('n_changing')}</span></div>${edit}${lim && !sw && !RULE_PICK[k] ? `<small id="nr-lim" class="${okRange(k, val) ? '' : 'bad'}">${rangeTxt(k)}</small>` : ''}<div id="nr-ef">${ruleEffect(k)}</div></div>`;
}
const saveBar = () => { const n = ruleChanges().length, rate = ruleChanges().some(([k]) => isRateKey(k)); return goBtn('data-a="nRuleSave"', (n > 1 ? t('n_save_rules', { n }) : t('n_save_rule')) + (rate ? `<small>${t('n_rule_old')}</small>` : ''), 'ok'); };
const appr = gk => S.config.approved[gk];
SCREENS.rules = (p = {}) => {
  const own = App.me.role === 'owner', q = (App.form.rq || '').toLowerCase().trim(), gk = RULE_GROUPS[p.g] ? p.g : ''; App.pageSay = gk ? t('rg_' + gk) + '. ' + t('rg_' + gk + '_d') : t('s_rules');
  const bar = own ? `<div class="foot n-rsv" ${ruleChanges().length ? '' : 'hidden'}><div class="foot-in">${saveBar()}</div></div>` : '', find = `<label class="n-sr">${ic('search')}<input class="in" id="${fid('rq')}" data-f="rq" type="search" value="${esc(App.form.rq || '')}" placeholder="${esc(t('n_rule_find'))}" aria-label="${esc(t('search'))}" autocomplete="off"></label>`;
  const list = keys => `<div class="n-ruls">${keys.map(k => ruleRow(k, own)).join('')}</div>`, say = g => t('n_rules_n', { n: RULE_GROUPS[g].length }) + ', ' + (ruleChanges(g).length ? `<em class="w">${t('n_changing')}</em>` : appr(g) ? `<em class="o">${t('n_yes_ok')}</em>` : `<em class="w">${t('n_not_ok')}</em>`);
  if (gk) {
    const a = appr(gk), rate = RATE_GROUPS.includes(gk), ch = ruleChanges(gk).length;
    const from = rate && own ? `<label class="n-from">${ic('cal')}<span><b>${t('n_starts')}</b><small>${t('n_starts_d')}</small></span><input type="date" id="${fid('cfgFrom.' + gk)}" data-f="cfgFrom.${gk}" min="${todayStr()}" value="${esc(App.form['cfgFrom.' + gk] || '')}"></label>` : '';
    return topBar(t('rg_' + gk), { back: true }) + `<main class="wrap n-rules"><p class="n-sub">${t('rg_' + gk + '_d')}</p>${gk === 'margins' ? `<div class="note">${marginEg()}</div>` : ''}${list(RULE_GROUPS[gk])}${from}${rate ? `<div class="n-rb">${rateBlock(gk, false)}</div>` : ''}
      ${a ? `<div class="okbox n-ok">${ic('ok')}<span class="grow"><b>${t('rule_approved')}</b><br>${esc(userName(a.by))}, ${fmtD(a.t, true)}</span></div>` : `<div class="warnbox n-apr"><p>${ic('wait')}<span>${t(own ? 'n_apr_ask' : 'rule_proposed')}</span></p>${own && !ch ? `<button class="btn btn-ok btn-big" data-a="cfgApprove" data-v="${gk}">✅ ${t('n_apr')}</button>` : ''}</div>`}
      ${!own ? `<p class="small muted">${t('rules_owner_only')}</p>` : ''}</main>` + bar + nav('me');
  }
  if (q) {
    const hit = Object.entries(RULE_GROUPS).map(([g, ks]) => [g, ks.filter(k => [ruleName(k)[0], (L['cfg_' + k] || [''])[0], t('rg_' + g)].join(' ').toLowerCase().includes(q))]).filter(x => x[1].length);
    return topBar(t('business_rules'), { back: true }) + `<main class="wrap n-rules">${find}${hit.map(([g, ks]) => `<h2 class="sec">${t('rg_' + g)}</h2>${list(ks)}`).join('') || `<div class="card center">${t('nothing_here')}</div>`}</main>` + bar + nav('me');
  }
  const open = Object.keys(RULE_GROUPS).filter(g => !appr(g)).length;
  /* the app names the topics to set first in a new company */
  const topic = g => row(`data-a="nTopic" data-v="${g}"`, ob(RULE_ICON[g] || 'list'), t('rg_' + g), say(g)), first = own ? RULES_FIRST.filter(g => RULE_GROUPS[g]) : [], ready = first.filter(appr).length;
  return topBar(t('business_rules'), { back: true }) + `<main class="wrap n-rules">${find}${open ? `<div class="warnbox">⏳ ${t('n_rules_open', { n: open })}</div>` : `<div class="okbox n-ok">${ic('ok')}<b>${t('n_rules_done')}</b></div>`}
    ${ready < first.length ? `<h2 class="sec">${t('rs_first_t')}<small>${t('rs_first_done', { a: ready, b: first.length })}</small></h2><div class="n-list">${first.map(topic).join('')}</div>` : ''}
    ${RULE_SECTS.map(([l, gs]) => `<h2 class="sec">${t(l)}</h2><div class="n-list">${gs.map(topic).join('')}</div>`).join('')}
    ${own ? '' : `<p class="small muted">${t('rules_owner_only')}</p>`}</main>` + bar + nav('me');
};
const stay = fn => { const y = scrollY; fn(); render(); scrollTo(0, y); };
ACT.nTopic = g => { App.form.nr = ''; go('rules', { g }); };
ACT.nRule = k => stay(() => { App.form.nr = App.form.nr === k ? '' : k; });
ACT.nRuleSet = v => { const [k, x] = v.split('|'); stay(() => { App.form['cfg.' + k] = x; }); };
ACT.nRuleBy = v => { const [k, d] = v.split('|'), c = ruleNew(k), x = c === undefined ? +ruleNow(k) : c, l = CFG_LIMITS[k] || [0, 1e9]; stay(() => { App.form['cfg.' + k] = String(+Math.max(l[0], Math.min(l[1], x + d * ruleStep(k, x))).toFixed(2)); }); const b = document.querySelector(`[data-a="nRuleBy"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); };
/* the app's own save for each topic that changed: same checks, same record, same second approval */
ACT.nRuleSave = async () => {
  const bad = ruleChanges().find(([k, v]) => !okRange(k, v)); if (bad) { toast(`${ruleName(bad[0])[0]}: ${rangeTxt(bad[0])}`, true); return; }
  for (const g of [...new Set(ruleChanges().map(([k]) => groupOf(k)))]) { const ks = ruleChanges(g).map(x => x[0]); await ACT.cfgSave(g); ks.forEach(k => { if (ruleNew(k) === undefined || (App.form['cfgFrom.' + g] || '') > todayStr()) delete App.form['cfg.' + k]; }); if (!ruleChanges(g).length) delete App.form['cfgFrom.' + g]; }
  App.form.nr = ''; render(); };
/* the effect follows the typing; the box under the finger is never drawn again */
document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.f; if (!f || !App.route || App.route.name !== 'rules') return; if (f === 'rq') return rerenderKeep(e.target.id); if (!/^cfg\./.test(f)) return;
  const k = f.slice(4), nv = ruleNew(k), set = (q, on) => { const x = $(q); if (x) x.hidden = !on; }; set('#nr-was', nv !== undefined); set('#nr-chg', nv !== undefined); const l = $('#nr-lim'); if (l) l.className = nv === undefined || okRange(k, nv) ? '' : 'bad';
  if (e.target.type === 'number') e.target.style.width = Math.max(2, e.target.value.length) + 1 + 'ch'; const b = $('#nr-ef'); if (b) b.innerHTML = ruleEffect(k); const bar = document.querySelector('.n-rsv'); if (bar) { bar.hidden = !ruleChanges().length; bar.querySelector('.foot-in').innerHTML = saveBar(); }
});

/* a changed rule is written with its name in the person's own language, not as "gst = 18" */
{ const old = evText; evText = function (ev) { const d = (ev && ev.data) || {}; return ev && ev.type === 'CONFIG_SET' && !d.approve && d.key && L['cfg_' + d.key] ? `${ruleName(d.key)[0]}: ${ruleShow(d.key, d.value)}` : old(ev); }; }
