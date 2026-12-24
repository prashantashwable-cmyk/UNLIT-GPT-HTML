/* Offline support of the new look. It keeps its own two stores; the current app, one folder up, has its own file and stays as it is.
   - The page: the network may take three seconds, then the stored page opens. A slower answer is stored for the next time.
   - Pictures and letters: the name holds a mark of the content, so a stored one is always right and is never asked for again.
   - The first visit fetches only what it shows. The rest follows quietly, one by one, after the page has started. */
const V = '611ca6cac2', CACHE = 'aiec-new-' + V, PICS = 'aiec-new-pics', NOTIFY = 'aiec-notify', WAIT = 3000;
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-mask-512.png'];
const FILES = ['./font/lat-e9c997.woff2', './font/dev-883240.woff2', './img/c_best-250ee2.webp', './img/c_better-4c8f43.webp', './img/c_good-bed793.webp', './img/car1-8621ae.webp', './img/car10-6b55d3.webp', './img/car11-794927.webp', './img/car2-c209c7.webp', './img/car3-f4e109.webp', './img/car4-4368ad.webp', './img/car5-1ad511.webp', './img/car6-4c4eb9.webp', './img/car7-f7c85b.webp', './img/car8-490281.webp', './img/car9-1a6ce0.webp', './img/dark-ec12da.webp', './img/faces-fdb69d.webp', './img/floors-ff9d11.webp', './img/lit-93eb6a.webp', './img/lobby-7b1dc2.webp', './img/lobbyw-79fdaa.webp', './img/p_admin-1747e4.webp', './img/p_adminm-f4cdfe.webp', './img/p_cust-1cede2.webp', './img/p_custf-280e07.webp', './img/p_field-edbb0c.webp', './img/p_fieldf-81bbe2.webp', './img/p_fin-12c5ed.webp', './img/p_finm-5bb03d.webp', './img/p_kid-03a458.webp', './img/p_owner-924dad.webp', './img/p_ownerf-a61b7a.webp', './img/p_part-6ee82f.webp', './img/p_partf-2ef2ac.webp', './img/p_qc-7af36e.webp', './img/p_qcf-adf46a.webp', './img/p_sales-972911.webp', './img/p_salesf-5d1a6c.webp', './img/p_sup-993bea.webp', './img/p_supf-0260fa.webp', './img/p_tech-813fda.webp', './img/p_techf-2031d8.webp', './img/r_fin-f618f1.webp', './img/r_hq-923fb7.webp', './img/r_lobby-0f3e6d.webp', './img/r_office-f41434.webp', './img/r_sales-fbedfa.webp', './img/r_shop-b0789b.webp', './img/r_site-572c52.webp', './img/r_store-4b88fe.webp', './img/r_street-e4955f.webp', './img/s0-10570b.webp', './img/s1-af7587.webp', './img/s10-2fae33.webp', './img/s11-6d0b84.webp', './img/s12-5cb590.webp', './img/s2-9fb3ad.webp', './img/s3-fcd959.webp', './img/s4-9d41fe.webp', './img/s5-af2575.webp', './img/s6-2facfd.webp', './img/s7-324a14.webp', './img/s8-f595f7.webp', './img/s9-0e4f6b.webp', './img/t_aid-2f22d0.webp', './img/t_bank-1ca36e.webp', './img/t_barrier-5bbd2d.webp', './img/t_bell-e7d87b.webp', './img/t_bill-5964cf.webp', './img/t_bin-379046.webp', './img/t_book-9e76ee.webp', './img/t_box-5a37a8.webp', './img/t_bricks-a57c2a.webp', './img/t_bulb-aa1181.webp', './img/t_cal-04938f.webp', './img/t_calc-4ddc59.webp', './img/t_call-4511a9.webp', './img/t_camera-b272c3.webp', './img/t_cap-bbd79c.webp', './img/t_car-224abb.webp', './img/t_card-75bab2.webp', './img/t_chart-40ba2e.webp', './img/t_chat-6379a8.webp', './img/t_clip-c29e48.webp', './img/t_clock-737d1a.webp', './img/t_cloud-f7a941.webp', './img/t_coins-cd072d.webp', './img/t_crown-98b98a.webp', './img/t_deal-eeefc3.webp', './img/t_door-6536bd.webp', './img/t_eye-39ee28.webp', './img/t_f1-e3b26e.webp', './img/t_f2-f845ee.webp', './img/t_f3-acb54a.webp', './img/t_f4-8ad514.webp', './img/t_f5-b82c71.webp', './img/t_flag-a4170d.webp', './img/t_folder-4ac304.webp', './img/t_gear-e4b4cb.webp', './img/t_gift-b0694d.webp', './img/t_helmet-044888.webp', './img/t_help-6d92ad.webp', './img/t_home-891c7d.webp', './img/t_horn-702137.webp', './img/t_hourglass-47a0fc.webp', './img/t_id-eb4d5a.webp', './img/t_image-8ca748.webp', './img/t_key-56d9e0.webp', './img/t_ladder-058498.webp', './img/t_lang-b26fcd.webp', './img/t_lift-6d2be7.webp', './img/t_lock-7153c3.webp', './img/t_mail-77cc4e.webp', './img/t_map-680787.webp', './img/t_medal-89119d.webp', './img/t_mic-d066f0.webp', './img/t_mobile-8c3397.webp', './img/t_moon-1e0a0d.webp', './img/t_motor-0a1ba0.webp', './img/t_no-e98b3f.webp', './img/t_ok-8a40d3.webp', './img/t_palette-beaaec.webp', './img/t_paper-11ada0.webp', './img/t_party-df65b6.webp', './img/t_pen-e27632.webp', './img/t_person-29b03e.webp', './img/t_phone-f3cfcc.webp', './img/t_pin-88f78a.webp', './img/t_plan-26a83f.webp', './img/t_power-3ebe27.webp', './img/t_print-0d0b8d.webp', './img/t_puzzle-8f3477.webp', './img/t_qr-b5a026.webp', './img/t_rail-97e6d9.webp', './img/t_rain-8829e6.webp', './img/t_scale-649a2e.webp', './img/t_scooter-9b6886.webp', './img/t_search-90c16d.webp', './img/t_send-52a7ef.webp', './img/t_shield-f457e5.webp', './img/t_siren-0f5897.webp', './img/t_spark-1e500b.webp', './img/t_star-3ff0aa.webp', './img/t_stop-92fdbf.webp', './img/t_sun-2dee33.webp', './img/t_tag-84b3da.webp', './img/t_tape-84b1ff.webp', './img/t_target-65245c.webp', './img/t_tea-9154ca.webp', './img/t_team-f64b30.webp', './img/t_toolbox-efe754.webp', './img/t_tower-7e985b.webp', './img/t_trophy-56530d.webp', './img/t_truck-edf78b.webp', './img/t_video-65a5a2.webp', './img/t_wallet-8e7001.webp', './img/t_warn-4bcb76.webp', './img/t_wrench-b4de80.webp', './img/things-7397eb.webp'];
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
