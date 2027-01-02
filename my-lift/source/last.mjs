/* last.mjs: writes my-lift/last.js, the price rules for a phone that our server does not answer, from what the server says now.
   node my-lift/source/last.mjs     then: node my-lift/source/stamp.mjs */
import { readFileSync, writeFileSync } from 'fs';
const at = new URL('../', import.meta.url), c = JSON.parse(readFileSync(new URL('config.json', at), 'utf8')), r = await fetch(c.server + '/book' + (c.q || '')); if (!r.ok) throw new Error('the server says ' + r.status);
const old = readFileSync(new URL('last.js', at), 'utf8'), { book } = await r.json(); writeFileSync(new URL('last.js', at), old.replace(/^export default .*$/m, () => `export default { book: ${JSON.stringify(book)} };`)); console.log('last.js has the prices of now');
