/* ---------- in the folder beside the current app: pictures stay on the phone, and the office hears when the app next door is newer ---------- */
const NEW_V = '__NEW_V__';
if (OLD_LOOK) {
  /* some seconds after the start the offline worker fetches the pictures not seen yet, one by one; with "data saver" on it only keeps what was shown */
  const ask = async n => { try { const r = await navigator.serviceWorker.getRegistration(); if (r && r.active && /\/new\/$/.test(new URL(r.scope).pathname)) return r.active.postMessage({ aiec: 'keep', v: NEW_V, all: !(navigator.connection && navigator.connection.saveData) }); } catch (e) { return; } if (n) setTimeout(ask, 9000, n - 1); };
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => setTimeout(ask, 7000, 4));
    navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(ask, 6000, 1)); /* a new version took over while the page is open */
  }
  setTimeout(() => fetch('../sw.js', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(x => { oldV = +((/aiec-os-v(\d+)/.exec(x) || [])[1] || 0); if (oldV > APP_BUILD && App.route && App.route.name === 'me') render(); }).catch(() => { }), 6000);
}
