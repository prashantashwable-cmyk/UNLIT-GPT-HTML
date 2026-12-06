/* AIEC Lift Customer: the new-customer app.
   It never talks to AIEC's database directly. An enquiry is locked on this phone with the AIEC office's public key and
   left in the company server's request box; only an office phone can open it. AIEC's answer comes back in a private box
   that only this phone can open. Nothing here can change a job, a price or a payment. */
'use strict';
const VER = '1.0.0';
const KEY = 'aiec-cust-v1', HANDOVER = 'aiec-cust-handover', OS_URL = '../AIEC-Elevator-OS.html';
const LANGS = [['en', 'English'], ['hi', 'हिंदी'], ['mr', 'मराठी']];

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ALPH[b % ALPH.length]).join('');
const digits = s => String(s || '').replace(/\D/g, '');
const phone10 = s => digits(s).slice(-10);
const validPhone = s => /^[6-9]\d{9}$/.test(phone10(s)) && digits(s).length >= 10;
const nowISO = () => new Date().toISOString();
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/* ---------- saved state (this phone only) ---------- */
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
const S = load();
let saveT = null;
function save(now) {
  clearTimeout(saveT);
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast(t('e_storage'), true); } };
  if (now) w(); else saveT = setTimeout(w, 250);
}
const LIDX = { en: 0, hi: 1, mr: 2 };
function guessLang() { const l = (navigator.language || 'en').slice(0, 2); return LIDX[l] != null ? l : 'en'; }
if (!S.lang) S.lang = guessLang();
/* enquiries, one per building or site. Older versions kept a single one in S.sent / S.outbox: it becomes the first. */
if (S.sent && !S.enqs) { const e = Object.assign({ id: 'E1' }, S.sent); if (S.outbox) e.outbox = S.outbox; if (!e.queued && e.rid) e.sentRid = e.rid; if (S.pack && e.ans && e.ans.st === 'ok') e.pack = S.pack; S.enqs = [e]; }
delete S.sent; delete S.outbox;
if (!Array.isArray(S.enqs)) S.enqs = [];
const enqOf = id => S.enqs.find(e => e.id === id);
const hasOut = () => S.enqs.some(e => e.outbox);
/* light / dark: "auto" follows the phone */
const MQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() { const th = S.theme || 'auto'; document.documentElement.dataset.theme = th === 'dark' || (th === 'auto' && MQ && MQ.matches) ? 'dark' : 'light'; }
if (MQ && MQ.addEventListener) MQ.addEventListener('change', () => { if ((S.theme || 'auto') === 'auto') applyTheme(); });
applyTheme();
function t(k, v) {
  const row = window.L[k]; let s = row ? (row[LIDX[S.lang]] || row[0]) : k;
  if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
}
const tx = arr => esc(arr[LIDX[S.lang]] || arr[0]);
const ic = n => (window.ICONS && window.ICONS[n]) || '';

/* ---------- crypto: the same formats the AIEC office app reads ---------- */
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
const hex = buf => Array.from(new Uint8Array(buf), x => x.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
async function sha256(str) { return hex(await crypto.subtle.digest('SHA-256', enc(str))); }
async function pinHash(pin, salt) {
  const k = await crypto.subtle.importKey('raw', enc(String(pin)), 'PBKDF2', false, ['deriveBits']);
  return 'p2$' + hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc('aiec-pin2:' + salt), iterations: 150000 }, k, 256));
}
async function seal(pub, obj) {
  const office = await crypto.subtle.importKey('raw', unb64(pub.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((pub.length + 3) % 4)), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const mine = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: office }, mine.privateKey, 256);
  const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', bits), 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc(JSON.stringify(obj)));
  return b64(await crypto.subtle.exportKey('raw', mine.publicKey)) + '.' + b64(iv) + '.' + b64(ct);
}
async function joinIds(secret) { const h = await sha256('aiec-join-code|' + secret); return { id: await sha256('aiec-join|' + secret), code: String(100000 + parseInt(h.slice(0, 8), 16) % 900000) }; }
async function codeKey(code, id) {
  const k = await crypto.subtle.importKey('raw', enc(String(code)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc(id), iterations: 150000, hash: 'SHA-256' }, k, 256));
}
async function unlock(raw, blob) {
  const [iv, ct] = String(blob).split('.'), k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, k, unb64(ct)));
}

/* ---------- configuration: AIEC fills config.json; the server address falls back to the main app's ---------- */
const CFG = { server: '', phone: '', whatsapp: '', email: '' };
async function loadConfig() {
  try { const r = await fetch('config.json', { cache: 'no-store' }); if (r.ok) Object.assign(CFG, await r.json()); } catch (e) { /* offline: last known */ }
  if (!CFG.server) { try { const r = await fetch('../server.json', { cache: 'no-store' }); if (r.ok) CFG.server = ((await r.json()) || {}).url || ''; } catch (e) { /* offline */ } }
  try { const o = localStorage.getItem('aiec-cust-srv'); if (o) CFG.server = o; } catch (e) { /* no storage */ }
  CFG.server = /^https?:\/\/[^\s]+$/.test(CFG.server || '') ? CFG.server.replace(/\/+$/, '') : '';
  if (CFG.server) { S.srv = CFG.server; save(); } else if (S.srv) CFG.server = S.srv;
}

/* ---------- the guided enquiry: steps A to F ---------- */
const YN = ['yes', 'no'];
/* the short enquiry: one screen about the building, one for photos, then check and send. Everything else is
   optional, inside "Add more details", because the survey measures it anyway. */
const STEPS = [
  { k: 'sA', fields: [
    { k: 'loc', type: 'loc' },
    { k: 'cat', type: 'tiles', req: true, opts: [['house', 'house'], ['apt', 'apt'], ['shop', 'shop'], ['hospother', 'hosp']] },
    { k: 'age', type: 'tiles', req: true, opts: [['new', 'newb'], ['old', 'oldb']] },
    { k: 'count', type: 'counter', min: 1, max: 20 },
    { k: 'floors', type: 'counter', min: 0, max: 60, dk: true },
    { k: 'when', type: 'choice', req: true, opts: ['3m', '6m', 'later'] }] },
  { k: 'sE', fields: [{ k: 'photos', type: 'photos' }] },
  { k: 'sF', fields: [{ k: 'review', type: 'review' }] }
];
const MORE = [
  { k: 'lift', type: 'tiles', sm: true, opts: [['passenger', 'lift'], ['home', 'house'], ['hosp', 'bed'], ['goods', 'crate'], ['car', 'car'], ['dumb', 'dumb'], ['other', 'info']] },
  { k: 'cap', type: 'choice', dk: true, opts: ['4', '6', '8', '10', '13'] },
  { k: 'shaft', type: 'choice', dk: true, opts: YN, info: 'parts' },
  { k: 'budget', type: 'choice', opts: ['b1', 'b2', 'b3', 'b4', 'bskip'] },
  { k: 'sv', type: 'survey' },
  { k: 'fin', type: 'choice', opts: ['finyes', 'finno', 'finlater'] },
  { k: 'finok', type: 'check', label: 'fin_consent', show: d => d.fin === 'finyes' || d.fin === 'finlater' },
  { k: 'notes', type: 'area', max: 300 }];
const LIFT_GUESS = { house: 'home', apt: 'passenger', shop: 'passenger', hospother: 'hosp' };
const draft = () => { const d = S.draft = S.draft || { photos: [] }; if (d.floors == null || d.floors === '') d.floors = 'dk'; if (!d.shaft) d.shaft = 'dk'; if (!(+d.count >= 1)) d.count = 1; return d; };
const shown = (f, d) => !f.show || f.show(d);
function fieldErr(f, d) {
  const v = d[f.k];
  if (!shown(f, d)) return '';
  if (f.type === 'text' || f.type === 'area') return f.req && !String(v || '').trim() ? 'e_fill' : '';
  if (f.type === 'num') { if (v === 'dk' && f.dk) return ''; if (v === '' || v == null) return f.req ? 'e_fill' : ''; return !(+v >= f.min && +v <= f.max) ? 'e_num' : ''; }
  if (f.type === 'choice') return f.req && !v ? 'e_choose' : '';
  if (f.type === 'check') return f.k === 'finok' && v !== true ? 'e_fin_consent' : '';
  if (f.type === 'tiles') return f.req && !v ? 'e_choose' : '';
  if (f.type === 'loc') return !d.gps && !String(d.addr || '').trim() ? 'e_place' : '';
  if (f.type === 'photos') return (d.photos || []).length < 2 ? 'e_photos' : '';
  if (f.type === 'survey') return d.sv && (d.svd || []).some(x => x && x < today()) ? 'e_sv_past' : '';
  return '';
}
const stepErrs = (i, d) => STEPS[i].fields.map(f => [f.k, fieldErr(f, d)]).filter(x => x[1]);
const moreErrs = d => MORE.map(f => [f.k, fieldErr(f, d)]).filter(x => x[1]);

/* plain values for the review and for the office (the office reads them in English) */
function valText(f, v, li) {
  const w = k => { const r = window.L[k]; return r ? (r[li] || r[0]) : k; };
  if (v === 'dk') return w('dk');
  if (f.type === 'counter') return String(v);
  if (f.type === 'tiles') return w('c_' + v);
  if (f.type === 'choice') return /^\d+$/.test(v) ? (f.k === 'count' && v === '3' ? '3+' : v) : w('c_' + v);
  if (f.type === 'check') return v ? w('c_yes') : '';
  return String(v);
}
function rowsOf(d, li) {
  const w = k => { const r = window.L[k]; return r ? (r[li] || r[0]) : k; }, out = [];
  if (String(d.addr || '').trim()) out.push([w('f_addr'), d.addr.trim()]);
  for (const f of STEPS[0].fields.concat(MORE)) {
    if (!['text', 'area', 'num', 'choice', 'tiles', 'counter'].includes(f.type) || !shown(f, d)) continue;
    const v = d[f.k]; if (v == null || v === '' || (typeof v === 'string' && !v.trim())) continue;
    out.push([w('f_' + f.k), valText(f, typeof v === 'string' ? v.trim() : v, li)]);
  }
  return out;
}
function surveyRows(d, li) {
  if (!d.sv) return [];
  const w = k => { const r = window.L[k]; return r ? (r[li] || r[0]) : k; };
  return [[w('sv_want'), w('c_yes')], [w('sv_d', { n: '' }).replace(/\s+$/, ''), (d.svd || []).filter(Boolean).join(', ')], [w('sv_slot'), d.svslot ? w('c_' + d.svslot) : ''], [w('sv_who'), d.svwho || ''], [w('sv_whoph'), d.svph || ''], [w('sv_access'), d.svacc || '']].filter(r => String(r[1]).trim());
}

/* ---------- photos: made small on the phone so the whole enquiry fits in one locked message ---------- */
function shrink(file) {
  return new Promise(res => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      let out = '';
      for (const [max, q] of [[640, 0.6], [560, 0.5], [460, 0.45], [380, 0.4]]) {
        const sc = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * sc)); c.height = Math.max(1, Math.round(im.height * sc));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q);
        if (out.length < 65000) break;
      }
      URL.revokeObjectURL(url);
      res(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(out) && out.length < 120000 ? out : '');
    };
    im.onerror = () => { URL.revokeObjectURL(url); res(''); };
    im.src = url;
  });
}

/* ---------- one tap fills the place: the phone's location, then the address for it from OpenStreetMap ---------- */
async function fillFromGps() {
  if (!navigator.geolocation) { toast(t('gps_fail'), true); return; }
  R.locBusy = true; render();
  const pos = await new Promise(res => navigator.geolocation.getCurrentPosition(p => res(p), () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }));
  const d = draft();
  if (!pos) { R.locBusy = false; render(); toast(t('gps_fail'), true); return; }
  d.gps = { lat: +pos.coords.latitude.toFixed(6), lng: +pos.coords.longitude.toFixed(6), acc: Math.round(pos.coords.accuracy || 0) };
  if (R.e) delete R.e.loc;
  if (!String(d.addr || '').trim() || d.addrAuto) {
    try {
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${d.gps.lat}&lon=${d.gps.lng}&zoom=18&addressdetails=0&accept-language=${S.lang}`, { signal: ctl.signal });
      clearTimeout(tm);
      const name = r.ok ? String(((await r.json()) || {}).display_name || '').replace(/,\s*India$/i, '').trim() : '';
      if (name) { d.addr = name.slice(0, 200); d.addrAuto = true; } else toast(t('loc_noaddr'));
    } catch (e) { toast(t('loc_noaddr')); }
  }
  R.locBusy = false; save(true); render();
}

/* ---------- routing ---------- */
let R = { name: 'boot' }, unlocked = false, busy = false;
try { unlocked = sessionStorage.getItem('aiec-cust-open') === '1'; } catch (e) { unlocked = false; }
function go(name, p = {}, replace) {
  R = Object.assign({ name }, p); const st = { r: R };
  if (replace) history.replaceState(st, ''); else history.pushState(st, '');
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => { if (e.state && e.state.r) { R = e.state.r; if (!S.acct && !['welcome', 'reg', 'privacy'].includes(R.name)) R = { name: 'welcome' }; render(); } });

function toast(msg, bad) {
  const el = $('#toast'); el.textContent = msg; el.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = 'toast'; }, 4200);
}
const LSHORT = { en: 'EN', hi: 'हि', mr: 'म' };
const themeIc = () => ic(S.theme === 'dark' ? 'moon' : S.theme === 'light' ? 'sun' : 'auto');
const tools = () => `<div class="tools"><details class="lmenu"><summary aria-label="${esc(t('lang_pick'))}">${ic('globe')}<span>${LSHORT[S.lang]}</span></summary><div class="lpop" role="group" aria-label="${esc(t('lang_pick'))}">${LANGS.map(([k, n]) => `<button data-a="lang" data-v="${k}" class="${S.lang === k ? 'on' : ''}" lang="${k}" aria-pressed="${S.lang === k}">${n}</button>`).join('')}</div></details><button class="tbtn" data-a="theme" aria-label="${esc(t('th_' + (S.theme || 'auto')))}" title="${esc(t('th_' + (S.theme || 'auto')))}">${themeIc()}</button></div>`;
const topBar = (title, back) => `<header class="top">${back ? `<button class="iconbtn" data-a="back" aria-label="${esc(t('back'))}">‹</button>` : `<img class="logo" src="icon.svg" alt="">`}<h1>${esc(title)}</h1>${tools()}</header>`;
const NAV = [['home', 'house', 'n_home'], ['explore', 'lift', 'n_explore'], ['track', 'track', 'n_enq'], ['quotes', 'quotes', 'n_quotes'], ['profile', 'profile', 'n_profile']];
const nav = cur => `<nav class="nav">${NAV.map(([r, i, k]) => `<button data-a="nav" data-v="${r}" class="${cur === r ? 'on' : ''}"${cur === r ? ' aria-current="page"' : ''}><span>${ic(i)}</span>${esc(t(k))}</button>`).join('')}</nav>`;
const langRow = () => `<div class="langs" role="group" aria-label="${esc(t('lang_pick'))}">${LANGS.map(([k, n]) => `<button data-a="lang" data-v="${k}" class="${S.lang === k ? 'on' : ''}" lang="${k}">${n}</button>`).join('')}</div>`;

/* ---------- screens ---------- */
const V = {};
V.welcome = () => `<main class="hero"><div class="htools">${tools()}</div><img src="icon.svg" alt="" class="hero-logo"><p class="co">${esc(t('co'))}</p><h1 class="app">${esc(t('app'))}</h1><p class="tag">${esc(t('tagline'))}</p><div class="hero-art">${ART('home')}</div>
  <p class="lbl">${esc(t('lang_pick'))}</p>${langRow()}
  <ol class="how"><li><span>1</span>${esc(t('how1'))}</li><li><span>2</span>${esc(t('how2'))}</li><li><span>3</span>${esc(t('how3'))}</li></ol>
  <button class="btn gold big" data-a="start">${esc(t('start'))}</button>
  <a class="btn ghost" href="${OS_URL}">${esc(t('have_acc'))}</a>
  <p class="small center"><button class="link" data-a="go" data-v="privacy">${esc(t('privacy_read'))}</button></p></main>`;

V.reg = () => { const f = R.f || (R.f = {});
  return topBar(t('reg_t'), true) + `<main class="wrap"><p class="say">${esc(t('reg_say'))}</p>
  ${inp('r_name', 'f_name', f.name, { max: 60, ac: 'name' })}${inp('r_phone', 'f_phone', f.phone, { type: 'tel', mode: 'tel', max: 13, ac: 'tel' })}${inp('r_email', 'f_email', f.email, { type: 'email', max: 80, ac: 'email' })}
  ${inp('r_pin1', 'f_pin1', '', { type: 'password', mode: 'numeric', max: 6, ac: 'new-password' })}${inp('r_pin2', 'f_pin2', '', { type: 'password', mode: 'numeric', max: 6, ac: 'new-password' })}
  <p class="small muted">${ic('lock')} ${esc(t('pin_why'))}</p>
  <label class="check"><input type="checkbox" id="r_ok"> <span>${esc(t('consent_data'))}</span></label>
  <p class="small"><button class="link" data-a="go" data-v="privacy">${esc(t('privacy_read'))}</button></p>
  <div class="note">${ic('info')} ${esc(t('otp_later'))}</div><div id="err" role="alert"></div>
  <button class="btn gold big" data-a="register">${esc(t('cont'))}</button></main>`; };

V.unlock = () => `<main class="hero"><div class="htools">${tools()}</div><img src="icon.svg" alt="" class="hero-logo"><h1 class="app">${esc(t('unlock_t'))}</h1><p class="tag">${esc(S.acct.name)}</p>
  <p class="lbl">${esc(t('unlock_say'))}</p>${inp('u_pin', 'f_pin', '', { type: 'password', mode: 'numeric', max: 6, big: true, ac: 'current-password' })}<div id="err" role="alert"></div>
  <button class="btn gold big" data-a="unlock">${esc(t('cont'))}</button>${langRow()}
  <p class="small center"><button class="link" data-a="forgot">${esc(t('forgot'))}</button></p></main>`;

const queuedLine = e => e && ['srv_down', 'send_fail', 'no_server'].includes(e.why) ? 'st1s' : 'st1q';
function stage(e) { if (!e) return null; if (e.queued) return 'queued'; return e.ans ? e.ans.st : 'review'; }
const anyOk = () => S.enqs.find(e => stage(e) === 'ok');
const stIc = st => ic(st === 'ok' ? 'ok' : st === 'more' ? 'edit' : st === 'no' ? 'no' : st === 'queued' ? 'up' : 'clock');
const stTxt = (st, e) => t(st === 'ok' ? 'st3' : st === 'more' ? 'st3m' : st === 'no' ? 'st3n' : st === 'queued' ? queuedLine(e) : 'st2');
const enqCard = e => { const st = stage(e); return `<button class="card status" data-a="enq" data-v="${e.id}"><span class="ic">${stIc(st)}</span><span class="grow"><b>${esc(e.title || t('h_status'))}</b><br><span class="small">${esc(stTxt(st, e))}</span><br><span class="small muted">${esc(e.ref)}</span></span><span class="chev">›</span></button>`; };
/* a short name for an enquiry: the first part of the address and the lift */
const titleOf = d => { const a = String(d.addr || '').split(',')[0].trim().slice(0, 40) || t('h_status'); return d.lift ? a + ' · ' + t('c_' + d.lift) : a; };
const newBtn = (gold, hasDraft) => `<button class="btn ${gold ? 'gold ' : ''}big" data-a="wizStart">${ic('lift')} ${esc(t(hasDraft ? (S.draft.editOf ? 'h_continue_ed' : 'h_continue') : S.enqs.length ? 'h_another' : 'h_new'))}</button>`;
const draftStarted = () => { const d = S.draft; return !!d && (Object.keys(d).some(k => !['photos', 'floors', 'shaft', 'count', 'moreOpen'].includes(k) && d[k] !== '' && d[k] != null && d[k] !== false) || !!(d.photos && d.photos.length)); };
V.home = () => {
  const ok = anyOk(), hasDraft = draftStarted();
  return topBar(t('app')) + `<main class="wrap"><h2 class="hello">${esc(t('hello', { n: S.acct.name.split(' ')[0] }))}</h2><p class="say">${esc(t('home_say'))}</p>
  ${S.enqs.map(enqCard).join('')}
  ${ok ? `<button class="btn gold big" data-a="openOS" data-v="${ok.id}">${ic('key')} ${esc(t('tr_open'))}</button>` : ''}${newBtn(!ok, hasDraft)}
  <div class="tiles">
    <button class="tile" data-a="nav" data-v="explore"><span>${ic('lift')}</span>${esc(t('h_explore'))}</button>
    <button class="tile" data-a="survey"><span>${ic('survey')}</span>${esc(t('h_survey'))}<small>${esc(t('h_survey_d'))}</small></button>
    <button class="tile" data-a="nav" data-v="quotes"><span>${ic('quotes')}</span>${esc(t('h_quotes'))}<small>${esc(t(ok ? 'st4d' : 'h_quotes_d'))}</small></button>
    <button class="tile" data-a="go" data-v="help"><span>${ic('chat')}</span>${esc(t('h_help'))}</button>
  </div>
  <details class="card"${S.enqs.length ? '' : ' open'}><summary>${ic('list')} ${esc(t('j_t'))}</summary>${journey(S.enqs.length ? (ok ? 1 : 0) : null)}</details>
  <p class="small muted center">${ic('siren')} ${esc(t('emergency'))}</p></main>` + nav('home');
};

const ART = k => (window.ART && window.ART[k]) || '';
const liftOf = k => window.LIFTS.find(y => y.k === k) || window.LIFTS[0];
/* AIEC's own photos, shown only when AIEC has added some to content.js */
function photosHtml(k) {
  const ph = (window.PHOTOS || []).filter(p => p && /^photos\/[\w.-]+\.(jpe?g|png|webp)$/i.test(p.file || '') && (!k || p.lift === k));
  return ph.length ? `<h2>${esc(t('ph_t'))}</h2><div class="pgrid">${ph.map(p => `<figure class="pcard"><img src="${esc(p.file)}" alt="${tx(p.t)}" loading="lazy"><figcaption>${tx(p.t)}</figcaption></figure>`).join('')}</div>` : '';
}
const pcard = x => `<button class="pcard" data-a="lift" data-v="${x.k}">${ART(x.k)}<b>${tx(x.t)}</b></button>`;
V.explore = () => topBar(t('ex_t')) + `<main class="wrap"><p class="say">${esc(t('ex_say'))}</p>
  <div class="duo"><button class="card feat" data-a="go" data-v="suggest">${ic('search')}<b>${esc(t('sg_t'))}</b><span class="small muted">${esc(t('sg_d'))}</span></button><button class="card feat" data-a="go" data-v="parts">${ic('info')}<b>${esc(t('pa_t'))}</b><span class="small muted">${esc(t('pa_d'))}</span></button></div>
  <h2>${esc(t('ex_types'))}</h2><div class="pgrid">${window.LIFTS.filter(x => !x.info).map(pcard).join('')}</div>
  <h2>${esc(t('ex_learn'))}</h2><div class="pgrid">${window.LIFTS.filter(x => x.info).map(pcard).join('')}<button class="pcard" data-a="go" data-v="parts">${window.PARTS_ART || ''}<b>${esc(t('pa_t'))}</b></button></div>
  ${photosHtml()}</main>` + nav('explore');
V.lift = () => { const x = liftOf(R.k);
  const ppl = x.ppl ? `<h3>${esc(t('ex_ppl'))}</h3><div class="ppl">${x.ppl.map(n => `<span class="pp">${ic('person')}${esc(t('ppl_n', { n }))}</span>`).join('')}</div>${x.wc ? `<p class="small">${ic('wheel')} ${esc(t('ppl_wc'))}</p>` : ''}`
    : x.bed ? `<h3>${esc(t('ex_ppl'))}</h3><p class="small">${ic('bed')} ${esc(t('ppl_bed'))}</p>` : '';
  return topBar(x.t[LIDX[S.lang]], true) + `<main class="wrap"><div class="card"><div class="hero-pic">${ART(x.k)}</div>${x.cap ? `<p class="small muted center">${tx(x.cap)}</p>` : ''}
  <h3>${esc(t('ex_for'))}</h3><p>${tx(x.for)}</p><h3>${esc(t('ex_needs'))}</h3><p>${tx(x.needs)}</p><button class="link small" data-a="go" data-v="parts">${ic('info')} ${esc(t('pa_t'))}</button>
  <h3>${esc(t('ex_opts'))}</h3><p>${tx(x.opts)}</p>${ppl}<h3>${esc(t('ex_note'))}</h3><p>${tx(x.note)}</p></div>
  ${photosHtml(x.k)}<div class="note">${ic('search')} ${esc(t('ex_check'))}</div><button class="btn gold big" data-a="liftAsk" data-v="${x.k}">${esc(t('ex_ask'))}</button></main>`; };
V.parts = () => topBar(t('pa_t'), true) + `<main class="wrap"><p class="say">${esc(t('pa_say'))}</p><div class="card">${window.PARTS_ART || ''}</div>
  ${window.PARTS.map((p, i) => `<details class="card part" id="pt_${p.k}"><summary><span class="pn">${i + 1}</span>${tx(p.t)}</summary><p>${tx(p.d)}</p></details>`).join('')}
  <div class="note">${ic('search')} ${esc(t('ex_check'))}</div></main>`;

/* "Which lift suits me?": three taps, then a suggestion that can start the enquiry with the answers filled in */
const USES = [['family', 'house'], ['people', 'apt'], ['patients', 'bed'], ['goods', 'crate'], ['cars', 'car'], ['food', 'dumb']];
function suggest(q) {
  const k = { patients: 'hospital', goods: 'goods', cars: 'car', food: 'dumb' }[q.use] || { house: 'home', apt: 'residential', shop: 'commercial' }[q.cat] || 'passenger';
  return [k, q.age === 'old' && ['home', 'residential', 'passenger', 'commercial'].includes(k) ? 'external' : null];
}
V.suggest = () => { const q = R.sg || (R.sg = {});
  const ask = (key, label, opts, pre) => `<div class="field"><p class="flabel">${esc(label)}</p><div class="btiles${opts.length > 4 ? ' sm' : ''}" role="group">${opts.map(([o, i]) => `<button class="btile${q[key] === o ? ' on' : ''}" data-a="sg" data-k="${key}" data-v="${o}" aria-pressed="${q[key] === o}"><span>${ic(i)}</span>${esc(t(pre + o))}</button>`).join('')}</div></div>`;
  const card = k => { const x = liftOf(k); return `<div class="card sres">${ART(k)}<b>${tx(x.t)}</b><p class="small muted">${tx(x.for)}</p><div class="row wrapw"><button class="btn gold" data-a="sgGo" data-v="${k}">${esc(t('sg_go'))}</button><button class="btn" data-a="lift" data-v="${k}">${esc(t('sg_more'))}</button></div></div>`; };
  let h = ask('use', t('sg_q1'), USES, 'c_u_');
  if (q.use) h += ask('cat', t('f_cat'), STEPS[0].fields[1].opts, 'c_');
  if (q.use && q.cat) h += ask('age', t('f_age'), STEPS[0].fields[2].opts, 'c_');
  if (q.use && q.cat && q.age) { const [k, also] = suggest(q);
    h += `<h2 id="sgRes">${esc(t('sg_res'))}</h2>${card(k)}${also ? `<h3>${esc(t('sg_also'))}</h3>${card(also)}` : ''}<div class="note">${ic('info')} ${esc(t('sg_only'))}</div><p class="center"><button class="link" data-a="sgAgain">${esc(t('sg_again'))}</button></p>`; }
  return topBar(t('sg_t'), true) + `<main class="wrap"><p class="say">${esc(t('sg_d'))}</p>${h}</main>`; };

/* the whole journey; "cur" lights the step the customer is at (compact: only that step is explained) */
const journey = (cur, compact) => `<ol class="jny">${window.JOURNEY.map((j, i) => `<li class="${cur == null ? '' : i < cur ? 'done' : i === cur ? 'now' : ''}"><span class="jic">${ic(j.ic)}</span><div><b>${tx(j.t)}</b>${i === cur ? ` <span class="here">${esc(t('j_here'))}</span>` : ''}${!compact || i === cur ? `<p class="small muted">${tx(j.d)}</p>` : ''}</div></li>`).join('')}</ol>`;

function inp(id, label, val, o = {}) {
  return `<div class="field"><label for="${id}">${esc(t(label))}${o.opt ? ` <span class="muted">(${esc(t('opt'))})</span>` : ''}</label><input class="in${o.big ? ' big' : ''}" id="${id}" type="${o.type || 'text'}"${o.mode ? ` inputmode="${o.mode}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}${o.f ? ` data-f="${o.f}"` : ''}${o.min != null ? ` min="${o.min}"` : ''}${o.maxv != null ? ` max="${o.maxv}"` : ''} value="${esc(val == null ? '' : val)}"></div>`;
}
const errBox = (k, e) => e && e[k] ? `<p class="ferr" role="alert">${ic('warn')} ${esc(t(e[k]))}</p>` : '';
function fieldHtml(f, d, e) {
  if (!shown(f, d)) return '';
  const v = d[f.k], lab = `${esc(t(f.label || 'f_' + f.k))}${!f.req && ['text', 'num', 'area', 'choice'].includes(f.type) && f.k !== 'sw' && f.k !== 'sd' ? ` <span class="muted">(${esc(t('opt'))})</span>` : ''}`;
  const wrap = h => `<div class="field" id="fld_${f.k}">${h}${errBox(f.k, e)}</div>`;
  if (f.type === 'text') return wrap(`<label for="w_${f.k}">${lab}</label><input class="in" id="w_${f.k}" data-f="${f.k}" maxlength="${f.max}" value="${esc(v || '')}">`);
  if (f.type === 'area') return wrap(`<label for="w_${f.k}">${lab}</label><textarea class="in" id="w_${f.k}" data-f="${f.k}" maxlength="${f.max}" rows="3">${esc(v || '')}</textarea>`);
  if (f.type === 'num') return wrap(`<label for="w_${f.k}">${lab}</label><div class="row"><input class="in grow" id="w_${f.k}" data-f="${f.k}" type="number" inputmode="numeric" min="${f.min}" max="${f.max}" value="${v === 'dk' || v == null ? '' : esc(v)}"${v === 'dk' ? ' disabled' : ''}>${f.dk ? `<button class="chip${v === 'dk' ? ' on' : ''}" data-a="dk" data-k="${f.k}" aria-pressed="${v === 'dk'}">${esc(t('dk'))}</button>` : ''}</div>`);
  if (f.type === 'choice') return wrap(`<p class="flabel">${lab}</p><div class="chips" role="group">${f.opts.concat(f.dk ? ['dk'] : []).map(o => `<button class="chip${v === o ? ' on' : ''}" data-a="pick" data-k="${f.k}" data-v="${o}" aria-pressed="${v === o}">${esc(valText(f, o, LIDX[S.lang]))}</button>`).join('')}</div>${f.info ? `<button class="link small" data-a="go" data-v="${f.info}">${ic('info')} ${esc(t('sh_info'))}</button>` : ''}`);
  if (f.type === 'tiles') return wrap(`<p class="flabel">${esc(t('f_' + f.k))}${f.req ? '' : ` <span class="muted">(${esc(t('opt'))})</span>`}</p><div class="btiles${f.sm ? ' sm' : ''}" role="group">${f.opts.map(([o, i]) => `<button class="btile${v === o ? ' on' : ''}" data-a="pick" data-k="${f.k}" data-v="${o}" aria-pressed="${v === o}"><span>${ic(i)}</span>${esc(t('c_' + o))}</button>`).join('')}</div>`);
  if (f.type === 'counter') return wrap(`<p class="flabel">${esc(t('f_' + f.k))}</p><div class="counter"><button class="cbtn" data-a="cnt" data-k="${f.k}" data-v="-1" aria-label="−">−</button><b class="cval" id="cnt_${f.k}">${v === 'dk' ? esc(t('dk')) : esc(v)}</b><button class="cbtn" data-a="cnt" data-k="${f.k}" data-v="1" aria-label="+">+</button>${f.dk && v !== 'dk' ? `<button class="chip" data-a="cntDk" data-k="${f.k}">${esc(t('dk'))}</button>` : ''}</div>${f.k === 'count' && +v > 1 ? `<p class="small muted">${ic('info')} ${esc(t('count_hint'))}</p>` : ''}`);
  if (f.type === 'loc') return wrap(`${d.gps ? `<div class="okbox">${ic('pin')} ${esc(t(d.addrAuto ? 'loc_filled' : 'gps_ok'))} (±${Math.round(d.gps.acc || 0)} m) <button class="link" data-a="gpsDel">${esc(t('gps_rm'))}</button></div>` : `<button class="btn gold big" data-a="gps"${R.locBusy ? ' disabled' : ''}>${ic('pin')} ${esc(t(R.locBusy ? 'loc_busy' : 'loc_use'))}</button><p class="small muted center">${esc(t('gps_why'))}</p>`}
    <label for="w_addr">${esc(t('f_addr'))}</label><textarea class="in" id="w_addr" data-f="addr" maxlength="200" rows="2" placeholder="${esc(t('addr_ph'))}">${esc(d.addr || '')}</textarea>`);
  if (f.type === 'check') return wrap(`<label class="check"><input type="checkbox" data-c="${f.k}"${v ? ' checked' : ''}> <span>${esc(t(f.label))}</span></label>`);
  if (f.type === 'survey') return `<div class="field" id="fld_sv"><label class="check switch"><input type="checkbox" data-c="sv"${d.sv ? ' checked' : ''}> <span><b>${ic('survey')} ${esc(t('sv_want'))}</b><br><span class="small muted">${esc(t('sv_say'))}</span></span></label>
    ${d.sv ? `${inp('w_svd0', 'sv_d1', (d.svd || [])[0] || '', { type: 'date', f: 'svd.0', min: today(), opt: true })}<div class="chips">${['morning', 'afternoon', 'evening', 'any'].map(o => `<button class="chip${d.svslot === o ? ' on' : ''}" data-a="pick" data-k="svslot" data-v="${o}" aria-pressed="${d.svslot === o}">${esc(t('c_' + o))}</button>`).join('')}</div>` : ''}${errBox('sv', e)}</div>`;
  if (f.type === 'photos') { const ph = d.photos || [], box = (n, k) => ph[n] ? `<div class="ph"><img src="${ph[n].data}" alt="${esc(t(k))}"><button class="chip" data-a="phDel" data-v="${n}">✕ ${esc(t('ph_del'))}</button></div>` : `<label class="phbox"><input type="file" accept="image/*" class="phIn" hidden${n >= 2 ? ' multiple' : ''}><span>${ic('camera')}</span>${esc(t(k))}</label>`;
    return wrap(`<p class="small muted">${esc(t('ph_why'))}</p><div class="photos">${box(0, 'ph_front')}${box(1, 'ph_place')}${ph.length >= 2 ? box(2, 'ph_more') : ''}${ph[3] ? box(3, 'ph_more') : ''}</div>`); }
  if (f.type === 'gps') return wrap(`<p class="flabel">${ic('pin')} ${esc(t('gps_ask'))} <span class="muted">(${esc(t('opt'))})</span></p><p class="small muted">${esc(t('gps_why'))}</p>
    ${d.gps ? `<div class="okbox">${ic('ok')} ${esc(t('gps_ok'))} (±${Math.round(d.gps.acc || 0)} m)</div><button class="chip" data-a="gpsDel">✕ ${esc(t('gps_rm'))}</button>` : `<button class="btn" data-a="gps">${ic('pin')} ${esc(t('gps_ask'))}</button>`}`);
  if (f.type === 'review') return reviewHtml(d);
  return '';
}
function reviewHtml(d) {
  const li = LIDX[S.lang], f0 = STEPS[0].fields, val = k => { const f = f0.find(x => x.k === k); return d[k] ? valText(f, d[k], li) : '—'; };
  const rows = [[ic('pin'), d.addr || (d.gps ? t('gps_ok') : '—')], [esc(t('f_cat')), val('cat') + ' · ' + val('age')], [esc(t('f_count')), String(d.count || 1)], [esc(t('f_floors')), val('floors')], [esc(t('f_when')), val('when')], [ic('camera'), String((d.photos || []).length)], [ic('profile'), S.acct.name + ' · ' + S.acct.phone]];
  const mErr = moreErrs(d);
  return `<div class="card">${rows.map(r => `<div class="kv"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}<button class="chip" style="margin-top:8px" data-a="wizGo" data-v="0">${ic('edit')} ${esc(t('rv_edit'))}</button></div>
  <details class="card more"${d.moreOpen || mErr.length || R.openMore ? ' open' : ''} id="moreBox"><summary>${ic('plus')} ${esc(t('more_t'))} <span class="muted small">(${esc(t('opt'))})</span></summary><p class="small muted">${esc(t('more_say'))}</p>${MORE.map(f => fieldHtml(f, d, R.e)).join('')}</details>
  ${d.editOf && enqOf(d.editOf) ? `<div class="warnbox">${ic('edit')} ${esc(t('ed_warn', { r: enqOf(d.editOf).ref }))} <button class="link" data-a="newInstead">${esc(t('ed_new'))}</button></div>` : S.enqs.length ? `<div class="note">${ic('info')} ${esc(t('sep_note'))}</div>` : ''}
  <label class="check"><input type="checkbox" data-c="sendok"${d.sendok ? ' checked' : ''}> <span>${esc(t('consent_send'))}</span></label>${errBox('sendok', R.e)}`;
}
V.wiz = () => {
  const d = draft(), i = Math.min(Math.max(0, R.i || 0), STEPS.length - 1), s = STEPS[i], last = i === STEPS.length - 1;
  return topBar(t(d.editOf && enqOf(d.editOf) ? 'ed_t' : 'wz_t'), true) + `<main class="wrap"><div class="steps" aria-hidden="true">${STEPS.map((x, j) => `<span class="${j < i ? 'done' : j === i ? 'now' : ''}"></span>`).join('')}</div>
  <h2>${esc(t(s.k))} <span class="muted small">${i + 1}/${STEPS.length}</span></h2>
  ${s.fields.map(f => fieldHtml(f, d, R.e)).join('')}<div id="err" role="alert"></div></main>
  <div class="foot"><div class="foot-in">${i > 0 ? `<button class="btn" data-a="wizPrev">‹ ${esc(t('prev'))}</button>` : ''}${last ? `<button class="btn gold grow" data-a="send"${busy ? ' disabled' : ''}>${ic('send')} ${esc(t(busy ? 'sending' : 'send'))}</button>` : `<button class="btn gold grow" data-a="wizNext">${esc(t('next'))} ›</button>`}</div></div>`;
};

V.track = () => {
  const es = S.enqs, s = enqOf(R.id) || (es.length === 1 ? es[0] : null);
  if (!es.length) return topBar(t('tr_t')) + `<main class="wrap"><div class="card center"><p>${esc(t('tr_none'))}</p>${draftStarted() ? `<p class="small muted">${esc(t('tr_draft'))}</p>` : ''}${newBtn(true, draftStarted())}</div></main>` + nav('track');
  if (!s) return topBar(t('tr_list')) + `<main class="wrap"><p class="say">${esc(t('tr_list_say'))}</p>${es.map(enqCard).join('')}${newBtn(false, draftStarted())}</main>` + nav('track');
  const st = stage(s), step = (state, title, d) => `<li class="${state}"><span class="dot">${state === 'done' ? '✓' : state === 'now' ? '●' : ''}</span><div><b>${esc(title)}</b>${d ? `<p class="small">${d}</p>` : ''}</div></li>`;
  const a = s.ans || {};
  const out = st === 'ok' ? step('done', t('st3')) : st === 'more' ? step('now', t('st3m'), `<b>${esc(t('tr_note'))}:</b> ${esc(a.note || '')}`) : st === 'no' ? step('now', t('st3n'), a.note ? `<b>${esc(t('tr_note'))}:</b> ${esc(a.note)}` : '') : step('', t('st3'));
  const canEdit = st !== 'ok' && s.form;
  return topBar(es.length > 1 ? t('tr_one') : t('tr_t'), es.length > 1) + `<main class="wrap"><div class="card"><p class="small muted">${esc(s.title || '')}</p><p class="small muted">${esc(t('tr_ref'))}</p><p class="ref">${esc(s.ref)}</p>
    <ol class="track">${step(st === 'queued' ? 'now' : 'done', t(st === 'queued' ? queuedLine(s) : 'st1'), st === 'queued' ? '' : esc(fmt(s.sentAt)))}${step(st === 'review' ? 'now' : st === 'queued' ? '' : 'done', t('st2'), st === 'review' ? esc(t('st2d')) : '')}${out}${step(st === 'ok' ? 'now' : '', t('st4'), esc(t('st4d')))}</ol></div>
  ${st === 'queued' ? `<div class="warnbox">${ic('up')} ${esc(t(s.why || R.qmsg || 'sent_queued'))}</div><button class="btn gold big" data-a="retry"${busy ? ' disabled' : ''}>${ic('retry')} ${esc(t(busy ? 'sending' : 'retry'))}</button>` : ''}
  ${st === 'review' ? `<button class="btn big" data-a="check"${busy ? ' disabled' : ''}>${ic('retry')} ${esc(t('tr_check'))}</button>${s.checked ? `<p class="small muted center">${esc(t('tr_checked', { t: fmt(s.checked) }))}</p>` : ''}` : ''}
  ${st === 'ok' ? `<div class="okbox">${ic('ok')} ${esc(t('tr_open_d'))}</div><button class="btn gold big" data-a="openOS" data-v="${s.id}">${ic('key')} ${esc(t('tr_open'))}</button><p class="small muted">${ic('info')} ${esc(t('tr_edit_acc'))}</p>` : ''}
  ${canEdit ? `<button class="btn ${st === 'more' ? 'gold ' : ''}big" data-a="edit" data-v="${s.id}">${ic('edit')} ${esc(t(st === 'more' ? 'tr_fix' : 'tr_edit'))}</button>` : ''}
  ${s.survey ? `<div class="note">${ic('survey')} <b>${esc(t('tr_survey'))}</b> · ${esc(t('tr_survey_d'))}</div>` : ''}
  <div class="card"><h3>${esc(t('j_t'))}</h3>${journey(st === 'ok' ? 1 : 0, true)}</div>
  <details class="card"><summary>${ic('list')} ${esc(t('tr_sent_what'))}</summary>${(s.rows || []).map(r => `<div class="kv"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}<div class="kv"><span>${esc(t('f_photos'))}</span><b>${s.nPhotos || 0}</b></div></details>
  <p class="small muted center">${ic('siren')} ${esc(t('emergency'))}</p></main>` + nav('track');
};

V.quotes = () => topBar(t('q_t')) + `<main class="wrap"><h2>${esc(t('q_how'))}</h2>
  <div class="card"><h3>${ic('apt')} ${esc(t('q_a'))}</h3><p>${esc(t('q_a_d'))}</p></div>
  <div class="card"><h3>${ic('sign')} ${esc(t('q_b'))}</h3><p>${esc(t('q_b_d'))}</p><div class="note">${esc(t('q_b_note'))}</div></div>
  <div class="card"><h3>${ic('quotes')} ${esc(t('q_compare_on'))}</h3><p>${esc(t('q_list'))}</p></div>
  <div class="note">${ic('doc')} ${esc(t('q_where'))}</div>
  ${anyOk() ? `<button class="btn gold big" data-a="openOS" data-v="${anyOk().id}">${ic('key')} ${esc(t('tr_open'))}</button>` : newBtn(true, draftStarted())}</main>` + nav('quotes');

V.profile = () => topBar(t('pf_t')) + `<main class="wrap"><div class="card"><b>${esc(S.acct.name)}</b><br><span class="muted">${ic('phone')} ${esc(S.acct.phone)}${S.acct.email ? ` · ${ic('mail')} ` + esc(S.acct.email) : ''}</span></div>
  <h3>${esc(t('pf_lang'))}</h3>${langRow()}
  <div class="list"><button class="card row" data-a="go" data-v="help"><span class="ic">${ic('chat')}</span><span class="grow">${esc(t('hp_t'))}</span><span class="chev">›</span></button>
  <button class="card row" data-a="go" data-v="privacy"><span class="ic">${ic('lock')}</span><span class="grow">${esc(t('privacy_t'))}</span><span class="chev">›</span></button>
  <button class="card row" data-a="lock"><span class="ic">${ic('key')}</span><span class="grow">${esc(t('pf_lock'))}</span><span class="chev">›</span></button></div>
  <div class="card"><h3>${esc(t('pf_data'))}</h3><p class="small">${esc(t('pf_data_d'))}</p>
  ${R.del ? `<div class="warnbox">${esc(t('pf_delete_q'))}</div><div class="row"><button class="btn bad" data-a="wipe">${esc(t('yes_remove'))}</button><button class="btn" data-a="delNo">${esc(t('cancel'))}</button></div>` : `<button class="btn bad" data-a="delAsk">${ic('trash')} ${esc(t('pf_delete'))}</button>`}</div>
  <p class="small muted center">${esc(t('version', { v: VER }))}</p></main>` + nav('profile');

V.help = () => { const ph = digits(CFG.phone), wa = digits(CFG.whatsapp);
  return topBar(t('hp_t'), true) + `<main class="wrap">
  <div class="card">${ph || wa || CFG.email ? `<div class="row wrapw">${ph ? `<a class="btn gold" href="tel:+${ph.length === 10 ? '91' + ph : ph}">${ic('phone')} ${esc(t('call'))}</a>` : ''}${wa ? `<a class="btn" href="https://wa.me/${wa.length === 10 ? '91' + wa : wa}" target="_blank" rel="noopener">${ic('chat')} ${esc(t('wa'))}</a>` : ''}${CFG.email ? `<a class="btn" href="mailto:${esc(CFG.email)}">${ic('mail')} ${esc(t('mail'))}</a>` : ''}</div>` : `<p class="small muted">${esc(t('no_contact'))}</p>`}</div>
  ${window.FAQ.map(([q, a]) => `<details class="card"><summary>${tx(q)}</summary><p>${tx(a)}</p></details>`).join('')}
  <div class="warnbox">${ic('siren')} ${esc(t('emergency'))}</div></main>`; };
V.privacy = () => topBar(t('privacy_t'), true) + `<main class="wrap"><div class="card prose">${esc(t('privacy_body')).replace(/\n/g, '<br>')}</div></main>`;

function fmt(iso) { if (!iso) return ''; try { return new Date(iso).toLocaleString(S.lang === 'en' ? 'en-IN' : S.lang + '-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso.slice(0, 16).replace('T', ' '); } }

function render() {
  document.documentElement.lang = S.lang;
  if (!S.acct && !['welcome', 'reg', 'privacy'].includes(R.name)) R = { name: 'welcome' };
  if (S.acct && !unlocked && R.name !== 'unlock') R = { name: 'unlock', next: R.name === 'boot' ? 'home' : R.name };
  const v = V[R.name] || V.home;
  $('#app').innerHTML = v();
  document.title = t('app');
}

/* ---------- sending: locked for the office, success only when the server says so ---------- */
async function officeKey(url) {
  const r = await fetch(url + '/pubkey', { cache: 'no-store' });
  if (!r.ok) throw Object.assign(new Error('srv'), { http: r.status });
  const k = ((await r.json()) || {}).key || '';
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(k)) throw Object.assign(new Error('srv'), { http: 500 });
  return k;
}
function buildEnquiry(d, ed) {
  const a = S.acct, rq = 'R' + rid(8), li = 0, prev = ed && ed.sentRid && stage(ed) !== 'ok' ? ed.sentRid : undefined;
  const ref = ed ? ed.ref : 'AIEC-ENQ-' + new Date().getFullYear() + '-' + rq.slice(1);
  const others = S.enqs.filter(e => e !== ed).map(e => e.ref).join(', ').slice(0, 200);
  const address = String(d.addr || '').trim().replace(/\s+/g, ' ').slice(0, 200);
  const rows = rowsOf(d, li).concat(a.email ? [['Email', a.email]] : [], others ? [[window.L.f_others[0], others]] : []).slice(0, 40).map(r => [String(r[0]).slice(0, 60), String(r[1]).slice(0, 200)]);
  const o = {
    v: 2, kind: 'enq', rid: rq, t: nowISO(), name: a.name.slice(0, 60), phone: phone10(a.phone), salt: a.salt, pin: a.pin, pinLen: a.pinLen, secret: rid(24),
    address, landmark: '', tower: '', gps: d.gps ? { lat: +d.gps.lat, lng: +d.gps.lng, acc: +d.gps.acc || 0 } : null,
    shaft: d.shaft === 'dk' ? 'unknown' : d.shaft, floors: d.floors === 'dk' || d.floors === '' || d.floors == null ? null : +d.floors, bType: d.age, need: d.when,
    photos: (d.photos || []).slice(0, 4).map((p, i) => ({ data: p.data, label: 'photo ' + (i + 1), t: p.t || nowISO(), gps: null })),
    more: { src: 'custapp', ref, lang: S.lang, survey: !!d.sv, rows, svRows: surveyRows(d, li).map(r => [String(r[0]).slice(0, 60), String(r[1]).slice(0, 200)]) }
  };
  if (prev) o.prev = prev;
  if (d.fin === 'finyes' || d.fin === 'finlater') o.fin = { want: d.fin === 'finyes' ? 'yes' : 'unsure', ok: true, v: 1 };
  return o;
}
/* a failed connection: the phone is offline, or it is online and AIEC's server is not answering */
const netWhy = () => navigator.onLine === false ? 'sent_queued' : 'srv_down';
async function sendNow(focus) {
  const list = S.enqs.filter(e => e.outbox); if (!list.length || busy) return;
  busy = true; render();
  let res = 'ok', key = null;
  for (const e of list) {
    try {
      if (!CFG.server) res = 'no_server';
      else {
        key = key || await officeKey(CFG.server);
        const r = await fetch(CFG.server + '/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ blob: await seal(key, e.outbox) }) });
        res = r.ok ? 'ok' : r.status === 404 ? 'no_server' : 'send_fail';
      }
    } catch (x) { res = x && x.http ? (x.http === 404 ? 'no_server' : 'send_fail') : netWhy(); }
    if (res !== 'ok') { e.why = res; break; }
    Object.assign(e, { queued: false, sentAt: nowISO(), url: CFG.server, sentRid: e.outbox.rid }); delete e.why; delete e.ans; delete e.checked; delete e.outbox;
  }
  busy = false; save(true);
  const id = focus || list[0].id;
  if (res === 'ok') { toast(t('sent_ok')); R.qmsg = ''; if (R.name === 'wiz' || R.name === 'track') go('track', { id, justSent: true }, true); else render(); return true; }
  R.qmsg = res;
  if (R.name === 'wiz') go('track', { id, qmsg: res }, true); else render();
  toast(t(res), true);
  return false;
}
/* the office's answer waits in a box only this phone can open (it is removed from the server once opened) */
async function poll(manual) {
  const list = S.enqs.filter(e => !e.queued && !e.ans && e.url && e.secret); if (!list.length || busy) return;
  busy = true; if (manual) render();
  for (const s of list) {
    try {
      const { id, code } = await joinIds(s.secret);
      const r = await fetch(s.url + '/invite/' + id + '/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      s.checked = nowISO();
      if (r.ok) {
        const a = JSON.parse(await unlock(await codeKey(code, id), (await r.json()).blob));
        if (a.decision === 'ok' && typeof a.pack === 'string' && /^U[A-Z0-9]{8}$/.test(a.uid || '')) { s.ans = { st: 'ok', t: nowISO() }; s.pack = S.pack = { pack: a.pack, uid: a.uid, url: s.url }; s.form = null; }
        else if (['more', 'no'].includes(a.decision)) s.ans = { st: a.decision, note: String(a.note || '').slice(0, 300), t: nowISO() };
        if (s.ans) toast(t(s.ans.st === 'ok' ? 'st3' : s.ans.st === 'more' ? 'st3m' : 'st3n'));
      } else if (manual && r.status !== 404) toast(t('send_fail'), true);
    } catch (e) { if (manual) toast(t(netWhy() === 'srv_down' ? 'srv_down_check' : 'e_offline'), true); break; }
  }
  save(true); busy = false;
  if (['track', 'home', 'quotes'].includes(R.name)) render();
}
function openOS(v) {
  const e = enqOf(v), pk = (e && e.pack) || S.pack; if (!pk) return;
  try { localStorage.setItem(HANDOVER, JSON.stringify(Object.assign({ t: nowISO() }, pk))); } catch (e) { toast(t('e_storage'), true); return; }
  location.href = OS_URL;
}

/* ---------- actions ---------- */
const A = {
  back: () => history.length > 1 ? history.back() : go('home', {}, true),
  nav: v => go(v, {}, true),
  go: v => go(v),
  lang: v => { S.lang = v; save(true); render(); },
  theme: () => { const th = ['auto', 'light', 'dark'], n = th[(th.indexOf(S.theme || 'auto') + 1) % 3]; S.theme = n; save(true); applyTheme(); render(); toast(t('th_' + n)); },
  enq: v => go('track', { id: v }),
  edit: v => { const e = enqOf(v); if (!e || !e.form || stage(e) === 'ok') return; S.draft = Object.assign({ photos: [] }, JSON.parse(JSON.stringify(e.form)), { editOf: e.id, sendok: false }); save(true); go('wiz', { i: 0 }); },
  newInstead: () => { S.draft = { photos: [] }; save(true); go('wiz', { i: 0 }, true); },
  start: () => go('reg'),
  register: async () => {
    const name = $('#r_name').value.trim(), phone = $('#r_phone').value, email = $('#r_email').value.trim(), p1 = $('#r_pin1').value, p2 = $('#r_pin2').value;
    R.f = { name, phone, email };
    const e = !name || name.length > 60 ? 'e_name' : !validPhone(phone) ? 'e_phone' : email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'e_email' : !/^\d{4,6}$/.test(p1) ? 'e_pin' : p1 !== p2 ? 'e_pin2' : !$('#r_ok').checked ? 'e_consent' : '';
    if (e) { $('#err').innerHTML = `<p class="err">${ic('warn')} ${esc(t(e))}</p>`; return; }
    const salt = rid(16);
    S.acct = { name, phone: phone10(phone), email, salt, pin: await pinHash(p1, salt), pinLen: p1.length, consentT: nowISO() };
    save(true); unlocked = true; try { sessionStorage.setItem('aiec-cust-open', '1'); } catch (x) { /* private mode */ }
    go('home', {}, true);
  },
  unlock: async () => {
    const p = $('#u_pin').value;
    if (/^\d{4,6}$/.test(p) && await pinHash(p, S.acct.salt) === S.acct.pin) {
      unlocked = true; try { sessionStorage.setItem('aiec-cust-open', '1'); } catch (x) { /* private mode */ }
      go(R.next && V[R.next] && R.next !== 'unlock' ? R.next : 'home', {}, true);
    } else { $('#err').innerHTML = `<p class="err">${ic('warn')} ${esc(t('e_pin_bad'))}</p>`; $('#u_pin').value = ''; }
  },
  forgot: () => go('profile', { del: true }, true),
  lock: () => { unlocked = false; try { sessionStorage.removeItem('aiec-cust-open'); } catch (x) { /* */ } R = { name: 'home' }; render(); },
  delAsk: () => { R.del = true; render(); },
  delNo: () => { R.del = false; render(); },
  wipe: () => { try { localStorage.removeItem(KEY); localStorage.removeItem(HANDOVER); sessionStorage.removeItem('aiec-cust-open'); } catch (x) { /* */ } for (const k of Object.keys(S)) delete S[k]; S.lang = guessLang(); unlocked = false; go('welcome', {}, true); },
  lift: v => go('lift', { k: v }),
  liftAsk: v => { const x = window.LIFTS.find(y => y.k === v), d = draft(); if (x) { d.lift = x.lift; d.liftAuto = false; if (v === 'external') d.notes = d.notes || window.LIFTS.find(y => y.k === 'external').t[0]; save(); } go('wiz', { i: 0 }); },
  wizStart: () => go('wiz', { i: 0 }),
  part: v => { const el = document.querySelectorAll('.part')[+v - 1]; if (el) { el.open = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } },
  sg: (v, el) => { R.sg = Object.assign({}, R.sg, { [el.dataset.k]: v }); history.replaceState({ r: R }, ''); render(); const r = $('#sgRes'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  sgAgain: () => { R.sg = {}; history.replaceState({ r: R }, ''); render(); window.scrollTo(0, 0); },
  sgGo: v => { const d = draft(), q = R.sg || {}; if (q.cat) d.cat = q.cat; if (q.age) d.age = q.age; A.liftAsk(v); },
  survey: () => { const d = draft(); d.sv = true; d.moreOpen = true; save(); go('wiz', { i: 0 }); },
  wizGo: v => go('wiz', { i: +v }),
  wizPrev: () => { R.e = null; R.i = Math.max(0, (R.i || 0) - 1); history.replaceState({ r: R }, ''); render(); window.scrollTo(0, 0); },
  wizNext: () => {
    const errs = stepErrs(R.i || 0, draft());
    if (errs.length) { R.e = Object.fromEntries(errs); render(); const el = $('#fld_' + errs[0][0]); if (el) el.scrollIntoView({ block: 'center' }); toast(t(errs[0][1]), true); return; }
    R.e = null; R.i = (R.i || 0) + 1; history.replaceState({ r: R }, ''); render(); window.scrollTo(0, 0);
  },
  pick: (v, el) => {
    const d = draft(), k = el.dataset.k; d[k] = d[k] === v && !STEPS.some(s => s.fields.some(f => f.k === k && f.req)) ? '' : v;
    if (k === 'cat' && (!d.lift || d.liftAuto)) { d.lift = LIFT_GUESS[v] || 'passenger'; d.liftAuto = true; }
    if (k === 'lift') d.liftAuto = false;
    if (R.e) delete R.e[k]; save(); render();
  },
  cnt: (v, el) => { const d = draft(), k = el.dataset.k, f = STEPS[0].fields.find(x => x.k === k) || { min: 0, max: 60 }; d[k] = d[k] === 'dk' ? (+v > 0 ? 2 : 0) : Math.max(f.min, Math.min(f.max, +d[k] + +v)); save(); render(); },
  cntDk: (v, el) => { draft()[el.dataset.k] = 'dk'; save(); render(); },
  dk: (v, el) => { const d = draft(), k = el.dataset.k; d[k] = d[k] === 'dk' ? '' : 'dk'; if (R.e) delete R.e[k]; save(); render(); },
  phDel: v => { draft().photos.splice(+v, 1); save(); render(); },
  gps: () => fillFromGps(),
  gpsDel: () => { const d = draft(); delete d.gps; if (d.addrAuto) { d.addr = ''; d.addrAuto = false; } save(); render(); },
  send: async () => {
    const d = draft();
    for (let i = 0; i < STEPS.length - 1; i++) { const errs = stepErrs(i, d); if (errs.length) { go('wiz', { i, e: Object.fromEntries(errs) }, true); toast(t(errs[0][1]), true); return; } }
    const me = moreErrs(d); if (me.length) { R.e = Object.fromEntries(me); d.moreOpen = true; render(); const el = $('#fld_' + me[0][0]); if (el) el.scrollIntoView({ block: 'center' }); toast(t(me[0][1]), true); return; }
    if (!d.sendok) { R.e = { sendok: 'e_consent' }; render(); toast(t('e_consent'), true); return; }
    if (busy) return;
    const ed = d.editOf && enqOf(d.editOf) && stage(enqOf(d.editOf)) !== 'ok' ? enqOf(d.editOf) : null, o = buildEnquiry(d, ed), form = JSON.parse(JSON.stringify(d));
    delete form.editOf; delete form.sendok;
    const e = ed || { id: 'E' + rid(6) };
    Object.assign(e, { rid: o.rid, ref: o.more.ref, secret: o.secret, url: CFG.server, t: o.t, queued: true, survey: !!d.sv, rows: o.more.rows.concat(o.more.svRows), nPhotos: o.photos.length, form, outbox: o, title: titleOf(d) });
    delete e.ans; delete e.checked; delete e.why;
    if (!ed) S.enqs.unshift(e);
    S.draft = { photos: [] }; save(true);
    await sendNow(e.id);
  },
  retry: () => sendNow(),
  check: () => poll(true),
  fix: () => { const e = enqOf(R.id) || S.enqs[0]; if (e) A.edit(e.id); },
  openOS: v => openOS(v)
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  for (const m of document.querySelectorAll('details.lmenu[open]')) if (!m.contains(e.target)) m.open = false;
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (!f) return;
  e.preventDefault(); f(el.dataset.v, el);
});
document.addEventListener('input', e => {
  const el = e.target, k = el.dataset && el.dataset.f; if (!k || R.name !== 'wiz') return;
  const d = draft();
  if (k.startsWith('svd.')) { d.svd = d.svd || ['', '', '']; d.svd[+k.slice(4)] = el.value; }
  else { d[k] = el.value; if (k === 'addr') d.addrAuto = false; }
  if (R.e && R.e[k]) { delete R.e[k]; const b = el.closest('.field'), x = b && b.querySelector('.ferr'); if (x) x.remove(); }
  save();
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset && el.dataset.c) { draft()[el.dataset.c] = el.checked; if (R.e) delete R.e[el.dataset.c]; save(); if (['sv', 'finok'].includes(el.dataset.c)) render(); return; }
  if (el.classList && el.classList.contains('phIn') && el.files && el.files.length) {
    const d = draft();
    for (const file of Array.from(el.files)) {
      if (d.photos.length >= 4) break;
      const data = await shrink(file);
      if (data) d.photos.push({ data, t: nowISO() }); else toast(t('ph_fail'), true);
    }
    if (R.e) delete R.e.photos; save(true); render();
  }
});
document.addEventListener('toggle', e => { if (e.target.id === 'moreBox' && R.name === 'wiz') { draft().moreOpen = e.target.open; save(); } }, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.matches('input')) return;
  if (R.name === 'unlock') A.unlock(); else if (R.name === 'reg' && e.target.id === 'r_pin2') A.register();
});
window.addEventListener('online', () => { if (hasOut()) sendNow(); else poll(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && unlocked) { if (hasOut()) sendNow(); else poll(); } });

/* ---------- start ---------- */
(async function boot() {
  R = { name: S.acct ? 'home' : 'welcome' };
  history.replaceState({ r: R }, '');
  render();
  await loadConfig();
  if (CFG.server) { for (const e of S.enqs) if (!e.url) e.url = CFG.server; save(); }
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  setInterval(() => { if (document.hidden || !unlocked) return; if (hasOut()) sendNow(); else poll(); }, 60000);
  setTimeout(() => { if (!unlocked) return; if (hasOut()) sendNow(); else poll(); }, 1200);
})();
