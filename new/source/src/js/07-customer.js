/* ===================================================================
   The customer: my lift, where it is, and what I must do (mostly nothing)
   =================================================================== */
const oldCust = customerHome;
const cFloor = n => t('n_c' + n);
/* the four buttons of a customer. With the lift in use, a fault comes first */
function hmCustQuick(P, end) {
  const off = hmNo(), pics = P.evidence.some(i => (S.evidence[i] || {}).kind === 'photo'), prob = allowed('TICKET_OPENED', P) ? hmB(`data-a="wizOpen" data-v="ticket|${P.id}"`, 'warn', 'n_hm_prob', 'red') : '', when = P.stage === 'lost' ? '' : hmB('data-a="nav" data-v="hmWhen"', 'cal', end ? 'n_hm_dates' : 'n_hm_when', 'gold');
  const see = pics ? hmB(`data-a="openProjectTab" data-v="${P.id}|photos"`, 'image', 'n_hm_pics', 'blue') : hmB('data-a="nav" data-v="docs"', 'folder', 'nav_docs', 'violet'), call = off ? hmB(`href="tel:${esc(off)}"`, 'call', 'n_hm_office', 'green', 'a') : hmB('data-a="nav" data-v="chat"', 'chat', 'n_hm_ask', 'teal');
  return hmRow(end ? [prob, when, see, call] : [when, see, prob, call]);
}
/* "Do not use this lift" is never put away: a red bar that opens the whole paper */
const hmNoLic = P => unlicensed(P) ? `<button class="hm-no" data-a="openDocP" data-v="${P.id}|nolicence" role="alert">${ic('ban')}<span><b>${t('nl_title')}</b><small>${t('n_hm_nolic')}</small></span>${ic('chev', 'n-ch')}</button>` : '';
customerHome = function () {
  const u = App.me, P = S.projects[custPid(u)], tp = document.createElement('template'); tp.innerHTML = oldCust(); const m = tp.content.querySelector('main');
  /* no lift yet: the one thing to do is to start one, and below it stands what happens then */
  if (!P) { const how = m.querySelector('.card'), off = hmNo(); return topBar(t('nav_mylift'), { scene: sceneTop(u) }) + hmMain('n-cust', hmCard(hmLabel('n_hm_now', 'hand'), 'lift', t('cl_title'), t('cl_home_say'), goBtn('data-a="custNewSite"', t('n_start'), 'play')), (off ? hmRow([hmB(`href="tel:${esc(off)}"`, 'call', 'n_hm_office', 'green', 'a')]) : '') + (how ? how.outerHTML : '')) + nav('home'); }
  const tasks = App.tasks || [], lost = P.stage === 'lost', at = lost ? 0 : floorOf(P), end = P.done || P.stage === 'amc', need = mainNeed(P), my = need && isMine(need, u), who = my ? 'customer' : needRole(P, need);
  /* the parts of the old page that are drawn new here */
  const box = e => [...m.children].find(c => c.contains(e)), kill = q => m.querySelectorAll(q).forEach(e => { const b = box(e); if (b) b.remove(); }), cut = q => { const e = m.querySelector(q), b = e && box(e); if (!b) return ''; b.remove(); return b.outerHTML; };
  kill(':scope > .hero'); if (unlicensed(P)) kill(':scope > .err'); kill(':scope > .btn-big[data-a="openTask"]'); kill(':scope > .task[data-a="openTask"]'); kill(':scope > [data-a="wizOpen"][data-v^="ticket|"]');
  /* the yearly service, the customer's own price offer and a payment that waits stand on the page; "late, and it is with you" is said by the big card */
  const sites = custJobs(u).length > 1 ? cut('[data-a="custSite"]') : '', pay = cut('[data-a="payInfo"]'), offer = cut(':scope > [data-a="wizOpen"][data-v^="counter|"]'), late = my ? lateCard(P) : '', wait = [...m.children].filter(e => e.matches('.warnbox')).map(e => { e.remove(); return e.outerHTML; }).filter(h => !late || !late.includes(h.slice(0, 60))).join('');
  /* the yearly service is one line that says the next visit; it opens by a touch */
  const sv = m.querySelector(':scope > [data-fold="camc"]'), visit = sv && ((P.done.amc || {}).visits || []).find((d, i) => !P.service[i] && (!P.amcEnd || d <= P.amcEnd)), serv = sv ? fold('camc', t('amc_title'), sv.querySelector('.fold-in').innerHTML, { icon: '🛠️', sub: visit ? t('n_hm_visit', { d: fmtD(visit) }) + (visit < todayStr() ? ', ' + t('overdue') : '') : '' }) : ''; if (sv) sv.remove();
  const sop = ['installing', 'install_fix', 'qc_final'].includes(P.stage) ? Object.keys(P.sop).length : -1, man = P.tech || P.sales, where = at ? t('n_floor_of', { n: at }) + ', ' + cFloor(at) : '';
  const plan = planDay(P), ready = plan && plan >= todayStr() ? `<p class="n-sub hm-day">${ic('cal')}${t('cd_plan', { d: fmtD(plan) })}</p>` : '';
  const pic = [...P.evidence].reverse().map(id => S.evidence[id]).find(e => e && e.kind === 'photo' && ['SOP_STEP_DONE', 'ARRIVED', 'DISPATCHED', 'MATERIAL_HANDED', 'QC_FINAL_RESULT', 'PREP_ITEM_DONE'].includes(e.type));
  /* a fault that is still open is said first, never "nothing is open" */
  const tk = (P.tickets || []).filter(openFault), lt = tk[tk.length - 1], by = lt && S.users[lt.owner] ? t('n_hm_with', { w: userName(lt.owner) }) + (lt.due ? ', ' + fmtD(lt.due) : '') : '', prob = lt ? `<button class="warnbox n-ok hm-pb" data-a="hmProb" data-v="${P.id}">${ic('wrench')}<span class="grow"><b>${t(tk.length > 1 ? 'n_c_probs' : 'n_c_prob', { n: tk.length })}</b>${[lt.text ? String(lt.text).slice(0, 90) : '', by].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</span>${ic('chev', 'n-ch')}</button>` : '';
  App.pageSay = `${headOf(P)}. ${sop >= 0 ? t('n_c_steps', { n: sop, m: SOP.length }) + '. ' : ''}${tasks.length ? t(tasks.length > 1 ? 'n_hm_say' : 'n_hm_say1', { n: tasks.length, x: taskName(tasks[0]) }) + (pauseOf(tasks[0], P, u) ? '' : ' ' + t('n_hm_blue')) : t(end ? 'n_c_ready' : 'n_c_nothing')}`; App.pageHelp = `${App.pageSay} ${t('n_hm_helpc')}`;
  const lift = `<section class="n-now hm-lift">${at ? `<button class="hm-pic" data-a="nav" data-v="hmWhen" aria-label="${esc(t(end ? 'n_hm_dates' : 'n_hm_when'))}">${floorStrip(at, FIG[who])}</button>` : ''}<div class="n-nb"><h2>${esc(headOf(P))}</h2>${lost ? `<p class="n-sub">${t('n_hm_lostd')}</p>` : ''}${at && !end ? `${seg(at - 1, 7, where)}<p class="n-sub">${esc(where)}${sop >= 0 ? `. ${t('n_c_steps', { n: sop, m: SOP.length })}` : ''}</p>` : ''}${ready}${custPause(P)}${wait}${prob}${tasks.length || prob || lost ? '' : `<p class="hm-ok">${ic('ok')}${t(end ? 'n_c_ready' : 'n_c_nothing')}</p>`}</div></section>`;
  const mine = tasks.length ? hmNow(tasks[0], u, 0, tasks.length) : '', after = listOf(t('n_then'), tasks.slice(1).map((n, i) => taskRow(n, i + 1))), four = hmCustQuick(P, end);
  const person = man ? `<div class="n-list hm-man">${row(`data-a="openProjectTab" data-v="${P.id}|chat"`, face(roleOf(man), 54, man, userName(man)), esc(userName(man)), t(P.tech ? 'your_tech' : 'r_sales') + (P.tech ? ' ' + starChip(P.tech) : ''), `<span class="n-tg act">${ic('chat')}${t('n_hm_write')}</span>`)}</div>` : '';
  const photo = pic ? `<button class="n-new" data-a="openProjectTab" data-v="${P.id}|photos"><img data-m="${pic.m}" alt=""><span><b>${t('n_newest')}</b>${fmtD(pic.t)}</span></button>` : '';
  return topBar(t('nav_mylift'), { scene: sceneTop(u) }) + hmMain('n-cust', hmNoLic(P) + sites + lift + mine + (wide() ? '' : four) + after, (wide() ? four : '') + offer + (tasks[0] && tasks[0].k === 'pay_now' ? '' : pay) + person + serv + photo + more([...m.children].map(e => e.outerHTML).join(''), 'ncust')) + nav('home');
};
/* the open problem: all about it stands in the yearly service, and before the handover in the chat */
ACT.hmProb = pid => { const d = document.querySelector('main [data-fold="camc"]'); if (!d) return go('project', { pid, tab: 'chat' }); d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
/* the day it should be finished. The app knows it from the day the material was handed over; before that nobody promises a day */
const planDay = P => !isMkt(P) && P.mhand && !P.done && !lastPass(P) && +S.config.installDays ? addDays(+S.config.installDays, new Date(P.mhand.t)) : '';
/* "When ready?": the day in one sentence, why it is late, and all floors with their dates */
function whenCard(P) {
  const plan = planDay(P), left = plan ? Math.round((new Date(plan + 'T12:00:00') - new Date(todayStr() + 'T12:00:00')) / 864e5) : 0;
  return P.done || P.stage === 'amc' || isMkt(P) || lastPass(P) ? hmCalm(esc(headOf(P)), esc(P.done ? fmtD(P.done.t) : P.stage === 'amc' ? '' : nextLine(P)), P.done ? 'lift' : 'cal')
    : plan ? hmCalm(t('cd_plan', { d: fmtD(plan) }), left > 0 ? t(left === 1 ? 'n_hm_in1' : 'n_hm_in', { n: left }) : left === 0 ? t('n_today') : lateCard(P) ? '' : t('n_hm_over'), 'cal') : hmCalm(t('n_hm_w0'), t('n_hm_w0d', { n: +S.config.installDays || 14 }), 'cal');
}
SCREENS.hmWhen = () => {
  const u = App.me, P = u.role === 'customer' && S.projects[custPid(u)]; if (!P || P.stage === 'lost') return SCREENS.home();
  const need = mainNeed(P), who = need && isMine(need, u) ? 'customer' : needRole(P, need), b = [7, 6, 5, 4, 3, 2, 1].reduce((h, n) => h.replace(`<strong>${floorName(n)}</strong>`, `<strong>${cFloor(n)}</strong>`), building(P, FIG[who], headShort(P)));
  const ans = whenCard(P), tx = document.createElement('template'); tx.innerHTML = ans; App.pageSay = [...tx.content.querySelectorAll('b,small')].map(e => e.textContent).join('. ') + `. ${headOf(P)}.`;
  return topBar(t(P.done || P.stage === 'amc' ? 'n_hm_dates' : 'n_hm_when'), { back: true }) + `<main class="wrap n-cust">${hmNoLic(P)}${ans}${custPause(P)}${lateCard(P)}<div class="hm-bld">${b}</div><div class="card">${journeyCard(P)}</div></main>` + nav('home');
};
HEAD.hmWhen = 'cal gold';
/* one sentence that says where the lift is */
const headOf = P => P.stage === 'lost' ? t('n_hm_lost') : P.done || P.stage === 'amc' ? t(unlicensed(P) ? 'n_ch8' : 'n_ch9') : t('n_ch' + floorOf(P));
const headShort = P => P.stage === 'installing' ? t('n_step', { n: Math.min(Object.keys(P.sop).length + 1, SOP.length), m: SOP.length }) : t('n_c_now');
