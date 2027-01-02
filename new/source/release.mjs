/* Makes everything that goes online for the new look: the page, its pictures and letters, the offline worker. No file of the current app is changed.
   Use: node release.mjs [current app file] [folder]. Without names: the app two folders up, and the folder above this one. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { named } from './src/named.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), at = p => path.join(here, p), out = process.argv[3] ? path.resolve(process.argv[3]) : at('..');
fs.mkdirSync(out, { recursive: true });
/* the page, with pictures and letters as files of their own: the first page opens sooner, they follow */
console.log(execFileSync(process.execPath, [at('build.mjs'), process.argv[2] || at('../../AIEC-Elevator-OS.html'), out + '/index.html'], { env: { ...process.env, PICS: 'files' } }).toString().trim());
/* pictures and letters: a mark of the content in the name, so a phone keeps them for good */
const files = [...['lat.woff2', 'dev.woff2'].map(f => ['font', at('assets/fonts/' + f)]), ...fs.readdirSync(at('assets/img')).filter(f => f.endsWith('.webp')).sort().map(f => ['img', at('assets/img/' + f)])].map(([d, f]) => [d + '/' + named(f), f]);
for (const d of ['img', 'font']) { fs.mkdirSync(`${out}/${d}`, { recursive: true }); for (const f of fs.readdirSync(`${out}/${d}`)) if (!files.some(x => x[0] === `${d}/${f}`)) fs.rmSync(`${out}/${d}/${f}`); }
for (const [n, f] of files) fs.copyFileSync(f, `${out}/${n}`);
/* one mark for the whole release, in the page and in the offline worker */
const page = fs.readFileSync(out + '/index.html', 'utf8'), worker = fs.readFileSync(at('src/release/sw.js'), 'utf8'), v = crypto.createHash('sha256').update(page).update(worker).update(files.map(x => x[0]).join()).digest('hex').slice(0, 10);
for (const [n] of files) if (!page.includes(n)) throw new Error('not used by the page: ' + n);
fs.writeFileSync(out + '/index.html', page.replace("'__NEW_V__'", `'${v}'`));
fs.writeFileSync(out + '/sw.js', worker.replace('__VERSION__', v).replace('/*__PICTURES__*/', files.map(x => `'./${x[0]}'`).join(', ')));
fs.copyFileSync(at('src/release/manifest.webmanifest'), out + '/manifest.webmanifest');
fs.writeFileSync(out + '/LICENSES.txt', `The new look of AIEC Elevator OS uses these free works.\n\n==== Letters: Anek Devanagari (SIL Open Font License 1.1) ====\n\n${fs.readFileSync(at('assets/fonts/OFL.txt'), 'utf8').trim()}\n\n==== Line icons: Lucide ====\n\n${fs.readFileSync(at('assets/icons/LICENSE-lucide.txt'), 'utf8').trim()}\n`);
/* the picture WhatsApp shows with the link */
fs.copyFileSync(at('src/release/share.jpg'), out + '/share.jpg');
for (const f of ['icon-192.png', 'icon-512.png', 'icon-mask-512.png']) fs.copyFileSync(at('src/release/icons/' + f), out + '/' + f);
for (const f of JSON.parse(fs.readFileSync(out + '/manifest.webmanifest')).icons) if (!fs.existsSync(out + '/' + f.src)) throw new Error('icon missing ' + f.src);
const kb = l => (l.reduce((a, f) => a + fs.statSync(`${out}/${f}`).size, 0) / 1024).toFixed(0) + ' KB';
console.log('version', v + ':', fs.readdirSync(out).filter(f => fs.statSync(`${out}/${f}`).isFile()).map(f => f + ' ' + kb([f])).join(', ') + `, ${files.length} pictures and letters files ${kb(files.map(x => x[0]))}`);
