/* stamp.mjs: writes into sw.js which files make this version, and the version's name, made from the content of all of them.
   Run it last, from the repository's root: node my-lift/source/stamp.mjs        with "check" it only says whether sw.js is right (the tests ask that) */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { createHash } from 'crypto';
const at = new URL('../', import.meta.url).pathname, all = []; const NOT = /^(source|watch|box|img|[a-z])\/|^(sw\.js|package\.json)$/;
(function walk(d) { for (const f of readdirSync(at + d).sort()) { const p = d + f; if (statSync(at + p).isDirectory()) { if (!NOT.test(p + '/')) walk(p + '/'); } else if (!NOT.test(p)) all.push(p); } })('');
const code = all.filter(p => /\.(js|css|html|svg|webmanifest|woff2)$|^config\.json$/.test(p)), pics = ['hroof', 'hfoot', 'hills', 'cab4', 'cab6', 'cab8', 't_home', 't_tower', 't_plan', 't_calc', 't_tape', 't_pen', 't_key', 'c_good', 'c_better', 'c_best', ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(n => ['h' + n, 'h' + n + 'b'])].map(n => `img/${n}.webp`);
const h = createHash('sha256'); for (const p of [...code, ...pics]) { h.update(p); h.update(readFileSync(at + p)); } const old = readFileSync(at + 'sw.js', 'utf8'); h.update(old.replace(/^const V = .*$/m, '').replace(/^const FILES = .*$/m, '').replace(/^const SEEN = .*$/m, ''));
const v = h.digest('hex').slice(0, 10), list = l => '[' + l.map(p => `'${p === 'index.html' ? './' : p}'`).join(', ') + ']';
const now = old.replace(/^const V = '[^']*'/m, `const V = '${v}'`).replace(/^const FILES = .*$/m, `const FILES = ${list(code)};`).replace(/^const SEEN = .*$/m, `const SEEN = ${list(pics)};`);
if (process.argv[2] === 'check') { if (now !== old) { console.log('sw.js is not stamped: run node my-lift/source/stamp.mjs'); process.exit(1); } console.log('sw.js is right: ' + v); } else { writeFileSync(at + 'sw.js', now); console.log(v, code.length + ' files, ' + pics.length + ' pictures, ' + Math.round([...code, ...pics].reduce((a, p) => a + statSync(at + p).size, 0) / 1024) + ' KB'); }
