/* ===================================================================
   The first page. The same places on every phone, whoever holds it:
   1. do this now   2. four buttons for what this person wants to do   3. what comes after it   4. my lifts, and who has each one now.
   Everything else waits in "More". Records, rules and warnings stay as they are. The customer's page stands in 07-customer.js.
   =================================================================== */
/* a person's own papers, and the papers of new people: work for a quiet moment. They never stand in front of a lift */
const hmPaper = n => E_ONB.includes(n.k) || n.k === 'check_docs';
const hmOffice = u => ['owner', 'admin'].includes(u.role);
/* a phone shows one column. A laptop shows what to do at the left and what to look at at the right */
const hmMain = (cls, left, right, top = '') => `<main class="wrap n-home ${cls}${wide() ? ' n-two' : ''}">${top}${wide() ? `<div class="n-c1">${left}</div><div class="n-c2">${right}</div>` : left + right}</main>`;
/* the small line on top of the big card: do this now, or not your turn yet */
const hmLabel = (k, icon, a, b) => `<p class="n-ct hm-lb">${ic(icon)}<span>${t(k)}${b > 1 ? ` <i>${t('n_hm_ab', { a, b })}</i>` : ''}</span></p>`;
const hmNow = (n, u, i, count) => { const wait = pauseOf(n, S.projects[n.pid], u); return nowCard(n, u, i).replace('<div class="n-nb">', () => '<div class="n-nb">' + (wait ? hmLabel('n_hm_noturn', 'wait') : hmLabel('n_hm_now', 'hand', 1, count))); };
/* a big card that is no task of the list: the start of a rider's day, the first step of a new company */
const hmCard = (label, thing, h, p, btn, small = '') => `<section class="n-now"><div class="n-nb">${label}<div class="n-nt2"><span class="n-one" aria-hidden="true">${obBig(thing)}</span><h2>${h}</h2><p>${p}</p></div>${btn}${small ? `<div class="n-3">${small}</div>` : ''}</div></section>`;
const hmCalm = (h, p = '', thing = 'tea') => `<section class="n-now hm-calm">${obBig(thing)}<span><b>${h}</b>${p ? `<small>${p}</small>` : ''}</span></section>`;

/* ---------- the four buttons ---------- */
const hmB = (attrs, thing, word, hue, tag = 'button') => `<${tag} ${attrs} style="--t:var(--t-${hue})"><span class="n-ri">${ob(thing)}</span><b>${t(word)}</b></${tag}>`;
/* with big letters four buttons do not fit side by side: two rows of two */
const hmRow = list => `<div class="hm-q${innerWidth / getScale() * 100 < 410 ? ' two' : ''}" role="group" aria-label="${esc(t('n_hm_quick'))}">${list.filter(Boolean).join('')}</div>`;
const hmPhone = uid => ((S.workers[uid] || {}).profile || {}).phone || '';
/* the last button is the phone, for everybody: workers and customers call the office, the office calls its people */
const hmNo = () => S.config.officeNumber || (App.mode === 'real' ? eOffice() : '');
const hmCall = u => hmOffice(u) ? hmB('data-a="hmTeam"', 'call', 'n_hm_team', 'green') : hmNo() ? hmB(`href="tel:${esc(hmNo())}"`, 'call', 'n_hm_office', 'green', 'a') : hmB('data-a="hmTeam"', 'call', 'n_hm_office', 'green');
/* what may be done with which lift: the same rights as on the page of the lift */
const HM_DO = {
  photo: [P => P.stage !== 'lost' && allowed('CHAT_POSTED', P), async pid => { go('project', { pid, tab: 'chat' }); await ACT.chatPhoto(); }],
  stop: [P => allowed('BLOCKER_RAISED', P), pid => ACT.wizOpen('blocker|' + pid)],
  plan: [P => !!P.drawings && !drawLock(P, App.me), pid => ACT.openDrawings(pid)]
};
const hmFor = (k, u) => visibleProjects(u).filter(HM_DO[k][0]);
function hmQuick(u) {
  const nav1 = (v, i, w, h) => hmB(`data-a="nav" data-v="${v}"`, i, w, h), nav2 = (v, i, w, h) => hmB(`data-a="nav2" data-v="${v}|${u.uid}"`, i, w, h), lift = (k, i, w, h) => hmFor(k, u).length ? hmB(`data-a="hmDo" data-v="${k}"`, i, w, h) : '';
  const add = () => hmB('data-a="addSite"', 'home', 'n_hm_cust', 'blue'), find = () => hmB('data-a="hmFind"', 'search', 'n_hm_find', 'violet'), money1 = () => nav2('earn', 'wallet', 'n_hm_money', 'violet');
  const photo = () => lift('photo', 'camera', 'n_hm_photo', 'blue'), stop = () => lift('stop', 'stop', 'n_hm_stop', 'red'), plan = () => lift('plan', 'plan', 'n_hm_plan', 'gold'), learn = () => nav1('training', 'cap', 'n_hm_learn', 'orange'), mine = () => nav2('worker', 'id', 'n_hm_id', 'teal');
  const office = () => [add(), hmB('data-a="userAdd"', 'person', 'n_hm_pers', 'teal'), find()], site = () => [photo(), stop(), plan(), learn(), mine()];
  const list = {
    owner: office, admin: office, tech: site, qc: site,
    sales: () => [add(), find(), nav1('templates', 'chat', 'n_hm_text', 'teal')], finance: () => [nav1('ageing', 'coins', 'n_hm_due', 'gold'), nav1('recon', 'bank', 'n_hm_bank', 'blue'), find()],
    supplier: () => [photo(), nav1('supbills', 'bill', 'n_hm_bill', 'gold'), stop(), plan(), learn()], partner: () => [nav2('worker', 'team', 'n_hm_ppl', 'teal'), menuOn('market') ? nav1('jobs', 'toolbox', 'n_hm_jobs', 'gold') : '', money1(), photo(), learn()],
    field: () => [nav1('map', 'map', 'n_hm_map', 'teal'), money1(), nav1('report', 'clip', 'n_hm_day', 'gold')]
  }[u.role];
  return hmRow((list ? list() : []).filter(Boolean).slice(0, 3).concat(hmCall(u)));
}
/* more than one lift: the person chooses it by its picture */
ACT.hmDo = async v => {
  const [k, pid] = v.split('|'); if (!HM_DO[k]) return; const ps = hmFor(k, App.me), P = pid ? ps.find(x => x.id === pid) : ps.length === 1 ? ps[0] : null;
  if (P) { closeSheet(); return HM_DO[k][1](P.id); }
  sheet(`<h2 style="margin-top:0">${t('n_hm_which')}</h2><div class="n-list">${ps.map(x => `<button class="n-row n-rfp" data-a="hmDo" data-v="${k}|${x.id}">${floorPic(floorOf(x), 'sm')}<span class="n-rt"><b>${esc(projTitle(x))}</b><small>${esc(placeOf(x))}</small></span>${ic('chev', 'n-ch')}</button>`).join('')}</div>`);
};
ACT.hmFind = () => { App.form.pq = ''; App.form.pf = 'all'; go('projects'); const e = document.getElementById(fid('pq')); if (e) e.focus(); };
/* everybody with a phone number, one touch each. Who may not see numbers gets the chat instead */
ACT.hmTeam = () => {
  const u = App.me, adm = hmOffice(u), see = adm || (!OUTSIDERS.includes(u.role) && u.role !== 'customer' && seeF(u, 'phone')), ps = Object.values(S.users).filter(x => x.active && x.uid !== u.uid && x.role !== 'customer' && (adm || hmOffice(x))), has = see ? ps.filter(x => hmPhone(x.uid)) : [], pid = (visibleProjects(u).find(P => P.stage !== 'lost') || {}).id;
  const none = adm ? (!ps.length ? `<p>${t('n_hm_s1d')}</p>${goBtn('data-a="userAdd"', t('n_hm_s1'), 'plus')}` : ps.length > has.length ? `<p class="small muted">${t('n_hm_nonum', { n: ps.length - has.length })}</p>` : '') : has.length ? '' : `<p>${t(pid ? 'n_hm_nooff' : 'n_hm_nooff2')}</p>${pid ? goBtn(`data-a="openProjectTab" data-v="${pid}|chat"`, t('n_hm_write'), 'chat') : ''}`;
  sheet(`<h2 style="margin-top:0">${t(adm ? 'n_hm_team' : 'n_hm_office')}</h2>${has.length ? `<div class="n-list">${has.map(x => `<a class="n-row" href="tel:+91${esc(hmPhone(x.uid))}">${face(x.role, 54, x.uid, x.name)}<span class="n-rt"><b>${esc(x.name)}</b><small>${t('r_' + x.role)}</small></span><span class="n-rg hm-tel">${ic('phone')}</span></a>`).join('')}</div>` : ''}${none}`);
};

/* ---------- my lifts: one line each, with the person who has it now ---------- */
const hmDays = P => Math.max(0, daysSince(P.since || P.t));
const hmOpen = u => visibleProjects(u).filter(P => !P.done && !['lost', 'amc'].includes(P.stage));
/* an outside company reads "Customer" and never the name, as on the page of the lift */
function hmHas(n) { const u = App.me, l = u.role === 'customer' ? [] : uniq((n.uids || []).filter(id => S.users[id]).map(id => roleOf(id) === 'customer' && OUTSIDERS.includes(u.role) ? t('r_customer') : userName(id))); return l.join(', ') || rolesTxt(n.roles); }
const hmWho = n => !n ? '' : isMine(n, App.me) ? t('n_hm_you', { x: taskName(n) }) : t('n_hm_with', { w: hmHas(n) }) + ': ' + taskName(n);
/* red is only for people who can push a late lift; for a worker outside it is just a number of days. A lift that stands still says who must act */
function hmLift(P) {
  const n = mainNeed(P), d = hmDays(P), s = stopOf(P);
  return `<button class="n-row n-rfp" data-a="openProject" data-v="${P.id}">${floorPic(floorOf(P), 'sm')}<span class="n-rt"><b>${esc(projTitle(P))}</b><small>${esc(s ? pauseTxt(s) : hmWho(n))}</small></span>${s ? `<span class="n-tg warn">${ic('pause')}${t('n_paused')}</span>` : d >= 1 ? `<span class="n-tg ${!OUTSIDERS.includes(App.me.role) && lateOf(P, n) ? 'bad' : ''}">${t(d === 1 ? 'n_hm_d1' : 'n_d', { n: d })}</span>` : ''}${ic('chev', 'n-ch')}</button>`;
}
/* it is somebody else's turn: the lift, where it stands, who has it, and how to ask */
function hmWait(P) {
  const n = mainNeed(P), s = stopOf(P), who = s ? s.who : needRole(P, n), d = hmDays(P), off = hmNo(), place = placeOf(P) && placeOf(P) !== projTitle(P) ? ', ' + placeOf(P) : '';
  return `<section class="n-now hm-wait"><div class="hm-pic">${floorStrip(floorOf(P), FIG[who])}</div><div class="n-nb">${hmLabel('n_hm_noturn', 'wait')}<h2>${esc(projTitle(P) + place)}</h2>
    <div class="n-who">${s ? face(who, 46) : faceNext(P, n, who, 46)}<span><small>${s ? t('n_paused') : n ? t('n_hm_with', { w: esc(hmHas(n)) }) : t('what_next')}${d && !s ? ', ' + t(d === 1 ? 'n_hm_d1' : 'n_d', { n: d }) : ''}</small><b>${esc(s ? pauseTxt(s) : n ? taskName(n) : nextLine(P))}</b></span></div>
    <div class="n-3">${off ? `<a href="tel:${esc(off)}">${ic('phone')}${t('n_office')}</a>` : ''}<button data-a="openProjectTab" data-v="${P.id}|chat">${ic('chat')}${t('chat')}</button><button data-a="openProject" data-v="${P.id}">${ic('lift')}${t('n_this_job')}</button></div></div></section>`;
}

/* ---------- papers: one line, however many there are ---------- */
function hmPapers(tasks, title) {
  const ps = tasks.map((n, i) => [n, i]).filter(([n]) => hmPaper(n)), own = ps.filter(([n]) => n.k !== 'check_docs'), chk = ps.filter(([n]) => n.k === 'check_docs'), one = (l, icon, h, s, k) => !l.length ? '' : l.length === 1 ? taskRow(l[0][0], l[0][1]) : row(`data-a="hmPaps" data-v="${k}"`, icon, h, s);
  return listOf(t(title), [one(chk, ob('id'), t('n_hm_chk', { n: chk.length }), esc(chk.slice(0, 3).map(([n]) => userName(n.uid)).join(', ') + (chk.length > 3 ? ` +${chk.length - 3}` : '')), 'chk'), one(own, ob('folder'), t('n_hm_pap', { n: own.length }), esc(uniq(own.map(([n]) => taskName(n))).slice(0, 3).join(', ')), 'own')].filter(Boolean));
}
ACT.hmPaps = v => { const l = (App.tasks || []).map((n, i) => [n, i]).filter(([n]) => hmPaper(n) && (v === 'chk') === (n.k === 'check_docs')); sheet(`<h2 style="margin-top:0">${t(v === 'chk' ? 'n_hm_chk' : 'n_hm_pap', { n: l.length })}</h2><div class="n-list">${l.map(([n, i]) => taskRow(n, i)).join('')}</div>`); };

/* ---------- the office: the company in four numbers, each one opens its list ---------- */
/* who is at work today: a shift that was started, or a check-in at a site */
function hmAtWork() {
  const day = safeDay(), out = new Map(); for (const [uid, s] of Object.entries(S.shifts)) if (S.users[uid] && safeDay(s.start) === day) out.set(uid, [s.start, null]);
  for (const P of Object.values(S.projects)) for (const [uid, x] of Object.entries((P.checkins || {})[day] || {})) if (S.users[uid]) out.set(uid, [x.t, P]);
  return out;
}
const hmCrew = () => Object.values(S.users).filter(x => x.active && ['tech', 'field', 'qc'].includes(x.role));
const hmShort = n => n >= 1e7 ? '₹' + +(n / 1e7).toFixed(1) + ' Cr' : n >= 1e5 ? '₹' + +(n / 1e5).toFixed(1) + ' L' : money(n);
function hmNums(u) {
  const ws = waitNow(); if (!ws.length) return '';
  const late = Object.values(S.projects).filter(P => P.stage !== 'lost' && lateOf(P, listNeed(P))).length, due = seeF(u, 'money') ? sum(ageRows().map(x => x.amt)) : 0, crew = hmCrew(), at = hmAtWork(), k = (attrs, v, w, c = '') => `<button class="${c}" ${attrs}><b>${v}</b><small>${t(w)}</small></button>`;
  return `<div class="hm-n" role="group" aria-label="${esc(t('n_hm_co'))}">${k('data-a="nav" data-v="waits"', ws.length, ws.length === 1 ? 'n_hm_k1' : 'n_hm_k1s')}${k('data-a="nFloor" data-v="late"', late, 'n_hm_k2', late ? 'bad' : 'ok')}${crew.length ? k('data-a="hmWork"', `${crew.filter(x => at.has(x.uid)).length}<i>/${crew.length}</i>`, 'n_hm_k3') : ''}${due ? k('data-a="nav" data-v="ageing"', hmShort(due), 'n_hm_k4') : ''}</div>`;
}
ACT.hmWork = () => {
  const at = hmAtWork(), l = hmCrew().sort((a, b) => at.has(b.uid) - at.has(a.uid));
  sheet(`<h2 style="margin-top:0">${t('n_hm_k3')}</h2><div class="n-list">${l.map(x => { const a = at.get(x.uid), ph = hmPhone(x.uid), body = `${face(x.role, 54, x.uid, x.name)}<span class="n-rt"><b>${esc(x.name)}</b><small>${a ? esc([a[1] ? projTitle(a[1]) : t('n_hm_onr'), a[0] ? cTime(a[0]) : ''].filter(Boolean).join(', ')) : t('n_hm_not')}</small></span>${a ? `<span class="n-tg ok">${ic('ok')}${t('yes')}</span>` : ''}`; return ph ? `<a class="n-row" href="tel:+91${esc(ph)}">${body}<span class="n-rg hm-tel">${ic('phone')}</span></a>` : `<div class="n-row">${body}</div>`; }).join('')}</div>`);
};
/* "Who holds all 11?": the page behind it starts with exactly that list. The averages of each step come after it */
{
  const old = SCREENS.waits; SCREENS.waits = () => {
    const h = old(), ws = hmOffice(App.me) ? waitNow() : [], from = h.indexOf(`<h2 class="sec">⏳ ${t('wj_now')}`), top = h.indexOf('<p class="say">'); if (!ws.length || from < 0 || top < 0) return h;
    const to = h.indexOf('<h2 class="sec">', from + 9), end = to < 0 ? h.lastIndexOf('</main>') : to; App.pageSay = `${t('n_hm_who')}. ` + ws.slice(0, 5).map(x => `${projTitle(x.P)}: ${stopOf(x.P) ? pauseTxt(stopOf(x.P)) : hmWho(x.n)}`).join('. ');
    return h.slice(0, top) + listOf(t('n_hm_who'), ws.map(x => hmLift(x.P))) + h.slice(top, from) + h.slice(end);
  };
}
/* the lifts that wait longest, and the person who has each one */
function hmLate() {
  const ws = waitNow();
  return listOf(t('n_hm_who'), ws.slice(0, 3).map(x => hmLift(x.P)), ws.length > 3 ? `<button class="btn n-all" data-a="nav" data-v="waits">${t('n_who_all', { n: ws.length })}${ic('chev')}</button>` : '');
}
/* a new company: what is still missing, one after the other. A step that is done goes away */
function hmSteps(u) {
  if (App.mode !== 'real' || !hmOffice(u)) return [];
  const team = Object.values(S.users).some(x => x.active && !['owner', 'admin', 'customer'].includes(x.role));
  return [[team, 'team', 'n_hm_s1', 'data-a="userAdd"'], [u.role !== 'owner' || S.config.officeNumber, 'call', 'n_hm_s2', 'data-a="hmOff"'], [Object.keys(S.projects).length, 'home', 'n_hm_s3', 'data-a="addSite"']].filter(x => !x[0]).map(x => x.slice(1));
}
ACT.hmOff = () => { if (App.form.hmOff == null) App.form.hmOff = eOffice(); sheet(`<h2 style="margin-top:0">${t('n_hm_s2')}</h2><p>${t('n_hm_s2d')}</p>${formInp('hmOff', 'cfg_officeNumber', { type: 'tel', mode: 'tel', max: 15, big: true })}<div id="ferr"></div>${goBtn('data-a="hmOffGo"', t('save'), 'ok')}`); };
ACT.hmOffGo = async () => {
  const v = String(App.form.hmOff || '').replace(/[^\d+]/g, ''); if (!/^\+?\d{8,15}$/.test(v)) { $('#ferr').innerHTML = `<div class="err">${t('err_phone')}</div>`; return; }
  const r = await perform('CONFIG_SET', null, { key: 'officeNumber', value: v }); if (r.ok) { closeSheet(); render(); toast(t('saved_item')); }
};

/* "Listen" says the same words that stand in the big card */
const hmTitle = html => { const x = document.createElement('template'); x.innerHTML = html; const h = x.content.querySelector('h2'); return h ? h.textContent.trim() : ''; };
/* ---------- the page ---------- */
SCREENS.home = () => {
  const u = App.me; if (u.role === 'customer') return customerHome(); const day1 = eFirst(u); if (day1) return day1;
  const office = hmOffice(u), field = u.role === 'field', old = restOfHome(), tasks = App.tasks || [], sh = S.shifts[u.uid], idx = tasks.map((n, i) => [n, i]), real = idx.filter(([n]) => !hmPaper(n)), steps = hmSteps(u), all = office || field ? [] : hmOpen(u);
  const isDec = n => office && DECIDE.includes(n.k), dec = real.filter(([n]) => isDec(n)), free = real.filter(([n]) => !pauseOf(n, S.projects[n.pid], u));
  /* what stands in the big card: a decision, the next work, the lift that waits for somebody else, the first step of a company that has no lift yet, and only then papers */
  /* a company without a lift has no day to close in the evening: its first step stays first */
  const fresh = steps.length && !Object.keys(S.projects).length, big = l => l.find(([n]) => !(fresh && n.k === 'day_close'));
  let now = field ? null : dec[0] || big(free) || big(real) || null, wait = null, step = null, card;
  if (!now && !field) { wait = ['tech', 'qc', 'supplier', 'partner'].includes(u.role) ? all.slice().sort((a, b) => floorOf(b) - floorOf(a) || hmDays(b) - hmDays(a))[0] : null; step = Object.keys(S.projects).length ? null : steps[0]; if (!wait && !step && !all.length && !office) now = idx[0]; }
  if (field) card = hmCard(hmLabel('n_hm_now', 'hand'), sh ? 'camera' : 'scooter', t(sh ? 'n_hm_seen' : 'n_hm_ride'), t('n_ride'), sh ? goBtn('data-a="addSite"', t('add_site'), 'camera') : goBtn('data-a="startShift"', t('start_shift'), 'play'), sh ? `<button data-a="endShift">${ic('flag')}${t('end_shift')}</button>` : `<button data-a="addSite">${ic('plus')}${t('add_site')}</button>`);
  else if (now) card = isDec(now[0]) ? decideCard(now[0], u, now[1], dec.length) : hmNow(now[0], u, now[1], real.length);
  else if (wait) card = hmWait(wait);
  else if (step) card = hmCard(hmLabel('n_hm_now', 'hand', 1, steps.length), step[0], t(step[1]), t(step[1] + 'd'), goBtn(step[2], t('n_start'), 'right'));
  else card = hmCalm(t('no_tasks'), t(office ? 'n_hm_calm' : 'no_tasks_other'));
  /* what comes after it: two lines, and one button for all the rest */
  const next = real.filter(x => x !== now), after = listOf(t('n_then'), next.slice(0, 2).map(([n, i]) => taskRow(n, i)), next.length > 2 ? `<button class="btn n-all" data-a="nav" data-v="nalerts">${t('n_see_all', { n: tasks.length })}${ic('chev')}</button>` : '');
  const todo = steps.filter(x => x !== step), start = listOf(t('n_hm_s0'), todo.map(x => row(x[2], ob(x[0]), t(x[1]), t(x[1] + 'd'))));
  const papers = now && hmPaper(now[0]) ? listOf(t('n_then'), idx.filter(x => x !== now).slice(0, 3).map(([n, i]) => taskRow(n, i))) : hmPapers(tasks, wait ? 'n_hm_while' : 'n_hm_free');
  const on = u.role === 'tech' ? visibleProjects(u).filter(P => checkedIn(P, safeDay(), u.uid) && !(((P.dayEnds || {})[safeDay()] || {})[u.uid])) : [], day = on.length ? `<div class="n-list hm-end">${on.map(P => row(`data-a="wizOpen" data-v="techEnd|${P.id}"`, '🏁', t('tk_end_day'), esc(projTitle(P)))).join('')}</div>` : '';
  const mine = all.filter(P => P !== wait && !(now && now[0].pid === P.id)).sort((a, b) => hmDays(b) - hmDays(a)), lifts = office ? hmLate() : listOf(t('n_hm_my'), mine.slice(0, 3).map(hmLift), mine.length > 3 ? `<button class="btn n-all" data-a="nav" data-v="projects">${t('n_see_all', { n: all.length })}${ic('chev')}</button>` : '');
  const waits = field ? listOf(t('n_waiting'), myWaits(u).slice(0, 3).map(n => row(n.pid ? `data-a="openProject" data-v="${n.pid}"` : 'data-a="nav" data-v="nalerts"', '⏳', esc(taskName(n)), n.pid && S.projects[n.pid] ? esc(projTitle(S.projects[n.pid])) : '', '', 'wait'))) : '';
  /* who wants a lift or wants to work here waits for an answer: that stands first */
  const asks = !office ? askRows(u) : eOpen(u).slice(0, E_CARDS).map(eCard).join('') + (App.mode === 'real' && officeOn() && jqWho(u) && Notify.perm() === 'default' ? bellCard() : '') + askRows(u);
  const wk = weekRow(u), week = wk ? `<div class="n-list hm-wk">${wk}</div>` : '', map = old.part('map'), board = office ? holdBoard(u) : '', mapFold = map && !field ? fold('nmap', t('hm_title'), map.replace(/<h3[^>]*>[\s\S]*?<\/h3>/, '<span class="grow"></span>'), { icon: '🗺️', sub: t('n_map_d') }) : '';
  const rest = more((field ? '' : week) + (board ? fold('nfloors', t('n_hm_fl'), board, { icon: '🏢', open: wide() }) : '') + mapFold + planFold(u, old.part('plan')) + old.part('calm') + old.html);
  App.pageSay = (now ? t(real.length > 1 ? 'n_hm_say' : 'n_hm_say1', { n: real.length, x: hmTitle(card) + (S.projects[now[0].pid] ? ', ' + projTitle(S.projects[now[0].pid]) : '') }) : wait ? `${t('n_hm_noturn')}. ${projTitle(wait)}. ${stopOf(wait) ? `${t('n_paused')}. ${pauseTxt(stopOf(wait))}` : hmWho(mainNeed(wait)) + '.'}` : step ? `${t(step[1])}. ${t(step[1] + 'd')}` : field ? t(sh ? 'n_hm_seen' : 'n_hm_ride') + ' ' + t('n_ride') : t('no_tasks')) + (now && !isDec(now[0]) && !pauseOf(now[0], S.projects[now[0].pid], u) ? ' ' + t('n_hm_blue') : '');
  /* "Help for this page": the same, and then what the rest of the page is for */
  App.pageHelp = `${App.pageSay} ${t('n_hm_help')}`;
  return topBar(t('n_today'), { scene: sceneTop(u) }) + hmMain(field ? 'n-ride nomap' : '', old.alarm + asks + (office && !wide() ? hmNums(u) : '') + card + day + (wide() ? '' : hmQuick(u)) + after + start + papers, (wide() ? hmQuick(u) : '') + old.pinned + lifts + (office ? joinBoard(u) : '') + (field ? week + (map ? `<div class="n-rmap">${map}</div>` : '') + waits : '') + rest, office && wide() ? hmNums(u) : '') + nav('home');
};

/* ---------- bigger letters: one touch at the end of every page ---------- */
ACT.hmSize = () => sheet(`<h2 style="margin-top:0">${t('n_hm_big')}</h2><div class="hm-aa">${[[SCALE_DEFAULT, 'size_n'], [100, 'size_l'], [130, 'size_xl']].map(([z, l]) => `<button class="${getScale() === z ? 'on' : ''}" data-a="hmSizeGo" data-v="${z}" aria-pressed="${getScale() === z}"><i style="font-size:${z / SCALE_DEFAULT * 1.5}rem">Aa</i><b>${t(l)}</b></button>`).join('')}</div>`);
ACT.hmSizeGo = async v => { closeSheet(); await ACT.scaleSet(v); render(); };
