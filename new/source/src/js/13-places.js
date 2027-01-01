/* ===================================================================
   Me: at most twelve places. Pages about one subject stand behind one door, with small tabs between them.
   The app decides who may see what: only doors that it puts on this person's "Me" are joined here, and a page alone in its group keeps its own door.
   =================================================================== */
const HUBS = { n_h_me: ['🪪', 'worker', 'ladder', 'earn'], n_h_help: ['🙋', 'helper', 'training', 'faults'], n_h_people: ['👥', 'users', 'workers', 'posts', 'leaders'], n_h_lifts: ['🛗', 'lifts', 'stattracker'], n_h_late: ['⏳', 'waits', 'escalations'],
  n_h_money: ['🏦', 'ageing', 'recon'], n_h_hist: ['🧾', 'audit', 'problems', 'access'], n_h_priv: ['🔏', 'privacy', 'perm', 'about'], n_h_phone: ['📱', 'data', 'server', 'notify', 'shareApp'] };
const hubOf = k => Object.keys(HUBS).find(h => HUBS[h].includes(k));
const bareMe = SCREENS.me;
/* the doors of one group on this person's "Me", in the order of the list above */
const hubDoors = (root, h) => { const all = [...root.querySelectorAll('.tiles>.tile[data-a="nav"],.tiles>.tile[data-a="nav2"]')]; return HUBS[h].slice(1).map(k => all.filter(e => e.dataset.v.split('|')[0] === k)).filter(x => x.length); };
const doorName = e => { const c = e.cloneNode(true); c.querySelectorAll('.i,small').forEach(x => x.remove()); return c.textContent.trim(); };
SCREENS.me = p => {
  const tp = document.createElement('template'); tp.innerHTML = bareMe(p); const m = tp.content.querySelector('main'); if (!m || !App.me) return bareMe(p);
  for (const h of Object.keys(HUBS)) {
    const g = hubDoors(m, h); if (g.flat().length < 2) continue;
    const first = g[0][0], at = g.flat().find(e => !e.closest('details')) || first, names = g.map(x => doorName(x[0]));
    const b = document.createElement('button'); b.className = 'tile'; b.dataset.a = first.dataset.a; b.dataset.v = first.dataset.v; b.innerHTML = `<span class="i" aria-hidden="true">${HUBS[h][0]}</span><span>${t(h)}${g.length > 1 ? `<br><small>${names.join(', ')}</small>` : ''}</span>`;
    at.before(b); g.flat().forEach(e => { const box = e.parentElement; e.remove(); if (!box.children.length) box.remove(); });
  }
  return [...tp.content.childNodes].map(e => e.outerHTML || '').join('');
};
/* the tabs on the pages themselves; on the page of somebody else there are none */
const hubTabs = (k, p) => {
  if (!App.me || App.locked || (p && p.uid && p.uid !== App.me.uid)) return '';
  const say = App.pageSay, tp = document.createElement('template'); tp.innerHTML = bareMe({}); App.pageSay = say;
  const g = hubDoors(tp.content, hubOf(k)).map(x => x[0]); if (g.length < 2 || !g.some(e => e.dataset.v.split('|')[0] === k)) return '';
  return `<nav class="n-hub" aria-label="${esc(t('n_h_tabs'))}">${g.map(e => { const on = e.dataset.v.split('|')[0] === k; return `<button class="${on ? 'on' : ''}" data-a="nHub" data-v="${esc(e.dataset.v)}" ${on ? 'aria-current="page"' : ''}>${esc(doorName(e))}</button>`; }).join('')}</nav>`;
};
for (const k of Object.values(HUBS).flatMap(x => x.slice(1))) if (SCREENS[k]) { const old = SCREENS[k]; SCREENS[k] = p => { const h = old(p), i = h.indexOf('<main class="wrap'), j = i < 0 ? -1 : h.indexOf('>', i) + 1, bar = j > 0 ? hubTabs(k, p) : ''; return bar ? h.slice(0, j) + bar + h.slice(j) : h; }; }
/* a tab takes the place of the page before: Back still goes to where the person came from */
ACT.nHub = v => { const [k, val] = v.split('|'); if (App.route.name !== k) go(k, k === 'leaders' ? { m: val } : val ? { uid: val, src: '' } : {}, { replace: true }); };
