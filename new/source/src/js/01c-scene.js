/* ===================================================================
   Pictures: 3D things, people, rooms and a sky that follows the clock.
   They only show; nothing here changes a record, a rule or a price.
   =================================================================== */
/* the order of the things in the picture things.webp: ten in a row */
const THINGS = __THINGS__, TAT = Object.fromEntries(THINGS.map((n, i) => [n, i]));
/* drawn sign -> 3D thing, where the two do not have the same name */
const THING = { tick: 'ok', ban: 'stop', hand: 'person', raise: 'person', walk: 'person', broken: 'warn', papers: 'paper', scroll: 'paper', write: 'pen', sign: 'pen', pencil: 'pen', list: 'clip', archive: 'folder', money: 'wallet', give: 'coins', wait: 'hourglass', alarm: 'clock', timer: 'clock', cart: 'box', building: 'tower', hospital: 'aid', store: 'home', crane: 'bricks', factory: 'box', office: 'folder', detective: 'search', guard: 'shield', copy: 'clip', info: 'help', tools: 'toolbox', kit: 'toolbox', bolt: 'gear', unlock: 'key', fireext: 'siren', draw: 'plan', ruler: 'tape', ticket: 'bell', hash: 'calc', aa: 'lang', inbox: 'mail', trend: 'chart', bike: 'scooter', clean: 'spark', halfsun: 'sun', sad: 'f2', vsad: 'f1', meh: 'f3', smile: 'f4', laugh: 'f5', lights: 'barrier', ambulance: 'aid', test: 'search', auto: 'gear', care: 'deal', slow: 'hourglass', gem: 'spark', globe: 'lang', coffee: 'tea', cup: 'tea', palm: 'sun', vote: 'box', rope: 'rail', weight: 'scale', fire: 'siren', compass: 'target', route: 'map', phone: 'call', install: 'mobile', vibrate: 'mobile', sound: 'horn', say: 'chat', today: 'cal', medal1: 'medal', medal2: 'medal', medal3: 'medal', erase: 'bin', sprout: 'spark', like: 'f4', dislike: 'f2', dish: 'cloud', signal: 'cloud', nonet: 'cloud', plug: 'power', save: 'cloud', recycle: 'spark', magnet: 'target', sent: 'send' };
const thingOf = n => { const k = THING[n] || n; return k in TAT ? k : ''; };
const thingAt = k => `--x:${TAT[k] % 10};--y:${TAT[k] / 10 | 0}`;
/* a 3D thing; where there is none for this name, the drawn sign */
const ob = (n, cls = '') => { const k = thingOf(n); return k ? `<i class="n-o ${cls}" style="${thingAt(k)}" aria-hidden="true"></i>` : ic(n); };
/* a large one for the head of a page or an empty page */
const obBig = (n, cls = '') => `<i class="n-ob ${cls}" style="background-image:var(--p-t_${thingOf(n) || 'lift'})" aria-hidden="true"></i>`;
/* places that are large enough for a 3D thing; a sign inside a sentence, a button or a tag stays a drawn sign */
const BIG_IN = 'h2.sec,.card>h2,.card>h3,.sheet-in h2,.say,.tile>.i,.task>.ti,.n-ri,.big-i,details.fold>summary .i,.door>.i,.ntf>.i,.cl-item>.st,.starrow .f,.n-o1,.kpi>.i,.lstep>span';

/* ---------- people ---------- */
const HEADS = 'tech techf field fieldf sales salesf admin adminm qc qcf fin finm owner ownerf sup supf part partf cust custf kid'.split(' ');
const HEAD_OF = { field: 'field', sales: 'sales', customer: 'cust', qc: 'qc', tech: 'tech', finance: 'fin', owner: 'owner', supplier: 'sup', admin: 'admin', partner: 'part' };
/* the invented people of the practice company have their own faces */
const DEMO_HEAD = __DEMO_HEADS__;
/* the picture a person chose on this phone; else the one of the practice person; else the one of the role */
const faceOf = (role, uid, name) => { const c = uid && (App.set.nFace || {})[uid]; if (HEADS.includes(c)) return c; if (uid && App.mode === 'practice' && DEMO_HEAD[uid]) return DEMO_HEAD[uid]; if (role === 'customer' && /^\s*(mrs|ms|miss|smt|श्रीमती|सौ|सुश्री)\b\.?/i.test(name || '')) return 'custf'; return HEAD_OF[role] || 'admin'; };
/* the face beside "what comes next": mine when it is my turn, the customer's own, or the one person who has this job in that role */
const faceNext = (P, n, role, s) => { const u = App.me, id = { tech: P.tech, sales: P.sales, qc: P.qc, supplier: P.supplier, partner: P.partner }[role]; return u && n && isMine(n, u) ? face(u.role, s, u.uid, u.name) : role === 'customer' ? face(role, s, '', P.contact.name) : id && S.users[id] ? face(role, s, id, userName(id)) : face(role, s); };
face = (role, s = 44, uid = '', name = '') => role === 'system' ? `<span class="n-fc n-r-system" style="--s:${s}px" aria-hidden="true">${ob('lift')}</span>` : `<span class="n-fc n-r-${role in FIG ? role : 'admin'}" style="--s:${s}px;--i:${HEADS.indexOf(faceOf(role, uid, name))}" aria-hidden="true"></span>`;

/* in every list of people the face stands where the app writes the sign of a role */
const bareSign = s => String(s || '').trim().replace(/\uFE0F/g, ''), ROLE_SIGNS = new Set(Object.values(ROLE_ICON).concat(Object.values(GRADE_ICON)).map(bareSign));
function faces(root) {
  if (!S || !S.users) return;
  for (const e of root.matches('.i,.ti,.ulink') ? [root] : root.querySelectorAll('.i,.ti,.ulink')) {
    if (e.dataset.f) continue;
    if (e.matches('.ulink')) { const u = S.users[e.dataset.v], n = e.firstChild; if (!u || !n || n.nodeType !== 3) continue; e.dataset.f = 1; n.nodeValue = n.nodeValue.replace(/^\s*\S+\s+/, x => ROLE_SIGNS.has(bareSign(x)) ? ' ' : x); e.insertAdjacentHTML('afterbegin', face(u.role, 26, u.uid, u.name)); continue; }
    if (!ROLE_SIGNS.has(bareSign(e.textContent))) continue;
    const b = e.closest('[data-v]'), ks = b ? String(b.dataset.v).split('|') : [], id = ks.find(x => S.users[x]), r = id ? S.users[id].role : ks.find(x => x in HEAD_OF); if (!r) continue;
    e.dataset.f = 1; e.classList.add('n-hf'); e.innerHTML = face(r, e.matches('.ti') ? 54 : b.closest('.tiles.one') ? 60 : 72, id || '', id ? S.users[id].name : '');
  }
}
/* the sheet of one person starts with the face */
for (const k of ['personOpen', 'userOpen']) { const old = ACT[k]; if (old) ACT[k] = async function (v) { const r = await old.apply(this, arguments), u = S.users[String(v).split('|')[0]], h = document.querySelector('#ov h2, .sheet h2'); if (u && h && !h.querySelector('.n-fc') && h.textContent.includes(u.name)) { h.classList.add('n-hh'); h.textContent = u.name; h.insertAdjacentHTML('afterbegin', face(u.role, 76, u.uid, u.name)); } return r; }; }

/* ---------- the hour of the day ---------- */
const skyNow = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 5.6 || h >= 19.2 ? 'night' : h < 7.2 ? 'dawn' : h < 17.4 ? 'day' : 'dusk'; };
const sky = () => window.N_SKY || skyNow();

/* ---------- the rooms: [picture part at the right edge, window: left, top, width, height in %, where the person stands in %] ---------- */
const ROOMS = { hq: [99, 45.87, 4.26, 36.65, 58.91], office: [97, 51.03, 7.46, 29.94, 51.23], fin: [97, 51.03, 7.46, 29.94, 51.23], sales: [98, 62.65, 7.46, 22.19, 51.23], shop: [97, 67.29, 9.38, 18.06, 44.82], store: [99], lobby: [98], site: [93], street: [92] };
const ROOM_OF = { field: 'street', tech: 'site', qc: 'site', sales: 'sales', finance: 'fin', admin: 'office', owner: 'hq', supplier: 'store', partner: 'shop', customer: 'lobby' };
/* the sky behind the window and the room itself */
const roomPic = k => { const [, x, y, w, h] = ROOMS[k]; return `${w ? `<i class="n-sk" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>` : ''}<i class="n-rm" style="background-image:var(--p-r_${k})"></i>`; };
const NEAR = [['sales', 'salesf'], ['store', 'sup'], ['fin', 'finm'], ['site', 'techf'], ['office', 'adminm'], ['shop', 'part']];
/* the room of this person with the person in it; on the wall hangs a board with the greeting and the day */
function sceneTop(u, line = '') {
  const k = ROOM_OF[u.role] || 'office', rx = ROOMS[k][0], name = firstName(u.name) === 'HEAD' ? t('r_owner') : u.name, now = new Date();
  /* a laptop has room for the whole company: the rooms beside mine, each with the person who works there */
  const more = wide() ? NEAR.filter(r => r[0] !== k).slice(0, 3).map(([r, who], i) => `<div class="n-bx n-bx2 n-rm-${r}" style="--k:${i + 1}" aria-hidden="true">${roomPic(r)}<i class="n-p2" style="background-image:var(--p-p_${who})"></i></div>`).join('') : '';
  return `<section class="n-scene n-rm-${k}" data-sky="${sky()}"><i class="n-grd" aria-hidden="true"></i>${more}<div class="n-bx" style="--rx:${rx}" aria-hidden="true">${roomPic(k)}</div><i class="n-ngt" aria-hidden="true"></i><i class="n-psn" style="background-image:var(--p-p_${faceOf(u.role, u.uid, u.name)})" aria-hidden="true"></i>
  <div class="n-hang n-hi ${line ? 'hm-ln' : ''}"><span><span class="hm-nm"><small>${esc(t('hello', { name: '' }).replace(/[\s,]+$/, ''))}</small> <b>${esc(name)}</b></span><small>${esc(new Intl.DateTimeFormat(LOCALE(), { weekday: 'long', day: 'numeric', month: 'long' }).format(now))}</small>${line ? `<em>${line}</em>` : ''}</span></div></section>`;
}

/* two steel leaves that slide apart */
const leaves = '<span class="n-dz" aria-hidden="true"><i></i><i></i></span>';
/* the entrance hall: the lift in the middle opens for one person, a plate beside it says the name */
const hallTop = (u, o = {}) => `<section class="n-hl ${o.cls || ''}"><div class="n-hall" aria-hidden="true">${[0, 1, 2].map(i => `<span class="n-d${i}">${i === 1 && u ? `<i class="n-dw" style="background-image:var(--p-p_${faceOf(u.role, u.uid, u.name)})"></i>` : ''}${leaves}</span>`).join('')}</div>${u ? `<div class="n-jw"><p>${o.hi ? `<b>${o.hi}</b>` : ''}<strong>${esc(u.name)}</strong><small>${t('r_' + u.role)}</small></p></div>` : ''}</section>`;

/* ---------- the head of every other page: a coloured wall, the name of the page and one 3D thing ---------- */
const HEAD = { projects: 'lift blue', nalerts: 'bell orange', chat: 'chat teal', mywork: 'wallet violet', me: 'id teal', callnext: 'call green', mypay: 'card violet', docs: 'folder gold', map: 'pin green', drawings: 'plan blue', about: 'lift blue', access: 'eye steel', ageing: 'hourglass violet', audit: 'search steel', auto: 'gear steel', cl: 'clip blue', clock: 'clock orange', closed: 'lock steel', codeLogin: 'key gold', commLedger: 'coins violet', contract: 'pen violet', damage: 'warn red', data: 'cloud blue', doc: 'paper violet', door: 'door gold', earn: 'wallet violet', enquiries: 'home teal', enquiry: 'home teal', escalations: 'siren red', ev: 'camera blue', exceptions: 'siren red', faults: 'siren red', finList: 'wallet violet', group: 'team teal', helper: 'bulb gold', install: 'mobile blue', intro: 'lift blue', jobs: 'pin green', join: 'key gold', joinCheck: 'id teal', joinReq: 'person teal', joinlink: 'send teal', joins: 'team teal', kpi: 'chart blue', ladder: 'ladder gold', lang: 'lang teal', leaders: 'trophy gold', liftqr: 'qr steel', lifts: 'lift blue', logbook: 'book orange', login: 'key gold', mktCompare: 'scale violet', myReq: 'clip teal', newOrg: 'tower blue', notify: 'bell orange', paste: 'clip steel', pay: 'wallet violet', perm: 'lock steel', perms: 'lock steel', pin: 'lock steel', pinRecover: 'key gold', posts: 'horn orange', priceGuess: 'calc violet', privacy: 'shield steel', problems: 'puzzle red', project: 'lift blue', qr: 'qr steel', receipt: 'bill violet', recon: 'scale violet', report: 'chart blue', reports: 'siren red', reqSent: 'send teal', restore: 'cloud blue', reviews: 'star gold', risk: 'warn red', rules: 'gear steel', safetylog: 'helmet orange', server: 'cloud blue', setup: 'tower blue', shareApp: 'gift green', sharePoster: 'image green', stattracker: 'shield steel', steps: 'ladder gold', stock: 'box green', supbills: 'bill violet', templates: 'chat teal', training: 'cap gold', users: 'team teal', waits: 'hourglass orange', weekly: 'cal blue', welcome: 'lift blue', worker: 'id teal', workers: 'team teal', done: 'trophy green', npeople: 'team teal', njoinq: 'send teal' };
/* pages that show different lists: the thing follows the list */
const HEAD_K = { approvals: 'pen violet', payments: 'card violet', blockers: 'stop red', incidents: 'shield red', failed: 'no red', followups: 'call green', delayed: 'hourglass orange', evidence: 'camera blue', escalated: 'siren red', tickets: 'toolbox orange', valid: 'spark gold', all: 'lift blue', amc: 'key green', civil: 'bricks orange', qc: 'search blue', risk: 'coins violet', photos: 'camera blue', money: 'wallet violet', docs: 'folder gold', timeline: 'clock orange', chat: 'chat teal', info: 'lift blue', sop: 'ladder gold' };
/* the colour of the wall for one thing: used where a page shows a question instead of a name */
const HUES = { red: 'warn stop siren no barrier drop bin', green: 'ok call deal key gift cash rupee money', gold: 'bulb ladder star trophy medal door helmet sun', orange: 'bell book bricks clock hourglass cal toolbox horn', violet: 'wallet coins bill pen calc card tag paper gem', teal: 'id person team chat home send mail pin map', steel: 'gear lock search shield clip calc wrench qr' };
const hueOf = k => Object.keys(HUES).find(h => HUES[h].split(' ').includes(k)) || 'blue';
/* the emoji the app writes for a question or a task -> its 3D thing */
const thingSign = s => thingOf(ICONS[String(s || '').replace(/\uFE0F/g, '')] || '') || '';
const headFor = () => { const r = App.route || {}, p = r.p || {}; for (const v of [p.tab, p.k, p.kind, p.v, p.f]) if (typeof v === 'string' && HEAD_K[v]) return HEAD_K[v]; return HEAD[r.name] || 'lift blue'; };
/* one question per page, the PIN and the camera need the room for the work: there the name stays small, beside the back button */
const ROW_HEAD = ['wiz', 'pin', 'done', 'njoin'];

topBar = function (title, o = {}) {
  const inApp = App.me && !App.locked, n = inApp && !o.noBell ? alertsN() : 0, r = App.route && App.route.name, [thing, hue] = (o.head || headFor()).split(' '), low = o.row || ROW_HEAD.includes(r), long = String(title).length > 26;
  const bar = `<header class="top ${low ? 'n-low1' : ''}">${o.back ? `<button class="n-bk" data-a="back" aria-label="${t('back')}">${ic('chevl')}</button>` : `<span class="n-lift" aria-hidden="true">${ob('lift')}</span>`}
  <div class="n-tt"><h1 class="${long ? 'n-long' : ''}">${esc(title)}</h1>${inApp ? Sent.html() : ''}</div>
  ${App.installEvt && !isInstalled() && r !== 'install' && !inApp ? `<button class="n-ls" data-a="install">${ic('install')}${t('n_install')}</button>` : ''}
  ${inApp ? '' : `<button class="n-ls" data-a="langSheet" aria-label="${t('language')}">${ic('lang')}${LANG_NAME[LANG]}</button>`}
  <button class="n-ls" data-a="sayPage">${ic('sound')}${t('listen')}</button>
  ${inApp && !o.noBell ? `<button class="n-ls n-bl" data-a="nav" data-v="nalerts" ${r === 'nalerts' ? 'aria-current="page"' : ''}>${ob('bell')}${t('n_alerts')}${n ? `<span class="badge">${n > 99 ? '99+' : n}</span>` : ''}</button>` : ''}</header>`;
  App.nHue = hue;
  return bar + (o.scene || (low ? '' : `<div class="n-ttl n-h-${hue}" aria-hidden="true"><b class="${long ? 'n-long' : ''}">${esc(title)}</b>${o.sub ? `<small>${o.sub}</small>` : ''}${obBig(thing)}</div>`));
};
/* the wall ends when the page is moved up: then the bar gets its own ground and the small name of the page */
function headWatch() {
  const w = document.querySelector('.n-ttl,.n-scene,.n-qb,.n-job'), y = scrollY, end = w ? w.offsetTop + w.offsetHeight - 76 : 6;
  const down = y > Math.max(6, w && w.matches('.n-job') ? 40 : end); document.body.classList.toggle('n-down', down);
  /* the bar of the browser takes the colour the page begins with */
  const m = document.querySelector('meta[name="theme-color"]'), c = document.querySelector('.practice') ? '#FFD66B' : getComputedStyle(!down && w || document.body).getPropertyValue('--bar').trim(); if (m && c && m.content !== c) m.content = c;
}
addEventListener('scroll', headWatch, { passive: true }); addEventListener('resize', headWatch, { passive: true });

/* ---------- the menu: a white bar that floats; the lit button slides to the open place ---------- */
const TAB_3D = { home: 'cal', projects: 'lift', chat: 'chat', mywork: 'wallet', callnext: 'call', mypay: 'card', docs: 'folder', earn: 'wallet' };
let lastTab = -1;
nav = function (active) {
  const u = App.me, items = NAV[u.role] || NAV.default; if (['stock', 'steps', 'damage'].includes(active)) active = 'projects';
  const at = Math.max(0, items.findIndex(x => x[0] === active)), from = lastTab < 0 || lastTab >= items.length ? at : lastTab; lastTab = at;
  return `<nav class="nav" aria-label="${t('n_menu')}"><div class="nav-in" style="--n:${items.length};--a:${from};--b:${at}"><i class="n-lit" aria-hidden="true"></i>${items.map(([k, , l]) => { const c = k === 'chat' ? chatN(u) : 0; return `<button class="${active === k ? 'on' : ''}" data-a="nav" data-v="${k}" ${active === k ? 'aria-current="page"' : ''}><span class="i" aria-hidden="true">${k === 'me' ? face(u.role, 34, u.uid, u.name) : ob(k === 'home' && u.role === 'customer' ? 'lift' : TAB_3D[k] || 'clip')}</span>${t(l)}${c ? `<span class="badge">${c}</span>` : ''}</button>`; }).join('')}</div></nav>`;
};

/* ---------- after a page is drawn ---------- */
let lastPage = '';
{ const old = render; render = function () {
  const r = App.route || {}, key = r.name + '|' + JSON.stringify(r.p || {}) + '|' + (r.name === 'wiz' && W ? W.sid : ''), fresh = key !== lastPage, app = $('#app');
  lastPage = key; document.body.dataset.sky = sky(); app.classList.toggle('n-in', fresh);
  old.apply(this, arguments); document.body.dataset.hue = App.nHue || 'blue';
  if (fresh) { clearTimeout(render.tm); render.tm = setTimeout(() => app.classList.remove('n-in'), 2000); }
  /* rows that go sideways start at the place that counts */
  app.querySelectorAll('.ladder').forEach(l => { const o = l.querySelector('.on'); if (o) l.scrollLeft = o.offsetLeft - l.offsetLeft - (l.clientWidth - o.offsetWidth) / 2; });
  headWatch();
}; }
