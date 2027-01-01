/* Runs only for an address that is not a file: a folder gets its first page, a folder without "/" is sent to the one with it,
   anything else gets the "wrong address" page. Files are answered by Cloudflare itself, free and without a limit. */
export default {
  async fetch(req, env) {
    const u = new URL(req.url), file = p => env.ASSETS.fetch(new Request(new URL(p, u), { method: req.method === 'HEAD' ? 'HEAD' : 'GET', headers: req.headers }));
    if (!['GET', 'HEAD'].includes(req.method)) return new Response('', { status: 405 });
    if (u.pathname.endsWith('/')) { const r = await file(u.pathname + 'index.html'); if (r.status !== 404) return r; }
    else if (!/\.[a-z0-9]+$/i.test(u.pathname)) { const r = await file(u.pathname + '/index.html'); if (r.ok) return Response.redirect(new URL(u.pathname + '/' + u.search, u).href, 301); }
    const r = await file('/404.html'); return new Response(r.body, { status: 404, headers: r.headers });
  }
};
