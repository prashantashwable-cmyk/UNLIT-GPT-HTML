/* ===================================================================
   Joining with one link. The office sends it on WhatsApp; the worker taps it, types the last 4 digits
   of their own mobile number and makes their own PIN. No server address, no code, no PIN to be told.
   The company server is the same as today: it keeps only a locked file, for 3 days, opened once.
   =================================================================== */
const linkId = w => sha256('aiec-link|' + w);
/* the server checks 6 digits made from the link's secret and the 4 digits; it never sees either of them */
const linkCode = async (w, d) => String(100000 + parseInt((await sha256('aiec-link-code|' + w + '|' + d)).slice(0, 8), 16) % 900000);
/* the lock needs the whole secret of the link, which is only in the WhatsApp message (the part after # is not sent to any server) */
const linkKey = (w, d, id) => Sync.codeKey('aiec-link-key|' + w + '|' + d, id);
const linkBase = () => /^https?:$/.test(location.protocol) && !inAndroidApp() ? location.href.replace(/[?#].*$/, '') : APP_URL;
const officeOn = () => { const c = Sync.cfg(); return !!(c && c.role === 'office'); };

/* ---------- the office makes the link ---------- */
async function makeLink(uid, phone) {
  const c = Sync.cfg(), ck = officeOn() && await Sync.ck(); if (!ck) return { err: 'srv_needed' };
  if (!validPhone(phone || '')) return { err: 'err_phone' };
  const auth = { tok: await Sync.tokenFor(ck, 'office') };
  /* a person added a minute ago has no box on the server yet: make it before the link, or their phone would be refused */
  if (!(c.boxes || []).includes(uid)) { const b = await Sync.api(c, '/box/' + uid, auth, 'PUT', { hash: await sha256(await Sync.tokenFor(ck, uid)) }); if (!b.ok) return { err: 'err_server_down' }; c.boxes = uniq((c.boxes || []).concat(uid)); await Sync.save(c); }
  const w = rid(24), d = phone10(phone).slice(-4), id = await linkId(w), code = await linkCode(w, d), key = await linkKey(w, d, id);
  const lock = async pack => { const p = await finishPack(pack); p.sync = await Sync.creds('person', uid); return Sync.lock(key, JSON.stringify(p)); };
  let blob = await lock(exportPack('person', uid));
  if (blob.length > 880000) { /* long history: the link brings names and rules, the jobs follow through the person's own box */
    const p = exportPack('person', uid); p.events = p.events.filter(e => !e.pid); blob = await lock(p); if (blob.length > 880000) return { err: 'err_code_big' };
    for (let i = 0; Sync.busy && i < 100; i++) await sleep(200);
    const sent = (await KV.get(App.ns + 'syncSent')) || {}; sent[uid] = []; await KV.set(App.ns + 'syncSent', sent); Sync.soon();
  }
  const salt = rid(16), r = await Sync.api(c, '/invite/' + id, auth, 'PUT', { blob, salt, codeHash: await sha256(salt + '|' + code), exp: new Date(Date.now() + 3 * 864e5 - 60000).toISOString() });
  return r.ok ? { w, d } : { err: 'err_server_down' };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const linkOf = (w, lang) => { const c = Sync.cfg(), s = c && c.url !== App.defaultSrv ? '&s=' + encodeURIComponent(c.url) : ''; return `${linkBase()}#w=${w}${s}&l=${lang}`; };
/* a word in a chosen language, whatever language the office uses */
const inLang = (lang, k, v) => { const was = LANG; LANG = lang; const x = t(k, v); LANG = was; return x; };
const linkMsg = n => inLang(n.lang, 'n_jl_msg', { name: S.users[n.uid].name, link: linkOf(n.w, n.lang) });

ACT.nLink = uid => {
  const x = S.users[uid]; if (!x) return; const P = x.projectId ? S.projects[x.projectId] : null;
  App.nl = { uid, lang: App.set.nLinkLang || 'mr', st: 'ask' }; App.form.nlPhone = ((S.workers[uid] || {}).profile || {}).phone || (P && P.contact.phone) || '';
  linkSheet(); if (officeOn() && validPhone(App.form.nlPhone)) ACT.nLinkMake();
};
function linkSheet() {
  const n = App.nl, x = n && S.users[n.uid]; if (!x) return; const nm = esc(x.name), show = App.mode === 'practice' && !officeOn();
  const head = `<div class="n-lh">${face(x.role, 66)}<div class="grow"><h2>${t('n_jl_title')}</h2><p class="muted">${nm}, ${t('r_' + x.role)}</p></div></div>`;
  const langs = `<h3 class="n-h3">${t('n_jl_lang')}</h3><div class="n-3b">${[['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']].map(([k, l]) => `<button class="${n.lang === k ? 'on' : ''}" data-a="nLinkLang" data-v="${k}" aria-pressed="${n.lang === k}" lang="${k}">${l}</button>`).join('')}</div>`;
  if (!show && !officeOn()) { sheet(head + `<div class="warnbox">⚠️ ${t('n_jl_srv')}</div><button class="btn btn-p btn-big" data-a="nav2" data-v="server">☁️ ${t('srv_title')}</button><button class="btn" data-a="exportFor" data-v="${x.uid}">📤 ${t('paste_send_file')}</button>`); return; }
  if (show) {
    const d = phone10(App.form.nlPhone || '') || '9822000000'; n.w = 'PRACTICE'; n.phone = d;
    sheet(head + `<div class="note">🎓 ${t('n_jl_practice')}</div>${langs}<div class="n-bub" lang="${n.lang}">${esc(linkMsg(n)).replace(/(https?:\S+)/, '<u>$1</u>')}</div><button class="n-go" data-a="nLinkSee"><span>${t('n_jl_see', { name: esc(firstName(x.name)) })}</span><i class="n-rg">${ic('mobile')}</i></button>`); return;
  }
  if (n.st === 'ready') {
    sheet(head + `<div class="okbox n-ok">${ic('ok')}<b>${t('n_jl_ready')}</b></div>${langs}<div class="n-bub" lang="${n.lang}">${esc(linkMsg(n)).replace(/(https?:\S+)/, '<u>$1</u>')}</div>
      <a class="n-go n-wa" data-a="nLinkSent" href="https://wa.me/91${phone10(n.phone)}?text=${encodeURIComponent(linkMsg(n))}" target="_blank" rel="noopener"><span>${t('n_jl_wa')}<small>+91 ${esc(phone10(n.phone))}</small></span><i class="n-rg">${ic('send')}</i></a>
      <div class="n-2b"><button class="btn" data-a="nLinkCopy">📋 ${t('n_jl_copy')}</button><button class="btn" data-a="nLinkAsk">✏️ ${t('n_jl_num')}</button></div><p class="small muted">🔐 ${t('n_jl_rule', { name: nm })}</p>`); return;
  }
  sheet(head + `<p>${t('n_jl_say', { name: nm })}</p>${formInp('nlPhone', 'n_jl_phone', { type: 'tel', mode: 'tel', max: 14, big: true })}<div id="ferr">${n.err ? `<div class="err">${t(n.err)}</div>` : ''}</div>
    ${n.st === 'busy' ? `<div class="n-busy" role="status"><i></i>${t('n_jl_busy')}</div>` : goBtn('data-a="nLinkMake"', t('n_jl_make'), 'right')}<button class="btn" data-a="nOldCode" data-v="${x.uid}">📱 ${t('n_jl_old')}</button>`);
}
ACT.nLinkLang = v => { App.nl.lang = v; App.set.nLinkLang = v; saveSettings(); linkSheet(); };
ACT.nLinkAsk = () => { App.nl.st = 'ask'; App.nl.err = ''; linkSheet(); };
ACT.nLinkMake = async () => {
  const n = App.nl, ph = App.form.nlPhone; if (n.st === 'busy') return; if (!validPhone(ph || '')) { n.err = 'err_phone'; n.st = 'ask'; linkSheet(); return; }
  n.st = 'busy'; n.err = ''; linkSheet(); let r; try { r = await makeLink(n.uid, ph); } catch (e) { r = { err: 'err_server_down' }; }
  if (App.nl !== n) return; Object.assign(n, r.err ? { st: 'ask', err: r.err } : { st: 'ready', w: r.w, phone: ph }); linkSheet();
};
const linkWasSent = () => { App.set.nSent = Object.assign({}, App.set.nSent, { [App.nl.uid]: nowISO() }); saveSettings(); };
ACT.nLinkSent = () => { linkWasSent(); setTimeout(() => { closeSheet(); render(); }, 900); };
ACT.nLinkCopy = async () => { try { await navigator.clipboard.writeText(linkMsg(App.nl)); linkWasSent(); toast(t('n_jl_copied')); } catch (e) { toast(t('err_open'), true); } };
ACT.nOldCode = v => ACT.codeFor(v);
/* practice: the office can touch the page that the worker will get */
ACT.nLinkSee = () => { const n = App.nl; closeSheet(); App.back = App.me; App.me = null; App.stack = []; App.nw = { w: '', st: 'digits', d: '', show: n.uid, want: phone10(n.phone).slice(-4) }; LANG = n.lang; App.set.lang = n.lang; go('njoin', {}, { replace: true }); };

/* the person's page of the office gets the one link as its first button; the spoken code stays below it */
{ const old = userSheet; userSheet = function (uid) { old(uid); const b = $('#ov [data-a="codeFor"]'), x = S.users[uid]; if (!x) return; const can = b || (App.mode === 'practice' && !Sync.cfg() && x.active && !['owner', 'admin'].includes(x.role) && App.me && ['owner', 'admin'].includes(App.me.role)), h = goBtn(`data-a="nLink" data-v="${uid}"`, t('n_jl_title'), 'send'); if (b) { b.classList.remove('btn-p'); b.insertAdjacentHTML('beforebegin', h); } else if (can) { const s = $('#ov .stack'); if (s) s.insertAdjacentHTML('afterbegin', h); } }; }
{ const old = ACT.userSave; ACT.userSave = async v => { const had = new Set(Object.keys(S.users)); await old(v); const uid = Object.keys(S.users).find(k => !had.has(k)), box = $('#ov .sheet-in .card'); if (uid && box && S.users[uid].role !== 'customer' && (officeOn() || App.mode === 'practice')) { box.insertAdjacentHTML('beforebegin', goBtn(`data-a="nLink" data-v="${uid}"`, t('n_jl_title'), 'send')); box.insertAdjacentHTML('beforeend', `<p class="small muted">${t('n_jl_nopin')}</p>`); } }; }

/* who is in the app, who is not yet */
const staffOf = () => Object.values(S.users).filter(x => x.active && !['owner', 'admin', 'customer'].includes(x.role)), isIn = x => usedApp(x.uid) || !!(App.phonesSeen && App.phonesSeen[x.uid]);
SCREENS.njoiners = () => {
  if (!App.me || !['owner', 'admin'].includes(App.me.role)) return SCREENS.home();
  if (officeOn() && !App.phonesAsked) { App.phonesAsked = true; Sync.phones().then(() => { if (App.route.name === 'njoiners') render(); }); }
  const all = staffOf(), inn = all.filter(isIn), out = all.filter(x => !isIn(x)), sent = App.set.nSent || {}, seen = App.phonesSeen || {};
  App.pageSay = t('n_js_n', { n: inn.length, m: all.length });
  return topBar(t('n_js_title'), { back: true }) + `<main class="wrap"><section class="card n-inn"><h2 class="n-head">${t('n_js_n', { n: inn.length, m: all.length })}</h2><div class="n-fcs">${inn.concat(out).map(x => `<span class="${isIn(x) ? '' : 'off'}">${face(x.role, 50, x.uid, x.name)}</span>`).join('')}</div></section>
    ${out.length ? `<h2 class="sec">${t('n_never', { n: out.length })}</h2><div class="n-list">${out.map(x => `<button class="n-row" data-a="nLink" data-v="${x.uid}">${face(x.role, 48)}<span class="n-rt"><b>${esc(x.name)}</b><small>${t('r_' + x.role)}${sent[x.uid] ? '. ' + t('n_jl_sent', { t: fmtD(sent[x.uid], true) }) : ''}</small></span><span class="n-tg act">${ic('send')}${t(sent[x.uid] ? 'n_again' : 'n_send_link')}</span></button>`).join('')}</div>` : `<div class="okbox n-ok">${ic('ok')}<b>${t('n_js_all')}</b></div>`}
    ${inn.length ? `<h2 class="sec">${t('n_js_in')}</h2><div class="n-list">${inn.map(x => row(`data-a="userOpen" data-v="${x.uid}"`, face(x.role, 44), esc(x.name), t('r_' + x.role) + (seen[x.uid] ? '. ' + t('n_js_last', { t: fmtD(seen[x.uid], true) }) : ''))).join('')}</div>` : ''}</main>` + nav('me');
};

/* ---------- the worker opens the link ---------- */
window.nWork = hash => {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, '')), w = q.get('w'); if (!/^[A-Z0-9]{20,40}$/.test(w || '')) return false;
  const s = (q.get('s') || '').replace(/\/+$/, ''), l = q.get('l'), was = (App.set.nUsed || {})[w.slice(0, 10)];
  /* the message in WhatsApp stays a daily door: after joining it leads straight to the person's own PIN page */
  if (was && S.users[was] && !(App.set.nNew && App.set.nNew.uid === was)) { App.nw = null; go('pin', { uid: was }, { replace: true }); return true; }
  if (['en', 'hi', 'mr'].includes(l) && !was) { LANG = l; App.set.lang = l; }
  const c = Sync.cfg();
  App.nw = { w, d: '', s: /^https:\/\/[^\s/]+/.test(s) || /^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(s) ? s : '', st: was ? 'pin1' : c && c.role === 'office' ? 'office' : c && c.role === 'person' && S.users[c.box] ? 'other' : 'digits', uid: was || '' };
  App.me = null; go('njoin', {}, { replace: true }); return true;
};
addEventListener('hashchange', () => { if (App.route && !App.me) nWork(location.hash); });
const srvHere = async () => { if (App.defaultSrv) return App.defaultSrv; try { const j = await (await fetch('server.json', { cache: 'no-store' })).json(); return /^https:\/\/[^\s]+$/.test(j.url || '') ? j.url.replace(/\/+$/, '') : ''; } catch (e) { return ''; } };
async function openLink() {
  const j = App.nw, set = o => { if (App.nw === j) { Object.assign(j, o); render(); } }; set({ st: 'busy', err: '' });
  if (j.show !== undefined) { await sleep(900); return j.d === j.want ? set({ st: 'pin1', uid: j.show, first: true }) : set({ st: 'digits', d: '', err: t('n_jn_wrong', { n: 4 }) }); }
  try {
    const id = await linkId(j.w), saved = await KV.get('nlink'); let txt = saved && saved.id === id ? saved.txt : '', url = '';
    if (!txt) {
      if (navigator.onLine === false) return set({ st: 'net' }); url = j.s || await srvHere(); if (!url) return set({ st: 'net' });
      let r, b = {}; try { r = await fetch(url + '/invite/' + id + '/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: await linkCode(j.w, j.d) }) }); b = await r.json().catch(() => ({})); } catch (e) { return set({ st: 'net' }); }
      if (r.status === 403) return b.left ? set({ st: 'digits', d: '', err: t('n_jn_wrong', { n: b.left }) }) : set({ st: 'gone' });
      if (r.status === 404) return set({ st: 'gone' }); if (!r.ok) return set({ st: 'net' });
      try { txt = await Sync.unlock(await linkKey(j.w, j.d, id), b.blob); } catch (e) { return set({ st: 'gone' }); }
      /* the server has deleted its copy now: keep ours until everything is on this phone */
      await KV.set('nlink', { id, txt }); App.set.lastSrv = url;
    }
    const pack = JSON.parse(txt); if (pack.mode !== App.mode) { App.set.mode = pack.mode; await loadMode(pack.mode); }
    const empty = !S.org, prev = Sync.cfg(), r = await importText(txt); if (!r.ok) return set({ st: 'org', msg: r.msg });
    const uid = pack.for; if (!S.users[uid] || !S.users[uid].active) return set({ st: 'gone' });
    Object.assign(App.set, { nLink: true, introDone: true, lastUser: uid, nNew: { uid, empty, prev }, nUsed: Object.assign({}, App.set.nUsed, { [j.w.slice(0, 10)]: uid }) }); await saveSettings(); await KV.del('nlink');
    set({ st: 'pin1', uid, first: true });
  } catch (e) { console.warn('join', e && e.message); set({ st: 'net' }); }
}
/* numbers that a stranger would try first */
const easyPin = (p, own) => /^(\d)\1+$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p) || p === own || ['2580', '0852', '1212', '1122'].includes(p);
async function ownPin() {
  const j = App.nw, uid = j.uid; j.st = 'save'; render();
  if (j.show !== undefined) { App.nw = null; App.back = null; loginAs(S.users[uid]); return; }
  try { if (App.mode === 'real') await Sign.ensure(uid); } catch (e) { /* the key is made at login */ }
  const salt = rid(10), r = await perform('PIN_UPGRADED', null, { pin: await pinHash(j.pin1, salt), salt, pinLen: 4 }, { as: uid, quiet: true });
  if (!r.ok) { Object.assign(j, { st: 'pin1', pin1: '', pin2: '', err: r.msg || t('err_open') }); render(); return; }
  App.set.nNew = null; App.nw = null; await saveSettings(); try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* the address stays */ }
  App.pinAt = Date.now(); loginAs(S.users[uid]); Sync.soon();
}
ACT.nKey = async v => {
  const j = App.nw; if (!j || j.wait) return; const k = { digits: 'd', pin1: 'pin1', pin2: 'pin2' }[j.st]; if (!k) return;
  try { if (navigator.vibrate) navigator.vibrate(9); } catch (e) { /* no vibration */ }
  const s = v === 'x' ? (j[k] || '').slice(0, -1) : ((j[k] || '') + v).slice(0, 4); j[k] = s; j.err = ''; j.first = false; render(); if (s.length < 4 || v === 'x') return;
  j.wait = true; await sleep(170); j.wait = false; if (App.nw !== j) return;
  if (j.st === 'digits') return openLink();
  if (j.st === 'pin1') { if (easyPin(s, j.d)) { j.err = t('n_jn_easy'); j.pin1 = ''; } else j.st = 'ready'; render(); return; }
  if (j.pin2 !== j.pin1) { Object.assign(j, { err: t('n_jn_diff'), st: 'pin1', pin1: '', pin2: '' }); render(); return; }
  await ownPin();
};
addEventListener('keydown', e => { if (!App.route || App.route.name !== 'njoin' || e.ctrlKey || e.metaKey || e.altKey) return; if (/^\d$/.test(e.key)) ACT.nKey(e.key); else if (e.key === 'Backspace') { e.preventDefault(); ACT.nKey('x'); } });
ACT.nJnAgain = () => { const j = App.nw; if (j.d.length === 4) openLink(); else { j.st = 'digits'; render(); } };
ACT.nJnUse = () => { App.nw.st = 'digits'; render(); };
ACT.nJnStay = () => { const c = Sync.cfg(); App.nw = null; go(c && S.users[c.box] ? 'pin' : 'gate', { uid: c && c.box }, { replace: true }); };
ACT.nJnGate = () => { App.nw = null; go('gate', {}, { replace: true }); };
/* the wrong person: everything the link brought goes off this phone again (only when the phone had no company before) */
ACT.nNotMe = async () => {
  const j = App.nw, n = App.set.nNew || {}; if (j.show !== undefined) { ACT.nJnBack(); return; }
  if (n.empty) { await wipeNamespace(App.ns); await loadMode(App.mode); }
  App.set.sync = Object.assign({}, App.set.sync, { [App.mode]: n.empty ? null : n.prev || null }); Object.assign(App.set, { nNew: null, nUsed: {}, lastUser: null, nLink: false }); await saveSettings(); Object.assign(j, { st: 'notme', uid: '' }); render();
};
ACT.nJnBack = () => { const u = App.back; App.nw = null; App.back = null; if (u) loginAs(u); else go('login', {}, { replace: true }); };

SCREENS.njoin = () => {
  const j = App.nw; if (!j) return SCREENS.gate();
  const u = j.uid && S.users[j.uid], pin = j.st === 'pin1' || j.st === 'pin2', c = Sync.cfg(), num = j.st === 'digits' || pin, val = (j.st === 'digits' ? j.d : j[j.st]) || '';
  const head = { digits: 'n_jn_4', pin1: 'n_jn_pin1', pin2: 'n_jn_pin2' }[j.st], sub = { digits: 'n_jn_door', pin1: 'n_jn_pin1d', pin2: 'n_jn_pin2d' }[j.st];
  App.pageSay = num ? `${u ? t('n_jn_hi') + ' ' + u.name + '. ' : t('n_jn_hi') + ' '}${j.err || t(head)}. ${t(sub)}` : j.msg || (L['n_jn_' + j.st] ? t('n_jn_' + j.st, { name: c && S.users[c.box] ? S.users[c.box].name : '' }) : '');
  const cells = `<div class="n-led ${j.err ? 'bad' : ''}" role="img" aria-label="${val.length} / 4">${[0, 1, 2, 3].map(i => `<i class="${i < val.length ? 'f' : i === val.length ? 'c' : ''}">${i < val.length ? (j.st === 'digits' ? val[i] : '•') : ''}</i>`).join('')}</div>`;
  const keys = `<div class="n-key12">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'].map(k => k === '' ? '<span></span>' : `<button data-a="nKey" data-v="${k}" ${k === 'x' ? `aria-label="${esc(t('remove'))}"` : ''}><i>${k === 'x' ? ic('back') : k}</i></button>`).join('')}</div>`;
  const plate = num ? `<div class="n-ph"><h1>${t(head)}</h1><p class="${j.err ? 'bad' : ''}" ${j.err ? 'role="alert"' : ''}>${j.err ? esc(j.err) : t(sub)}</p></div>${cells}${keys}${j.show !== undefined && j.st === 'digits' ? `<p class="n-hint">🎓 ${t('n_jn_show', { d: j.want })}</p>` : ''}${pin ? `<button class="n-lnk" data-a="nNotMe">${t('n_jn_notme_b')}</button>` : ''}`
    : j.st === 'ready' ? `<div class="n-ph"><h1>${t('n_e_pin_t')}</h1><p>${t('n_e_pin_d')}</p></div><div class="n-led e-see">${[...j.pin1].map(d => `<i class="f">${d}</i>`).join('')}</div>${goBtn('data-a="eIn"', t('n_e_agree'), 'right', 'e-ok')}<p class="e-pv">${t('n_e_priv')}</p><button class="n-lnk" data-a="ePinNo">${t('n_e_pin_no')}</button>`
    : j.st === 'busy' || j.st === 'save' ? `<div class="n-wup" role="status"><i></i><i></i><i></i></div><div class="n-ph"><h1>${t('n_jn_busy')}</h1></div>`
      : `<div class="n-ph n-pm"><span class="n-pi">${ic({ net: 'nonet', gone: 'lock', office: 'office', other: 'person', org: 'warn', notme: 'ok' }[j.st] || 'warn')}</span><h1>${j.st === 'org' ? esc(j.msg || '') : t('n_jn_' + j.st, { name: esc(c && S.users[c.box] ? S.users[c.box].name : '') })}</h1></div>
        ${j.st === 'net' ? goBtn('data-a="nJnAgain"', t('n_jn_again'), 'again') : j.st === 'other' ? goBtn('data-a="nJnStay"', t('n_jn_stay', { name: esc(firstName((S.users[c && c.box] || {}).name)) }), 'lock') + `<button class="btn btn-big" data-a="nJnUse">${t('n_jn_use')}</button>` : goBtn('data-a="nJnGate"', t('n_jn_gate'), 'right')}`;
  return `<main class="n-jn ${u ? 'open' : ''} ${u && j.first ? 'now' : ''}"><div class="n-lbt"><div class="n-lng" role="group" aria-label="${t('language')}">${[['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']].map(([k, l]) => `<button class="${LANG === k ? 'on' : ''}" data-a="setLang" data-v="${k}" aria-pressed="${LANG === k}" lang="${k}">${l}</button>`).join('')}</div><button class="n-ls" data-a="sayPage">${ic('sound')}${t('listen')}</button></div>
    ${hallTop(u, { cls: 'n-jd', hi: t('n_jn_hi') })}
    <section class="n-jp">${plate}</section>${j.show !== undefined ? `<button class="n-lnk n-bk2" data-a="nJnBack">${ic('back')}${t('n_jn_end')}</button>` : ''}</main>`;
};

/* ---------- the page after the first PIN: what is kept, alerts, home screen ---------- */
SCREENS.perms = () => {
  const u = App.me, p = Notify.perm(); App.pageSay = t('pm_say');
  const line = (i, a, b) => `<div class="n-pl"><span class="n-ri">${ob(i)}</span><p><b>${a}</b>${b}</p></div>`;
  return topBar(t('pm_title'), u ? { scene: sceneTop(u, t('pm_title')) } : {}) + `<main class="wrap n-prm">
    <section class="card">${line('shield', t('pn_title'), t('pm_priv_short'))}${fold('pmfull', t('pm_full'), privacyCard(true), { icon: '📄' })}<p class="small"><b>${t('pm_consent')}</b></p></section>
    <section class="card">${line('camera', t('n_pm_later'), t('pm_later'))}</section>
    <section class="card">${line('bell', t('perm_notify'), t('pm_alerts'))}${p === 'default' ? `<button class="btn" data-a="ntfAllow">🔔 ${t('allow_now')}</button>` : p === 'granted' ? `<div class="okbox">✅ ${t('ntf_perm_ok')}</div>` : ''}</section>
    ${App.installEvt && !isInstalled() ? `<section class="card">${line('mobile', t('n_pm_home'), t('n_pm_home_d'))}<button class="btn" data-a="install">📲 ${t('install_app')}</button></section>` : ''}</main>
    <div class="foot"><div class="foot-in">${goBtn('data-a="permsDone"', t('pm_start'), 'right')}</div></div>`;
};
