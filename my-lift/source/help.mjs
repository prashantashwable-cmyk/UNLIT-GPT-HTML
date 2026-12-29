/* help.mjs: from help-words.mjs it makes the files that a phone loads: my-lift/help/en.js, hi.js and mr.js, one language each.
   node my-lift/source/help.mjs           writes them. A text whose recording is missing or older than the text is named, and plays with the phone's own voice
   node my-lift/source/help.mjs check     only says whether they are right (the tests ask that)
   node my-lift/source/help.mjs say FOLDER [all]     writes FOLDER/en.json, hi.json, mr.json: what has to be recorded, line by line, as voice.py reads it
   node my-lift/source/help.mjs take FOLDER          makes voice/<language>/<page>.mp3 from what voice.py wrote there, needs ffmpeg. A recording of an older text is left out
   voice/list.json: which text a recording holds (its mark), the second at which each line begins, how long it is, and the mark of the file itself */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { createHash } from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { HELP, SAY } from './help-words.mjs';
const at = new URL('../', import.meta.url).pathname, [what, to, all] = process.argv.slice(2), LANGS = ['en', 'hi', 'mr'], list = existsSync(at + 'voice/list.json') ? JSON.parse(readFileSync(at + 'voice/list.json', 'utf8')) : {};
/* a line as it is spoken: signs as words, no quotation marks, only stops that the voices know */
const LETTERS = { en: /[^A-Za-z .,?!'-]/g, hi: /[^\u0900-\u097f .,?!-]/g, mr: /[^\u0900-\u097f .,?!-]/g };
export const spoken = (s, l) => { let r = s; for (const [k, w] of Object.entries(SAY[l])) r = r.replace(new RegExp('(?<![A-Za-z])' + k + '(?![A-Za-z])', 'g'), w); r = r.replace(/[“”]/g, '').replace(/’/g, "'").replace(/।/g, '.').replace(/[:;]/g, ',').replace(/ॲ/g, 'अॅ').replace(/\?\./g, '?').replace(/\s+/g, ' ').trim(); const odd = r.match(LETTERS[l]); if (odd) throw new Error(`${l}: the voice does not know ${[...new Set(odd)].join(' ')} in: ${s}`); return r; };
export const sum = b => createHash('sha256').update(b).digest('hex').slice(0, 8), mark = (lines, l) => sum(lines.map(s => spoken(s, l)).join('\n'));
const old = [], file = l => `/* made by source/help.mjs from source/help-words.mjs. v: the mark of its recording, at: the second at which each line begins, t: the lines */\nexport default {\n${Object.entries(HELP).map(([k, h]) => { const m = mark(h[l], l), r = list[`${l}/${k}`], has = r && r.v === m && existsSync(`${at}voice/${l}/${k}.mp3`); if (!has) old.push(`${l}/${k}`); return `  ${k}: { v: '${has ? m : ''}', at: [${has ? r.at.join(', ') : ''}], t: ${JSON.stringify(h[l])} }`; }).join(',\n')}\n};\n`;
if (process.argv[1] && process.argv[1].endsWith('source/help.mjs')) {
  if (what === 'say') { mkdirSync(to, { recursive: true }); for (const l of LANGS) { const o = {}; for (const [k, h] of Object.entries(HELP)) { const v = mark(h[l], l), r = list[`${l}/${k}`]; if (all || !r || r.v !== v) o[k] = { v, t: h[l].map(s => spoken(s, l)) }; } writeFileSync(`${to}/${l}.json`, JSON.stringify(o, null, 1)); console.log(l, Object.keys(o).length + ' to record'); } }
  else if (what === 'take') {
    let n = 0, old = 0; const todo = LANGS.flatMap(l => Object.keys(HELP).map(k => [l, k])), run = promisify(execFile); for (const l of LANGS) mkdirSync(`${at}voice/${l}`, { recursive: true });
    const one = async () => { for (let x; (x = todo.shift());) {
      const [l, k] = x, f = `${to}/${l}/${k}`, m = `${at}voice/${l}/${k}.mp3`; if (!existsSync(f + '.json')) continue; const r = JSON.parse(readFileSync(f + '.json', 'utf8')); if (r.v !== mark(HELP[k][l], l)) { old++; continue; }
      if (!(existsSync(m) && statSync(m).mtimeMs > statSync(f + '.wav').mtimeMs)) await run('ffmpeg', ['-v', 'error', '-y', '-threads', '1', '-i', f + '.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '32k', '-map_metadata', '-1', '-fflags', '+bitexact', m]);
      const w = readFileSync(f + '.wav'); list[`${l}/${k}`] = { v: r.v, at: r.at, s: Math.round((w.length - 44) / w.readUInt32LE(28) * 100) / 100, f: sum(readFileSync(m)) }; n++;
    } }; await Promise.all([one(), one(), one(), one()]);
    for (const k of Object.keys(list)) if (!HELP[k.split('/')[1]]) delete list[k];
    writeFileSync(at + 'voice/list.json', '{\n' + Object.keys(list).sort().map(k => `  "${k}": ${JSON.stringify(list[k])}`).join(',\n') + '\n}\n'); console.log(`${n} taken, ${old} of an older text left out. Now: node my-lift/source/help.mjs`);
  }
  else { let bad = 0; mkdirSync(at + 'help', { recursive: true }); for (const l of LANGS) { const f = `${at}help/${l}.js`, now = file(l), was = existsSync(f) ? readFileSync(f, 'utf8') : ''; if (what === 'check') { if (now !== was) { bad++; console.log(`help/${l}.js is old: run node my-lift/source/help.mjs`); } } else writeFileSync(f, now); }
    if (old.length) console.log('no recording for the text as it stands now: ' + old.join(', ')); if (!bad) console.log(`help: ${Object.keys(HELP).length} pages in ${LANGS.length} languages, ${Object.keys(HELP).length * 3 - old.length} recorded`); if (bad || what === 'check' && old.length) process.exit(1); }
}
