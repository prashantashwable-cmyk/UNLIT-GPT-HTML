/* ===================================================================
   One job is one building: seven floors, and the lift stands on the floor where the work is now
   When the page opens, the lift rides up from the ground floor: the floors light up and get their tick as it passes
   =================================================================== */
/* when a floor was finished: the first time the job went to a higher one */
const floorDone = (P, n) => { const h = (P.hist || []).find(x => STAGES[x.s] && STAGES[x.s][0] + 1 > n); return h ? h.t : ''; };
const carTop = n => (50 - ((n - .4775) - 3.965) * .98684 / 8.27 * 100).toFixed(2);
/* how far a job is: its steps, or for a lift taken over for AMC the visits of its contract (we did not build it) */
const amcDone = P => P.done.amc.visits.filter((d, i) => P.service[i]).length;
const progOf = P => { if (!P.imported) { const p = jobPct(P); return { p, t: t('tb_job', { p }) }; } const a = amcDone(P), b = P.done.amc.visits.length; return { p: b ? Math.round(a / b * 100) : 0, t: t('tb_visits', { a, b }) }; };
const amcFacts = P => { const v = P.done.amc.visits, nx = v.find((d, i) => !P.service[i]);
  return [['shield', 'lr_taken_over', fmtD(P.imported.t)], ['cal', 'lr_amc_since', fmtD(P.done.t)], ['clock', 'amc_until', P.amcEnd ? fmtD(P.amcEnd) : '—'], ['tools', 'amc_visits', `${amcDone(P)} / ${v.length}`], nx ? ['cal', 'n_next_visit', fmtD(nx), 1] : null].filter(Boolean)
    .map(([i, l, x, now]) => `<li class="${now ? 'now' : 'd'}"><b>${ic(i)}</b><span><strong>${t(l)}</strong><small>${x}</small></span></li>`).join(''); };
function building(P, fig, sub) {
  const at = P.stage === 'lost' ? 0 : floorOf(P), end = P.done || P.stage === 'amc', cut = 50 - (at - 3.965) / 8.27 * 100;
  return `<section class="n-job" style="--up:${Math.max(.6, (at - 1) * .8093).toFixed(3)};--rt:${(.55 + .11 * at).toFixed(2)}s" aria-label="${esc(at ? t('n_floor_of', { n: at }) + ', ' + floorName(at) : t('st_lost'))}"><div class="n-bld ${at ? 'go' : ''}" aria-hidden="true"><i class="a"></i><i class="b" style="clip-path:inset(${at ? cut.toFixed(2) : 100}% 0 0 0)"></i>${at ? `<i class="c" style="top:${carTop(at)}%;background-image:var(--p-car${fig || 11})"></i>` : ''}</div>
    <ol class="n-fls${P.imported ? ' im' : ''}">${P.imported ? amcFacts(P) : [7, 6, 5, 4, 3, 2, 1].map(n => { const done = at && (n < at || end), now = n === at && !end, d = done ? floorDone(P, n) : ''; return `<li class="${now ? 'now' : done ? 'd' : ''}" style="--fl:${at > 1 ? Math.min(1, (n - 1) / (at - 1)).toFixed(2) : 0}" ${now ? 'aria-current="step"' : ''}><b>${n}</b><span><strong>${floorName(n)}</strong><small class="${now && String(sub).length > 20 ? 'lg' : ''}">${now ? esc(sub) : done ? d ? fmtD(d) : t('done_word') : t('n_not_yet')}</small></span>${done ? ic('tick') : ''}</li>`; }).join('')}</ol></section>`;
}
/* the words beside the lift: the step and the day during the installation, otherwise the name of the stage */
const floorSub = P => { if (P.stage === 'installing') { const d = Object.keys(P.sop).length, u = P.mhand ? installUsed(P) : null; return t('n_step', { n: Math.min(d + 1, SOP.length), m: SOP.length }) + (u != null ? ', ' + t('n_day_of', { n: u, m: S.config.installDays }) : ''); } return stName(P.stage); };
const quick = P => { const a = [], g = P.site.gps, u = App.me; if (canPhone(P)) a.push(`<a href="tel:+91${esc(P.contact.phone)}">${ic('phone')}${t('n_call')}</a>`); else if (OUTSIDERS.includes(u.role) && S.config.officeNumber) a.push(`<a href="tel:${esc(S.config.officeNumber)}">${ic('phone')}${t('n_call_aiec')}</a>`); if (g) a.push(`<a href="${dirLink(g)}" target="_blank" rel="noopener">${ic('route')}${t('directions')}</a>`); return (a.length ? `<div class="n-3 n-qk">${a.join('')}</div>` : '') + (OUTSIDERS.includes(u.role) ? `<p class="n-hid">${ic('lock')}<span>${t('contact_masked')}</span></p>` : ''); };
function peopleRow(P) {
  const ps = [['r_sales', P.sales], ['r_qc', P.qc], ['r_supplier', P.supplier], ['r_partner', P.partner], ['team_lead', P.tech]].concat((P.crew || []).map(x => ['crew', x])).filter(x => x[1] && S.users[x[1]]);
  return ps.length ? `<div class="n-ppl">${ps.map(([l, id]) => `<button data-a="personOpen" data-v="${esc(id)}">${face(roleOf(id), 62, id, userName(id))}<b>${esc(firstName(userName(id)))}</b><small>${t(l)}</small></button>`).join('')}</div>` : '';
}
const oldProject = SCREENS.project;
SCREENS.project = ({ pid, tab }) => {
  const P = S.projects[pid], u = App.me; if (!P || !canSee(u, P)) return oldProject({ pid, tab });
  const cust = u.role === 'customer'; tab = tab || 'info';
  const tabs = [['info', '📋', 'tab_info'], ['photos', '📷', 'tab_photos'], ['chat', '💬', 'chat']];
  if (seeF(u, 'money')) tabs.push(['money', '💰', 'tab_money']);
  tabs.push(['docs', '📄', 'tab_docs'], ['timeline', '🕒', 'tab_timeline']);
  const all = needs(P).filter(n => isMine(n, u)), mine = all.filter(n => !n.info), waits = all.filter(n => n.info), need = mainNeed(P), who = needRole(P, need);
  App.pageSay = `${projTitle(P)}. ${stName(P.stage)}. ${nextLine(P)}`; App.tasks = mine;
  const body = { info: projInfo, timeline: projTimeline, photos: projPhotos, money: projMoney, docs: projDocs }[tab] || projInfo, info = tab === 'info' && !cust;
  const tag = need ? timeTag(need, P) : '', days = daysSince(P.since);
  const act = mine.length ? goBtn('data-a="openTask" data-v="0"', esc(t('tk_' + mine[0].k)) + (tkAbout(mine[0]) ? `<small>${esc(tkAbout(mine[0]))}</small>` : ''), 'play') + (mine.length > 1 ? `<div class="n-list" style="margin-top:10px">${mine.slice(1).map((n, i) => row(`data-a="openTask" data-v="${i + 1}"`, TASK_ICON[n.k] || '▶', esc(t('tk_' + n.k)) + (n.slot ? ' · ' + t('slot_' + n.slot) : ''), n.slot ? '' : esc(tkAbout(n)))).join('')}</div>` : '') : '';
  const next = `<section class="n-now n-nx1"><div class="n-nb"><div class="n-who">${faceNext(P, need, who, 46)}<span><small>${P.stage === 'lost' ? t('st_lost') : days ? t('n_waits_days', { n: days }) : t('what_next')}</small><b>${esc(nextLine(P))}</b></span></div>${tag || waits.length ? `<div class="n-tgs">${tag}${waits.map(n => `<span class="n-tg warn">⏳ ${esc(t('tk_' + n.k))}</span>`).join('')}</div>` : ''}${P.mhand && P.mhand.wait && !cust ? `<p class="n-tg warn n-wt">⏳ ${t('mh_wait_cust')}</p>` : ''}${act}</div></section>`;
  /* the customer and marketplace jobs: the whole list of steps on the first page, on the others only where the job stands, so a tap on "Photos" shows photos */
  const long = (cust || isMkt(P)) && tab === 'info', mini = `<div class="n-mini">${floorPic(P.stage === 'lost' ? 0 : floorOf(P), 'sm')}<span><b>${esc(stName(P.stage))}</b><small>${esc(nextLine(P))}</small></span></div>`;
  const top = long ? `<div class="wrap" style="padding-bottom:0">${noLicBanner(P)}<div class="card">${journeyCard(P)}<p style="margin:8px 0 0">👉 ${esc(nextLine(P))}</p></div>${act}</div>` : info && !isMkt(P) ? building(P, FIG[who], floorSub(P)) + `<div class="wrap" style="padding-bottom:0">${noLicBanner(P)}${next}${quick(P)}</div>`
    : `<div class="wrap" style="padding-bottom:0">${noLicBanner(P)}${mini}${act}</div>`;
  return topBar(projTitle(P), { back: true, row: info && !isMkt(P) }) + top + `<div class="tabs ${info ? 'n-tl' : ''}">${tabs.map(([k, i, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i} ${t(l)}</button>`).join('')}</div>
    <main class="wrap" style="padding-top:4px">${info ? jobInfo(P, body(P)) : body(P)}</main>` + nav('projects');
};
/* facts nobody may miss are taken out of the folds: open faults, a paper that stops the handover, damage or claims that wait */
const mark = (k, f) => P => f(P).replace('<div class="card"', `<div class="card" data-c="${k}"`);
statCard = mark('stat', statCard); dmgCard = mark('dmg', dmgCard); materialCard = mark('mat', materialCard); amcCard = mark('amc', amcCard);
const openFault = x => !['resolved', 'closed'].includes(x.status), openClaim = c => !['closed', 'received', 'declined', 'rejected'].includes(c.status);
function urgentCards(P, rest) {
  const up = [], seen = (e, q) => [...e.querySelectorAll(q)].some(x => !x.closest('details'));
  for (const e of rest.slice()) {
    const k = e.dataset && e.dataset.c; if (!k) continue; let go = false;
    if (k === 'amc') {
      const h = [...e.querySelectorAll('h3')].find(x => x.textContent.includes('🎫'));
      if (h) { const c = document.createElement('div'); c.className = 'card'; let x = h; h.style.marginTop = '0'; while (x) { const n = x.nextSibling; c.appendChild(x); x = n; } if ((P.tickets || []).some(openFault)) up.unshift(c); else up.push(c); }
      go = true;
    } else if (k === 'stat') go = seen(e, '.err,.warnbox,.c-bad');
    else if (k === 'dmg') go = seen(e, '.err') || (P.damages || []).some(x => !x.decided);
    else if (k === 'mat') go = (P.claims || []).some(openClaim);
    if (go) { rest.splice(rest.indexOf(e), 1); up.push(e); }
  }
  return up;
}
/* the old details, sorted: warnings first, then the people, then everything else, then what you can change */
function jobInfo(P, html) {
  const tp = document.createElement('template'); tp.innerHTML = html; const all = [...tp.content.children], warn = [], rest = [], acts = []; let inActs = false;
  const head = t('actions'); for (const e of all) { if (e.matches('h2.sec') && e.textContent.trim() === head) { inActs = true; continue; } if (inActs) acts.push(e); else if (e.matches('.err,.warnbox,.okbox')) warn.push(e); else rest.push(e); }
  warn.push(...urgentCards(P, rest));
  const out = a => a.map(e => e.outerHTML).join(''), n = acts.reduce((k, e) => k + e.querySelectorAll('button,a').length, 0), ppl = peopleRow(P);
  return `<p class="n-nr">${esc(jobNo(P))}${P.stage === 'lost' || (isMkt(P) && !P.done) ? '' : ' · ' + progOf(P).t}${P.site.address ? ' · ' + esc(P.site.address) : ''}</p>${out(warn)}${ppl ? `<h2 class="sec">${t('team')}</h2>${ppl}` : ''}${n ? `<div style="margin-top:14px">${fold('pact', t('n_can_do'), out(acts), { icon: '🛠️', count: n, sub: t('n_can_do_d') })}</div>` : ''}${fold('pdet', t('n_all_details'), out(rest), { icon: '📋', sub: t('n_all_details_d') })}`;
}

/* the room of a floor as a small picture with its number: the list shows at a glance where each job stands */
const floorPic = (n, cls = '') => `<span class="n-fp ${n ? '' : 'no'} ${cls}" style="--f:${n || 1}" aria-hidden="true"><b>${n || ic('x')}</b></span>`;
/* ---------- all jobs: a panel of lift buttons chooses the floor ---------- */
const lateOf = (P, n) => { if (!n) return false; const tm = timeOf(n, P); return !!(n.overdue || (tm && !tm.paused && !tm.fin && tm.pct >= 100)); };
function jobRowNew(P, n) {
  const u = App.me, tm = n ? timeOf(n, P) : null, mine = n && isMine(n, u), lost = P.stage === 'lost', done = P.done || P.stage === 'amc', pg = progOf(P);
  const line = lost ? t('st_lost') : !n ? t('next_amc') : mine ? `<b class="me">${t('n_you')}</b> ${esc(t('tk_' + n.k))}` : `${esc(rolesTxt(n.roles || []))}: ${esc(t('tk_' + n.k))}`;
  return `<button class="task n-jr" data-a="openProject" data-v="${P.id}">${floorPic(lost ? 0 : floorOf(P))}<span class="grow"><span class="n-jh"><b>${esc(projTitle(P))}</b>${n && !lost ? timeTag(n, P) : done ? `<span class="n-tg ok">${ic('ok')}${t('tb_finished')}</span>` : ''}</span><small>${placeOf(P) && placeOf(P) !== projTitle(P) ? esc(placeOf(P)) + '. ' : ''}${line}</small>${lost || (isMkt(P) && !P.done) ? '' : oneBar(pg.p, tm, pg.t + (tm && tm.label ? ', ' + tm.label : ''))}</span></button>`;
}
/* the list names only what a running lift needs (a visit, a fault, a renewal), not leftovers of its installation: the app's own list AMC_LIFE */
const listNeed = P => { const n = P.stage === 'lost' ? null : mainNeed(P); return P.stage === 'amc' && n && !AMC_LIFE.includes(n.k) ? null : n; };
/* which jobs this person sees now, and how each chip and floor counts them */
function jobsNow() {
  const u = App.me, every = visibleProjects(u), need = new Map(every.map(P => [P.id, listNeed(P)])), ids = new Set(myTasks(u).map(n => n.pid));
  App.pageSay = t('s_projects');
  const f = App.form.pf || 'all', q = (App.form.pq || '').toLowerCase().trim(), is = { all: () => true, mine: P => ids.has(P.id), late: P => P.stage !== 'lost' && lateOf(P, need.get(P.id)), lost: P => P.stage === 'lost' };
  const fl = P => P.stage !== 'lost' ? STAGES[P.stage][0] : -1, test = is[f] || (P => fl(P) === +f), cnt = k => every.filter(is[k] || (P => fl(P) === k)).length;
  let list = every.filter(test); if (q) { const num = /^[\d\s+-]{6,}$/.test(q) ? q.replace(/\D/g, '').slice(-10) : ''; list = list.filter(P => [P.id, jobNo(P), projTitle(P), P.contact.name, P.site.address, P.contact.phone, (P.lift || {}).code].join(' ').toLowerCase().includes(q) || (num && String(P.contact.phone || '').includes(num))); }
  if (f === 'all') list = list.map((P, i) => [P, i]).sort((a, b) => (is.lost(a[0]) - is.lost(b[0])) || (is.late(b[0]) - is.late(a[0])) || a[1] - b[1]).map(x => x[0]);
  const title = u.role === 'field' ? 'nav_sites' : u.role === 'supplier' ? 'nav_orders' : 'n_jobs', chip = (v, l) => { const n = cnt(v); return n || v === 'all' || f === v ? `<button class="${f === v ? 'on' : ''} n-c-${v}" data-a="pfilter" data-v="${v}" aria-pressed="${f === v}">${t(l)} <b>${n}</b></button>` : ''; };
  return { u, every, need, f, q, list, title, chip, cnt, is, fl };
}
SCREENS.projects = () => {
  const { u, every, need, f, q, list, title, chip, cnt } = jobsNow();
  return topBar(t(title)) + `<main class="wrap">${u.role === 'field' || u.role === 'sales' ? `<button class="btn btn-p" style="margin-bottom:12px" data-a="addSite">➕ ${t('add_site')}</button>` : ''}
    ${every.length > 5 || q ? `<label class="n-sr">${ic('search')}<input class="in" id="${fid('pq')}" data-f="pq" type="search" value="${esc(App.form.pq || '')}" placeholder="${esc(t('n_find'))}" aria-label="${esc(t('search'))}" autocomplete="off"></label>` : ''}
    <div class="tabs n-ch1" style="position:static">${chip('all', 'all')}${chip('late', 'n_late')}${chip('mine', 'mine')}${chip('lost', 'st_lost')}</div>
    ${every.length > 5 ? `<div class="n-pan" role="group" aria-label="${esc(t('n_floors'))}">${[0, 1, 2, 3, 4, 5, 6].map(k => { const n = cnt(k); return `<button class="${f === String(k) ? 'on' : ''}" data-a="pfilter" data-v="${f === String(k) ? 'all' : k}" ${n || f === String(k) ? '' : 'disabled'} aria-label="${esc(floorName(k + 1))}: ${n}" aria-pressed="${f === String(k)}"><i>${k + 1}</i><small>${n || ''}</small></button>`; }).join('')}</div>${/^\d$/.test(f) ? `<h2 class="sec">${floorSign(+f + 1, 'xs')} ${floorName(+f + 1)}</h2>` : ''}` : ''}
    <div id="plist">${list.length ? list.map(P => jobRowNew(P, need.get(P.id))).join('') : `<div class="card center">${t('nothing_here')}</div>`}</div></main>` + nav('projects');
};
