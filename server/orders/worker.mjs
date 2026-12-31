/* worker.mjs: the whole customer app on Cloudflare, for real orders: the pages, the order server under /api, and a clock every five minutes.
   Settings are in wrangler.toml, the list of what must be ready before the first rupee in README.md.
   It takes real money only when MODE is "live" and the bank's keys are set; the server itself also refuses new orders until all seven things are ready. */
import { handle } from './core.mjs';
import { d1Orders } from './store.mjs';
import { cashfree } from './pay.mjs';
import { waKeys } from './wa.mjs';

const PAGES = 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/my-lift/', site = env => (env.SITE || '').replace(/\/*$/, '/');
const settings = (env, ctx) => ({ MODE: env.MODE === 'live' ? 'live' : 'practice', SITE: site(env), wa: waKeys(k => env[k]), bank: env.CASHFREE_ID && env.CASHFREE_SECRET ? cashfree({ CASHFREE_ID: env.CASHFREE_ID, CASHFREE_SECRET: env.CASHFREE_SECRET, CASHFREE_TEST: env.CASHFREE_TEST, HOOK_URL: site(env) + 'api/hook' }) : null, later: p => ctx.waitUntil(p) });
const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(self), microphone=(), geolocation=(self), payment=(), usb=()' };

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname.startsWith('/api/')) { const q = new URL(req.url); q.pathname = u.pathname.slice(4); return handle(new Request(q, req), settings(env, ctx), d1Orders(env.DB)); }
    if (u.pathname === '/config.json') return new Response(JSON.stringify({ server: site(env) + 'api' }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-cache' } });
    if (/^\/(source|watch)(\/|$)/.test(u.pathname)) return new Response('not here', { status: 404 });
    const r = await env.ASSETS.fetch(req); if (!/^text\/html/.test(r.headers.get('content-type') || '')) return r;
    /* a page: the preview pictures get this address, and only a live shop may be found by Google. The owner's and the firm's page never */
    let s = (await r.text()).replaceAll(PAGES, site(env)); if (env.MODE === 'live' && !/^\/(owner|partner|box)\//.test(u.pathname)) s = s.replace(/<meta name="robots"[^>]*>\n?/, '');
    const h = new Headers(r.headers); h.delete('content-length'); h.delete('etag'); for (const [k, v] of Object.entries(SAFE)) h.set(k, v); const box = u.pathname.startsWith('/box/'); h.set('content-security-policy', `frame-ancestors ${box ? '*' : "'self'"}`); if (!box) h.set('x-frame-options', 'SAMEORIGIN');
    return new Response(s, { status: r.status, headers: h });
  },
  /* reminders, time limits, refunds and the owner's day do not wait for a visitor */
  async scheduled(event, env, ctx) { const r = await handle(new Request(site(env) + 'tick', { method: 'POST', body: '{}' }), settings(env, ctx), d1Orders(env.DB)); if (!r.ok) throw new Error('tick ' + r.status); }
};
