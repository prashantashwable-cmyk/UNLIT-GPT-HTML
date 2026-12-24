/* Offline support of the new look. It keeps its own two stores; the current app, one folder up, has its own file and stays as it is.
   - The page: the network may take three seconds, then the stored page opens. A slower answer is stored for the next time.
   - Pictures and letters: the name holds a mark of the content, so a stored one is always right and is never asked for again.
   - The first visit fetches only what it shows. The rest follows quietly, one by one, after the page has started. */
const V = '__VERSION__', CACHE = 'aiec-new-' + V, PICS = 'aiec-new-pics', NOTIFY = 'aiec-notify', WAIT = 3000;
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-mask-512.png'];
const FILES = [/*__PICTURES__*/];
const full = u => new URL(u, self.registration.scope).href, fresh = u => new Request(u, { cache: 'no-cache' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(fresh))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('aiec-new-') && k !== CACHE && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') e.respondWith(page(e));
  else if (/^(img|font)\//.test(u.href.replace(self.registration.scope, ''))) e.respondWith(picture(q));
  else e.respondWith(fetch(q).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q, copy)); } return r; }).catch(() => caches.match(q, { ignoreSearch: true }).then(m => m || Response.error())));
});
async function page(e) {
  const c = await caches.open(CACHE), old = await c.match('./');
  const net = fetch(e.request).then(async r => {
    if (r.type === 'opaqueredirect') return r;
    /* the folder was taken away: this phone forgets the new look and opens the current app, with the same saved work */
    if (r.status === 404 || r.status === 410) { for (const k of await caches.keys()) if (k.startsWith('aiec-new-')) await caches.delete(k); await self.registration.unregister(); return Response.redirect(full('../AIEC-Elevator-OS.html'), 302); }
    if (!r.ok) throw new Error('page ' + r.status);
    const whole = new Response(await r.blob(), { status: 200, headers: r.headers }); await c.put('./', whole.clone()); return whole;
  });
  if (!old) return net;
  e.waitUntil(net.catch(() => { }));
  return Promise.race([net.catch(() => old), new Promise(go => setTimeout(go, WAIT, old))]);
}
async function picture(q) {
  const c = await caches.open(PICS), m = await c.match(q, { ignoreSearch: true }); if (m) return m;
  const r = await fetch(q); if (r.ok) await c.put(q, r.clone()).catch(() => { }); return r;
}
/* The page asks for this some seconds after its start. It also repairs: the current app's worker empties every store when it gets a new version. */
let busy = false;
self.addEventListener('message', e => { if (e.data && e.data.aiec === 'keep') e.waitUntil(keep(e.data)); });
async function keep({ v, all }) {
  if (busy) return; busy = true;
  try {
    const s = await caches.open(CACHE); for (const u of SHELL) if (!(await s.match(u))) await s.add(fresh(u));
    const c = await caches.open(PICS), have = new Set((await c.keys()).map(r => r.url)), want = FILES.map(full);
    if (all) for (const u of want) if (!have.has(u)) { const r = await fetch(u); if (r.ok) await c.put(u, r); }
    /* only when the open page is of this version: an older page may still need its pictures */
    if (v === V) for (const u of have) if (!want.includes(u)) await c.delete(u);
  } catch (x) { /* no network: the next start goes on from here */ }
  busy = false;
}

/* push from the company server: it carries no text, it only says there is new work. Open apps sync at once. */
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    open.forEach(c => c.postMessage({ aiec: 'sync' }));
    if (open.some(x => x.visibilityState === 'visible')) return;
    await self.registration.showNotification('AIEC', { body: 'नवीन काम · नया काम · New work', tag: 'aiec-push', icon: 'icon-192.png', badge: 'icon-192.png', renotify: true, vibrate: [200, 100, 200] });
  })());
});

/* tapping a notification opens the app on the task list */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => 'focus' in x);
    if (c) { c.postMessage({ aiec: 'openTasks' }); return c.focus(); }
    return self.clients.openWindow('./');
  }));
});

/* background check (installed app, when the phone allows it): the app saves the times when waiting work
   moves up a level; here we show the ones that have passed. The phone decides how often this runs. */
self.addEventListener('periodicsync', e => { if (e.tag === 'aiec-check') e.waitUntil(showDue()); });
async function showDue() {
  const c = await caches.open(NOTIFY), r = await c.match('./aiec-notify.json');
  if (!r) return;
  const d = await r.json(), now = Date.now();
  const open = await self.clients.matchAll({ type: 'window' });
  if (open.some(x => x.visibilityState === 'visible')) return; /* the open app plays its own sound */
  let changed = false;
  for (const x of d.items || []) {
    if (x.shown || x.at > now) continue;
    await self.registration.showNotification(x.title, { body: x.body, tag: 'aiec-' + x.id, icon: 'icon-192.png', badge: 'icon-192.png', renotify: true, requireInteraction: x.kind === 'alarm', vibrate: x.kind === 'alarm' ? [400, 150, 400, 150, 800] : [200, 100, 200] });
    x.shown = true; changed = true;
  }
  if (changed) await c.put('./aiec-notify.json', new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
}
