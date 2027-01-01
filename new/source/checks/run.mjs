/* All checks of the new look, about 7 minutes:   node new/source/checks/run.mjs        (once before: npm ci && npx playwright install chromium)
   1. The folder is made from the app of today: if somebody changed the app and forgot the new look, this says so.
   2. One lift from the first visit to the handover, tapped and typed on the screen by ten people.
   3. Offline work, updates and going back.   4. Every page for every kind of person, in three languages. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname), NEW = path.resolve(HERE, '../..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aiec-fresh-')); let bad = 0; const no = l => { bad++; console.log('FAIL ' + l); };
execFileSync(process.execPath, [path.join(HERE, '../release.mjs'), path.join(NEW, '../AIEC-Elevator-OS.html'), tmp]); const list = d => fs.readdirSync(d, { recursive: true }).map(String).filter(f => !/^source(\/|$)|^README\.md$/.test(f) && fs.statSync(path.join(d, f)).isFile()).sort();
const a = list(NEW), b = list(tmp), diff = b.filter(f => !a.includes(f) || !fs.readFileSync(path.join(NEW, f)).equals(fs.readFileSync(path.join(tmp, f)))).concat(a.filter(f => !b.includes(f))); fs.rmSync(tmp, { recursive: true, force: true });
if (diff.length) no('the folder is not made from the app of today. Run: node new/source/release.mjs   Different: ' + diff.slice(0, 6).join(', ')); else console.log('ok   the folder is made from the app of today (' + b.length + ' files)');
const jobs = [['journey.cjs'], ['offline.cjs'], ['offline.cjs', 'gone']]; ['POWNER', 'PADMIN', 'PFIN', 'PSALES', 'PFIELD', 'PQC', 'PSUP', 'PPART1', 'PSENIOR', 'PCUST'].forEach((r, i) => jobs.push(['pages.cjs', r, ['en', 'hi', 'mr'][i % 3]])); jobs.push(['pages.cjs', 'PADMIN', 'mr', 'desk']);
const next = async () => { for (let j; (j = jobs.shift());) await new Promise(done => { const c = spawn(process.execPath, [path.join(HERE, j[0]), ...j.slice(1)]); let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('exit', code => { console.log('--- ' + j.join(' ') + '\n' + s.trim()); if (code) bad++; done(); }); }); };
await Promise.all([next(), next(), next()]); console.log(bad ? bad + ' PARTS FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
