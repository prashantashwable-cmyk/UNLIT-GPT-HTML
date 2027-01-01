/* ===================================================================
   Head Quarter and Admin: decide, see who holds each lift, bring people into the app
   =================================================================== */
const DECIDE = ['approve_prices', 'approve_quote', 'second_approval', 'approve_pay', 'decide_infeasible', 'decide_expense', 'decide_damage', 'decide_claim', 'refund_decide', 'strike_appeal', 'rating_appeal', 'approve_finish', 'hold_request', 'dispute_open', 'approve_invoice', 'approve_member', 'promotion_ready', 'pick_applicant', 'approve_key'];
function decideCard(n, u, i, count) {
  const P = S.projects[n.pid], q = n.k === 'approve_quote' && P ? lastQuote(P) : null, days = P && P.since ? daysSince(P.since) : 0;
  if (!q) return nowCard(n, u, i).replace('<div class="n-nb">', `<div class="n-nb"><p class="n-ct">${t('n_decision', { a: 1, b: count })}</p>`);
  const sl = +S.config.salesDiscountLimit || 0, al = S.config.adminDiscountLimit == null ? 100 : +S.config.adminDiscountLimit, d = +q.discountPct || 0, mx = Math.max(d, al < 100 ? al : 0, sl, 1) * 1.15, full = Math.round(q.list * (1 + (q.gstPct || 0) / 100)), x = v => clamp(v / mx * 100).toFixed(1);
  const mine = q.by !== u.uid;
  return `<section class="n-now hot"><div class="n-nb"><p class="n-ct">${t('n_decision', { a: 1, b: count })}${days ? ` · ${t('n_waits_days', { n: days })}` : ''}</p>
    <div class="n-nt2"><span class="n-one" aria-hidden="true">${obBig('tag')}</span><p class="n-flo"><b>${floorOf(P)}</b>${floorName(floorOf(P))}</p><h2>${d ? t('n_asks_off', { who: esc(userName(q.by)), d }) : t('n_asks_price', { who: esc(userName(q.by)) })}</h2><p>${esc(projTitle(P))}${placeOf(P) ? ', ' + esc(placeOf(P)) : ''}</p></div>
    <div class="n-2">${cell('n_full_price', money(full))}${cell('n_after', money(q.total))}</div>
    ${d ? `<div class="n-scale" role="img" aria-label="${esc(t('n_scale', { s: sl, a: al, d }))}"><i class="s" style="width:${x(sl)}%"></i><i class="a" style="left:${x(sl)}%;width:${(x(al) - x(sl)).toFixed(1)}%"></i><u style="left:${x(d)}%"><b>${d}%</b></u></div><div class="n-sl"><span><i class="s"></i>${t('r_sales')} ${sl}%</span><span><i class="a"></i>${t('r_admin')} ${al}%</span></div>` : ''}
    ${(q.why || []).includes('below_floor') ? `<div class="err">⚠️ ${t('n_below')}</div>` : ''}${q.reason ? `<div class="n-say">${face(roleOf(q.by), 40, q.by, userName(q.by))}<p>${esc(q.reason)}</p></div>` : ''}
    ${mine ? `<div class="n-yn"><button class="btn btn-bad" data-a="nDecide" data-v="reject|${P.id}">❌ ${t('n_reject')}</button><button class="btn btn-ok" data-a="nDecide" data-v="approve|${P.id}">✅ ${t('n_approve')}</button></div>` : goBtn(`data-a="openTask" data-v="${i}"`, t('n_open'), 'play')}
    <div class="n-3"><button data-a="openTask" data-v="${i}">${ic('paper')}${t('n_details')}</button><button data-a="openProject" data-v="${P.id}">${ic('lift')}${t('n_this_job')}</button></div></div></section>`;
}
/* yes: the app cannot take an approved price back, so it asks once more with the price in large. no: the reason is asked, as before */
ACT.nDecide = async v => {
  const [what, pid, sure] = v.split('|'), Q = S.projects[pid];
  if (what === 'approve' && !sure) { const q = lastQuote(Q); return sheet(`<h2 style="margin-top:0">${t('n_sure_q')}</h2><p class="n-sub">${esc(projTitle(Q))}${placeOf(Q) ? ', ' + esc(placeOf(Q)) : ''}</p><p class="n-sure"><b>${money(q.total)}</b>${q.discountPct ? `<span class="n-tg warn">−${q.discountPct}%</span>` : ''}</p><p class="small">${t('n_sure_d')}</p>${goBtn(`data-a="nDecide" data-v="approve|${pid}|1"`, t('n_approve'), 'ok')}<button class="btn" data-a="closeSheet">${t('back')}</button>`, { noClose: true }); }
  closeSheet(); const n = myTasks(App.me).find(x => x.k === 'approve_quote' && x.pid === pid); App.curTask = n || App.curTask;
  await wiz('approve', pid); W.ctx.decision = what;
  if (what === 'approve') { const st = visSteps(); W.sid = st[st.length - 1].id; } await wizNext(); };

/* who holds my lifts: every open job waits for one person */
function holdBoard(u) {
  const ws = waitNow(); if (!ws.length) return '';
  const lateDays = +S.config.escalateDays || 3, late = ws.filter(x => x.days >= lateDays), by = Array.from({ length: 7 }, () => ({ n: 0, late: 0 }));
  ws.forEach(x => { const f = by[floorOf(x.P) - 1]; f.n++; if (x.days >= lateDays) f.late++; });
  const sq = f => f.n ? Array.from({ length: Math.min(f.n, 9) }, (_, i) => `<i class="${i < f.late ? 'l' : ''}"></i>`).join('') + (f.n > 9 ? `<em>+${f.n - 9}</em>` : '') : '';
  const rows = ws.slice(0, 4).map(({ P, days, n }) => { const d = Math.floor(days); return `<button class="n-row n-rfp" data-a="openProject" data-v="${P.id}">${floorPic(floorOf(P), 'sm')}<span class="n-rt"><b>${esc(projTitle(P))}</b><small>${esc(waitsWho(n))}${n ? ': ' + esc(taskName(n)) : ''}</small></span>${d >= 1 ? `<span class="n-tg ${d >= lateDays ? 'bad' : ''}">${t('n_d', { n: d })}</span>` : ''}${ic('chev', 'n-ch')}</button>`; });
  return `<h2 class="sec">${t('n_holds', { n: ws.length })}</h2><section class="card n-brd"><div class="n-fl">${by.map((f, i) => [f, i]).reverse().map(([f, i]) => `<button data-a="nFloor" data-v="${i}" ${f.n ? '' : 'disabled'} aria-label="${esc(floorName(i + 1))}: ${f.n}"><b>${i + 1}</b><span>${floorName(i + 1)}</span><span class="q">${sq(f)}</span><strong>${f.n || ''}</strong></button>`).join('')}</div>
    <p class="n-key"><i class="l"></i>${t('n_late_n', { n: late.length })}<i></i>${t('n_on_time')}</p></section>
    <div class="n-list" style="margin-top:10px">${rows.join('')}</div>${ws.length > 4 ? `<button class="btn n-all" data-a="nav" data-v="waits">${t('n_who_all', { n: ws.length })}${ic('chev')}</button>` : ''}`;
}
ACT.nFloor = v => { App.form.pf = String(v); App.form.pq = ''; go('projects'); };

/* people who have never opened the app: the office sends each one a single link */
const neverCame = () => Object.values(S.users).filter(x => x.active && !['owner', 'admin'].includes(x.role) && !usedApp(x.uid) && !(App.phonesSeen && App.phonesSeen[x.uid]));
function joinBoard(u) {
  if (App.mode === 'real' && !(Sync.cfg() && Sync.cfg().role === 'office')) return '';
  const ps = neverCame(); if (!ps.length) return '';
  return `<h2 class="sec">${t('n_never', { n: ps.length })}</h2><div class="n-list">${ps.slice(0, 3).map(x => `<button class="n-row" data-a="nLink" data-v="${x.uid}">${face(x.role, 54, x.uid, x.name)}<span class="n-rt"><b>${esc(x.name)}</b><small>${t('r_' + x.role)}</small></span><span class="n-tg act">${ic('send')}${t('n_send_link')}</span></button>`).join('')}</div>${ps.length > 3 ? `<button class="btn n-all" data-a="nav" data-v="njoiners">${t('n_see_all', { n: ps.length })}${ic('chev')}</button>` : ''}`;
}
