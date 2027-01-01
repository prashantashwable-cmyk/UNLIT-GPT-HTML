/* The website package for Cloudflare: everything the pages load is in it, and no working file */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist/site');
const assert = (c, m) => { if (!c) { console.error('FAILED', m); process.exit(1); } console.log('ok -', m); };
const run = env => execFileSync(process.execPath, [path.join(root, 'server/site.mjs')], { env: Object.assign({}, process.env, env) }).toString();
run({ SITE: 'https://lift.example.com' });
const all = []; (function w(d) { for (const f of fs.readdirSync(path.join(out, d), { withFileTypes: true })) f.isDirectory() ? w(d + f.name + '/') : all.push(d + f.name); })('');
assert(['AIEC-Elevator-OS.html', 'new/index.html', 'sw.js', 'server.json', 'aiec-new-customer-app/index.html', 'my-lift/index.html', '404.html', '_headers'].every(f => all.includes(f)), 'every app is in the package (' + all.length + ' files)');
assert(!all.some(f => /(^|\/)(source|tests|android)\/|\.(md|jks|toml|ts)$|package(-lock)?\.json/.test(f)) && all.filter(f => f.startsWith('server/')).every(f => f.startsWith('server/orders/')), 'no working file is in it');
const need = []; for (const f of all.filter(x => /\.(js|mjs)$/.test(x))) for (const m of fs.readFileSync(path.join(out, f), 'utf8').matchAll(/^import [^'"]*['"](\.[^'"]+)['"]/gm)) { const t = path.posix.join(path.posix.dirname(f), m[1]); if (!all.includes(t)) need.push(f + ' → ' + t); }
assert(!need.length, 'every part a page imports is there ' + need.join(', '));
const left = all.filter(f => /\.(html|js|json)$/.test(f) && fs.readFileSync(path.join(out, f), 'utf8').includes('prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/'));
assert(left.every(f => f.startsWith('server/')), 'with SITE set, pages name the new address ' + left.slice(0, 4).join(' '));
run({ SITE: '' });
assert(fs.readFileSync(path.join(out, 'AIEC-Elevator-OS.html')).equals(fs.readFileSync(path.join(root, 'AIEC-Elevator-OS.html'))), 'without SITE the app is the same file as in the repository');
console.log('SITE PASSED');
