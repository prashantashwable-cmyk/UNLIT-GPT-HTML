/* ===================================================================
   The customer: my lift, where it is, and what I must do (mostly nothing)
   =================================================================== */
const oldCust = customerHome;
const cFloor = n => t('n_c' + n);
customerHome = function () {
  const u = App.me, P = S.projects[custPid(u)]; if (!P) return oldCust().replace(/<div class="hero[\s\S]*?<\/div><\/div><\/div>/, '').replace(/<div class="n-ttl[\s\S]*?<\/div>/, () => sceneTop(u));
  const tp = document.createElement('template'); tp.innerHTML = oldCust(); const m = tp.content.querySelector('main'), tasks = App.tasks || [], js = custJobs(u), at = P.stage === 'lost' ? 0 : floorOf(P), end = P.done || P.stage === 'amc', no = noLicBanner(P), need = mainNeed(P), who = need && isMine(need, u) ? 'customer' : needRole(P, need);
  App.pageSay = `${headOf(P)}. ${tasks.length ? t('say_home_tasks', { n: tasks.length, first: taskName(tasks[0]) }) : t('n_c_nothing')}`;
  /* the parts of the old page that are drawn new here */
  const kill = q => m.querySelectorAll(q).forEach(e => { const b = [...m.children].find(c => c.contains(e)); if (b) b.remove(); });
  const cut = q => { const e = m.querySelector(q), b = e && [...m.children].find(c => c.contains(e)); if (!b) return ''; const h = b.outerHTML; b.remove(); return h; };
  kill(':scope > .hero'); if (no) kill(':scope > .err'); kill(':scope > .btn-big[data-a="openTask"]'); m.querySelectorAll(':scope > .task[data-a="openTask"]').forEach(e => e.remove());
  const tour = cut('[data-a="tourNext"],[data-a^="tour"]'), sites = js.length > 1 ? cut('[data-a="custSite"]') : '', tiles = cut('.cdts'), pay = cut('[data-a="payInfo"]'), wait = [...m.children].filter(e => e.matches('.warnbox')).map(e => { const h = e.outerHTML; e.remove(); return h; }).join(''), pause = custPause(P);
  /* help is never put away: "report a problem" stands on the page, first of all when the lift is already in use; so do the yearly service and the customer's own price offer */
  const ask = cut(':scope > [data-a="wizOpen"][data-v^="ticket|"]') ? `<div class="n-list n-hlp">${row(`data-a="wizOpen" data-v="ticket|${P.id}"`, '🚨', t('ticket_new'), t('n_c_help_d'), '', 'hot')}</div>` : '', offer = cut(':scope > [data-a="wizOpen"][data-v^="counter|"]'), serv = cut(':scope > [data-fold="camc"]');
  const jc = m.querySelector('.card .cdj, .card'), sop = P.stage === 'installing' || P.stage === 'install_fix' || P.stage === 'qc_final' ? Object.keys(P.sop).length : -1;
  const pic = [...P.evidence].reverse().map(id => S.evidence[id]).find(e => e && e.kind === 'photo' && ['SOP_STEP_DONE', 'ARRIVED', 'DISPATCHED', 'MATERIAL_HANDED', 'QC_FINAL_RESULT', 'PREP_ITEM_DONE'].includes(e.type)), man = P.tech || P.sales, off = S.config.officeNumber || '';
  /* a fault that is still open is said first, never "nothing is open" */
  const tk = (P.tickets || []).filter(openFault), prob = tk.length ? `<div class="warnbox n-ok">${ic('wrench')}<span class="grow"><b>${t(tk.length > 1 ? 'n_c_probs' : 'n_c_prob', { n: tk.length })}</b>${tk[tk.length - 1].text ? `<br><span class="small">${esc(String(tk[tk.length - 1].text).slice(0, 90))}</span>` : ''}</span></div>` : '';
  const cust = building(P, FIG[who], at ? headShort(P) : ''), names = [7, 6, 5, 4, 3, 2, 1].reduce((h, n) => h.replace(`<strong>${floorName(n)}</strong>`, `<strong>${cFloor(n)}</strong>`), cust);
  return topBar(t('nav_mylift'), { row: true }) + `${names}<main class="wrap n-cust">${no}${sites}
    <section class="n-now"><div class="n-nb"><h2 class="n-head">${esc(headOf(P))}</h2><p class="n-sub">${esc(P.site.address || '')}</p>${sop >= 0 ? seg(sop, SOP.length, t('n_done_n', { n: sop, m: SOP.length })) + `<p class="n-sub">${t('n_c_steps', { n: sop, m: SOP.length })}</p>` : ''}
    ${pause}${wait}${prob}${tasks.length || prob ? '' : `<div class="okbox n-ok">${ic('ok')}<b>${t(end ? 'n_c_ready' : 'n_c_nothing')}</b></div>`}</div></section>
    ${end ? ask + serv : ''}${tasks.length ? `<h2 class="sec">${t('n_c_you')}</h2>` + nowCard(tasks[0], u, 0) + (tasks.length > 1 ? `<div class="n-list">${tasks.slice(1).map((n, i) => taskRow(n, i + 1)).join('')}</div>` : '') : ''}
    ${man ? `<section class="card n-man">${face(roleOf(man), 68, man, userName(man))}<span class="grow"><b>${esc(userName(man))}</b><small>${t(P.tech ? 'your_tech' : 'r_sales')} ${P.tech ? starChip(P.tech) : ''}</small></span><button class="n-ib" data-a="openProjectTab" data-v="${P.id}|chat">${ic('chat')}${t('chat')}</button>${off ? `<a class="n-ib p" href="tel:${esc(off)}">${ic('phone')}${t('n_office')}</a>` : ''}</section>` : ''}
    ${offer}${end ? '' : ask}${pay}${tiles}
    ${pic ? `<button class="n-new" data-a="openProjectTab" data-v="${P.id}|photos"><img data-m="${pic.m}" alt=""><span><b>${t('n_newest')}</b>${fmtD(pic.t)}</span></button>` : ''}
    ${tour}${more([...m.children].map(e => e.outerHTML).join(''), 'ncust')}</main>` + nav('home');
};
/* one sentence that says where the lift is */
const headOf = P => P.stage === 'lost' ? t('st_lost') : P.done || P.stage === 'amc' ? t(unlicensed(P) ? 'n_ch8' : 'n_ch9') : t('n_ch' + floorOf(P));
const headShort = P => P.stage === 'installing' ? t('n_step', { n: Math.min(Object.keys(P.sop).length + 1, SOP.length), m: SOP.length }) : t('n_c_now');
