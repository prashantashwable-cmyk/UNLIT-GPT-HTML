/* bell.js: alerts on this phone. The server only rings; what there is to say is fetched by this phone itself, so no private word travels through Google or Apple.
   What rings for what is kept in the phone's own cache, where the helper in the background can read it. */
import { W } from './words.js';
import { t, lang, mem, keep, ic, toast, ROOT } from './ui.js';
import { api, conf } from './net.js';
import { DO, busy, draw } from './state.js';

const BOX = 'mylift-bell', AT = ROOT + 'bell-list', IX = { en: 0, hi: 1, mr: 2 };
export const canRing = () => { try { return isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && 'caches' in window && Notification.permission !== 'denied'; } catch { return false; } };
const name = (ty, id) => ty + '.' + (ty === 'w' || ty === 'f' ? '' : id);
/* the button, or a line that says alerts are on. Nothing on a phone that cannot do it */
export const bellButton = (ty, id, k, words) => (mem.bells || []).includes(name(ty, id)) && canRing() && Notification.permission === 'granted' ? `<p class="mut sm belled">${ic('bell')}${t('al_on')}</p>` : canRing() ? `<button class="b line" data-do="bell" data-t="${ty}" data-id="${id}" data-k="${k}">${ic('bell')}${words}</button>` : '';

export async function read() { try { const r = await (await caches.open(BOX)).match(AT); return r ? await r.json() : { list: [] }; } catch { return { list: [] }; } }
/* the words the helper may need, in the language of now */
async function write(list) { const c = await conf(), i = IX[lang], words = Object.fromEntries(Object.keys(W).filter(k => /^(m|f|w|fk|rs|why|al)_|^(app|am|pm|dow|mon)$/.test(k)).map(k => [k, W[k][i]])), old = await read(); await (await caches.open(BOX)).put(AT, new Response(JSON.stringify({ server: c.server, q: c.q, words: { ...(old.lang === lang ? old.words : {}), ...words }, lang, me: mem.aid || '', list }), { headers: { 'content-type': 'application/json' } })); }
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), alike = (a, b) => { const x = new Uint8Array(a || []); return x.length === b.length && x.every((q, i) => q === b[i]); };

/* true when this phone will ring. last = what has been seen already: a time for orders, a number of answers for votes */
export async function ring(ty, id, k, last = Date.now()) {
  if (await Notification.requestPermission() !== 'granted') { toast(t('al_no')); return false; }
  await navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT, updateViaCache: 'none' }); const reg = await navigator.serviceWorker.ready, key = bytes((await api('/bell')).key);
  let sub = await reg.pushManager.getSubscription(); if (sub && sub.options && sub.options.applicationServerKey && !alike(sub.options.applicationServerKey, key)) { await sub.unsubscribe(); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api('/bell', { e: sub.endpoint, t: ty, id, k }); const { list } = await read(); await write([{ t: ty, id, k, last }, ...list.filter(q => name(q.t, q.id) !== name(ty, id))].slice(0, 8));
  keep({ bells: [...new Set([...(mem.bells || []), name(ty, id)])].slice(-30) }); toast(t('al_on')); return true;
}
/* the count or the time from which news are news: each page that shows a bell can set it */
export const seen = {}; 
DO.bell = (v, b) => busy(b, async () => { const { t: ty, id, k } = b.dataset; let ok; try { ok = await ring(ty, id, k, seen[ty] === undefined ? Date.now() : seen[ty]); } catch (e) { if (e && e.code) throw e; console.warn(e); toast(t('al_no')); return; } if (ok) draw(true); });
/* another language: the helper speaks it too from now on */
export async function relearn() { if (!(mem.bells || []).length || !('caches' in window)) return; const { list } = await read(); if (list.length) await write(list); }
