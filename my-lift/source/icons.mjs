/* icons.mjs: makes the app's signs for the phone's first screen from icon.svg. Run from the repository's root: node my-lift/source/icons.mjs */
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'), at = new URL('../', import.meta.url).pathname, svg = readFileSync(at + 'icon.svg', 'utf8');
const mask = svg.replace('rx="112"', 'rx="0"').replace(/(<rect width="512"[^>]*>)([\s\S]*)<\/svg>/, '$1<g transform="translate(77 77) scale(.7)">$2</g><path d="M214 0v120M242 0v120M270 0v120M298 0v120" stroke="#C9D6E6" stroke-width="7"/></svg>');
const badge = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path d="M34 4v16M48 4v16M62 4v16" stroke="#fff" stroke-width="5"/><path fill-rule="evenodd" d="M22 22h52a6 6 0 016 6v56a6 6 0 01-6 6H22a6 6 0 01-6-6V28a6 6 0 016-6zm26 12L26 55h6v23h32V55h6z" fill="#fff"/></svg>';
const b = await chromium.launch(), p = await b.newPage();
for (const [name, s, n] of [['icon192', svg, 192], ['icon512', svg, 512], ['iconmask', mask, 512], ['badge', badge, 96]]) { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`); writeFileSync(at + `img/${name}.png`, await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: n, height: n } })); }
await b.close(); console.log('4 signs made');
