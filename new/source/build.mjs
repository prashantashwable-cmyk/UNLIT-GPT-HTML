/* Makes AIEC-New.html: the current app + the new look, in one offline file.
   Every change inside the app's own text is checked: it must be found exactly the expected number of times, or the build stops.
   Use: node build.mjs [current app file] [result file]. Without names: the app two folders up, and AIEC-New.html here.
   With PICS=files pictures and letters stand beside the page: release.mjs uses this for the folder that goes online. */
import fs from 'node:fs'; import path from 'node:path'; import { buildIcons } from './src/icons.mjs'; import { named } from './src/named.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), at = p => path.join(here, p);
const SRC = process.argv[2] || at('../../AIEC-Elevator-OS.html'), OUT = process.argv[3] || at('AIEC-New.html');
let h = fs.readFileSync(SRC, 'utf8');
const swap = (from, to, n = 1) => { const c = h.split(from).length - 1; if (c !== n) throw new Error(`expected ${n}, found ${c}: ${from.slice(0, 90)}`); h = h.split(from).join(to); };
const b64 = p => fs.readFileSync(at(p)).toString('base64');

/* ---- small changes inside the app itself ---- */
for (const [from, to, n] of (await import('./src/changes.mjs')).default) swap(from, to, n);

/* ---- icons, letters, pictures, words ---- */
const lucide = fs.existsSync(at('assets/icons/list.json')) ? at('assets/icons') : process.env.LUCIDE;
const { symbols, map, tone } = buildIcons(lucide);
/* PICS=files: the pictures stay beside the page (release folder), so a slow phone sees the first page sooner */
const apart = process.env.PICS === 'files';
const pics = Object.fromEntries(fs.readdirSync(at('assets/img')).filter(f => f.endsWith('.webp')).map(f => [f.replace('.webp', ''), apart ? 'img/' + named(at('assets/img/' + f)) : b64('assets/img/' + f)]));
const words = (await import('./src/words.mjs')).default;
for (const [k, v] of Object.entries(words)) if (!Array.isArray(v) || v.length !== 3 || v.some(x => !x)) throw new Error('word needs three languages: ' + k);
const js = fs.readdirSync(at('src/js')).filter(f => f.endsWith('.js')).sort().map(f => `/* ===== ${f} ===== */\n` + fs.readFileSync(at('src/js/' + f), 'utf8')).join('\n');
const used = [...new Set([...js.matchAll(/['"`](n_[a-z0-9_]+)['"`](?!\s*\+)/g)].map(m => m[1]))].filter(k => !words[k]); if (used.length) throw new Error('words missing: ' + used.join(', '));
let css = fs.readFileSync(at('src/new.css'), 'utf8') + '\n' + ['skyline', 'look'].map(f => fs.readFileSync(at(`src/${f}.css`), 'utf8')).join('\n');
for (const [k, f] of [['__FONT_LAT__', 'lat'], ['__FONT_DEV__', 'dev']]) { const from = `data:font/woff2;base64,${k}`; if (css.split(from).length !== 2) throw new Error('letters file not found: ' + f); css = css.replace(from, apart ? 'font/' + named(at(`assets/fonts/${f}.woff2`)) : `data:font/woff2;base64,${b64(`assets/fonts/${f}.woff2`)}`); }
/* beside the page: show words at once in the phone's own letters and change over when ours have come */
if (apart) css = css.split('font-display:block').join('font-display:swap');
const things = JSON.parse(fs.readFileSync(at('assets/things.json'), 'utf8')), demo = { PADMIN: 'admin', PSALES: 'salesf', PFIN: 'fin', PSENIOR: 'part' };
const code = js.replace('__PICTURES__', () => JSON.stringify(pics)).replace('__THINGS__', () => JSON.stringify(things)).replace('__DEMO_HEADS__', () => JSON.stringify(demo)).replace('__ICON_MAP__', () => JSON.stringify(map)).replace('__ICON_TONE__', () => JSON.stringify(tone)).replace('__WORDS__', () => JSON.stringify(words));
if (!apart && js.split('__NEW_V__').length !== 2) throw new Error('version mark not found');
if (/<\/script/i.test(code)) throw new Error('script end inside the code');
/* the first moment: the gold lift instead of a sign, drawn before the app has loaded */
{ const a = h.indexOf('<div id="app"><div class="splash"'), b = h.indexOf('<div id="ov"></div>'); if (a < 0 || b < a || b - a > 1500) throw new Error('first screen not found');
  h = h.slice(0, a) + `<div id="app"><div class="n-ld"><div class="n-ldl" aria-hidden="true"><i></i><i></i></div><b>AIEC</b><span>ALL INDIA ELEVATORS COMPANY</span><div class="n-ldf" aria-hidden="true">${'<i></i>'.repeat(7)}</div><span role="status">लोड होत आहे · लोड हो रहा है · Loading</span></div></div>\n` + h.slice(b); }
swap('\nboot();\n</script>', '\n</script>');
const end = h.lastIndexOf('</head>', h.indexOf('<body')); h = h.slice(0, end) + (apart ? `<link rel="preload" href="font/${named(at('assets/fonts/lat.woff2'))}" as="font" type="font/woff2" crossorigin>\n` : '') + `<style id="new-look">\n${css}\n</style>\n` + h.slice(end);
if (apart) swap('<head>', '<head>\n<script>if (/\\/new$/.test(location.pathname)) location.replace(location.pathname + "/" + location.search + location.hash);</script>');
const last = h.lastIndexOf('</body>');
h = h.slice(0, last) + `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>\n<script id="new-look-js">\n(function () {\n${code}\nwatch();\nboot();\n})();\n</script>\n` + h.slice(last);
fs.writeFileSync(OUT, h);
console.log(OUT, (h.length / 1e6).toFixed(2) + ' MB', Object.keys(map).length + ' signs', Object.keys(words).length + ' words');
