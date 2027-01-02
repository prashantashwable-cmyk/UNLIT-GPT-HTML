/* ===================================================================
   AIEC new look. A layer over the app: it changes what people see and tap.
   Records, rules, prices, roles, pay and the company server stay exactly as they are.
   =================================================================== */
/* a short word with a hyphen (check-in) stays on one line */
const nb = h => h.replace(/[^\s<>&;"'-]{2,9}-[^\s<>&;"'-]{1,9}/g, x => `<span class="n-nb1">${x}</span>`);
const ICONS = __ICON_MAP__, TONES = __ICON_TONE__, PIC = {};
/* each picture becomes an address that styles can use as var(--p-NAME). In the one-file page the pictures are inside; in the folder they stand beside the page */
for (const [k, v] of Object.entries(__PICTURES__)) { if (v.startsWith('img/')) { PIC[k] = new URL(v, document.baseURI).href; document.documentElement.style.setProperty('--p-' + k, `url("${PIC[k]}")`); continue; } const b = atob(v), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); PIC[k] = URL.createObjectURL(new Blob([a], { type: 'image/webp' })); document.documentElement.style.setProperty('--p-' + k, `url("${PIC[k]}")`); }
Object.assign(L, __WORDS__);

/* ---------- drawn icons in place of every sign ---------- */
const ic = (n, cls = '') => `<svg class="ni ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#n-${n}"/></svg>`;
const SIGN = /(?:[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}\u{2139}]|[0-9#]\uFE0F?\u20E3)[\uFE0F\u{1F3FB}-\u{1F3FF}]?(?:\u200D[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?)*/gu;
const HAS = /[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}\u{2139}\u{20E3}]/u;
const NOT_IN = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, 'N-T': 1, NOSCRIPT: 1 };
/* the name of an icon that stands alone on a button, for people who use a screen reader */
const ALONE = { x: 'close', no: 'close', back: 'back', sound: 'listen', mic: 'speak', phone: 'call_btn', chat: 'chat', bin: 'remove', help: 'help', chev: 'open' };
function swapSigns(n) {
  const s = n.nodeValue, frag = document.createDocumentFragment(), large = n.parentElement && n.parentElement.closest(BIG_IN); let last = 0, m, any = false; SIGN.lastIndex = 0;
  while ((m = SIGN.exec(s))) {
    const name = ICONS[m[0].replace(/\uFE0F/g, '')]; if (!name) continue;
    any = true; if (m.index > last) frag.append(s.slice(last, m.index));
    const e = document.createElement('n-i'); e.setAttribute('aria-hidden', 'true'); e.dataset.n = name; if (TONES[name]) e.dataset.c = TONES[name];
    e.innerHTML = (large ? ob(name) : ic(name)) + '<n-t></n-t>'; e.lastChild.textContent = m[0]; frag.append(e); last = m.index + m[0].length;
  }
  if (!any) return; if (last < s.length) frag.append(s.slice(last));
  const host = n.parentElement; n.replaceWith(frag);
  const b = host && host.closest('button,a,[role=button]');
  if (b && !b.hasAttribute('aria-label') && !b.title && !b.textContent.replace(SIGN, '').trim()) { const i = b.querySelector('n-t'), k = i && ALONE[ICONS[i.textContent.replace(/\uFE0F/g, '')]]; if (k && L[k]) b.setAttribute('aria-label', t(k)); else if (i) b.setAttribute('aria-label', i.textContent); }
}
/* signs drawn as letters inside a map picture */
function swapInSvg(el) {
  const name = ICONS[(el.textContent || '').trim().replace(/\uFE0F/g, '')]; if (!name) return;
  const z = parseFloat(el.getAttribute('font-size')) || 14, x = +el.getAttribute('x'), y = +el.getAttribute('y'), s = z * 1.15, v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  v.setAttribute('x', x - (el.getAttribute('text-anchor') === 'middle' ? s / 2 : 0)); v.setAttribute('y', y - z * .92); v.setAttribute('width', s); v.setAttribute('height', s); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('class', 'ni n-map'); v.innerHTML = `<use href="#n-${name}"/>`; el.replaceWith(v);
}
/* a sign inside the grey words of an empty box cannot be drawn, so it goes */
const plainBox = e => { if (HAS.test(e.placeholder)) e.placeholder = e.placeholder.replace(SIGN, '').replace(/\s{2,}/g, ' ').trim(); };
function dress(root) {
  if (root.nodeType === 1) { faces(root); if (root.placeholder) plainBox(root); root.querySelectorAll('[placeholder]').forEach(plainBox); }
  if (root.nodeType === 3) { if (HAS.test(root.nodeValue) && root.parentElement && !NOT_IN[root.parentElement.tagName]) dressText([root]); return; }
  if (root.nodeType !== 1 || NOT_IN[root.tagName] || !HAS.test(root.textContent)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => HAS.test(n.nodeValue) && n.parentElement && !NOT_IN[n.parentElement.tagName] ? 1 : 2 }), list = [];
  while (w.nextNode()) list.push(w.currentNode);
  dressText(list);
}
function dressText(list) { for (const n of list) { const p = n.parentElement; if (!p) continue; if (p.namespaceURI === 'http://www.w3.org/2000/svg') swapInSvg(p.closest('text') || p); else swapSigns(n); } }
const seer = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') dress(m.target); else for (const n of m.addedNodes) if (n.isConnected) dress(n); } });
const watch = () => { dress(document.body); seer.observe(document.body, { childList: true, subtree: true, characterData: true }); };

/* "1 day" and "10 days" instead of "10 day(s)" */
const ONE = /(^|[^\d.,:/])1 (step|day|record|month|vote|review|strike|job|photo|point|visit|hour|lift|payment|order)s\b/;
{ const old = t; t = function (k, v) {
  let s = old(k, v); if (LANG !== 'en' || !v) return s;
  s = s.replace(ONE, (_, a, w) => a + '1 ' + w);
  return s.includes('(s)') ? s.replace(/(\d[\d,.]*)((?:\s+[a-z]+)?\s+[a-z]+)\(s\)/gi, (_, n, w) => n + (n === '1' ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's')) : s;
}; }

/* ---------- small helpers ---------- */
const FLOORS = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];
const floorOf = P => P.stage === 'amc' || P.done ? 7 : Math.max(1, (STAGES[P.stage] || [0])[0] + 1);
const floorName = n => t('n_f' + n);
/* the 3D figure that stands for each role */
const FIG = { field: 1, sales: 2, customer: 7, qc: 4, tech: 6, finance: 8, owner: 9, supplier: 10, admin: 11, partner: 5, system: 11 };
let face; /* the round picture of a person: see 01c-scene.js */
const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
const placeOf = P => { const a = String(P.site.address || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean); return areaOf(P) || a[a.length - 1] || a[0] || ''; };
const taskName = n => t('tk_' + (n.k === 'escalated' ? n.ref : n.k));
/* two steps can have the same name on one job: morning and evening, or two different works that are stuck */
const tkAbout = n => n.slot ? t('slot_' + n.slot) : n.k === 'escalated' && n.ref ? t('tk_' + n.ref) : '';
/* the one main button, built like a lift call button */
const goBtn = (attrs, label, icon = 'up', cls = '') => `<button class="n-go ${cls}" ${attrs}><span>${label}</span><i class="n-rg">${ic(icon)}</i></button>`;
const seg = (d, m, label) => `<span class="n-seg" role="img" aria-label="${esc(label || d + ' / ' + m)}">${Array.from({ length: m }, (_, i) => `<i class="${i < d ? 'd' : i === d ? 'c' : ''}"></i>`).join('')}</span>`;
const row = (attrs, icon, title, sub, end = '', cls = '') => `<button class="n-row ${cls}" ${attrs}><span class="n-ri">${icon}</span><span class="n-rt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end}${ic('chev', 'n-ch')}</button>`;

/* ---------- is my work sent? always visible under the title ---------- */
const Sent = {
  n: 0, st: 'ok',
  async look() {
    try {
      const c = Sync.cfg(); let n = 0;
      if (c && App.me && S.org) {
        const seen = new Set((((await KV.get(App.ns + 'syncSent')) || {}).inbox) || []);
        n = c.role === 'office' ? EVENTS.filter(e => e.dev === App.set.dev && !seen.has(e.id)).length : App.me.uid === c.box ? exportPack('person', c.box).events.filter(e => e.by === c.box && !seen.has(e.id)).length : 0;
      }
      this.n = n;
    } catch (e) { this.n = 0; }
    this.show();
  },
  now() {
    const c = Sync.cfg(), off = navigator.onLine === false, st = Sync.state && Sync.state.st;
    if (App.mode === 'practice') return ['ok', 'cap', t('n_sy_practice')];
    if (!c) return ['ok', 'mobile', t('n_sy_none')];
    if (st === 'revoked') return ['err', 'stop', t('n_sy_closed')];
    if (off) return ['off', 'nonet', this.n ? t('n_sy_wait', { n: this.n }) : t('n_sy_off')];
    if (st === 'err') return ['wait', 'nonet', t('n_sy_err')];
    if (this.n) return ['wait', 'cloud', t('n_sy_sending', { n: this.n })];
    return ['ok', 'sent', t('n_sy_ok')];
  },
  html() { const [st, i, x] = this.now(); return `<button class="n-sy" data-st="${st}" data-a="nSync">${ic(i)}<span>${esc(x)}</span></button>`; },
  show() { const e = document.querySelector('.top .n-sy'); if (e) { const h = this.html(); if (e.outerHTML !== h) e.outerHTML = h; } }
};
{ const tick = Sync.tick; Sync.tick = async function () { const r = await tick.apply(this, arguments); Sent.look(); return r; };
  const perf = perform; perform = async function () { const r = await perf.apply(this, arguments); Sent.look(); return r; };
  addEventListener('online', () => Sent.show()); addEventListener('offline', () => Sent.show()); }
ACT.nSync = () => {
  const c = Sync.cfg(), [st, i, x] = Sent.now(), last = c && c.last;
  sheet(`<h2>${ic(i, 'n-h2')} ${esc(x)}</h2><p>${t(App.mode === 'practice' ? 'n_sy_d_practice' : !c ? 'n_sy_d_none' : st === 'err' ? 'n_sy_d_closed' : 'n_sy_d')}</p>
    ${last ? `<p class="muted">${t('n_sy_last', { t: fmtD(last, true) })}</p>` : ''}${c && st !== 'err' ? `<button class="btn btn-p" data-a="nSendNow">🔄 ${t('n_sy_now')}</button>` : ''}${!c && App.mode === 'real' && App.me ? `<button class="btn btn-p" data-a="nav2" data-v="data">📤 ${t('n_sy_file')}</button>` : ''}`);
};
ACT.nSendNow = async () => { closeSheet(); await Sync.tick(); toast(t(Sync.state && Sync.state.st === 'ok' ? 'n_sy_ok' : 'n_sy_err'), !(Sync.state && Sync.state.st === 'ok')); };

/* ---------- header: title, sent or not, Listen, Alerts, SOS ---------- */
const alertsN = () => App.me && !App.locked && S.org ? myTasks(App.me).filter(x => x.k !== 'escalated' || !['owner', 'admin'].includes(App.me.role)).length : 0;
/* ---------- the menu: the same five places for everyone who works on lifts ---------- */
NAV.tech = [['home', '', 'n_today'], ['projects', '', 'n_jobs'], ['chat', '', 'chat'], ['mywork', '', 'n_money'], ['me', '', 'me']];
NAV.field = [['home', '', 'n_today'], ['projects', '', 'nav_sites'], ['chat', '', 'chat'], ['me', '', 'me']];
NAV.sales = [['home', '', 'n_today'], ['projects', '', 'n_jobs'], ['callnext', '', 'nav_callnext'], ['chat', '', 'chat'], ['me', '', 'me']];
NAV.finance = NAV.default = [['home', '', 'n_today'], ['projects', '', 'n_jobs'], ['chat', '', 'chat'], ['me', '', 'me']];
NAV.supplier = [['home', '', 'n_today'], ['projects', '', 'nav_orders'], ['chat', '', 'chat'], ['me', '', 'me']];
NAV.customer = [['home', '', 'nav_mylift'], ['mypay', '', 'nav_pay'], ['docs', '', 'nav_docs'], ['chat', '', 'nav_help'], ['me', '', 'me']];
const chatN = u => u.role === 'customer' ? 0 : myTasks(u).filter(n => n.k === 'answer').length;
/* ---------- the look follows the person: Sunlight for people who work outside, unless they chose another ---------- */
const SUN_ROLES = ['field', 'tech', 'qc'];
applyTheme = function () {
  const dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches; let th = App.set.theme || 'auto';
  if (th === 'auto') th = App.me && SUN_ROLES.includes(App.me.role) ? 'contrast' : dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = th;
};

/* ---------- drawing a screen ---------- */
const OPEN_PAGES = ['welcome', 'lang', 'intro', 'install', 'qr', 'splash', 'gate', 'door', 'priceGuess', 'shareApp', 'sharePoster', 'closed', 'enquiry', 'joinReq', 'reqSent', 'codeLogin', 'restore', 'myReq', 'njoin'];
const NO_END = ['wiz', 'njoin', 'nvoice', 'splash', 'gate', 'pin', 'done', 'login'];
/* the red line "Not saved": the reason in full, and a real button to close it */
errBar = () => App.lastErr && App.me ? `<div id="errbar" class="n-eb noprint" role="alert">${ic('warn')}<span class="grow"><b>${t('last_refused')}.</b> ${esc(App.lastErr.msg)}</span><button data-a="errClose" aria-label="${t('close')}">${ic('x')}</button></div>` : '';
/* the page is shown smaller or larger (75% at the start). Most browsers shrink "the whole screen" (100vw) together with the page, some do not: one look decides */
{ const old = applyScale; applyScale = function () {
  old(); const z = getScale() / 100, st = document.documentElement.style; document.documentElement.classList.toggle('n-tight', z > 1 && innerWidth / z < 330); if (z === 1 || !document.body) return st.removeProperty('--zv');
  const a = document.createElement('div'); a.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:0;visibility:hidden'; const b = a.cloneNode(); b.style.width = 'auto'; b.style.right = '0'; document.body.append(a, b);
  const q = a.offsetWidth / (b.offsetWidth || 1); a.remove(); b.remove(); st.setProperty('--zv', Math.abs(q - z) <= Math.abs(q - 1) ? z : 1);
}; }
render = function () {
  const r = App.route;
  App.pageSay = ''; App.pageHelp = ''; applyTheme();
  let h;
  const gated = installGate() && !OPEN_PAGES.includes(r.name) && !(r.name === 'wiz' && !App.me);
  const outer = !DRAW_MEMO; if (outer) DRAW_MEMO = new Map();
  try { h = gated ? SCREENS.install() : (SCREENS[r.name] || SCREENS.home)(r.p || {}); }
  catch (e) { console.error(e); h = `<main class="wrap"><div class="err">⚠️ ${esc(e.message)}</div><button class="btn btn-p" data-a="nav" data-v="home">🏠 ${t('nav_home')}</button></main>`; }
  if (outer) DRAW_MEMO = null;
  const banner = App.mode === 'practice' && !['splash'].includes(r.name) ? `<div class="practice">${t('n_practice')}</div>` : '';
  const sos = App.me && SOS_ROLES.includes(App.me.role) && !App.locked && !gated && S.org ? `<button id="sosBtn" class="sos noprint" aria-label="SOS, ${t('sos_hold_short')}">🆘<small>${t('sos_hold_short')}</small></button>` : '';
  const guard = !!(App.me && (OUTSIDERS.includes(App.me.role) || App.me.role === 'customer' && r.name === 'drawings') && S.org);
  document.body.classList.toggle('guard', guard);
  const wm = guard ? `<div class="wm" aria-hidden="true">${Array.from({ length: Math.min(200, Math.max(24, Math.ceil(innerWidth * 1.4 / 300) * Math.ceil(innerHeight * 1.4 / 100))) }, () => `<span>${esc(App.me.name)} · ${esc(App.me.uid.slice(-4))} · ${todayStr()}</span>`).join('')}</div>` : '';
  const cr = App.me && (App.critOpen || []).length && !gated ? `<div class="critbar noprint" role="alert"><span style="font-size:1.4rem">🚨</span><b class="grow">${t('crit_title', { n: App.critOpen.length })}: ${esc(t('tk_' + App.critOpen[0].k))}${App.critOpen[0].pid ? ' · ' + esc(App.critOpen[0].pid) : ''}</b><button class="btn btn-sm" data-a="critGo">${t('open')} ▶</button><button class="btn btn-sm" data-a="critAck">✋ ${t('crit_ack')}</button></div>` : '';
  /* the first page needs no way back */
  const fb = isFullNow() && canGoBack() && !gated && r.name !== 'home' ? `<button class="fback noprint" data-a="back" aria-label="${t('back')}">←</button>` : '';
  const app = $('#app');
  app.innerHTML = banner + cr + errBar() + h + sos + fb + wm;
  /* a row of tabs that is wider than the screen: the open one is always in sight */
  for (const b of app.querySelectorAll('.tabs>.on')) { const q = b.parentElement; if (q.scrollWidth > q.clientWidth + 2) { const x = b.getBoundingClientRect(), y = q.getBoundingClientRect(); q.scrollLeft += (x.left - y.left - (y.width - x.width) / 2) / (y.width / q.offsetWidth || 1); } }
  /* SOS stays in the same corner of every screen */
  const top = app.querySelector('header.top'), sb = sos && $('#sosBtn'); if (top && sb) top.append(sb);
  /* help and language are at the end of every page, not in the header */
  const main = app.querySelector('main'); if (main && App.me && !App.locked && !gated && !NO_END.includes(r.name) && !(wide() && app.querySelector(':scope > .nav'))) main.insertAdjacentHTML('beforeend', `<div class="n-end noprint"><button data-a="help">${ic('help')}${t('n_help')}</button><button data-a="hmSize">${ic('aa')}${t('n_hm_big')}</button><button data-a="langSheet">${ic('lang')}${LANG_NAME[LANG]}</button></div>`);
  document.body.dataset.scr = r.name; document.body.dataset.role = App.me && !App.locked ? App.me.role : '';
  try { linkify($('#app main')); } catch (e) { /* links are a help, never a blocker */ }
  Wake.sync();
  if (sos) bindSos();
  document.documentElement.lang = LANG;
  loadImages(app);
  const after = AFTER[r.name]; if (after) after(r.p || {});
};
/* a preview window (the file opened inside another app) refuses these two; the page then simply works without them */
for (const [o, k, v] of [[navigator, 'serviceWorker', { register: () => Promise.reject(new Error('preview')), getRegistration: () => Promise.resolve(null), addEventListener() { }, ready: new Promise(() => { }) }], [window, 'caches', { open: () => Promise.reject(new Error('preview')) }]]) { try { void o[k]; } catch (e) { try { Object.defineProperty(o, k, { value: v, configurable: true }); } catch (x) { /* stays as it is */ } } }
