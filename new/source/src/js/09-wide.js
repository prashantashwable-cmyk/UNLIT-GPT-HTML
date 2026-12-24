/* ===================================================================
   Laptop: the menu stands on the left, the whole company is one building, one job is open at the right
   =================================================================== */
const WIDE = matchMedia('(min-width:1000px)'), wide = () => WIDE.matches && App.me && !App.locked;
WIDE.addEventListener('change', () => { if (App.route && App.route.name !== 'boot' && !W) render(); });
/* the menu has room for two more places of the office, and for help and language at its end */
{ const old = nav; nav = active => { const u = App.me; if (!wide()) return old(active);
  const h = old(['users', 'rules'].includes(App.route.name) && ['owner', 'admin'].includes(u.role) ? '' : active);
  const b = (k, i, l) => `<button class="${App.route.name === k ? 'on' : ''}" data-a="nav" data-v="${k}" ${App.route.name === k ? 'aria-current="page"' : ''}><span class="i" aria-hidden="true">${ob(i)}</span>${t(l)}</button>`, at = h.lastIndexOf('<button'), end = `<button class="n-low" data-a="help"><span class="i" aria-hidden="true">${ob('help')}</span>${t('help')}</button><button data-a="langSheet"><span class="i" aria-hidden="true">${ob('lang')}</span>${LANG_NAME[LANG]}</button>`;
  return (h.slice(0, at) + (['owner', 'admin'].includes(u.role) ? b('users', 'team', 'users') + b('rules', 'calc', 'business_rules') : '') + h.slice(at)).replace(/<\/div><\/nav>$/, end + '</div></nav>'); }; }
/* Today in two columns: what to do now at the left, everything to look at on the right */
const twoCols = (html, split) => {
  const tp = document.createElement('template'); tp.innerHTML = html; const m = tp.content.querySelector('main'); if (!m) return html;
  const kids = [...m.children], at = split(kids), L1 = document.createElement('div'), R1 = document.createElement('div'); if (at < 1 || at >= kids.length) return html;
  kids.forEach((e, i) => (i < at ? L1 : R1).append(e)); L1.className = 'n-c1'; R1.className = 'n-c2'; m.append(L1, R1); m.classList.add('n-two'); return [...tp.content.childNodes].map(e => e.outerHTML || '').join('');
};
{ const old = SCREENS.home; SCREENS.home = p => { const h = old(p); if (!wide()) return h;
  return twoCols(h, k => { const i = k.findIndex(e => e.matches('.n-now')), l = k.findIndex((e, j) => j > i && e.matches('.n-list')); return l < 0 ? i + 1 : k[l + 1] && k[l + 1].matches('.n-all') ? l + 2 : l + 1; }); }; }

/* ---------- the board: every floor with its jobs ---------- */
const tagShort = (n, P) => {
  const tm = n && timeOf(n, P), l = tm && String(tm.label || '').split(' · ')[0]; if (!tm) return n && n.overdue ? `<span class="n-tg bad">${ic('alarm')}${t('n_late')}</span>` : '';
  return tm.paused ? `<span class="n-tg warn">${ic('pause')}${t('n_paused')}</span>` : `<span class="n-tg ${tm.pct >= 100 ? 'bad' : tm.pct >= 60 ? 'warn' : ''}">${ic(tm.pct >= 100 ? 'alarm' : 'clock')}${esc(tm.pct >= 100 && !/\d/.test(l) ? t('n_late') : l)}</span>`;
};
function floorCard(P, n, on) {
  const tm = n ? timeOf(n, P) : null, done = P.done || P.stage === 'amc', who = !n ? t('next_amc') : isMine(n, App.me) ? t('n_you') + ' ' + t('tk_' + n.k) : rolesTxt(n.roles || []) + ': ' + t('tk_' + n.k);
  return `<button class="n-jc ${on ? 'on' : ''} ${lateOf(P, n) ? 'late' : ''}" data-a="nPick" data-v="${P.id}" aria-pressed="${on}"><span class="n-jh"><b>${esc(projTitle(P))}</b>${n ? tagShort(n, P) : done ? `<span class="n-tg ok">${ic('ok')}${t('tb_finished')}</span>` : ''}</span><small>${esc(who)}</small>${isMkt(P) && !P.done ? '' : oneBar(jobPct(P), tm, t('tb_job', { p: jobPct(P) }))}</button>`;
}
function sidePanel(P, n) {
  const u = App.me, mine = needs(P).filter(x => isMine(x, u) && !x.info), who = needRole(P, n), ms = seeF(u, 'money') ? moneySum(P) : null, sop = ['installing', 'install_fix', 'qc_final'].includes(P.stage) ? Object.keys(P.sop).length : -1, days = daysSince(P.since); App.tasks = mine;
  const pic = [...P.evidence].reverse().map(id => S.evidence[id]).find(e => e && e.kind === 'photo');
  const k = (l, v) => `<p class="n-kv"><span>${l}</span><b>${v}</b></p>`;
  return `<aside class="n-wr" aria-label="${esc(projTitle(P))}"><div class="n-wh">${floorSign(P.stage === 'lost' ? '–' : floorOf(P))}<span><h2>${esc(projTitle(P))}</h2><small>${esc([placeOf(P), jobNo(P)].filter(Boolean).join(', '))}</small></span></div>
    <div class="n-ws">${sop >= 0 ? `<figure class="n-wp" style="--pic:var(--p-s${clamp(sop, 0, 12)});--py:${SPOS[Math.min(sop, SPOS.length - 1)]}%"><figcaption>${t('n_step', { n: Math.min(sop + 1, SOP.length), m: SOP.length })}</figcaption></figure>` : pic ? `<button class="n-wp" data-a="openProjectTab" data-v="${P.id}|photos"><img data-m="${pic.m}" alt=""><span>${t('n_newest')}, ${fmtD(pic.t)}</span></button>` : ''}
    ${noLicBanner(P)}<div class="n-who">${faceNext(P, n, who, 46)}<span><small>${P.stage === 'lost' ? t('st_lost') : days ? t('n_waits_days', { n: days }) : t('what_next')}</small><b>${esc(nextLine(P))}</b></span></div>${n && timeTag(n, P) ? `<div class="n-tgs">${timeTag(n, P)}</div>` : ''}
    ${ms ? `<div class="n-wk">${k(t('n_money'), `${money(ms.paid)} <small>/ ${money(ms.total)}</small>`)}<span class="n-bar"><i style="width:${ms.total ? clamp(ms.paid / ms.total * 100) : 0}%"></i></span>${ms.next ? `<small>${t('cd_t_next', { m: money(ms.next.amount - ms.next.paid) })}</small>` : ''}</div>` : ''}
    ${sop >= 0 ? `<div class="n-wk">${k(t('n_steps'), sop + ' / ' + SOP.length)}${seg(sop, SOP.length)}</div>` : ''}
    <div class="n-w4">${[['photos', 'camera', 'tab_photos', P.evidence.filter(id => S.evidence[id] && S.evidence[id].kind === 'photo').length], ['docs', 'paper', 'tab_docs', ''], ['chat', 'chat', 'chat', '']].map(([a, i, l, c]) => `<button data-a="openProjectTab" data-v="${P.id}|${a}">${ic(i)}${t(l)}${c ? `<small>${c}</small>` : ''}</button>`).join('')}${canPhone(P) ? `<a href="tel:+91${esc(P.contact.phone)}">${ic('phone')}${t('n_call')}</a>` : ''}</div></div>
    <div class="n-wb1">${mine.length ? goBtn('data-a="openTask" data-v="0"', esc(t('tk_' + mine[0].k)), 'play') + `<button class="btn" data-a="openProject" data-v="${P.id}">${t('n_open_job')}</button>` : goBtn(`data-a="openProject" data-v="${P.id}"`, t('n_open_job'), 'right')}</div></aside>`;
}
ACT.nPick = v => { App.form.pj = v; const box = $('.n-wm'), y = box ? box.scrollTop : 0, xs = [...document.querySelectorAll('.n-wc')].map(e => e.scrollLeft); render(); if ($('.n-wm')) $('.n-wm').scrollTop = y; [...document.querySelectorAll('.n-wc')].forEach((e, i) => { e.scrollLeft = xs[i] || 0; }); const b = document.querySelector(`.n-jc[data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); };
const BOARD_ROLES = ['owner', 'admin', 'sales', 'finance', 'qc'];
{ const old = SCREENS.projects; SCREENS.projects = p => {
  if (!wide() || !BOARD_ROLES.includes(App.me.role)) return old(p);
  const { u, every, need, f, list, title, chip, is } = jobsNow(), open = every.filter(P => P.stage !== 'lost'), lost = list.filter(P => P.stage === 'lost'), by = [1, 2, 3, 4, 5, 6, 7].map(n => list.filter(P => P.stage !== 'lost' && floorOf(P) === n));
  const order = by.slice().reverse().flat(), all = order.concat(lost), sel = all.find(P => P.id === App.form.pj) || order.find(is.late) || all[0], at = sel && sel.stage !== 'lost' ? floorOf(sel) : 0, was = App.nCar && at ? App.nCar : at; App.nCar = at || App.nCar;
  const live = open.filter(P => !P.done), due = seeF(u, 'money') ? live.map(P => payDue(P)).filter(Boolean) : [], late = open.filter(is.late).length, kp = (v, l, c = '') => `<span class="n-k1 ${c}"><b>${v}</b><small>${l}</small></span>`;
  const head = `<label class="n-sr n-top1">${ic('search')}<input class="in" id="${fid('pq')}" data-f="pq" type="search" value="${esc(App.form.pq || '')}" placeholder="${esc(t('n_find'))}" aria-label="${esc(t('search'))}" autocomplete="off"></label><div class="tabs n-ch1 n-top2">${chip('all', 'all')}${chip('late', 'n_late')}${chip('mine', 'mine')}${chip('lost', 'st_lost')}</div>`;
  const cut = at ? 50 - (at - 3.965) / 8.27 * 100 : 100;
  return topBar(t(title), { row: true }).replace(/(<div class="n-tt">[\s\S]*?<\/div>)/, '$1' + head) + `<main class="n-wb"><div class="n-wl" data-sky="${sky()}" aria-hidden="true"><div class="n-bld"><i class="a"></i><i class="b" style="clip-path:inset(${cut.toFixed(2)}% 0 0 0)"></i>${at ? `<i class="c" data-to="${carTop(at)}" style="top:${carTop(was || at)}%;background-image:var(--p-car${FIG[needRole(sel, need.get(sel.id))] || 11})"></i>` : ''}</div></div>
    <div class="n-wm"><div class="n-kp">${kp(live.length, t('n_open_jobs'))}${kp(late, t('n_are_late'), late ? 'bad' : '')}${due.length ? kp(money(sum(due.map(d => d.amount))), t('n_to_come', { n: due.length }), 'ok') : ''}${['sales', 'admin', 'owner'].includes(u.role) ? `<button class="btn btn-p" data-a="addSite">➕ ${t('add_site')}</button>` : ''}</div>
    <ol class="n-wf">${[7, 6, 5, 4, 3, 2, 1].map(n => { const js = by[n - 1]; return `<li class="${n === at ? 'now' : ''}"><div class="n-wn"><b>${n}</b><span><strong>${floorName(n)}</strong><small>${t('n_jobs_n', { n: js.length })}</small></span></div><div class="n-wc" ${js.length > 2 ? 'tabindex="0"' : ''}>${js.map(P => floorCard(P, need.get(P.id), P === sel)).join('')}</div></li>`; }).join('')}</ol>
    ${f === 'lost' && lost.length ? `<div class="n-wlost">${lost.map(P => floorCard(P, null, P === sel)).join('')}</div>` : ''}${!all.length ? `<div class="card center">${t('nothing_here')}</div>` : ''}</div>${sel ? sidePanel(sel, need.get(sel.id)) : ''}</main>` + nav('projects');
}; }
{ const was = AFTER.projects; AFTER.projects = p => { if (was) was(p); const c = document.querySelector('.n-wl .c'); if (c) requestAnimationFrame(() => requestAnimationFrame(() => { c.style.top = c.dataset.to + '%'; })); const on = document.querySelector('.n-jc.on'), box = on && on.parentElement; if (box && on.offsetLeft + on.offsetWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - 8; }; }
