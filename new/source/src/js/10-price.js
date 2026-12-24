/* ===================================================================
   The price page: the cabin as a picture, three versions, and a price that changes while you choose
   =================================================================== */
const CAPS = ['4', '6', '8', '10', '13'], CAB = ['finish', 'ard', 'curtain', 'premium'];
const sameCab = (a, b, more = []) => CAB.concat(more).every(f => String(a[f] || '') === String(b[f] || ''));
/* which of the three versions these needs are; empty when the customer asked for something in between */
const myTier = r => (TIERS.map(x => x[0]).find(k => sameCab(tierReq(r, k), r))) || '';
const askKey = r => ['stops', 'capacity'].concat(CAB).map(f => String(r[f] || '')).join('|');
/* the lift that is priced now: the customer's needs with the floors, persons and cabin chosen on this page */
const qReq = (c, P) => { const r = Object.assign({}, P.req, { stops: +c.stops || +P.req.stops, capacity: String(c.cap || P.req.capacity) }); return c.pick && c.pick !== 'ask' ? tierReq(r, c.pick) : r; };
const quoteOf = (c, P, k, d) => calcQuote(priceCfg(), k ? tierReq(qReq(c, P), k) : qReq(c, P), d == null ? c.discountPct : d);
const cabPic = r => r.premium ? 'best' : r.finish === 'ms' ? 'good' : 'better';
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const cabName = r => t(r.premium ? 'n_cab_prem' : r.finish === 'ms' ? 'n_cab_ms' : 'n_cab_ss');
/* a page opened again after the needs were changed starts from the new needs */
function priceCtx(c, P) { const k = askKey(P.req); if (c.ask !== k) Object.assign(c, { ask: k, stops: +P.req.stops, cap: String(P.req.capacity), pick: myTier(P.req) || 'ask' }); return c; }
/* how much Sales may give, and who must say yes above it */
function discLimits() { const g = priceCfg(), s = +g.salesDiscountLimit || 0, a = g.adminDiscountLimit == null ? 100 : +g.adminDiscountLimit; return { s, a, step: +g.negStep || 5 }; }
const discMax = d => { const { s, a } = discLimits(); return Math.max(10, Math.ceil(Math.max(d, s, a < 100 ? a : 0) * 1.15)); };
/* the quotations that go out: one, or all three */
const outQs = (c, P) => c.tiers ? TIERS.map(([k]) => quoteOf(c, P, k)) : [quoteOf(c, P)];
function discSay(c, P) {
  const { s, a } = discLimits(), d = +c.discountPct || 0, qs = outQs(c, P), low = qs.some(q => q.why.includes('below_floor'));
  return d > a ? ['bad', t('n_d_hq', { n: a })] : low ? ['bad', t('n_d_low')] : d > s ? ['warn', t('n_d_admin', { n: s })] : ['ok', t('n_d_ok', { n: s })];
}
const totTxt = (c, P) => c.tiers ? t('n_from', { a: money(Math.min(...outQs(c, P).map(q => q.total))) }) : money(quoteOf(c, P).total);
const priceFoot = (c, P) => `<div class="n-tot"><span>${c.tiers ? t('n_all3_s') : t('n_total_gst', { n: quoteOf(c, P).gstPct })}</span><b id="nq-tot">${totTxt(c, P)}</b></div>`;
const tileImg = r => `<i style="background-image:var(--p-c_${cabPic(r)})" aria-hidden="true"></i>`;

/* the name of the cabin and what is inside it, written on its picture */
const cabTxt = (c, r) => { const feats = [r.ard && 'n_ft_ard', r.curtain && 'n_ft_curtain', r.premium && 'n_ft_prem'].filter(Boolean), name = c.pick !== 'ask' ? t('tier_' + c.pick) + ': ' + cabName(r) : cap1(cabName(r)); return `<span class="n-ex1">${t('n_expic')}</span><div class="n-cbt"><p><b>${esc(name)}</b>${c.pick === 'better' ? `<em>${t('n_advice')}</em>` : ''}</p>${feats.length ? `<ul>${feats.map(f => `<li>${ic('tick')}${t(f)}</li>`).join('')}</ul>` : ''}</div>`; };
function pricePage(c, P) {
  priceCtx(c, P); if (c.tiers && c.pick === 'ask') c.pick = 'better'; const r = qReq(c, P), d = +c.discountPct || 0, { s, a } = discLimits(), mx = discMax(d), at = x => (clamp(x / mx, 0, 1)).toFixed(4), [lv, say] = discSay(c, P), own = myTier(P.req), last = (P.counters || []).slice(-1)[0], base = quoteOf(c, P, null, 0), need = last ? Math.max(0, Math.ceil((1 - last.amount / base.total) * 100)) : null;
  const talk = P.quotes.length || (P.counters || []).length;
  const step = (a1, v, l, val, lo, hi) => `<div class="n-stp"><span><small>${l}</small><b>${val}</b></span><button data-a="${a1}" data-v="-1" aria-label="${esc(l)} −" ${lo ? 'disabled' : ''}>${ic('minus')}</button><button data-a="${a1}" data-v="1" aria-label="${esc(l)} +" ${hi ? 'disabled' : ''}>${ic('plus')}</button></div>`;
  const sw = `<button class="n-sw n-swc" data-a="toggle" data-k="tiers" role="switch" aria-checked="${!!c.tiers}">${ic('list')}<span class="grow"><b>${t('n_all3')}</b><small>${t('n_all3_d')}</small></span><i></i></button>`;
  return `<!--own--><div class="n-pg2"><div>${wide() ? `<div class="n-cab" style="--pic:var(--p-c_${cabPic(r)})">${cabTxt(c, r)}</div></div><div>` : ''}
    <div class="n-trs" role="group" aria-label="${esc(t('tier_title'))}">${TIERS.map(([k]) => `<button class="${c.pick === k ? 'on' : ''}" data-a="nTier" data-v="${k}" aria-pressed="${c.pick === k}">${tileImg(tierReq(r, k))}<b>${t('tier_' + k)}</b><span data-tp="${k}">${money(quoteOf(c, P, k).total)}</span></button>`).join('')}</div>
    ${own || c.tiers ? '' : `<button class="n-ask1 ${c.pick === 'ask' ? 'on' : ''}" data-a="nTier" data-v="ask" aria-pressed="${c.pick === 'ask'}"><span><b>${t('n_asked')}</b><small>${esc(cap1(cabName(P.req)))}${['ard', 'curtain'].filter(f => P.req[f]).map(f => ', ' + t('n_ft_' + f)).join('')}</small></span><strong data-tp="ask">${money(calcQuote(priceCfg(), Object.assign(qReq(c, P), CAB.reduce((o, f) => (o[f] = P.req[f], o), {})), d).total)}</strong></button>`}${sw}
    <div class="n-stps">${step('nStops', '', t('n_stops'), +r.stops, r.stops <= 2, r.stops >= 30)}${step('nCap', '', t('n_persons'), esc(r.capacity), CAPS.indexOf(r.capacity) <= 0, CAPS.indexOf(r.capacity) >= CAPS.length - 1)}</div>${wide() ? '' : '</div><div>'}
    ${last ? `<div class="note n-off">${ic('chat')}<span class="grow">${t('counter_need', { a: money(last.amount), n: need })}</span>${need !== d && need <= 60 ? `<button class="btn btn-sm" data-a="discSet" data-v="${need}">${t('n_set_n', { n: need })}</button>` : ''}</div>` : ''}
    <section class="card n-dsc"><div class="n-dh"><label for="nq-disc"><b>${t('q_discount')}</b></label><button data-a="disc" data-v="-1" aria-label="−1%" ${d <= 0 ? 'disabled' : ''}>${ic('minus')}</button><output id="nq-dv" class="${lv}">${d}%</output><button data-a="disc" data-v="1" aria-label="+1%" ${d >= 60 ? 'disabled' : ''}>${ic('plus')}</button></div>
      <div class="n-rg1" style="--v:${at(d)};--s:${at(s)};--a:${at(a)}"><input type="range" id="nq-disc" class="${lv}" min="0" max="${mx}" step="1" value="${d}" aria-valuetext="${d}%"><i style="left:calc(17px + (100% - 34px)*${at(s)})"><b>${s}%</b></i>${a < 100 && a > s ? `<i style="left:calc(17px + (100% - 34px)*${at(a)})"><b>${a}%</b></i>` : ''}</div>
      <p id="nq-ds" class="n-ds ${lv}">${ic(lv === 'ok' ? 'ok' : lv === 'warn' ? 'wait' : 'stop')}<span>${say}</span></p>
      <div id="nq-tr" ${d > 0 ? '' : 'hidden'}><h3>${t('q_trade')}</h3>${tiles('trade', TRADES.map(([k, i]) => [k, i, 'tr_' + k]))}${inp('reason', 'f_discount_reason', { mic: true })}</div></section>
    ${talk ? `<div class="n-tlk">${negHistory(P)}${negLadder(P, c).replace(/<div class="note">[\s\S]*?<\/div>/, '')}</div>` : ''}
    ${fold('qhow', t('n_how_price'), `<div id="qbox">${quoteBox(quoteOf(c, P), true)}</div><p class="small muted">${t('margin_def')}</p>${ruleChip('pricing')} ${ruleChip('margins')}`, { icon: '🧮' })}${fold('qask', t('n_asked_for'), reqKv(r), { icon: '📋' })}</div></div>`;
}
/* the numbers follow the finger; the page is drawn again when the finger lets go */
function priceLive(d) {
  const P = S.projects[W.pid], c = W.ctx; c.discountPct = d; const [lv, say] = discSay(c, P), q = quoteOf(c, P), box = document.querySelector('.n-rg1'); if (!box) return;
  box.style.setProperty('--v', (clamp(d / discMax(0), 0, 1)).toFixed(4)); const o = $('#nq-dv'), i = $('#nq-disc'), s = $('#nq-ds'); o.textContent = d + '%'; o.className = i.className = lv; i.setAttribute('aria-valuetext', d + '%'); s.className = 'n-ds ' + lv; s.innerHTML = ic(lv === 'ok' ? 'ok' : lv === 'warn' ? 'wait' : 'stop') + `<span>${say}</span>`;
  $('#nq-tot').textContent = totTxt(c, P); document.querySelectorAll('[data-tp]').forEach(e => { if (e.dataset.tp !== 'ask') e.textContent = money(quoteOf(c, P, e.dataset.tp).total); }); const b = $('#qbox'); if (b) b.innerHTML = quoteBox(q, true); $('#nq-tr').hidden = d <= 0;
}
document.addEventListener('input', e => { if (e.target.id === 'nq-disc' && W && W.id === 'quote') { priceLive(+e.target.value); saveDraft(); } });
document.addEventListener('change', e => { if (e.target.id === 'nq-disc' && W && W.id === 'quote') { W.err = null; const y = scrollY; render(); scrollTo(0, y); const i = $('#nq-disc'); if (i) i.focus({ preventScroll: true }); } });
const again = () => { W.err = null; saveDraft(); const y = scrollY, a = document.activeElement, k = a && a.dataset ? [a.dataset.a, a.dataset.v] : null; render(); scrollTo(0, y); if (k && k[0]) { const b = document.querySelector(`#app [data-a="${k[0]}"][data-v="${k[1]}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); } };
ACT.nTier = v => { W.ctx.pick = v; again(); };
ACT.nStops = v => { W.ctx.stops = clamp((+W.ctx.stops || 2) + +v, 2, 30); again(); };
ACT.nCap = v => { const i = Math.max(0, CAPS.indexOf(String(W.ctx.cap))); W.ctx.cap = CAPS[clamp(i + +v, 0, CAPS.length - 1)]; again(); };

/* how the customer pays this price, in the words of the payment rules */
function payRows(total, plan) { const s = paySchedule(payCfgAt(), total, plan || (+S.config.payPlan === 1 ? 1 : 2)); return PURPOSES.filter(k => s[k]).map(k => [k, s[k]]); }
const payPlanCard = (total, plan) => `<section class="card n-pp"><h3>${t('n_pay_how')}</h3><ol>${payRows(total, plan).map(([k, a], i) => `<li><b>${i + 1}</b><span>${t('pay_' + k)}</span><strong>${money(a)}</strong></li>`).join('')}</ol></section>`;
{ const [s1, s2] = WIZ.quote.steps;
  /* on a phone the cabin fills the wall of the page */
  s1.band = (c, P, prog, job) => { priceCtx(c, P); if (c.tiers && c.pick === 'ask') c.pick = 'better'; const r = qReq(c, P); return wide() ? `<section class="n-qb n-qo n-h-blue">${prog}${job}</section>` : `<section class="n-qb n-cabw" style="--pic:var(--p-c_${cabPic(r)})"><div class="n-cbh">${prog}${job}</div>${cabTxt(c, r)}</section>`; };
  s1.body = (c, P) => pricePage(c, P); s1.foot = (c, P) => priceFoot(priceCtx(c, P), P);
  s2.body = (c, P) => { priceCtx(c, P); const r = qReq(c, P), q = quoteOf(c, P), all = c.tiers ? TIERS.map(([k]) => [k, quoteOf(c, P, k)]) : null, [lv, say] = discSay(c, P), hq = lv === 'bad';
    const spec = `${+r.stops} ${t('n_stops').toLowerCase()}, ${t('cap_' + r.capacity)}, ${t('type_' + r.type).toLowerCase()}`;
    return `${all ? `<div class="n-list">${all.map(([k, x]) => `<div class="n-row n-ro">${tileImg(tierReq(r, k))}<span class="n-rt"><b>${t('tier_' + k)}</b><small>${esc(cap1(cabName(tierReq(r, k))))}</small></span><strong>${money(x.total)}</strong></div>`).join('')}</div><p class="n-sub">${esc(spec)}. ${t('n_all3_d')}</p>`
      : `<section class="card n-chk"><div class="n-ck1">${tileImg(r)}<span><b>${esc(c.pick !== 'ask' ? t('tier_' + c.pick) + ': ' + cabName(r) : cap1(cabName(r)))}</b><small>${esc(spec)}</small></span></div>${quoteBox(q, false)}</section>${payPlanCard(q.total)}`}
      ${lv !== 'ok' ? `<div class="warnbox">⏳ ${say}. ${t('n_goes_to', { who: t(hq ? 'r_owner' : 'r_admin') })}</div>` : ''}<p class="small muted">${t('q_version_note', { v: P.quotes.length + 1 })} ${t('rate_v', { v: rateVersion() })}</p>`; };
  const fin = WIZ.quote.finish; WIZ.quote.finish = async (c, P) => { priceCtx(c, P);
    /* floors, persons or cabin changed on this page: the needs are saved first, then the price is made from them */
    const r = c.tiers ? Object.assign(qReq(Object.assign({}, c, { pick: 'ask' }), P), CAB.reduce((o, f) => (o[f] = P.req[f], o), {})) : qReq(c, P);
    if (askKey(r) !== askKey(P.req)) { const req = Object.assign({}, r); delete req.special; delete req.anchors; const x = await run([['REQ_SAVED', P.id, { req }]]); if (!x.ok) return x; }
    return fin.call(WIZ.quote, c, S.projects[P.id]); };
}
