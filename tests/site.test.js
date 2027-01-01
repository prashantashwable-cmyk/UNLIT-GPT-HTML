/* The website package for Cloudflare: everything the pages load is in it, and no working file; share links follow the address */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist/site'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const assert = (c, m) => { if (!c) { console.error('FAILED', m); process.exit(1); } console.log('ok -', m); };
const run = env => execFileSync(process.execPath, [path.join(root, 'server/site.mjs')], { env: Object.assign({}, process.env, env), stdio: 'pipe' }).toString();
/* what the Cloudflare form and the tool expect */
const conf = JSON.parse(read('wrangler.jsonc').replace(/^\s*\/\/.*$/gm, '')), build = JSON.parse(read('package.json')).scripts.build;
assert(build === 'node server/site.mjs' && conf.build.command === build, '"npm run build" and the tool make the same package');
assert(conf.name === 'aiec-os' && conf.workers_dev === true && conf.preview_urls === false && !conf.env, 'one public address, and it stays on when an own web address is added');
/* share links: the app names the address it was opened from; a file on the phone names the public copy */
const OLD = 'https://prashantashwable-cmyk.github.io/UNLIT-GPT-HTML/', urlOf = f => { const l = read(f).split('\n').filter(x => x.startsWith('const APP_URL = ')); if (l.length !== 1) throw new Error(f); return h => new Function('location', l[0].replace('const APP_URL =', 'return'))({ href: h }); };
const app = urlOf('AIEC-Elevator-OS.html'), neu = urlOf('new/index.html'), P = 'AIEC-Elevator-OS.html';
for (const at of [OLD, 'https://aiec-elevator-os.vercel.app/', 'https://aiec-os.example.workers.dev/', 'https://app.example.in/', 'https://example.in/lift/', 'https://app.xn--11b4b.xn--h2brj9c/', 'https://app.example.in:8443/'])
  assert(app(at + P) === at && app(at + P + '?a=/b/#j=1&s=https://x.y/z') === at && neu(at + 'new/') === at + 'new/' && neu(at + 'new/index.html#w=a/b') === at + 'new/', 'share links follow ' + at);
for (const at of ['file:///sdcard/Download/' + P, 'content://media/1/' + P, 'http://127.0.0.1:8080/' + P, 'https://localhost:8800/' + P, 'https://192.168.1.5/' + P, 'https://viewer.example.com/open?f=' + P, 'about:blank', ''])
  assert(app(at) === OLD && neu(at.replace(P, 'new/index.html').replace('/open?f=', '/open.php?f=')) === OLD + 'new/', 'no share link to a place others cannot open: ' + (at || 'nothing'));
run({ SITE: 'https://lift.example.com' });
const all = []; (function w(d) { for (const f of fs.readdirSync(path.join(out, d), { withFileTypes: true })) f.isDirectory() ? w(d + f.name + '/') : all.push(d + f.name); })('');
assert(['AIEC-Elevator-OS.html', 'new/index.html', 'sw.js', 'server.json', 'aiec-new-customer-app/index.html', 'my-lift/index.html', '404.html', '_headers'].every(f => all.includes(f)), 'every app is in the package (' + all.length + ' files)');
assert(!all.some(f => /(^|\/)(source|tests|android)\/|\.(md|jks|toml|ts|txt)$|package(-lock)?\.json/.test(f) && f !== 'new/LICENSES.txt') && all.filter(f => f.startsWith('server/')).every(f => f.startsWith('server/orders/')), 'no working file is in it');
const need = []; for (const f of all.filter(x => /\.(js|mjs)$/.test(x))) for (const m of fs.readFileSync(path.join(out, f), 'utf8').matchAll(/^import [^'"]*['"](\.[^'"]+)['"]/gm)) { const t = path.posix.join(path.posix.dirname(f), m[1]); if (!all.includes(t)) need.push(f + ' → ' + t); }
assert(!need.length, 'every part a page imports is there ' + need.join(', '));
const left = all.filter(f => /\.(html|js|json)$/.test(f) && fs.readFileSync(path.join(out, f), 'utf8').includes(OLD));
assert(left.every(f => f.startsWith('server/')), 'with an address set, pages name it ' + left.slice(0, 4).join(' '));
let bad = ''; try { run({ SITE: 'app.example.in' }); } catch (e) { bad = String(e.stderr); } assert(/not a web address/.test(bad), 'a wrong address stops the build instead of going online');
run({ SITE: '' });
assert(fs.readFileSync(path.join(out, P)).equals(fs.readFileSync(path.join(root, P))), 'without an address the app is the same file as in the repository');
console.log('SITE PASSED');
