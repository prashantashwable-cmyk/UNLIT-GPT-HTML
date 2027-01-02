/* ===================================================================
   Doing the work: one question per page, camera first, and a clear end
   =================================================================== */
const sopName = i => t('sop_' + SOP[i][0]);
/* what you get and who checks it, in one line; a tap shows the whole "Before you start" card */
function briefMini(n, u) {
  const P = S.projects[n.pid], pay = payCell(n, u), chk = RESP_KEYS.includes(n.k) ? checkerTxt(n.k, P) : '', late = n.overdue || (n.level || 0) >= 1;
  return pay || chk ? `<button class="n-2 n-bm brief" data-a="nBrief">${pay}${chk ? cell('n_checked_by', chk.split(' · ').pop(), chk.includes(' · ') ? chk.split(' · ')[0] : '') : ''}${ic('info')}</button>${late ? `<div class="n-tgs"><span class="n-tg bad">${ic('alarm')}${t('bs_late')}</span></div>` : ''}` : '';
}
ACT.nBrief = () => App.curTask && App.me && sheet(briefCard(App.curTask, App.me));

/* some forms write their question a second time above the boxes: once is enough */
const bare = s => String(s).replace(SIGN, '').replace(/\s+/g, ' ').trim();
const onceOnly = (body, say) => { const m = /^\s*<p class="say">([^<]*)<\/p>/.exec(body); return m && bare(m[1]) === bare(say) ? body.slice(m[0].length) : body; };
SCREENS.wiz = () => {
  if (!W) return null;
  const P = W.pid ? S.projects[W.pid] : null, steps = visSteps(); let i = steps.findIndex(s => s.id === W.sid); if (i < 0) { i = 0; W.sid = steps[0].id; }
  const st = steps[i], ctx = W.ctx, last = i === steps.length - 1, sayTxt = typeof st.say === 'function' ? st.say(ctx, P) : t(st.say);
  App.pageSay = sayTxt; App.pageHelp = sayTxt + (st.help ? ' ' + t(st.help) : '');
  const body = onceOnly(st.body(ctx, P), sayTxt), shots = (body.match(/class="btn btn-p btn-big"[^>]*data-a="cam"/g) || []).length;
  /* a photo that must be taken is the next thing to do: the main button is the camera until the photo is there */
  const cam = shots && st.check && st.check(ctx, P), own = /^\s*<!--own-->/.test(body), save = (W.def.saveIcon || '💾');
  const foot = cam ? `<button class="n-go" data-a="nCam"><span>${t('take_photo')}${shots > 1 ? `<small>${t('n_photos_left', { n: shots })}</small>` : ''}</span><i class="n-rg">${ic('camera')}</i></button><button class="btn n-later" data-a="wizNext">${last ? esc(t(W.def.save || 'save')) : esc(t('next'))}</button>`
    : last ? `<button class="btn btn-ok btn-big n-save" data-a="wizNext"><span class="grow">${esc(t(W.def.save || 'save'))}</span><i class="n-rg">${save}</i></button>`
      : `<button class="btn btn-p btn-big" data-a="wizNext">${esc(t('next'))} →</button>`;
  const prog = steps.length > 1 ? `<div class="n-pg" role="progressbar" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${i + 1}" aria-label="${esc(t('step_of', { n: i + 1, m: steps.length }))}"><span>${steps.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`).join('')}</span><small>${t('step_of', { n: i + 1, m: steps.length })}</small></div>` : '', job = P ? `<p class="n-at">${P.stage !== 'lost' ? `<b class="n-lv">${floorOf(P)}</b>` : ''}<span>${esc(projTitle(P))}${placeOf(P) && placeOf(P) !== projTitle(P) ? ', ' + esc(placeOf(P)) : ''}</span></p>` : '';
  /* the question stands on a coloured wall beside one 3D thing; the answers stand on the white sheet below it */
  const thing = thingSign(st.icon) || 'clip', wall = st.band ? st.band(ctx, P, prog, job) : `<section class="n-qb n-h-${hueOf(thing)} ${own ? 'n-qo' : ''}">${prog}${job}${own ? '' : `<div class="n-q"><p class="say ${sayTxt.length > 60 ? 'lg' : ''}">${esc(sayTxt)}</p><span class="big-i" aria-hidden="true">${obBig(thing)}</span></div><button class="guide-btn" data-a="guide" aria-label="${t('g_listen')}">${ic('sound')}</button>`}</section>`;
  return topBar(t(W.def.title), { back: true, noBell: true }) + `<main class="n-wzm">${wall}<div class="wrap n-wiz ${own ? 'n-own' : ''}">
    ${W.resumed && i === 0 ? `<div class="note n-rs">${ic('save')}<span class="grow">${t('draft_resumed')}</span><button class="btn btn-sm" data-a="wizRestart">${t('start_again')}</button></div>` : ''}
    ${i === 0 && App.curTask && App.curTask.pid === W.pid && App.me ? briefMini(App.curTask, App.me) : ''}
    ${body}
    ${W.err ? `<div class="err" role="alert">⚠️ ${esc(W.err)}</div>` : ''}
    ${W.def.noDraft ? '' : `<p class="n-as">${ic('save')}${t('autosaved')}</p>`}</div></main>
    ${st.shut && st.shut(ctx, P) ? '' : `<div class="foot ${st.foot ? 'n-ft2' : ''}"><div class="foot-in">${st.foot ? st.foot(ctx, P) : ''}${foot}</div></div>`}`;
};
/* five faces: the word is as large as any other word, the number of stars stands below it */
starPicker = key => { const v = +g(key) || 0; return `<div class="starrow" role="group">${[1, 2, 3, 4, 5].map(n => `<button class="${v === n ? 'on' : ''}" data-a="pick" data-k="${key}" data-v="${n}" aria-pressed="${v === n}"><span class="f" aria-hidden="true">${FACES[n]}</span><small>${t('star_' + n)}</small><span class="n-stn">${n} ★</span></button>`).join('')}</div>`; };
/* every photo that is still missing on this page, one after the other, without coming back in between */
ACT.nCam = async () => {
  const all = document.querySelectorAll('main .btn-p[data-a="cam"]').length;
  for (let i = 1; i <= all; i++) {
    const b = document.querySelector('main .btn-p[data-a="cam"]'); if (!b || !W) break; const k = b.dataset.k, had = (getPath(W.ctx, k) || []).length;
    Cam.count = all > 1 ? [i, all] : null; await ACT.cam(b.dataset.v, b); if (!W || (getPath(W.ctx, k) || []).length <= had) break;
  }
  Cam.count = null;
};

/* one step of the installation: a picture of the result, the safety line, the photo */
const SPOS = [76, 45, 45, 45, 0, 91, 31, 47, 40, 0, 100, 31];
const sopPic = (i, cls = '') => `<i class="n-sp ${cls}" style="--pic:var(--p-s${clamp(i + 1, 0, 12)});--py:${SPOS[clamp(i, 0, 11)]}%;--pb:${[4, 9].includes(i) ? '66px' : SPOS[clamp(i, 0, 11)] + '%'}" aria-hidden="true"></i>`;
WIZ.sopstep.steps[0].band = (c, P, prog, job) => { const n = W.opts.step; return `<section class="n-qb n-qs">${sopPic(n)}<div class="n-qt"><p><small>${t('n_step', { n: n + 1, m: SOP.length })}</small><b>${esc(sopName(n))}</b></p></div></section>`; };
WIZ.sopstep.steps[0].body = () => { const n = W.opts.step, k = SOP[n][0]; const J = S.projects[W.pid], at = J ? `<p class="n-at n-at2"><b class="n-lv">${floorOf(J)}</b><span>${esc(projTitle(J))}${placeOf(J) && placeOf(J) !== projTitle(J) ? ', ' + esc(placeOf(J)) : ''}</span></p>` : ''; return `<!--own-->${at}<div class="n-q n-q2"><p class="say">${esc(t('sop_' + k + '_d'))}</p><button class="guide-btn" data-a="guide" aria-label="${t('g_listen')}">${ic('sound')}</button></div><p class="n-warn">${ic('helmet')}${t('sop_safety')}</p>` +
  photoSlot('ph', 'ph_step', 1, { video: true, tag: 'sop_' + k }) + inp('note', 'f_note', { opt: true, mic: true }) + `<button class="btn btn-bad" data-a="raiseBlocker" data-v="${n}">🙋 ${t('n_problem')}</button>`; };

/* the technician's three places inside a job */
const techTabs = (on, P) => { P = P || techLive(App.me)[0]; return `<div class="n-sg" role="group">${[['steps', 'ladder', 'nav_steps', P ? `data-a="openCl" data-v="${P.id}|sop"` : 'data-a="nav" data-v="steps"'], ['stock', 'box', 'nav_material', 'data-a="nav" data-v="stock"'], ['damage', 'broken', 'nav_damage', 'data-a="nav" data-v="damage"']].map(([k, i, l, a]) => `<button class="${k === on ? 'on' : ''}" ${k === on ? 'aria-current="page"' : ''} ${a}>${ic(i)}${t(l)}</button>`).join('')}</div>`; };
for (const k of ['stock', 'steps', 'damage']) { const old = SCREENS[k]; SCREENS[k] = p => { const h = old(p); if (!App.me || App.me.role !== 'tech' || SCREENS[k] === SCREENS.home) return h; const c = h.lastIndexOf('<nav class="nav"'); return (c > 0 ? h.slice(0, c) + nav('projects') : h).replace('<main class="wrap">', `<main class="wrap">${techTabs(k)}`); }; }

const oldCl = SCREENS.cl;
SCREENS.cl = p => p.kind === 'sop' && S.projects[p.pid] && App.me && canSee(App.me, S.projects[p.pid]) ? stepsPage(S.projects[p.pid]) : oldCl(p);
function stepsPage(P) {
  const u = App.me, nx = sopNext(P), done = Object.keys(P.sop).length, all = nx >= SOP.length, mine = P.tech === u.uid, stop = all ? '' : safetyWhyNot(P), used = P.mhand ? installUsed(P) : null;
  const my = needs(P).filter(n => isMine(n, u) && !n.info), at = my.findIndex(n => ['site_checkin', 'safety_check', 'install'].includes(n.k)); App.tasks = my;
  App.pageSay = all ? t('s_sop_all') : t('s_sop_next', { n: nx + 1, step: sopName(nx) });
  const blk = P.blockers.find(b => b.open && b.step === nx), pic = i => { const e = P.sop[i].ev && S.evidence[P.sop[i].ev[0]]; return e && e.kind !== 'video' ? `<img data-m="${e.m}" alt="">` : sopPic(i); };
  const peer = n => PEER_STEPS.includes(n) && S.config.peerCheck ? `<span class="n-tg ${P.sop[n] ? ((P.peer || {})[n] || {}).ok ? 'ok' : 'warn' : ''}">${ic('person')}${P.sop[n] ? ((P.peer || {})[n] || {}).ok ? t('peer_done', { name: esc(userName(P.peer[n].by)) }) : t('peer_waiting') : t('n_second')}</span>` : '';
  const just = App.nJust && App.nJust.pid === P.id && Date.now() - App.nJust.at < 20000 ? App.nJust : null, got = just && (earnings(u.uid).find(e => e.pid === P.id && e.what === 'sop_' + SOP[just.step][0]) || {}).amount;
  const n = my[at], go1 = at < 0 ? '' : n.k === 'install' ? goBtn(`data-a="clItem" data-v="sop|${nx}"`, t('take_photo'), 'camera') : goBtn(`data-a="openTask" data-v="${at}"`, esc(taskName(n)), n.k === 'safety_check' ? 'helmet' : 'pin');
  return topBar(projTitle(P), { back: true, sub: t('n_step', { n: Math.min(done + 1, SOP.length), m: SOP.length }) }) + `<main class="wrap">${u.role === 'tech' ? techTabs('steps', P) : ''}
    ${just ? `<div class="okbox n-got" role="status">${ic('ok')}<span class="grow"><b>${t('n_step_saved', { n: just.step + 1 })}</b>${esc(sopName(just.step))}</span>${got ? `<strong>+${money(got)}</strong>` : ''}</div>` : ''}
    ${needs(P).filter(x => x.info && isMine(x, u)).map(x => `<div class="warnbox">⏳ ${esc(t('tk_' + x.k))}</div>`).join('')}
    <div class="n-dn"><b>${t('n_done_n', { n: done, m: SOP.length })}</b>${used != null ? `<span class="n-tg ${used > S.config.installDays ? 'bad' : ''}">${ic('clock')}${t('target_days', { n: used, m: S.config.installDays })}</span>` : ''}</div>${seg(done, SOP.length)}
    ${done ? `<div class="n-film">${SOP.map((x, i) => P.sop[i] ? `<button class="cl-item done" data-a="clItem" data-v="sop|${i}" aria-label="${i + 1}. ${esc(sopName(i))}, ${t('done_word')}">${pic(i)}<b>${i + 1}</b>${ic('ok')}</button>` : '').join('')}</div>` : ''}
    ${all ? '' : `<section class="n-now n-hero">${sopPic(nx)}<div class="n-cap">${floorSign(nx + 1)}<span><small>${t('n_now')}</small><b>${esc(sopName(nx))}</b></span></div>
      <div class="n-nb"><p class="e-do">${esc(t('sop_' + SOP[nx][0] + '_d'))}</p><p class="n-warn">${ic('helmet')}${t('sop_safety')}</p>
      ${chargesDue(P).length ? `<div class="err">⏸️ ${t('dm_paused', { a: '' })}</div>` : ''}${stop === 'err_work_stopped' ? `<div class="err">🛑 ${t('work_stopped')}</div>` : ''}${blk ? `<div class="warnbox">⛔ ${t('br_' + blk.reason)} → ${t('r_' + blk.role)}</div>` : ''}${peer(nx) ? `<div class="n-tgs">${peer(nx)}</div>` : ''}
      ${go1 || (P.tech && !mine ? `<p class="n-who">${face('tech', 40, P.tech, userName(P.tech))}<span>${t('n_does_this', { n: esc(userName(P.tech)) })}</span></p>` : '')}
      ${mine && allowed('BLOCKER_RAISED', P) ? `<button class="btn" style="margin-top:10px" data-a="wizOpen" data-v="blocker|${P.id}|step|${nx}">🙋 ${t('n_problem')}</button>` : ''}</div></section>`}
    ${nx + 1 < SOP.length ? `<h2 class="sec">${t('n_then')}</h2><div class="n-list">${SOP.map((x, i) => i > nx ? `<button class="n-row cl-item lock n-nx" data-a="clItem" data-v="sop|${i}" aria-disabled="true"><b class="n-no">${i + 1}</b><span class="n-rt"><b>${esc(sopName(i))}</b></span>${peer(i)}${ic('lock', 'n-ch')}</button>` : '').join('')}</div>` : ''}
    ${all && P.stage === 'installing' && allowed('INSPECTION_REQUESTED', P) ? `<section class="n-now n-hero">${sopPic(11)}<div class="n-cap"><b>${t('s_sop_all')}</b></div><div class="n-nb">${goBtn('data-a="clAction" data-v="INSPECTION_REQUESTED"', t('tk_request_inspection'), 'search')}</div></section>` : ''}
    ${!all && allowed('DAMAGE_REPORTED', P) ? `<button class="btn" style="margin-top:12px" data-a="wizOpen" data-v="dmgReport|${P.id}">💥 ${t('dm_report')}</button>` : ''}
    <button class="btn" style="margin-top:10px" data-a="openProject" data-v="${P.id}">🛗 ${t('n_this_job')}</button><p class="small muted">${t('sop_disclaimer')}</p></main>` + nav('projects');
}
{ const perf = perform; perform = async function (type, pid, data) { const r = await perf.apply(this, arguments); if (r && r.ok && type === 'SOP_STEP_DONE') App.nJust = { pid, step: data.step, at: Date.now() }; return r; }; }

/* ---------- the camera: the whole screen, one big button, a light for dark shafts ---------- */
Cam.start = async function (o, resolve) {
  Geo.get();
  const ov = $('#ov'), practice = App.mode === 'practice', sop = W && W.id === 'sopstep' && !o.front ? W.opts.step : -1, cnt = this.count;
  const shell = (inner, foot) => { ov.innerHTML = `<div class="overlay cam" role="dialog" aria-modal="true"><div class="cam-top"><button class="n-bk" data-x="close" aria-label="${t('close')}">${ic('x')}</button><span class="grow">${sop >= 0 ? `<small>${t('n_step', { n: sop + 1, m: SOP.length })}</small>` : cnt ? `<small>${t('n_photo_n', { n: cnt[0], m: cnt[1] })}</small>` : ''}<b>${esc(sop >= 0 ? sopName(sop) : W && W.id === 'prepitem' && !o.front ? t('prep_' + W.opts.item) : o.label)}</b></span></div>${inner}<div class="cam-bar">${foot}</div></div>`; };
  App.ovClose = () => this.close(resolve, null);
  const wire = () => ov.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => {
    const x = b.dataset.x;
    if (x === 'close') this.close(resolve, null);
    if (x === 'retry') { this.stop(); this.start(o, resolve); }
    if (x === 'sample') this.preview(o, resolve, samplePhoto(o.label));
    if (x === 'shot') this.shoot(o, resolve);
    if (x === 'video') this.video(o, resolve, b);
    if (x === 'example') ov.querySelector('.n-ex').classList.toggle('on');
    if (x === 'light') { const tr = this.stream && this.stream.getVideoTracks()[0], on = !b.classList.contains('on'); try { await tr.applyConstraints({ advanced: [{ torch: on }] }); b.classList.toggle('on', on); } catch (e) { b.remove(); } }
  });
  const fail = msg => { shell(`<div class="pv n-cf">${ic('camera')}<p><b>${esc(msg)}</b></p><p>${t('cam_fix_steps')}</p></div>`, `${practice ? `<button class="btn" data-x="sample">🖼️ ${t('practice_photo')}</button>` : ''}<button class="btn btn-p" data-x="retry">🔁 ${t('try_again')}</button>`); wire(); };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail(t('cam_unavailable'));
  try { this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: o.front ? 'user' : 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); }
  catch (e) { return fail(e && e.name === 'NotAllowedError' ? t('cam_denied') : t('cam_unavailable')); }
  const tr = this.stream.getVideoTracks()[0], caps = tr && tr.getCapabilities ? tr.getCapabilities() : {}, side = (x, i, l, c = '') => `<button class="n-cs ${c}" data-x="${x}">${c === 'ex' ? sopPic(sop) : ic(i)}<small>${l}</small></button>`;
  const rec = o.video && window.MediaRecorder;
  shell(`<div class="pv n-vf"><video autoplay playsinline muted></video><i class="n-co"></i><p class="n-tip">${t(sop >= 0 ? 'n_cam_tip_step' : o.front ? 'n_cam_tip_face' : W && W.id === 'prepitem' ? 'prep_' + W.opts.item + '_d' : 'n_cam_tip')}</p>${sop >= 0 ? `<div class="n-ex">${sopPic(sop)}<span>${t('n_like_this')}</span></div>` : ''}${caps.torch ? `<button class="n-lt" data-x="light" aria-label="${t('n_light')}">${ic('bulb')}</button>` : ''}</div>`,
    `${sop >= 0 ? side('example', '', t('n_example'), 'ex') : practice ? side('sample', 'image', t('practice_photo')) : '<span class="n-cs"></span>'}<button class="shutter" data-x="shot" aria-label="${t('take_photo')}">${ic('camera')}</button>${rec ? side('video', 'video', t('video_10s')) : '<span class="n-cs"></span>'}`);
  const v = ov.querySelector('video'); v.srcObject = this.stream; try { await v.play(); } catch (e) { /* autoplay may need a touch */ }
  wire();
};

/* ---------- the end of a piece of work: what is saved, what you earned, who has the lift now ---------- */
SCREENS.done = p => {
  App.pageSay = `${p.title}. ${p.what}. ${t('what_next')}: ${p.next}`;
  const u = App.me, tasks = myTasks(u); App.tasks = tasks;
  const P = p.pid && S.projects[p.pid] && canSee(u, S.projects[p.pid]) ? S.projects[p.pid] : null, need = P && mainNeed(P), who = P && P.stage !== 'lost' ? needRole(P, need) : '', cust = u.role === 'customer';
  const party = Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  return topBar(t('done_title'), { noBell: true }) + `<main class="n-wzm"><section class="n-qb n-h-green n-fest"><span class="n-cft" aria-hidden="true">${party}</span><div class="big-i" aria-hidden="true">${obBig('ok')}</div><h2>${esc(p.title)}</h2><p class="n-what">${esc(p.what)}</p></section><div class="wrap n-done">${p.next || P && P.stage !== 'lost' ? `<section class="n-now">${P && P.stage !== 'lost' ? floorStrip(floorOf(P), FIG[who] || 11, 'n-up') : ''}<div class="n-nb">
    ${p.next ? `<div class="n-who">${who ? faceNext(P, need, who, 48) : ''}<span><small>${t('what_next')}</small><b>${esc(String(p.next).replace(/^👉\s*/, ''))}</b></span></div>` : ''}</div></section>` : ''}
    <div class="stack">${tasks.length ? goBtn('data-a="openTask" data-v="0"', `${t('start_next')}<small>${esc(workName(tasks[0], S.projects[tasks[0].pid]))}</small>`, 'play') : ''}
    ${(p.more || []).map(([a, i, l]) => `<button class="btn" data-a="${a}" data-v="${p.pid || ''}">${i} ${t(l)}</button>`).join('')}
    ${App.lastDone && canUndo(App.lastDone) ? `<button class="btn" data-a="undo" data-v="${App.lastDone}">↩️ ${t('undo_btn', { n: UNDO_MIN })}</button>` : ''}
    <div class="n-3">${P ? `<button data-a="openProject" data-v="${p.pid}">${ic('lift')}${t(cust ? 'open_project' : 'n_this_job')}</button>` : ''}<button data-a="nav" data-v="home">${ic('today')}${t(cust ? 'nav_mylift' : 'n_today')}</button></div></div></div></main>`;
};
/* the role that must act on a job now */
/* who must act is never the person who only waits: for a missing permit it is the office, not the technician */
const WAITS_FOR = { wait_permit: ['record_permit'], wait_serial: ['serial_mismatch'], wait_lot: ['pay_now', 'record_payment', 'verify_payment', 'dispatch_lot', 'lot_arrival'], wait_cabin_pay: ['pay_now', 'record_payment', 'verify_payment'], wait_prices: ['approve_prices'], wait_peer: ['peer_check'] };
{ const old = mainNeed; mainNeed = function (P) { const n = old(P), w = n && WAITS_FOR[n.k]; return w && needs(P).find(x => w.includes(x.k) && (!x.lot || !n.lot || x.lot === n.lot)) || n; }; }
function needRole(P, n) { if (!n) return P.stage === 'amc' ? 'customer' : 'admin'; const w = (n.who || n.roles || [])[0]; if (w) return w; const x = (n.whoUids || [])[0]; return x ? roleOf(x) : 'admin'; }

/* a fault of the current app: the form "Pay share" asked for its person before it was open, so the button did nothing */
WIZ.shareSet.init = (P, o) => ({ pct: String((S.workers[o.uid] || {}).share ?? '') });
