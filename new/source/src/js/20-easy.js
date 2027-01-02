/* ===================================================================
   The easy door: a new person gives a name and a number, the office calls, one link brings them in.
   Requests of this kind are version 3 (shortReq in the app): the office phone reads them in both looks.
   =================================================================== */
const e5 = p => { const d = phone10(p || ''); return d.slice(0, 5) + ' ' + d.slice(5); };
const aRow = (href, icon, title, sub, blank) => `<a class="n-row" href="${esc(href)}" ${blank ? 'target="_blank" rel="noopener"' : ''}><span class="n-ri">${icon}</span><span class="n-rt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${ic('chev', 'n-ch')}</a>`;
OPEN_PAGES.push('eSent'); HEAD.eSent = 'ok green'; HEAD.eSafe = 'helmet orange'; HEAD.eCount = 'team teal';
/* the number that everybody may see: "office" in server.json, or the office's own rule on phones of the company. Without one the WhatsApp buttons stay away */
const eOffice = () => [App.set.pubOffice, S.config.officeNumber].map(x => phone10(x || '')).find(x => validPhone(x)) || '';
const eWa = txt => `https://wa.me/91${eOffice()}${txt ? '?text=' + encodeURIComponent(txt) : ''}`;

/* ---------- a person who wants a lift: name, number, area ---------- */
{ const old = SCREENS.door; SCREENS.door = p => {
  if (App.me || App.mode !== 'real' || p.kind !== 'cust' || p.old || !joinSrv()) return old(p);
  App.pageSay = `${t('n_e_c_t')} ${t('n_e_c_d')}`;
  return topBar(t('n_e_c_t'), { back: true, head: 'home teal', sub: t('n_e_c_d') }) + `<main class="wrap e-f">${formInp('eName', 'your_name', { mic: true, max: 40, big: true })}${formInp('ePhone', 'f_mobile', { type: 'tel', mode: 'numeric', big: true, max: 14 })}${formInp('eArea', 'n_e_area', { mic: true, max: 60, big: true })}<div id="ferr"></div>
    ${goBtn('data-a="eAsk" data-v="cust"', t('n_e_call'), 'phone', 'e-ok')}
    <div class="n-list e-l">${eOffice() ? aRow(eWa(), ob('chat'), t('n_e_wa'), '', 1) : ''}${row('data-a="eOld"', ob('lift'), t('n_e_have'), t('n_e_have_d'))}</div></main>`;
}; }
ACT.eOld = () => go('door', { kind: 'cust', old: 1 });
/* ---------- a person who wants work: name and number. A request of the long kind that the office sent back keeps its own form ---------- */
{ const old = SCREENS.joinReq; SCREENS.joinReq = p => {
  if (App.me || App.mode !== 'real' || !joinSrv() || App.form.rqPrev) return old(p); const r = p.role; App.pageSay = `${t('n_e_w_t')}. ${t('n_e_w_d')}`;
  return topBar(t('n_e_w_t'), { back: true, head: 'id teal', sub: t('n_e_w_d') }) + `<main class="wrap e-f"><div class="e-role">${face(r, 64)}<b>${t('jr_' + r)}</b></div>${formInp('eName', 'your_name', { mic: true, max: 40, big: true })}${formInp('ePhone', 'f_mobile', { type: 'tel', mode: 'numeric', big: true, max: 14 })}<div id="ferr"></div>
    ${goBtn(`data-a="eAsk" data-v="${r}"`, t('n_e_w_send'), 'send', 'e-ok')}</main>`;
}; }
ACT.eAsk = async v => {
  if (App.eBusy) return; const f = App.form, name = (f.eName || '').trim(), cust = v === 'cust', miss = !name ? 'eName' : !validPhone(f.ePhone || '') ? 'ePhone' : cust && !(f.eArea || '').trim() ? 'eArea' : '';
  /* the box that is missing is shown and named, never only "Please fill this" */
  if (miss) { const el = document.getElementById(fid(miss)); document.querySelectorAll('.e-f .in').forEach(x => x.classList.toggle('e-bad', x === el)); $('#ferr').innerHTML = `<div class="err" role="alert">${t(miss === 'ePhone' ? 'n_e_m_phone' : miss === 'eName' ? 'n_e_m_name' : 'n_e_m_area')}</div>`; if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } return; }
  const was = App.set.eSent, o = { kind: cust ? 'enq' : 'join', rid: 'R' + rid(8), name: name.slice(0, 40), phone: phone10(f.ePhone) }, area = (f.eArea || '').trim().slice(0, 60);
  if (cust) { o.area = area; if (REF_RE.test(App.set.ref || '')) o.ref = App.set.ref; } else o.role = v;
  /* a corrected number takes the place of the wrong one in the office */
  if (f.ePrev && was && was.rid === f.ePrev && was.cust === cust) o.prev = was.rid;
  App.eBusy = true; const b = $('.e-f .n-go'); if (b) b.setAttribute('aria-busy', 'true'); let ok = false; try { ok = await shortSend(o); } finally { App.eBusy = false; if (b) b.removeAttribute('aria-busy'); }
  if (!ok) { const e = $('#ferr'); if (e) e.innerHTML = `<div class="err" role="alert">${t('n_e_fail')}</div>`; return; }
  App.set.eSent = { rid: o.rid, name: o.name, phone: o.phone, cust, role: v, area, t: nowISO() }; await saveSettings(); App.form = {}; go('eSent', {}, { replace: true });
};
/* when the office calls: today until 4 in the afternoon, otherwise before noon on the next working day (time of the company) */
function eWhen(iso) {
  const at = new Date(iso || nowISO()).getTime(), h = new Date(at + 19800000).getUTCHours(), day = coDay(at), off = d => offDay(d, new Set(String(S.config.holidays || '').split(/[,\s]+/))), next = d => coDay(new Date(d + 'T06:30:00Z').getTime() + 864e5);
  if (!off(day) && h < 16) return day === safeDay() ? t('n_e_when') : ''; let d = next(day), n = 1; while (off(d) && n < 8) { d = next(d); n++; }
  return d < safeDay() ? '' : d === safeDay() ? t('n_e_when_n') : d === next(safeDay()) ? t('n_e_when_t') : t('n_e_when_d', { d: fmtD(d) });
}
/* ---------- what happens now, in plain words; the page may be closed ---------- */
SCREENS.eSent = () => {
  const s = App.set.eSent; if (!s) return SCREENS.gate(); const n = esc(firstName(s.name)), step = (i, a, b) => `<div class="e-st"><span class="n-ri">${ob(i)}</span><p><b>${a}</b>${b ? `<small>${b}</small>` : ''}</p></div>`;
  App.pageSay = `${t('n_e_ty', { n: s.name })}. ${t(s.cust ? 'n_e_c1' : 'n_e_w1', { p: s.phone })}. ${eWhen(s.t)}`;
  return topBar(t('n_e_ty', { n }), { head: 'ok green', sub: t('n_e_got') }) + `<main class="wrap"><section class="card e-now">${step('call', t(s.cust ? 'n_e_c1' : 'n_e_w1', { p: `<span class="e-nb">${e5(s.phone)}</span>` }), eWhen(s.t))}${s.cust ? step('home', t('n_e_c2'), t('n_e_c2d')) : step('chat', t('n_e_w2'), t('n_e_w2d'))}<button class="n-lnk e-ch" data-a="eChange">${t('n_e_chg')}</button></section>
    ${eOffice() ? `<a class="n-go n-wa" href="${esc(eWa(t(s.cust ? 'n_e_hi_c' : 'n_e_hi_w', { n: s.name, a: s.area || '' }).trim()))}" target="_blank" rel="noopener"><span>${t('n_e_hi')}<small>${t('n_e_hid')}</small></span><i class="n-rg">${ic('send')}</i></a>` : ''}
    <div class="okbox n-ok">${ic('ok')}<b>${t('n_e_close')}</b></div><button class="n-lnk e-ch" data-a="eGate">${t('n_e_first')}</button></main>`;
};
ACT.eGate = () => go('gate', {}, { replace: true });
ACT.eChange = () => { const s = App.set.eSent; App.form = { eName: s.name, ePhone: s.phone, eArea: s.area || '', ePrev: s.rid }; go(s.cust ? 'door' : 'joinReq', s.cust ? { kind: 'cust' } : { role: s.role }); };
/* a person who comes back sees that the request is with the office, and does not send it twice */
{ const old = SCREENS.gate; SCREENS.gate = () => { const h = old(), s = App.set.eSent; return !s || App.mode !== 'real' || Object.values(S.users).some(x => x.pin) || daysSince(s.t) > 14 ? h : h.replace('<div class="n-flr">', () => `<div class="n-flr"><button class="n-row e-back" data-a="nav" data-v="eSent"><span class="n-ri">${ob('ok')}</span><span class="n-rt"><b>${t('n_e_have_it')}</b><small>${t(s.cust ? 'n_e_c1' : 'n_e_w1', { p: e5(s.phone) })}</small></span>${ic('chev', 'n-ch')}</button>`); }; }

/* ---------- the office: one card, one call, one yes ---------- */
const eWait = x => { const m = Math.max(1, Math.round((Date.now() - Date.parse(x.got || x.t)) / 6e4)); return m < 90 ? t('n_e_min', { n: m }) : m < 2880 ? t('n_e_hrs', { n: Math.round(m / 60) }) : t('n_waits_days', { n: Math.floor(m / 1440) }); };
const eReq = v => (App.joinReqs || []).find(y => y.rid === v && !jqStatus(y));
/* somebody who wants a lift comes first, then who waits longest */
const eOpen = u => jqWho(u) ? (App.joinReqs || []).filter(x => x.short && !jqStatus(x)).sort((a, b) => (b.kind === 'enq') - (a.kind === 'enq') || Date.parse(a.got || a.t) - Date.parse(b.got || b.t)) : [];
const eCard = x => { const c = x.kind === 'enq', late = Date.now() - Date.parse(x.got || x.t) > 4 * 36e5; return `<section class="n-now hot e-ask"><div class="n-nb"><p class="n-ct">${ic('bell')}${t(c ? 'n_e_new_c' : 'n_e_new_w')}<span class="n-tg ${late ? 'bad' : 'warn'}">${eWait(x)}</span></p>
    <button class="e-who" data-a="jqOpen" data-v="${x.rid}">${c ? `<span class="n-ri e-big">${ob('home')}</span>` : face(x.role, 76)}<span><b class="e-nm">${esc(x.name)}</b><small>${[c ? esc(x.address) : t('jr_' + x.role), x.times > 1 ? t('n_e_times', { n: x.times }) : ''].filter(Boolean).join('. ')}</small></span></button>
    <a class="n-go ${x.called ? 'e-calm' : ''}" data-a="eCall" data-v="${x.rid}" href="tel:+91${esc(x.phone)}"><span>${t('n_e_callp', { p: e5(x.phone) })}${x.called ? `<small>${t('n_e_called', { t: fmtD(x.called, true) })}</small>` : ''}</span><i class="n-rg">${ic('phone')}</i></a>
    <div class="e-yn"><button class="btn btn-ok" data-a="${c ? 'eVisit' : 'eYes'}" data-v="${x.rid}">${ic(c ? 'cal' : 'send')} ${t(c ? 'n_e_visit' : 'n_e_yes')}</button><button class="btn" data-a="eNot" data-v="${x.rid}">${t('no')}</button></div></div></section>`; };
const E_CARDS = 3;
/* who has a card on the first page is not named a second time in the list of waiting people */
{ const old = askRows; askRows = u => { const on = App.route && App.route.name === 'home' ? eOpen(u).slice(0, E_CARDS) : []; if (!on.length) return old(u); const keep = App.joinReqs; App.joinReqs = keep.filter(x => !on.includes(x)); try { return old(u); } finally { App.joinReqs = keep; } }; }
const bellCard = () => `<section class="n-now e-bell"><div class="n-nb"><div class="e-who"><span class="n-ri e-big">${ob('bell')}</span><span><b class="e-nm">${t('n_e_b_t')}</b><small>${t('n_e_b_d')}</small></span></div>${goBtn('data-a="ntfAllow"', t('n_e_bell'), 'bell')}</div></section>`;
{ const old = SCREENS.home; SCREENS.home = () => { const u = App.me, h = old(); if (!u || !['owner', 'admin'].includes(u.role)) return h; const all = eOpen(u).slice(0, E_CARDS).map(eCard), bell = App.mode === 'real' && officeOn() && jqWho(u) && Notify.perm() === 'default' ? bellCard() : '';
  return all.length || bell ? h.replace('<main class="wrap n-home">', () => '<main class="wrap n-home">' + all.slice(0, 1).join('') + bell + all.slice(1).join('')) : h; }; }
ACT.eCall = v => { const x = eReq(v); if (!x) return; x.called = nowISO(); jqSave(); setTimeout(() => { if (App.route.name === 'home') render(); }, 800); };
/* no: one touch says why, so that nothing has to be typed */
ACT.eNot = v => { const x = eReq(v); if (x) sheet(`<h2 style="margin-top:0">${t('n_e_no_t', { n: esc(x.name) })}</h2><div class="stack">${[1, 2, 3, 4].map(i => `<button class="btn btn-big" data-a="eNotGo" data-v="${v}|${i}">${t('n_e_no' + i)}</button>`).join('')}</div>`); };
ACT.eNotGo = async v => { const [r, i] = v.split('|'); if (!eReq(r) || !/^[1-4]$/.test(i)) return; const a = await perform('JOIN_DECIDED', null, { rid: r, ok: false, note: t('n_e_no' + i) }); if (a.ok) { closeSheet(); render(); toast(t('saved_item')); } };
/* a customer: the day of the visit in one touch. It becomes an enquiry that Sales sees too */
ACT.eVisit = v => { const x = eReq(v); if (!x) return; const d = [0, 1, 2, 3].map(n => coDay(Date.now() + n * 864e5)); sheet(`<h2 style="margin-top:0">${t('n_e_v_t')}</h2><p class="muted">${esc(x.name)}${x.address ? ', ' + esc(x.address) : ''}</p><div class="stack">${d.map((k, i) => `<button class="btn btn-big" data-a="eVisitGo" data-v="${v}|${k}">${i < 2 ? t(i ? 'd_tomorrow' : 'n_today') + ', ' : ''}${fmtD(k)}</button>`).join('')}<button class="btn" data-a="eVisitGo" data-v="${v}|">${t('n_e_v_no')}</button></div>`); };
ACT.eVisitGo = async v => { const [r, d] = v.split('|'), x = eReq(r); if (!x) return; if (!x.called) { x.called = nowISO(); await jqSave(); } const a = await shortYes(x, { note: /^\d{4}-\d\d-\d\d$/.test(d) ? 'Visit: ' + d : '' }); if (!a.ok) { toast(errText(a.err), true); return; } closeSheet(); render(); toast(t(d ? 'n_e_v_ok' : 'sh_enq_done')); };
/* an enquiry with a day is a visit: it says so wherever it is listed */
const eDay = n => n && n.k === 'new_enquiry' && ((/Visit: (\d{4}-\d\d-\d\d)/.exec((S.enquiries[n.eid] || {}).note || '') || [])[1] || '');
{ const old = workName; workName = (n, P) => { const d = eDay(n); return d ? t('n_e_vis', { n: S.enquiries[n.eid].name, d: fmtD(d) }) : old(n, P); }; }
{ const old = taskInfo; taskInfo = n => eDay(n) ? S.enquiries[n.eid].address || '' : old(n); }
{ const old = SCREENS.enquiries; SCREENS.enquiries = p => old(p).replace(/Visit: (\d{4}-\d\d-\d\d)/g, (m, d) => `<b>${t('n_e_vis_d', { d: fmtD(d) })}</b>`); }
/* yes: the person is made, and their one WhatsApp link is ready at once */
ACT.eYes = async v => { const x = eReq(v); if (!x || App.eBusy) return; App.eBusy = true; try { const r = await shortYes(x); if (!r.ok) { toast(errText(r.err), true); return; } if (!x.called) { x.called = nowISO(); await jqSave(); } render(); eLink(r.uid, x.phone); } finally { App.eBusy = false; } };
/* companies have no number in a profile: the number they gave is used */
const eLink = (uid, ph) => { ACT.nLink(uid); if (App.nl && App.nl.st === 'ask' && officeOn() && validPhone(ph || '')) { App.form.nlPhone = ph; ACT.nLinkMake(); } };
/* the full page of a request (another role, a written reason) ends at the same link */
{ const old = ACT.jqOk; ACT.jqOk = async v => { const x = eReq(v), code = ACT.codeFor; if (!x || !x.short) return old(v); ACT.codeFor = uid => eLink(uid, x.phone); try { await old(v); } finally { ACT.codeFor = code; } }; }

/* ---------- inside with the PIN typed once: it is shown, and one touch agrees and opens ---------- */
ACT.eIn = async () => { const j = App.nw; if (!j || j.st !== 'ready') return; const show = j.show !== undefined; App.set.permsSeen = Object.assign({}, App.set.permsSeen, { [App.mode + j.uid]: true }); await ownPin(); if (!show && App.me && App.mode === 'real') { await perform('PRIVACY_ACCEPTED', null, { v: PRIVACY_V }, { quiet: true }); render(); } };
ACT.ePinNo = () => { Object.assign(App.nw, { st: 'pin1', pin1: '', err: '' }); render(); };
/* an old link: one button asks the office for a new one */
{ const old = SCREENS.njoin; SCREENS.njoin = () => { const j = App.nw, h = old(); if (!j || j.st !== 'gone') return h; const say = h.replace(/<h1>[\s\S]*?<\/h1>/, () => `<h1>${t('n_e_g_t')}</h1><p>${t('n_e_g_d')}</p>`); App.pageSay = `${t('n_e_g_t')}. ${t('n_e_g_d')}`;
  return eOffice() ? say.replace(/<button[^>]*data-a="nJnGate"[\s\S]*?<\/button>/, () => `<a class="n-go n-wa" href="${esc(eWa(t('n_e_g_m')))}" target="_blank" rel="noopener"><span>${t('n_e_g_b')}</span><i class="n-rg">${ic('send')}</i></a>`) : say; }; }

/* ---------- the first day: no school before work ---------- */
const E_ONB = ['onb_profile', 'sign_contract', 'training'];
/* lessons and papers never stand before a real job; the office is not asked to check papers of a person who is not inside yet */
{ const old = myTasks; myTasks = u => { const all = old(u), out = new Set(['owner', 'admin'].includes(u.role) ? neverCame().map(x => x.uid) : []), l = all.filter(n => n.pid || !(n.uid && out.has(n.uid))); return l.filter(n => !E_ONB.includes(n.k)).concat(l.filter(n => E_ONB.includes(n.k))); }; }
const eSafeOn = u => !!((App.set.eSafe || {})[u.uid]), ePapers = u => (S.workers[u.uid] || {}).papers || {};
{ const old = SCREENS.home; SCREENS.home = () => {
  const u = App.me; if (!u || App.mode !== 'real' || !['tech', 'qc'].includes(u.role) || visibleProjects(u).length) return old();
  const all = myTasks(u); if (all.some(n => !E_ONB.includes(n.k))) return old();
  const w = ePapers(u), got = { face: w.face, id: w.id, safe: eSafeOn(u) }, n = Object.values(got).filter(Boolean).length, end = (k, s) => got[k] ? `<span class="n-tg ok">${ic('ok')}${t('n_e_done')}</span>` : `<span class="n-tg act">${s}</span>`;
  App.tasks = all; App.pageSay = `${t('n_e_r_t')}. ${t('n_e_r_d')}`;
  return topBar(t('n_today'), { scene: sceneTop(u, t('n_e_r_l')) }) + `<main class="wrap n-home"><section class="n-now n-calm e-calm1"><div class="n-nb">${obBig('bell', 'n-xl')}<h2>${t('n_e_r_t')}</h2><p>${t({ granted: 'n_e_r_d', default: 'n_e_r_d0' }[Notify.perm()] || 'n_e_r_dn')}</p>${Notify.perm() === 'default' ? goBtn('data-a="ntfAllow"', t('n_e_bell'), 'bell') : ''}</div></section>
    <h2 class="sec">${t('n_e_two')}<small>${n} / 3</small></h2><div class="n-list">${row('data-a="ePaper" data-v="face"', ob('person'), t('n_e_r1'), t('n_e_r1d'), end('face', t('n_e_s10')))}${row('data-a="ePaper" data-v="id"', ob('id'), t('n_e_r2'), t('n_e_r2d'), end('id', t('n_e_s20')))}${row('data-a="nav" data-v="eSafe"', ob('helmet'), t('n_e_r3'), t('n_e_r3d'), end('safe', t('n_e_m1')))}</div>
    ${all.length ? fold('elater', t('n_e_later'), `<div class="n-list">${all.map((x, i) => row(`data-a="openTask" data-v="${i}"`, TASK_ICON[x.k] || '▶', esc(workName(x)), esc(x.k === 'training' ? taskInfo(x) : ''))).join('')}</div>`, { icon: "🎓", sub: t("n_e_later_d") }) : ""}</main>` + nav("home");
}; }
/* the person's own photo and ID: made small, a record of its own that goes to the office and to nobody else */
ACT.ePaper = async k => {
  if (!['face', 'id'].includes(k)) return; const m = await Cam.open({ label: t(k === 'face' ? 'n_e_r1' : 'n_e_r2'), tag: 'paper_' + k, front: k === 'face' }); if (!m) { render(); return; }
  const r = await perform('WORKER_PAPER', null, { uid: App.me.uid, k, ev: [m] }); if (r.ok) toast(t('n_e_p_ok')); render();
};
SCREENS.eSafe = () => { App.pageSay = [1, 2, 3].map(i => t('n_e_sf' + i) + '. ' + t('n_e_sf' + i + 'd')).join('. ') + '. ' + t('n_e_sf4'); return topBar(t('n_e_r3'), { back: true, head: 'helmet orange' }) + `<main class="wrap"><div class="e-sf">${[['helmet', 1], ['barrier', 2], ['power', 3]].map(([i, k]) => `<section class="card"><span>${obBig(i)}</span><p><b>${t('n_e_sf' + k)}</b>${t('n_e_sf' + k + 'd')}</p></section>`).join('')}</div><div class="err e-stop">${ic('stop')}<b>${t('n_e_sf4')}</b></div></main><div class="foot"><div class="foot-in">${goBtn('data-a="eSafeOk"', t('n_e_und'), 'ok')}</div></div>`; };
/* the three pictures come before the first time on a site, once */
const SITE_FIRST = ['site_checkin', 'safety_check', 'arrival', 'install'];
{ const old = openTask; openTask = function (n) { if (n && App.me && App.mode === 'real' && App.me.role === 'tech' && SITE_FIRST.includes(n.k) && !eSafeOn(App.me)) { App.eNext = n; go('eSafe'); return; } return old.apply(this, arguments); }; }
ACT.eSafeOk = async () => { App.set.eSafe = Object.assign({}, App.set.eSafe, { [App.me.uid]: nowISO() }); await saveSettings(); const n = App.eNext; App.eNext = null; go('home', {}, { replace: true }); if (n) openTask(n); };
/* a lesson is offered at the step where it helps */
{ const old = stepsPage; stepsPage = P => { const h = old(P), u = App.me, w = S.workers[u.uid] || { training: {} }; if (u.role !== 'tech' || App.mode !== 'real' || P.tech !== u.uid) return h; const m = ['safety', 'install'].find(k => modulesFor(u.role).includes(k) && !trainOk(w, k)); return m ? h.replace(/<h2 class="sec">/, x => `<div class="n-list e-les">${row(`data-a="wizOpen" data-v="train||module|${m}"`, ob('cap'), t('tr_' + m + '_t'), t('n_e_les'))}</div>${x}`) : h; }; }

/* ---------- the agreement: five plain lines first, the full text under them. The full text is what counts, and the office sees it open with the note for its lawyer ---------- */
{ const old = contractText; contractText = () => `<h2>📝 ${t('ct_title')}</h2><ul class="e-five">${[['wallet', 1], ['ok', 2], ['helmet', 3], ['lock', 4], ['chat', 5]].map(([i, k]) => `<li><span class="n-ri">${ob(i)}</span><span>${t('n_ct' + k)}</span></li>`).join('')}</ul><details class="e-full"${App.me && ['owner', 'admin'].includes(App.me.role) ? ' open' : ''}><summary>${t('n_ct_full')}</summary>${old().replace(/<h2>[\s\S]*?<\/h2>/, '')}</details>`; }
addEventListener('beforeprint', () => document.querySelectorAll('details.e-full').forEach(d => { d.open = true; }));

/* ---------- people on the way in ---------- */
{ const old = joinBoard; joinBoard = u => { const h = old(u), sent = App.set.nSent || {}, ps = h ? neverCame().filter(x => sent[x.uid]) : []; if (!ps.length) return h; const rest = neverCame().filter(x => !sent[x.uid]);
  return `<h2 class="sec">${t('n_e_way')}</h2><div class="n-list">${ps.slice(0, 3).map(x => `<button class="n-row" data-a="nLink" data-v="${x.uid}">${face(x.role, 54, x.uid, x.name)}<span class="n-rt"><b>${esc(x.name)}</b><small>${t('n_e_way_d', { d: fmtD(sent[x.uid], true) })}</small></span><span class="n-tg act">${ic('send')}${t('n_e_f_again')}</span></button>`).join('')}</div>` + (rest.length ? `<h2 class="sec">${t('n_never', { n: rest.length })}</h2><div class="n-list">${rest.slice(0, 3).map(x => `<button class="n-row" data-a="nLink" data-v="${x.uid}">${face(x.role, 54, x.uid, x.name)}<span class="n-rt"><b>${esc(x.name)}</b><small>${t('r_' + x.role)}</small></span><span class="n-tg act">${ic('send')}${t('n_send_link')}</span></button>`).join('')}</div>` : '') + (ps.length > 3 || rest.length > 3 ? `<button class="btn n-all" data-a="nav" data-v="njoiners">${t('n_see_all', { n: ps.length + rest.length })}${ic('chev')}</button>` : ''); }; }

/* ---------- where new people stop: the last 30 days, counted on this office phone ---------- */
function eFunnel() {
  const from = Date.now() - 30 * 864e5, all = (App.joinReqs || []).filter(x => x.st !== 'replaced' && Date.parse(x.got || x.t) >= from), d = x => S.joins[x.rid], yes = x => !!(d(x) && d(x).ok), called = x => !!(x.called || d(x));
  const w = all.filter(x => x.kind !== 'enq'), c = all.filter(x => x.kind === 'enq'), who = x => yes(x) && S.users[d(x).uid], inn = w.filter(x => who(x) && isIn(who(x))), ids = new Set(inn.map(x => d(x).uid)), worked = new Set(EVENTS.filter(e => e.pid && ids.has(e.by)).map(e => e.by));
  const job = x => { const e = S.enquiries[x.rid]; return e ? !!e.pid : yes(x) && !!(S.users[d(x).uid] || {}).projectId; };
  return { w: [['n_e_f1', w.length, 'bell'], ['n_e_f2', w.filter(called).length, 'call'], ['n_e_f3', w.filter(yes).length, 'ok'], ['n_e_f4', inn.length, 'door'], ['n_e_f5', worked.size, 'trophy']], c: [['n_e_f1', c.length, 'bell'], ['n_e_f2', c.filter(called).length, 'call'], ['n_e_f6', c.filter(yes).length, 'home'], ['n_e_f7', c.filter(job).length, 'lift']],
    wait: all.filter(x => !jqStatus(x) && !called(x)), stop: w.filter(x => who(x) && who(x).active && !isIn(who(x))).map(x => [who(x), (App.set.nSent || {})[d(x).uid]]) };
}
SCREENS.eCount = () => {
  if (!App.me || !['owner', 'admin'].includes(App.me.role)) return SCREENS.home();
  if (officeOn() && !App.phonesAsked) { App.phonesAsked = true; Sync.phones().then(() => { if (App.route.name === 'eCount') render(); }); }
  const F = eFunnel(), tower = (title, l) => `<h2 class="sec">${title}</h2><section class="card e-fl">${l.map(([k, v, i], n) => `<div><b class="e-n">${n + 1}</b><span class="n-ri">${ob(i)}</span><p><b>${t(k)}</b><i style="--w:${Math.round(v / Math.max(1, l[0][1]) * 100)}%"></i></p><strong>${v}</strong></div>`).reverse().join('')}</section>`;
  App.pageSay = `${t('n_e_f_t')}. ${t('n_e_f_w')}: ${F.w.map(([k, v]) => t(k) + ' ' + v).join(', ')}. ${t('n_e_f_c')}: ${F.c.map(([k, v]) => t(k) + ' ' + v).join(', ')}`;
  return topBar(t('n_e_f_t'), { back: true, head: 'team teal', sub: t('n_e_f_d') }) + `<main class="wrap">${F.wait.length || F.stop.length ? `<h2 class="sec">${t('n_e_f_s')}</h2><div class="n-list">${F.wait.slice(0, 5).map(x => row(`data-a="jqOpen" data-v="${x.rid}"`, x.kind === 'enq' ? ob('home') : face(x.role, 52), esc(x.name), t('n_e_f_s0'), `<span class="n-tg bad">${eWait(x)}</span>`)).join('')}${F.stop.slice(0, 5).map(([x, s]) => row(`data-a="nLink" data-v="${x.uid}"`, face(x.role, 52, x.uid, x.name), esc(x.name), s ? t('n_e_way_d', { d: fmtD(s, true) }) : t('n_e_f_s2'), `<span class="n-tg act">${ic('send')}${t(s ? 'n_e_f_again' : 'n_send_link')}</span>`)).join('')}</div>` : ''}
    ${tower(t('n_e_f_w'), F.w)}${tower(t('n_e_f_c'), F.c)}<p class="small muted">${t('n_e_f_note')}</p></main>` + nav('me');
};
