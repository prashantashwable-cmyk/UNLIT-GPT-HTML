/* ===================================================================
   The first page, the names, the PIN and "Me"
   =================================================================== */
const LOGO2 = `<span class="n-lg" aria-hidden="true">${ic('lift')}</span>`;
const oldGate = SCREENS.gate;
SCREENS.gate = () => {
  const tp = document.createElement('template'); tp.innerHTML = oldGate(); const m = tp.content.querySelector('main'), pick = q => { const e = m.querySelector(q); return e ? e.outerHTML : ''; };
  /* notices of the old page stay: go on as, my request, stopped account, storage */
  const last = App.set.lastUser && S.users[App.set.lastUser] && S.users[App.set.lastUser].active ? S.users[App.set.lastUser] : null, note = [...m.querySelectorAll('[data-v="myReq"],.note,.err,.warnbox')].filter(e => !e.parentElement.closest('.note,.err,.warnbox')).map(e => e.outerHTML).join('');
  const small = [...m.querySelectorAll('.row.wrapw:last-of-type .btn-sm, .row.wrapw .btn-sm')].filter((e, i, a) => a.indexOf(e) === i && !/^(setLang|sayPage|lang)/.test(e.dataset.a || '')).map(e => e.outerHTML).join('');
  const door = (k, who, l) => `<button class="door n-dr" data-a="door" data-v="${k}"><i class="n-dw" style="background-image:var(--p-p_${who})" aria-hidden="true"></i>${leaves}<span class="n-dp"><b>${t(l)}</b><small>${t('n_' + l)}</small></span></button>`;
  return `<main class="n-lob"><div class="n-lbt"><div class="n-lng" role="group" aria-label="${t('language')}">${[['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']].map(([k, l]) => `<button class="${LANG === k ? 'on' : ''}" data-a="setLang" data-v="${k}" aria-pressed="${LANG === k}" lang="${k}">${l}</button>`).join('')}</div><button class="n-ls" data-a="sayPage">${ic('sound')}${t('listen')}</button></div>
    <div class="n-sgn"><h1>${esc(S.org ? S.org.name : 'ALL INDIA ELEVATORS COMPANY')}</h1></div>
    <div class="n-drs">${door('cust', 'custf', 'door_cust')}${door('join', 'field', 'door_join')}${door('staff', 'tech', 'door_staff')}</div>
    <div class="n-flr">${last ? goBtn(`data-a="loginUser" data-v="${last.uid}"`, `<small>${t('n_go_on')}</small>${esc(last.name)}`, 'lock') : `<p class="n-ask"><b>${t('n_who')}</b>${t('n_one_door')}</p>`}${note}<details class="n-oth"><summary>${ic('list')}${t('n_other')}</summary><div class="row wrapw">${small}</div></details></div></main>`;
};

SCREENS.login = () => {
  const any = Object.values(S.users).some(u => u.pin), users = Object.values(S.users).filter(u => u.active && (u.pin || !any)).sort((a, b) => (b.uid === App.set.lastUser) - (a.uid === App.set.lastUser) || String(a.name).localeCompare(String(b.name)));
  App.pageSay = t('who_are_you'); const q = (App.form.uq || '').toLowerCase(), list = users.filter(u => !q || u.name.toLowerCase().includes(q));
  return topBar(S.org ? S.org.name : 'AIEC', {}) + `<main class="wrap"><p class="say">${t('who_are_you')}</p>
    ${users.length > 8 ? `<label class="n-sr">${ic('search')}<input class="in" id="${fid('uq')}" data-f="uq" type="search" value="${esc(App.form.uq || '')}" placeholder="${esc(t('n_your_name'))}" aria-label="${esc(t('search'))}" autocomplete="off"></label>` : ''}
    <div class="n-list">${list.map(u => `<button class="n-row tile1" data-a="loginUser" data-v="${u.uid}">${face(u.role, 58, u.uid, u.name)}<span class="n-rt"><b>${esc(u.name)}</b><small>${t('r_' + u.role)}</small></span>${ic('chev', 'n-ch')}</button>`).join('')}</div>
    <div style="height:14px"></div>${App.mode === 'practice' ? `<div class="note">${t('practice_pin')}</div><button class="btn" data-a="exitPractice">🚪 ${t('exit_practice')}</button>` : `<button class="btn" data-a="practice">🎓 ${t('setup_practice')}</button>`}
    <p class="small muted center">${t('role_note')}</p></main>`;
};
{ const old = SCREENS.pin; SCREENS.pin = p => { const u = S.users[p.uid], h = old(p); return u ? h.replace(/<main class="wrap center">\s*<div class="big-i">[\s\S]*?<\/div>\s*<h2[^>]*>[\s\S]*?<\/h2>\s*<p class="muted">[\s\S]*?<\/p>/, () => hallTop(u, { cls: 'open' }) + '<main class="wrap center n-pnm">').replace(/<p class="say">🔢 [^<]*<\/p>/, '').replace('<div class="dots"', () => (App.mode === 'practice' ? `<p class="n-tg n-ppin">${ic('cap')}${t('practice_pin')}</p>` : '') + '<div class="dots"') : h; }; }

/* the current app stays one folder up: the same phone, the same saved work */
const OLD_LOOK = /^https?:$/.test(location.protocol) && /\/new\/[^/]*$/.test(location.pathname) ? '../AIEC-Elevator-OS.html' : '';
let oldV = 0;
/* ---------- Me: who I am, how the screen looks, help ---------- */
{ const old = SCREENS.me; SCREENS.me = p => {
  const u = App.me, h = old(p), tp = document.createElement('template'); tp.innerHTML = h; const hero = tp.content.querySelector('main .hero'); if (!hero) return h;
  const g = gradeOf(u.uid), st = starsOf(u.uid), co = companyOf(u.uid), th = App.set.theme || 'auto', now = document.documentElement.dataset.theme, lab = { contrast: 'n_lk_sun', light: 'n_lk_norm', dark: 'n_lk_dark', color: 'n_lk_col' };
  hero.outerHTML = `<section class="n-idc"><div class="n-idt"><i></i><b>AIEC</b><small>ALL INDIA ELEVATORS COMPANY</small></div><div class="n-me"><button class="n-idf" data-a="nFaces" aria-label="${esc(t('n_pic'))}">${face(u.role, 108, u.uid, u.name)}<span>${ic('pencil')}</span></button><div class="grow"><h2>${esc(u.role === 'owner' ? (u.realName || (typeof APP_OWNER === 'string' ? APP_OWNER : u.name)) : u.name)}</h2><p>${t('r_' + u.role)}${co ? ', ' + esc(userName(co)) : ''}</p>${g || st.count ? `<p>${g ? `<span class="chip c-info">${GRADE_ICON[g]} ${t('gr_' + g)}</span> ` : ''}${st.count ? `<span class="chip c-warn">⭐ ${starTxt(st.fair)}</span>` : ''}</p>` : ''}</div></div></section>
    <section class="card n-set"><h3>${t('language')}</h3><div class="n-3b">${[['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']].map(([k, l]) => `<button class="${LANG === k ? 'on' : ''}" data-a="setLang" data-v="${k}" aria-pressed="${LANG === k}" lang="${k}">${l}</button>`).join('')}</div>
    <h3>${t('n_look')}</h3><div class="n-3b n-4b">${[['contrast', 'sun'], ['light', 'halfsun'], ['color', 'palette'], ['dark', 'moon']].map(([k, i]) => `<button class="${now === k ? 'on' : ''}" data-a="setTheme" data-v="${k}" aria-pressed="${now === k}">${ic(i)}${t(lab[k])}</button>`).join('')}</div>${th !== 'auto' ? `<button class="btn btn-sm" data-a="setTheme" data-v="auto">${t('n_lk_auto')}</button>` : ''}
    <button class="n-sw" data-a="nRead" role="switch" aria-checked="${!!App.set.autoRead}">${ic('sound')}<span class="grow"><b>${t('n_read')}</b><small>${t('n_read_d')}</small></span><i></i></button>${OLD_LOOK ? `<a class="n-old" href="${OLD_LOOK}">${ic('undo')}<span class="grow"><b>${t('n_old_look')}</b><small>${t('n_old_look_d')}</small></span>${ic('chev')}</a>${oldV > APP_BUILD && ['owner', 'admin'].includes(u.role) ? `<p class="warnbox n-nwr">${t('n_newer', { n: oldV, m: APP_BUILD })}</p>` : ''}` : ''}</section>`;
  const lo = tp.content.querySelector('main [data-a="logoutAsk"],main [data-a="logout"]'); if (lo) lo.dataset.a = 'logoutAsk';
  return [...tp.content.childNodes].map(e => e.outerHTML || '').join('').replace('</main>', `${lo ? '' : `<button class="btn btn-bad" style="margin-top:14px" data-a="logoutAsk">🚪 ${t('logout')}</button>`}</main>`);
}; }
/* People & roles: the team first, everybody with their picture and by place of work; the tools of the office below */
const TEAM = [['n_pp_office', ['owner', 'admin', 'sales', 'finance', 'field']], ['n_pp_site', ['qc', 'tech']], ['n_pp_firm', ['supplier', 'partner']], ['n_pp_cust', ['customer']]];
const mateCard = x => `<button class="n-pcd${x.active ? '' : ' off'}" data-a="userOpen" data-v="${x.uid}"><i class="n-pfg n-w-${x.role in FIG ? x.role : 'admin'}" aria-hidden="true"><i style="background-image:var(--p-p_${faceOf(x.role, x.uid, x.name)})"></i></i><b>${esc(x.name)}</b><small>${t('r_' + x.role)}${x.projectId ? ', ' + esc(x.projectId) : ''}</small>${x.active ? '' : `<span class="chip c-bad">${t('blocked')}</span>`}</button>`;
SCREENS.users = () => {
  if (!['owner', 'admin'].includes(App.me.role)) return SCREENS.home();
  const all = Object.values(S.users), q = (App.form.pq || '').trim().toLowerCase(), hit = x => !q || (x.name + ' ' + t('r_' + x.role)).toLowerCase().includes(q), nj = pendingJoins().length;
  const tool = (v, i, l, n) => `<button class="n-tol" data-a="nav" data-v="${v}">${ob(i)}<b>${l}</b>${n ? `<span class="n-n">${n}</span>` : ''}</button>`, duty = (a, i, l, who, none) => row(`data-a="${a}"`, who ? face(S.users[who].role, 46, who, userName(who)) : ob(i), l, who ? esc(userName(who)) : none);
  const groups = TEAM.map(([l, rs]) => [l, all.filter(x => rs.includes(x.role) && hit(x)).sort((a, b) => rs.indexOf(a.role) - rs.indexOf(b.role) || !a.active - !b.active || a.name.localeCompare(b.name))]).filter(g => g[1].length);
  return topBar(t('users'), { back: true }) + `<main class="wrap">${goBtn('data-a="userAdd"', t('add_person'), 'plus')}
    ${all.length > 8 ? `<label class="n-sr">${ic('search')}<input class="in" id="${fid('pq')}" data-f="pq" type="search" value="${esc(App.form.pq || '')}" placeholder="${esc(t('n_pp_find'))}" aria-label="${esc(t('search'))}" autocomplete="off"></label>` : ''}
    ${groups.map(([l, xs]) => `<h2 class="sec">${t(l)}<small>${xs.length}</small></h2><div class="n-pgr">${xs.map(mateCard).join('')}</div>`).join('') || `<div class="card center">${t('n_pp_none')}</div>`}
    <h2 class="sec">${t('n_pp_new')}</h2><div class="n-tls">${tool('joins', 'id', t('jq_title'), nj)}${tool('joinlink', 'qr', t('join_link'))}${tool('paste', 'mail', t('paste_title'))}${tool('enquiries', 'call', t('enq_list'))}</div>
    <h2 class="sec">${t('n_pp_duty')}</h2><div class="n-list">${duty('stlPick', 'paper', t('stl_title'), statLead(), t('stl_none'))}${duty('svcPick', 'toolbox', t('svc_title'), svcLead(), t(hasQc() ? 'svc_none' : 'svc_none_admin'))}</div></main>` + nav('me');
};
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.f === 'pq' && App.route && App.route.name === 'users') rerenderKeep(e.target.id); });
/* the page of one person: the face instead of a sign */
{ const old = SCREENS.worker; SCREENS.worker = p => { const h = old(p), u = S.users[p && p.uid]; return u ? h.replace(/<div class="hero"><div class="row"><span style="[^"]*">[\s\S]*?<\/span>/, () => `<div class="hero"><div class="row">${face(u.role, 88, u.uid, u.name)}`) : h; }; }
/* a person chooses the picture that looks like them; it is kept on this phone and is no record */
ACT.nFaces = () => { const u = App.me, now = faceOf(u.role, u.uid, u.name); sheet(`<h2 style="margin-top:0">${t('n_pic')}</h2><div class="n-fcg">${HEADS.filter(h => h !== 'kid').map(h => `<button class="${h === now ? 'on' : ''}" data-a="nFace" data-v="${h}" aria-pressed="${h === now}" aria-label="${esc(t('n_pic'))} ${HEADS.indexOf(h) + 1}"><span class="n-fc n-r-${u.role in FIG ? u.role : 'admin'}" style="--s:72px;--i:${HEADS.indexOf(h)}"></span></button>`).join('')}</div>`); };
ACT.nFace = v => { App.set.nFace = Object.assign({}, App.set.nFace, { [App.me.uid]: v }); saveSettings(); closeSheet(); render(); };
ACT.nRead = () => { App.set.autoRead = !App.set.autoRead; App.set.guide = App.set.autoRead; saveSettings(); render(); if (App.set.autoRead) Voice.say(t('n_read_on')); else Voice.stop(); };
