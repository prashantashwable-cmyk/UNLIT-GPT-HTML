/* ===================================================================
   Today: one big card with the one thing to do now. Everything the old first page had is still here, one tap away.
   =================================================================== */
const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
/* one floor of the 3D building with the gold lift car standing on it; the person who must act stands in the car */
const floorStrip = (n, fig, cls = '') => {
  const ft = 50 - (n - 3.965) / 8.27 * 100, cy = 50 - ((n - .4775) - 3.965) * .98684 / 8.27 * 100, y = v => ((v - (ft - 1.2)) / 14.5 * 100).toFixed(2);
  return `<div class="n-strip ${cls}" aria-hidden="true"><i class="b" style="top:${(-(ft - 1.2) / 14.5 * 100).toFixed(2)}%"></i><i class="c" style="top:${y(cy)}%;background-image:var(--p-car${fig || 11})"></i></div>`;
};
const floorSign = (n, cls = '') => `<span class="n-fi ${cls}" aria-hidden="true">${n}</span>`;
/* how the time stands, as one tag in words: late, last day, or paused */
function timeTag(n, P) {
  const tm = timeOf(n, P); if (!tm) return n.overdue ? `<span class="n-tg bad">${ic('alarm')}${t('overdue')}</span>` : '';
  if (tm.paused) return `<span class="n-tg warn">${ic('pause')}${esc(tm.paused)}</span>`;
  const l = String(tm.label || '').split(' · ')[0];
  return tm.pct >= 100 ? `<span class="n-tg bad">${ic('alarm')}${esc(l)}</span>` : tm.pct >= 60 ? `<span class="n-tg warn">${ic('clock')}${esc(l)}</span>` : `<span class="n-tg">${ic('clock')}${esc(l)}</span>`;
}
/* one bar for work and time: the fill is the work done, the mark is how much of the time is used */
function oneBar(done, tm, label) {
  const tp = tm && !tm.paused && !tm.fin ? clamp(tm.pct) : null, late = tm && !tm.paused && tm.pct >= 100;
  return `<span class="n-bar ${late ? 'bad' : ''}" role="img" aria-label="${esc(label)}"><i style="width:${clamp(done)}%"></i>${tp != null ? `<u style="left:${clamp(tp, 1, 99)}%"></u>` : ''}</span>`;
}
/* the same one bar wherever the app draws its two: the words above say the work, the words below say the time */
paceBar = function (wp, wtxt, tm) {
  if (tm && tm.fin) tm = { label: tm.fin, fin: 1 };
  const go = tm && !tm.fin && !tm.paused, st = !tm ? 'ok' : tm.fin ? 'fin' : tm.paused ? 'pause' : tm.pct >= 100 ? 'bad' : !tm.noPace && tm.pct >= 50 && wp < tm.pct ? 'warn' : 'ok';
  const time = !tm ? t('tb_nolimit') : esc(tm.paused || tm.label), say = st === 'warn' ? t('tb_behind') : '';
  return `<span class="tbar tp-${st}"><span class="tbl">${wtxt}</span><span class="n-bar tb tw ${st === 'bad' ? 'bad' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(clamp(wp))}" aria-label="${esc(wtxt)}, ${time}"><i style="width:${wp > 0 ? clamp(wp, 3) : 0}%"></i>${go ? `<u style="left:${clamp(tm.pct, 1, 99)}%"></u>` : ''}</span><span class="tbl n-pt">${tm && tm.fin ? '' : ic(st === 'pause' ? 'pause' : st === 'bad' ? 'alarm' : 'clock')}<span>${time}${say ? `, <b>${say}</b>` : ''}</span></span></span>`;
};
projCard = P => jobRowNew(P, !P.done && P.stage !== 'lost' ? mainNeed(P) : null);
/* the name of the work: for the installation it says which step */
function workName(n, P) {
  if (n.k === 'install' && P) { const i = sopNext(P); if (i < SOP.length) return t('sop_' + SOP[i][0]); }
  return taskName(n);
}
/* what the person gets, or which money waits; never a guess: the same rule makes the weekly pay */
function payCell(n, u) {
  const p = taskPay(n, u); if (!p) return '';
  if (p.move) return cell('n_money_waits', money(p.move));
  if (p.field) return p.mine ? cell('n_you_earn', money(p.mine)) : '';
  if (p.mine) return cell('n_you_earn', money(p.mine));
  return p.value ? cell('n_co_gets', money(p.value), userName(p.co)) : '';
}
const cell = (k, v, sub = '') => `<span class="n-cl"><small>${t(k)}</small><b>${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
const canPhone = P => P && P.contact.phone && seeF(App.me, 'phone') && !OUTSIDERS.includes(App.me.role);
/* the 3D thing of a task */
const taskThing = n => obBig(thingSign(TASK_ICON[n.k]) || 'lift');
/* work on site that stands still: who must act, and since when. The rules are not touched: the job itself can still be opened */
const SITE_WORK = STEP_TASKS.concat(['material_handover', 'prepare_site', 'request_qc', 'fix_site']);
function pauseOf(n, P, u = App.me) {
  if (!P || !SITE_WORK.includes(n.k)) return null;
  const office = hasAdmin() ? 'admin' : 'owner', i = openIncidents(P)[0], h = (P.holds || []).find(x => x.status === 'active'), b = STEP_TASKS.includes(n.k) || n.k === 'material_handover' ? P.blockers.find(x => x.open) : null;
  const who = i || h ? office : b ? (b.role === 'admin' || !activeOf(b.role) ? office : b.role) : ''; if (!who || who === u.role) return null;
  return { who, t: i ? i.t : h ? h.from || h.t : b.t };
}
/* the one card */
function nowCard(n, u, i = 0) {
  const P = S.projects[n.pid], f = P ? floorOf(P) : 0, step = P && u.role === 'tech' && STEP_TASKS.includes(n.k), done = P ? sopNext(P) : 0, g = P && P.site.gps;
  const chk = u.role !== 'customer' && RESP_KEYS.includes(n.k) ? checkerTxt(n.k, P) : '', pay = u.role === 'customer' ? '' : payCell(n, u);
  const info = !P ? taskInfo(n) : '', hot = isHot(n), ps = pauseOf(n, P, u), tag = !ps && (P || n.since) ? timeTag(n, P) : '';
  /* the picture beside the words: for the installation the step itself, for everything else one thing that says what to do */
  const pic = step ? `<i class="n-stg" style="--pic:var(--p-s${clamp(done, 0, 12)})" aria-hidden="true"></i>` : `<span class="n-one" aria-hidden="true">${taskThing(n)}</span>`;
  return `<section class="n-now ${hot ? 'hot' : ''}"><div class="n-nb"><div class="n-nt2">${pic}${P && P.stage !== 'lost' ? `<p class="n-flo"><b>${f}</b>${floorName(f)}</p>` : ''}<h2>${nb(esc(workName(n, P)))}</h2>${P ? `<p>${esc(projTitle(P))}${placeOf(P) && placeOf(P) !== projTitle(P) ? ', ' + esc(placeOf(P)) : ''}</p>` : info ? `<p>${esc(info)}</p>` : ''}
    ${step ? `<p class="n-stl"><b>${t('n_step', { n: Math.min(done + 1, SOP.length), m: SOP.length })}</b>${n.k === 'install' ? '' : ' ' + esc(t('sop_' + SOP[Math.min(done, SOP.length - 1)][0]))}</p>${seg(done, SOP.length, t('n_step', { n: done + 1, m: SOP.length }))}` : ''}</div>
    ${ps ? `<div class="warnbox n-pse">${ic('pause')}<span><b>${t('n_paused')}</b><br>${t('n_paused_d', { who: t('r_' + ps.who), d: fmtD(ps.t) })}</span></div>` : tag || n.urgent ? `<div class="n-tgs">${n.urgent && !/bad/.test(tag) ? `<span class="n-tg bad">${ic('warn')}${t('urgent')}</span>` : ''}${tag}</div>` : ''}
    ${pay || chk ? `<div class="n-2">${pay}${chk ? cell('n_checked_by', chk.split(' · ').pop(), chk.includes(' · ') ? chk.split(' · ')[0] : '') : ''}</div>` : ''}
    ${ps ? '' : goBtn(`data-a="openTask" data-v="${i}"`, t('n_start'), 'play')}
    ${P ? `<div class="n-3">${g && SITE_KINDS.includes(n.k) && u.role !== 'customer' ? `<a href="${dirLink(g)}" target="_blank" rel="noopener">${ic('route')}${t('directions')}</a>` : ''}${canPhone(P) && u.role !== 'customer' ? `<a href="tel:+91${esc(P.contact.phone)}">${ic('phone')}${t('n_call')}</a>` : ''}<button data-a="openProject" data-v="${P.id}">${ic('lift')}${t('n_this_job')}</button></div>` : ''}</div></section>`;
}
/* what a task without a job is about, taken from the app's own task card */
/* a late job that went up a level had its name twice on the card */
{ const old = taskCard; taskCard = function (n, i) { const h = old(n, i); if (n.k !== 'escalated') return h; const x = esc(t('tk_' + n.ref)); return h.replace(`<b>${x} · ${x}</b>`, `<b>${x}</b>`); }; }
function taskInfo(n) { const tp = document.createElement('template'); tp.innerHTML = taskCard(n, 0); const m = tp.content.querySelector('.muted'); return m ? m.textContent.trim() : ''; }
/* a task as one line */
function taskRow(n, i) {
  const P = S.projects[n.pid], tm = P || n.since ? timeOf(n, P) : null, late = n.overdue || (tm && !tm.paused && tm.pct >= 100), sub = P ? projTitle(P) + (placeOf(P) && placeOf(P) !== projTitle(P) ? ', ' + placeOf(P) : '') : taskInfo(n);
  return row(`data-a="openTask" data-v="${i}"`, TASK_ICON[n.k] || '▶', esc(workName(n, P)), esc(sub), late ? `<span class="n-tg bad">${ic('alarm')}${esc(tm && !tm.paused ? String(tm.label).split(' · ')[0] : t('overdue'))}</span>` : pauseOf(n, P) ? `<span class="n-tg warn">${ic('pause')}${t('n_paused')}</span>` : '', late || n.urgent ? 'hot' : '');
}
const listOf = (title, rows, end = '') => rows.length ? `<h2 class="sec">${title}</h2><div class="n-list">${rows.join('')}</div>${end}` : '';

/* the old first page, without the parts that are drawn new: nothing of it is lost */
const oldHome = SCREENS.home;
function restOfHome(drop = []) {
  const tp = document.createElement('template'); tp.innerHTML = oldHome(); const m = tp.content.querySelector('main'); if (!m) return { html: '', part: () => '' };
  const kill = e => e && e.remove(), big = m.querySelector(':scope > .btn-big[data-a="openTask"]'); if (big) { kill(big.nextElementSibling && big.nextElementSibling.matches('p.small') ? big.nextElementSibling : null); kill(big); }
  kill(m.querySelector(':scope > .hero')); m.querySelectorAll(':scope > .card.center').forEach(e => { if (e.querySelector('.big-i')) e.remove(); });
  const got = {}; for (const [k, q] of Object.entries({ map: '#hbox', shift: '[data-a="startShift"],[data-a="endShift"]', add: ':scope > [data-a="addSite"]', plan: '#plan', calm: '[data-a="calmTry"]' })) { const e = m.querySelector(q), b = e && [...m.children].find(c => c.contains(e)); if (b) { got[k] = b.outerHTML; b.remove(); } }
  drop.forEach(q => m.querySelectorAll(q).forEach(e => { const b = [...m.children].find(c => c.contains(e)); kill(b); }));
  /* people outside who wait for an answer get their own place at the top; sections this person pinned stay in sight */
  m.querySelectorAll(':scope > [data-a="eqList"],:scope > [data-a="nav"][data-v="joins"],:scope > [data-a="nav"][data-v="reports"]').forEach(kill);
  const pinned = ((App.set.pins || {})[App.me.uid] || []).map(k => m.querySelector(k === 'waits' ? ':scope > [data-a="nav"][data-v="waits"]' : `:scope > details[data-fold="${k}"]`)).filter(Boolean); pinned.forEach(kill);
  /* one to-do list: the next task, what comes after it and "See all". The same work is not listed again further down */
  m.querySelectorAll(':scope > details[data-fold="tasks"],:scope > .task[data-a="openTask"]').forEach(kill); m.querySelectorAll(':scope > h2.sec').forEach(e => { const x = e.nextElementSibling; if (!x || x.matches('h2.sec,details,.card')) kill(e); });
  /* a warning is never put away: work that is blocked, papers that ended, no team yet */
  const al = [...m.children].filter(e => e.matches('.err,.warnbox,[role=alert]')); al.forEach(e => e.remove());
  return { html: [...m.children].map(e => e.outerHTML).join(''), part: k => got[k] || '', alarm: al.map(e => e.outerHTML).join(''), pinned: pinned.map(e => e.outerHTML).join('') };
}
/* a new customer, a person who wants to work here, a resident with a lift that stands still: each one waits for an answer from the office */
function askRows(u) {
  const adm = ['owner', 'admin'].includes(u.role), out = [], one = (attrs, icon, title, l, who, red) => { if (!l.length) return; const d = Math.max(...l.map(x => daysSince(x.got || x.t)));
    out.push(row(attrs, icon, `${t(title)}${l.length > 1 ? ` (${l.length})` : ''}`, esc(l.slice(0, 2).map(who).filter(Boolean).join(', ')) + (l.length > 2 ? ` +${l.length - 2}` : ''), `<span class="n-tg ${d >= 1 || red ? 'bad' : 'warn'}">${ic(d >= 1 || red ? 'alarm' : 'clock')}${d ? t('n_waits_days', { n: d }) : t('n_new')}</span>`, 'hot')); };
  if (adm) { const r = openReports(); one('data-a="nav" data-v="reports"', '🆘', 'n_ask_rep', r, x => { const P = liftOf(x.code); return P ? projTitle(P) : x.code; }, r.some(x => x.problem === 'stopped')); }
  if (jqWho(u)) { one('data-a="eqList"', '🛗', 'n_ask_enq', pendingEnqs(), (x, i, l) => l.length > 1 ? x.name : [x.name, String(x.address || '').split(',')[0]].filter(Boolean).join(', ')); one('data-a="nav" data-v="joins"', '👋', 'jq_title', pendingJoins(), x => `${x.co && ['supplier', 'partner'].includes(x.role) ? x.co : x.name}, ${t('jr_' + x.role)}`); }
  return listOf(t('n_asks'), out);
}
const more = (html, key = 'nmore') => html.trim() ? fold(key, t('n_more'), html, { icon: '📂', sub: t('n_more_d') }) : '';
/* the plan of the day stays on the first page as one line that opens */
function planFold(u, html) {
  if (!html) return ''; const pl = dayPlan(u), n = pl.items.filter(x => !x.lunch && !x.move).length;
  return fold('nplan', pl.next ? t(pl.off ? 'pl_off' : 'pl_tomorrow', { d: fmtD(pl.day) }) : t('n_plan'), html.replace(/<h3[^>]*>[\s\S]*?<\/h3>/, ''), { icon: '🗓️', sub: t(n === 1 ? 'n_plan_1' : 'n_plan_d', { n }) + (pl.earn ? ' · ' + t('pl_earn', { a: money(pl.earn) }) : '') });
}
/* this week's money as one line */
function weekRow(u) {
  if (u.role === 'tech' || u.role === 'qc') { const now = weekKey(nowISO()), mine = earnings(u.uid).filter(e => weekKey(e.t) === now), a = sum(mine.map(e => e.amount));
    return row('data-a="nav" data-v="mywork"', ob('money'), t('n_week', { a: money(a) }), companyOf(u.uid) && u.role === 'tech' ? t('n_week_co', { c: esc(userName(companyOf(u.uid))) }) : t('n_week_d', { n: mine.length })); }
  if (u.role === 'field') { const mine = earnings(u.uid).filter(e => weekKey(e.t) === weekKey(nowISO())), n = visibleProjects(u).filter(P => P.createdBy === u.uid && weekKey(P.t) === weekKey(nowISO())).length;
    return row('data-a="nav2" data-v="earn|' + u.uid + '"', ob('building'), t('n_week_sites', { n }), sum(mine.map(e => e.amount)) ? t('n_week', { a: money(sum(mine.map(e => e.amount))) }) : ''); }
  return '';
}

/* marks on the drawn map: the floor of each job on a small lift sign */
{ const old = mapModel; mapModel = function (u, f, rf, o) {
  const m = old(u, f, rf, o || {});
  /* the lines of the simple map go on to both sides, so that a wide laptop box has no empty edges */
  m.svg = m.svg.replace(/<line x1="0" y1="(\d+)" x2="360" y2="\1" stroke="#cfd9c9"\/>/g, '<line x1="-720" y1="$1" x2="1080" y2="$1" stroke="#cfd9c9"/>').replace(/(<svg class="map"[^>]*>)/, (x, h) => h + [-7, -6, -5, -4, -3, -2, -1, 0, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<line x1="${i * 90}" y1="0" x2="${i * 90}" y2="360" stroke="#cfd9c9"/>`).join(''));
  m.svg = m.svg.replace(/<g data-a="mapPin" data-v="([^"]+)"[^>]*><circle cx="([\d.-]+)" cy="([\d.-]+)" r="(\d+)" fill="(#\w+)"[^>]*\/><text[\s\S]*?<\/text><\/g>/g, (all, id, cx, cy, r, fill) => {
    const P = S.projects[id], x = +cx, y = +cy, big = +r > 14, red = fill === '#a3241c', c = red ? '#B4231A' : fill === '#16703a' ? '#13703A' : '#0A2142', k = big ? 1.25 : 1, w = 27 * k, h = 25 * k; if (!P) return all;
    return `<g data-a="mapPin" data-v="${id}" style="cursor:pointer" role="button" aria-label="${esc(projTitle(P))}"><circle cx="${x}" cy="${y - 14}" r="22" fill="transparent"/><path d="M${x - 5} ${y - 9}h10l-5 8z" fill="${c}"/><rect x="${x - w / 2}" y="${y - 8 - h}" width="${w}" height="${h}" rx="${7 * k}" fill="${c}" stroke="${big ? '#FFC23D' : '#fff'}" stroke-width="2"/><text class="n-mk" x="${x}" y="${y - 8 - h / 2 + 5.300 * k}" text-anchor="middle" font-size="${15 * k}" fill="${c === '#0A2142' ? '#FFC23D' : '#fff'}">${P.stage === 'lost' ? '–' : floorOf(P)}</text></g>`; });
  return m;
}; }
function riderHome(u, old, tasks, waits, sh) {
  const map = old.part('map'), wk = weekRow(u), add = 'data-a="addSite"', rows = tasks.slice(0, 2).map((n, i) => taskRow(n, i));
  return topBar(t('n_today'), { scene: sceneTop(u, todayLine(tasks)) }) + `<main class="wrap n-home n-ride">${old.alarm}${rows.length ? `<div class="n-list n-hot1">${rows.join('')}</div>${tasks.length > 2 ? `<button class="btn n-all" data-a="nav" data-v="nalerts">${t('n_see_all', { n: tasks.length })}${ic('chev')}</button>` : ''}` : ''}
    ${sh ? goBtn(add, t('add_site'), 'camera') : goBtn('data-a="startShift"', t('start_shift'), 'play')}
    ${sh ? `<button class="btn btn-big n-b2" data-a="endShift">${ic('flag')}${t('end_shift')}</button>` : `<button class="btn btn-big n-b2" ${add}>${ic('plus')}${t('add_site')}</button>`}
    <p class="n-warn">${ic('bike')}${t('n_ride')}</p>${map ? `<div class="n-rmap">${map}</div>` : ''}
    ${waits.length ? listOf(t('n_waiting'), waits.slice(0, 3).map(n => row(n.pid ? `data-a="openProject" data-v="${n.pid}"` : 'data-a="nav" data-v="nalerts"', '⏳', esc(taskName(n)), n.pid && S.projects[n.pid] ? esc(projTitle(S.projects[n.pid])) : '', '', 'wait'))) : ''}
    <h2 class="sec">${t('n_me_today')}</h2>${wk ? `<div class="n-list">${wk}</div>` : ''}${planFold(u, old.part('plan'))}${old.part('calm')}${more(old.html)}</main>` + nav('home');
}
/* nothing to do: a glass of tea */
const calmCard = (h, p = '', thing = 'tea') => `<section class="n-now n-calm"><div class="n-nb">${obBig(thing, 'n-xl')}<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div></section>`;
/* the line on the board: how much waits for me today */
const todayLine = tasks => tasks.length ? t(tasks.length === 1 ? 'n_line_1' : 'n_line_n', { n: tasks.length }) : '';
SCREENS.home = () => {
  const u = App.me; if (u.role === 'customer') return customerHome();
  const office = ['owner', 'admin'].includes(u.role), old = restOfHome(), tasks = App.tasks || [], waits = myWaits(u), sh = S.shifts[u.uid], field = u.role === 'field';
  const isDec = n => office && DECIDE.includes(n.k), first = office ? tasks.findIndex(isDec) : tasks.findIndex(n => !pauseOf(n, S.projects[n.pid], u)), at = first < 0 ? 0 : first, now = tasks[at];
  /* a rider works with one hand and in the sun: the map, the one job, one button */
  if (field) return riderHome(u, old, tasks, waits, sh);
  let h = topBar(t('n_today'), { scene: sceneTop(u, todayLine(tasks)) }) + `<main class="wrap n-home">${old.alarm}${askRows(u)}`;
  if (now) h += (isDec(now) ? decideCard(now, u, at, tasks.filter(isDec).length) : nowCard(now, u, at));
  else h += calmCard(t('no_tasks'), t('no_tasks_other'));
  /* what comes after it */
  const next = tasks.map((n, i) => [n, i]).filter(([, i]) => i !== at), shown = next.slice(0, office ? 2 : 3);
  h += listOf(t('n_then'), shown.map(([n, i]) => taskRow(n, i)), next.length > shown.length ? `<button class="btn n-all" data-a="nav" data-v="nalerts">${t('n_see_all', { n: tasks.length })}${ic('chev')}</button>` : '');
  if (waits.length) h += listOf(t('n_waiting'), waits.slice(0, 3).map(n => row(n.pid ? `data-a="openProject" data-v="${n.pid}"` : 'data-a="nav" data-v="nalerts"', '⏳', esc(taskName(n)), n.pid && S.projects[n.pid] ? esc(projTitle(S.projects[n.pid])) : '', '', 'wait')));
  if (u.role === 'tech') { const open = visibleProjects(u).filter(P => checkedIn(P, safeDay(), u.uid) && !(((P.dayEnds || {})[safeDay()] || {})[u.uid])); if (open.length) h += `<div class="n-list" style="margin-top:12px">${open.map(P => row(`data-a="wizOpen" data-v="techEnd|${P.id}"`, '🏁', t('tk_end_day'), esc(projTitle(P)))).join('')}</div>`; }
  h += old.pinned; if (office) h += holdBoard(u) + joinBoard(u);
  /* the office decides from one list: its plan of the day repeated that list, so it stands inside "More"; the map opens with one tap and stays as the person left it */
  const wk = weekRow(u), plan = planFold(u, old.part('plan')); h += wk || (plan && !office) ? `<h2 class="sec">${t('n_me_today')}</h2>${wk ? `<div class="n-list">${wk}</div>` : ''}${office ? '' : plan}` : '';
  h += office && old.part('map') ? fold('nmap', t('hm_title'), old.part('map').replace(/<h3[^>]*>[\s\S]*?<\/h3>/, '<span class="grow"></span>'), { icon: '🗺️', sub: t('n_map_d') }) : old.part('map'); if (u.role === 'sales') h += old.part('add');
  h += old.part('calm') + more((office ? plan : '') + old.html);
  return h + '</main>' + nav('home');
};
/* the drawn map is started only after the page is on the screen, as before; a folded map loads nothing until it is opened */
{ const old = AFTER.home; AFTER.home = () => { const d = document.querySelector('details[data-fold="nmap"]'); if (!d || d.open) old(); }; }
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.fold === 'nmap' && d.open) AFTER.home(); }, true);

/* ---------- all alerts on one page: do now, then good to know ---------- */
SCREENS.nalerts = () => {
  const u = App.me, office = ['owner', 'admin'].includes(u.role), tasks = office ? myTasks(u).filter(n => n.k !== 'escalated') : myTasks(u); App.tasks = tasks;
  App.pageSay = tasks.length ? t('say_home_tasks', { n: tasks.length, first: taskName(tasks[0]) }) : t('no_tasks');
  const idx = tasks.map((n, i) => [n, i]), hot = idx.filter(([n]) => isHot(n)), rest = idx.filter(([n]) => !isHot(n)), waits = myWaits(u), esc1 = office ? allEscalations().list.length : 0;
  return topBar(t('n_alerts'), { back: true }) + `<main class="wrap">${listOf(t('n_do_now'), hot.map(([n, i]) => taskRow(n, i)))}${listOf(t(hot.length ? 'n_then2' : 'n_do_now'), rest.map(([n, i]) => taskRow(n, i)))}
    ${!tasks.length ? calmCard(t('no_tasks')) : ''}
    ${listOf(t('n_waiting'), waits.map(n => row(n.pid ? `data-a="openProject" data-v="${n.pid}"` : 'data-a="nav" data-v="home"', '⏳', esc(taskName(n)), n.pid && S.projects[n.pid] ? esc(projTitle(S.projects[n.pid])) : '', '', 'wait')))}
    ${esc1 ? `<h2 class="sec">${t('n_know')}</h2><div class="n-list">${row('data-a="nav" data-v="escalations"', '⏫', t('n_late_jobs', { n: esc1 }), t('n_late_jobs_d'))}</div>` : ''}</main>` + nav('home');
};
