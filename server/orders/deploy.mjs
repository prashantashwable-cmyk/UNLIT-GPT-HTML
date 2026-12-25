/* deploy.mjs: prints what goes into Supabase.
     node server/orders/deploy.mjs sql                 the tables
     node server/orders/deploy.mjs <commit, 40 signs>  the function: supabase.ts with fixed addresses of that commit, so nobody can change it later by pushing */
import { readFileSync } from 'node:fs'; import { pgOrderTables } from './store.mjs';
const what = process.argv[2] || '', REPO = 'https://raw.githubusercontent.com/prashantashwable-cmyk/UNLIT-GPT-HTML/';
if (what === 'sql') console.log(pgOrderTables('mylift') + '\nALTER TABLE mylift.docs ENABLE ROW LEVEL SECURITY;\nALTER TABLE mylift.counts ENABLE ROW LEVEL SECURITY;\nALTER TABLE mylift.blobs ENABLE ROW LEVEL SECURITY;');
else if (/^[0-9a-f]{40}$/.test(what)) console.log(readFileSync(new URL('./supabase.ts', import.meta.url), 'utf8').replace(/from '\.\//g, `from '${REPO}${what}/server/orders/`));
else { console.error('sql, or the 40 signs of a commit'); process.exit(1); }
