/* net.js: talks to the order server. Everything private goes inside the message, never into an address, so it stands in no log. */
import { ROOT, DEMO, mem, keep, rnd } from './ui.js';
let cfg = null;                                             // q: what stands behind every address. In practice: run in Mumbai, beside the database
export async function conf() { if (!cfg) try { cfg = await (await fetch(ROOT + 'config.json', { cache: 'no-cache' })).json(); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); } return cfg; }

/* gives the answer, or throws an error with .code: 'offline' when this phone has no network, 'asleep' when our server does not answer, else the server's own reason */
export async function api(path, body, ms = 20000) {
  const c = DEMO ? {} : await conf(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
  let r, j;
  try {
    r = DEMO ? await DEMO.ask(path, body) : await fetch(c.server + path + (c.q || ''), body ? { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body), signal: stop.signal } : { signal: stop.signal });
    j = await r.json();
  } catch { const code = navigator.onLine === false ? 'offline' : 'asleep'; throw Object.assign(new Error(code), { code }); } finally { clearTimeout(timer); }
  if (!r.ok) throw Object.assign(new Error(j.err || 'http'), { code: j.err || 'http', status: r.status, data: j });
  return j;
}

/* the price book: from the last visit at once, then fresh from the server */
const FRESH = 6 * 36e5;
export async function getBook(again) {
  const m = mem.shop;
  if (m && !again && Date.now() - m.at < FRESH) return m.d;
  try { const d = await api('/book'); keep({ shop: { at: Date.now(), d } }); return d; } catch (e) { if (m && Date.now() - m.at < 3 * 864e5) return m.d; throw e; }
}

/* counts visits without knowing who: a random number made on this phone, nothing else */
export const me = () => { if (!mem.aid) keep({ aid: rnd(16) }); return mem.aid; };
export function hit(k, x = {}) { api('/hit', { a: me(), k, r: mem.ref || '', ...x }, 8000).catch(() => { /* a missed count is no harm */ }); }
