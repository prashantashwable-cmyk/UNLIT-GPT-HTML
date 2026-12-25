/* store.mjs: where the orders are kept. Three kinds with the same functions: memory (tests, and the page that plays one order),
   Postgres (Supabase) and D1 (Cloudflare). A document has a version: put() writes only if nobody else has written since it was read. So two phones can never overwrite each other. */

/* a = a group to search by ("open"), n = a number to search by (for an order: when it must be looked at again) */
export function memStore() {
  const docs = new Map(), counts = new Map(), blobs = new Map(), K = (k, i) => k + '|' + i, of = k => [...docs.values()].filter(r => r.kind === k);
  return {
    async get(kind, id) { const r = docs.get(K(kind, id)); return r ? { v: r.v, d: JSON.parse(r.d) } : null; },
    async put(kind, id, d, v = 0, { a = '', n = 0 } = {}) { const r = docs.get(K(kind, id)); if ((r ? r.v : 0) !== v) return false; docs.set(K(kind, id), { kind, id, v: v + 1, a, n, d: JSON.stringify(d) }); return true; },
    async del(kind, id) { docs.delete(K(kind, id)); },
    async list(kind, { a, from = -9e15, upto = 9e15, max = 1000 } = {}) { return of(kind).filter(r => (a === undefined || r.a === a) && r.n >= from && r.n <= upto).sort((x, y) => x.n - y.n || (x.id < y.id ? -1 : 1)).slice(0, max).map(r => ({ id: r.id, v: r.v, d: JSON.parse(r.d) })); },
    async count(kind, a) { return of(kind).filter(r => r.a === a).length; },
    async add(k, n = 1) { const t = (counts.get(k) || 0) + n; counts.set(k, t); return t; },
    async sum(prefix) { return Object.fromEntries([...counts].filter(([k]) => k.startsWith(prefix))); },
    async drop(prefix, before) { for (const k of [...counts.keys()]) if (k.startsWith(prefix) && k < before) counts.delete(k); },
    async blobPut(id, own, d) { blobs.set(id, { own, d }); },
    async blobGet(id) { const b = blobs.get(id); return b ? { own: b.own, d: b.d } : null; },
    async blobDel(own) { for (const [k, b] of blobs) if (b.own === own) blobs.delete(k); }
  };
}

const TABLES = big => `
CREATE TABLE IF NOT EXISTS @docs (kind TEXT NOT NULL, id TEXT NOT NULL, v INTEGER NOT NULL, a TEXT NOT NULL DEFAULT '', n ${big} NOT NULL DEFAULT 0, d TEXT NOT NULL, PRIMARY KEY (kind, id));
CREATE INDEX IF NOT EXISTS docs_n ON @docs (kind, n);
CREATE INDEX IF NOT EXISTS docs_a ON @docs (kind, a);
CREATE TABLE IF NOT EXISTS @counts (k TEXT PRIMARY KEY, n ${big} NOT NULL);
CREATE TABLE IF NOT EXISTS @blobs (id TEXT PRIMARY KEY, own TEXT NOT NULL, d TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS blobs_own ON @blobs (own);`;

/* Postgres: the tables live in a schema of their own, which Supabase's public data address does not show */
export const pgOrderTables = (schema = 'mylift') => `CREATE SCHEMA IF NOT EXISTS ${schema};
REVOKE ALL ON SCHEMA ${schema} FROM PUBLIC;` + TABLES('BIGINT').replaceAll('@', schema + '.');
export function pgOrders(sql, schema = 'mylift') {
  const T = t => sql(schema + '.' + t), doc = r => ({ v: r.v, d: JSON.parse(r.d) });
  return {
    async get(kind, id) { const [r] = await sql`SELECT v, d FROM ${T('docs')} WHERE kind = ${kind} AND id = ${id}`; return r ? doc(r) : null; },
    async put(kind, id, d, v = 0, { a = '', n = 0 } = {}) {
      const j = JSON.stringify(d), q = v ? await sql`UPDATE ${T('docs')} SET v = v + 1, a = ${a}, n = ${n}, d = ${j} WHERE kind = ${kind} AND id = ${id} AND v = ${v} RETURNING v` : await sql`INSERT INTO ${T('docs')} (kind, id, v, a, n, d) VALUES (${kind}, ${id}, 1, ${a}, ${n}, ${j}) ON CONFLICT DO NOTHING RETURNING v`;
      return q.length === 1;
    },
    async del(kind, id) { await sql`DELETE FROM ${T('docs')} WHERE kind = ${kind} AND id = ${id}`; },
    async list(kind, { a, from = -9e15, upto = 9e15, max = 1000 } = {}) { return (await sql`SELECT id, v, d FROM ${T('docs')} WHERE kind = ${kind} AND n >= ${from} AND n <= ${upto} ${a === undefined ? sql`` : sql`AND a = ${a}`} ORDER BY n, id COLLATE "C" LIMIT ${max}`).map(r => ({ id: r.id, ...doc(r) })); },
    async count(kind, a) { const [r] = await sql`SELECT COUNT(*)::int AS c FROM ${T('docs')} WHERE kind = ${kind} AND a = ${a}`; return r.c; },
    async add(k, n = 1) { const [r] = await sql`INSERT INTO ${T('counts')} AS c (k, n) VALUES (${k}, ${n}) ON CONFLICT (k) DO UPDATE SET n = c.n + excluded.n RETURNING n`; return Number(r.n); },
    async sum(prefix) { return Object.fromEntries((await sql`SELECT k, n FROM ${T('counts')} WHERE starts_with(k, ${prefix})`).map(r => [r.k, Number(r.n)])); },
    async drop(prefix, before) { await sql`DELETE FROM ${T('counts')} WHERE starts_with(k, ${prefix}) AND k COLLATE "C" < ${before}`; },
    async blobPut(id, own, d) { await sql`INSERT INTO ${T('blobs')} (id, own, d) VALUES (${id}, ${own}, ${d}) ON CONFLICT (id) DO UPDATE SET own = excluded.own, d = excluded.d`; },
    async blobGet(id) { const [r] = await sql`SELECT own, d FROM ${T('blobs')} WHERE id = ${id}`; return r ? { own: r.own, d: r.d } : null; },
    async blobDel(own) { await sql`DELETE FROM ${T('blobs')} WHERE own = ${own}`; }
  };
}

/* Cloudflare D1 */
export const d1OrderTables = TABLES('INTEGER').replaceAll('@', '');
export function d1Orders(db) {
  const q = (s, ...a) => db.prepare(s).bind(...a), all = async (...x) => (await q(...x).all()).results, one = (...x) => q(...x).first(), run = async (...x) => (await q(...x).run()).meta.changes, doc = r => ({ v: r.v, d: JSON.parse(r.d) }), end = p => p + '\u{10FFFF}';
  return {
    async get(kind, id) { const r = await one('SELECT v, d FROM docs WHERE kind = ? AND id = ?', kind, id); return r ? doc(r) : null; },
    async put(kind, id, d, v = 0, { a = '', n = 0 } = {}) { const j = JSON.stringify(d); return (v ? await run('UPDATE docs SET v = v + 1, a = ?, n = ?, d = ? WHERE kind = ? AND id = ? AND v = ?', a, n, j, kind, id, v) : await run('INSERT INTO docs (kind, id, v, a, n, d) VALUES (?, ?, 1, ?, ?, ?) ON CONFLICT DO NOTHING', kind, id, a, n, j)) === 1; },
    async del(kind, id) { await run('DELETE FROM docs WHERE kind = ? AND id = ?', kind, id); },
    async list(kind, { a, from = -9e15, upto = 9e15, max = 1000 } = {}) { return (await all('SELECT id, v, d FROM docs WHERE kind = ? AND n >= ? AND n <= ?' + (a === undefined ? '' : ' AND a = ?') + ' ORDER BY n, id LIMIT ?', ...[kind, from, upto, ...(a === undefined ? [] : [a]), max])).map(r => ({ id: r.id, ...doc(r) })); },
    async count(kind, a) { return (await one('SELECT COUNT(*) AS c FROM docs WHERE kind = ? AND a = ?', kind, a)).c; },
    async add(k, n = 1) { return (await one('INSERT INTO counts (k, n) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET n = n + excluded.n RETURNING n', k, n)).n; },
    async sum(prefix) { return Object.fromEntries((await all('SELECT k, n FROM counts WHERE k >= ? AND k < ?', prefix, end(prefix))).map(r => [r.k, r.n])); },
    async drop(prefix, before) { await run('DELETE FROM counts WHERE k >= ? AND k < ? AND k < ?', prefix, end(prefix), before); },
    async blobPut(id, own, d) { await run('INSERT INTO blobs (id, own, d) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET own = excluded.own, d = excluded.d', id, own, d); },
    async blobGet(id) { const r = await one('SELECT own, d FROM blobs WHERE id = ?', id); return r ? { own: r.own, d: r.d } : null; },
    async blobDel(own) { await run('DELETE FROM blobs WHERE own = ?', own); }
  };
}
