/* ===================================================================
   One simple chat for everybody: bubbles, one bar to write in, one microphone. Everything that is not a plain message waits behind "+"
   =================================================================== */
const C_ICON = { photo: 'camera', question: 'help', complaint: 'warn', appt: 'deal', obstacle: 'barrier', followup: 'cal', plan: 'clip', approval: 'ok', blocker: 'stop', outside: 'call' };
const cCust = () => App.me.role === 'customer';
/* a ready-made sentence is read by everybody in the own language, whatever the sender speaks */
const C_SAME = {}; for (const k of ['n_q_seed', 1, 2, 3, 4, 5, 6].map(i => i === 'n_q_seed' ? i : 'n_q_s' + i)) for (const x of L[k]) C_SAME[x] = k;
const cSee = m => C_SAME[(m.text || '').trim()] ? t(C_SAME[m.text.trim()]) : OUTSIDERS.includes(App.me.role) ? maskContact(m.text || '') : m.text || '';
const cName = id => { const n = userName(id), f = firstName(n); return f.endsWith('.') ? n : f; };
const cWord = m => cSee(m).trim() || t(m.ev.some(i => (S.evidence[i] || {}).kind === 'audio') ? 'n_q_voice' : 'photo');
/* a question that waits for this person: the oldest first */
const cAsked = P => P.chat.find(m => m.open && ['question', 'complaint'].includes(m.kind) && m.by !== App.me.uid && m.toRole === App.me.role);
/* an own question that nobody answered yet: what the customer adds belongs to it and makes no second task */
const cWaits = P => P.chat.some(m => m.open && m.kind === 'question' && m.by === App.me.uid);
function cState(P) {
  const f = App.form; const key = App.me.uid + P.id; if (f.cfor !== key) { if (f.cfor && !f.cfor.startsWith(App.me.uid)) f.replyTo = null; if (f.cfor) Object.assign(f, { ctext: '', cph: [], cuid: '' }); Object.assign(f, { cfor: key, cx: '', cskip: '', cto: null, cout: false, cdue: '', ctime: '', cplace: null }); } if (f.cxNew) { f.cx = f.cxNew; f.cxNew = ''; }
  if (f.replyTo && !P.chat.some(m => m.id === f.replyTo && m.open)) f.replyTo = null;
  if (!f.replyTo && !f.cx) { const q = cAsked(P); if (q && q.id !== f.cskip) f.replyTo = q.id; }
  if (f.replyTo) f.cx = '';
  if (f.cx) f.ck = f.cx; else if (cCust()) { f.ck = cWaits(P) ? 'message' : 'question'; f.cto = 'sales'; } else { f.ck = 'message'; if (f.cto !== 'customer') f.cto = ''; }
  return f;
}
const cDay = d => d === todayStr() ? t('n_today') : d === coDay(Date.now() - 864e5) ? t('n_q_yest') : fmtD(d);
const cTime = iso => { const s = fmtD(iso, true); return s.slice(s.lastIndexOf(',') + 1).trim(); };
function cBubble(m, P) {
  const u = App.me, mine = m.by === u.uid, office = ['admin', 'owner'].includes(u.role), ck2 = CK2.includes(m.kind), ask = ['question', 'complaint'].includes(m.kind), f = App.form, txt = cSee(m), re = m.replyTo && P.chat.find(x => x.id === m.replyTo), ev = m.ev.map(i => S.evidence[i]).filter(Boolean);
  const canReply = m.open && m.kind !== 'approval' && !ck2 && !mine && (u.role === m.toRole || office) && f.replyTo !== m.id, canDecide = m.open && m.kind === 'approval' && !mine && office;
  const tag = ask ? (m.open ? `<span class="n-tg warn">${t(mine ? 'n_q_wait' : u.role === m.toRole ? 'n_q_you' : 'n_q_who', { w: t('r_' + m.toRole) })}</span>` : `<span class="n-tg ok">${ic('ok')}${t('n_q_done')}</span>`) : m.kind === 'approval' && !m.decision ? `<span class="n-tg warn">${t('ck_approval')}</span>` : !cCust() && m.toRole === 'customer' ? `<span class="n-tg act">${t('n_q_cust')}</span>` : '';
  return `<div class="n-msg ${mine ? 'me' : ''}">${mine ? '' : face(m.role, 42, m.by, userName(m.by))}<div class="bubble ${mine ? 'mine' : ''} ${f.replyTo === m.id ? 'n-re' : ''}">${mine ? '' : `<b class="n-by">${esc(userName(m.by))}<small>${t('r_' + m.role)}</small></b>`}
    ${m.source === 'outside' ? `<small class="n-out">${ic('phone')}${t('outside_summary')}</small>` : ''}${re ? `<p class="n-quo">${esc(cWord(re).slice(0, 70))}</p>` : ''}${m.kind === 'complaint' ? `<small class="n-out">${ic('warn')}${t('ck_complaint')}</small>` : ''}
    ${txt.trim() ? `<p class="n-tx">${esc(txt)}</p>` : ''}${ev.filter(e => e.kind === 'audio').map(e => `<audio controls preload="none" data-m="${e.m}"></audio>`).join('')}${evGrid(m.ev.filter(i => (S.evidence[i] || {}).kind !== 'audio'))}${chatExtra(m, P)}
    ${m.decision ? `<span class="n-tg ${m.decision.decision === 'approve' ? 'ok' : 'bad'}">${t('dec_' + m.decision.decision)}${m.decision.reason ? ': ' + esc(m.decision.reason) : ''}</span>` : ''}
    <div class="n-mf">${tag}${mine && canUndo(m.id) ? `<button class="n-cun" data-a="undo" data-v="${m.id}">${t('undo_short')}</button>` : ''}<small>${cTime(m.t)}</small>${txt.trim() ? `<button class="n-csay" data-a="sayText" data-v="${esc(txt)}" aria-label="${esc(t('read_aloud'))}">${ic('sound')}</button>` : ''}</div>
    ${canReply ? `<button class="btn btn-sm" data-a="chatReply" data-v="${m.id}">${t('n_q_ans')}</button>` : ''}
    ${canDecide ? `<div class="e-yn"><button class="btn btn-ok" data-a="chatDecide" data-v="${m.id}|approve">${t('dec_approve')}</button><button class="btn" data-a="chatDecide" data-v="${m.id}|reject">${t('dec_reject')}</button></div>` : ''}</div></div>`;
}
/* the bar to write in. With words in it the round button sends, without words it records the voice */
function cBar(P, f) {
  const re = f.replyTo && P.chat.find(m => m.id === f.replyTo), has = (f.ctext || '').trim() || (f.cph || []).length, cust = cCust(), voice = VoiceRec.ok(), quick = cust ? [1, 2, 3] : [4, 5, 6];
  const to = re ? `<div class="n-rep"><span><b>${t('n_q_to', { n: esc(cName(re.by)) })}</b>${esc(cWord(re).slice(0, 60))}</span><button data-a="cNoRe" data-v="${re.id}" aria-label="${t('close')}">${ic('x')}</button></div>` : cust ? ''
    : `<div class="n-seg2" role="group" aria-label="${t('send_to')}"><button data-a="chatTo" data-v="" aria-pressed="${f.cto !== 'customer'}">${t('n_q_team')}</button><button class="c" data-a="chatTo" data-v="customer" aria-pressed="${f.cto === 'customer'}">${t('n_q_cust')}</button></div>`;
  return `<div class="n-cb noprint ${has ? 'has' : ''} ${voice ? '' : 'nov'}" id="composer"><div class="n-cbi">${to}<div class="n-cqs">${quick.map(i => `<button data-a="cQuick" data-v="${i}">${t('n_q_s' + i)}</button>`).join('')}</div>${f.cout ? `<button class="n-tg act n-cco" data-a="cOut">${t('outside_check')} ${ic('x')}</button>` : ''}
    ${(f.cph || []).length ? `<div class="photos">${f.cph.map(e => thumb(e)).join('')}<button class="btn btn-sm" data-a="cNoPh">${t('remove')}</button></div>` : ''}
    <div class="n-cwr"><button class="n-cpl" data-a="cMore" aria-label="${t('n_q_more')}">${ic('plus')}</button><textarea class="in" rows="1" id="${fid('ctext')}" data-f="ctext" aria-label="${t('write_message')}" placeholder="${esc(t(cust || re ? 'n_q_type' : f.cto === 'customer' ? 'n_q_type_c' : 'n_q_type_t'))}">${esc(f.ctext || '')}</textarea>
    <button class="n-rd s" data-a="chatSend" aria-label="${t('send')}">${ic('send')}</button>${voice ? `<button class="n-rd v" data-a="chatVoice" aria-label="${t('voice_note')}">${ic('mic')}</button>` : ''}</div></div></div>`;
}
/* a question to one role, a meeting, stuck work and the like: a small form in place of the bar */
function cForm(P, f) {
  const k = f.cx, roles = ['sales', 'admin', 'qc', 'tech', 'supplier', 'finance', 'customer'].filter(r => r !== App.me.role); if (k === 'question') { if (!roles.includes(f.cto)) f.cto = roles[0]; } else f.cto = 'admin';
  return `<section class="card n-cfm" id="composer"><div class="n-cfh">${ob(C_ICON[k])}<h2>${t('ck_' + k)}</h2><button class="n-cpl" data-a="cPick" data-v="" aria-label="${t('close')}">${ic('x')}</button></div>
    ${k === 'question' ? `<p class="small muted">${t('send_to')}</p><div class="tabs n-wrp">${roles.map(r => `<button class="${f.cto === r ? 'on' : ''}" data-a="chatTo" data-v="${r}">${t('r_' + r)}</button>`).join('')}</div>` : CK2.includes(k) ? chatPicker(P, f) + chatFields(f, P) : `<p class="small muted">${t('send_to')}: <b>${t('r_admin')}</b></p>`}
    <div class="in-row"><textarea class="in" id="${fid('ctext')}" data-f="ctext" placeholder="${esc(t('n_q_type'))}">${esc(f.ctext || '')}</textarea>${SR ? `<button class="mic" data-a="mic" data-k="ctext" data-v="text" aria-label="${t('speak')}">${ic('mic')}</button>` : ''}</div>
    ${(f.cph || []).length ? `<div class="photos">${f.cph.map(e => thumb(e)).join('')}</div>` : ''}<button class="btn" data-a="chatPhoto">${ic('camera')} ${t('photo')}</button>${goBtn('data-a="chatSend"', t('send'), 'send')}</section>`;
}
function chatPage(P) {
  const u = App.me, cust = cCust(), f = cState(P), man = P.sales && S.users[P.sales], open = needs(P).filter(n => isMine(n, u) && !n.info), can = allowed('CHAT_POSTED', P); App.tasks = open;
  const items = [...P.chat.filter(chatVisible).map(m => ({ t: m.t, m })), ...(cust ? [] : P.hist.map(h => ({ t: h.t, h })))].sort((a, b) => a.t < b.t ? -1 : 1).filter((x, i, a) => x.m || !a[i + 1] || a[i + 1].m); let day = '';
  const list = items.map(x => { const d = coDay(Date.parse(x.t)), sep = d !== day ? `<p class="n-day"><span>${cDay(d)}</span></p>` : ''; day = d; return sep + (x.m ? cBubble(x.m, P) : `<p class="n-sys">${esc(stName(x.h.s))}</p>`); }).join('');
  App.pageSay = `${cust ? t('n_q_hello') : projTitle(P)}. ${items.filter(x => x.m).slice(-2).map(x => userName(x.m.by) + ': ' + cWord(x.m)).join('. ')}`;
  const line = cust && open.length ? `<button class="n-mini" data-a="openTask" data-v="0">${ob('pen')}<span><b>${esc(t('tk_' + open[0].k))}</b><small>${t('n_c_you')}</small></span>${ic('chev', 'n-ch')}</button>` : `<button class="n-mini" ${cust ? 'data-a="nav" data-v="home"' : `data-a="openProjectTab" data-v="${P.id}|info"`}>${floorPic(P.stage === 'lost' ? 0 : floorOf(P), 'sm')}<span><b>${esc(stName(P.stage))}</b><small>${esc(nextLine(P))}</small></span>${ic('chev', 'n-ch')}</button>`;
  return topBar(cust ? (man ? userName(P.sales) : t('n_office')) : projTitle(P), { back: true, row: true }) + `<main class="wrap n-chat ${can ? '' : 'n-ro'}">${unlicensed(P) ? `<button class="n-mini n-nl" data-a="openDocP" data-v="${P.id}|nolicence" role="alert">${ic('ban')}<span><b>${t('nl_title')}</b></span>${ic('chev', 'n-ch')}</button>` : ''}${line}${cust ? '' : chatComingUp(P)}
    ${list || `<div class="n-hey">${man ? face('sales', 96, P.sales, userName(P.sales)) : obBig('chat')}<b>${t(cust ? 'n_q_hello' : 'no_messages')}</b></div>`}${can && f.cx ? cForm(P, f) : ''}</main>${can && !f.cx ? cBar(P, f) : ''}` + nav('chat');
}
{ const old = SCREENS.project; SCREENS.project = p => { const P = S.projects[p.pid]; return p.tab === 'chat' && P && canSee(App.me, P) ? chatPage(P) : old(p); }; }

/* ---------- what the bar does ---------- */
ACT.cQuick = v => { App.form.ctext = t('n_q_s' + v); const e = document.getElementById(fid('ctext')); if (e) { e.value = App.form.ctext; cGrow(e); } };
ACT.cNoRe = v => { App.form.replyTo = null; App.form.cskip = v; render(); };
ACT.cNoPh = () => { App.form.cph = []; render(); };
ACT.cOut = () => { App.form.cout = !App.form.cout; closeSheet(); render(); };
ACT.cMore = () => { const P = S.projects[App.route.p.pid], k = cCust() ? ['appt', 'complaint'] : ['question', 'obstacle', 'appt', 'followup', 'plan', 'approval'].filter(x => x !== 'approval' || !['owner', 'admin'].includes(App.me.role));
  sheet(`<h2 style="margin-top:0">${t('n_q_more')}</h2><div class="n-plus"><button data-a="cPhoto">${ob('camera')}<b>${t('photo')}</b></button>${k.map(x => `<button data-a="cPick" data-v="${x}">${ob(C_ICON[x])}<b>${t('ck_' + x)}</b></button>`).join('')}${cCust() ? '' : `${allowed('BLOCKER_RAISED', P) ? `<button data-a="cBlock">${ob('stop')}<b>${t('report_problem')}</b></button>` : ''}<button data-a="cOut">${ob('call')}<b>${t('outside_check')}</b></button>`}</div>`); };
ACT.cPhoto = () => { closeSheet(); return ACT.chatPhoto(); };
ACT.cBlock = () => { closeSheet(); return ACT.projAct('blocker'); };
ACT.cPick = v => { const f = App.form; f.cx = v; f.cto = null; if (v) { f.cskip = f.replyTo || f.cskip; f.replyTo = null; } closeSheet(); render(); const c = $('#composer'); if (v && c) c.scrollIntoView({ block: 'center' }); else cEnd(); };
/* "Ask in the chat" from the help page */
{ const old = ACT.helpChat; ACT.helpChat = v => { App.form.cxNew = cCust() ? '' : 'question'; return old(v); }; }
ACT.chatReply = v => { App.form.cx = ''; App.form.replyTo = v || null; render(); cEnd(); const e = document.getElementById(fid('ctext')); if (e) e.focus({ preventScroll: true }); };
/* a voice message goes off as soon as the recording is stopped */
{ const old = ACT.chatVoice; ACT.chatVoice = async v => { const n = (App.form.cph || []).length; await old(v); if ((App.form.cph || []).length > n && App.route.name === 'project' && App.route.p.tab === 'chat') await ACT.chatSend(); }; }
{ const old = ACT.chatSend; ACT.chatSend = async v => { if (App.cBusy) return; App.cBusy = true; const f = App.form, n = S.projects[App.route.p.pid].chat.length; try { await old(v); const P = S.projects[App.route.p.pid]; if (P && P.chat.length > n) { f.cx = ''; render(); cEnd(); } } finally { App.cBusy = false; } }; }
const cEnd = () => window.scrollTo(0, document.documentElement.scrollHeight);
function cGrow(e) { const b = e.closest('.n-cb'); if (!b) return; b.classList.toggle('has', !!e.value.trim() || !!(App.form.cph || []).length); e.style.height = 'auto'; e.style.height = Math.min(150, e.scrollHeight + 4) + 'px'; }
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('.n-cb textarea')) cGrow(e.target); });
/* the newest message is in sight when the chat is opened, and when a new one comes while the person is at the end */
{ const old = go; go = function (n, p) { if (n === 'project' && p && p.tab === 'chat') App.form.cx = ''; const r = old.apply(this, arguments); if (n === 'project' && p && p.tab === 'chat' && !App.form.cx) cEnd(); return r; }; }
{ const old = render; let last = ''; render = function () { const low = innerHeight + scrollY > document.documentElement.scrollHeight - 140, r = old.apply(this, arguments), at = App.route, on = at && at.name === 'project' && at.p && at.p.tab === 'chat' && S.projects[at.p.pid], key = on ? at.p.pid + '|' + S.projects[at.p.pid].chat.length : ''; cOpen.sig = on ? cSig(S.projects[at.p.pid]) : ''; const e = on && document.querySelector('.n-cb textarea'); if (e) { const b = document.querySelector('.n-cb'); document.querySelector('.n-chat').style.paddingBottom = b.offsetHeight + 18 + 'px'; if (e.value) cGrow(e); } if (key && key !== last && (low || last.split('|')[0] !== at.p.pid) && !App.form.cx) cEnd(); last = key; return r; }; }
/* an open chat is alive: new messages are fetched every 20 seconds and shown at once. Who is writing keeps the keyboard, the words and the person they go to */
const cOpen = () => { const r = App.route; return App.me && !App.locked && r && r.name === 'project' && r.p && r.p.tab === 'chat' ? S.projects[r.p.pid] : null; };
const cSig = P => P ? App.me.uid + P.id + P.chat.map(m => m.id + (m.open ? 1 : 0) + (m.status || '')).join() : '';
function cLive() {
  const P = cOpen(), main = document.querySelector('main.n-chat'), f = App.form; if (!P || !main || f.cx || App.cBusy || cSig(P) === cOpen.sig) return;
  const box = document.querySelector('.n-cb textarea'), re = f.replyTo && P.chat.find(m => m.id === f.replyTo); if (!box || document.activeElement !== box || re && !re.open) return render();
  const low = innerHeight + scrollY > document.documentElement.scrollHeight - 140, q = !re && cAsked(P); if (q) f.cskip = q.id;
  const tp = document.createElement('template'); tp.innerHTML = chatPage(P); main.replaceChildren(...tp.content.querySelector('main').childNodes); loadImages(main); cOpen.sig = cSig(P); if (low) cEnd();
}
{ const old = Sync.tick; Sync.tick = async function () { const r = await old.apply(this, arguments); cLive(); return r; }; }
setInterval(() => { if (!document.hidden && App.mode === 'real' && cOpen()) Sync.tick(); }, 20000);
/* the bar stays above the keyboard */
if (window.visualViewport) { const f = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - visualViewport.height - visualViewport.offsetTop)) + 'px'); visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }

/* ---------- the list of chats: who spoke last, what was said, and who waits for me ---------- */
{ const old = SCREENS.chat; SCREENS.chat = () => {
  const u = App.me; if (u.role === 'customer') { const P = S.projects[custPid(u)]; if (!P) return old(); App.route = { name: 'project', p: { pid: P.id, tab: 'chat' } }; return chatPage(P); }
  const last = P => P.chat[P.chat.length - 1], wait = P => P.chat.filter(m => m.open && m.toRole === u.role && m.by !== u.uid).length, ps = visibleProjects(u).filter(P => P.chat.length).sort((a, b) => !!wait(b) - !!wait(a) || (last(a).t > last(b).t ? -1 : 1)), need = ps.filter(wait).length; if (!ps.length) return old();
  App.pageSay = `${t('s_chat')}. ${need ? t('n_q_need', { n: need }) : ''}`; const item = P => { const m = last(P), n = wait(P), d = coDay(Date.parse(m.t)); return `<button class="n-row" data-a="openProjectTab" data-v="${P.id}|chat">${face(m.role, 54, m.by, userName(m.by))}<span class="n-rt"><b>${esc(projTitle(P))}</b><small class="n-lm">${esc(m.by === u.uid ? t('n_q_me') : cName(m.by))}: ${esc(cWord(m).slice(0, 70))}</small></span><span class="n-rw"><small>${d === todayStr() ? cTime(m.t) : cDay(d)}</small>${n ? `<span class="badge">${n}</span>` : ''}</span></button>`; };
  return topBar(t('chat'), { sub: need ? t('n_q_need', { n: need }) : '' }) + `<main class="wrap">${need ? `<h2 class="sec">${t('n_q_you')}</h2><div class="n-list">${ps.filter(wait).map(item).join('')}</div>` : ''}${need < ps.length ? `${need ? `<h2 class="sec">${t('n_q_rest')}</h2>` : ''}<div class="n-list">${ps.filter(P => !wait(P)).map(item).join('')}</div>` : ''}</main>` + nav('chat');
}; }
