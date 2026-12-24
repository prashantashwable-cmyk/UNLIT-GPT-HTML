/* once: copies only the used line icons (and their licence) next to the build, so it never needs the network */
import fs from 'node:fs'; import { buildIcons } from './src/icons.mjs';
const from = process.argv[2], to = new URL('./assets/icons/', import.meta.url).pathname, { used } = buildIcons(from + '/icons');
for (const id of used) fs.copyFileSync(`${from}/icons/${id}.svg`, `${to}${id}.svg`);
fs.copyFileSync(from + '/LICENSE', to + 'LICENSE-lucide.txt'); fs.writeFileSync(to + 'list.json', JSON.stringify([...used].sort())); console.log([...used].length, 'icons copied');
