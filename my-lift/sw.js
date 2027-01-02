/* sw.js: the helper in the background. It keeps the app for a phone without network, takes a photo that is shared to the app, and shows alerts.
   V is made from the content of all files (source/stamp.mjs writes it): one version is always complete, old and new are never mixed. */
importScripts('msg.js');
const V = 'f98180ce62', ROOT = self.registration.scope, CODE = 'mylift-code-' + V, PICS = 'mylift-pics-' + V;
const FILES = ['app.js', 'ask.js', 'bell.js', 'bill.js', 'builder.js', 'cad.js', 'canvas.js', 'cards.js', 'config.json', 'docs.js', 'door.js', 'doorpic.js', 'doors.js', 'doorway.js', 'due.js', 'engine.js', 'fest.js', 'film.js', 'font/dev.woff2', 'font/lat.woff2', 'fun.js', 'help/en.js', 'help/hi.js', 'help/mr.js', 'help.js', 'icon.svg', './', 'last.js', 'law.js', 'lawcards.js', 'legal.js', 'life.js', 'live.js', 'look.css', 'manifest.webmanifest', 'more.js', 'msg.js', 'net.js', 'number.js', 'order.js', 'owner/asks.js', 'owner/index.html', 'owner/owner.js', 'owner/rules.js', 'owner/wa.js', 'paper.js', 'papers.js', 'partner/index.html', 'partner/partner.js', 'path.js', 'pdf.js', 'photo.js', 'plans.js', 'poll.js', 'power.js', 'qr.js', 'quo.js', 'roof.js', 'selfie.css', 'selfie.js', 'shaft.js', 'share.js', 'sheet.js', 'shrink.js', 'size.js', 'sizer.js', 'spec.js', 'stage.js', 'state.js', 'steps.js', 'sun.js', 'team.js', 'tower.js', 'ui.js', 'vote.js', 'wa-texts.js', 'words-ask.js', 'words-cards.js', 'words-doors.js', 'words-fam.js', 'words-legal.js', 'words-more.js', 'words-order.js', 'words-quo.js', 'words-selfie.js', 'words-sun.js', 'words-team.js', 'words-tools.js', 'words-wa.js', 'words.js'];
const SEEN = ['img/hroof.webp', 'img/hfoot.webp', 'img/hills.webp', 'img/cab4.webp', 'img/cab6.webp', 'img/cab8.webp', 'img/t_home.webp', 'img/t_tower.webp', 'img/t_plan.webp', 'img/t_calc.webp', 'img/t_tape.webp', 'img/t_pen.webp', 'img/t_key.webp', 'img/c_good.webp', 'img/c_better.webp', 'img/c_best.webp', 'img/h0.webp', 'img/h0b.webp', 'img/h1.webp', 'img/h1b.webp', 'img/h2.webp', 'img/h2b.webp', 'img/h3.webp', 'img/h3b.webp', 'img/h4.webp', 'img/h4b.webp', 'img/h5.webp', 'img/h5b.webp', 'img/h6.webp', 'img/h6b.webp', 'img/h7.webp', 'img/h7b.webp'];
const own = u => u.startsWith(ROOT), rel = u => u.slice(ROOT.length).split(/[?#]/)[0];
self.addEventListener('install', e => e.waitUntil(caches.open(CODE).then(c => c.addAll(FILES.map(f => new Request(ROOT + f.replace(/^\.\//, ''), { cache: 'reload' })))).then(() => caches.open(PICS)).then(c => Promise.all(SEEN.map(f => c.add(ROOT + f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^mylift-(code|pics)-/.test(k) && k !== CODE && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
/* a page: from the network, so the newest is seen at once; without network the kept first page, with its addresses made whole */
async function page(q) {
  const c = await caches.open(CODE), p = rel(q.url); try { const r = await soon(fetch(q), 4000); if (r.ok || r.type === 'opaqueredirect') return r; if (r.status !== 404) return r; } catch { /* no network */ }
  const same = await c.match(ROOT + p, { ignoreSearch: true }); if (same) return same; const home = await c.match(ROOT); if (!home) return Response.error();
  return new Response((await home.text()).replace(/(src|href)="(?!https?:|data:|#|\/)/g, '$1="' + ROOT), { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
async function kept(q, box) { const c = await caches.open(box), was = await c.match(q, { ignoreSearch: true }) || await (await caches.open(CODE)).match(q, { ignoreSearch: true }); if (was) return was; const r = await fetch(q); if (r.ok && r.status === 200) c.put(q, r.clone()).catch(() => {}); return r; }
async function first(q) { const c = await caches.open(CODE); try { const r = await soon(fetch(q), 4000); if (r.ok) c.put(q, r.clone()).catch(() => {}); return r; } catch (e) { const was = await c.match(q, { ignoreSearch: true }); if (was) return was; throw e; } }
async function shared(q) { try { const f = (await q.formData()).get('photo'); if (f && f.size) await (await caches.open('share-in')).put(ROOT + 'photo', new Response(f, { headers: { 'content-type': f.type || 'image/jpeg' } })); } catch { /* the page opens without it */ } return Response.redirect(ROOT + '#/make/photo', 303); }
self.addEventListener('fetch', e => {
  const q = e.request; if (!own(q.url)) return; const p = rel(q.url);
  if (q.method === 'POST' && p === 'share-in') return e.respondWith(shared(q)); if (q.method !== 'GET') return;
  if (q.mode === 'navigate') return e.respondWith(page(q)); if (p === 'config.json') return e.respondWith(first(q));
  if (/^(img|font)\//.test(p)) return e.respondWith(kept(q, PICS)); if (/\.(js|css|svg|webmanifest)$/.test(p)) return e.respondWith(kept(q, CODE));
});

/* ---------- alerts ---------- */
const BOX = 'mylift-bell', AT = ROOT + 'bell-list';
async function news(s, it) {
  const ask = async (path, body) => { const r = await soon(fetch(s.server + path + (s.q || ''), { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body) }), 9000); if (!r.ok) throw new Error('http ' + r.status); return r.json(); };
  const w = (k, v = {}) => String(s.words[k] || '').replace(/\{(\w+)\}/g, (_, n) => v[n] === undefined ? '' : String(v[n])), say = list => { const m = list.filter(x => x.t > it.last).pop(); if (!m) return null; it.last = m.t; return self.msgText(m, w); };
  if (it.t === 'o') { const { order } = await ask('/order/' + it.id, { k: it.k }); return { text: say(order.msgs), url: '#/o/' + it.id + '.' + it.k }; }
  if (it.t === 'f') { const { jobs } = await ask('/firm', { k: it.k }); return { text: say(jobs.flatMap(j => j.msgs).sort((a, b) => a.t - b.t)), url: 'partner/#' + it.k }; }
  if (it.t === 'w') { const o = await ask('/owner', { s: it.k }), when = q => q.rungat || q.t, a = (o.asks || []).filter(q => !q.gone && q.s === 'new' && when(q) > it.last).sort((p, q) => when(q) - when(p))[0]; if (a) { it.last = when(a); return { text: w('al_ask', { ...a, name: a.name || '+91 ' + a.phone }).replace(/, $/, ''), url: 'owner/' }; } return { text: say(o.msgs.filter(m => m.who === 'owner').sort((a, b) => a.t - b.t)), url: 'owner/' }; }
  if (it.t === 'p') { const p = await ask('/plan/' + it.id, { a: s.me }), n = p.yes + p.ask + p.no, d = n - it.last; it.last = n; return { text: d > 0 ? w('al_vote', { n: d }) : null, url: '#/v/' + it.id }; }
  const m = await ask('/fam/' + it.id, { a: s.me }), d = m.votes.length - it.last; it.last = m.votes.length; return { text: d > 0 ? w('al_fam') : null, url: '#/fam/' + it.id };
}
async function rang() {
  const c = await caches.open(BOX), r = await c.match(AT), s = r ? await r.json() : { list: [], words: {} }, got = (await Promise.all(s.list.map(async it => { try { const n = await news(s, it); return n.text ? { ...n, tag: it.t + it.id } : null; } catch { return null; } }))).filter(Boolean).slice(0, 3);
  if (r) await c.put(AT, new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } })); const title = s.words.app || 'AIEC My Lift', opt = { icon: ROOT + 'img/icon192.png', badge: ROOT + 'img/badge.png' };
  if (!got.length) return self.registration.showNotification(title, { ...opt, body: s.words.al_any || '', tag: 'any', data: '' });       // a phone that is rung must show something
  for (const n of got) await self.registration.showNotification(title, { ...opt, body: n.text, tag: n.tag, renotify: true, data: n.url });
}
self.addEventListener('push', e => e.waitUntil(rang()));
self.addEventListener('notificationclick', e => { e.notification.close(); const to = ROOT + (e.notification.data || ''); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async all => { const c = all.find(q => own(q.url)); if (!c) return self.clients.openWindow(to); try { await c.focus(); if (c.navigate) return await c.navigate(to); } catch { /* a page of another tab */ } return self.clients.openWindow(to); })); });
