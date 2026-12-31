/* supabase.ts: the order server of the practice app, as an Edge Function named "mylift" with its own tables in Postgres (schema mylift).
   Address: https://<project>.supabase.co/functions/v1/mylift        "Verify JWT" is off: the app brings its own keys (order key, firm key, owner's PIN).
   Before the first start run once in the SQL editor what  node server/orders/deploy.mjs sql  prints.
   node server/orders/deploy.mjs <commit>  prints this file with the addresses of that commit in place of "./": that one file is the whole function. */
import postgres from 'npm:postgres@3.4.5';
import { handle } from './core.mjs';
import { pgOrders } from './store.mjs';
import { waKeys } from './wa.mjs';

const store = pgOrders(postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 3 }), Deno.env.get('MYLIFT_SCHEMA') || 'mylift');
/* practice for ever on this address: no bank is connected here, whatever stands in the settings */
const env = { MODE: 'practice', SITE: 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/my-lift/', wa: waKeys((k: string) => Deno.env.get(k)), later: (p: Promise<unknown>) => { const E = (globalThis as any).EdgeRuntime; if (E && E.waitUntil) E.waitUntil(p); } };

Deno.serve(req => { const u = new URL(req.url); u.pathname = u.pathname.replace(/^(\/functions\/v1)?\/mylift(?=\/|$)/, '') || '/'; return handle(new Request(u, req), env, store); });
