/* The whole website for Cloudflare, with the same addresses as on GitHub Pages: dist/site (npm run build; npx wrangler deploy makes
   it too, see wrangler.jsonc). Only what phones load goes in: no server code, no tests, no working files.
   Share links in the apps follow the address by themselves. The link pictures of My Lift cannot: for them, and for an app opened as a
   file, the final address stands in server/site-address.txt (one line, https://.../). SITE=https://.../ sets it for one try. */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, statSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
const root = new URL('..', import.meta.url).pathname, out = root + 'dist/site/', OLD = 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/', note = root + 'server/site-address.txt';
const said = (process.env.SITE ?? (existsSync(note) ? readFileSync(note, 'utf8') : '')).trim(), site = said.replace(/\/*$/, '/'), move = !!said;
if (move && !/^https:\/\/[a-z0-9.-]+\.[a-z][a-z0-9-]+\/$/.test(site)) throw new Error('not a web address like https://app.example.in/ : ' + said);
const skip = f => /^(server|tests|android|docs|\.github|\.claude)\//.test(f) || /(^|\/)(source|android)\//.test(f) || /\.(md|toml|jsonc|ya?ml|kts?|gradle|properties|jks)$/.test(f) || /(^|\/)(package(-lock)?|vercel)\.json$|(^|\/)\.[^/]+$/.test(f);
rmSync(out, { recursive: true, force: true });
/* the film page of My Lift plays the order server inside the page: the files it imports go along */
const also = new Set(), walk = f => { for (const m of readFileSync(root + f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)) { const t = new URL(m[1], 'file:///' + f).pathname.slice(1); if (t.startsWith('server/') && !also.has(t)) { also.add(t); walk(t); } } };
walk('my-lift/watch/watch.js');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 1e8 }).toString().split('\0').filter(f => f && (!skip(f) || also.has(f)));
let n = 0, size = 0;
for (const f of files) {
  const big = statSync(root + f).size; if (big > 25 * 1024 * 1024) throw new Error(f + ' is over 25 MB: Cloudflare does not take it');
  mkdirSync(dirname(out + f), { recursive: true });
  if (/\.(html|js|json|webmanifest)$/.test(f)) {
    let s = readFileSync(root + f, 'utf8');
    if (f === '404.html') s = s.replaceAll('/UNLIT-GPT-HTML/', '/');
    if (move) s = s.replaceAll(OLD, site);
    writeFileSync(out + f, s);
  } else copyFileSync(root + f, out + f);
  n++; size += big;
}
if (n > 20000) throw new Error(n + ' files: the free plan takes 20,000');
/* the same safety headers as in vercel.json. Where a narrower rule sets a header again, the wider one is taken off first */
const rules = JSON.parse(readFileSync(root + 'vercel.json', 'utf8')).headers, seen = new Set(), text = [];
for (const { source, headers } of rules) {
  const paths = /\(.*\|/.test(source) ? source.replace(/^\/\(|\)$/g, '').split('|').map(p => '/' + p.replaceAll('\\.', '.')) : [source.replace('(.*)', '*')];
  for (const p of paths) text.push(p, ...headers.flatMap(h => [...(seen.has(h.key) ? ['  ! ' + h.key] : []), `  ${h.key}: ${h.value}`]), '');
  headers.forEach(h => seen.add(h.key));
}
/* pictures and letters of the new look carry a mark of their content in the name: a phone may keep them for good */
text.push('/new/img/*', '  Cache-Control: public, max-age=31536000, immutable', '', '/new/font/*', '  Cache-Control: public, max-age=31536000, immutable', '');
writeFileSync(out + '_headers', text.join('\n'));
writeFileSync(out + '.assetsignore', '');
console.log(`dist/site: ${n} files, ${(size / 1048576).toFixed(1)} MB${move ? ', addresses changed to ' + site : ''}`);
