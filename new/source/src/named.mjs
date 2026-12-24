/* In the release folder the name of a picture or a letters file holds a mark of its content: lit.webp -> lit-3fa9c1.webp */
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
export const named = file => { const { name, ext } = path.parse(file); return `${name}-${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 6)}${ext}`; };
