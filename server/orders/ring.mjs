/* ring.mjs: phone alerts. An alert carries no words and no name: it only wakes the phone, which then asks the order server what is new.
   So the companies that carry the alerts (Google, Apple, Mozilla, Microsoft) learn nothing about an order. */
const enc = new TextEncoder(), b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/* only these addresses may be called, so nobody can use the server to knock on other doors */
const DOORS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];
export function doorOk(e) { try { const u = new URL(e); return typeof e === 'string' && e.length <= 600 && u.protocol === 'https:' && !u.port && !u.username && DOORS.some(d => d.test(u.hostname)); } catch { return false; } }

/* the pair of keys the alerts are signed with: made once, kept in the server's own table */
export async function ringKeys(store) {
  let r = await store.get('sys', 'ring');
  if (!r) { const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); await store.put('sys', 'ring', { pub: b64u(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey) }, 0); r = await store.get('sys', 'ring'); }
  return r.d;
}
async function pass(k, aud, sub) {
  const part = o => b64u(enc.encode(JSON.stringify(o))), t = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub });
  const key = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']); return t + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(t)));
}
/* rings every phone that watches one of these: o.<order> customer, f.<firm> and fo.<order> firm, w owner, p.<vote>, m.<family>.  A phone that is gone is taken off the list */
export async function ring(store, whom, { net = fetch, sub = 'https://example.com/' } = {}) {
  const by = new Map(); for (const a of whom) for (const r of await store.list('bell', { a, max: 60 })) by.set(r.d.e, [...(by.get(r.d.e) || []), r.id]); if (!by.size) return 0;
  const k = await ringKeys(store), passes = {}; let n = 0;
  await Promise.all([...by].map(async ([e, ids]) => {
    try {
      const aud = new URL(e).origin; passes[aud] = passes[aud] || pass(k, aud, sub);
      const r = await net(e, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', Authorization: `vapid t=${await passes[aud]}, k=${k.pub}` }, signal: AbortSignal.timeout(8000) });
      if (r.status === 404 || r.status === 410) for (const i of ids) await store.del('bell', i); else if (r.status < 300) n++;
    } catch { /* one phone that cannot be reached does not stop the others */ }
  }));
  return n;
}
